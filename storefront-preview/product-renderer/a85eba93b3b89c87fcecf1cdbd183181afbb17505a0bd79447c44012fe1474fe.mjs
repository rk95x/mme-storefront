import {catalogueMemory} from './catalogue-memory-diagnostic.mjs';
import {renderLog} from './render-log.mjs';
import {photoJob,registerPhotoCleaner} from './photo-session.mjs';
export {suspendPhotoGraphics,resumePhotoGraphics} from './photo-session.mjs';
import {releasePausedLockedViewer} from './locked-viewer.js';
import {packages,generics,sceneHash,compilerHash} from './compositor/portal-manifest.mjs';
import {registerBrowserImage} from './browser-image-cache.js';
import {encodePhotograph} from './photo-encoding.mjs';
const method='mme-compositor-method-owner-20261023',cache=new Map();let engine,worker,sequence=0;const pending=new Map();catalogueMemory.watch('lifestyleResults',cache,'result');
export const compositorScope=c=>packages.find(p=>{const s=p.scope;return s.productId===c.productId&&s.sizeId===c.sizeId&&s.face===c.face&&s.back===c.back&&s.mounting===c.fixing;});
export function compositorExample(c,{allowDefault=false}={}){const g=generics.find(x=>x.configuration.productId===c.productId&&x.configuration.sizeId===c.sizeId&&x.configuration.face===c.face&&x.configuration.back===c.back&&x.configuration.fixing===c.fixing)||generics.find(x=>x.configuration.productId===c.productId&&x.configuration.face===c.face&&x.configuration.back===c.back)||(allowDefault?generics.find(x=>x.configuration.productId===c.productId):null);return g?{...g,defaultFinishExample:g.configuration.face!==c.face||g.configuration.back!==c.back,finishLabel:g.configuration.face==='AN'?'Anthracite / Mirror Silver':'Sage / Mirror Gold'}:null;}
export function canonicalise(request,{requestHash}){if(request.productId==='arch-house')return Promise.reject(Error('ARCH_HOSTED_CANONICAL_PROVIDER_UNAVAILABLE'));if(!worker){worker=new Worker(new URL('./compositor/canonical-worker.mjs',import.meta.url),{type:'module'});worker.onmessage=({data})=>{const q=pending.get(data.id);if(!q)return;clearTimeout(q.timer);pending.delete(data.id);data.error?q.reject(Error(data.error)):q.resolve(data.result);};worker.onerror=()=>{for(const q of pending.values()){clearTimeout(q.timer);q.reject(Error('CANONICAL_WORKER_FAILED'));}pending.clear();worker.terminate();worker=null;};}return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error('CANONICAL_VALIDATION_TIMEOUT'));},45000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,request,requestHash});});}
export function renderEvidence(c,route,reason,elapsedMs,extra={}){dispatchEvent(new CustomEvent('mme-catalogue-render',{detail:{productId:c.productId,sizeId:c.sizeId,face:c.face,back:c.back,fixing:c.fixing,route,reason,elapsedMs,method,...extra}}));}
registerPhotoCleaner(async()=>{
 // The shared photo gate has drained every admitted job before this callback.
 // This worker belongs only to photographic canonical validation, not live 3D.
 if(pending.size)throw Error('Photographic canonical worker still has pending validation');
 if(engine)(await engine).clearDecoded();
 if(worker){worker.onmessage=null;worker.onerror=null;worker.terminate();worker=null;renderLog.note('photograph.canonical.worker-release','Drained photographic compiler released; lazy recreation retained');}
});
export function compositePreview(...args){return photoJob('lifestyle',async()=>{if(args[1]?.current&&!args[1].current()){renderLog.note('photograph.lifestyle.superseded-before-admission','Obsolete request skipped before photographic work');throw Error('Selection changed');}await releasePausedLockedViewer();if(args[1]?.current&&!args[1].current())throw Error('Selection changed');return performCompositePreview(...args);});}
async function performCompositePreview(c,{current=()=>true,authorityVersion,interactive=false,inspection=false}={}){
 const requested=structuredClone(c),started=performance.now(),p=compositorScope(requested);if(requested.scene&&requested.scene!=='buff-ashlar')return {route:'FULL_RENDER_REQUIRED',reason:'NO_QUALIFIED_WALL_PRESENTATION'};if(!p)return {route:'FULL_RENDER_REQUIRED',reason:'NO_EXACT_QUALIFIED_PACKAGE'};
 if(requested.productId==='arch-house')return {route:'FULL_RENDER_REQUIRED',reason:'ARCH_HOSTED_CANONICAL_PROVIDER_UNAVAILABLE'};
 const key=JSON.stringify(Object.keys(requested).sort().map(k=>[k,requested[k]]))+'|'+method+'|'+p.payload.sha256+'|'+p.scope.cameraHash+'|'+(inspection?'1024':'768');
 if(cache.has(key)){const x=cache.get(key);if(!current())throw Error('Selection changed');renderEvidence(requested,'COMPOSITE','COMPLETE_RESULT_CACHE',performance.now()-started,{geometryHash:x.browserPreview.geometryHash,packageHash:p.payload.sha256});return {...x,cacheHit:true,timing:{...x.timing,cacheHit:true,inputToDecodedMs:performance.now()-started}};}
 engine??=import('./compositor/adapter.mjs').then(({createCompositorAdapter})=>createCompositorAdapter({canonicalise,scenePresentationHash:sceneHash,maxDecodedPackages:1}));
 const result=await renderLog.span('photograph.lifestyle.queued-compose',async()=>await(await engine).render(requested));if(!current())throw Error('Selection changed');if(result.route!=='COMPOSITE'||!result.compositorSuccess)return result;
 const full=document.createElement('canvas');full.width=result.image.width;full.height=result.image.height;renderLog.sync('photograph.lifestyle.pixel-copy',()=>full.getContext('2d').putImageData(result.image,0,0));
 const width=inspection?1024:768,canvas=document.createElement('canvas');canvas.width=width;canvas.height=Math.round(width*full.height/full.width);renderLog.sync('photograph.lifestyle.downsample',()=>{try{return canvas.getContext('2d').drawImage(full,0,0,canvas.width,canvas.height);}finally{full.width=0;full.height=0;}});
 const blob=await encodePhotograph(canvas,{stage:'photograph.lifestyle',current});
 // Publish the URL only after decode and revision checks succeed.
 const asset=URL.createObjectURL(blob);let img;
 try{img=new Image();img.src=asset;await renderLog.span('photograph.lifestyle.image-decode',()=>img.decode());if(!current())throw Error('Selection changed');registerBrowserImage(asset,blob);}
 catch(error){URL.revokeObjectURL(asset);throw error;}
 const receipt={source:'liam-compositor',geometryHash:result.geometryHash,rendererSource:'liam-compositor/1.0.0',capturePipelineHash:method,camera:result.presentation.openingCamera,cameraHash:p.scope.cameraHash,openingCameraProfileId:result.presentation.openingCameraProfileId,packageHash:p.payload.sha256,methodApprovalId:method,warnings:result.warnings};
 const timing={product:requested.productId,source:'compositor',route:'COMPOSITE',cacheHit:false,assemblyMs:result.stats.assemblyMs,inputToDecodedMs:performance.now()-started,bytes:blob.size,width:canvas.width,height:canvas.height};
 const value={route:'COMPOSITE',asset,blob,receipt,browserPreview:{authority:authorityVersion,configuration:requested,geometryHash:result.geometryHash,rendererSource:receipt.rendererSource,capturePipelineHash:receipt.capturePipelineHash,camera:receipt.camera,cameraHash:receipt.cameraHash,openingCameraProfileId:receipt.openingCameraProfileId,width:canvas.width,height:canvas.height},timing,cacheHit:false};
 cache.set(key,value);while(cache.size>16){const [old,v]=cache.entries().next().value;cache.delete(old);if(![...document.images].some(i=>i.src===v.asset))URL.revokeObjectURL(v.asset);}renderEvidence(requested,'COMPOSITE','QUALIFIED',timing.inputToDecodedMs,{geometryHash:result.geometryHash,packageHash:p.payload.sha256});return value;
}
