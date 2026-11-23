import {catalogueMemory,omittedCatalogueImage} from './catalogue-memory-diagnostic.mjs';
// Public, already-approved examples only. Personalised originals never use this path.
export const starterSource=(photo,large=false)=>{if(!catalogueMemory.allowPhoto(photo))return omittedCatalogueImage;const css=(large?document.querySelector('.hero-art'):document.querySelector('.sign-card .sign-photo'))?.getBoundingClientRect().width||(large?Math.min(640,innerWidth-48):innerWidth<700?innerWidth-48:(Math.min(1320,innerWidth)-144)/3),target=css*Math.min(2,devicePixelRatio||1),tiers=[384,768,1024].filter(w=>photo?.delivery?.[w]),tier=tiers.find(w=>w>=target)||tiers.at(-1);return photo?.delivery?.[tier]};
export class StarterPhotos{
 constructor(){this.cache=new Map();catalogueMemory.watch('starterPhotos',this.cache);this.tail=Promise.resolve();this.epoch=0;this.failures=new Map();}
 reset(){this.epoch++;this.tail=Promise.resolve();}
 ready(photo,large=false){if(!catalogueMemory.allowPhoto(photo))return Promise.reject(Error('Isolated catalogue photograph excluded'));const url=starterSource(photo,large);if(!url)return Promise.reject(Error('Starting photograph unavailable'));if(!this.cache.has(url)){const previous=this.failures.get(url);if(previous&&Date.now()-previous<15000)return Promise.reject(Error('Photograph retry pending'));const load=async source=>{const image=new Image();image.decoding='async';image.src=source;await image.decode();if(!image.naturalWidth)throw Error('Empty photograph');catalogueMemory.observe(this.cache,url,image);return image;};const fallback=photo?.delivery?.[large?'384':'768'];this.cache.set(url,load(url).catch(e=>fallback&&fallback!==url?load(fallback):Promise.reject(e)).catch(e=>{this.cache.delete(url);this.failures.set(url,Date.now());throw e;}));}return this.cache.get(url);}
 prefetch(photos,onReady=()=>{}){const epoch=this.epoch;this.tail=this.tail.catch(()=>{}).then(async()=>{if(epoch!==this.epoch)return;let cursor=0;const worker=async()=>{while(cursor<photos.length&&epoch===this.epoch){const photo=photos[cursor++];try{const image=await this.ready(photo);if(epoch===this.epoch)onReady(photo,image);}catch{}}};await Promise.all(Array.from({length:Math.min(4,photos.length)},worker));});return this.tail;}
 async show(element,photo,large=false,current=()=>true){if(!element||element.dataset.starterLoaded||element.dataset.starterLoading)return;const epoch=this.epoch;element.dataset.starterLoading='true';try{const image=await this.ready(photo,large);if(epoch!==this.epoch||!element.isConnected||!current())return;element.decoding='async';element.src=image.src;element.dataset.starterLoaded='true';element.dataset.photoReady='true';}catch{if(current())element.dataset.starterError='true';}finally{delete element.dataset.starterLoading;}}

}
export function observePublicImages(root){
 const rows=new Map();let closed=false;
 const observer=new PerformanceObserver(list=>{
  if(closed)return;let changed=false;
  for(const e of list.getEntries()){
   const u=new URL(e.name);if(!/^\/weekend\/(assets\/[a-f0-9]{64}\.png|starter\/[a-f0-9]{64}\.webp)$/.test(u.pathname))continue;
   const row={path:u.pathname,start:e.startTime,duration:e.duration,transferBytes:e.transferSize,encodedBytes:e.encodedBodySize,decodedBytes:e.decodedBodySize};
   const prior=rows.get(e.name);if(prior&&Object.keys(row).every(k=>prior[k]===row[k]))continue;
   rows.set(e.name,row);changed=true;
  }
  if(changed)root.dataset.publicImageMetrics=JSON.stringify({at:performance.now(),images:[...rows.values()]});
 });observer.observe({type:'resource',buffered:true});
 const onLoad=e=>{if(!closed&&e.target instanceof HTMLImageElement&&e.target.classList.contains('homepage-photo'))root.dataset.homepageImageVisible=String(performance.now());};
 root.addEventListener('load',onLoad,true);
 return()=>{if(closed)return;closed=true;observer.disconnect();root.removeEventListener('load',onLoad,true);rows.clear();};
}
