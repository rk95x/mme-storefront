export const APERTURE_UNION_AUTHORITY='OWNER-APERTURE-UNION-20261105';
// Owner-approved overlap removal only. Unaffected glyph contours stay exact.
export function mergeDatumAddressApertures(result,C){
 if(!result.cuts.some(c=>c.role==='ADDRESS'))return result;
 const area=paths=>paths.reduce((s,p)=>s+Math.abs(C.Clipper.Area(p)),0);
 const operation=(a,b,type)=>{const clip=new C.Clipper();clip.AddPaths(a,C.PolyType.ptSubject,true);if(b.length)clip.AddPaths(b,C.PolyType.ptClip,true);const out=new C.Paths();clip.Execute(type,out,C.PolyFillType.pftEvenOdd,C.PolyFillType.pftEvenOdd);return out;};
 const cuts=result.cuts.map(c=>({...c}));let removedAreaUm2=0,merges=0;
 for(let i=0;i<cuts.length;i++)for(let j=i+1;j<cuts.length;j++){
  const a=cuts[i],b=cuts[j];if(a.role!=='ADDRESS'||b.role!=='ADDRESS')continue;
  const overlap=area(operation(a.paths,b.paths,C.ClipType.ctIntersection));if(overlap<=0)continue;
  if(overlap>=Math.min(area(a.paths),area(b.paths)))throw Error('DATUM_CONTAINMENT_NOT_APPROVED');
  const paths=operation(a.paths,b.paths,C.ClipType.ctUnion);
  if(Math.abs(area(paths)-(area(a.paths)+area(b.paths)-overlap))>2000)throw Error('DATUM_APERTURE_UNION_AREA_MISMATCH');
  cuts[i]={...a,char:a.char+b.char,paths};cuts.splice(j,1);j=i;removedAreaUm2+=overlap;merges++;
 }
 return merges?{...result,cuts,apertureUnion:{authority:APERTURE_UNION_AUTHORITY,merges,removedAreaUm2}}:result;
}
