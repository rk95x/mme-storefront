// Static approved photographs only. Keep nearby/recent DOM images within a
// bounded source budget; release every catalogue source before selected 3D.
export function mountStaticCatalogueImages(root,{
 Observer=globalThis.IntersectionObserver,Resize=globalThis.ResizeObserver,
 events=globalThis,document=globalThis.document,
 requestFrame=globalThis.requestAnimationFrame,cancelFrame=globalThis.cancelAnimationFrame,
 viewport=()=>({width:globalThis.innerWidth,height:globalThis.innerHeight}),
 pixelRatio=()=>globalThis.devicePixelRatio||1,margin=800,maxLive=12,maxDecodedBytes=32*1024*1024
}={}){
 const rows=[...root.querySelectorAll('.sign-card img[data-gallery-src]')].map(image=>({image,card:image.closest('.sign-card'),seen:0}));
 let paused=false,disposed=false,frame=null,tick=0,logicalBytes=0,sourceSetParses=0;
 const release=image=>{if(image.hasAttribute('src'))image.removeAttribute('src');if(image.hasAttribute('srcset'))image.removeAttribute('srcset');};
 function weight(row,box){
  const image=row.image,source=image.dataset.gallerySrcset||'';
  if(row.sourceSet!==source){row.sourceSet=source;row.candidates=source.split(',').map(x=>{const m=x.trim().match(/^(\S+)\s+(\d+)w$/);return m?{url:m[1],width:Number(m[2])}:null;}).filter(Boolean).sort((a,b)=>a.width-b.width);sourceSetParses++;}
  const candidates=row.candidates;
  const chosen=candidates.find(x=>x.width>=box.width*pixelRatio())||candidates.at(-1);
  const loaded=candidates.find(x=>image.currentSrc?.endsWith(x.url));
  const width=Math.max(chosen?.width||384,loaded?.width||0,image.naturalWidth||0);
  const ratio=image.naturalWidth&&image.naturalHeight?image.naturalHeight/image.naturalWidth:1.25;
  return Math.ceil(width*width*ratio*4);
 }
 function refresh(){
  if(disposed)return;tick++;
  if(paused||document?.hidden){for(const {image}of rows)release(image);logicalBytes=0;return;}
  const {width,height}=viewport();
  const ranked=rows.filter(({image,card})=>image.isConnected&&!card.hidden).map(row=>{
   const box=row.card.getBoundingClientRect(),visible=box.bottom>0&&box.top<height&&box.right>0&&box.left<width;
   if(visible)row.seen=tick;
   return{row,box,visible,near:box.bottom>=-margin&&box.top<=height+margin&&box.right>0&&box.left<width,bytes:weight(row,box)};
  }).filter(x=>x.box.width>0&&x.box.height>0&&(x.near||x.row.image.hasAttribute('src')))
   .sort((a,b)=>Number(b.visible)-Number(a.visible)||Number(b.near)-Number(a.near)||(a.near?Math.abs((a.box.top+a.box.bottom)/2-height/2)-Math.abs((b.box.top+b.box.bottom)/2-height/2):b.row.seen-a.row.seen));
  const visiblePending=ranked.some(x=>x.visible&&!x.row.failed&&!(x.row.image.complete&&x.row.image.naturalWidth>0));
  const admitted=new Set();logicalBytes=0;
  for(const x of ranked){if(!x.visible&&visiblePending&&!x.row.image.hasAttribute('src'))continue;if(admitted.size>=maxLive)break;if(!x.visible&&logicalBytes+x.bytes>maxDecodedBytes)continue;admitted.add(x.row.image);logicalBytes+=x.bytes;}
  for(const {image}of rows){
   if(!admitted.has(image)){release(image);continue;}
   const priority=ranked.find(x=>x.row.image===image)?.visible?'high':'low';if(image.getAttribute('fetchpriority')!==priority)image.setAttribute('fetchpriority',priority);
   // Do not rewrite unchanged sources/sizes on every scroll or resize.
   for(const [attribute,value]of [['sizes',image.dataset.gallerySizes],['srcset',image.dataset.gallerySrcset],['src',image.dataset.gallerySrc]])if(value&&image.getAttribute(attribute)!==value)image.setAttribute(attribute,value);
  }
 }
 function schedule(){if(disposed||paused||frame!==null)return;frame=requestFrame(()=>{frame=null;refresh();});}
 const onImage=e=>{const row=rows.find(r=>r.image===e.target);if(row){row.failed=e.type==='error';schedule();}};
 root.addEventListener('load',onImage,true);root.addEventListener('error',onImage,true);
 const observer=Observer?new Observer(schedule,{rootMargin:margin+'px 0px',threshold:0}):null;
 const resized=Resize?new Resize(schedule):null;
 for(const {card}of rows){observer?.observe(card);resized?.observe(card);}
 events.addEventListener('scroll',schedule,{passive:true});events.addEventListener('resize',schedule,{passive:true});
 events.addEventListener('pageshow',refresh);events.addEventListener('focus',refresh);document?.addEventListener('visibilitychange',refresh);
 refresh();
 return {refresh,pause(){paused=true;if(frame!==null){cancelFrame(frame);frame=null;}refresh();},resume(){paused=false;refresh();},
  snapshot:()=>({sourceSetParses,cards:rows.length,activeSources:rows.filter(r=>r.image.hasAttribute('src')).length,paused,disposed,maxLive,maxDecodedBytes,logicalBytes,bytesMeaning:'Source-resolution estimate, not browser resident memory; visible photographs have priority.'}),
  dispose(){if(disposed)return;disposed=true;if(frame!==null){cancelFrame(frame);frame=null;}observer?.disconnect();resized?.disconnect();root.removeEventListener('load',onImage,true);root.removeEventListener('error',onImage,true);events.removeEventListener('scroll',schedule);events.removeEventListener('resize',schedule);events.removeEventListener('pageshow',refresh);events.removeEventListener('focus',refresh);document?.removeEventListener('visibilitychange',refresh);for(const {image}of rows)release(image);rows.length=0;}
 };
}
