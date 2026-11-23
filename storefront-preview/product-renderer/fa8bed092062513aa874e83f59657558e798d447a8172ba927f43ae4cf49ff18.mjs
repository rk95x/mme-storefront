import {exactXYIndices} from '/product-renderer/mobile-adaptive-v032/exact-xy-indices.mjs';
// Experimental admission evidence only. This module does not change meshes,
// shadows, cache keys or renderer state. Unsupported constructions fail closed.
import {sha,stable} from './exact-shadow-cache.mjs';
const hashJSON=v=>sha(new TextEncoder().encode(JSON.stringify(stable(v))));
function convexHull(points){
 const sorted=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const half=list=>{const out=[];for(const p of list){while(out.length>1&&cross(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p);}return out;};
 const low=half(sorted),high=half([...sorted].reverse());return [...low.slice(0,-1),...high.slice(0,-1)];
}
function withinHull(point,hull){for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];if((b[0]-a[0])*(point[1]-a[1])-(b[1]-a[1])*(point[0]-a[0])<0)return false;}return true;}
export async function closedBackingProof(model,meshes){
  const reject=reason=>({eligible:false,reason});
  if(model.fixing!=='ADHESIVE'||model.components?.length!==2||meshes.length!==2)return reject('requires two adhesive sheets without hardware');
  const face=model.components.find(c=>c.name==='Face'),back=model.components.find(c=>c.name==='Backing');
  if(!face||!back||face.polygonCount!==1||back.polygonCount!==1||back.holeCount!==0||model.fixingCentres?.length)return reject('requires one closed unperforated backing');
  const records=[];
  for(const c of [face,back]){
    const mesh=meshes.find(m=>m.name===c.name),g=mesh?.geometry,p=g?.attributes.position,n=g?.attributes.normal,a=g?.attributes.canonicalSurfaceClass;
    if(!mesh||g.index||p?.array!==c.positions||n?.array!==c.normals||!a||p.itemSize!==3||n.itemSize!==3||a.itemSize!==1||p.count!==a.count||p.count%3)return reject('actual validated classified geometry required');
    const v=model.validation?.find(v=>v.part===c.name);
    if(!v||v.degenerate||v.badNormals||v.invalidEdges||!Number.isFinite(v.volumeRelativeError)||v.volumeRelativeError>1e-6)return reject('closed mesh validation absent');
    const matrix=mesh.matrixWorld.toArray();
    if([2,3,6,7,8,9,11].some(i=>matrix[i]!==0)||matrix[10]!==1||matrix[15]!==1)return reject('only parallel extrusion planes supported');
    const compactXY=p.array instanceof Float32Array&&p.count<=2000000;
    const depth=Math.fround(.003),bits=new Uint32Array(p.array.buffer,p.array.byteOffset,p.array.length),outer=[],xy=new Set(),coordinates=new Map(),edges=new Map();
    for(let i=0;i<p.count;i+=3){
      const cls=a.array[i];if(![0,1,2,3].includes(cls)||a.array[i+1]!==cls||a.array[i+2]!==cls)return reject('invalid classified triangle');
      if(c===back&&cls===3)return reject('backing has an interior sidewall');
      const triangle=[],edge=new Set();
      for(let j=i;j<i+3;j++){
        const z=p.array[j*3+2],nz=n.array[j*3+2];
        if(z!==0&&z!==depth)return reject('not an unbevelled three-millimetre extrusion');
        if((cls===0&&(nz!==1||z!==depth))||(cls===1&&(nz!==-1||z!==0))||(cls>=2&&nz!==0))return reject('classification does not match actual extrusion');
        if(!compactXY||cls===2){const key=bits[j*3]+','+bits[j*3+1];coordinates.set(key,[p.array[j*3],p.array[j*3+1]]);
        if(cls===2){xy.add(key);edge.add(key);triangle.push([bits[j*3],bits[j*3+1],bits[j*3+2]].join(','));}}
      }
      if(cls===2){if(edge.size!==2)return reject('invalid exterior extrusion edge');const e=[...edge].sort();edges.set(e.join('|'),e);outer.push(triangle.sort().join(';'));}
    }
    if(!outer.length)return reject('missing complete exterior wall');
    const hull=convexHull([...xy].map(k=>coordinates.get(k)));if(hull.length<3)return reject('degenerate footprint');
    // Every actual exterior edge must lie on the convex boundary; all cap and
    // inner-wall vertices must be inside it. No tolerance or geometry edits.
    for(const edge of edges.values()){
      const [u,v]=edge.map(k=>coordinates.get(k));
      if(!hull.some((a,i)=>{const b=hull[(i+1)%hull.length],on=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])===0;return on(u)&&on(v);}))return reject('non-convex or disconnected exterior');
    }
    if(compactXY){for(const offset of exactXYIndices(p.array))if(!withinHull([p.array[offset],p.array[offset+1]],hull))return reject('geometry outside closed footprint');}
    else for(const p of coordinates.values())if(!withinHull(p,hull))return reject('geometry outside closed footprint');
    records.push({name:c.name,matrix,depth,xy:[...xy].sort(),outer:outer.sort(),positions:p.array});
  }
  const [f,b]=records;
  if(f.matrix.some((x,i)=>i!==14&&x!==b.matrix[i])||JSON.stringify(f.xy)!==JSON.stringify(b.xy)||JSON.stringify(f.outer)!==JSON.stringify(b.outer))return reject('front and backing exterior footprints differ');
  if(b.matrix[14]<=0||f.matrix[14]<b.matrix[14]||f.matrix[14]>b.matrix[14]+b.depth)return reject('layers are detached or behind receiver');
  const {number,address,...configuration}=model.configuration||{};
  return {eligible:true,schema:'closed-adhesive-shadow-envelope-v2',conditions:{backingHoleCount:0,parallelThreeMillimetreExtrusions:true,identicalConvexOuterWalls:true,allVerticesWithinFootprint:true,contiguousOrOverlappingLayers:true,receiverOutwardRaysOnly:true},dependencies:{frontOuterTrianglesSHA256:await hashJSON(f.outer),backingPositionsSHA256:await sha(b.positions),meshes:records.map(r=>({name:r.name,matrix:r.matrix,depth:r.depth})),canonicalConfiguration:configuration},provenance:{geometryHash:model.geometryHash,faceHoles:face.holeCount,validation:model.validation}};
}
