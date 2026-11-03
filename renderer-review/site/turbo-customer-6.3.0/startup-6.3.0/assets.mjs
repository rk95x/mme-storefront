const B=globalThis.MMEPerf;
const json=url=>fetch(url).then(r=>{if(!r.ok)throw Error('Startup JSON HTTP '+r.status);return r.json()});
const observed=p=>{p.catch(()=>{});return p;};
export const camera=observed(json('/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../camera-fit.json'));
export const recipe=observed(json('/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../../source-audit/b1-translation-recipe.json'));
export const finish=observed(json('/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../../finish-setting.json'));
export const lut=observed(B.span('startup.lut.loadAndDecode',async()=>{const r=await fetch('/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../mirror-recipes/agx-reference-65.bin.gz');if(!r.ok)throw Error('LUT HTTP '+r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}));
export const plate=observed(B.span('startup.plate.decode',async()=>{const image=new Image();image.src='/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/../../background-plate.png';await image.decode();return image;}));
export const wall=observed(B.span('startup.wall.loadVerifyDecode',async()=>{
 const data=await json('/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/registration.json'),response=await fetch(data.source);if(!response.ok)throw Error('Wall HTTP '+response.status);
 const bytes=await response.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==data.sha256)throw Error('Owner-selected house master differs');
 const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
 if(bitmap.width!==data.width||bitmap.height!==data.height)throw Error('House dimensions differ');return{data,hash,bitmap};
}));
