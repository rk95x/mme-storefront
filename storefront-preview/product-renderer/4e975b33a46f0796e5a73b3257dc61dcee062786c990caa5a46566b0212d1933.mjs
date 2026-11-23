import {createExactEdges} from '/product-renderer/mobile-adaptive-v032/exact-cap-edge-table.mjs';
// Exact Float32 identity bookkeeping only. Triangle order and coordinates are
// untouched. Edge insertion order matches the original string-key algorithm.
export function exactCapTopology(pos) {
  if(!(pos instanceof Float32Array)||pos.length%9||pos.length/3>2000000)throw Error('Exact cap topology input outside qualified bounds');
  const count=pos.length/3,bits=new Uint32Array(pos.buffer,pos.byteOffset,pos.length),vertices=[],tris=new Uint32Array(count),edges=createExactEdges(count);
  let capacity=1;while(capacity<count*2)capacity*=2;
  const table=new Int32Array(capacity);table.fill(-1);const ids=new Uint32Array(count);
  const word=i=>bits[i]===0x80000000?0:bits[i];
  const edgeKey=(a,b)=>a<b?a*count+b:b*count+a;
  function vertex(i){
    const offset=i*3,x=word(offset),y=word(offset+1),z=word(offset+2);
    if((x&0x7f800000)===0x7f800000||(y&0x7f800000)===0x7f800000||(z&0x7f800000)===0x7f800000)throw Error('Nonfinite cap topology vertex');
    let hash=Math.imul(Math.imul(Math.imul(2166136261^x,16777619)^y,16777619)^z,16777619);hash^=hash>>>16;
    let slot=hash&(capacity-1);
    while(table[slot]!==-1){const j=table[slot]*3;if(word(j)===x&&word(j+1)===y&&word(j+2)===z)return ids[table[slot]];slot=(slot+1)&(capacity-1);}
    const id=vertices.length;table[slot]=i;ids[i]=id;vertices.push([pos[offset],pos[offset+1],pos[offset+2]]);return id;
  }
  for(let i=0;i<count;i+=3){
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2);tris[i]=a;tris[i+1]=b;tris[i+2]=c;
    edges.add(a,b);edges.add(b,c);edges.add(c,a);
  }
  return {vertices,tris,edges,edgeKey};
}
