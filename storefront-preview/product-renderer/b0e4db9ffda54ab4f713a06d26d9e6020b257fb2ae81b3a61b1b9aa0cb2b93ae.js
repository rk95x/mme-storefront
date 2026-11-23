import {renderLog} from '../render-log.mjs';
// Isolated photographic region compositor. No Three.js, fonts, or GPU requests.
// A missing exact bake fails closed; a photo is never relabelled as new wording.
const VERSION = 'mme-radiance-control-v1';
const inflight = new Map();
const hex = bytes => [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function digest(bytes) { return hex(await crypto.subtle.digest('SHA-256', bytes)); }
function stable(value) {
  if (Array.isArray(value)) return '['+value.map(stable).join(',')+']';
  if(value && typeof value==='object') return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
export async function cacheKey(manifest, configuration, width) {
  return digest(new TextEncoder().encode(stable({compositor:VERSION,configuration,geometryHash:manifest.geometryHash,
    manifestVersion:manifest.version,assetHashes:manifest.tiles.map(t=>t.sha256),width,height:Math.round(width*manifest.height/manifest.width)})));
}
export async function verifiedAsset(asset) {
  if(inflight.has(asset.sha256)){renderLog.note('photograph.asset','Sharing in-flight asset request');return inflight.get(asset.sha256);}
  const promise=(async()=>{
    const cache=await renderLog.span('photograph.asset.cache-open',()=>caches.open(VERSION));
    const key=new URL(asset.url,location.href).href;
    let response=await renderLog.span('photograph.asset.cache-lookup',()=>cache.match(key)),hit=Boolean(response);renderLog.note('photograph.asset.cache',hit?'Hit':'Miss');
    if(!response) response=await renderLog.span('photograph.asset.network-headers',()=>fetch(key));
    if(!response.ok)throw Error('ASSET_HTTP_'+response.status);
    const bytes=await renderLog.span('photograph.asset.response-body',()=>response.arrayBuffer());
    if(await renderLog.span('photograph.asset.sha256-verify',()=>digest(bytes))!==asset.sha256){await cache.delete(key);throw Error('ASSET_INTEGRITY_MISMATCH');}
    if(!hit)await cache.put(key,new Response(bytes,{headers:{'content-type':asset.url.endsWith('.png')?'image/png':'image/webp'}}));
    return {bytes,cacheHit:hit};
  })();
  inflight.set(asset.sha256,promise);
  try{return await promise;}finally{inflight.delete(asset.sha256);}
}
export function supported(manifest, configuration) {
  return stable(manifest.configuration)===stable(configuration);
}
export function resolutionFor(width,dpr=1) {
  return Math.min(1024,Math.max(320,[320,640,1024].find(t=>t>=width*Math.min(dpr,2))??1024));
}
export async function composite(manifest, configuration, width=1024) {
  if(!supported(manifest,configuration))throw Error('MATCHED_RADIANCE_ASSETS_MISSING');
  if(![320,640,1024].includes(width))throw Error('UNSUPPORTED_RESOLUTION');
  const started=performance.now(),key=await cacheKey(manifest,configuration,width);
  const canvas=document.createElement('canvas');canvas.width=manifest.width;canvas.height=manifest.height;
  const ctx=canvas.getContext('2d',{alpha:false,colorSpace:'srgb'});
  // Original display-referred pixels; opaque non-overlapping regions need no
  // linear alpha blend. Future transparent/shadow passes MUST blend in linear.
  let cached=0,bytes=0;
  for(const tile of manifest.tiles){
    const source=await verifiedAsset(tile);cached+=+source.cacheHit;bytes+=source.cacheHit?0:source.bytes.byteLength;
    const bitmap=await createImageBitmap(new Blob([source.bytes]));
    const [x,y,w,h]=tile.rect;
    if(bitmap.width!==w||bitmap.height!==h)throw Error('TILE_DIMENSION_MISMATCH');
    ctx.drawImage(bitmap,x,y);bitmap.close();
  }
  let output=canvas;
  if(width!==canvas.width){output=document.createElement('canvas');output.width=width;output.height=Math.round(width*canvas.height/canvas.width);
    const out=output.getContext('2d',{alpha:false});out.imageSmoothingQuality='high';out.drawImage(canvas,0,0,output.width,output.height);canvas.width=canvas.height=1;}
  return {canvas:output,stats:{key,ms:performance.now()-started,assetCacheHits:cached,assetCount:manifest.tiles.length,
    assetBytesFetched:bytes,width:output.width,height:output.height,personalisationProven:false}};
}
