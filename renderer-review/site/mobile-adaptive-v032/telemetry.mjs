// Local diagnostics only: no participant submission or automatic upload.
export function installTelemetry(){
  const frames=[],marks={},errors=[];let count=0;
  const B=globalThis.MMEPerf={arm:'reuse',buffers:true,shadow:false,startup:true,frames,marks,errors,stage:'loading',spans:[],
    mark(name,data={}){marks[name]={atMs:performance.now(),...data};},
    stageStart(name){B.stage=name;},
    sync(name,fn){const t=performance.now();try{return fn();}finally{if(!B.startupComplete){B.spans.push({name:name.startsWith('frame.')?'startup.'+name:name,startMs:t,durationMs:performance.now()-t});if(B.spans.length>200)B.spans.shift();}}},async span(name,fn){const t=performance.now();try{return await fn();}finally{if(!name.startsWith('frame.')||!B.startupComplete){B.spans.push({name:name.startsWith('frame.')?'startup.'+name:name,startMs:t,durationMs:performance.now()-t});if(B.spans.length>200)B.spans.shift();}}},
    fail(name,e){errors.push({name,message:String(e?.message||e),atMs:performance.now()});},
    checkGL(){const gl=document.querySelector('#canvas')?.getContext('webgl2');if(gl?.isContextLost()||gl?.getError())throw Error('WebGL health check failed');},
    cancel(){B.cancelled=true;globalThis.mmeLive?.pause();},
    report(){return {schema:'mme-mobile-adaptive-v032',physicalDeviceVerified:false,userAgent:navigator.userAgent,configuration:globalThis.mmeCatalogue?.configuration,geometryHash:globalThis.mmeMetrics?.geometryHash,state:globalThis.mmeLive?.state(),selection:globalThis.mmeAdaptive?.snapshot(),frames:frames.slice(),marks,spans:B.spans,errors,downloads:[],timeOrigin:performance.timeOrigin};}
  };
  addEventListener('mme-live-state',()=>{const s=globalThis.mmeLive?.state();if(!s||s.busy||s.frameCount===count)return;count=s.frameCount;frames.push({atMs:performance.now(),startMs:B.frameStartedAt,elapsedMs:s.lastFrameMs,count,mode:B.renderedMode||B.arm});if(frames.length>7200)frames.shift();});
  addEventListener('error',e=>B.fail('window',e.message));addEventListener('unhandledrejection',e=>B.fail('promise',e.reason));
  return B;
}
