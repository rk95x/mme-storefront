// Exact output ordering; allocate final Float32 buffers once rather than growing
// two large boxed-number arrays and then converting both to Float32Array.
export function emitExactCaps({vertices,tris,cuts,edgeKey,pos,norm}){
 const selected=new Int8Array(tris.length);selected.fill(-1);let splits=0;
 for(let i=0;i<tris.length;i++){
  const t=tris[i];for(let j=0;j<3;j++){
   const a=t[j],b=t[(j+1)%3],c=t[(j+2)%3],mid=cuts.get(edgeKey(a,b));
   if(!mid||vertices[a][2]!==vertices[b][2]||vertices[a][2]!==vertices[c][2])continue;
   selected[i]=j;splits+=mid.length;break;
  }
 }
 const positions=new Float32Array(pos.length+splits*9),normals=new Float32Array(norm.length+splits*9);let offset=0;
 function emit(a,b,c,i){for(const id of [a,b,c]){const v=vertices[id];positions[offset]=v[0];positions[offset+1]=v[1];positions[offset+2]=v[2];normals[offset]=norm[i*9];normals[offset+1]=norm[i*9+1];normals[offset+2]=norm[i*9+2];offset+=3;}}
 for(let i=0;i<tris.length;i++){
  const j=selected[i];if(j<0){positions.set(pos.subarray(i*9,i*9+9),offset);normals.set(norm.subarray(i*9,i*9+9),offset);offset+=9;continue;}
  const t=tris[i],a=t[j],b=t[(j+1)%3],c=t[(j+2)%3],mid=cuts.get(edgeKey(a,b)),av=vertices[a],bv=vertices[b],dx=bv[0]-av[0],dy=bv[1]-av[1];
  const order=[a,...mid.toSorted((u,v)=>(vertices[u][0]-vertices[v][0])*dx+(vertices[u][1]-vertices[v][1])*dy),b];
  for(let k=1;k<order.length;k++)emit(order[k-1],order[k],c,i);
 }
 if(offset!==positions.length)throw Error('Exact cap output size mismatch');return {positions,normals,splits};
}
