// A live model's mesh arrays are already an isolated postMessage copy from the
// worker. Three.js needs local-realm Float32Array views, not a second copy of
// those same bytes. Metadata remains independently cloned; no buffer transfer,
// detachment, canonical mutation or change to worker cache ownership.
export function geometryResultInCurrentRealm(result,operation,{clone=structuredClone,record=()=>{}}={}){
 const components=result?.components;
 const applicable=['liveModel','preparedLiveModel'].includes(operation)&&result.contact===null&&Array.isArray(components)&&components.every(c=>['positions','normals'].every(k=>Object.prototype.toString.call(c[k])==='[object Float32Array]'));
 if(!applicable)return clone(result);
 const {components:unused,...metadata}=result;let bytes=0;
 const local={...clone(metadata),components:Array.from(components,c=>{
  const {positions,normals,...detail}=c;bytes+=positions.byteLength+normals.byteLength;
  return {...clone(detail),positions:new Float32Array(positions.buffer,positions.byteOffset,positions.length),normals:new Float32Array(normals.buffer,normals.byteOffset,normals.length)};
 })};
 record({operation,components:components.length,borrowedMeshBytes:bytes,duplicateMeshBytesAvoided:bytes,transferredBuffers:0});
 return local;
}
