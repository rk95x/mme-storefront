import {catalogueMemory} from './catalogue-memory-diagnostic.mjs';
import {completePngAtDimensions,completeSelectedReceiptPng} from './image-integrity.js';
// PNG fallback is admitted only after CRC/envelope/dimension validation.
// Blobs are immutable; keep validation tied to the exact blob, never its URL.
const validatedPng=new WeakMap();
const blobs=new Map();catalogueMemory.watch('browserBlobs',blobs,'blob');
export async function validateBrowserPng(blob,width,height){
 if(!blob||blob.type!=='image/png')throw Error('Invalid local browser image');
 const prior=validatedPng.get(blob);if(prior&&prior.width===width&&prior.height===height)return blob;
 completePngAtDimensions(await blob.arrayBuffer(),width,height);validatedPng.set(blob,{width,height});return blob;
}
export function registerBrowserImage(url,blob){if(!url.startsWith('blob:')||!(blob?.type==='image/webp'||(blob?.type==='image/png'&&validatedPng.has(blob))))throw Error('Invalid local browser image');blobs.set(url,blob);while(blobs.size>48)blobs.delete(blobs.keys().next().value)}
export function browserImageBlob(url){return blobs.get(url)}
export async function completeBrowserImage(blob){if(blob?.type==='image/png'&&validatedPng.has(blob))return blob;if(blob?.type==='image/webp')return completeWebP(blob);throw Error('Invalid local browser image');}
export async function completeWebP(blob){const a=new Uint8Array(await blob.arrayBuffer()),v=new DataView(a.buffer);const chars=(at,n)=>String.fromCharCode(...a.subarray(at,at+n));if(a.length<20||a.length>10000000||chars(0,4)!=='RIFF'||chars(8,4)!=='WEBP'||v.getUint32(4,true)+8!==a.length)throw Error('Incomplete browser image');return blob}

// Release only an explicitly owned selected-view receipt. Legacy photographic cache ownership is unchanged.
export function releaseBrowserImage(url){if(!blobs.delete(url))return false;URL.revokeObjectURL(url);return true;}

export async function validateSelectedReceiptPng(blob){
 if(!blob||blob.type!=='image/png')throw Error('Invalid selected receipt image');
 const prior=validatedPng.get(blob);if(prior?.width===1536&&prior?.height===1239)return blob;
 completeSelectedReceiptPng(await blob.arrayBuffer());validatedPng.set(blob,{width:1536,height:1239});return blob;
}
