import {listingCutout,listingFinish} from './contrast-assets.mjs';
import {shortProductName,escapeHTML as e} from './product-copy.mjs';

// Only attach an at-home image when both the design and finish match.
const lifestyle={
  'botanical-bee':{'sage-gold':{image:'/weekend/lifestyle-cottage-wide-v2.png',alt:'Botanical Bee in Sage and Mirror Gold, reading 195 Willow Mews beside a cottage doorway'}},
  'tree-of-life':{'anthracite-silver':{image:'/weekend/lifestyle-stone-wide-v2.png',alt:'Tree of Life in Anthracite and Mirror Silver, reading 195 Willow Mews beside a stone entrance'}},
  'number-only':{'sage-gold':{image:'/weekend/lifestyle-modern-wide-v2.png',alt:'Sage and Mirror Gold number 57 sign beside a modern doorway'}}
};
export function overviewFinishes(p){
  return Object.fromEntries(Object.entries(p.examples||{}).map(([finish,example])=>{
    const image=listingCutout(p.id,finish)||example.delivery?.[1024]||example.url;
    const label=example.finishLabel||finish,alt=shortProductName(p)+' in '+label+', example wording';
    const views=[{id:'front',label:'Front',image,alt},{id:'detail',label:'Closer look',image,alt:'Closer look at '+alt}];
    if(lifestyle[p.id]?.[finish])views.push({id:'lifestyle',label:'At home',...lifestyle[p.id][finish]});
    return [finish,{image,label,alt,views}];
  }));
}
export function overviewGalleryMarkup(p,finishes){
  const finish=listingFinish(p.id),chosen=finishes[finish],view=chosen.views[0];
  return `<figure class="overview-gallery" data-product-id="${e(p.id)}" data-default-finish="${e(finish)}"><div class="overview-gallery-stage" data-view="front"><button type="button" class="overview-enlarge" aria-label="Enlarge product image"><img class="overview-product-image" src="${e(view.image)}" width="1280" height="1280" fetchpriority="high" alt="${e(view.alt)}"><span class="overview-zoom-icon" aria-hidden="true">↗</span></button><span class="overview-example-badge">Example design</span></div><div class="overview-gallery-thumbs" role="group" aria-label="Product images">${['front','detail','lifestyle'].map(id=>{const v=chosen.views.find(x=>x.id===id);return `<button type="button" data-overview-view="${id}" aria-pressed="${id==='front'}" aria-label="View ${id==='front'?'front':id==='detail'?'closer look':'at home'} image" ${v?'':'hidden'}><span><img src="${e(v?.image||view.image)}" alt="" width="90" height="90" loading="lazy"></span><b>${id==='front'?'Front':id==='detail'?'Closer look':'At home'}</b></button>`;}).join('')}</div><figcaption><span data-overview-finish>${e(chosen.label)}</span> · example wording shown. Add your own details when you personalise.</figcaption><p class="overview-gallery-status" role="status" aria-live="polite"></p></figure>`;
}
export function overviewFinishMarkup(finishes,selected){
  return `<fieldset class="overview-finishes"><legend>Choose a starting finish <span data-finish-name>${e(finishes[selected].label)}</span></legend><div>${Object.entries(finishes).map(([id,f])=>`<button type="button" data-overview-finish-choice="${e(id)}" aria-label="${e(f.label)}" aria-pressed="${id===selected}"><span class="overview-finish-dot ${id==='anthracite-silver'?'is-dark':''}" aria-hidden="true"></span>${e(id==='sage-gold'?'Sage & Gold':'Anthracite & Silver')}</button>`).join('')}</div><p>More colours and finishes in your personalised preview.</p></fieldset>`;
}
