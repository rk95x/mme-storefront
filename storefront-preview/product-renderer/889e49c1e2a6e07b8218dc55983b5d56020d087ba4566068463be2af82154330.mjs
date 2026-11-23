// Display-only topology: closed shells may touch at an identical edge. Retain
// that diagnostic; do not confuse it with an unpaired/open edge or cut approval.
// Browser counterpart of the retained exported-mesh audit. No repairs are performed.
export function validateMesh(model) {
 const results=[];
 for(const c of model.components){
  const p=c.positions,n=c.normals,edges=new Map();let volume=0,degenerate=0,badNormals=0;
  if(p.length%9||n.length!==p.length)throw Error('Invalid triangle buffers');
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  for(let i=0;i<p.length;i+=9){const pts=[0,3,6].map(j=>[p[i+j],p[i+j+1],p[i+j+2]]);if(!pts.flat().every(Number.isFinite))throw Error('Nonfinite mesh');
   if(Math.hypot(...cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])))<1e-20){degenerate++;continue}volume+=dot(pts[0],cross(pts[1],pts[2]))/6;
   const keys=pts.map(v=>v.map(x=>Object.is(x,-0)?0:x).join(','));for(let j=0;j<3;j++){const a=keys[j],b=keys[(j+1)%3],key=a<b?a+'|'+b:b+'|'+a,v=edges.get(key)||{count:0,balance:0};v.count++;v.balance+=a<b?1:-1;edges.set(key,v)}
  }
  for(let i=0;i<n.length;i+=3)if(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)>1e-4)badNormals++;
  const invalidEdges=[...edges.values()].filter(e=>e.balance!==0||e.count<2||e.count%2!==0).length,coincidentClosedEdges=[...edges.values()].filter(e=>e.balance===0&&e.count>2&&e.count%2===0).length,expected=c.areaUm2/1e12*.003,volumeRelativeError=Math.abs(volume-expected)/expected;
  const result={part:c.name,triangles:p.length/9,degenerate,badNormals,invalidEdges,coincidentClosedEdges,volumeRelativeError,scope:'DISPLAY_MESH_ONLY',manufacturingAuthorised:false};results.push(result);
  if(degenerate||badNormals||invalidEdges||!(volumeRelativeError<1e-5))throw Error('Cut-safe mesh validation failed: '+JSON.stringify(result));
 }
 return results;
}
