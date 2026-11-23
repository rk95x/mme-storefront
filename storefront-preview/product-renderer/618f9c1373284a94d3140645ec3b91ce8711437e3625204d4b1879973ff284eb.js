import {catalogueMemory} from './catalogue-memory-diagnostic.mjs';
import {browserImageBlob,completeBrowserImage} from './browser-image-cache.js';
import {deliver} from './delivery-retry.js';
import {completePng} from './image-integrity.js';
// Session-local delivery cache: one authenticated download, genuine bytes only.
// Object URLs are never persisted or sent to the server. Durable image URLs stay
// in saved designs; revisiting the page still goes through session authorisation.
const images=new Map();catalogueMemory.watch('deliveryImages',images);let bytes=0;const MAX_ENTRIES=48,MAX_BYTES=64*1024*1024;
function prune(){for(const[key,row]of images){if(images.size<=MAX_ENTRIES&&bytes<=MAX_BYTES)break;if(!row.url)continue;images.delete(key);bytes-=row.bytes;URL.revokeObjectURL(row.url);}}
export function imageSource(item){return images.get(item.asset)?.url||item.asset;}
export function decodedImage(asset){
 let row=images.get(asset);if(row){images.delete(asset);images.set(asset,row);return row.promise;}
 row={};images.set(asset,row);row.promise=(async()=>{
  const downloadStartedUtc=Date.now();let bytesReceivedUtc;
  const local=browserImageBlob(asset);const blob=local?await completeBrowserImage(local):await deliver(asset,{credentials:'same-origin'},async r=>{const b=await r.blob();if(!b.type.startsWith('image/'))throw Error('Image delivery unavailable');completePng(await b.arrayBuffer());bytesReceivedUtc=Date.now();return b;});
  row.bytes=blob.size;row.url=URL.createObjectURL(blob);bytes+=row.bytes;const image=new Image();image.src=row.url;await image.decode();catalogueMemory.observe(images,asset,image);prune();return{image,url:row.url,bytes:row.bytes,downloadStartedUtc,bytesReceivedUtc,readyPerformance:performance.now(),readyUtc:Date.now()};
 })().catch(e=>{if(images.get(asset)===row)images.delete(asset);if(row.url){bytes-=row.bytes;URL.revokeObjectURL(row.url);}throw e;});return row.promise;
}
addEventListener('pagehide',event=>{if(event.persisted)return;for(const row of images.values())if(row.url)URL.revokeObjectURL(row.url);images.clear();bytes=0;});
