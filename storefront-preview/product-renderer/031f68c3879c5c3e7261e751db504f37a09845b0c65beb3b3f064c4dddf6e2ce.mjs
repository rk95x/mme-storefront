// A lifecycle barrier, not proof of native reclamation or a faster driver teardown.
export function createTerminalQuiescence({stop,drain,getContext,now=()=>performance.now(),wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),timeoutMs=15000,queueTimeoutMs=8000,setTimer=setTimeout,clearTimer=clearTimeout}){
 let pending;
 return function quiesce(){
  if(pending)return pending;
  // Stop new scheduling synchronously, before any yielding operation.
  let stopError;try{stop();}catch(e){stopError=e;}
  pending=(async()=>{
   const start=now();if(stopError)throw stopError;
   // Timeout rejects admission; parent still performs mandatory terminal cleanup.
   let timer;try{await Promise.race([drain(),new Promise((_,reject)=>{timer=setTimer(()=>reject(Error('Terminal queue deadline exceeded')),queueTimeoutMs);})]);}finally{clearTimer(timer);}
   const queueDrainedMs=now()-start;
   const gl=getContext();if(!gl||gl.isContextLost())return {queueDrainedMs,contextAlreadyLost:true,nativeMemoryReclaimed:null};
   if(typeof gl.fenceSync!=='function'||typeof gl.clientWaitSync!=='function')throw Error('Terminal WebGL2 fence unavailable');
   const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!sync)throw Error('Terminal fence creation failed');
   const fenceStart=now();let polls=0;
   try{
    gl.flush();
    while(true){
     const status=gl.clientWaitSync(sync,0,0);polls++;
     if(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED)return {queueDrainedMs,fenceWaitMs:now()-fenceStart,polls,nativeMemoryReclaimed:null};
     if(status===gl.WAIT_FAILED)throw Error('Terminal GPU fence failed');
     if(status!==gl.TIMEOUT_EXPIRED)throw Error('Unexpected terminal GPU fence status');
     if(now()-fenceStart>=timeoutMs)throw Object.assign(Error('Terminal GPU fence deadline exceeded'),{
      code:'MME_TERMINAL_FENCE_DEADLINE',
      terminalQuiescence:{schedulingStopped:true,queueDrained:true,queueDrainedMs,fenceWaitMs:now()-fenceStart,deadlineMs:timeoutMs,polls}
     });
     await wait(16);
    }
   }finally{gl.deleteSync(sync);}
  })();
  return pending;
 };
}
