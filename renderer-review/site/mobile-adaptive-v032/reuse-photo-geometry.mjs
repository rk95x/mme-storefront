// Reuse only already-validated worker-owned geometry, with every actual
// canonical geometry input identical. Renderer buffers are structured clones.
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
const configurationShape=c=>{const {signMaterialId,detailMaterialId,...rest}=c;return stable(rest);};
const locked=c=>[['SG','MG'],['AN','MS'],['SG','MRG']].some(([a,b])=>c.signMaterialId===a&&c.detailMaterialId===b);
export function reusePhotoGeometry(values,canonical,canonicalGeometryDigest){
 if(!/^[a-f0-9]{64}$/.test(canonicalGeometryDigest)||!locked(canonical.configuration)||canonical.constructionMode!=='CUT_THROUGH')return null;
 for(const source of values){
  if(!source.components||source.canonicalGeometryDigest!==canonicalGeometryDigest||source.geometryHash!==canonical.geometry.geometryHash||source.fixing!==canonical.geometry.mountingMethodId||!source.configuration||!locked(source.configuration)||configurationShape(source.configuration)!==configurationShape(canonical.configuration)||!source.validation?.length||source.validation.some(v=>v.degenerate||v.badNormals||v.invalidEdges))continue;
  return {...source,configuration:canonical.configuration,manufacturing:canonical.geometry.manufacturing,artifactHash:canonical.artifactHash,policyHash:canonical.policyHash,contact:null,preparation:{liveOnly:true,source:'validated-photo-geometry-memory',sourceConfiguration:source.configuration,canonicalGeometryDigest,steps:[]}};
 }
 return null;
}
