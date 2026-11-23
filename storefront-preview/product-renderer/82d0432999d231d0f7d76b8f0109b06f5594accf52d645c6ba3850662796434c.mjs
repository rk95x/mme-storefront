// Bounded, instance-local version of the retained gpu-startup-diagnostic call
// attribution. CPU call duration is not GPU duration.
// No extra GL queries, synchronisation, draws, pixel readbacks or resource copies.
export function installStartupCallProfile(renderer,B,{now=()=>performance.now(),setTimer=setTimeout,clearTimer=clearTimeout}={}){
 const gl=renderer.getContext(),rows=new Map(),restores=[];let stopped=false,timer;
 const methods=['compileShader','linkProgram','getProgramParameter','getShaderParameter','getProgramInfoLog','getShaderInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation','texImage2D','texSubImage2D','texStorage2D','texImage3D','texSubImage3D','bufferData','bufferSubData','generateMipmap','drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','blitFramebuffer'];
 const skipped=[];
 function wrap(object,key,make){
  const original=object[key];if(typeof original!=='function')return;
  const descriptor=Object.getOwnPropertyDescriptor(object,key),wrapped=make(original);
  try{Object.defineProperty(object,key,{configurable:true,writable:true,value:wrapped});}
  catch{skipped.push(key);return;}
  restores.push(()=>{if(object[key]===wrapped){if(descriptor)Object.defineProperty(object,key,descriptor);else delete object[key];}});
 }
 for(const method of methods)wrap(gl,method,original=>function(...args){
  if(stopped)return original.apply(this,args);
  const phase=B.costPhase||B.stage||'startup',key=phase+'|'+method;
  // Bound memory even if a diagnostic caller supplies arbitrary phase labels.
  let row=rows.get(key);if(!row&&rows.size<160){row={phase,method,calls:0,cpuMs:0,maxCallMs:0,submittedElements:0,maxWidth:0,maxHeight:0};rows.set(key,row);}
  const t=now();try{return original.apply(this,args);}finally{if(row){const elapsed=now()-t;row.calls++;row.cpuMs+=elapsed;row.maxCallMs=Math.max(row.maxCallMs,elapsed);
   if(method==='drawArrays'||method==='drawElements')row.submittedElements+=Number(args[method==='drawArrays'?2:1])||0;
   if(method==='drawArraysInstanced'||method==='drawElementsInstanced')row.submittedElements+=(Number(args[method==='drawArraysInstanced'?2:1])||0)*(Number(args[method==='drawArraysInstanced'?3:4])||0);
   const size=method==='texStorage2D'?[args[3],args[4]]:method==='texImage2D'&&args.length>=9?[args[3],args[4]]:method==='texSubImage2D'&&args.length>=9?[args[4],args[5]]:null;
   if(size){row.maxWidth=Math.max(row.maxWidth,Number(size[0])||0);row.maxHeight=Math.max(row.maxHeight,Number(size[1])||0);}
  }}
 });
 wrap(B,'sync',original=>function(name,fn){const prior=B.costPhase;B.costPhase=name;try{return original.call(this,name,fn);}finally{B.costPhase=prior;}});
 function report(){return{scope:'Opt-in startup CPU call attribution; overlapping submission/blocking time, not GPU execution or RSS. Compare timings only against equally instrumented runs.',stopped,rows:[...rows.values()].map(r=>({...r})),skipped:[...skipped],resources:{geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programs:renderer.info.programs?.length??null}};}
 function stop(){if(stopped)return report();stopped=true;clearTimer(timer);for(const restore of restores.reverse())restore();B.startupCallCosts=report();return B.startupCallCosts;}
 timer=setTimer(stop,30000);return{report,stop};
}
