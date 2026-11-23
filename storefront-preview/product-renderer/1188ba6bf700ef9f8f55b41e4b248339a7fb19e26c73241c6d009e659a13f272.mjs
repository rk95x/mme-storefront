import {renderLog} from '../render-log.mjs';
// Host supplies its EXISTING canonical compiler + validator. No substitute fonts,
// geometry, product rules, cloud render submission or per-design visual gate.
import {trustedData as trusted} from './trusted-data.mjs';
import {selectRoute,resultCacheKey,packageFor,stable,methodIdentity,requestIdentity} from './contract.mjs';
import {load,assemble,registeredDimensions,variableAperture,project} from './runtime/transfer.js';
import {verifiedAsset,digest} from './compositor.js';
export {selectRoute,resultCacheKey,methodIdentity,requestIdentity};
const assetsBase=new URL('./',import.meta.url);
const fullFallback=(request,reason,detail)=>({route:'FULL_RENDER_REQUIRED',reason,detail,request,autoSubmit:false,compositorSuccess:false});
export function createCompositorAdapter({canonicalise,scenePresentationHash,maxDecodedPackages=1}){
 if(typeof canonicalise!=='function')throw Error('Existing canonical compiler/validator callback required');
 if(scenePresentationHash!==trusted.approval.scenePresentationHash)throw Error('Approved lovely-wall scene identity required');
 if(!Number.isInteger(maxDecodedPackages)||maxDecodedPackages<1||maxDecodedPackages>2)throw Error('Decoded plate cache must be bounded to one or two packages');
 const decoded=new Map();let tail=Promise.resolve();
 async function prepare(request){
  const originalRequest=structuredClone(request),requestHash=await requestIdentity(originalRequest);let canonical;
  try{canonical=await renderLog.span('photograph.lifestyle.canonical-worker',()=>canonicalise(structuredClone(originalRequest),{requestHash}));}catch(e){return {route:'REJECT',reason:'CANONICAL_PROVIDER_FAILED',detail:String(e.message),request:originalRequest,compositorSuccess:false};}
  const {capsule,validation}=canonical??{},route=selectRoute({request:originalRequest,requestHash,capsule,validation,scenePresentationHash});
  if(route.route!=='COMPOSITE')return {...route,request:originalRequest};
  const p=packageFor(route.packageId),key=await resultCacheKey({request:originalRequest,capsule,packageId:p.id});
  try{
   const fixedCanonical=capsule.geometry.paths.filter(a=>!a.text&&!(p.variableApertureSourceLayerIds??[]).includes(a.sourceLayerId)).map(a=>({role:a.role,sourceLayerId:a.sourceLayerId,svgPathData:a.svgPathData}));
   if(await digest(new TextEncoder().encode(JSON.stringify(fixedCanonical)))!==p.fixedPathsHash)throw Error('Fixed canonical geometry differs; no asset download performed');
   let entry=decoded.get(p.id),decodedCacheHit=!!entry;
   if(!entry){
    // Evict before decoding, keeping transient memory bounded across catalogue jobs.
    while(decoded.size>=maxDecodedPackages)decoded.delete(decoded.keys().next().value);
    const packageURL=new URL(p.payload.url,assetsBase),verified=await verifiedAsset({...p.payload,url:packageURL.href});
    const pack=JSON.parse(new TextDecoder().decode(verified.bytes));
    if(pack.manifest.qualification!=='TECHNICALLY_QUALIFIED_UNDER_ACCEPTED_METHOD'||pack.manifest.methodApprovalId!==trusted.approval.id||pack.manifest.scenePresentationHash!==scenePresentationHash)throw Error('Qualified package identity mismatch');
    for(const a of Object.values(pack.manifest.assets))a.url=new URL(a.url,packageURL).href;
    entry={pack,env:await renderLog.span('photograph.lifestyle.layers-load-decode',()=>load(pack.manifest))};decoded.set(p.id,entry);
   }else{decoded.delete(p.id);decoded.set(p.id,entry);}
   const g=capsule.geometry,m=entry.pack.manifest;registeredDimensions(g,m);
   const fixed=g.paths.filter(p=>!p.text&&!variableAperture(p,m)).map(p=>({role:p.role,sourceLayerId:p.sourceLayerId,svgPathData:p.svgPathData}));
   if(stable(fixed)!==stable(m.fixedPaths))throw Error('Fixed canonical geometry differs');
   // The preserved compositor also enforces qualified bands. Detect invalid
   // bounds here before allocating the aperture canvas, then let it recheck.
   const dims=registeredDimensions(g,m);
   for(const aperture of g.paths.filter(p=>variableAperture(p,m))){const b=aperture.boundsUm;if(!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<0||b.height<0)throw Error('Canonical aperture bounds missing');for(const [x,y]of [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]]){const [u,v]=project(m.homography,x/1e6-dims.widthM/2,dims.heightM/2-y/1e6);if(!m.eraseRects.some(([l,t,r,bottom])=>u>=l+2&&u<=r-2&&v>=t+2&&v<=bottom-2))throw Error('Canonical layout outside qualified bands');}}
   const result=renderLog.sync('photograph.lifestyle.assemble',()=>assemble(g,{...entry.env,bytes:decodedCacheHit?0:entry.env.bytes,hits:decodedCacheHit?2:entry.env.hits},entry.pack.lut));
   return {...route,compositorSuccess:true,request:originalRequest,canonicalConfiguration:structuredClone(capsule.configuration),geometryHash:g.geometryHash,key,image:result.image,stats:{...result.stats,decodedCacheHit},warnings:p.warnings,presentation:presentationForPackage(p),commercialPermissionUnchanged:true};
  }catch(e){return fullFallback(originalRequest,'COMPOSITOR_TECHNICAL_FALLBACK',String(e.message));}
 }
 // Catalogue concurrency uses one assembly lane instead of 35 live scenes.
 return {render(request){const snapshot=structuredClone(request);const job=tail.then(()=>prepare(snapshot));tail=job.then(()=>undefined,()=>undefined);return job;},clearDecoded(){decoded.clear();},get decodedPackageCount(){return decoded.size;}};
}

// Per-size owner-approved camera authority is shared by photograph and opening 3D view.
export function presentationForPackage(p){return {scenePresentationHash:trusted.approval.scenePresentationHash,openingCamera:p.openingCameraProfile?.camera??trusted.presentation.camera,openingCameraProfileId:p.openingCameraProfile?.id??null,mountAlignment:trusted.presentation.mountAlignment,wallRegistration:trusted.presentation.registration};}
