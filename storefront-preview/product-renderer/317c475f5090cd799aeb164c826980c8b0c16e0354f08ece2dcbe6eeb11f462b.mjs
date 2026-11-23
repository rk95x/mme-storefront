// Context-free transport only: no decoding, images, shaders, canvas or WebGL.
export function reflectionBytePrefetch(entries,{fetcher=fetch,record=()=>{},mayStart=()=>true}={}){
  if(entries.reduce((n,e)=>n+e.bytes,0)>24*1024*1024)throw Error('Reflection prefetch memory bound exceeded');
  const jobs=new Map(entries.map(e=>[e.url,{...e,status:'queued'}]));
  if(jobs.size!==entries.length)throw Error('Duplicate reflection resource');
  let stopped=false,running=false,disposed=false;
  const controller=new AbortController();
  const snapshot=()=>({stopped,running,disposed,queued:[...jobs.values()].filter(j=>j.status==='queued').length,retainedBytes:[...jobs.values()].filter(j=>j.status==='ready').reduce((n,j)=>n+j.bytes,0)});
  async function start(){
    if(stopped||running||disposed)return;running=true;
    try{for(const job of jobs.values()){
      if(stopped||disposed||!mayStart())break;if(job.status!=='queued')continue;
      job.status='loading';record('start',{url:job.url,bytes:job.bytes});
      job.promise=(async()=>{const request=new AbortController(),abort=()=>request.abort(),timeout=setTimeout(abort,15000);controller.signal.addEventListener('abort',abort,{once:true});try{const response=await fetcher(job.url,{priority:'low',cache:'force-cache',signal:request.signal});if(!response.ok)throw Error('Reflection prefetch HTTP '+response.status);const bytes=await response.arrayBuffer();if(bytes.byteLength!==job.bytes)throw Error('Reflection prefetch byte length differs');job.status='ready';record('ready',{url:job.url,bytes:job.bytes});return bytes;}finally{clearTimeout(timeout);controller.signal.removeEventListener('abort',abort);}})();
      try{await job.promise;}catch(error){job.status='failed';record('failure',{url:job.url,message:error.message});}
    }}finally{running=false;}
  }
  // Only requests already started are handed over. Unstarted resources retain
  // the renderer's normal parallel foreground loading path and integrity checks.
  function claim(url,bytes){
    const job=jobs.get(url);if(!job||job.bytes!==bytes||!job.promise||job.status==='failed'||job.claimed||disposed)return null;
    job.claimed=true;record('claim',{url,bytes,inFlight:job.status==='loading'});
    return job.promise.finally(()=>jobs.delete(url));
  }
  return {start,claim,snapshot,stop(){stopped=true;record('stop',snapshot());},dispose(){disposed=true;stopped=true;controller.abort();jobs.clear();}};
}
