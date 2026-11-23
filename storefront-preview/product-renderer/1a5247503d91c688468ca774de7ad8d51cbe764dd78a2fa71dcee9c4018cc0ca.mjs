// Exact Float32 bit identity. Keep first-occurrence order and distinguish -0.
export function exactXYIndices(positions) {
  if(!(positions instanceof Float32Array)||positions.length%3||positions.length/3>2000000)throw Error('XY identity outside qualified bounds');
  const bits=new Uint32Array(positions.buffer,positions.byteOffset,positions.length),indices=[];
  let capacity=16;while(capacity<positions.length/12)capacity*=2;
  let slots=new Int32Array(capacity);slots.fill(-1);
  function place(offset,table){
    let hash=Math.imul(Math.imul(2166136261^bits[offset],16777619)^bits[offset+1],16777619);hash^=hash>>>16;
    let slot=hash&(table.length-1);
    while(table[slot]!==-1){const prior=table[slot];if(bits[prior]===bits[offset]&&bits[prior+1]===bits[offset+1])return false;slot=(slot+1)&(table.length-1);}
    table[slot]=offset;return true;
  }
  for(let offset=0;offset<positions.length;offset+=3){
    if((indices.length+1)*2>capacity){capacity*=2;slots=new Int32Array(capacity);slots.fill(-1);for(const prior of indices)place(prior,slots);}
    if(place(offset,slots))indices.push(offset);
  }
  return indices;
}
