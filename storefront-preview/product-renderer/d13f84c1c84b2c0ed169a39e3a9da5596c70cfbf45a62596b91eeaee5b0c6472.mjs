import {validateSelectedReceiptPng,registerBrowserImage} from './browser-image-cache.js';
// Capture an already-rendered customer view. This never starts a scene,
// compiles geometry, changes a material, or claims a photographic recipe.
const keys=['family','productId','sizeId','number','address','face','back','fixing','scene','profile','version'];
const identity=c=>JSON.stringify(keys.map(k=>c?.[k]));
const hash=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
export function verifySelectedCapture(packet,configuration,expectedHash){
 const r=packet?.receipt;
 if(!packet?.blob||!/^image\/(png|webp)$/.test(packet.blob.type)||r?.schema!=='mme-approved-gold-live-audit.v1'||r.captureMode!=='display'||r.frozenAppearanceUnchanged!==true)throw Error('A completed current 3D view is required.');
 if(r.geometryHash!==expectedHash||identity(r.configuration)!==identity(configuration)||identity(r.state?.configuration)!==identity(configuration)||r.state?.geometryHash!==expectedHash||!r.state?.ready||!r.state?.active)throw Error('The captured sign does not match your current choices.');
 if(!/^[a-f0-9]{64}$/.test(r.imageSHA256||''))throw Error('Captured image identity is missing.');
 return r;
}
export async function selectedFrameReceipt(packet,configuration,expectedHash,authority,{current=()=>true}={}){
 const r=verifySelectedCapture(packet,configuration,expectedHash);
 if(await hash(await packet.blob.arrayBuffer())!==r.imageSHA256)throw Error('Captured image bytes differ.');
 if(!current())throw Error('Your selected design changed.');
 // Preserve the complete portrait capture with transparent side padding in the
 // existing save contract's 1536 x 1239 envelope. Never crop or stretch the sign.
 const canvas=document.createElement('canvas');let image,sourceURL=null;
 canvas.width=1536;canvas.height=1239;let blob;
 try{
  if(typeof createImageBitmap==='function'){image=await createImageBitmap(packet.blob);}else{image=new Image();sourceURL=URL.createObjectURL(packet.blob);await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('The captured image could not be decoded.'));image.src=sourceURL;});}
  const scale=Math.min(canvas.width/(image.naturalWidth||image.width),canvas.height/(image.naturalHeight||image.height)),w=(image.naturalWidth||image.width)*scale,h=(image.naturalHeight||image.height)*scale;
  if(!Number.isFinite(scale)||scale<=0)throw Error('Captured image dimensions are invalid.');
  const context=canvas.getContext('2d',{colorSpace:'srgb'});if(!context)throw Error('Image encoding is unavailable.');
  context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';context.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
  blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Current preview could not be encoded.')),'image/png'));
 }finally{image?.close?.();image?.removeAttribute?.('src');if(sourceURL)URL.revokeObjectURL(sourceURL);canvas.width=0;canvas.height=0;}
 if(!current())throw Error('Your selected design changed.');
 await validateSelectedReceiptPng(blob);
 const imageSHA256=await hash(await blob.arrayBuffer());
 if(!current())throw Error('Your selected design changed.');
 const asset=URL.createObjectURL(blob);try{registerBrowserImage(asset,blob);}catch(error){URL.revokeObjectURL(asset);throw error;}
 const source='mme-selected-live-v032-display-capture';
 return {asset,blob,cacheHit:false,receipt:{source,presentation:'selected-interactive',geometryHash:expectedHash,imageSHA256,sourceImageSHA256:r.imageSHA256,camera:r.currentCamera,width:1536,height:1239,aspectTreatment:'contain-transparent-padding'},browserPreview:{authority,configuration:structuredClone(configuration),geometryHash:expectedHash,rendererSource:source,capturePipelineHash:source,presentation:'selected-interactive',camera:r.currentCamera,width:1536,height:1239}};
}
