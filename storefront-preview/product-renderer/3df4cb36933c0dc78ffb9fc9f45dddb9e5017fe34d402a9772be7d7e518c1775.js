// Research compositor: perspective ray / extruded canonical aperture masks.
// No Canvas text, substitute fonts, material changes, or whole-address photos.
import {verifiedAsset} from '../compositor.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const project=(H,x,y)=>{const q=H[2][0]*x+H[2][1]*y+H[2][2];return [(H[0][0]*x+H[0][1]*y+H[0][2])/q,(H[1][0]*x+H[1][1]*y+H[1][2])/q]};
export async function pixels(blob){const im=await createImageBitmap(blob);let c,closed=false;try{c=new OffscreenCanvas(im.width,im.height);const ctx=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});ctx.drawImage(im,0,0);im.close();closed=true;return ctx.getImageData(0,0,c.width,c.height)}finally{if(!closed)im.close();if(c){c.width=0;c.height=0;}}}
export async function load(m){let bytes=0,hits=0;const a={};for(const [name,entry] of Object.entries(m.assets)){const r=await verifiedAsset(entry);a[name]=await pixels(new Blob([r.bytes]));bytes+=r.cacheHit?0:r.bytes.byteLength;hits+=+r.cacheHit}return {m,a,bytes,hits}}
// Legacy manifests retain their exact 120 x 300 mm registration. New packages
// declare the canonical scope explicitly; a changed size never reuses its plates.
export function registeredDimensions(g,m){
 const s=m.geometryScope??{productVersionId:'vertical-bee.v1',sizeId:'300',artboardUm:{width:120000,height:300000}};
 if(g.productVersionId!==s.productVersionId||g.sizeId!==s.sizeId)throw Error('Unsupported family/size');
 const a=s.artboardUm;
 if(!a||![a.width,a.height].every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid physical registration');
 if(m.geometryScope&&(!g.artboardUm||g.artboardUm.width!==a.width||g.artboardUm.height!==a.height))throw Error('Canonical artboard differs from photographic registration');
 return {widthM:a.width/1e6,heightM:a.height/1e6};
}
export function variableAperture(p,m){return p.role==='APERTURE'&&!!(p.text||m.variableApertureSourceLayerIds?.includes(p.sourceLayerId));}
export function apertureMask(g,m){
 const dimensions=registeredDimensions(g,m);
 const [w,h]=m.maskSize,c=new OffscreenCanvas(w,h);
 try{
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.scale(w/(dimensions.widthM*1e6),h/(dimensions.heightM*1e6));ctx.fillStyle='white';
 const paths=g.paths.filter(p=>variableAperture(p,m));
 if(!paths.length)throw Error('No canonical wording apertures');
 for(const p of paths)ctx.fill(new Path2D(p.svgPathData),'evenodd');
 const rgba=ctx.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3];
 return {w,h,mask,bytes:rgba.byteLength+mask.byteLength,paths,...dimensions};
 }finally{c.width=0;c.height=0;}
}
function sampler(v){const width=v.widthM??.12,height=v.heightM??.3;return (x,y)=>{const u=(x+width/2)/width*v.w-.5,w=(height/2-y)/height*v.h-.5,ix=Math.floor(u),iy=Math.floor(w);if(ix<0||iy<0||ix+1>=v.w||iy+1>=v.h)return 0;const a=u-ix,b=w-iy,j=iy*v.w+ix;return ((1-a)*(1-b)*v.mask[j]+a*(1-b)*v.mask[j+1]+(1-a)*b*v.mask[j+v.w]+a*b*v.mask[j+v.w+1])/255}}
export function rayClassifier(v,m){
 const sample=sampler(v),C=m.camera,z=m.frontZ,t=m.thicknessM,step=(v.widthM??.12)/v.w;
 return (u,vv)=>{
  const [x,y]=project(m.inverseHomography,u,vv),alpha=sample(x,y);if(alpha<.015)return null;
  const dx=(x-C[0])/(z-C[2])*(-t),dy=(y-C[1])/(z-C[2])*(-t);
  let hit=-1;for(let k=1;k<=16;k++){if(sample(x+dx*k/16,y+dy*k/16)<.5){hit=k;break}}
  if(hit<0){
   // A planar mirror reverses the normal component, not the lateral component.
   // The return ray therefore traverses another thickness along dx/dy. It can
   // see a cut wall even when the camera ray itself reaches the backing.
   let reflected=-1;for(let k=1;k<=16;k++)if(sample(x+dx*(1+k/16),y+dy*(1+k/16))<.5){reflected=k;break}
   if(reflected<0)return {kind:2,alpha,x,y};
   let lo=(reflected-1)/16,hi=reflected/16;for(let k=0;k<4;k++){const f=(lo+hi)/2;if(sample(x+dx*(1+f),y+dy*(1+f))<.5)hi=f;else lo=f}
   const f=(lo+hi)/2,wx=x+dx*(1+f),wy=y+dy*(1+f),nx=sample(wx+step,wy)-sample(wx-step,wy),ny=sample(wx,wy+step)-sample(wx,wy-step);
   return {kind:3,alpha,x,y,angle:(Math.atan2(ny,nx)+Math.PI*2)%(Math.PI*2),depth:1-f};
  }
  let lo=(hit-1)/16,hi=hit/16;for(let k=0;k<4;k++){const mid=(lo+hi)/2;if(sample(x+dx*mid,y+dy*mid)<.5)hi=mid;else lo=mid}
  const f=(lo+hi)/2,wx=x+dx*f,wy=y+dy*f;
  const nx=sample(wx+step,wy)-sample(wx-step,wy),ny=sample(wx,wy+step)-sample(wx,wy-step);
  const angle=(Math.atan2(ny,nx)+Math.PI*2)%(Math.PI*2);
  return {kind:1,alpha,x,y,angle,depth:f};
 };
}
export function train(g,m,reference,kind=1){
 const classify=rayClassifier(apertureMask(g,m),m),N=36,D=4,bins=Array.from({length:N*D},()=>({sum:[0,0,0],count:0}));
 for(const [x0,y0,x1,y1] of m.eraseRects)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const i=(y*m.width+x)*4;if(reference.data[i+3]<250)continue;const r=classify(x+.5,y+.5);if(!r||r.kind!==kind||r.alpha<.98)continue;
  const b=bins[clamp(Math.floor(r.depth*D),0,D-1)*N+Math.floor(r.angle/(2*Math.PI)*N)];b.count++;for(let c=0;c<3;c++)b.sum[c]+=reference.data[i+c];
 }
 const valid=bins.map((b,i)=>b.count>=4?i:-1).filter(i=>i>=0);if(valid.length<4)throw Error('Insufficient measured wall directions');
 const colours=bins.map((b,i)=>{if(b.count>=4)return b.sum.map(x=>x/b.count);let best=valid[0],score=Infinity;for(const j of valid){const da=Math.abs(i%N-j%N),d=Math.min(da,N-da)+Math.abs(Math.floor(i/N)-Math.floor(j/N))*2;if(d<score){score=d;best=j}}return bins[best].sum.map(x=>x/bins[best].count)});
 return {version:'0.4.1-ray-transfer',kind,source:m.trainingSource??'A / 57 CEDAR LANE only; no held-out pixels',angles:N,depths:D,colours,measuredBins:valid.length,totalBins:bins.length,samples:bins.reduce((s,b)=>s+b.count,0),qualification:'APPROXIMATE directional/depth colour transfer; no new shadow/radiance solution'};
}
function wallColour(lut,r){const x=r.angle/(2*Math.PI)*lut.angles,ix=Math.floor(x),d=clamp(r.depth*lut.depths-.5,0,lut.depths-1),id=Math.floor(d),a=x-ix,b=d-id;return [0,1,2].map(c=>{const at=(i,j)=>lut.colours[j*lut.angles+i%lut.angles][c];return (1-b)*((1-a)*at(ix,id)+a*at(ix+1,id))+b*((1-a)*at(ix,Math.min(id+1,lut.depths-1))+a*at(ix+1,Math.min(id+1,lut.depths-1)))})}
export function assemble(g,env,lut){
 if(mismatchFixed(g,env.m))throw Error('Fixed canonical geometry differs from the reusable photographic base; full render required');
 const start=performance.now(),{m,a}=env,v=apertureMask(g,m),classify=rayClassifier(v,m),data=new Uint8ClampedArray(a.base.data);let walls=0,backing=0;
 // Reject transfer outside the measured photographic bands. Never retain old
 // wording or silently crop new canonical geometry to make a sample appear valid.
 for(const p of v.paths){const b=p.boundsUm;for(const [x,y] of [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]]){const [u,w]=project(m.homography,x/1e6-v.widthM/2,v.heightM/2-y/1e6);if(!m.eraseRects.some(([l,t,r,b])=>u>=l+2&&u<=r-2&&w>=t+2&&w<=b-2))throw Error('Canonical layout lies outside qualified transfer bands; full render required')}}
 for(const [x0,y0,x1,y1] of m.eraseRects)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const r=classify(x+.5,y+.5);if(!r)continue;const i=(y*m.width+x)*4;let colour;
  if(r.kind===2){colour=a.backing.data.subarray(i,i+3);backing++}else{colour=wallColour(r.kind===3?lut.reflected:lut.direct,r);walls++}
  for(let c=0;c<3;c++)data[i+c]=data[i+c]*(1-r.alpha)+colour[c]*r.alpha;
 }
 return {image:new ImageData(data,m.width,m.height),stats:{assemblyMs:performance.now()-start,wallPixels:walls,backingPixels:backing,explicitBufferBytes:a.base.data.byteLength+a.backing.data.byteLength+data.byteLength+v.bytes,assetBytesFetched:env.bytes,assetCacheHits:env.hits,geometryHash:g.geometryHash,requestTimeGpuJobs:0,wholeAddressPhotosUsed:0,photographicParity:'UNQUALIFIED'}};
}
function mismatchFixed(g,m){return m.fixedPaths&&JSON.stringify(g.paths.filter(p=>!p.text&&!variableAperture(p,m)).map(p=>({role:p.role,sourceLayerId:p.sourceLayerId,svgPathData:p.svgPathData})))!==JSON.stringify(m.fixedPaths)}
