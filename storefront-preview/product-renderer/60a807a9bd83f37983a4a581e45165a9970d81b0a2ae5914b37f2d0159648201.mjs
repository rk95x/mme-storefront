// Prototype only: serial byte delivery into the browser's existing HTTP cache.
// No retained bodies, decoding, images, canvas, graphics, or application-cache writes.
export function createIdleCachePrimer(entries,{fetcher=fetch,mayStart=()=>true,record=()=>{},maximumMs=15000}={}){
 if(entries.length>3||entries.some(e=>!Number.isSafeInteger(e.bytes)||e.bytes<=0||e.bytes>6*1024*1024)||entries.reduce((n,e)=>n+e.bytes,0)>16*1024*1024)throw Error('Cache primer byte bound exceeded');
 if(new Set(entries.map(e=>e.url)).size!==entries.length)throw Error('Duplicate cache primer resource');
 const jobs=entries.map(e=>({...e,status:'queued',receivedBytes:0}));let stopped=false,running=false,disposed=false,activeController;
 const snapshot=()=>({stopped,running,disposed,retainedBodyBytes:0,jobs:jobs.map(j=>({...j}))});
 async function start(){if(stopped||running||disposed)return;running=true;try{for(const job of jobs){
  if(stopped||disposed||!mayStart())break;if(job.status!=='queued')continue;
  const controller=activeController=new AbortController(),timer=setTimeout(()=>controller.abort(),maximumMs);job.status='loading';record('start',{url:job.url});
  try{const response=await fetcher(job.url,{priority:'low',cache:'force-cache',credentials:'same-origin',signal:controller.signal});if(!response.ok||!response.body)throw Error('Cache primer response unavailable');
   const reader=response.body.getReader();try{for(;;){const part=await reader.read();if(part.done)break;job.receivedBytes+=part.value.byteLength;if(job.receivedBytes>job.bytes){await reader.cancel();throw Error('Cache primer length exceeds bound');}}}finally{reader.releaseLock();}
   if(job.receivedBytes!==job.bytes)throw Error('Cache primer length differs');job.status='ready';record('ready',{url:job.url,bytes:job.receivedBytes});
  }catch(error){job.status='failed';job.error=error.name;record('failed',{url:job.url,error:error.name});}finally{clearTimeout(timer);if(activeController===controller)activeController=null;}
 }}finally{running=false;}}
 // Do not interrupt an already-started response at3Dtap: complete atlowpriority
 // so browser cache can satisfy the original consumer. No queued work may start.
 // Actual in-flight coalescing must be measured before this prototype can ship.
 return{start,snapshot,stop(){stopped=true;record('stop',snapshot());},dispose(){disposed=true;stopped=true;activeController?.abort();}};
}
