const original='/approved-gold-review-v1/hero-wall-approved-mount-v3/',q=new URLSearchParams(location.hash.slice(1)),jobId=q.get('jobId');
const send=(type,data={})=>parent.postMessage({type,jobId,...data},location.origin);
const stage=(stage,name)=>send('viewer-stage',{stage,name,frameElapsedMs:performance.now()});
async function main(){
 if(!jobId||!isSecureContext)throw Error('Secure customer scene required');
 const manifest=await(await fetch(original+'review-manifest.json')).json();
 window.mmeCompositionCamera=manifest.openingCamera;window.mmeWallReview=manifest;
 stage('canonical','Preparing your exact sign geometry');
 // Same module and shared canonical worker as the approved engine, imported once by the browser.
 const canonical=await import('/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/catalogue.mjs');await canonical.initial;
 stage('scene','Loading the approved scene and lighting');
 await import('/approved-gold-review-v1/hero-wall-approved-mount-v3/still-app.js');
 const requested={...manifest.configuration,number:q.get('number'),address:q.get('address'),sizeId:q.get('sizeId')};
 for(const [k,v]of Object.entries(requested))if(mmeCatalogue.configuration[k]!==v)throw Error('Configuration differs');
 if(mmeMetrics.geometryHash!==q.get('geometryHash'))throw Error('Canonical geometry differs');
 const placement=mmeLowerHeroAssembly(),axes=mmeValidateMountedAxes();
 if(mmeMetrics.hardwareCount!==0||axes.partsChecked!==2||axes.mounting!=='ADHESIVE')throw Error('Adhesive construction verification failed');
 stage('shadow','Preparing the sign’s wall shadow');const shadow=await localReflectionProof.beginShadow();let done=0;
 while(done<shadow.total){const r=await localReflectionProof.shadowBatch(32);if(r.completed<=done)throw Error('Shadow preparation stalled');done=r.completed;await new Promise(r=>setTimeout(r,0));}
 await localReflectionProof.finishShadow();stage('reflections','Preparing the approved reflections');
 await localReflectionProof.prepareHelper();await localReflectionProof.apply();brassProof.apply();if(!rightFinishProof.apply().applied)throw Error('Hardware finish unavailable');
 stage('finishes','Preparing Gold, Silver and Rose Gold');const finishes=await installLockedFinishes();await finishes.prepare();
 const requestedMode=q.get('mode')||'GOLD';if(!['GOLD','SILVER','ROSE'].includes(requestedMode))throw Error('Locked finish required');finishes.select(requestedMode);
 await mmeLive.enter({pose:{yaw:0,pitch:0,zoom:1}});mmeLive.pause();stage('first-frame','Your genuine 3D frame is ready');
 if(JSON.stringify(axes)!==JSON.stringify(mmeValidateMountedAxes()))throw Error('Mounting axes changed');
 window.reviewJobResult={status:'complete',receipt:{jobId,requested:{number:requested.number,address:requested.address},geometryHash:mmeMetrics.geometryHash,placement,axes,finish:finishes.stats()}};
 await import('/approved-gold-review-v1/hero-wall-approved-mount-v3/live-driver.js');
 send('composition-complete',{liveReady:true,geometryHash:mmeMetrics.geometryHash,number:requested.number,address:requested.address});
}
main().catch(e=>{window.mmeLive?.pause();send('composition-error',{message:String(e.message||e)});});
addEventListener('message',async e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.jobId!==jobId)return;
 try{if(m.type==='locked-colourway'){const receipt=await mmeLive.updateFinish(m.mode);send('colourway-applied',{mode:m.mode,receipt});}if(m.type==='inspection-pose')mmeLive.setTarget(m.pose);}catch{send('composition-error',{});}
});
