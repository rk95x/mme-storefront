// Owner-approved 2026-11-03. Coordinates and clearances in micrometres.
// The returned paths are the manufacturing paths; renderers must not refit them.
export const TEXT_LAYOUT_AUTHORITY = 'owner-contour-text-20261103-v1';
export const BRIDGE_POLICY = Object.freeze({textUm:500, nonTextUm:1500, spacingTargetUm:520});
const FONT = '52E2A7DCDB43359A5FE2BB5F3E9332AE2A60DFEDDD44B9D42FB03F3C21478758';
const APPROVED_VERSIONS=new Set(['botanical-bee.v1','english-oak-number-street.v2','garden-bloom.v1','highland-hawk-number-street.v1','loyal-companion-number-street.v1','motif-cat.v1','motif-dog.v1','motif-horse.v1','motif-rose.v1','tree-of-life.v1']);
const REFERENCE = Object.freeze({capUm:22747.752192, baselineUm:130456.613816, bottomUm:10981});
export const bridgeMinimumUm = p => ['NUMBER','ADDRESS'].includes(p?.text?.role) ? BRIDGE_POLICY.textUm : BRIDGE_POLICY.nonTextUm;
const assert = (condition, reason) => { if (!condition) throw Error(reason); };
const area = ring => ring.reduce((s,p,i)=>{const q=ring[(i+1)%ring.length];return s+p.X*q.Y-q.X*p.Y;},0)/2;
const edges = rings => rings.flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]]));
const bounds = rings => {const points=rings.flat();assert(points.length,'EMPTY_CONTOURS');return {x:Math.min(...points.map(p=>p.X)),y:Math.min(...points.map(p=>p.Y)),right:Math.max(...points.map(p=>p.X)),bottom:Math.max(...points.map(p=>p.Y))};};
function pointDistance(p,a,b) {
 const dx=b.X-a.X,dy=b.Y-a.Y,t=Math.max(0,Math.min(1,((p.X-a.X)*dx+(p.Y-a.Y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(p.X-a.X-t*dx,p.Y-a.Y-t*dy);
}
const edgeTrees=new WeakMap();
function edgeTree(rings) {
 if(edgeTrees.has(rings))return edgeTrees.get(rings);
 const rows=edges(rings).map(([p,q])=>({p,q,x:Math.min(p.X,q.X),y:Math.min(p.Y,q.Y),r:Math.max(p.X,q.X),b:Math.max(p.Y,q.Y)}));
 const build=items=>{const n={x:Math.min(...items.map(e=>e.x)),y:Math.min(...items.map(e=>e.y)),r:Math.max(...items.map(e=>e.r)),b:Math.max(...items.map(e=>e.b))};
  if(items.length<=8)return {...n,items};const horizontal=n.r-n.x>=n.b-n.y;
  items.sort((a,b)=>horizontal?(a.x+a.r)-(b.x+b.r):(a.y+a.b)-(b.y+b.b));const mid=items.length>>1;return {...n,left:build(items.slice(0,mid)),right:build(items.slice(mid))};};
 const tree=rows.length?build(rows):null;edgeTrees.set(rings,tree);return tree;
}
export function contourDistance(a,b) {
 let min=Infinity;const tree=edgeTree(b);if(!tree)return min;
 for(const [p,q] of edges(a)) {
  const x=Math.min(p.X,q.X),y=Math.min(p.Y,q.Y),r=Math.max(p.X,q.X),bottom=Math.max(p.Y,q.Y);
  const bound=n=>Math.hypot(Math.max(0,x-n.r,n.x-r),Math.max(0,y-n.b,n.y-bottom));
  const visit=n=>{if(bound(n)>=min)return;if(n.items){for(const {p:r,q:s} of n.items)min=Math.min(min,pointDistance(p,r,s),pointDistance(q,r,s),pointDistance(r,p,q),pointDistance(s,p,q));}
   else if(bound(n.left)<bound(n.right)){visit(n.left);visit(n.right);}else{visit(n.right);visit(n.left);}};
  visit(tree);
 }
 return min;
}
// Adapt existing svgpath and Clipper primitives, shared by browser and Node.
// Flattening is for validation only; output retains the original Bezier curves.
export function createContourEngine({svgpath, flattenCommands, booleanTree, treePaths, offset}) {
 const contourCache=new Map();
 const contours = (d,tolerance=.45) => {
  const key=tolerance+'|'+d;if(contourCache.has(key))return contourCache.get(key);
  const commands=svgpath(d).abs().unshort().unarc().segments.map(s=>{
   const type=s[0];if(type==='M'||type==='L')return {type,x:s[1],y:s[2]};
   if(type==='Q')return {type,x1:s[1],y1:s[2],x:s[3],y:s[4]};
   if(type==='C')return {type,x1:s[1],y1:s[2],x2:s[3],y2:s[4],x:s[5],y:s[6]};
   if(type==='Z')return {type};
   // H/V are expanded with the existing svgpath iterator below.
   return null;
  });
  if(commands.some(c=>!c)) {
   const p=svgpath(d).abs().unshort().unarc();p.iterate((s,i,x,y)=>s[0]==='H'?[['L',s[1],y]]:s[0]==='V'?[['L',x,s[1]]]:undefined);
   return contours(p.toString(),tolerance);
  }
  // A closed loop may legally return to its start without an SVG Z command.
  // Recognise that for analysis only; never rewrite the stored cutting path.
  const closed=[];let start=null,last=null;
  const finish=()=>{if(start&&last&&Math.hypot(start.x-last.x,start.y-last.y)<1e-6)closed.push({type:'Z'});start=null;last=null;};
  for(const c of commands){if(c.type==='M'){finish();start=c;}closed.push(c);if(c.type==='Z'){start=null;last=null}else last=c;}finish();
  const result=flattenCommands(closed,tolerance);if(contourCache.size>512)contourCache.clear();contourCache.set(key,result);return result;
 };
 const op=(a,b=[],kind='union')=>treePaths(booleanTree(a,b,kind));
 const count=r=>booleanTree(r).m_AllPolys.filter(n=>!n.IsHole()&&Math.abs(area(n.Contour()))>10000).length;
 const collide=(a,b)=>{if(!a.length||!b.length)return false;const p=bounds(a),q=bounds(b);if(p.right<q.x||q.right<p.x||p.bottom<q.y||q.bottom<p.y)return false;return op(a,b,'intersection').some(r=>Math.abs(area(r))>1);};
 const transform=(d,s,x,y)=>svgpath(d).matrix([s,0,0,s,x,y]).round(3).toString();
 return {contours,op,count,collide,offset,transform,svgpath};
}
export function validateTextGeometry(geometry, engine) {
 const {contours,op,count,offset,collide}=engine;
 const paths=geometry.paths.filter(p=>p.productionSheet==='SIGN');
 const outer=paths.filter(p=>p.role==='SIGN_BODY').flatMap(p=>contours(p.svgPathData));
 assert(outer.length,'FRONT_OUTLINE_REQUIRED');
 const text=paths.filter(p=>['NUMBER','ADDRESS'].includes(p.text?.role));
 const checks=[];
 for(const p of text) {
  const rings=contours(p.svgPathData),b=bounds(rings),pad=5000;
  const frame=[[{X:b.x-pad,Y:b.y-pad},{X:b.right+pad,Y:b.y-pad},{X:b.right+pad,Y:b.bottom+pad},{X:b.x-pad,Y:b.bottom+pad}]];
  const retained=op(frame,rings,'difference');
  assert(count(retained)===1 && count(offset(retained,-BRIDGE_POLICY.textUm/2))===1,'TEXT_BRIDGE_BELOW_0_5_MM');
  let minimum=Infinity;
  const components=booleanComponents(rings,engine);
  for(let i=0;i<components.length;i++)for(let j=0;j<i;j++)minimum=Math.min(minimum,contourDistance(components[i],components[j]));
  assert(minimum>=BRIDGE_POLICY.textUm,'TEXT_CUT_GAP_BELOW_0_5_MM');
  assert(!op(rings,outer,'difference').length,'TEXT_OUTSIDE_FRONT');
  assert(contourDistance(rings,outer)>=1500,'TEXT_EDGE_CLEARANCE');
  for(const other of paths.filter(q=>q!==p&&q.role!=='SIGN_BODY')) {
   const obstacle=contours(other.svgPathData),clearance=other.role==='FIXING_HOLE'?3000:bridgeMinimumUm(other);
   assert(!collide(rings,obstacle)&&contourDistance(rings,obstacle)>=clearance,'TEXT_FIXED_GEOMETRY_CLEARANCE');
  }
  checks.push({pathId:p.pathId,textMinimumUm:500,minimumSeparateCutGapUm:Number.isFinite(minimum)?minimum:null,structuralConnectivity:'PASS'});
 }
 // This additive check does not replace or lower any existing motif validation.
 return {authority:TEXT_LAYOUT_AUTHORITY,textMinimumUm:500,nonTextMinimumUm:1500,checks};
}
function booleanComponents(rings,engine) {
 // Font stencils must have disjoint, unnested cut contours.
 return engine.op(rings).map(r=>[r]);
}
function lowerContour(outer) {
 const b=bounds(outer),mid=(b.y+b.bottom)/2;
 return outer.flatMap(r=>{const ccw=area(r)>0;return r.flatMap((a,i)=>{const b=r[(i+1)%r.length];return ((ccw?b.X<a.X:b.X>a.X)&&(a.Y+b.Y)/2>=mid)?[[a,b]]:[];});});
}
export async function applyApprovedTextLayout(geometry, {familyCode,font,hash,engine}) {
 if(familyCode!=='MR'||!APPROVED_VERSIONS.has(geometry.productVersionId))return geometry;
 if(geometry.textLayoutAuthority?.id===TEXT_LAYOUT_AUTHORITY)return geometry;
 const address=geometry.paths.filter(p=>p.text?.role==='ADDRESS');
 if(address.length===2 && address.every(p=>p.text.fontAssetSha256===FONT)) {
  const {geometryHash,...payload}=geometry;
  const next={...payload,textLayoutAuthority:{id:TEXT_LAYOUT_AUTHORITY,decision:'MAXIMUM_SAFE_TWO_LINE_ADDRESS',sourceGeometryHash:geometryHash}};
  next.textValidation=validateTextGeometry(next,engine);
  return {...next,geometryHash:await hash(next)};
 }

 if(address.length!==1 || address[0].text.fontAssetSha256!==FONT)return geometry;
 const p=address[0],w=geometry.artboardUm.width,h=geometry.artboardUm.height,ratio=w/210000;
 assert((w===210000&&h===150000)||(w===298000&&h===212857),'UNAPPROVED_MOTIF_DIMENSIONS');
 const original=engine.contours(p.svgPathData),b=bounds(original),old=p.text.nominalFontSizeUm;
 const unit=font.getPath(p.text.value,0,0,1000).getBoundingBox(),cap=font.getPath('H',0,0,1000).getBoundingBox();
 const target=REFERENCE.capUm*ratio/(cap.y2-cap.y1)*1000;
 const widthLimited=(190000/(unit.x2-unit.x1)<=25500/(unit.y2-unit.y1));
 let scale=widthLimited||old>=target?1:Math.min(target/old,190000*ratio/(b.right-b.x));
 let d=p.svgPathData,decision='RETAIN_EXISTING',spacingAddedUm=0;
 const outer=geometry.paths.filter(p=>p.role==='SIGN_BODY').flatMap(p=>engine.contours(p.svgPathData));
 const lower=lowerContour(outer);assert(lower.length,'LOWER_FRONT_CONTOUR_REQUIRED');
 if(scale>1) {
  const top=REFERENCE.baselineUm*ratio+unit.y1/1000*old*scale;
  let tx=105000*ratio-scale*(b.x+b.right)/2,ty=top-scale*b.y;
  d=engine.transform(d,scale,tx,ty);
  let floor=contourDistance(engine.contours(d),lower),required=REFERENCE.bottomUm*ratio;
  if(floor<required) {ty-=required-floor+ratio;d=engine.transform(p.svgPathData,scale,tx,ty);}
  decision='REFERENCE_CAP_BASELINE_AND_CONTOUR_CLEARANCE';
  // Preserve native kerning; add only missing inter-glyph clearance. Never distort glyphs.
  const sub=engine.svgpath(p.svgPathData).abs().unshort().unarc().toString().match(/M[^M]*/g)||[];
  let index=0,previous=[],parts=[],advance=0;
  for(const glyph of font.stringToGlyphs(p.text.value)) {
   const count=glyph.getPath(0,0,1000).commands.filter(c=>c.type==='M').length;
   if(!count)continue;
   const native=sub.slice(index,index+count).join(' ');index+=count;
   let piece=engine.transform(native,scale,tx+advance,ty),rings=engine.contours(piece);
   if(previous.length&&(engine.collide(previous,rings)||contourDistance(previous,rings)<500)) {
    let lo=0,hi=2000;
    const ok=extra=>{const q=engine.contours(engine.transform(native,scale,tx+advance+extra,ty));return !engine.collide(previous,q)&&contourDistance(previous,q)>=520;};
    while(!ok(hi)&&hi<190000*ratio)hi*=2;
    assert(ok(hi),'TEXT_SPACING_CANNOT_FIT');
    for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(ok(mid))hi=mid;else lo=mid;}
    advance+=hi;piece=engine.transform(native,scale,tx+advance,ty);rings=engine.contours(piece);
   }
   parts.push(piece);previous.push(...rings);
  }
  assert(index===sub.length,'PINNED_FONT_GLYPH_SEGMENTATION_CHANGED');
  if(advance) {
   d=parts.join(' ');const pb=bounds(engine.contours(d));d=engine.transform(d,1,105000*ratio-(pb.x+pb.right)/2,0);
   spacingAddedUm=advance;decision+='_WITH_SPACING_REPAIR';
  }
 }
 const nextBounds=bounds(engine.contours(d));
 assert(nextBounds.x>=10000*ratio-1&&nextBounds.right<=200000*ratio+1,'APPROVED_ADDRESS_WIDTH_EXCEEDED');
 const clearance=contourDistance(engine.contours(d),lower);
 assert(clearance>=REFERENCE.bottomUm*ratio-1,'APPROVED_BOTTOM_CLEARANCE_FAILED');
 const nextPath=d===p.svgPathData?p:{...p,svgPathData:d,boundsUm:{x:nextBounds.x,y:nextBounds.y,width:nextBounds.right-nextBounds.x,height:nextBounds.bottom-nextBounds.y},text:{...p.text,nominalFontSizeUm:old*scale,advanceWidthUm:p.text.advanceWidthUm*scale+spacingAddedUm}};
 const {geometryHash,...payload}=geometry;
 const next={...payload,paths:geometry.paths.map(q=>q===p?nextPath:q),textLayoutAuthority:{id:TEXT_LAYOUT_AUTHORITY,decision,sourceGeometryHash:geometryHash,scale,spacingAddedUm,bottomClearanceUm:clearance,minimumBottomClearanceUm:REFERENCE.bottomUm*ratio,addressWidthUm:190000*ratio}};
 next.textValidation=validateTextGeometry(next,engine);
 return {...next,geometryHash:await hash(next)};
}

export function canonicalFrontSvg(geometry,engine) {
 assert(geometry.textLayoutAuthority?.id===TEXT_LAYOUT_AUTHORITY,'APPROVED_TEXT_LAYOUT_REQUIRED');
 validateTextGeometry(geometry,engine);
 const {width,height}=geometry.artboardUm;
 const paths=geometry.paths.filter(p=>p.productionSheet==='SIGN');
 assert(paths.every(p=>p.operation==='CUT'&&/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(p.svgPathData)),'INVALID_CANONICAL_CUT_PATH');
 // Physical millimetres, flattened transforms; curves and contour order retained.
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width/1000}mm" height="${height/1000}mm" viewBox="0 0 ${width/1000} ${height/1000}">\n${paths.map(p=>`<path fill="none" stroke="black" stroke-width="0.01" d="${engine.svgpath(p.svgPathData).scale(.001).round(6).toString()}"/>`).join('\n')}\n</svg>\n`;
}
