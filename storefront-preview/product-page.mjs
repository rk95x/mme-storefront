import {storeHeaderMarkup} from './store-header.mjs';
import {quantity,readBasket,writeBasket,bindPreviewBasket,showPreviewBasket,basketThumbnail} from './preview-basket.mjs';
export {bindPreviewBasket,showPreviewBasket,wordingConfirmationMarkup} from './preview-basket.mjs';
import {galleryMarkup,createProductGallery} from './product-gallery.mjs';
import {productCopy,descriptionMarkup,productPath,applyProductMetadata} from './product-copy.mjs';
import {sizeGuideMarkup,fixingGuideMarkup,syncProductGuides} from './product-guides.mjs';
import {dispatchMessage,deliveryMessage,reviewLinksMarkup,supportMarkup} from './customer-info.mjs';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function productPageMarkup({p,c,wordingMode,price,image,number,address}) {
  const e=escape, face=p.face.find(m=>m.id===c.face),copy=productCopy(p);
  return `${storeHeaderMarkup({announcement:false})}<div class="pdp-return"><button type="button" class="dialog-close pdp-back" aria-label="Back to the collection">‹ <span>Back to the collection</span></button></div>
  <div class="pdp-content"><section class="pdp-gallery" aria-label="Your sign preview">${galleryMarkup(e(image))}</section>
  <section class="editor-settings" aria-label="Product details"><div class="pdp-breadcrumb">House signs <span>/</span> ${e(p.name)}</div><p class="pdp-kicker">${e(copy.category)}</p><h1>${e(p.name)}</h1><p class="pdp-intro">${e(copy.intro)}</p><div class="pdp-price-row"><p class="editor-price">${e(price)}</p><span>Preview price</span></div><div class="pdp-wording"><span>Your personalisation</span><strong data-personalisation>${e([c.number??number,c.address??address].filter(Boolean).join(' · '))}</strong><button type="button" data-edit-wording>Edit</button></div>
  <form id="config-form"><div class="editor-fields pdp-wording-fields" hidden><label>House number<input name="number" value="${e(c.number??number)}" maxlength="12"></label><label>${wordingMode==='HOUSE_NAME_ONLY'?'House name':'Street name'}<input name="address" value="${e(c.address??address)}" maxlength="80"></label></div><fieldset><legend>Front colour <span id="front-name" aria-live="polite">${e(face?.name||c.face)}</span></legend><div class="swatches">${p.face.map(m=>`<button type="button" title="${e(m.name)}" aria-label="Front ${e(m.name)}" aria-pressed="${m.id===c.face}" class="swatch ${m.id===c.face?'chosen':''}" data-face="${e(m.id)}" style="--swatch:${e(m.colour)}"></button>`).join('')}</div><input type="hidden" name="face" value="${e(c.face)}"></fieldset><div class="editor-fields"><label>Backing finish<select name="back">${p.back.filter(m=>p.pairs[c.face]?.includes(m.id)&&m.id!==c.face).map(m=>`<option value="${e(m.id)}" ${m.id===c.back?'selected':''}>${e(m.name)}</option>`).join('')}</select></label><label>Size<select name="sizeId">${p.sizes.map(s=>`<option value="${e(s.id)}" ${s.id===c.sizeId?'selected':''}>${e(s.label)}</option>`).join('')}</select></label></div><label>Wall fixing<select name="fixing">${[...new Set([...p.fixings,c.fixing].filter(Boolean))].map(f=>`<option value="${e(f)}" ${f===c.fixing?'selected':''}>${e(f==='STANDOFF'?'Raised standoff fixing':f==='ADHESIVE'?'Adhesive fixing':f)}</option>`).join('')}</select></label><details class="pdp-wall-setting"><summary>Choose your preview wall</summary><label>Wall background<select name="scene"><option value="buff-ashlar">Warm Sandstone</option><option value="warm-brick">Red Brick</option><option value="cream-render">Cream Render</option><option value="dark-brick">Charcoal Brick</option></select></label></details><button class="primary editor-render-inline" type="submit">Update my preview</button></form>
  <p id="editor-status" role="status"></p><p class="product-dispatch">${e(dispatchMessage)}</p><div class="pdp-purchase"><label class="pdp-quantity">Quantity<span><button type="button" data-quantity="-1" aria-label="Decrease quantity">−</button><input type="number" id="product-quantity" aria-label="Quantity" value="1" min="1" max="10"><button type="button" data-quantity="1" aria-label="Increase quantity">+</button></span></label><button id="editor-primary-action" class="primary" type="button">Preparing your sign…</button><button id="basket-handoff" class="secondary" type="button">Add to basket</button></div><p class="pdp-commerce-note">Shopping preview · payments aren’t connected yet.</p><div class="pdp-reassurance"><span>✧ Made to order</span><span>⌂ Outdoor acrylic</span><span>♡ Personal support</span></div>
  ${reviewLinksMarkup()}<div class="pdp-information"><details open><summary><h2>About this sign</h2></summary>${descriptionMarkup(p)}<dl><div><dt>Front</dt><dd data-material-front>${e(face?.name||c.face)}</dd></div><div><dt>Backing</dt><dd data-material-back></dd></div><div><dt>Size</dt><dd data-product-size></dd></div><div><dt>Fixing</dt><dd data-product-fixing></dd></div></dl></details><details><summary>Size guide</summary>${sizeGuideMarkup(p,c.sizeId)}</details><details><summary>Fixing guide</summary>${fixingGuideMarkup(p,c.fixing)}</details><details><summary>Materials & care</summary><p>Layered acrylic suitable for outdoor installation. Mirror finishes reflect the light and colours around them, so their appearance changes with your surroundings. Screen colours are a guide.</p><p>Handle gently and clean with a soft, damp cloth.</p></details><details><summary>Delivery & support</summary><p>${e(deliveryMessage)}</p>${supportMarkup()}</details><details><summary>Check your personalisation</summary><p>Take a moment to check every letter and number before ordering. You can edit your wording above and explore your sign in 3D or on a wall.</p><p>Photographs and 3D views are visual previews. Mirror reflections vary with lighting and viewing angle.</p></details></div>
  <p class="pdp-product-reference"><a href="${productPath(p)}">Read the full ${e(p.name)} product details</a></p><div class="pdp-legacy" hidden><details id="inspect-browser-still"><summary>Inspect lettering</summary><p role="status"></p><div><img alt="Detailed view of your sign" hidden></div></details><div id="editor-timing"></div><p id="construction-notes"></p><button id="save-reveal">Save this design</button><button id="share-sign">Share this sign</button><p id="saved-reveal" role="status"></p><span id="editor-action-hint" role="status"></span></div></section></div>`;
}

const controllers = new WeakMap();
export function mountProductPage(d,{product:p,getItem,getAccepted,amountMinor,previewOnly,formatPrice,beforeLeave}) {
  d.classList.add('product-page');d.setAttribute('aria-label',p.name+' personalised house sign');
  const restoreMetadata=applyProductMetadata(p);
  let disposed=false,adding=false;
  const form=d.querySelector('#config-form'),viewer=d.querySelector('#open-browser-3d'),hint=d.querySelector('.pdp-media-hint');
  const gallery=createProductGallery({d,getItem,getAccepted});
  const sticky=document.createElement('div');sticky.className='pdp-sticky-buy';sticky.hidden=true;
  sticky.innerHTML=`<div><strong>${escape(p.name)}</strong><span data-sticky-wording></span></div><span data-sticky-price></span><button type="button" class="primary" aria-label="Buy your personalised sign">Buy now</button>`;
  d.append(sticky);sticky.querySelector('button').onclick=()=>d.querySelector('#editor-primary-action').click();
  const purchaseVisibility=new IntersectionObserver(([entry])=>{sticky.hidden=entry.isIntersecting||!d.open;},{root:d,threshold:0.2});purchaseVisibility.observe(d.querySelector('#editor-primary-action'));
  let leaving=false;
  async function leave(action){if(leaving)return;leaving=true;try{await gallery.settle();await beforeLeave();action();}catch{hint.textContent='We couldn’t close the 3D view cleanly. Please reload before opening another sign.';}finally{leaving=false;}}
  d.querySelector('.dialog-close').onclick=()=>leave(()=>d.close());
  d.oncancel=e=>{e.preventDefault();void leave(()=>d.close());};d.onclick=null;
  bindPreviewBasket(d);
  d.querySelectorAll('.store-header a').forEach(link=>link.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();void leave(()=>{const url=new URL(link.href);location.assign(url.pathname+url.search+url.hash);});});
  d.querySelector('[data-edit-wording]').onclick=()=>leave(()=>d.querySelector('.editor-settings .change-my-details')?.click());
  d.querySelectorAll('[data-quantity]').forEach(b=>b.onclick=()=>{const input=d.querySelector('#product-quantity');input.value=quantity(Number(input.value)+Number(b.dataset.quantity));});
  d.querySelector('#product-quantity').onchange=e=>e.target.value=quantity(e.target.value);
  async function add(buyNow) {
    if(adding)return;
    const item=getItem();if(!getAccepted()||!item?.asset)return;
    // This is deliberately separate from the production adapter: it cannot create an order.
    if(previewOnly(item.config)){hint.textContent='This design is available to preview only. Ordering is not available.';return;}
    adding=true;sync();
    try{
    const config=structuredClone(item.config),id=JSON.stringify([p.id,config]),q=quantity(d.querySelector('#product-quantity').value),image=await basketThumbnail(item.asset);
    if(disposed||!getAccepted()||getItem()?.asset!==item.asset)return;
    const rows=readBasket(),old=rows.find(x=>x.id===id);
    if(old){old.quantity=quantity(old.quantity+q);old.image=image;}else rows.push({id,productId:p.id,name:p.name,config,image,quantity:q,amountMinor,finish:[p.face.find(x=>x.id===config.face)?.name,p.back.find(x=>x.id===config.back)?.name].filter(Boolean).join(' / '),size:p.sizes.find(x=>x.id===config.sizeId)?.label||config.sizeId,fixing:config.fixing==='STANDOFF'?'Standoff fixing':'Adhesive fixing'});
    writeBasket(rows);showPreviewBasket({buyNow});
    }catch{hint.textContent='We couldn’t save your sign to the basket. Please try again.';}
    finally{adding=false;sync();}
  }
  d.querySelector('#basket-handoff').onclick=()=>add(false);
  d.querySelector('#editor-primary-action').onclick=()=>{if(getAccepted())add(true);else form.requestSubmit();};
  function sync() {
    if(disposed||!d.open)return;
    const item=getItem();if(!item)return;
    const values=Object.fromEntries(new FormData(form)),accepted=getAccepted(),working=adding||d.dataset.submitting==='true'||d.dataset.colourPending==='true'||['QUEUED','RENDERING'].includes(item.status),only=previewOnly(item.config);
    d.querySelector('.editor-price').textContent=only?'Preview only':formatPrice(values);
    const buy=d.querySelector('#editor-primary-action');buy.disabled=working||(accepted&&only);buy.textContent=working?'Preparing your sign…':accepted?(only?'Preview only':'Buy now'):'Update my preview';
    d.querySelector('#basket-handoff').disabled=!accepted||only||working;
    sticky.querySelector('button').disabled=buy.disabled;sticky.querySelector('button').textContent=buy.textContent;
    sticky.querySelector('[data-sticky-price]').textContent=d.querySelector('.editor-price').textContent;
    sticky.querySelector('[data-sticky-wording]').textContent=[values.number,values.address].filter(Boolean).join(' · ');
    d.querySelector('[data-personalisation]').textContent=[values.number,values.address].filter(Boolean).join(' · ');
    d.querySelector('[data-material-front]').textContent=p.face.find(x=>x.id===values.face)?.name||values.face;
    d.querySelector('[data-material-back]').textContent=p.back.find(x=>x.id===values.back)?.name||values.back;
    d.querySelector('[data-product-size]').textContent=p.sizes.find(x=>x.id===values.sizeId)?.label||values.sizeId;
    d.querySelector('[data-product-fixing]').textContent=values.fixing==='STANDOFF'?'Raised standoff fixing':'Adhesive fixing';
    syncProductGuides(d,values);
    gallery.sync();
  }
  const photoControls=d.querySelector('.product-photo-views');if(photoControls)photoControls.hidden=true;
  d.querySelector('.pdp-gallery').append(d.querySelector('#viewer-status'));
  const close=()=>{disposed=true;restoreMetadata();gallery.dispose();purchaseVisibility.disconnect();controllers.delete(d);d.classList.remove('product-page');};d.addEventListener('close',close,{once:true});
  controllers.set(d,{sync});writeBasket(readBasket());
}
export function syncProductPage(d){controllers.get(d)?.sync();}
