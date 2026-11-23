import {dispatchMessage} from './customer-info.mjs';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = minor => new Intl.NumberFormat('en-GB', {style:'currency',currency:'GBP'}).format(minor / 100);
const basketKey = 'mme-preview-basket-v1';
export const quantity = value => Math.max(1, Math.min(10, Math.floor(Number(value) || 1)));
let memoryBasket = [];
// Rendered photos can be blob URLs scoped to the current document. Keep a
// small durable thumbnail so the basket still works after page navigation.
export async function basketThumbnail(asset){
  const image=new Image();image.src=asset;await image.decode();
  const canvas=document.createElement('canvas'),scale=Math.min(1,320/Math.max(image.naturalWidth,image.naturalHeight));
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f2f0eb';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.85);
}
export function readBasket() {
  try { return JSON.parse(sessionStorage.getItem(basketKey) || '[]').filter(x => x?.id && x.config && Number.isInteger(x.amountMinor) && x.amountMinor > 0).slice(0,30); }
  catch { return memoryBasket; }
}
export function writeBasket(items) {
  memoryBasket = items;
  try { sessionStorage.setItem(basketKey, JSON.stringify(items)); } catch {}
  document.querySelectorAll('[data-basket-count]').forEach(el => el.textContent = String(items.reduce((n,x) => n + quantity(x.quantity), 0)));
}
export function bindPreviewBasket(root) {
  const link = root.querySelector('.shop-basket');
  if (link) { if(!link.querySelector('[data-basket-count]'))link.insertAdjacentHTML('beforeend', '<span data-basket-count class="pdp-basket-count"></span>'); link.onclick = e => { e.preventDefault(); showPreviewBasket(); }; }
  writeBasket(readBasket());
}
export function wordingConfirmationMarkup(){return '<form class="pdp-confirm-wording"><label><input type="checkbox" name="wording-confirmed" required><span>I’ve checked the spelling, numbers, colours, size and fixing for each sign in this order.</span></label><button type="submit" disabled>Confirm my design</button><p role="status" hidden>Your personalisation is checked. This preview has not placed an order.</p></form>';}
export function showPreviewBasket({buyNow=false,returnFocus=document.activeElement}={}) {
  document.querySelector('#preview-basket')?.remove();
  const dialog = document.createElement('dialog'); dialog.id = 'preview-basket'; dialog.className = 'pdp-basket-dialog';
  dialog.setAttribute('aria-labelledby','preview-basket-title'); document.body.append(dialog);
  function paint() {
    const items = readBasket(), total = items.reduce((n,x) => n + x.amountMinor * quantity(x.quantity), 0);
    dialog.innerHTML = `<div class="pdp-basket-head"><div><p class="pdp-kicker">${buyNow?'ONE LAST LOOK':'MADE YOURS'}</p><h2 id="preview-basket-title">${buyNow?'Review your sign':'Your basket'}</h2></div><button type="button" data-basket-close aria-label="Close basket">×</button></div>${items.length?`<div class="pdp-basket-items">${items.map(x=>`<article class="pdp-basket-item"><img src="${escape(x.image)}" alt="${escape(x.name)} personalised preview"><div><h3>${escape(x.name)}</h3><p class="pdp-review-wording">${escape([x.config.number,x.config.address].filter(Boolean).join(' · '))}</p><p>${escape(x.finish)}<br>${escape(x.size)} · ${escape(x.fixing)}</p><div class="pdp-basket-row"><label>Quantity <select data-basket-quantity="${escape(x.id)}">${Array.from({length:10},(_,i)=>`<option value="${i+1}" ${quantity(x.quantity)===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label><button type="button" data-basket-remove="${escape(x.id)}">Remove</button><strong>${money(x.amountMinor*quantity(x.quantity))}</strong></div></div></article>`).join('')}</div><div class="pdp-basket-total"><span>Subtotal <small>Preview price</small></span><strong>${money(total)}</strong></div><p class="pdp-basket-shipping">${escape(dispatchMessage)} Delivery charges and final prices will be confirmed before payment.</p>${wordingConfirmationMarkup()}`:'<p class="pdp-empty">Your basket is waiting for something personal.</p>'}<div class="pdp-checkout-note"><strong>Shopping preview</strong><p>Payments aren’t connected yet. No payment will be taken and no order will be placed.</p></div><button type="button" class="primary" data-basket-close>${buyNow?'Back to your sign':'Continue browsing'}</button>`;
    dialog.querySelectorAll('[data-basket-close]').forEach(b=>b.onclick=()=>dialog.close());
    dialog.querySelectorAll('[data-basket-remove]').forEach(b=>b.onclick=()=>{writeBasket(readBasket().filter(x=>x.id!==b.dataset.basketRemove));paint();});
    dialog.querySelectorAll('[data-basket-quantity]').forEach(s=>s.onchange=()=>{writeBasket(readBasket().map(x=>x.id===s.dataset.basketQuantity?{...x,quantity:quantity(s.value)}:x));paint();});
    const confirmation=dialog.querySelector('.pdp-confirm-wording');
    if(confirmation){const check=confirmation.querySelector('input'),button=confirmation.querySelector('button'),status=confirmation.querySelector('[role=status]');check.onchange=()=>{button.disabled=!check.checked;button.textContent='Confirm my design';status.hidden=true;};confirmation.onsubmit=e=>{e.preventDefault();if(!check.checked)return;status.hidden=false;button.textContent='Design checked';button.disabled=true;};}
  }
  paint(); dialog.onclose=()=>{dialog.remove();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});};dialog.onclick=e=>{if(e.target===dialog)dialog.close();};dialog.showModal();
}
