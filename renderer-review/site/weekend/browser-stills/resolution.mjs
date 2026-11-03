// Bounded tiers based on the displayed image, not screen dimensions.
export const tiers=[384,768,1024,1536];
export function chooseTier({width,height,dpr=1,inspection=false}){
 const ratio=1024/826,displayWidth=Math.max(1,Math.min(width||384,height>0?height*ratio:Infinity));
 const effectiveDpr=Math.max(1,Math.min(Number.isFinite(dpr)?dpr:1,2));
 const maximum=inspection?1536:1024,required=Math.ceil(displayWidth*effectiveDpr);
 const widthPx=tiers.find(t=>t>=required&&t<=maximum)||maximum;
 return {width:widthPx,height:Math.round(widthPx/ratio),tier:widthPx,displayWidth,dpr,effectiveDpr,required,inspection,capped:required>maximum};
}
const cleanups=new WeakMap();
export function responsiveImage(img,row,{card=false}={}){
 cleanups.get(img)?.();
 const variants=row.variants||[{width:384,url:row.thumbnail},{width:1024,url:row.image}];
 img.style.aspectRatio='1024 / 826';
 const update=()=>{const width=img.getBoundingClientRect().width;if(!width)return;const selected=chooseTier({width,dpr:devicePixelRatio});const ceiling=card?Math.min(selected.width,768):selected.width;const allowed=variants.filter(v=>v.width<=ceiling);if(!allowed.length)return;const srcset=allowed.map(v=>`${v.url} ${v.width}w`).join(', ');img.sizes=Math.ceil(width)+'px';if(img.srcset!==srcset)img.srcset=srcset;img.dataset.resolutionTier=String(ceiling);};
 img.src=variants[0].url;const observer=new ResizeObserver(update);observer.observe(img);update();const dispose=()=>{observer.disconnect();cleanups.delete(img)};cleanups.set(img,dispose);return dispose;
}
