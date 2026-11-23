import {readBrowseState,saveBrowseState,rememberFinish} from './browse-state.mjs';
import {retailHomeMarkup,bindRetailHome} from './retail-home.mjs';
import {listingCutout,listingFinish} from './contrast-assets.mjs';
import {productPath} from './product-copy.mjs';
const selectedCardFinishes=new Map(Object.entries(readBrowseState().finishes||{}));
const pendingCardImages=new WeakMap();
const cardFinishChoices=[['sage-gold','Sage & Gold'],['anthracite-silver','Anthracite & Silver']];
const selectedCardFinish=product=>selectedCardFinishes.get(product.id)||listingFinish(product.id);
const cardFinishLabel=finish=>cardFinishChoices.find(([id])=>id===finish)?.[1]||finish;
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const wordingFilters=[['all','All'],['number-street','Number + street'],['number','Number only'],['street','Street only']];
function wordingFilterMarkup(){
 return `<div class="shop-wording-filter"><span class="shop-wording-label" id="wording-filter-title">Wording</span><div class="shop-wording-options" role="group" aria-labelledby="wording-filter-title">${wordingFilters.map(([id,label])=>`<button type="button" data-wording="${id}" aria-pressed="${id==='all'}">${label}</button>`).join('')}</div><span id="shop-layout-note" class="shop-sr-only" aria-live="polite">All wording styles</span></div>`;
}
function wordingPlaceholder(product,layout,finish='sage-gold'){
 const label=wordingFilters.find(([id])=>id===layout)?.[1]||'Number + street';
 const gold='layout-gold-'+product.id.replace(/[^a-zA-Z0-9-]/g,'-');
 const dark=finish==='anthracite-silver';
 const colours=dark?['#e8eaee','#a1a8b2','#ffffff','#7d828c']:['#e6d49b','#b79745','#f1df9f','#a88b43'];
 const stops=colours.map((colour,index)=>`<stop offset="${[0,.34,.55,1][index]}" stop-color="${colour}"/>`).join('');
 let artwork;
 if(layout==='number')artwork='<rect x="89" y="135" width="206" height="210" rx="14"/><circle class="layout-fixing" cx="107" cy="153" r="4"/><circle class="layout-fixing" cx="277" cy="327" r="4"/><text class="layout-number" x="192" y="268" font-size="112">57</text>';
 else if(layout==='street')artwork='<rect x="36" y="184" width="312" height="112" rx="12"/><circle class="layout-fixing" cx="51" cy="240" r="4"/><circle class="layout-fixing" cx="333" cy="240" r="4"/><text class="layout-street" x="192" y="249" font-size="26">CEDAR LANE</text>';
 else artwork='<rect x="47" y="143" width="290" height="194" rx="13"/><circle class="layout-fixing" cx="63" cy="159" r="4"/><circle class="layout-fixing" cx="321" cy="321" r="4"/><text class="layout-number" x="192" y="237" font-size="86">57</text><path class="layout-rule" d="M86 264h212"/><text class="layout-street" x="192" y="300" font-size="23">CEDAR LANE</text>';
 return `<div class="shop-layout-stage ${dark?'is-anthracite':''}"><svg viewBox="0 0 384 480" role="img" aria-label="${escape(label)} layout mock-up for ${escape(displayName(product))}"><defs><linearGradient id="${gold}" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient></defs><g class="shop-layout-plate" style="--layout-gold:url(#${gold})">${artwork}</g></svg><span class="shop-layout-label">Layout mock-up</span></div>`;
}
export const categories=[['all','All designs'],['nature','Nature & wildlife'],['modern','Modern & minimal'],['numbers','Number signs'],['names','House names'],['caravan','Caravan signs']];
export function categoryMatches(product,category){
 switch(category){
  case 'nature':return product.family==='MR'||product.id==='vertical-bee';
  case 'modern':return ['MONOLITH','OFFSET','CONTOUR','DATUM_VERTICAL','DATUM_LANDSCAPE'].includes(product.family);
  case 'numbers':return product.modes.includes('NUMBER_ONLY');
  case 'names':return product.modes.includes('HOUSE_NAME_ONLY');
  case 'caravan':return product.family==='CAR';
  default:return true;
 }
}
export function displayName(product){return product.name.replace(/ — Number \+ Street$/,'').replace(/ House Sign$/,'');}
const typeLabel=product=>product.family==='CAR'?'Caravan sign':product.modes.length===1&&product.modes[0]==='HOUSE_NAME_ONLY'?'Personalised house name':product.modes.length===1&&product.modes[0]==='NUMBER_ONLY'?'Personalised number sign':'Personalised house sign';
function photo(product,finish){return product.examples?.[finish]||product.example;}
function imageMarkup(product,{large=false,finish='sage-gold',className='',eager=false}={}){
 if(product.previewLayout)return wordingPlaceholder(product,product.previewLayout,finish);
 const source=photo(product,finish),delivery=source?.delivery||{};
 const cutout=listingCutout(product.id,finish);
 if(cutout)return `<img class="${className} listing-cutout" src="${escape(cutout)}" width="1280" height="1280" alt="${escape(displayName(product))} in ${escape(source?.finishLabel||finish)}, example wording" loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high"':''} decoding="async">`;
 const src=delivery[large?768:384]||delivery[768]||delivery[1024]||source?.url;
 const srcset=Object.entries(delivery).filter(([key])=>/^\d+$/.test(key)).map(([key,value])=>escape(value)+' '+key+'w').join(',');
 return `<img class="${className}" src="${escape(src)}" ${srcset?`srcset="${srcset}" sizes="${large?'(min-width: 1000px) 560px, (min-width: 700px) 45vw, 86vw':'(min-width: 1100px) 300px, (min-width: 700px) 30vw, 45vw'}"`:''} width="768" height="960" alt="${escape(displayName(product))} in ${escape(source?.finishLabel||'Sage and Mirror Gold')}, example wording" loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high"':''} decoding="async">`;
}
export function setChosenFinish(root,product,finish){
 root.querySelector('.chosen-design-photo').innerHTML=imageMarkup(product,{large:true,finish,className:'chosen-design-image',eager:true});
}
export function productCard(product,index){
 const price=product.publication?.purchasable===false?'Design preview':'£39.99';
 const finish=selectedCardFinish(product);
 return `<article class="shop-product" data-design="${escape(product.id)}">
  <a class="shop-product-image" href="${productPath(product)}?finish=${finish}" data-product-link aria-label="View ${escape(displayName(product))} product details"><span class="shop-product-preview">${imageMarkup(product,{eager:index<4,finish})}</span>${index===0?'<span class="shop-image-label">A LITTLE CHARACTER</span>':''}</a>
  <div class="shop-product-info"><p class="shop-product-type">${typeLabel(product)}</p><div class="shop-product-title"><h3><a href="${productPath(product)}?finish=${finish}" data-product-link>${escape(displayName(product))}</a></h3><span class="shop-product-price">${price}</span></div>
   <div class="shop-product-bottom"><div class="shop-card-finishes" role="group" aria-label="Choose a finish for ${escape(displayName(product))}"><div class="shop-card-swatch-row">${cardFinishChoices.filter(([id])=>product.examples?.[id]).map(([id,label])=>`<button type="button" class="shop-card-swatch" data-card-finish="${id}" aria-pressed="${id===finish}" aria-label="${label} for ${escape(displayName(product))}" title="${escape(product.examples[id].finishLabel||label)}"><span class="shop-card-swatch-colour ${id==='sage-gold'?'is-sage':'is-anthracite'}" aria-hidden="true"></span></button>`).join('')}</div><span class="shop-card-finish-label" data-card-finish-label aria-live="polite">${cardFinishLabel(finish)}</span></div>
    <button class="shop-card-cta" type="button" data-choose="${escape(product.id)}" aria-label="Personalise ${escape(displayName(product))}">Make it yours ${arrow}</button>
   </div>
  </div>
 </article>`;
}
function syncCardFinish(card,finish){
 card.querySelectorAll('[data-product-link]').forEach(link=>{const url=new URL(link.href);url.searchParams.set('finish',finish);link.href=url.pathname+url.search;});
 card.querySelectorAll('[data-card-finish]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cardFinish===finish)));
 card.querySelector('[data-card-finish-label]').textContent=cardFinishLabel(finish);
}
async function switchCardFinish(card,product,finish,layout){
 if(!product.examples?.[finish]||selectedCardFinish(product)===finish)return;
 const previous=selectedCardFinish(product),request={};
 selectedCardFinishes.set(product.id,finish);rememberFinish(product.id,finish);pendingCardImages.set(card,request);syncCardFinish(card,finish);
 const stage=card.querySelector('.shop-product-image');stage.setAttribute('aria-busy','true');
 try{
  const holder=document.createElement('div');
  holder.innerHTML=imageMarkup(layout==='all'?product:{...product,previewLayout:layout},{finish,eager:true});
  const media=holder.firstElementChild;
  if(media instanceof HTMLImageElement)await media.decode();
  if(!card.isConnected||pendingCardImages.get(card)!==request)return;
  card.querySelector('.shop-product-preview').replaceChildren(media);
 }catch{
  if(!card.isConnected||pendingCardImages.get(card)!==request)return;
  selectedCardFinishes.set(product.id,previous);rememberFinish(product.id,previous);syncCardFinish(card,previous);
  card.querySelector('[data-card-finish-label]').textContent='Please try that colour again.';
 }finally{
  if(pendingCardImages.get(card)===request){stage.removeAttribute('aria-busy');pendingCardImages.delete(card);}
 }
}
function howItWorksMarkup(){
 return `<section class="shop-how" id="how-it-works" aria-labelledby="how-title"><div class="shop-how-intro"><p class="shop-kicker">SOMETHING PERSONAL. SOMETHING SIMPLE.</p><h2 id="how-title">From our collection<br> to <em>your front door.</em></h2></div><div><span class="shop-step-number">01</span><h3>Find your favourite</h3><p>Browse the collection and choose a design that feels like home.</p></div><div><span class="shop-step-number">02</span><h3>Make it yours</h3><p>Add your name or number, then choose the colours and size you love.</p></div><div><span class="shop-step-number">03</span><h3>See your sign</h3><p>Preview your own wording and give those finishing touches a little thought.</p></div></section>`;
}
export function storefrontMarkup(products){
 return `<main class="shopfront">${retailHomeMarkup(products)}${howItWorksMarkup()}<section class="shop-collection" id="shop-designs" aria-labelledby="collection-title"><div class="shop-collection-heading"><div><p class="shop-kicker">THE HOUSE SIGN COLLECTION</p><h2 id="collection-title">Find your <em>kind of sign.</em></h2><p class="shop-collection-intro">Choose a design you love. Your wording, colours and finishing touches come next.</p></div><div class="shop-collection-controls"><div class="shop-tools"><div class="shop-tools-right"><span id="shop-count" role="status" aria-live="polite">${products.length} designs</span><label class="shop-sort"><span>Sort by</span><select id="shop-sort" aria-label="Sort designs"><option value="featured">Featured</option><option value="az">Name: A–Z</option><option value="za">Name: Z–A</option></select></label></div></div><div class="shop-category-tabs" role="group" aria-label="Browse by style">${categories.map(([id,name])=>`<button type="button" data-category="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div></div></div><div class="shop-grid" id="shop-grid">${products.map(productCard).join('')}</div><div class="shop-empty" id="shop-empty" hidden><h3>No designs found just yet.</h3><p>Try another style or explore the full collection.</p><button type="button" class="shop-button" id="reset-shop">Show all designs ${arrow}</button></div><p class="shop-example-note">A little inspiration to start with. The wording shown is an example — you’ll add your own next.</p></section><section class="shop-faq" aria-labelledby="faq-title"><div><p class="shop-kicker">A FEW HELPFUL DETAILS</p><h2 id="faq-title">Before you<br> <em>make it yours.</em></h2></div><div><details><summary>Can I add a house name instead of a number?<span>+</span></summary><p>Yes. Explore House names to find designs made for a name. Each design shows the wording options it supports when you select Make it yours.</p></details><details><summary>Can I change the colours and size?<span>+</span></summary><p>Choose a starting finish when you add your details. You can explore the available colours, sizes and fixings in your selected design’s preview.</p></details><details><summary>Will I see my own wording before I decide?<span>+</span></summary><p>Yes. Choose your design, add your wording and open your personalised preview. Some designs are available to explore as examples while their personalised previews are being prepared.</p></details></div></section></main>`;
}
export function bindStorefront(root,products,onChoose){
 const saved=readBrowseState();
 let category=categories.some(([id])=>id===saved.category)?saved.category:'all',sort=['featured','az','za'].includes(saved.sort)?saved.sort:'featured',wording=wordingFilters.some(([id])=>id===saved.wording)?saved.wording:'all';
 root.querySelector('.shop-category-tabs').insertAdjacentHTML('afterend',wordingFilterMarkup());
 const selectProduct=id=>{const product=products.find(p=>p.id===id);if(product)onChoose(product,selectedCardFinish(product));};
 function update(){
  saveBrowseState({category,sort,wording});
  let matching=products.filter(p=>categoryMatches(p,category));
  if(sort!=='featured')matching=[...matching].sort((a,b)=>displayName(a).localeCompare(displayName(b))*(sort==='za'?-1:1));
  root.querySelector('#shop-grid').innerHTML=matching.map((product,index)=>productCard(wording==='all'?product:{...product,previewLayout:wording},index)).join('');
  root.querySelector('#shop-count').textContent=matching.length+(wording==='all'?' design':' example layout')+(matching.length===1?'':'s');
  root.querySelector('#shop-empty').hidden=matching.length>0;
  root.querySelectorAll('[data-category]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===category)));
  root.querySelectorAll('[data-wording]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.wording===wording)));
  root.querySelector('#shop-layout-note').textContent=wording==='all'?'All wording styles':'Visual placeholders · Final design artwork to follow.';
 }
 const disposeHome=bindRetailHome(root,products,{onChoose,onBrowse:next=>{category=next.category||'all';wording=next.wording||'all';update();root.querySelector('#shop-designs').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}});
 root.querySelector('.shopfront').addEventListener('click',event=>{
  const swatch=event.target.closest('[data-card-finish]');
  if(swatch){const card=swatch.closest('[data-design]'),product=products.find(p=>p.id===card?.dataset.design);if(product)switchCardFinish(card,product,swatch.dataset.cardFinish,wording);return;}
  const choose=event.target.closest('[data-choose],[data-hero-choose]');if(choose){if(choose.tagName==='A'&&(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey))return;event.preventDefault();selectProduct(choose.dataset.choose||choose.dataset.heroChoose);return;}
  const wordingButton=event.target.closest('[data-wording]');if(wordingButton){wording=wordingButton.dataset.wording;update();return;}
  const tab=event.target.closest('[data-category]');if(tab){category=tab.dataset.category;update();}
 });
 root.querySelector('#shop-sort').addEventListener('change',event=>{sort=event.target.value;update();});
 root.querySelector('#reset-shop').onclick=()=>{category='all';sort='featured';wording='all';root.querySelector('#shop-sort').value='featured';update();};
 root.querySelector('#shop-sort').value=sort;update();
 const restoreFinishes=event=>{if(!event.persisted)return;selectedCardFinishes.clear();for(const [id,finish]of Object.entries(readBrowseState().finishes||{}))selectedCardFinishes.set(id,finish);update();};
 window.addEventListener('pageshow',restoreFinishes);
 return ()=>{disposeHome();window.removeEventListener('pageshow',restoreFinishes);};
}
const wordingChoices=[['NUMBER_AND_ADDRESS','Number & street name','57 · CEDAR LANE'],['NUMBER_ONLY','House number','57'],['HOUSE_NAME_ONLY','House name','THE WILLOWS']];
function chosenDesign(product,draft){
 return `<aside class="chosen-design"><div class="chosen-design-photo">${imageMarkup(product,{large:true,finish:draft?.starterColourway||listingFinish(product.id),className:'chosen-design-image',eager:true})}</div><div class="chosen-design-copy"><span>YOUR CHOSEN DESIGN</span><h2>${escape(displayName(product))}</h2><p>${typeLabel(product)} · ${product.publication?.purchasable===false?'Design preview':'£39.99'}</p><small>Example wording shown</small></div></aside>`;
}
function stepper(current){return `<ol class="shop-stepper" aria-label="Personalise your design"><li class="is-done"><span>✓</span>Your design</li><li class="${current===1?'is-current':'is-done'}" ${current===1?'aria-current="step"':''}><span>${current===1?'2':'✓'}</span>Your wording</li><li class="${current===2?'is-current':''}" ${current===2?'aria-current="step"':''}><span>3</span>Your details</li></ol>`;}
export function designStepMarkup(product,selection,draft){
 const mode=product.modes.includes(selection.wordingType)?selection.wordingType:product.modes[0];
 return `<main class="shop-personalise"><button class="shop-back" type="button" id="back-to-designs">← Back to all designs</button>${stepper(1)}<div class="shop-personalise-grid">${chosenDesign(product,draft)}<section class="shop-question"><p class="shop-kicker">YOU’VE FOUND YOUR FAVOURITE</p><h1>Now, make it <em>yours.</em></h1><p>What would you like on your sign?</p><form id="selection-form"><input type="hidden" name="location" value="${product.family==='CAR'?'CARAVAN':'HOUSE'}"><fieldset class="shop-wording-choices"><legend class="shop-sr-only">Choose your wording layout</legend>${wordingChoices.filter(([id])=>product.modes.includes(id)).map(([id,label,example])=>`<label><input type="radio" name="wordingType" value="${id}" ${id===mode?'checked':''} required><span class="shop-radio"></span><span><strong>${product.family==='CAR'?label.replace('House','Caravan').replace('street','caravan'):label}</strong><small>${example}</small></span></label>`).join('')}</fieldset><p class="shop-form-note">These layouts are available for ${escape(displayName(product))}.</p><button type="submit" class="shop-button">Add my details ${arrow}</button></form><p class="shop-details-assurance">A few details. A sign that’s entirely you.</p></section></div></main>`;
}
export function detailsMarkup(product,draft){
 const mode=draft.selection.wordingType,caravan=product.family==='CAR';
 return `<main class="shop-personalise"><button class="shop-back" type="button" id="back-to-wording">← Back to wording options</button>${stepper(2)}<div class="shop-personalise-grid">${chosenDesign(product,draft)}<section class="shop-question"><p class="shop-kicker">THE PERSONAL TOUCH</p><h1>A welcome,<br> <em>in your words.</em></h1><p>Add the details you’d like on your ${escape(displayName(product))} sign.</p><form id="address-form" class="shop-details-form"><label ${mode==='HOUSE_NAME_ONLY'?'hidden':''}>${caravan?'Caravan':'House'} number<input name="number" aria-label="${caravan?'Caravan':'House'} number" value="${escape(draft.number)}" placeholder="e.g. 57" maxlength="12" autocomplete="off" ${mode!=='HOUSE_NAME_ONLY'?'required':''}></label><label ${mode==='NUMBER_ONLY'?'hidden':''}>${mode==='HOUSE_NAME_ONLY'?'House name':caravan?'Caravan name':'Street name'}<input name="street" aria-label="${mode==='HOUSE_NAME_ONLY'?'House name':caravan?'Caravan name':'Street name'}" value="${escape(draft.address)}" placeholder="${mode==='HOUSE_NAME_ONLY'?'e.g. The Willows':'e.g. Cedar Lane'}" maxlength="80" autocomplete="off" ${mode!=='NUMBER_ONLY'?'required':''}></label><fieldset class="shop-finish-choices"><legend>Choose a starting finish</legend>${[['sage-gold','Sage & Mirror Gold'],['anthracite-silver','Anthracite & Mirror Silver']].map(([id,label])=>`<label><input type="radio" name="starter" value="${id}" ${draft.starterColourway===id?'checked':''} required><span class="shop-finish-dot ${id==='anthracite-silver'?'is-dark':''}"></span><span>${label}</span></label>`).join('')}</fieldset><p class="shop-form-note">You can explore more colours and available sizes in your preview.</p><button type="submit" class="shop-button">Preview my sign ${arrow}</button><p id="personalise-status" role="status" aria-live="polite"></p></form></section></div></main>`;
}





