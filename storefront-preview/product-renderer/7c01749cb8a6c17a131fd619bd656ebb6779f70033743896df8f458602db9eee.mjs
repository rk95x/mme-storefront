import {unionCanonicalRegion} from './retained-region-only.mjs';
// Classification only: reproduce the retained mesh builder's exact path grid.
// This does not modify vertices, normals, manufacturing paths or tolerances.
export async function edgeRegionsForModel(model, ordinaryRegion) {
  if (!model.booleanPrecisionEvidence) {
    const memo=new Map();
    return path=>{if(!memo.has(path))memo.set(path,unionCanonicalRegion(ordinaryRegion(path)));return memo.get(path);};
  }
  const e=model.booleanPrecisionEvidence;
  if(e.algorithm!=='RETAINED_CLIPPER_STRICTLY_SIMPLE'||e.gridUm!==0.1||e.sourcePathsUnchanged!==true||e.componentsRemoved!==0)throw Error('Unqualified canonical edge precision');
  const [{retainedClipper:C},{rings}]=await Promise.all([
    import('/product-renderer/weekend/browser-stills/renderer/core/core-bridge.js'),
    import('/product-renderer/weekend/browser-stills/renderer/solid-cached.mjs')
  ]);
  const memo=new Map();
  return path=>{
    if(memo.has(path))return memo.get(path);
    const clip=new C.Clipper();clip.StrictlySimple=true;
    clip.AddPaths(rings(path).map(r=>r.slice(0,-1).map(([x,y])=>({X:Math.round(x*10),Y:Math.round(y*10)}))),C.PolyType.ptSubject,true);
    const tree=new C.PolyTree();
    if(!clip.Execute(C.ClipType.ctUnion,tree,C.PolyFillType.pftEvenOdd,C.PolyFillType.pftEvenOdd))throw Error('Canonical edge precision operation failed');
    const result=[],ring=r=>{const p=r.map(v=>[v.X/10,v.Y/10]);return [...p,p[0]];};
    function visit(n){if(!n.IsHole()&&n.Contour().length)result.push([ring(n.Contour()),...n.Childs().filter(c=>c.IsHole()).map(c=>ring(c.Contour()))]);for(const c of n.Childs())visit(c);}
    visit(tree);memo.set(path,result);return result;
  };
}
