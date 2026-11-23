import {escapeHTML as e} from './product-copy.mjs';
const mm=value=>new Intl.NumberFormat('en-GB',{maximumFractionDigits:0}).format(value);
export function sizeDimensions(size){
  const width=Number(size.widthMm??size.widthUm/1000),height=Number(size.heightMm??size.heightUm/1000);
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('Missing size-guide dimensions: '+size.id);
  return {width,height};
}
function plaque(p,width,height){
  if(/ROUND/.test(p.id))return `<ellipse cx="${width/2}" cy="${height/2}" rx="${width/2}" ry="${height/2}"/>`;
  if(/ARCH/.test(p.id)||p.id==='arch-house'){const rise=Math.min(height*.42,width*.3);return `<path d="M0 ${rise}Q${width/2} ${-rise*.8} ${width} ${rise}V${height}H0Z"/>`;}
  return `<rect width="${width}" height="${height}" rx="${/CAPSULE/.test(p.id)?height/2:Math.min(width,height)*.05}"/>`;
}
export function sizeGuideMarkup(p,selected=p.example?.config?.sizeId){
  const group='guide-'+p.id.toLowerCase().replace(/[^a-z0-9-]/g,'-');
  if(!p.sizes.some(size=>size.id===selected))selected=p.sizes[0].id;
  return `<section class="product-size-guide" aria-label="Size comparison for ${e(p.name)}"><p class="guide-intro">Picture it beside your door. Select a size to compare its proportions.</p><fieldset class="size-guide-picker"><legend>Compare sizes</legend>${p.sizes.map((s,i)=>`<input class="guide-size-input" type="radio" id="${group}-${i}" name="${group}" value="${i}" data-guide-size="${e(s.id)}" ${s.id===(selected||p.sizes[0].id)?'checked':''}><label for="${group}-${i}">${e(s.label)}</label>`).join('')}<div class="size-guide-views">${p.sizes.map((s,i)=>{
    const {width,height}=sizeDimensions(s);
    return `<figure data-size-view="${i}"><svg viewBox="0 0 1800 2250" role="img" aria-label="${e(s.label)} sign shown to relative scale beside an illustrative 900 by 2100 millimetre doorway"><path fill="#eee9e6" d="M0 0h1800v2250H0z"/><path fill="#faf9f6" d="M90 90h1020v2160H90z"/><rect x="150" y="150" width="900" height="2100" rx="6" fill="#d9d4d0"/><rect x="190" y="190" width="820" height="2020" rx="4" fill="#ebe5e1" stroke="#c5bcb7" stroke-width="7"/><path d="M260 310h680v650H260zm0 800h680v940H260z" fill="none" stroke="#c5bcb7" stroke-width="7"/><circle cx="924" cy="1145" r="22" fill="#9c9490"/><path d="M920 1145h-115" stroke="#9c9490" stroke-width="16" stroke-linecap="round"/><g transform="translate(1160 1000)" fill="#9ca689" stroke="#7d8975" stroke-width="5">${plaque(p,width,height)}</g><path d="M100 2240h1600" stroke="#c9c0bb" stroke-width="9"/></svg><figcaption><strong>${e(s.label)}</strong><span>Approx. ${mm(width)} mm wide × ${mm(height)} mm high</span>${s.faceWidthMm?'<small>Overall dimensions, including the backing.</small>':''}</figcaption></figure>`;
  }).join('')}</div></fieldset><p class="guide-scale-note">Illustration uses a 900 × 2100 mm doorway for reference. Shape and placement are illustrative; this is not life-size on your screen. Measure your space before choosing.</p></section>`;
}
const fixingSvg=type=>`<svg viewBox="0 0 300 150" role="img" aria-label="${type==='ADHESIVE'?'Adhesive fixing holds the sign close to the wall':'Standoff fixing holds the sign away from the wall'}"><path fill="#e6dfd9" d="M22 10h68v130H22z"/><path d="M90 10v130" stroke="#b9ada6" stroke-width="3"/>${type==='ADHESIVE'?'<path fill="#cbbec4" d="M96 33h10v84H96z"/><path fill="#b5b7a9" d="M108 20h10v110h-10z"/><path fill="#8d9c7d" d="M120 20h15v110h-15z"/>':'<path d="M75 75h81" stroke="#aaa6a4" stroke-width="12"/><path fill="#b5b7a9" d="M145 20h10v110h-10z"/><path fill="#8d9c7d" d="M157 20h15v110h-15z"/><ellipse cx="178" cy="75" rx="10" ry="16" fill="#c0bcb9" stroke="#96908d"/>'}<text x="35" y="143" font-size="12" fill="#827b82">Wall</text><text x="${type==='ADHESIVE'?110:151}" y="143" font-size="12" fill="#827b82">Sign</text></svg>`;
export function fixingGuideMarkup(p,selected=null){
  const options=[...new Set([...(p.fixings||[]),selected].filter(x=>['ADHESIVE','STANDOFF'].includes(x)))];
  return `<section class="product-fixing-guide" aria-label="Fixing guide for ${e(p.name)}"><p class="guide-intro">The mounting options below are listed for this design. The options in the personaliser depend on your chosen size and finish.</p><div class="fixing-guide-cards">${options.map(type=>`<article class="fixing-guide-card" data-guide-fixing="${type}" ${selected===type?'data-selected="true"':''}>${fixingSvg(type)}<h3>${type==='ADHESIVE'?'Adhesive fixing':'Raised standoff fixing'}</h3><p>${type==='ADHESIVE'?'A close-fitting finish without drilling the sign into place. Check that your surface is suitable for the adhesive supplied; a clean, dry, smooth surface is usually needed.':'A raised finish with a gap behind the sign. Fitting uses drilled holes and standoffs; choose wall plugs and screws suitable for your mounting surface.'}</p></article>`).join('')}</div><div class="guide-in-box"><h3>Your sign & mounting choice</h3><p>Your order includes your personalised acrylic sign with the fixing option you select. Check the selected option and follow the fitting instructions supplied. The diagrams illustrate the mounting method, not the exact hardware or spacing.</p></div></section>`;
}
const previousGuideSize=new WeakMap();
export function syncProductGuides(root,config){
  if(previousGuideSize.get(root)!==config.sizeId){const input=[...root.querySelectorAll('[data-guide-size]')].find(el=>el.dataset.guideSize===config.sizeId);if(input)input.checked=true;previousGuideSize.set(root,config.sizeId);}
  root.querySelectorAll('[data-guide-fixing]').forEach(el=>el.dataset.selected=String(el.dataset.guideFixing===config.fixing));
}
