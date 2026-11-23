// A cinematic process illustration. Geometry comes from retained canonical paths.
// This canvas never becomes a product photo, a readiness signal or a manufacturing file.
import {geometryCall} from './browser-stills/renderer/geometry-client.mjs';
import {prefetchComponent} from './browser-stills/renderer/cache-store.mjs';
import {warmLaserComponents,canonicalContours,cachedWorkshop,prepareMissingContours,releaseLaserPathMemory} from './laser-path-cache.js';
const prepared=new Map(),key=c=>JSON.stringify(Object.keys(c).sort().map(k=>[k,c[k]])),published=fetch(new URL('./browser-stills/laser-catalogue.json',import.meta.url)).then(r=>r.ok?r.json():[]).catch(()=>[]);export function warmWorkshop(){}
export async function preloadWorkshop(config){const master=(await published).find(x=>key(x.configuration)===key(config));if(master)await prefetchComponent(new URL(master.url,location.href).href)}
let preparationEpoch=0;
export function releaseWorkshopPreparation(){preparationEpoch++;prepared.clear();releaseLaserPathMemory();}
export function prepareWorkshop(config){
 const identity=key(config);if(prepared.has(identity))return prepared.get(identity);
 const epoch=preparationEpoch,check=()=>{if(epoch!==preparationEpoch)throw new DOMException('Cinematic preparation released','AbortError')};
 const promise=(async()=>{
  const masters=await published;check();const master=masters.find(x=>key(x.configuration)===identity);
  if(master){const g=await geometryCall('publishedLaser',config,{url:master.url,sha256:master.sha256,geometryHash:master.geometryHash,priority:-4});check();return preparePaths(g,check);}
  const g=await cachedWorkshop(config,async()=>{
   const g=await geometryCall('workshop',config,{priority:0});check();
   await warmLaserComponents(config).catch(()=>{});check();
   g.newLaserSamples=await prepareMissingContours(g);check();
   try{const result=await preparePaths(g,check);delete result.newLaserSamples;return result}finally{delete g.newLaserSamples;}
  },check);check();return preparePaths(g,check);
 })();
 prepared.set(identity,promise);
 promise.catch(()=>{if(prepared.get(identity)===promise)prepared.delete(identity)});
 while(prepared.size>80)prepared.delete(prepared.keys().next().value);
 return promise;
}
const preparePaths=async(g,check=()=>{})=>{check();if(g.preparedVersion==='canonical-laser-paths-v1')return {...g,segments:g.segments.map(s=>({...s,shape:s.shape??new Path2D(s.contours.map(c=>c.d).join(' '))}))};
  const segments=[];let yieldedAt=performance.now();
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.style.cssText='position:absolute;width:0;height:0;visibility:hidden';document.body.append(svg);try{
  const ranges={motif:[0,.40],number:[.40,.56],address:[.56,.85],fixings:[.85,.90],body:[.90,1]};
  for(const [role,range] of Object.entries(ranges)){
   const paths=g.paths.filter(p=>role==='motif'?['motif','divider','border'].includes(p.sourceLayerId):role==='number'?p.text?.role==='NUMBER'||p.sourceLayerId==='number':role==='address'?['ADDRESS','HOUSE_NAME'].includes(p.text?.role)||p.sourceLayerId==='address':role==='fixings'?p.role==='FIXING_HOLE':p.role==='SIGN_BODY');
   let units=[];
   for(const original of paths){check();
    units.push(...await canonicalContours(original,g,svg));
   }

   if(['number','address'].includes(role)){
    // Group counters and stencil pieces by glyph, and form the wording left to right.
    units.sort((a,b)=>a.line-b.line||a.x-b.x);const glyphs=[];
    for(const u of units){const last=glyphs.at(-1);if(last&&last.line===u.line&&u.x<last.right-100){last.contours.push(u);last.right=Math.max(last.right,u.right);last.length+=u.length}else glyphs.push({contours:[u],line:u.line,right:u.right,length:u.length})}
    units=glyphs;
   }else units=units.map(u=>({contours:[u],length:u.length}));
   const total=units.reduce((n,u)=>n+Math.sqrt(u.length),0);let cursor=range[0];
   for(const unit of units){const duration=(range[1]-range[0])*Math.sqrt(unit.length)/total;segments.push({...unit,role,shape:new Path2D(unit.contours.map(c=>c.d).join(' ')),start:cursor,end:cursor+duration});cursor+=duration;}
  }
  // Missing wording roles donate their time to the remaining genuine paths; never draw invented text.
  const roles=[...new Set(segments.map(s=>s.role))],weights=Object.fromEntries(roles.map(role=>[role,ranges[role][1]-ranges[role][0]])),totalWeight=Object.values(weights).reduce((a,b)=>a+b,0);let offset=0;
  if(totalWeight<.999){for(const role of roles){const start=ranges[role][0],weight=weights[role];for(const segment of segments.filter(s=>s.role===role)){segment.start=offset+(segment.start-start)/totalWeight;segment.end=offset+(segment.end-start)/totalWeight;}offset+=weight/totalWeight;}}
  check();return {...g,segments};}finally{svg.remove();}
};
export class LaserWorkshop{
 constructor(canvas,callbacks){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.cb=callbacks;this.alive=false;this.points=[];this.shapes=[];this.lastPhase=-1;this.canvas.dataset.projection='affine-front-on-no-shear'}
 async start(geometry){
  this.alive=true;this.started=null;this.width=210000;this.height=150000;this.segments=[];
  // Paint the workshop immediately; preparation normally completes on the welcome page.
  this.frame=this.draw.bind(this);this.raf=requestAnimationFrame(this.frame);
  const cancelled=new Promise(resolve=>{this.cancelStart=()=>resolve(null)});
  const g=await Promise.race([geometry,cancelled]);this.cancelStart=null;if(!this.alive||!g)return;
  this.width=g.artboard.width;this.height=g.artboard.height;
  this.body=new Path2D(g.paths.filter(p=>p.role==='SIGN_BODY').map(p=>p.svgPathData).join(' '));
  const backs=g.paths.filter(p=>p.role==='BACK_BOARD');
  this.back=null; // Cut the face sheet alone; never depict an assembled sign in the laser.
  this.segments=g.segments;
  this.canvas.dataset.geometry=JSON.stringify({productId:g.productId,number:g.number,address:g.address,geometryHash:g.geometryHash,canonicalConfig:g.canonicalConfig,geometrySource:g.geometrySource,constructionMode:g.constructionMode,roles:Object.fromEntries(['motif','number','address','fixings','body'].map(role=>[role,this.segments.filter(s=>s.role===role).length]))});
  this.ready=true;this.canvas.dataset.cinematicRecipe=g.productId==='botanical-bee'?'approved-bee-20s':'canonical-paths-20s';

 }
 trace(ctx,p,scale){
  let head=null;ctx.save();ctx.scale(scale,scale);const gold=ctx.createLinearGradient(0,0,this.width,this.height);for(const [offset,colour] of (this.cb.palette?.back||(this.cb.finish==='anthracite-silver'?[[0,'#5c6064'],[.18,'#d6d9dc'],[.34,'#ffffff'],[.51,'#8d949b'],[.67,'#edf0f2'],[.83,'#626a72'],[1,'#d3d7dc']]:[[0,'#79551e'],[.18,'#edcf80'],[.34,'#fff4d6'],[.51,'#ae7c27'],[.67,'#f7de96'],[.83,'#7e5821'],[1,'#dcb762']])))gold.addColorStop(offset,colour);
  for(const unit of this.segments){
   if(p<unit.start)break;
   const progress=Math.min(1,(p-unit.start)/(unit.end-unit.start));
   if(progress>=1){if(unit.role!=='body'){ctx.fillStyle=unit.role==='fixings'?'#0b1715':gold;ctx.fill(unit.shape,'evenodd');}ctx.strokeStyle='#e4cf97';ctx.lineWidth=.45/scale;ctx.stroke(unit.shape);continue}
   const travelled=Math.min(1,progress)*unit.length;let distance=0;
   for(const contour of unit.contours){
    const f=Math.max(0,Math.min(1,(travelled-distance)/contour.length));distance+=contour.length;if(!f)break;
    const count=Math.max(1,Math.floor(f*((contour.packed?contour.points.length/2:contour.points.length)-1)));ctx.beginPath();
    for(let i=0;i<=count;i++){const x=contour.packed?contour.points[i*2]:contour.points[i].x,y=contour.packed?contour.points[i*2+1]:contour.points[i].y;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.strokeStyle='#27382b';ctx.lineWidth=1.6/scale;ctx.lineJoin='round';ctx.stroke();ctx.strokeStyle='#e0cba4';ctx.lineWidth=.55/scale;ctx.stroke();
    if(f<1){head=contour.packed?{x:contour.points[count*2],y:contour.points[count*2+1]}:contour.points[count];break}else head=contour.packed?{x:contour.points.at(-2),y:contour.points.at(-1)}:contour.points.at(-1);
   }
   
  }
  ctx.restore();return head;
 }
 stop(){this.alive=false;cancelAnimationFrame(this.raf)}
 // Keep only the already-painted final raster while the selected viewer finishes.
 // No RAF, callback, paths, samples or temporary geometry survive this boundary.
 retainFinalFrame(){this.stop();this.cancelStart?.();this.cancelStart=null;this.frame=null;this.raf=0;this.body=this.back=null;this.segments=[];this.points=[];this.shapes=[];this.cb=null;}
 dispose(){this.stop();this.cancelStart?.();this.cancelStart=null;this.cb=null;this.raf=0;this.frame=null;this.ready=false;this.body=this.back=null;this.segments=[];this.points=[];this.shapes=[];if(this.canvas){this.canvas.width=0;this.canvas.height=0;}this.ctx=null;this.canvas=null;}
 draw(now){
  if(this.started===null&&this.ready){this.started=now;this.cb.onStart?.();}if(!this.alive)return;const t=this.started===null?0:(now-this.started)/1000;const duration=this.cb.duration??(this.cb.reduced?2:20),p=Math.min(1,t/duration),ctx=this.ctx,rect=this.canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(this.canvas.width!==Math.round(rect.width*dpr)||this.canvas.height!==Math.round(rect.height*dpr)){this.canvas.width=Math.round(rect.width*dpr);this.canvas.height=Math.round(rect.height*dpr)}const w=rect.width,h=rect.height;ctx.setTransform(this.canvas.width/w,0,0,this.canvas.height/h,0,0);ctx.clearRect(0,0,w,h);
  const phases=[['01 — MATERIAL','A blank canvas. A personal beginning.','The material settles. A new address takes shape.'],['02 — CHARACTER','The character comes to life.',this.segments.some(s=>s.role==='motif')?'Following the Bee’s contours with care.':'Following your approved lettering with care.'],['03 — YOUR DETAILS','Precision in every contour.','Following the actual contours of your number and address.'],['04 — FINISHING','Ready to find your kind of welcome.','Your catalogue is ready to explore.']];const phase=p<.15?0:p<.40?1:p<.85?2:3;if(phase!==this.lastPhase){this.lastPhase=phase;this.cb.onPhase(...phases[phase])}this.cb.onProgress(p);
  // Deliberately stylised CNC bed, gantry and acrylic; no claim of a live camera feed.
  const v=ctx.createRadialGradient(w*.52,h*.5,5,w*.52,h*.5,w*.55);v.addColorStop(0,'#31463b');v.addColorStop(.65,'#182e28');v.addColorStop(1,'#0d211f');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
  const scale=Math.min(w*.66/this.width,h*.70/this.height),bw=this.width*scale,bh=this.height*scale,cx=w/2,cy=h*.54;
  ctx.save();ctx.translate(cx,cy);ctx.translate(-bw/2,-bh/2);
  ctx.fillStyle='#0b1715';ctx.shadowColor='#0009';ctx.shadowBlur=35;ctx.fillRect(-bw*.16,-bh*.22,bw*1.32,bh*1.4);ctx.shadowBlur=0;
  for(let x=-bw*.15;x<bw*1.15;x+=12){ctx.fillStyle='#ffffff04';ctx.fillRect(x,-bh*.2,2,bh*1.36)}
  ctx.strokeStyle='#71827633';ctx.lineWidth=1;ctx.strokeRect(-bw*.16,-bh*.22,bw*1.32,bh*1.4);
  const arrival=this.ready?Math.min(1,.7+p/.02):0;ctx.globalAlpha=arrival;ctx.save();ctx.translate(0,(1-arrival)*-45);
  const material=ctx.createLinearGradient(0,0,bw,bh);if(this.cb.palette){for(const [offset,colour] of this.cb.palette.face)material.addColorStop(offset,colour);}else{material.addColorStop(0,this.cb.finish==='anthracite-silver'?'#52595c':'#a9b491');material.addColorStop(.45,this.cb.finish==='anthracite-silver'?'#292f32':'#7a8966');material.addColorStop(1,this.cb.finish==='anthracite-silver'?'#3d4448':'#8e9b76');}ctx.fillStyle=material;ctx.shadowColor='#0005';ctx.shadowBlur=14;ctx.save();ctx.scale(scale,scale);if(this.body){ctx.fill(this.body);ctx.shadowBlur=0;ctx.strokeStyle='#c6caa688';ctx.lineWidth=1/scale;ctx.stroke(this.body);}ctx.restore();ctx.shadowBlur=0;
  const head=this.trace(ctx,p,scale);if(head&&this.ready){if(this.canvas.dataset.laserActive!=='true'){this.canvas.dataset.laserActive='true';this.cb.onFirstCut?.();}if(this.cb.traceFrames===true||p>=1){this.canvas.dataset.laserElapsedSeconds=t.toFixed(3);this.canvas.dataset.laserHead=JSON.stringify({x:head.x,y:head.y});}}
  if(head&&p<1){const x=head.x*scale,y=head.y*scale;ctx.fillStyle='#13221dda';ctx.fillRect(-bw*.12,y-26,bw*1.24,12);ctx.fillStyle='#526158';ctx.fillRect(-bw*.12,y-28,bw*1.24,2);ctx.fillStyle='#303e34';ctx.fillRect(x-12,y-30,24,20);ctx.fillStyle='#adab94';ctx.fillRect(x-5,y-10,10,5);
   const glow=ctx.createRadialGradient(x,y,0,x,y,30);glow.addColorStop(0,'#fffce9');glow.addColorStop(.08,'#fff1c9');glow.addColorStop(.3,'#e8ad6b99');glow.addColorStop(1,'#c97a3000');ctx.fillStyle=glow;ctx.fillRect(x-30,y-30,60,60);ctx.strokeStyle='#fffbe3';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x,y);ctx.stroke();
   for(let j=0;j<15;j++){const seed=j*17+Math.floor(t*19),a=seed*2.399,r=4+((seed*23)%24),age=(t*4+j*.13)%1;ctx.strokeStyle=`rgba(248,194,113,${(1-age)*.7})`;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*age,y+Math.sin(a)*r*age);ctx.lineTo(x+Math.cos(a)*(r*age+3),y+Math.sin(a)*(r*age+3));ctx.stroke()}
  }
  if(p>.8){const x=(p-.8)/.2*bw*1.5-bw*.3;const shine=ctx.createLinearGradient(x-80,0,x+80,0);shine.addColorStop(0,'#ffffe000');shine.addColorStop(.5,'#ffffdf44');shine.addColorStop(1,'#ffffe000');ctx.fillStyle=shine;ctx.save();ctx.scale(scale,scale);if(this.body)ctx.clip(this.body);ctx.fillRect(0,0,this.width,this.height);ctx.restore()}
  ctx.restore();ctx.restore();ctx.globalAlpha=1;
  // Fine instrument marks keep the composition framed without a fake percentage.
  ctx.strokeStyle='#80988844';ctx.lineWidth=1;for(const sx of [w*.08,w*.92]){ctx.beginPath();ctx.moveTo(sx,h*.2);ctx.lineTo(sx,h*.76);ctx.stroke();for(let j=0;j<8;j++){let y=h*.22+j*h*.07;ctx.beginPath();ctx.moveTo(sx-3,y);ctx.lineTo(sx+3,y);ctx.stroke()}}
  if(!this.reportedBedFrame){this.reportedBedFrame=true;this.cb.onBedFrame?.();}
  if(this.ready&&!this.reportedFirstFrame){this.reportedFirstFrame=true;this.cb.onFrame?.();}
  if(p>=1){this.stop();this.cb.onFinish();return}this.raf=requestAnimationFrame(this.frame)
 }
}
