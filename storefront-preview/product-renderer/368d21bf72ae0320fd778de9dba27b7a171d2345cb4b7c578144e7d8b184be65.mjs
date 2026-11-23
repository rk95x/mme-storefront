import {renderLog} from './render-log.mjs';
import {validateBrowserPng} from './browser-image-cache.js';

// Keep the approved WebP request/quality unchanged. HTML canvas may return PNG
// when its encoder does not support WebP; accept only that lossless format after
// strict validation. No re-render, second encode, resizing or colour conversion.
export async function encodePhotograph(canvas,{stage,current=()=>true}){
 if(!['photograph.standalone','photograph.lifestyle'].includes(stage))throw Error('Invalid photograph encoding stage');
 const blob=await renderLog.span(stage+'.webp-encode',()=>new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.94)));
 const format=!blob?'null':blob.type==='image/webp'?'webp':blob.type==='image/png'?'png':'other';
 renderLog.note(stage+'.encoded-mime.'+format,'complete');
 await renderLog.span(stage+'.encoded-image-validation',async()=>{
  if(format==='webp')return;
  if(format==='png'){await validateBrowserPng(blob,canvas.width,canvas.height);return;}
  throw Error('invalid');
 });
 renderLog.sync(stage+'.encoded-current-selection',()=>{if(!current())throw Error('Selection changed');});
 return blob;
}
