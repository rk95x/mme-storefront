// Yield while the original submitted GPU work completes; never expose a partial image.
export async function waitForGPU(gl,{cancelled=()=>false,timeoutMs=120000}={}){
 if(typeof gl.fenceSync!=='function')return {fallback:'synchronous-readback'};
 const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!sync)return {fallback:'synchronous-readback'};
 const start=performance.now();gl.flush();
 try{for(;;){if(cancelled()||gl.isContextLost())throw Error('Shadow preparation cancelled or context lost');const state=gl.clientWaitSync(sync,0,0);if(state===gl.ALREADY_SIGNALED||state===gl.CONDITION_SATISFIED)return {elapsedMs:performance.now()-start};if(state===gl.WAIT_FAILED)throw Error('Shadow GPU fence failed');if(performance.now()-start>timeoutMs)throw Error('Shadow GPU wait exceeded limit');await new Promise(resolve=>setTimeout(resolve,16));}}finally{gl.deleteSync(sync);}
}
