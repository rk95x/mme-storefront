import '/product-renderer/turbo-customer-6.3.0/startup-6.3.0/resources.mjs';import '/product-renderer/turbo-customer-6.3.0/startup-6.3.0/assets.mjs';import '/product-renderer/turbo-customer-6.3.0/startup-6.3.0/live-adapter.js';
const B=globalThis.MMEPerf;B.mark("startup.driverEvaluated");B.mark("startup.frameNavigation",Object.fromEntries(Object.entries(performance.getEntriesByType("navigation")[0]?.toJSON()||{}).filter(([,v])=>typeof v==="number")));
const q=new URLSearchParams(location.hash.slice(1)),jobId=q.get('jobId');
const send=(type,data={})=>parent.postMessage({type,jobId,...data},location.origin);
async function main(){
 if(!jobId||!isSecureContext)throw Error('Secure review required');
 const manifest=await B.span('startup.reviewManifest.await',()=>globalThis.mmeStartupReview);
 B.mark("startup.reviewManifestReady");window.mmeCompositionCamera=manifest.openingCamera;window.mmeWallReview=manifest;
 send('composition-progress',{name:'Loading canonical Botanical Bee',percent:5});B.mark("startup.rendererImportCall");await B.span('scene.moduleInitialisation',()=>import('/product-renderer/turbo-customer-6.3.0/startup-6.3.0/still-app.js'));
 for(const [k,v] of Object.entries(manifest.configuration))if(mmeCatalogue.configuration[k]!==v)throw Error('Configuration differs: '+k);
 const placement=mmeLowerHeroAssembly(),axes=mmeValidateMountedAxes();
 if(mmeMetrics.hardwareCount!==0||axes.partsChecked!==2||axes.mounting!=='ADHESIVE')throw Error('Adhesive construction verification failed');
 B.mark('shadow.start');const shadow=await B.span('shadow.begin',()=>localReflectionProof.beginShadow());let done=shadow.completed||0;
 while(done<shadow.total){const r=await B.span('shadow.batch32',()=>localReflectionProof.shadowBatch(32));if(r.completed<=done)throw Error('Shadow cache stalled');done=r.completed;send('composition-progress',{name:'Preparing retained wall shadow once',percent:15+55*done/shadow.total});await new Promise(r=>setTimeout(r,0));}
 await B.span('shadow.finish',()=>localReflectionProof.finishShadow());B.mark('shadow.end');await B.span('reflection.helperPrepare',()=>localReflectionProof.prepareHelper());await B.span('reflection.helperApply',()=>localReflectionProof.apply());brassProof.apply();if(!rightFinishProof.apply().applied)throw Error('Hardware finish unavailable');
 send('composition-progress',{name:'Preparing locked Gold, Silver and Rose Gold',percent:75});
 const finishes=await B.span('reflection.lockedInstall',()=>installLockedFinishes());await B.span('reflection.lockedCompile',()=>finishes.prepare());
 await B.span('sign.firstLiveRender',()=>mmeLive.enter({pose:{yaw:0,pitch:0,zoom:1}}));B.mark('sign.firstComposite');B.checkGL();mmeLive.pause();
 if(JSON.stringify(axes)!==JSON.stringify(mmeValidateMountedAxes()))throw Error('Mounting axes changed');
 window.reviewJobResult={status:'complete',receipt:{jobId,requested:{number:'57',address:'CEDAR LANE'},geometryHash:mmeMetrics.geometryHash,placement,axes,finish:finishes.stats()}};
 await import('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/live-driver.js');send('composition-complete',{liveReady:true});
}
main().catch(e=>{B.errors.push({name:'startup.failure',message:String(e)});window.mmeLive?.pause();send('composition-error',{message:String(e.message||e)});});
window.addEventListener('message',async e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.jobId!==jobId)return;
 try{if(m.type==='locked-colourway'){const receipt=await B.span('colourway.'+m.mode,()=>mmeLive.updateFinish(m.mode));send('colourway-applied',{mode:m.mode,receipt});}
 if(m.type==='inspection-pose')mmeLive.setTarget(m.pose);
 }catch(e){send('composition-error',{message:String(e.message||e)});}
});
