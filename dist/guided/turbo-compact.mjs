// Transport-only compaction. Original benchmark data is never modified.
export const COMPACT_VERSION='mme.turbo-compact/1';
const encoder=new TextEncoder();
export const jsonBytes=v=>encoder.encode(JSON.stringify(v)??'null').length;
const numeric=x=>typeof x==='number'&&Number.isFinite(x);
const pick=(x,keys)=>Object.fromEntries(keys.split(' ').filter(k=>x?.[k]!==undefined).map(k=>[k,x[k]]));
const labels=new Set(('schema compactVersion testVersion viewerVersion viewerSourceCommit approvedBaselineSourceCommit viewerBuild guidedCodeSHA256 baselineHash revision selectedArm arm status kind navigationType type name stage lastStage lastViewerStage stepId message error view metal pattern method initiator deliveryType cacheStatus pointerType hardwareLinearFallback reason interpretation effectiveType firstVisitKind repeatVisitKind shadowCacheFirst shadowCacheRepeat path privacy').split(' '));
const excluded=/^(?:userAgent|userAgentData|renderer|vendor|url|nameURL|ownerDeviceLabel|address|number|text|token|password|secret|cookie|authorization|stack|documentId|currentDocument|reloadFromDocument|data|raw|rawTextureData|base64|font(?:Data|Bytes|s)?|texture(?:Data|s)?|pixels|image(?:Data|s)?|buffers?|arrayBuffer|binary|logs?|console|shaderSource|geometry|attributes|indices|vertices|__proto__|constructor|prototype)$/i;
export function redactLabel(v,max=512){
 return String(v).replace(/data:([^;,\s]{0,80})[^\s"'<>]*/gi,(_,mime)=>'[embedded '+(mime||'asset')+']')
 .replace(/blob:[^\s"'<>]+/gi,'[blob resource]').replace(/https?:\/\/\S+/gi,'[resource]')
 .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email removed]')
 .replace(/\b(?:token|password|secret|api[_ -]?key)\s*[:=]\s*\S+/gi,'[credential removed]')
 .replace(/\b(?:sk|pk|rk)_(?:live|test)_\w+|\b(?:whsec_|Bearer\s+)\S+/gi,'[credential removed]')
 .replace(/[A-Za-z0-9+/_=-]{256,}/g,'[embedded content removed]').slice(0,max);
}
// Small measurement trees only. Dedicated handlers below summarise full arrays.
function metrics(v,key='',depth=0){
 if(depth>16)return undefined;
 if(v===null||typeof v==='boolean')return v;
 if(typeof v==='number')return numeric(v)?v:null;
 if(typeof v==='string')return labels.has(key)?redactLabel(v,key==='message'||key==='error'?2048:512):undefined;
 if(ArrayBuffer.isView(v)||v instanceof ArrayBuffer)return undefined;
 if(Array.isArray(v))return v.slice(0,64).map(x=>metrics(x,key,depth+1)).filter(x=>x!==undefined);
 if(v&&typeof v==='object'){const out={};for(const[k,x]of Object.entries(v)){if(excluded.test(k)||/^\d+$/.test(k))continue;const clean=metrics(x,k,depth+1);if(clean!==undefined)out[redactLabel(k,120)]=clean;}return out;}
}
function stats(values){const a=values.filter(numeric).sort((a,b)=>a-b),n=a.length;return{samples:n,meanMs:n?a.reduce((s,v)=>s+v,0)/n:null,p50Ms:n?a[Math.ceil(n*.5)-1]:null,p95Ms:n?a[Math.ceil(n*.95)-1]:null,p99Ms:n?a[Math.ceil(n*.99)-1]:null,maxMs:n?a[n-1]:null,spikesOver50ms:a.filter(x=>x>50).length,spikesOver100ms:a.filter(x=>x>100).length};}
// Detail sampling never affects statistics. Keep first/last, uniform, worst costs.
function sample(a,limit,score=x=>x?.elapsedMs||x?.latencyMs||x?.durationMs||0){
 if(a.length<=limit)return a;
 const ids=new Set([0,a.length-1]);for(let i=0;i<Math.floor(limit/2);i++)ids.add(Math.round(i*(a.length-1)/(Math.floor(limit/2)-1)));
 for(const {i}of a.map((v,i)=>({i,s:score(v)})).sort((a,b)=>b.s-a.s)){if(ids.size>=limit)break;ids.add(i);}
 return [...ids].sort((a,b)=>a-b).map(i=>a[i]);
}
const frame=x=>metrics(pick(x,'atMs startMs count elapsedMs pose'));
const frames=a=>sample(a,64).map(frame);
function frameSummary(a){return{sourceSamples:a.length,retainedSamples:Math.min(a.length,64),method:'first-last-uniform-and-worst; full statistics',renderComposite:stats(a.map(x=>x.elapsedMs)),observedIntervals:stats(a.slice(1).map((x,i)=>x.atMs-a[i].atMs))};}
function rotation(x){if(!x)return x;const out=metrics(pick(x,'status pattern durationMs completedFrames averageFPS intervals renderComposite spikesOver50ms spikesOver100ms unfinishedTailMs maxObservedGapIncludingTailMs'));const a=x.frames||[];out.frames=frames(a);out.sampleSummary=x.sampleSummary?metrics(x.sampleSummary):frameSummary(a);return out;}
const stageRows=a=>a.map(s=>metrics(pick(s,'name startMs durationMs kind')));
function stageSummary(a){const groups=new Map();for(const s of a){const name=redactLabel(s.name||'unknown');let g=groups.get(name);if(!g){g={name,count:0,totalMs:0,maxMs:0,firstStartMs:null,lastEndMs:null};groups.set(name,g);}g.count++;if(numeric(s.durationMs)){g.totalMs+=s.durationMs;g.maxMs=Math.max(g.maxMs,s.durationMs);}if(numeric(s.startMs)){g.firstStartMs=g.firstStartMs===null?s.startMs:Math.min(g.firstStartMs,s.startMs);g.lastEndMs=Math.max(g.lastEndMs??0,s.startMs+(s.durationMs||0));}}return [...groups.values()];}
function errors(a){const groups=new Map();for(const raw of a){const e=metrics(pick(raw,'name message stage stepId atMs')),key=JSON.stringify([e.name,e.message,e.stage,e.stepId]);if(groups.has(key)){const old=groups.get(key);old.occurrences+=raw.occurrences||1;old.lastAtMs=raw.lastAtMs??e.atMs;}else groups.set(key,{...e,occurrences:raw.occurrences||1,...(raw.lastAtMs!==undefined?{lastAtMs:raw.lastAtMs}:{})});}return [...groups.values()];}
function scene(s){
 const out=metrics(pick(s,'schema build arm elapsedMs stage failed viewport glHealth floatSampling marks cache resources jsHeapEstimate gpuMemoryBytes'));
 const all=s.spans||[],cut=s.marks?.['sign.firstVisibleAfterPaint']?.atMs??s.marks?.['sign.firstComposite']?.atMs;
 const startup=all.filter(x=>!numeric(cut)||x.startMs<cut),later=all.filter(x=>numeric(cut)&&x.startMs>=cut);
 out.spans=stageRows([...sample(startup,1536),...sample(later,64)]);
 const summary=s.spanSummary||{sourceSamples:all.length,startupSamples:startup.length,retainedStartupSamples:Math.min(startup.length,1536),retainedLaterSamples:Math.min(later.length,64),method:'Startup spans retained up to 1536; repeat stages summarised by name',byStage:stageSummary(all)};
 out.spanSummary={...metrics(pick(summary,'sourceSamples startupSamples retainedStartupSamples retainedLaterSamples method')),byStage:(summary.byStage||[]).map(x=>metrics(x))};
 const dl=s.downloads||[];
 out.downloads=sample(dl,256).map((d,i)=>({resourceIndex:d.resourceIndex??i,...metrics(pick(d,'initiator startMs durationMs transferBytes encodedBytes decodedBytes deliveryType'))}));
 out.downloadSummary=s.downloadSummary?metrics(s.downloadSummary):{sourceSamples:dl.length,retainedSamples:Math.min(dl.length,256),transferBytes:dl.reduce((n,x)=>n+(x.transferBytes||0),0),encodedBytes:dl.reduce((n,x)=>n+(x.encodedBytes||0),0),decodedBytes:dl.reduce((n,x)=>n+(x.decodedBytes||0),0),zeroTransferEntries:dl.filter(x=>x.transferBytes===0).length,duration:stats(dl.map(x=>x.durationMs))};
 const ext=s.extensions||(s.contexts||[]).map(c=>c.extensions||[]);
 out.extensions=ext.slice(0,8).map(a=>a.filter(x=>typeof x==='string'&&/^[A-Za-z0-9_]{1,100}$/.test(x)).slice(0,128));
 out.errors=errors(s.errors||[]);
 out.frames=frames(s.frames||[]);out.frameSummary=s.frameSummary?metrics(s.frameSummary):frameSummary(s.frames||[]);
 const interactions=s.interactions||[];out.interactions=sample(interactions,64).map(x=>metrics(pick(x,'inputAtMs completedAtMs latencyMs')));out.interactionSummary=s.interactionSummary?metrics(s.interactionSummary):stats(interactions.map(x=>x.latencyMs));
 out.finishes=metrics(pick(s.finishes,'captureEvidence reflectionPasses gpuResourceCounts'));
 return out;
}
export function inspectReportSize(report){
 const entries=[];function walk(v,path,depth){if(v==null||depth>5)return;if(typeof v==='string'||Array.isArray(v)){const bytes=jsonBytes(v);if(bytes>2048)entries.push({path:redactLabel(path,160),bytes});}if(v&&typeof v==='object'&&!Array.isArray(v))for(const[k,x]of Object.entries(v))walk(x,path?path+'.'+k:k,depth+1);else if(Array.isArray(v)&&depth<3)v.forEach((x,i)=>walk(x,path+'['+i+']',depth+1));}
 walk(report,'',0);return{originalJSONBytes:jsonBytes(report),largestFields:entries.sort((a,b)=>b.bytes-a.bytes).slice(0,16)};
}
export function cleanCompact(input){
 if(input?.schema!=='mme.turbo-performance/2'||!Array.isArray(input.runs)||input.runs.length>2)throw Error('INVALID_TURBO_REPORT');
 const out=metrics(pick(input,'schema testVersion release status selectedArm options steps failure comparison'));
 out.compactVersion=COMPACT_VERSION;
 out.runs=input.runs.map(run=>{
  const r=metrics(pick(run,'index status visit firstVisibleMs fullyInteractiveMs firstVisibleFromNavigationMs interactiveFromNavigationMs viewerStartAtMs pageNavigation switches reflections failure lastStage lastViewerStage'));
  if(run.rotation)r.rotation=rotation(run.rotation);
  if(run.realTouch){const t=run.realTouch;r.realTouch=metrics(pick(t,'status trustedPointerMoves'));r.realTouch.frames=rotation(t.frames);r.realTouch.inputs=sample(t.inputs||[],32).map(x=>metrics(pick(x,'atMs pointerType')));r.realTouch.responses=sample(t.responses||[],64).map(x=>metrics(pick(x,'inputAtMs frameStartMs completedMs latencyMs')));r.realTouch.responseSummary=t.responseSummary?metrics(t.responseSummary):stats((t.responses||[]).map(x=>x.latencyMs));}
  if(run.shadow)r.shadow=metrics(pick(run.shadow,'shadowElapsedMs cache'));
  r.capabilities=metrics(pick(run.capabilities,'deviceMemoryGiB hardwareConcurrency viewport connection floatSampling glHealth'));
  r.scene=scene(run.scene||{});return r;
 });
 const packing=input.packing||{...inspectReportSize(input),method:'No embedded assets or raw buffers; bounded sample detail; full distribution statistics; original download retained'};
 out.packing={...metrics(pick(packing,'originalJSONBytes method')),largestFields:(packing.largestFields||[]).slice(0,16).map(x=>({path:redactLabel(x.path,160),bytes:numeric(x.bytes)?x.bytes:0}))};
 out.privacy='Device identity, sign wording, URLs and embedded assets excluded. Full timing statistics retained; sample detail bounded. Complete original remains downloadable.';
 if(jsonBytes(out)>1024*1024-10000)throw Error('TURBO_REPORT_TOO_LARGE');
 return out;
}
