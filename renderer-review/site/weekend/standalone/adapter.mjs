// Photography-only adapter. Reuses the existing canonical compiler, qualification
// contract and compositor; never generates fonts, product geometry or order data.
import {selectRoute,stable} from '../compositor/contract.mjs';
import {digest,verifiedAsset} from '../compositor/compositor.js';
import {assemble,pixels,registeredDimensions,variableAperture,project} from '../compositor/runtime/transfer.js';
import {decodeLayers,composeNeutral} from './neutral-compositor.mjs';
import {decodeShadowDelivery,composeDeliveryNeutral} from './shadow-delivery.mjs';

export function createStandaloneAdapter({authority,canonicalise,baseURL,maxDecodedPackages=1}){
 if(typeof canonicalise!=='function'||authority?.presentation!=='standalone-studio')throw Error('Qualified standalone authority required');
 if(!Number.isInteger(maxDecodedPackages)||maxDecodedPackages<1||maxDecodedPackages>2)throw Error('Bounded decoded cache required');
 const decoded=new Map();let tail=Promise.resolve();
 const unavailable=(reason,detail)=>({route:'STANDALONE_UNAVAILABLE',reason,detail,compositorSuccess:false,autoSubmit:false,wallPrimaryAllowed:false});
 async function render(request){
  const started=performance.now(),snapshot=structuredClone(request);
  try{
   const requestHash=await digest(new TextEncoder().encode(stable(snapshot)));
   const {capsule,validation}=await canonicalise(snapshot,{requestHash});
   // Contract accepts a pinned delivery authority as an optional second argument;
   // its default remains the existing wall authority for secondary photographs.
   const decision=selectRoute({request:snapshot,requestHash,capsule,validation,scenePresentationHash:authority.approval.scenePresentationHash},authority);
   if(decision.route!=='COMPOSITE')return unavailable(decision.reason);
   const entry=authority.packages.find(p=>p.id===decision.packageId);
   if(!entry||entry.presentation!=='standalone-studio'||entry.styleHash!==authority.styleHash||!entry.remoteEvidence?.cleanupVerified||!entry.remoteEvidence?.visualPassed)throw Error('Remote standalone qualification missing');
   const g=capsule.geometry;
   const fixed=g.paths.filter(p=>!p.text&&!(entry.variableApertureSourceLayerIds??[]).includes(p.sourceLayerId)).map(p=>({role:p.role,sourceLayerId:p.sourceLayerId,svgPathData:p.svgPathData}));
   if(await digest(new TextEncoder().encode(JSON.stringify(fixed)))!==entry.fixedPathsHash)throw Error('Fixed canonical geometry differs');
   let cached=decoded.get(entry.id),cacheHit=!!cached,transportBytes=0;
   if(!cached){
    while(decoded.size>=maxDecodedPackages)decoded.delete(decoded.keys().next().value);
    const packageURL=new URL(entry.payload.url,baseURL),payload=await verifiedAsset({...entry.payload,url:packageURL.href});
    const pack=JSON.parse(new TextDecoder().decode(payload.bytes));transportBytes+=payload.bytes.byteLength;
    if(pack.manifest.presentation.styleHash!==authority.styleHash||pack.manifest.scenePresentationHash!==entry.standalonePresentationHash||pack.manifest.presentation.materialHash!==entry.materialHash||pack.manifest.presentation.cameraHash!==entry.cameraHash)throw Error('Standalone recipe identity mismatch');
    const layers={};
    for(const role of ['base','backing']){
     const descriptor=entry.layers[role],receipt=pack.sourceLayerReceipts[role];
     const product=await verifiedAsset({...descriptor.product,url:new URL(descriptor.product.url,packageURL).href});
     if(role==='backing'){
      if(descriptor.product.sha256!==receipt.product.sha256||receipt.product.alpha!=='straight'||receipt.product.colourSpace!=='sRGB')throw Error('Backing encoding differs');
      const image=await pixels(new Blob([product.bytes],{type:'image/png'}));
      if(image.width!==receipt.width||image.height!==receipt.height)throw Error('Backing dimensions differ');
      layers.backing={product:image,receipt};transportBytes+=product.bytes.byteLength;continue;
     }
     if(entry.shadowDelivery){
      const d=entry.shadowDelivery,deliveryReceipt=await verifiedAsset({...d.receipt,url:new URL(d.receipt.url,packageURL).href}),background=await verifiedAsset({...d.image,url:new URL(d.image.url,packageURL).href});
      if(descriptor.product.sha256!==receipt.product.sha256||receipt.product.alpha!=='straight'||receipt.product.colourSpace!=='sRGB')throw Error('Base encoding differs');
      const productImage=await pixels(new Blob([product.bytes],{type:'image/png'}));
      if(productImage.width!==receipt.width||productImage.height!==receipt.height)throw Error('Base dimensions differ');
      const backgroundImage=await decodeShadowDelivery(new Blob([background.bytes],{type:'image/png'}),JSON.parse(new TextDecoder().decode(deliveryReceipt.bytes)),{receiptSha256:d.receiptIdentityHash,standalonePresentationHash:entry.standalonePresentationHash});
      layers.base={product:productImage,background:backgroundImage,receipt};transportBytes+=product.bytes.byteLength+deliveryReceipt.bytes.byteLength+background.bytes.byteLength;continue;
     }
     const shadow=await verifiedAsset({...descriptor.shadow,url:new URL(descriptor.shadow.url,packageURL).href});
     transportBytes+=product.bytes.byteLength+shadow.bytes.byteLength;
     layers[role]=await decodeLayers({receipt,product:new Blob([product.bytes],{type:'image/png'}),shadow:new Blob([shadow.bytes])});
    }
    cached={pack,layers};decoded.set(entry.id,cached);
   }else{decoded.delete(entry.id);decoded.set(entry.id,cached);}
   const {pack,layers}=cached,m=pack.manifest;registeredDimensions(g,m);
   const fixedPaths=g.paths.filter(p=>!p.text&&!variableAperture(p,m)).map(p=>({role:p.role,sourceLayerId:p.sourceLayerId,svgPathData:p.svgPathData}));
   if(stable(fixedPaths)!==stable(m.fixedPaths))throw Error('Fixed package geometry differs');
   const dims=registeredDimensions(g,m);
   for(const aperture of g.paths.filter(p=>variableAperture(p,m))){
    const b=aperture.boundsUm;if(!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<0||b.height<0)throw Error('Canonical aperture bounds missing');
    for(const[x,y]of [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]]){
     const[u,v]=project(m.homography,x/1e6-dims.widthM/2,dims.heightM/2-y/1e6);
     if(!m.eraseRects.some(([l,t,r,bottom])=>u>=l+2&&u<=r-2&&v>=t+2&&v<=bottom-2))throw Error('Canonical layout outside qualified bands');
    }
   }
   const result=assemble(g,{m,a:{base:layers.base.product,backing:layers.backing.product},bytes:transportBytes,hits:cacheHit?2:0},pack.lut);
   const image=layers.base.background?composeDeliveryNeutral(result.image,layers.base.background):composeNeutral(result.image,layers.base.shadow);
   return{route:'COMPOSITE',compositorSuccess:true,image,geometryHash:g.geometryHash,canonicalConfiguration:structuredClone(capsule.configuration),request:snapshot,
    presentation:{type:'standalone-studio',styleHash:authority.styleHash,standalonePresentationHash:entry.standalonePresentationHash,cameraHash:entry.cameraHash,camera:pack.sourceLayerReceipts.reference.camera,materialHash:entry.materialHash},
    packageHash:entry.payload.sha256,warnings:entry.warnings,stats:{...result.stats,decodedCacheHit:cacheHit,inputToComposedMs:performance.now()-started},commercialPermissionUnchanged:true};
  }catch(e){return unavailable('STANDALONE_TECHNICAL_LIMITATION',String(e.message));}
 }
 return{render(request){const snapshot=structuredClone(request),job=tail.then(()=>render(snapshot));tail=job.catch(()=>{});return job;},clearDecoded(){decoded.clear();},get decodedPackageCount(){return decoded.size;}};
}
