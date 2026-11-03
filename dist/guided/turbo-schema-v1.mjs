// Shared client/server allowlist. No database or authentication secrets belong here.
export const TURBO_SCHEMA='mme.turbo-performance/1';
export const TURBO_ORIGIN='https://mme-isolated-mobile-benchmark.jont93.chatgpt.site';
export const MAX_TURBO_BYTES=1024*1024;
const labels=new Set('schema testVersion viewerVersion viewerSourceCommit approvedBaselineSourceCommit viewerBuild guidedCodeSHA256 baselineHash revision selectedArm arm status kind navigationType name stage lastStage lastViewerStage stepId message view metal pattern method initiator deliveryType cacheStatus pointerType hardwareLinearFallback reason interpretation'.split(' '));
const omitted=new Set('userAgent userAgentData renderer vendor url nameURL ownerDeviceLabel address number text token password secret cookie authorization stack documentId currentDocument reloadFromDocument'.split(' '));
const redact=v=>v.replace(/https?:\/\/\S+/gi,'[resource]').replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email removed]').replace(/\b(?:token|password|secret|api[_ -]?key)\s*[:=]\s*\S+/gi,'[credential removed]').replace(/\b(?:sk|pk|rk)_(?:live|test)_\w+|\b(?:whsec_|Bearer\s+)\S+/gi,'[credential removed]');
// Numeric/boolean measurement trees retain full precision and all samples. Only
// explicit diagnostic label fields may carry strings; arbitrary content is excluded.
function metrics(value,key='',depth=0){
 if(depth>20)throw Error('TURBO_NESTING_LIMIT');
 if(value===null||typeof value==='boolean')return value;
 if(typeof value==='number')return Number.isFinite(value)?value:null;
 if(typeof value==='string')return labels.has(key)?redact(value):undefined;
 if(Array.isArray(value)){if(value.length>20000)throw Error('TURBO_SAMPLE_LIMIT');return value.map(x=>metrics(x,key,depth+1)).filter(x=>x!==undefined);}
 if(value&&typeof value==='object'){const result={};for(const[k,v]of Object.entries(value)){if(omitted.has(k)||k==='__proto__'||k==='constructor'||k==='prototype')continue;const cleanKey=redact(k);if(cleanKey.length>200)throw Error('TURBO_FIELD_LIMIT');const clean=metrics(v,k,depth+1);if(clean!==undefined)Object.defineProperty(result,cleanKey,{value:clean,enumerable:true,writable:true,configurable:true});}return result;}
}
const pick=(x,keys)=>Object.fromEntries(keys.filter(k=>x?.[k]!==undefined).map(k=>[k,x[k]]));
const runKeys='index status visit firstVisibleMs fullyInteractiveMs firstVisibleFromNavigationMs interactiveFromNavigationMs viewerStartAtMs pageNavigation rotation switches reflections realTouch failure lastStage lastViewerStage'.split(' ');
const sceneKeys='schema build arm elapsedMs stage failed viewport glHealth floatSampling spans marks errors frames interactions cache resources jsHeapEstimate gpuMemoryBytes'.split(' ');
export function cleanTurbo(input){
 if(input?.schema!==TURBO_SCHEMA||!Array.isArray(input.runs)||input.runs.length>2)throw Error('INVALID_TURBO_REPORT');
 // Never inherit frozen/non-configurable descriptors or modify the saved report.
 // structuredClone preserves numeric precision and produces independent data.
 input=structuredClone(input);
 const result=metrics(pick(input,['schema','testVersion','release','status','selectedArm','options','steps','failure','comparison']));
 result.runs=input.runs.map(run=>{
  const r=metrics(pick(run,runKeys)),s=run.scene||{};
  // Select canonical shadow fields before redaction, instead of deleting fields
  // from a transformed object. Detailed stages/downloads live in scene below.
  if(run.shadow)r.shadow=metrics(pick(run.shadow,['shadowElapsedMs','cache','notes']));
  r.capabilities=metrics(pick(run.capabilities,['deviceMemoryGiB','hardwareConcurrency','viewport','connection','floatSampling','glHealth']));
  r.scene=metrics(pick(s,sceneKeys));
  r.scene.downloads=(s.downloads||[]).map((d,i)=>({resourceIndex:i,...metrics(pick(d,['initiator','startMs','durationMs','transferBytes','encodedBytes','decodedBytes','deliveryType']))}));
  r.scene.extensions=(s.extensions||(s.contexts||[]).map(c=>c.extensions||[])).map(values=>values.filter(v=>typeof v==='string'&&/^[A-Za-z0-9_]+$/.test(v)));
  r.scene.finishes=metrics(pick(s.finishes,['captureEvidence','reflectionPasses','gpuResourceCounts']));
  return r;
 });
 result.privacy='Raw user agent, GPU identity, device label, URLs, sign wording and credentials excluded. Numeric samples retained without rounding. Repeated stage summaries use canonical scene spans/downloads.';
 if(new TextEncoder().encode(JSON.stringify(result)).length>MAX_TURBO_BYTES-10000)throw Error('TURBO_REPORT_TOO_LARGE');
 return result;
}
