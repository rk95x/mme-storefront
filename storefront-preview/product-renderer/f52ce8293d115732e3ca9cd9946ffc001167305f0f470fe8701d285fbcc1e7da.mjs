// Exact integer keys and insertion order, without one JS object per mesh edge.
export function createExactEdges(count) {
  if(!Number.isInteger(count)||count<1||count>2000000)throw Error('Edge table outside qualified bounds');
  let capacity=1;while(capacity<count*2)capacity*=2;
  const keys=new Float64Array(capacity);keys.fill(-1);
  const counts=new Uint32Array(capacity),orientation=new Uint8Array(capacity),order=new Uint32Array(count);let used=0;
  function add(a,b){
    const key=a<b?a*count+b:b*count+a,high=Math.floor(key/4294967296);
    let hash=Math.imul((key>>>0)^Math.imul(high,0x9e3779b1),16777619);hash^=hash>>>16;
    let slot=hash&(capacity-1);
    while(keys[slot]!==-1&&keys[slot]!==key)slot=(slot+1)&(capacity-1);
    if(keys[slot]===-1){if(used>=count)throw Error('Edge table capacity mismatch');keys[slot]=key;orientation[slot]=a>b?1:0;order[used++]=slot;}
    counts[slot]++;
  }
  function row(slot){const key=keys[slot],lo=Math.floor(key/count),hi=key-lo*count;return orientation[slot]?{a:hi,b:lo,count:counts[slot]}:{a:lo,b:hi,count:counts[slot]};}
  function open(){const result=[];for(let i=0;i<used;i++){const slot=order[i];if(counts[slot]===1)result.push(row(slot));}return result;}
  function* values(){for(let i=0;i<used;i++)yield row(order[i]);}
  return {add,open,values};
}
