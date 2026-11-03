import {installTelemetry} from './telemetry.mjs';
import {turboScope} from '/weekend/turbo-scope.mjs';
const B=installTelemetry();B.optimisedStartup=new URLSearchParams(location.search).get('startup')!=='original';B.auditShaderSources=new URLSearchParams(location.search).has('shaderAudit');const q=new URLSearchParams(location.hash.slice(1)),jobId=q.get('jobId');
B.asyncShadowWait=B.optimisedStartup;
addEventListener('pagehide',()=>{B.cancelled=true;},{once:true});
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.jobId===jobId&&e.data.type==='mme-live-command'&&e.data.action==='dispose'&&!B.startupComplete)B.cancelled=true;});
const send=(type,data={})=>parent.postMessage({type,jobId,...data},location.origin);
const stage=(stage,name)=>{B.mark(stage);send('viewer-stage',{stage,name});};
async function main(){
  if(!jobId||!isSecureContext)throw Error('Secure customer scene required');
  const c=JSON.parse(q.get('config')),expected=q.get('geometryHash');
  B.shadow=turboScope(c,expected);globalThis.MME_BENCH_BUILD={revision:'adaptive-032-1'};
  // Geometry has no camera/lighting dependency. Begin its existing validated path
  // while the manifest and the larger scene module graph are loading.
  // Start context-free downloads/decoding while the previous photograph drains.
  // None of these modules creates a WebGL context or draws a frame.
  const graphicsGate=new URLSearchParams(location.search).has('awaitGraphicsAdmission')?new Promise((resolve,reject)=>{
   const listener=e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.jobId===jobId&&e.data.type==='viewer-graphics-admitted'){clearTimeout(timer);removeEventListener('message',listener);B.mark('graphics.admitted');resolve();}};
   const timer=setTimeout(()=>{removeEventListener('message',listener);reject(Error('Photograph graphics admission timed out'));},12000);addEventListener('message',listener);send('viewer-prepare-ready');
  }):Promise.resolve();graphicsGate.catch(()=>{});
  const earlyGeometry=B.optimisedStartup?B.span('startup.geometry.overlap',()=>graphicsGate.then(()=>import('./catalogue.mjs')).then(module=>{module.initial.catch(()=>{});return true;})):null;
  earlyGeometry?.catch(()=>{});
  // Only compressed bytes, after exclusive photographic admission. Applying a
  // shared shadow still requires the full current geometry/capability proof.
  if(B.optimisedStartup&&new URLSearchParams(location.search).has('preparedShadowAudit')&&c.sizeId==='298'&&c.fixing==='ADHESIVE'&&c.face==='SG'&&c.back==='MG'){
   void graphicsGate.then(async()=>{
    if(B.cancelled)return;
    const [{createShadowTransport},{entries}]=await Promise.all([import('./shadow-transport-prefetch.mjs'),import('./shadow-envelope-registry.mjs')]);
    if(B.cancelled)return;
    const transport=B.shadowTransport=createShadowTransport({record:row=>{B.spans.push({name:row.name,startMs:row.startMs,durationMs:row.durationMs});B.mark('shadow.transport.status',{status:row.status});}});
    addEventListener('pagehide',()=>transport.dispose(),{once:true});
    addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.jobId===jobId&&e.data.type==='mme-live-command'&&e.data.action==='dispose')transport.dispose();});
    transport.start(entries[0]?.resource);
   }).catch(()=>{});
  }


  if(B.optimisedStartup){void import('./resources.mjs').catch(()=>{});void import('/turbo-customer-6.3.0/startup-6.3.0/assets.mjs').catch(()=>{});}
  const manifest=await B.span('startup.reviewManifest.load',async()=>await(await fetch('/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/review-manifest.json')).json());
  window.mmeCompositionCamera=manifest.openingCamera;window.mmeWallReview=manifest;
  stage('canonical','Preparing your exact sign geometry');
  await B.span('startup.graphicsAdmission',()=>graphicsGate);if(B.cancelled)throw Error('3D preparation cancelled');
  await import('./still-app.js');
  for(const[k,v]of Object.entries(c))if(!['face','back'].includes(k)&&mmeCatalogue.configuration[k]!==v)throw Error('Requested configuration differs: '+k);
  if(mmeMetrics.geometryHash!==expected)throw Error('Requested geometry hash differs');
  const placement=mmeLowerHeroAssembly(),axes=mmeValidateMountedAxes();
  if(axes.mounting!==c.fixing||!axes.validated)throw Error('Mounting validation failed');
  stage('shadow','Preparing the sign’s wall shadow');const shadow=await B.span('shadow.begin',()=>localReflectionProof.beginShadow());let done=shadow.completed||0;
  while(done<shadow.total){const r=await localReflectionProof.shadowBatch(32);if(r.completed<=done)throw Error('Shadow preparation stalled');done=r.completed;stage('shadow','Preparing the original wall shadow '+Math.round(done/shadow.total*100)+'%');await new Promise(r=>setTimeout(r,0));}
  const progress=B.optimisedStartup?setInterval(()=>stage('shadow','Waiting for the complete original wall shadow'),1000):null;try{await B.span('shadow.complete',()=>localReflectionProof.finishShadow());}finally{clearInterval(progress);}stage('reflections','Preparing the approved reflections');
  await B.span('reflections.prepare',async()=>{await localReflectionProof.prepareHelper();await localReflectionProof.apply();brassProof.apply();if(!rightFinishProof.apply().applied)throw Error('Hardware finish unavailable');});
  stage('finishes','Preparing the approved finishes');const finishes=await B.span('finishes.prepare',async()=>{const f=await installLockedFinishes();await f.prepare();f.select(q.get('mode')||'GOLD');return f;});
  await B.span('first-live-render',()=>mmeLive.enter({pose:{yaw:0,pitch:0,zoom:1}}));B.checkGL();mmeLive.pause();B.startupComplete=true;
  if(JSON.stringify(axes)!==JSON.stringify(mmeValidateMountedAxes()))throw Error('Mounting changed');
  window.reviewJobResult={status:'complete',receipt:{jobId,requested:c,geometryHash:expected,placement,axes,finish:finishes.stats()}};
  await B.span('startup.bridge.install',()=>import('./live-driver.js'));stage('first-frame','Your genuine 3D frame is ready');
  send('composition-complete',{liveReady:true,geometryHash:expected,number:c.number,address:c.address});
  document.querySelector('#canvas').addEventListener('webglcontextlost',e=>{e.preventDefault();send('mme-live-error',{message:'WebGL context lost'});});
}
main().catch(e=>{B.fail('startup',e);window.mmeLive?.pause();send('composition-error',{message:e.message,stack:e.stack});});
addEventListener('message',async e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.jobId!==jobId)return;
  try{if(m.type==='locked-colourway'){const receipt=await mmeLive.updateFinish(m.mode);send('colourway-applied',{mode:m.mode,receipt});}}
  catch(e){send('mme-live-error',{message:e.message});}
});
