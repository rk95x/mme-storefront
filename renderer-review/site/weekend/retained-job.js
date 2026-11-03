// An accepted durable job is not a failure merely because its worker is unavailable.
export async function retainedJob(job,{read,current=()=>true,onPending=()=>{},release=()=>{},sleep=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>Date.now()}){
 const start=now();let errors=0;
 while(['SUBMITTING','QUEUED','RUNNING'].includes(job.status)){
  if(!current())return null;
  const elapsed=now()-start;onPending(job,elapsed);if(elapsed>=30000)release();
  await sleep(errors?Math.min(10000,1000*2**errors):elapsed>60000?2000:650);
  try{job=await read(job.key);errors=0;}catch(e){
   if([401,403,404].includes(e.http||e.status))throw e;
   errors++;onPending(job,elapsed,e);if(errors>=12)throw e;
  }
 }
 return job;
}


