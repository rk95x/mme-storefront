// Same 32-ray cosine hemisphere, 25 mm radius and smooth finite-distance falloff
// as locked V1 bake-contact04.py; projected from the actual sheet triangles.
// Worker-only static calculation, never in the render loop.
export function contactVisibility(model,hardware=[]){
 const components=[...model.components];if(model.fixing==='STANDOFF')for(const centre of model.fixingCentres)for(const h of hardware){const p=new Float32Array(h.indices.length*3);for(let i=0;i<h.indices.length;i++){const at=h.indices[i]*3;p[i*3]=h.positions[at]+(centre.x-model.artboard.width/2)/1e6;p[i*3+1]=h.positions[at+1]+(model.artboard.height/2-centre.y)/1e6;p[i*3+2]=h.positions[at+2]}components.push({positions:p,z:h.z})}
 const width=model.artboard.width/1e6+.19,height=model.artboard.height/1e6+.17,W=512,H=Math.max(128,Math.round(W*height/width));
 const sum=new Float32Array(W*H);
 for(let i=0;i<32;i++){
  const r=Math.sqrt((i+.5)/32),phi=i*Math.PI*(3-Math.sqrt(5)),dz=Math.sqrt(1-r*r),dx=r*Math.cos(phi)/dz,dy=r*Math.sin(phi)/dz,mask=new Uint8Array(W*H);
  for(const c of components){const p=c.positions;for(let j=0;j<p.length;j+=9){const z=(p[j+2]+p[j+5]+p[j+8])/3+c.z,t=Math.min(1,Math.max(0,z/dz/.025)),weight=Math.floor((1-t*t*(3-2*t))*255);if(!weight)continue;
   const xy=[0,3,6].map(k=>[((p[j+k]-(p[j+k+2]+c.z)*dx)/width+.5)*(W-1),(.5-(p[j+k+1]-(p[j+k+2]+c.z)*dy)/height)*(H-1)]);
   if(Math.abs((xy[1][0]-xy[0][0])*(xy[2][1]-xy[0][1])-(xy[2][0]-xy[0][0])*(xy[1][1]-xy[0][1]))<.02)continue;
   const lo=Math.max(0,Math.ceil(Math.min(...xy.map(p=>p[1]))-.5)),hi=Math.min(H-1,Math.floor(Math.max(...xy.map(p=>p[1]))-.5));
   for(let y=lo;y<=hi;y++){const xs=[];for(let k=0;k<3;k++){const a=xy[k],b=xy[(k+1)%3],scan=y+.5;if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))xs.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]))}if(xs.length<2)continue;const left=Math.max(0,Math.ceil(Math.min(...xs)-.5)),right=Math.min(W-1,Math.floor(Math.max(...xs)-.5));for(let x=left;x<=right;x++){const at=y*W+x;if(weight>mask[at])mask[at]=weight}}
  }}
  for(let j=0;j<sum.length;j++)sum[j]+=mask[j]/255;
 }
 const kernel=[.02193,.22851,.49912,.22851,.02193],horizontal=new Float32Array(sum.length),blur=new Float32Array(sum.length);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=-2;k<=2;k++)horizontal[y*W+x]+=sum[y*W+Math.min(W-1,Math.max(0,x+k))]*kernel[k+2];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=-2;k<=2;k++)blur[y*W+x]+=horizontal[Math.min(H-1,Math.max(0,y+k))*W+x]*kernel[k+2];
 const pixels=new Uint8Array(W*H*4);for(let i=0;i<blur.length;i++){const v=Math.round(Math.max(0,1-blur[i]/32)*255);pixels.set([v,v,v,255],i*4)}
 return {width,height,W,H,pixels,method:'V1 hemisphere projection from actual canonical sheets and reused hardware; 32 rays; 25 mm radius; 0.8 px Gaussian; 512 px adaptive map'};
}
