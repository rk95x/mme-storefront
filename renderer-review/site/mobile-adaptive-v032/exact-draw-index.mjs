// Draw-only reuse of bit-identical vertices. No welding tolerance, attribute
// rewriting, triangle reordering, or manufacturing geometry modification.
export function exactDrawIndex(geometry) {
  if (geometry.index || geometry.isInstancedBufferGeometry || Object.keys(geometry.morphAttributes||{}).length) return null;
  const entries=Object.entries(geometry.attributes), count=geometry.attributes.position?.count;
  if (!count || count%3 || entries.some(([,a])=>a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.count!==count||!(a.array instanceof Float32Array))) return null;
  const fields=entries.map(([name,a])=>({name,size:a.itemSize,bits:new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)}));
  const indices=new Uint32Array(count);let capacity=1;while(capacity<count*2)capacity*=2;
  const table=new Int32Array(capacity);table.fill(-1);let uniqueVertices=0;
  const identical=(a,b)=>fields.every(f=>{for(let k=0;k<f.size;k++)if(f.bits[a*f.size+k]!==f.bits[b*f.size+k])return false;return true;});
  for(let i=0;i<count;i++) {
    let hash=2166136261;for(const f of fields)for(let k=0;k<f.size;k++)hash=Math.imul(hash^f.bits[i*f.size+k],16777619);
    hash^=hash>>>16;let slot=hash&(capacity-1);
    // Hash collisions never merge vertices: compare every original bit.
    while(table[slot]!==-1&&!identical(i,table[slot]))slot=(slot+1)&(capacity-1);
    if(table[slot]===-1){table[slot]=i;uniqueVertices++;}indices[i]=table[slot];
  }
  // Independent full expansion check: every referenced attribute component
  // must reproduce the source triangle stream, including signed zero bits.
  for(let i=0;i<count;i++)for(const f of fields)for(let k=0;k<f.size;k++)
    if(f.bits[i*f.size+k]!==f.bits[indices[i]*f.size+k])throw Error('Exact draw index changed a vertex attribute');
  return {indices,vertices:count,uniqueVertices,attributes:fields.map(f=>f.name),exactExpansionVerified:true};
}
