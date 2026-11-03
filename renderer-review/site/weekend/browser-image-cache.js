// Only locally produced WebP blobs use this path; cloud PNG integrity stays intact.
const blobs=new Map();
export function registerBrowserImage(url,blob){if(!url.startsWith('blob:')||blob.type!=='image/webp')throw Error('Invalid local browser image');blobs.set(url,blob);while(blobs.size>48)blobs.delete(blobs.keys().next().value)}
export function browserImageBlob(url){return blobs.get(url)}
export async function completeWebP(blob){const a=new Uint8Array(await blob.arrayBuffer()),v=new DataView(a.buffer);const chars=(at,n)=>String.fromCharCode(...a.subarray(at,at+n));if(a.length<20||a.length>10000000||chars(0,4)!=='RIFF'||chars(8,4)!=='WEBP'||v.getUint32(4,true)+8!==a.length)throw Error('Incomplete browser image');return blob}
