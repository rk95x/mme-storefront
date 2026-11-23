import {requireHardwareFinish} from './hardware-finish-admission.mjs';
import {createFirstFrameProgressReporter} from './first-frame-progress.mjs';
import {installTelemetry} from './telemetry.mjs';
import {turboScope} from '/product-renderer/weekend/turbo-scope.mjs';
const B=installTelemetry();B.optimisedStartup=new URLSearchParams(location.search).get('startup')!=='original';B.auditShaderSources=new URLSearchParams(location.search).has('shaderAudit');const q=new URLSearchParams(location.hash.slice(1)),jobId=q.get('jobId');
B.wallFreePresentation=true;B.asyncShadowWait=B.optimisedStartup;B.deferLegacyPlate=B.optimisedStartup;
addEventListener('pagehide',()=>{B.cancelled=true;},{once:true});
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.jobId===jobId&&e.data.type==='mme-live-command'&&e.data.action==='dispose'&&!B.startupComplete)B.cancelled=true;});
const send=(type,data={})=>parent.postMessage({type,jobId,...data},location.origin);
// Terminal ownership starts before the scene's asynchronous imports, not only after mmeLive exists.
let startupSettled=false,startupTask,terminalTask;B.rendererAllocated=false;
window.__mmeQuiesceRenderer=()=>terminalTask??=(async()=>{
 B.cancel();const start=performance.now();let timer;
 try{await Promise.race([startupTask,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Terminal queue deadline exceeded')),15000);})]);}finally{clearTimeout(timer);}
 if(!startupSettled)throw Error('Renderer startup has not settled');
 if(window.mmeLive?.quiesceDestroyed)return window.mmeLive.quiesceDestroyed();
 // Startup ended before live ownership existed. Mandatory context/resource disposal follows in the parent.
 return {queueDrainedMs:performance.now()-start,startupSettled:true,liveNeverCreated:true,nativeMemoryReclaimed:null};
})();
window.__mmeReleaseDestroyedRenderer=()=>{
 if(!startupSettled||B.rendererAllocated||window.mmeLive)throw Error('Pre-context release ownership mismatch');
 B.cancel();const canvas=document.querySelector('#canvas');if(canvas){canvas.width=0;canvas.height=0;}
 return {stageOutcomes:{preparationCancelled:'returned',drawingBufferReleased:'returned'},errors:[],contextLostObserved:null,nativeMemoryReclaimed:null};
};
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
  const usePreparedShadowTransport=!B.wallFreePresentation&&B.optimisedStartup&&new URLSearchParams(location.search).has('preparedShadowAudit')&&c.sizeId==='298'&&c.fixing==='ADHESIVE'&&c.face==='SG'&&c.back==='MG';
  // Declare admission before asynchronous creation; missing/pending ownership stays fail-closed.
  B.shadowTransportAdmission=Object.freeze({schema:'mme-shadow-transport-admission/1',required:usePreparedShadowTransport});
  if(usePreparedShadowTransport){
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


  if(B.optimisedStartup){void import('./resources.mjs').catch(()=>{});void import('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/outdoor-white-final.js').then(m=>m.prepareHDRI('white_studio_06')).catch(()=>{});void import('/product-renderer/turbo-customer-6.3.0/startup-6.3.0/assets.mjs').catch(()=>{});}
  const manifest=await B.span('startup.reviewManifest.load',async()=>await(await fetch('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/review-manifest.json')).json());
  window.mmeCompositionCamera=manifest.openingCamera;window.mmeWallReview=manifest;
  stage('canonical','Preparing your exact sign geometry');
  await B.span('startup.graphicsAdmission',()=>graphicsGate);if(B.cancelled)throw Error('3D preparation cancelled');
  // Join the already-started catalogue module evaluation before another import
  // graph reads its top-level-await exports. Geometry itself remains overlapped.
  // Safari has reported an uninitialised 'initial' binding on a cached reopen.
  if(earlyGeometry)await earlyGeometry;
  await B.span('startup.scene.module-and-initialisation',()=>import('./still-app.js'));if(B.cancelled)throw Error('3D preparation cancelled');
  for(const[k,v]of Object.entries(c))if(!['face','back'].includes(k)&&mmeCatalogue.configuration[k]!==v)throw Error('Requested configuration differs: '+k);
  if(mmeMetrics.geometryHash!==expected)throw Error('Requested geometry hash differs');
  const placement=mmeLowerHeroAssembly(),axes=mmeValidateMountedAxes();
  if(axes.mounting!==c.fixing||!axes.validated)throw Error('Mounting validation failed');
  B.mark('shadow.wallReceiverOmitted',{reason:'wall-free-live-presentation',cacheState:'not-requested'});stage('reflections','Preparing the approved reflections');
  await B.span('reflections.prepare',async()=>{await localReflectionProof.prepareHelper();await localReflectionProof.apply();brassProof.apply();requireHardwareFinish(c,rightFinishProof.apply());});
  stage('finishes','Preparing the approved finishes');const finishes=await B.span('finishes.prepare',async()=>{const f=await installLockedFinishes();await f.prepare();await f.selectPair({face:c.face,back:c.back});return f;});
  const firstFrameProgress=createFirstFrameProgressReporter({jobId,source:parent,origin:location.origin,isCurrent:()=>!B.cancelled});
  B.resourceInventory?.('before-first-frame');try{await B.span('first-live-render',()=>mmeLive.enter({pose:{yaw:0,pitch:0,zoom:1},onFirstFrameProgress:firstFrameProgress.report}));}finally{firstFrameProgress.dispose();}B.mark('frame.first-complete');B.resourceInventory?.('first-frame');B.startupCallProfile?.stop();B.checkGL();mmeLive.pause();B.startupComplete=true;
  if(JSON.stringify(axes)!==JSON.stringify(mmeValidateMountedAxes()))throw Error('Mounting changed');
  window.reviewJobResult={status:'complete',receipt:{jobId,requested:c,geometryHash:expected,placement,axes,finish:finishes.stats()}};
  await B.span('startup.bridge.install',()=>import('./live-driver.js'));B.resourceInventory?.('bridge-ready');stage('first-frame','Your genuine 3D frame is ready');
  send('composition-complete',{liveReady:true,geometryHash:expected,number:c.number,address:c.address});
  document.querySelector('#canvas').addEventListener('webglcontextlost',e=>{e.preventDefault();send('mme-live-error',{message:'WebGL context lost'});});
}
startupTask=main().catch(e=>{B.startupCallProfile?.stop();B.fail('startup',e);window.mmeLive?.pause();if(!B.cancelled)send('composition-error',{message:e.message,stack:e.stack});}).finally(()=>{startupSettled=true;});
addEventListener('message',async e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.jobId!==jobId)return;
  try{if(m.type==='locked-colourway'){const receipt=await mmeLive.updateFinish(m.mode);send('colourway-applied',{mode:m.mode,receipt});}}
  catch(e){send('mme-live-error',{message:e.message});}
});

let materialRevision=0;
addEventListener('message',async e=>{
 const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.jobId!==jobId||m.type!=='material-pair')return;
 try{
  const c=JSON.parse(q.get('config'));for(const k of ['productId','sizeId','fixing'])if(m[k]!==c[k])throw Error('Material command geometry identity changed');
  if(m.geometryHash!==q.get('geometryHash')||!Number.isSafeInteger(m.revision)||m.revision<=materialRevision||typeof m.commandId!=='string'||!m.commandId)throw Error('Stale material command');
  materialRevision=m.revision;const receipt=await mmeLive.updateMaterialPair({face:m.face,back:m.back});
  send('material-pair-applied',{commandId:m.commandId,revision:m.revision,geometryHash:m.geometryHash,productId:m.productId,sizeId:m.sizeId,fixing:m.fixing,face:m.face,back:m.back,...receipt});
 }catch(error){send('mme-live-error',{message:error.message});}
});
