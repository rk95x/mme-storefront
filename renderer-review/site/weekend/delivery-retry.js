// Bounded retries for idempotent render admission and authenticated retrieval.
// Retried admissions use the same immutable configuration and durable render key.
export async function deliver(path,init={},consume=r=>r.json(),{fetchImpl=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),report=event=>{if(typeof document!=='undefined'){const el=document.documentElement;let rows=[];try{rows=JSON.parse(el.dataset.deliveryRetries||'[]')}catch{}rows.push(event);el.dataset.deliveryRetries=JSON.stringify(rows.slice(-60));}}}={}){
 const start=Date.now();let last;
 for(let attempt=0;attempt<4;attempt++){
  try{
   const r=await fetchImpl(path,{...init,signal:AbortSignal.timeout(Math.max(1000,Math.min(init.method==='POST'?45000:20000,90000-(Date.now()-start))))});
   if(!r.ok){const text=await r.text();let j;try{j=JSON.parse(text)}catch{}const e=Error(j?.error||'Preview connection interrupted. Your choices are retained.');e.retryable=[408,425,429,500,502,503,504].includes(r.status);e.http=r.status;e.detail=j?'JSON error':text.slice(0,180);throw e;}
   return await consume(r);
  }catch(e){last=e;if(e.retryable===false||attempt===3||Date.now()-start>=85000)throw e;report({at:Date.now(),path,attempt:attempt+1,http:e.http||null,error:e.detail||e.name});await sleep([250,750,1500][attempt]);}
 }
 throw last;
}
