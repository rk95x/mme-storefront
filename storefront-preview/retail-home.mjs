import {listingCutout,listingFinish} from './contrast-assets.mjs';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
function preview3dBadge(slide){
 return `<button type="button" class="retail-preview-badge" data-featured-sign="${slide.product}" aria-label="Personalise ${escape(slide.caption.split(' · ')[0])} and see it in 3D" title="Add your details, then explore your sign in 3D"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 12 7v13l-12 7-12-7V10l12-7ZM4 10l12 7 12-7M16 17v13M10 6l12 7"/></svg><span>See in<strong>3D</strong></span></button>`;
}
const slides=[
 {id:'cottage',product:'botanical-bee',title:'A little sign.<br>A lot of you.',eyebrow:'YOUR HOME. YOUR KIND OF WELCOME.',copy:'Find your front door’s new favourite. Choose a design, add your details and make it feel like home.',button:'Shop all house signs',image:'/weekend/lifestyle-cottage-wide-v2.png',alt:'A full sage green cottage doorway, planting and a Botanical Bee sign reading 195 Willow Mews on red brick',caption:'Botanical Bee · Sage & Mirror Gold',colour:'peach'},
 {id:'stone',product:'tree-of-life',finish:'anthracite-silver',title:'Make yourself<br>right at home.',eyebrow:'A PERSONAL TOUCH GOES A LONG WAY.',copy:'From your favourite tree to a little botanical detail, discover a sign that says this is your place.',button:'Explore nature & wildlife',category:'nature',image:'/weekend/lifestyle-stone-wide-v2.png',alt:'A full navy front door and limestone entrance with a Tree of Life sign reading 195 Willow Mews in Anthracite and Mirror Silver',caption:'Tree of Life · Anthracite & Mirror Silver',colour:'sage'},
 {id:'modern',product:'number-only',title:'Small detail.<br>Big entrance.',eyebrow:'BEAUTIFULLY SIMPLE. ENTIRELY YOURS.',copy:'A clean design. Your number. A finish you love. Sometimes the little things make the biggest impression.',button:'Find your number sign',category:'numbers',image:'/weekend/lifestyle-modern-wide-v2.png',alt:'A full terracotta doorway and cream rendered entrance with a Sage and Mirror Gold number 57 sign',caption:'Simply Numbered · Sage & Mirror Gold',colour:'lilac'}
];
function productImage(products,id){const p=products.find(p=>p.id===id);return listingCutout(id,listingFinish(id))||p?.example?.delivery?.[384]||p?.example?.delivery?.[768]||'/weekend/hero-tree-cutout-v1.png';}
function circleCategories(products){
 const circles=[
  {label:'All signs',category:'all',image:'/weekend/lifestyle-cottage-v1.png',colour:'peach',photo:true},
  {label:'Number + street',wording:'number-street',image:'/weekend/hero-tree-cutout-v1.png',colour:'yellow'},
  {label:'Number only',wording:'number',image:'/weekend/hero-number-cutout-v1.png',colour:'lilac'},
  {label:'Street only',wording:'street',image:productImage(products,'MONOLITH_HORIZONTAL_HOUSE_NAME_V1'),colour:'blue'},
  {label:'Nature & wildlife',category:'nature',image:'/weekend/hero-bee-cutout-v1.png',colour:'sage'},
  {label:'Modern & minimal',category:'modern',image:productImage(products,'MONOLITH_SQUARE_HOUSE_NAME_V1'),colour:'pink'},
  {label:'Caravan signs',category:'caravan',image:productImage(products,'coastal-hut'),colour:'sand'}
 ];
 return `<nav class="retail-categories" aria-label="Shop by category"><div class="retail-circle-track">${circles.map((circle,index)=>`<button type="button" class="retail-category" data-circle-category="${circle.category||'all'}" data-circle-wording="${circle.wording||'all'}" aria-label="Browse ${escape(circle.label)}"><span class="retail-circle circle-${circle.colour}"><img src="${escape(circle.image)}" class="${circle.photo?'circle-photo':'circle-cutout'}" width="120" height="120" alt="" loading="${index<4?'eager':'lazy'}" decoding="async"></span><span class="retail-circle-label">${circle.label}</span></button>`).join('')}</div></nav>`;
}
export function retailHomeMarkup(products){
 return `${circleCategories(products)}<section class="retail-hero" aria-label="House signs at home" aria-roledescription="carousel"><h1 class="shop-sr-only" id="shop-title">Personalised house signs, made yours</h1><div class="retail-carousel-viewport">${slides.map((slide,index)=>`<article class="retail-slide colour-${slide.colour}" data-retail-slide="${index}" data-active="${index===0}" role="group" aria-roledescription="slide" aria-label="${index+1} of ${slides.length}" aria-hidden="${index!==0}" ${index?'inert':''}><div class="retail-hero-copy"><p class="retail-eyebrow">${slide.eyebrow}</p><h2>${slide.title}</h2><p class="retail-hero-description">${slide.copy}</p><button type="button" class="retail-hero-cta" data-slide-category="${slide.category||'all'}">${slide.button} ${arrow}</button><span class="retail-hero-small">Your wording. Your colours. Your kind of home.</span></div><div class="retail-lifestyle">${preview3dBadge(slide)}<img src="${slide.image}" width="1536" height="1024" alt="${escape(slide.alt)}" loading="${index===0?'eager':'lazy'}" ${index===0?'fetchpriority="high"':''} decoding="async"><button type="button" class="retail-featured-sign" data-featured-sign="${slide.product}" aria-label="Personalise ${slide.caption.split(' · ')[0]}"><span><small>MAKE THIS ONE YOURS</small><strong>${slide.caption}</strong></span>${arrow}</button></div></article>`).join('')}</div><div class="retail-carousel-controls"><button type="button" class="retail-carousel-arrow is-previous" data-slide-previous aria-label="Previous lifestyle slide">${chevron}</button><div class="retail-carousel-dots" role="group" aria-label="Choose a lifestyle slide">${slides.map((slide,index)=>`<button type="button" data-slide-dot="${index}" aria-label="Show ${slide.caption.split(' · ')[0]} lifestyle slide" aria-pressed="${index===0}"><span></span></button>`).join('')}</div><button type="button" class="retail-carousel-arrow" data-slide-next aria-label="Next lifestyle slide">${chevron}</button><button type="button" class="retail-carousel-pause" data-slide-pause aria-label="Pause lifestyle carousel" aria-pressed="false"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 4h2v10H5zm6 0h2v10h-2z" fill="currentColor"/></svg><span>Pause</span></button><p class="shop-sr-only" data-slide-status role="status" aria-live="polite"></p></div></section>`;
}
export function bindRetailHome(root,products,{onChoose,onBrowse}){
 const carousel=root.querySelector('.retail-hero');if(!carousel)return ()=>{};
 const articles=[...carousel.querySelectorAll('[data-retail-slide]')];
 const pauseButton=carousel.querySelector('[data-slide-pause]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let current=0,timer=null,paused=reduced,hovered=false,focused=false,inView=true,disposed=false;
 function pauseLabel(){pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.setAttribute('aria-label',(paused?'Play':'Pause')+' lifestyle carousel');pauseButton.querySelector('span').textContent=paused?'Play':'Pause';pauseButton.querySelector('svg').innerHTML=paused?'<path d="m6 4 8 5-8 5z" fill="currentColor"/>':'<path d="M5 4h2v10H5zm6 0h2v10h-2z" fill="currentColor"/>';}
 function schedule(){clearTimeout(timer);if(disposed||paused||hovered||focused||document.hidden||!inView)return;timer=setTimeout(()=>{show(current+1,false);},7000);}
 function show(index,manual=true){
  current=(index+slides.length)%slides.length;
  articles.forEach((article,i)=>{const active=i===current;article.dataset.active=String(active);article.setAttribute('aria-hidden',String(!active));article.inert=!active;if(active)article.querySelector('img').loading='eager';});
  carousel.querySelectorAll('[data-slide-dot]').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===current)));
  if(manual)carousel.querySelector('[data-slide-status]').textContent=slides[current].caption+' · Slide '+(current+1)+' of '+slides.length;
  schedule();
 }
 carousel.addEventListener('click',event=>{
  const dot=event.target.closest('[data-slide-dot]');if(dot){show(Number(dot.dataset.slideDot));return;}
  if(event.target.closest('[data-slide-next]')){show(current+1);return;}
  if(event.target.closest('[data-slide-previous]')){show(current-1);return;}
  if(event.target.closest('[data-slide-pause]')){paused=!paused;if(!paused){focused=false;hovered=false;}pauseLabel();schedule();return;}
  const featured=event.target.closest('[data-featured-sign]');if(featured){const product=products.find(p=>p.id===featured.dataset.featuredSign);if(product)onChoose(product,slides[current].finish||listingFinish(product.id));return;}
  const browse=event.target.closest('[data-slide-category]');if(browse)onBrowse({category:browse.dataset.slideCategory,wording:'all'});
 });
 carousel.addEventListener('mouseenter',()=>{hovered=true;schedule();});
 carousel.addEventListener('mouseleave',()=>{hovered=false;schedule();});
 carousel.addEventListener('focusin',()=>{focused=true;schedule();});
 carousel.addEventListener('focusout',event=>{if(!carousel.contains(event.relatedTarget)){focused=false;schedule();}});
 const visibility=()=>schedule();document.addEventListener('visibilitychange',visibility);
 const observer=new IntersectionObserver(entries=>{inView=entries.some(entry=>entry.isIntersecting);schedule();},{threshold:.15});observer.observe(carousel);
 const categoryRow=root.querySelector('.retail-categories');
 const track=categoryRow.querySelector('.retail-circle-track');
 categoryRow.insertAdjacentHTML('beforeend',`<button type="button" class="retail-category-arrow is-previous" data-circle-previous aria-label="Previous categories" hidden>${chevron}</button><button type="button" class="retail-category-arrow" data-circle-next aria-label="More categories" hidden>${chevron}</button>`);
 const previousCategories=categoryRow.querySelector('[data-circle-previous]'),nextCategories=categoryRow.querySelector('[data-circle-next]');
 const updateCategoryArrows=()=>{const overflow=track.scrollWidth-track.clientWidth>10;previousCategories.hidden=!overflow||track.scrollLeft<5;nextCategories.hidden=!overflow||track.scrollLeft+track.clientWidth>=track.scrollWidth-5;};
 const categoryResize=new ResizeObserver(updateCategoryArrows);categoryResize.observe(track);track.addEventListener('scroll',updateCategoryArrows,{passive:true});updateCategoryArrows();
 categoryRow.addEventListener('click',event=>{
  if(event.target.closest('[data-circle-next],[data-circle-previous]')){const direction=event.target.closest('[data-circle-next]')?1:-1;track.scrollBy({left:direction*track.clientWidth*.7,behavior:reduced?'auto':'smooth'});return;}
  const category=event.target.closest('[data-circle-category]');if(category)onBrowse({category:category.dataset.circleCategory,wording:category.dataset.circleWording});
 });
 pauseLabel();schedule();
 return ()=>{disposed=true;clearTimeout(timer);observer.disconnect();categoryResize.disconnect();track.removeEventListener('scroll',updateCategoryArrows);document.removeEventListener('visibilitychange',visibility);};
}
