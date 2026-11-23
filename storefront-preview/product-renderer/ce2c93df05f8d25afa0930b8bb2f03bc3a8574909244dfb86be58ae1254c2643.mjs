// Only the renderer's typed, privacy-filtered records are accepted. No console dump.
const events=new Set(['START','END','WAIT','ERROR','INFO']);
const outcomes=new Set(['complete','interactive','error','superseded','returned-or-closed','page-hidden-or-disposed','closed','image-ready','COMPOSITE','QUALIFIED_PHOTOGRAPH','REJECT']);
export function safeRecord(input){
 if(!input||!events.has(input.event)||!/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(input.at)||!Number.isFinite(Date.parse(input.at)))return null;
 if(!/^[a-z][a-z0-9:._-]{0,90}$/i.test(input.context||'')||!/^[a-z][a-z0-9:._-]{0,120}$/i.test(input.id||''))return null;
 if(!/^(customer|startup|geometry|photograph|shadow|reflections|finishes|first-live-render|frame|fixed|assets|environment|compile|render|graphics|skipped|index|window|promise|page|canonical|interactive|first-frame|navigation|resume|hdr|pipeline|pmrem|shader)(?:[a-z0-9._-]*)$/i.test(input.stage||'')||input.stage.length>160)return null;
 const out={at:input.at,context:input.context,id:input.id,stage:input.stage,event:input.event};
 for(const key of ['elapsedMs','durationMs'])if(Number.isFinite(input[key])&&input[key]>=0&&input[key]<86400000)out[key]=input[key];
 for(const key of ['startedAt','finishedAt'])if(typeof input[key]==='string'&&/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(input[key]))out[key]=input[key];
 if(outcomes.has(input.outcome))out.outcome=input.outcome;
 // Free-form diagnostic text is never printed by the terminal receiver.
 const codes=/^(?:timeout|integrity-check-failed|cancelled-or-disposed|graphics-context-error|http-error-\d{3}|network-error|qualification-miss|cache-blocked|geometry-validation-failed|fallback|progress-update|checkpoint|in-flight-reuse|graphics-admitted|photographic-return|detail-suppressed|no-qualified-exact-resource|rejected-resource|no-qualified-envelope|downloaded|failed|hit|miss|unavailable|write-failed|invalid|complete|interactive)$/;
 for(const key of ['error','message'])if(codes.test(input[key]||''))out[key]=input[key];
 if(/^[a-f0-9]{64}$/.test(input.assetId||''))out.assetId=input.assetId;
 for(const key of ['transferBytes','encodedBytes','decodedBytes','resourceStartMs','resourceEndMs'])if(Number.isFinite(input[key])&&input[key]>=0&&input[key]<2**53)out[key]=input[key];
 if(['network','browser-cache','unknown'].includes(input.cache))out.cache=input.cache;
 if(['path-sha256','content-sha256'].includes(input.assetIdKind))out.assetIdKind=input.assetIdKind;
 return out;
}
export function createTerminalWriter({write=line=>console.log(line)}={}){
 const assets=new Map();
 const phases=new Map(),starts=new Map(),spans=[];let received=0;
 return {get received(){return received;},record(input){
  const r=safeRecord(input);if(!r)return false;received++;
  const ms=r.durationMs??r.elapsedMs??0,reason=r.error||r.message||'',total=r.stage==='customer.tap-to-interactive';
  const prefix=`${r.at} [${r.context}] ${r.event.padEnd(5)} ${total?'TOTAL ':''}${r.stage}`;
  write(`${prefix} | ${ms.toFixed(3)} ms${r.startedAt?' | start='+r.startedAt:''}${r.finishedAt?' | end='+r.finishedAt:''}${r.outcome?' | '+r.outcome:''}${reason?' | '+reason:''} | id=${r.id}`);
  if(r.assetId){let a=assets.get(r.assetId)||{count:0,bytes:0};a.count++;a.bytes+=r.transferBytes||0;assets.set(r.assetId,a);write(`${r.at} ASSET ${r.assetId} | cache=${r.cache||'unknown'} | transfer=${r.transferBytes??'unknown'} B | encoded=${r.encodedBytes??'unknown'} B | duration=${ms.toFixed(3)} ms | ${r.assetIdKind||'unknown'}`);}
  if(total&&(r.event==='END'||r.event==='ERROR'))write(`${r.at} ASSET SUMMARY (received Resource Timing; may arrive late; revalidation and worker coverage need CDP corroboration): ${assets.size} unique identifiers; ${[...assets.values()].filter(a=>a.count>1).length} repeated; ${[...assets.values()].reduce((s,a)=>s+a.bytes,0)} reported transfer bytes`);
  if(total&&r.event==='START'){phases.set(r.context,[]);starts.set(r.context,Date.parse(r.at));if(phases.size>128){const oldest=phases.keys().next().value;phases.delete(oldest);starts.delete(oldest);}}
  if(r.event==='END'&&!r.stage.startsWith('customer.')&&!r.stage.startsWith('photograph.')){spans.push(r);if(spans.length>256)spans.shift();}
  if(r.event==='END'&&r.stage.startsWith('customer.')&&!total){const rows=phases.get(r.context);if(rows){rows.push(r);if(rows.length>40)rows.shift();}}
  if(total&&(r.event==='END'||r.event==='ERROR')){const rows=phases.get(r.context)||[];write(`${r.at} [${r.context}] SLOWEST customer phases: ${rows.sort((a,b)=>b.durationMs-a.durationMs).slice(0,5).map(x=>`${x.stage}=${x.durationMs.toFixed(3)} ms`).join('; ')||'none completed'} (nested/parallel renderer stages overlap; do not add them)`);const slow=spans.filter(x=>Date.parse(x.startedAt)>=starts.get(r.context)&&Date.parse(x.at)<=Date.parse(r.at)).sort((a,b)=>b.durationMs-a.durationMs).slice(0,5);write(`${r.at} [${r.context}] SLOWEST received renderer spans during this tap: ${slow.map(x=>`${x.stage}=${x.durationMs.toFixed(3)} ms`).join('; ')||'none received yet'} (cross-frame/worker delivery can arrive out of order; elapsed spans overlap)`);phases.delete(r.context);starts.delete(r.context);}
  return true;
 }};
}
