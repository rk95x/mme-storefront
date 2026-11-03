const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const looks=[
 {id:'tree-of-life',image:'/weekend/hero-tree-cutout-v1.png',name:'Tree of Life',mood:'botanical',caption:'A welcome with roots.',word:'hello.',description:'Sage & Mirror Gold · Example: 57 Cedar Lane'},
 {id:'botanical-bee',image:'/weekend/hero-bee-cutout-v1.png',name:'Botanical Bee',mood:'character',caption:'A little character goes a long way.',word:'lovely.',description:'Sage & Mirror Gold · Example: 195 Willow Mews'},
 {id:'number-only',image:'/weekend/hero-number-cutout-v1.png',name:'Simply Numbered',mood:'simple',caption:'Sometimes, less says everything.',word:'home.',description:'Sage & Mirror Gold · Example: 57'}
];
export function sparkHeroMarkup(products){
 const available=looks.filter(look=>products.some(product=>product.id===look.id));
 if(!available.length)return '';
 const first=available[0];
 return `<section class="spark-hero" data-mood="${first.mood}" aria-labelledby="shop-title"><div class="spark-copy"><p class="spark-eyebrow"><span></span> A LITTLE MORE YOU.</p><h1 id="shop-title">Make an<br> <em>entrance.</em></h1><p class="spark-description">A little character for the place<br> you call home.</p><a class="shop-button spark-shop" href="#shop-designs">Find your sign ${arrow}</a><p class="spark-small">Choose a design. Add your details.<br> Make yourself at home.</p></div><div class="spark-playground"><div class="spark-backdrop" aria-hidden="true"><span class="spark-arch"></span><span class="spark-arch-line"></span><span class="spark-big-word">${first.word}</span><span class="spark-star spark-star-one">✧</span><span class="spark-star spark-star-two">✧</span></div><div class="spark-topline"><span>YOUR FRONT DOOR’S NEW FAVOURITE</span><span class="spark-counter"><b>01</b> / 03</span></div><div class="spark-product-stage" aria-label="Explore a few designs"><div class="spark-product-tilt">${available.map((look,index)=>`<img class="spark-product-image" data-spark-image="${look.id}" data-active="${index===0}" src="${look.image}" width="1280" height="1280" alt="${escape(look.name)}, ${escape(look.description)}" aria-hidden="${index!==0}" loading="${index===0?'eager':'lazy'}" ${index===0?'fetchpriority="high"':''} decoding="async">`).join('')}</div><span class="spark-photo-note">Example wording</span></div><div class="spark-product-caption" aria-live="polite"><div><p class="spark-product-story">${first.caption}</p><h2 class="spark-product-name">${first.name}</h2></div><button type="button" class="spark-choose" data-spark-choose="${first.id}" aria-label="Make ${first.name} yours">Make this one yours ${arrow}</button></div><div class="spark-look-picker"><p><span>Go on, try a different look</span><svg viewBox="0 0 54 28" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M2 4c13 15 26 18 47 11m-8-5 9 5-6 8"/></svg></p><div class="spark-look-options" role="group" aria-label="Try a sign design">${available.map((look,index)=>`<button type="button" data-spark-look="${look.id}" aria-pressed="${index===0}"><img src="${look.image}" width="48" height="48" alt="" loading="lazy"><span>${look.name}</span></button>`).join('')}</div></div></div><div class="spark-bottom-note"><span>YOUR NAME. YOUR NUMBER. YOUR KIND OF HOME.</span><a href="#shop-designs">Explore all ${products.length} designs <span>↓</span></a></div></section>`;
}
export function bindSparkHero(root,products,onChoose){
 const hero=root.querySelector('.spark-hero');if(!hero)return;
 const available=looks.filter(look=>products.some(product=>product.id===look.id));
 let current=available[0],paint=0;
 const stage=hero.querySelector('.spark-product-stage');
 function chooseLook(id){
  const next=available.find(look=>look.id===id);if(!next||next===current)return;
  current=next;hero.dataset.mood=next.mood;
  hero.querySelectorAll('[data-spark-look]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.sparkLook===id)));
  hero.querySelectorAll('[data-spark-image]').forEach(image=>{const active=image.dataset.sparkImage===id;image.dataset.active=String(active);image.setAttribute('aria-hidden',String(!active));if(active)image.loading='eager';});
  hero.querySelector('.spark-big-word').textContent=next.word;
  hero.querySelector('.spark-product-story').textContent=next.caption;
  hero.querySelector('.spark-product-name').textContent=next.name;
  hero.querySelector('.spark-counter b').textContent=String(available.indexOf(next)+1).padStart(2,'0');
  const choose=hero.querySelector('[data-spark-choose]');choose.dataset.sparkChoose=id;choose.setAttribute('aria-label','Make '+next.name+' yours');
  stage.style.setProperty('--tilt-x','0deg');stage.style.setProperty('--tilt-y','0deg');
 }
 hero.addEventListener('click',event=>{
  const look=event.target.closest('[data-spark-look]');if(look){chooseLook(look.dataset.sparkLook);return;}
  if(event.target.closest('[data-spark-choose]')){const product=products.find(product=>product.id===current.id);if(product)onChoose(product);}
 });
 const pointerMotion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches;
 if(pointerMotion){
  stage.addEventListener('pointermove',event=>{
   const box=stage.getBoundingClientRect(),x=(event.clientX-box.left)/box.width-.5,y=(event.clientY-box.top)/box.height-.5;
   cancelAnimationFrame(paint);paint=requestAnimationFrame(()=>{stage.style.setProperty('--tilt-x',(-y*6).toFixed(2)+'deg');stage.style.setProperty('--tilt-y',(x*7).toFixed(2)+'deg');});
  });
  stage.addEventListener('pointerleave',()=>{cancelAnimationFrame(paint);stage.style.setProperty('--tilt-x','0deg');stage.style.setProperty('--tilt-y','0deg');});
 }
}


