import {photoJob,registerPhotoCleaner} from '../photo-session.mjs';
import {releasePausedLockedViewer} from '../locked-viewer.js';
import {canonicalise,renderEvidence} from '../compositor-client.mjs';
import {registerBrowserImage} from '../browser-image-cache.js';
import {createStandaloneAdapter} from './adapter.mjs';
import {authority,generics} from './manifest.mjs';
import {verifiedAsset} from '../compositor/compositor.js';
import {configurationKey} from '../primary-policy.mjs';
export const standaloneStyleHash=authority.styleHash;
const baseURL=new URL('./',import.meta.url),cache=new Map(),method='mme-standalone-neutral-v3-display-fit';
const engine=createStandaloneAdapter({authority,canonicalise,baseURL,maxDecodedPackages:1});
const scope=(a,c)=>['productId','sizeId','face','back','fixing'].every(k=>a.configuration[k]===c[k]);
export function standaloneExample(c,{allowDefault=false}={}){
 const row=generics.find(g=>scope(g,c))??generics.find(g=>g.configuration.productId===c.productId&&g.configuration.face===c.face&&g.configuration.back===c.back)??(allowDefault?generics.find(g=>g.configuration.productId===c.productId):null);
 return row?{...row,source:'standalone-studio',defaultFinishExample:row.configuration.face!==c.face||row.configuration.back!==c.back,finishLabel:row.configuration.face==='AN'?'Anthracite / Mirror Silver':'Sage / Mirror Gold'}:null;
}
registerPhotoCleaner(()=>engine.clearDecoded());
export function standalonePreview(...args){return photoJob('standalone',()=>{releasePausedLockedViewer();return performStandalonePreview(...args);});}
async function performStandalonePreview(c,{current=()=>true,authorityVersion,inspection=false}={}){
 const requested=structuredClone(c),start=performance.now();
 const fixed=generics.find(g=>g.fixedWordingOnly===true&&g.qualification==='REMOTE_VERIFIED'&&configurationKey(g.configuration)===configurationKey(requested));
 const packageRow=authority.packages.find(p=>{const s=p.scope;return s.productId===c.productId&&s.sizeId===c.sizeId&&s.face===c.face&&s.back===c.back&&s.mounting===c.fixing;});
 const key=JSON.stringify(Object.keys(requested).sort().map(k=>[k,requested[k]]))+'|'+standaloneStyleHash+'|'+packageRow?.payload.sha256+'|'+fixed?.sha256+'|'+(inspection?'1024':'768');
 if(cache.has(key)){if(!current())throw Error('Selection changed');const value=cache.get(key);cache.delete(key);cache.set(key,value);return{...value,cacheHit:true,timing:{...value.timing,cacheHit:true,inputToDecodedMs:performance.now()-start}};}
 if(fixed){
  const loaded=await verifiedAsset({...fixed,url:new URL(fixed.url,baseURL).href});if(!current())throw Error('Selection changed');
  const blob=new Blob([loaded.bytes],{type:'image/png'}),asset=URL.createObjectURL(blob),img=new Image();img.src=asset;await img.decode();if(!current()){URL.revokeObjectURL(asset);throw Error('Selection changed');}registerBrowserImage(asset,blob);
  const source='approved-standalone-fixed-full-photograph',receipt={source,presentation:'standalone-studio',styleHash:standaloneStyleHash,geometryHash:fixed.geometryHash,artifactHash:fixed.artifactHash,rendererSource:source,capturePipelineHash:method,camera:fixed.camera,cameraHash:fixed.cameraHash,materialHash:fixed.materialHash,fixedWordingOnly:true,renderRoute:'FALLBACK',compositorSuccess:false,warnings:fixed.warnings};
  const browserPreview={authority:authorityVersion,configuration:requested,geometryHash:fixed.geometryHash,rendererSource:source,capturePipelineHash:method,presentation:'standalone-studio',styleHash:standaloneStyleHash,camera:fixed.camera,cameraHash:fixed.cameraHash,width:img.naturalWidth,height:img.naturalHeight};
  const timing={product:c.productId,source,route:'QUALIFIED_PHOTOGRAPH',cacheHit:false,inputToDecodedMs:performance.now()-start,bytes:blob.size,width:img.naturalWidth,height:img.naturalHeight};
  const value={route:'QUALIFIED_PHOTOGRAPH',asset,blob,receipt,browserPreview,timing,cacheHit:false};cache.set(key,value);while(cache.size>16)cache.delete(cache.keys().next().value);
  renderEvidence(requested,'FALLBACK','EXACT_QUALIFIED_STANDALONE_FULL_PHOTOGRAPH',timing.inputToDecodedMs,{geometryHash:fixed.geometryHash,styleHash:standaloneStyleHash});return value;
 }
 const result=await engine.render(requested);if(!current())throw Error('Selection changed');if(!result.compositorSuccess)return result;
 const full=document.createElement('canvas');full.width=result.image.width;full.height=result.image.height;full.getContext('2d',{colorSpace:'srgb'}).putImageData(result.image,0,0);
 const canvas=document.createElement('canvas');canvas.width=Math.min(inspection?1024:768,full.width);canvas.height=Math.round(canvas.width*full.height/full.width);const ctx=canvas.getContext('2d',{colorSpace:'srgb'});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(full,0,0,canvas.width,canvas.height);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.94));if(!blob||blob.type!=='image/webp')throw Error('Standalone photograph encoding unavailable');if(!current())throw Error('Selection changed');
 const asset=URL.createObjectURL(blob);registerBrowserImage(asset,blob);const img=new Image();img.src=asset;await img.decode();if(!current()){URL.revokeObjectURL(asset);throw Error('Selection changed');}
 const p=result.presentation,receipt={source:'liam-compositor',presentation:'standalone-studio',styleHash:standaloneStyleHash,geometryHash:result.geometryHash,rendererSource:method,capturePipelineHash:method,camera:p.camera,cameraHash:p.cameraHash,materialHash:p.materialHash,standalonePresentationHash:p.standalonePresentationHash,packageHash:result.packageHash,warnings:result.warnings};
 const browserPreview={authority:authorityVersion,configuration:requested,geometryHash:result.geometryHash,rendererSource:method,capturePipelineHash:method,presentation:'standalone-studio',styleHash:standaloneStyleHash,standalonePresentationHash:p.standalonePresentationHash,camera:p.camera,cameraHash:p.cameraHash,width:canvas.width,height:canvas.height};
 const timing={product:c.productId,source:'standalone-compositor',route:'COMPOSITE',cacheHit:false,assemblyMs:result.stats.assemblyMs,inputToDecodedMs:performance.now()-start,bytes:blob.size,width:canvas.width,height:canvas.height};
 const value={route:'COMPOSITE',asset,blob,receipt,browserPreview,timing,cacheHit:false};cache.set(key,value);
 while(cache.size>16){const[old,v]=cache.entries().next().value;cache.delete(old);if(![...document.images].some(i=>i.src===v.asset))URL.revokeObjectURL(v.asset);}
 renderEvidence(requested,'COMPOSITE','QUALIFIED_STANDALONE',timing.inputToDecodedMs,{geometryHash:result.geometryHash,packageHash:result.packageHash,styleHash:standaloneStyleHash});return value;
}
