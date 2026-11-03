// Diagnostic-only instrumentation: no shader/texture/geometry substitutions.
(() => {
 const B=globalThis.MMEPerf,clean=x=>{try{const url=new URL(String(x?.url||x),location.href);if(['data:','blob:'].includes(url.protocol))return '[embedded asset]';return url.pathname.split('/').pop().slice(0,100);}catch{return 'resource';}};
 const controller=new AbortController(),pending=new Map();let serial=0;
 B.transportArm=new URLSearchParams(location.search).get('transport')||'parallel';
 if(!['serial','parallel','decoded'].includes(B.transportArm))throw Error('Unknown environment transport arm');
 B.pendingWrites=[];
 B.cancel=reason=>{B.mark('cancel.requested');controller.abort(reason||'Owner cancelled');try{globalThis.mmeLive?.pause();}catch{}for(const c of document.querySelectorAll('canvas')){try{c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();}catch{}}};
 const nativeFetch=globalThis.fetch;
 globalThis.fetch=async function(input,options={}){
  const id=++serial,name=clean(input),start=performance.now(),local=new AbortController();
  const signals=[controller.signal,options.signal,input?.signal].filter(Boolean);
  const abort=()=>local.abort();for(const signal of signals){if(signal.aborted)abort();else signal.addEventListener('abort',abort,{once:true});}
  pending.set(id,{name,startMs:start});
  try{const r=await nativeFetch(input,{...options,signal:local.signal});B.mark('request.'+id,{name,status:r.status,ok:r.ok,headersAtMs:performance.now(),startMs:start});
   for(const method of ['arrayBuffer','json','text','blob']){const original=r[method].bind(r);r[method]=()=>B.span('body.'+method+':'+name,original);}return r;
  }catch(e){B.errors.push({name:'request:'+name,stage:B.stage,message:e.message,atMs:performance.now()});throw e;}
  finally{pending.delete(id);/* Keep cancellation linked through response-body consumption. Listeners are once-only and scoped to this bounded scene. */}
 };
 const report=B.report.bind(B);B.report=()=>{const r=report();r.marks['transport.state']={name:B.transportArm,pendingHeaders:pending.size};for(const [id,p]of pending)r.marks['pending.'+id]={...p,waitingMs:performance.now()-p.startMs};return r;};
 try{new PerformanceObserver(list=>{for(const r of list.getEntries()){if(r.entryType==='resource'){
  const name=clean(r.name);B.spans.push({name:'network.total:'+name,startMs:r.startTime,durationMs:r.duration,kind:'Resource Timing; overlaps headers/body/decoding; not additive'});
  B.spans.push({name:'network.ttfb:'+name,startMs:r.requestStart,durationMs:Math.max(0,r.responseStart-r.requestStart),kind:'request to first response byte'});
  B.spans.push({name:'network.body:'+name,startMs:r.responseStart,durationMs:Math.max(0,r.responseEnd-r.responseStart),kind:'transferBytes='+r.transferSize+' encodedBytes='+r.encodedBodySize+' decodedBytes='+r.decodedBodySize+'; zero transfer alone does not prove cache hit'});
 }else B.spans.push({name:'mainThread.longTask',startMs:r.startTime,durationMs:r.duration,kind:'Long Task API; not GPU time'});}}).observe({entryTypes:['resource','longtask']});}catch{}
 let expected=performance.now()+250;const lag=setInterval(()=>{const now=performance.now(),late=now-expected;if(late>50)B.spans.push({name:'eventLoop.delay',startMs:expected,durationMs:late,kind:'Parent UI may also be delayed by same-thread work'});expected=now+250;},250);
 addEventListener('pagehide',()=>{clearInterval(lag);controller.abort();},{once:true});
 const original=HTMLCanvasElement.prototype.getContext,seen=new WeakSet();HTMLCanvasElement.prototype.getContext=function(...a){const gl=original.apply(this,a);if(gl&&a[0]==='webgl2'&&!seen.has(gl)){seen.add(gl);for(const name of ['texImage2D','texSubImage2D','texImage3D','bufferData','getProgramParameter']){const call=gl[name];gl[name]=function(...args){const start=performance.now();try{return call.apply(this,args);}finally{const duration=performance.now()-start;if(duration>.5)B.spans.push({name:'gl.'+name+'.cpuWall',startMs:start,durationMs:duration,kind:'CPU API duration, may include driver wait; not isolated GPU timing'});}};}}return gl;};
 B.mark('diagnostic.installed');
})();
