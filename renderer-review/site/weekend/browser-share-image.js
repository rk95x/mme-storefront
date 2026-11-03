import {browserImageBlob} from './browser-image-cache.js';
export async function shareThumbnail(item){
 const source=browserImageBlob(item.asset);if(!source)throw Error('Recreate this preview before sharing.');
 const bitmap=await createImageBitmap(source);try{const canvas=document.createElement('canvas');let blob;for(const width of [256,192,128]){canvas.width=width;canvas.height=Math.round(width*bitmap.height/bitmap.width);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.82));if(blob&&blob.size<=18000)break;}if(!blob||blob.size>18000)throw Error('This preview could not be prepared for sharing. Your saved design is retained.');
 const bytes=new Uint8Array(await blob.arrayBuffer());let text='';for(const n of bytes)text+=String.fromCharCode(n);return btoa(text);
 }finally{bitmap.close();}
}
