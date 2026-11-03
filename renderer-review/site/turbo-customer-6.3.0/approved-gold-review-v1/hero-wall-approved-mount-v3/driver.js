const q=new URLSearchParams(location.hash.slice(1)),jobId=q.get('jobId');
const send=(type,data={})=>parent.postMessage({type,jobId,...data},location.origin);
async function main(){
 if(!jobId||!isSecureContext)throw Error('Secure review required');
 const manifest=await(await fetch(new URL('./review-manifest.json',import.meta.url))).json();
 window.mmeCompositionCamera=manifest.openingCamera;window.mmeWallReview=manifest;
 send('composition-progress',{name:'Loading canonical Botanical Bee',percent:5});await import('./still-app.js');
 const requested={...manifest.configuration,number:q.get('number'),address:q.get('address'),sizeId:q.get('sizeId')};
 for(const [k,v] of Object.entries(requested))if(mmeCatalogue.configuration[k]!==v)throw Error('Configuration differs: '+k);
 if(mmeMetrics.geometryHash!==q.get('geometryHash'))throw Error('Canonical geometry differs from the selected portal design');
 const placement=mmeLowerHeroAssembly(),axes=mmeValidateMountedAxes();
 if(mmeMetrics.hardwareCount!==0||axes.partsChecked!==2||axes.mounting!=='ADHESIVE')throw Error('Adhesive construction verification failed');
 const shadow=await localReflectionProof.beginShadow();let done=0;
 while(done<shadow.total){const r=await localReflectionProof.shadowBatch(32);if(r.completed<=done)throw Error('Shadow cache stalled');done=r.completed;send('composition-progress',{name:'Preparing retained wall shadow once',percent:15+55*done/shadow.total});await new Promise(r=>setTimeout(r,0));}
 await localReflectionProof.finishShadow();await localReflectionProof.prepareHelper();await localReflectionProof.apply();brassProof.apply();if(!rightFinishProof.apply().applied)throw Error('Hardware finish unavailable');
 send('composition-progress',{name:'Preparing locked Gold, Silver and Rose Gold',percent:75});
 const finishes=await installLockedFinishes();await finishes.prepare();
 const requestedMode=q.get('mode')||'GOLD';if(!['GOLD','SILVER','ROSE'].includes(requestedMode))throw Error('Locked finish required');finishes.select(requestedMode);
 await mmeLive.enter({pose:{yaw:0,pitch:0,zoom:1}});mmeLive.pause();
 if(JSON.stringify(axes)!==JSON.stringify(mmeValidateMountedAxes()))throw Error('Mounting axes changed');
 window.reviewJobResult={status:'complete',receipt:{jobId,requested:{number:requested.number,address:requested.address},geometryHash:mmeMetrics.geometryHash,placement,axes,finish:finishes.stats()}};
 await import('./live-driver.js');send('composition-complete',{liveReady:true,geometryHash:mmeMetrics.geometryHash,number:requested.number,address:requested.address});
}
main().catch(e=>{window.mmeLive?.pause();send('composition-error',{message:String(e.message||e)});});
window.addEventListener('message',async e=>{const m=e.data;if(e.origin!==location.origin||e.source!==parent||m?.jobId!==jobId)return;
 try{if(m.type==='locked-colourway'){const receipt=await mmeLive.updateFinish(m.mode);send('colourway-applied',{mode:m.mode,receipt});}
 if(m.type==='inspection-pose')mmeLive.setTarget(m.pose);
 }catch(e){send('composition-error',{message:String(e.message||e)});}
});
