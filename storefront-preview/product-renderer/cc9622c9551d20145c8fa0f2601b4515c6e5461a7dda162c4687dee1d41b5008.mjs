// Diagnostic only. GPU timestamps are polled asynchronously, never forced with
// finish(), readPixels() or a fence. Unsupported/disjoint results stay unknown.
export function createFrameGPUProfile(renderer,{enabled=false,maxSamples=18,maxPending=6,now=()=>performance.now()}={}){
 const gl=renderer.getContext();let ext=null,stopped=false,attempts=0;
 const pending=[],rows=[],stack=[];
 if(enabled)try{ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');}catch{}
 const memory=()=>({geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programs:renderer.info.programs?.length??null});
 function discard(reason){for(const p of pending){rows.push({...p.row,gpuMs:null,reason});gl.deleteQuery(p.query);}pending.length=0;}
 function poll(){
  if(!ext||stopped||!pending.length)return;
  if(gl.isContextLost()){discard('context-lost');return;}
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){discard('disjoint');return;}
  for(let i=0;i<pending.length;){const p=pending[i];if(!gl.getQueryParameter(p.query,gl.QUERY_RESULT_AVAILABLE)){i++;continue;}
   const ns=gl.getQueryParameter(p.query,gl.QUERY_RESULT);rows.push({...p.row,gpuMs:ns/1e6,reason:null});gl.deleteQuery(p.query);pending.splice(i,1);
  }
 }
 function measure(label,fn){
  if(!enabled||stopped||attempts>=maxSamples)return fn();
  attempts++;poll();const nested=stack.length>0;
  const query=ext&&!nested&&pending.length<maxPending&&!gl.isContextLost()?gl.createQuery():null;
  const beforeCalls=renderer.info.render.calls,beforeTriangles=renderer.info.render.triangles,autoReset=renderer.info.autoReset,start=now();renderer.info.autoReset=false;stack.push(label);
  if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
  try{return fn();}finally{
   if(query)gl.endQuery(ext.TIME_ELAPSED_EXT);stack.pop();renderer.info.autoReset=autoReset;
   const row={label,cpuMs:now()-start,drawCalls:renderer.info.render.calls-beforeCalls,triangles:renderer.info.render.triangles-beforeTriangles,memory:memory()};
   if(query)pending.push({query,row});else rows.push({...row,gpuMs:null,reason:!ext?'unsupported':nested?'nested':'pending-limit-or-context-lost'});
  }
 }
 function report(){poll();return {enabled,supported:!!ext,scope:'Asynchronous GPU elapsed time only where supported; CPU submission may overlap GPU. Draw counts include nested reflection draws. No GPU timing for cross-context Canvas2D copies.',attempts,pending:pending.length,rows:rows.map(r=>({...r}))};}
 function dispose(){if(stopped)return;poll();discard('disposed-before-result');stopped=true;}
 return {measure,report,dispose};
}
