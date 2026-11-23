import {lazyTask} from '/product-renderer/mobile-adaptive-v032/lazy-task.mjs';
const B=globalThis.MMEPerf;
const json=url=>fetch(url).then(r=>{if(!r.ok)throw Error('Startup JSON HTTP '+r.status);return r.json()});
const observed=p=>{p.catch(()=>{});return p;};
export const camera=observed(json('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../camera-fit.json'));
export const recipe=observed(json('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../../source-audit/b1-translation-recipe.json'));
export const finish=observed(json('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../../finish-setting.json'));
export const lut=observed(B.span('startup.lut.loadAndDecode',async()=>{const r=await fetch('/product-renderer/weekend/browser-stills/mirror-recipes/agx-reference-65.bin.gz');if(!r.ok)throw Error('LUT HTTP '+r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}));
export const plate=B.deferLegacyPlate?lazyTask(()=>B.span('startup.plate.decode',async()=>{const image=new Image();image.src='/product-renderer/approved-gold-review-v1/warm-gold-v1/engine/background-plate.png';await image.decode();return image;})):observed(B.span('startup.plate.decode',async()=>{const image=new Image();image.src='/product-renderer/approved-gold-review-v1/warm-gold-v1/engine/background-plate.png';await image.decode();return image;}));
// This module owns the verified wall bitmap in this viewer realm.
// Terminal disposal is separate from retained pause and persisted pagehide.
let wallBitmap=null,wallDisposed=false;
const wallAbort=new AbortController();
function requireActiveWall(){if(wallDisposed||B.cancelled)throw Error('Wall preparation cancelled');}
function releaseDestroyedWall(reason='Destroyed renderer'){
 if(wallDisposed)return;
 wallDisposed=true;wallAbort.abort();
 const bitmap=wallBitmap;wallBitmap=null;
 const before=bitmap?[bitmap.width,bitmap.height]:null;
 bitmap?.close();
 B.mark('lifecycle.destroyedWallRelease',{reason,bitmapClosed:!!bitmap,before});
}
B.releaseDestroyedWall=releaseDestroyedWall;
addEventListener('pagehide',event=>{if(!event.persisted)releaseDestroyedWall('Page hidden');});
const prepareWall=()=>B.span('startup.wall.loadVerifyDecode',async()=>{
 requireActiveWall();
 const registration=await fetch('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/registration.json',{signal:wallAbort.signal});
 if(!registration.ok)throw Error('Startup JSON HTTP '+registration.status);
 const data=await registration.json();requireActiveWall();
 const response=await fetch(data.source,{signal:wallAbort.signal});if(!response.ok)throw Error('Wall HTTP '+response.status);
 requireActiveWall();
 const bytes=await response.arrayBuffer();requireActiveWall();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');requireActiveWall();
 if(hash!==data.sha256)throw Error('Owner-selected house master differs');
 const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
 try{
  requireActiveWall();
  if(bitmap.width!==data.width||bitmap.height!==data.height)throw Error('House dimensions differ');
  wallBitmap=bitmap;return{data,hash,bitmap};
 }catch(error){bitmap.close();B.mark('startup.wall.discardedBitmap',{reason:String(error.message||error)});throw error;}
});
// The wall-free compositor never consumes this legacy photographic wall.
// Keep its verified loader available for existing consumers without eager decode.
export const wall=B.wallFreePresentation?lazyTask(prepareWall):observed(prepareWall());
