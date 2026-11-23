// A browser decoder can accept a truncated PNG. Require the complete approved
// image envelope before caching or revealing authenticated renderer bytes.
const signature=[137,80,78,71,13,10,26,10];
const table=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function completePng(buffer){
 return completePngAtDimensions(buffer,1024,1280);
}
// Local canvas PNGs must match the original canvas dimensions, not the cloud
// delivery size. Cloud callers above retain the exact 1024x1280 requirement.
export function completePngAtDimensions(buffer,width,height){
 return validatePngEnvelope(buffer,width,height,1024,1280);
}
// The saved live-view receipt uses the existing 1536 x 1239 save envelope.
// Keep cloud photographs and other local canvases on their original bounds.
export function completeSelectedReceiptPng(buffer){
 return validatePngEnvelope(buffer,1536,1239,1536,1239);
}
function validatePngEnvelope(buffer,width,height,maxWidth,maxHeight){
 const bytes=new Uint8Array(buffer),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const invalid=()=>{throw Error('Incomplete image delivery; retrying the retained photograph.');};
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>maxWidth||height>maxHeight)invalid();
 if(bytes.length<45||bytes.length>10000000||signature.some((n,i)=>bytes[i]!==n))invalid();
 let pos=8,header=false,data=false,end=false;
 while(pos<bytes.length){
  if(pos+12>bytes.length)invalid();const length=view.getUint32(pos),next=pos+length+12;if(next>bytes.length)invalid();
  const type=String.fromCharCode(...bytes.subarray(pos+4,pos+8));let crc=0xffffffff;
  for(let i=pos+4;i<next-4;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8);
  if(((crc^0xffffffff)>>>0)!==view.getUint32(next-4))invalid();
  if(!header){if(type!=='IHDR'||length!==13||view.getUint32(pos+8)!==width||view.getUint32(pos+12)!==height)invalid();header=true;}
  else if(type==='IHDR')invalid();
  if(type==='IDAT')data=true;
  if(type==='IEND'){if(length!==0||!data||next!==bytes.length)invalid();end=true;}
  pos=next;
 }
 if(!end)invalid();return true;
}
