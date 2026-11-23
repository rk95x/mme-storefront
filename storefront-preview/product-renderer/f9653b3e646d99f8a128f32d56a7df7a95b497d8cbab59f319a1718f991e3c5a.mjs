import {SOURCE_NON_TEXT_ISSUES} from './source-nontext-issues.mjs';
import {contourDistance,validateTextGeometry} from './approved-layout.mjs';
export const HOUSE_LAYOUT_AUTHORITY='owner-house-name-motif-review-20261103-v2';
export const MR_FIXING_AUTHORITY='owner-mr-fixing-datum-20261103-v1';
export const MR_FIXINGS=Object.freeze({'210':Object.freeze([[17000,75000],[193000,75000]]),'298':Object.freeze([[22285.645,106428.467],[273714.355,106428.467]])});
export const HOUSE_PRODUCT_EXCLUSIONS=Object.freeze(['garden-bloom','coastal-hut']);
export const houseNameEligible=id=>!HOUSE_PRODUCT_EXCLUSIONS.includes(String(id).replace(/\.v\d+$/,''));
export const MOTIF_SIDE_CLEARANCE_UM=5000;
const assert=(c,m)=>{if(!c)throw Error(m)};
export const contourBounds=r=>{let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;for(const ring of r)for(const p of ring){x=Math.min(x,p.X);y=Math.min(y,p.Y);right=Math.max(right,p.X);bottom=Math.max(bottom,p.Y)}return {x,y,right,bottom,width:right-x,height:bottom-y}};
const bbox=r=>{const b=contourBounds(r);return {x:b.x,y:b.y,width:b.width,height:b.height}};
const textRole=p=>['NUMBER','ADDRESS','HOUSE_NAME','STREET_ADDRESS'].includes(p.text?.role);
export function classifyHousePaths(g) {
 const border=g.productVersionId.startsWith('top-bottom-flower-border.');
 const motif=g.paths.filter(p=>p.productionSheet==='SIGN'&&!textRole(p)&&(p.motifRole==='MOTIF'||p.sourceLayerId==='motif'||(!border&&/fixed_motif/.test(p.pathId))));
 const divider=g.paths.filter(p=>p.productionSheet==='SIGN'&&!textRole(p)&&(p.motifRole==='DIVIDER'||p.sourceLayerId==='divider'));
 return {border,motif:border?[]:motif,divider:border?[]:divider,borderPaths:border?divider:[]};
}
// Only preview-derived 298 geometry is corrected. Original cutting masters and stock are never rewritten.
export async function applyApprovedMrFixings(g,{familyCode,engine,hash}) {
 if(familyCode!=='MR'||g.sizeId!=='298')return g;
 if(g.fixingAuthority?.id===MR_FIXING_AUTHORITY)return g;
 const holes=g.paths.filter(p=>p.role==='FIXING_HOLE').sort((a,b)=>a.boundsUm.x-b.boundsUm.x);
 if(g.mountingMethodId==='ADHESIVE'){assert(!holes.length,'ADHESIVE_FIXINGS_UNEXPECTED');return g}
 assert(holes.length===2,'MR_FIXING_PAIR_REQUIRED');
 const mapped=new Map();holes.forEach((p,i)=>{assert(p.boundsUm.width===8000&&p.boundsUm.height===8000,'MR_FIXING_DIAMETER_CHANGED');const [x,y]=MR_FIXINGS['298'][i],dx=x-p.boundsUm.x-4000,dy=y-p.boundsUm.y-4000;mapped.set(p,{...p,svgPathData:`M${x-4000} ${y}A4000 4000 0 1 0 ${x+4000} ${y}A4000 4000 0 1 0 ${x-4000} ${y}Z`,boundsUm:{...p.boundsUm,x:x-4000,y:y-4000}})});
 const {geometryHash,...payload}=g;
 const next={...payload,paths:g.paths.map(p=>mapped.get(p)||p),fixingCentresUm:MR_FIXINGS['298'].map(([x,y])=>({x,y})),fixingAuthority:{id:MR_FIXING_AUTHORITY,coordinateFrame:'approved front native viewBox origin, micrometres',frontSha256:'6E6822EC087B1F9200C85E880282DEBB399E57A7435EF297AD5CE97B308DBA79',rearSha256:'4FCA49AFEB8B12C3ED0241C98D40D1B5082464AC53F379E4366BA0CA466CB5FC',sourceGeometryHash:geometryHash,approvedPairMidpointXUm:148000,plateMidpointXUm:149000}};
 return {...next,geometryHash:await hash(next)};
}
const lineCache=new Map();
function lineOutlines(value,font,size,engine) {
 const key=font.names.fontFamily.en+font.names.fontSubfamily.en+"|"+value+"|"+size;if(lineCache.has(key))return lineCache.get(key);
 const pieces=[];let advance=0,previous=[];
 font.forEachGlyph(value,0,0,size,{kerning:true},(glyph,x,y,s)=>{
  const path=glyph.getPath(x,y,s).toPathData(6);if(!path)return;
  let d=engine.transform(path,1,advance,0),r=engine.contours(d);
  if(!r.length)return;
  if(previous.length&&(engine.collide(previous,r)||contourDistance(previous,r)<520)) {
   let lo=0,hi=1000;const good=extra=>{const q=engine.contours(engine.transform(path,1,advance+extra,0));return !engine.collide(previous,q)&&contourDistance(previous,q)>=522};
   while(!good(hi)&&hi<50000)hi*=2;assert(good(hi),'HOUSE_TEXT_SPACING_CANNOT_FIT');
   for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(good(mid))hi=mid;else lo=mid}
   advance+=hi;d=engine.transform(path,1,advance,0);r=engine.contours(d);
  }
  pieces.push(d);previous.push(...r);
 });
 assert(pieces.length,'HOUSE_NAME_EMPTY');const result={d:pieces.join(' '),bounds:contourBounds(previous),spacingAddedUm:advance};if(lineCache.size>2048)lineCache.clear();lineCache.set(key,result);return result;
}
function safeAgainst(r,outer,obstacles,engine,edge=1502) {
 if(engine.op(r,outer,'difference').length||contourDistance(r,outer)<edge)return false;
 return obstacles.every(({rings,clearance})=>!engine.collide(r,rings)&&contourDistance(r,rings)>=clearance);
}
function transformPaths(paths,scale,x,y,engine) {return paths.map(p=>{const d=engine.transform(p.svgPathData,scale,x,y);return {...p,svgPathData:d,boundsUm:bbox(engine.contours(d))}})}
const ranges=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
// Deterministic contour fit. Search coarse polygons; independently validate final curves at higher precision.
export async function applyHouseNameLayout(g,{familyCode,address,font,fontSha256,hash,engine,casePolicy='PRESERVE'}) {
 assert(houseNameEligible(g.productVersionId),'HOUSE_NAME_PRODUCT_EXCLUDED');
 if(g.houseNameLayoutAuthority?.id===HOUSE_LAYOUT_AUTHORITY)return g;
 assert(address?.trim(),'HOUSE_NAME_REQUIRED');const value=casePolicy==='UPPERCASE'?address.trim().toUpperCase():address.trim();
 const {border,motif,divider,borderPaths}=classifyHousePaths(g);
 assert(border||motif.length,'APPROVED_MOTIF_ARTWORK_REQUIRED');
 const w=g.artboardUm.width,h=g.artboardUm.height,ratio=w/210000;
 const front=g.paths.filter(p=>p.productionSheet==='SIGN');
 const outer=front.filter(p=>p.role==='SIGN_BODY').flatMap(p=>engine.contours(p.svgPathData)),ob=contourBounds(outer);
 const fixed=front.filter(p=>!textRole(p)&&!motif.includes(p)&&!divider.includes(p)&&p.role!=='SIGN_BODY');
 const obstacles=fixed.map(p=>({rings:engine.contours(p.svgPathData),clearance:p.role==='FIXING_HOLE'?3002:1502}));
 const sourceMotif=motif.flatMap(p=>engine.contours(p.svgPathData)),mb=sourceMotif.length?contourBounds(sourceMotif):null;
 const sourceDivider=divider.flatMap(p=>engine.contours(p.svgPathData)),db=sourceDivider.length?contourBounds(sourceDivider):null;
 // MR: owner Poppy cap and contour floor. Portraits: retained vertical-family short-name cap reference.
 // These are visual-balance targets, not hard rectangular clipping boxes; every contour is checked.
 const targetSize=familyCode==='MR'?32312.148*ratio:['CAR','VHS','VT'].includes(familyCode)?48044*w/120000:48000*w/200000;
 const floor=familyCode==='MR'?10981*ratio:['CAR','VHS','VT'].includes(familyCode)?34500*h/300000:18000*h/300000;
 const side=familyCode==='MR'?10000*ratio:7000*w/120000;
 const maxWidth=w-2*side;
 const options=[[value]],words=value.split(/\s+/);
 for(let i=1;i<words.length;i++)options.push([words.slice(0,i).join(' '),words.slice(i).join(' ')]);
 const candidates=[];
 for(const lines of options) {
  // Find the largest family-balanced nominal size that fits the actual lines horizontally.
  let lo=1000,hi=targetSize;
  for(let i=0;i<12;i++){const s=(lo+hi)/2;if(lines.every(v=>lineOutlines(v,font,s,engine).bounds.width<=maxWidth))lo=s;else hi=s}
  let size=lo;
  for(let attempt=0;attempt<9;attempt++,size*=.94) {
   const rendered=lines.map(v=>lineOutlines(v,font,size,engine)),lineGap=Math.max(2500,size*.13),totalHeight=rendered.reduce((s,r)=>s+r.bounds.height,0)+(lines.length-1)*lineGap;
   if(lines.length>1&&Math.min(...rendered.map(r=>r.bounds.width))/Math.max(...rendered.map(r=>r.bounds.width))<.4)continue;
   let cursor=border?(ob.y+ob.bottom-totalHeight)/2:ob.bottom-floor-totalHeight;
   const textPaths=rendered.map((r,i)=>{const d=engine.transform(r.d,1,w/2-(r.bounds.x+r.bounds.right)/2,cursor-r.bounds.y);cursor+=r.bounds.height+lineGap;return {pathId:`text:house-name:${i}`,role:'APERTURE',sourceLayerId:'address',productionSheet:'SIGN',operation:'CUT',svgPathData:d,boundsUm:bbox(engine.contours(d)),text:{role:'ADDRESS',value:lines[i],lineIndex:i,fontAssetSha256:fontSha256,fontFamilyName:font.names.fontFamily.en,nominalFontSizeUm:size,advanceWidthUm:r.bounds.width,fittingPolicy:'HOUSE_CONTOUR_FIT',spacingAddedUm:r.spacingAddedUm}}});
   const tr=textPaths.flatMap(p=>engine.contours(p.svgPathData)),tb=contourBounds(tr);
   if(!safeAgainst(tr,outer,obstacles,engine))continue;
   try{validateTextGeometry({...g,paths:[...g.paths.filter(p=>!textRole(p)&&!motif.includes(p)&&!divider.includes(p)),...textPaths]},engine)}catch{continue}
   let dp=[],mp=[],scale=1,pose=null;
   if(!border) {
    const visualGap=Math.max(5000,size*.22);
    if(db)dp=transformPaths(divider,1,w/2-(db.x+db.right)/2,tb.y-visualGap-db.bottom,engine);
    const dr=dp.flatMap(p=>engine.contours(p.svgPathData));
    if(dr.length&&!safeAgainst(dr,outer,obstacles,engine))continue;
    const ceiling=ob.y+Math.max(1502,floor/2),limit=(dr.length?contourBounds(dr).y:tb.y)-visualGap;
    const motifObstacles=[...obstacles,{rings:tr,clearance:1502},...(dr.length?[{rings:dr,clearance:1502}]:[])];
    const upper=Math.min((ob.right-ob.x-2*(MOTIF_SIDE_CLEARANCE_UM+2))/mb.width,(limit-ceiling)/mb.height);
    if(upper<.99999)continue; // Never shrink approved motif bridges to make a name fit.
    const poseAt=s=>{
     const x=w/2-s*(mb.x+mb.right)/2,min=ceiling-s*mb.y,max=limit-s*mb.bottom;
     if(max<min)return null;
     for(const y of [((min+max)/2),...ranges(min,max,13)]){
      const rings=sourceMotif.map(r=>r.map(p=>({X:Math.round(s*p.X+x),Y:Math.round(s*p.Y+y)})));
      const bounds=contourBounds(rings);
      if(bounds.x-ob.x>=MOTIF_SIDE_CLEARANCE_UM&&ob.right-bounds.right>=MOTIF_SIDE_CLEARANCE_UM&&safeAgainst(rings,outer,motifObstacles,engine))return {s,x,y};
     }return null;
    };
    // Search from the physical envelope down, then refine the best feasible scale.
    let above=upper,found=null;
    for(let s=upper;s>=1-1e-9;s=Math.max(1,s-.025)){found=poseAt(s);if(found)break;if(s===1)break;above=s;}
    if(!found)continue;
    let low=found.s,high=Math.min(upper,above);for(let i=0;i<12;i++){const s=(low+high)/2,p=poseAt(s);if(p){low=s;found=p}else high=s}
    pose=found;scale=pose.s;mp=transformPaths(motif,scale,pose.x,pose.y,engine);
   }
   const removed=new Set([...motif,...divider]);
   const paths=[...g.paths.filter(p=>!textRole(p)&&!removed.has(p)),...mp,...dp,...textPaths];
   const {geometryHash,textLayoutAuthority,textValidation,compositionFit,...payload}=g;
   const next={...payload,paths,houseNameLayoutAuthority:{id:HOUSE_LAYOUT_AUTHORITY,status:'OWNER_REVIEW_REQUIRED',sourceGeometryHash:geometryHash,value,familyCode,borderException:border,sourceMotifPathIds:motif.map(p=>p.pathId),sourceDividerPathIds:divider.map(p=>p.pathId),motifTransform:pose,dividerTranslation:db&&dp.length?{x:dp[0].boundsUm.x-divider[0].boundsUm.x,y:dp[0].boundsUm.y-divider[0].boundsUm.y}:null,motifScale:scale,motifSideClearanceMinimumUm:MOTIF_SIDE_CLEARANCE_UM,nominalTextSizeUm:size,lines,minimumBottomContourReferenceUm:floor,sideOffsetsUm:side,textMinimumUm:500,nonTextMinimumUm:1500,fixingsUnchanged:true,sourceFontSha256:fontSha256}};
   try{next.houseTextValidation=validateTextGeometry(next,engine)}catch(e){continue}
   // Score readable size first; a one-line name wins near-ties. No common forced font size.
   candidates.push({next,score:size*(lines.length===1?1.03:1)});break;
  }
 }
 assert(candidates.length,'HOUSE_NAME_NO_SAFE_LAYOUT');candidates.sort((a,b)=>b.score-a.score);const next=candidates[0].next;
 next.houseNonTextValidation=validateHouseNonText(next,engine);
 return {...next,geometryHash:await hash(next)};
}
export function houseFrontSvg(g,engine) {
 assert(g.houseNameLayoutAuthority?.id===HOUSE_LAYOUT_AUTHORITY,'HOUSE_REVIEW_GEOMETRY_REQUIRED');validateTextGeometry(g,engine);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${g.artboardUm.width/1000}mm" height="${g.artboardUm.height/1000}mm" viewBox="0 0 ${g.artboardUm.width/1000} ${g.artboardUm.height/1000}">\n${g.paths.filter(p=>p.productionSheet==='SIGN').map(p=>`<path fill="none" stroke="black" stroke-width="0.01" d="${engine.svgpath(p.svgPathData).scale(.001).round(6).toString()}"/>`).join('\n')}\n</svg>\n`;
}
// Additive validation shared by the preview candidate and Workshop review.
// Never unions, repairs or redraws stored motif cut paths.
export function validateHouseNonText(g,engine) {
 const {motif,borderPaths}=classifyHousePaths(g),sideBounds=contourBounds([...motif,...borderPaths].flatMap(p=>engine.contours(p.svgPathData)));
 const left=sideBounds.x-g.artboardUm.x,right=g.artboardUm.x+g.artboardUm.width-sideBounds.right;
 const ps=g.paths.filter(p=>p.productionSheet==='SIGN'&&!p.text&&p.role!=='SIGN_BODY');
 const items=ps.map(p=>({p,r:engine.contours(p.svgPathData)}));const issues=[];
 if(left<MOTIF_SIDE_CLEARANCE_UM||right<MOTIF_SIDE_CLEARANCE_UM)issues.push({code:'MOTIF_SIDE_CLEARANCE_BELOW_5_MM',leftUm:left,rightUm:right});
 const sourceIssue=SOURCE_NON_TEXT_ISSUES.find(r=>r.productVersionId===g.productVersionId&&r.sizeId===g.sizeId);
 if(sourceIssue)issues.push({code:'SOURCE_NON_TEXT_CUT_VALIDATION_HOLD',sourceIssues:sourceIssue.issues});
 for(let i=0;i<items.length;i++){
  const {p,r}=items[i];
  for(let a=0;a<r.length;a++)for(let b=0;b<a;b++)if(engine.collide([r[a]],[r[b]]))issues.push({code:'OVERLAPPING_OR_NESTED_NON_TEXT_CONTOURS',paths:[p.pathId],contours:[a,b]});
  for(let j=0;j<i;j++)if(engine.collide(r,items[j].r))issues.push({code:'NON_TEXT_CUT_COLLISION',paths:[items[j].p.pathId,p.pathId]});
 }
 const outer=g.paths.filter(p=>p.productionSheet==='SIGN'&&p.role==='SIGN_BODY').flatMap(p=>engine.contours(p.svgPathData));
 const cuts=g.paths.filter(p=>p.productionSheet==='SIGN'&&p.role!=='SIGN_BODY').flatMap(p=>engine.contours(p.svgPathData));
 const components=engine.count(engine.op(outer,cuts,'difference'));
 if(components!==1)issues.push({code:'LOOSE_FRONT_ISLAND',frontComponents:components});
 return {status:issues.length?'HOLD':'PASS',issues,frontComponents:components,motifSideClearanceUm:{left,right,minimum:MOTIF_SIDE_CLEARANCE_UM},nonTextMinimumUm:1500,textMinimumUm:500,storedPathsRepaired:false};
}
