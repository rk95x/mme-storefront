// Derived geometry carries explicit provenance; the saved source remains immutable.
export async function correctRegencyApertures(geometry,hash){
 if(geometry.productVersionId!=='regency-vertical.v1')return geometry;
 const {unionIntersectingApertures}=await import('./curve-union.bundle.mjs');
 const corrections=[];
 const paths=geometry.paths.map(p=>{
  if(p.text?.role!=='ADDRESS')return p;
  const result=unionIntersectingApertures(p.svgPathData);if(!result.changed)return p;
  corrections.push({pathId:p.pathId,merges:result.merges,removedAreaMm2:result.removedAreaMm2,sourcePath:p.svgPathData});
  return {...p,svgPathData:result.pathData};
 });
 if(!corrections.length)return geometry;
 const {geometryHash,...payload}=geometry;
 const next={...payload,paths,apertureUnionAuthority:{id:'OWNER-APERTURE-UNION-20261105',sourceGeometryHash:geometryHash,originalCurvesPreserved:true,corrections:await Promise.all(corrections.map(async ({sourcePath,...r})=>({...r,sourcePathSha256:await hash(sourcePath)})))}};
 return {...next,geometryHash:await hash(next)};
}
