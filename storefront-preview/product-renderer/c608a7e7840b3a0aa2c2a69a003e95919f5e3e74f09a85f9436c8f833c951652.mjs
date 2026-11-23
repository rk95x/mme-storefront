// Customer controls only. The selected viewer retains geometry, materials and lifecycle ownership.
export function installLivePersonalisation({dialog,form,product,price,getCurrent,onApply,onRetry,onDiscard}){
 const settings=dialog.querySelector('.editor-settings'),photo=dialog.querySelector('.editor-photo'),basket=dialog.querySelector('#live-basket-handoff');
 dialog.classList.add('unified-personalisation');
 const collection=dialog.querySelector('.dialog-close');collection.textContent='← Collection';collection.setAttribute('aria-label','Return to collection');
 const heading=document.createElement('header');heading.className='live-product-heading';heading.textContent=product.name;photo.append(heading);
 const dock=document.createElement('footer');dock.className='live-shopping-dock';
 const tools=document.createElement('nav');tools.className='live-personalisation-tools';tools.setAttribute('aria-label','Personalise your sign');
 for(const [id,label] of [['colours','Change colour'],['wording','Edit wording'],['size','Size & fixings']]){
  const b=document.createElement('button');b.type='button';b.dataset.livePanel=id;b.textContent=label;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id==='colours'?'live-colour-panel':'live-options-panel');tools.append(b);
 }
 const purchase=document.createElement('div');purchase.className='live-purchase-row';const cost=document.createElement('span');cost.className='live-current-price';cost.setAttribute('aria-live','polite');cost.textContent=price();
 purchase.append(cost,basket);dock.append(tools,purchase);photo.append(dock);
 settings.id='live-options-panel';settings.classList.add('live-options-panel');settings.setAttribute('aria-label','Personalise your sign');settings.hidden=true;settings.inert=true;
 const title=document.createElement('h2');title.id='live-options-title';const panelHead=document.createElement('div');panelHead.className='live-panel-heading';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.className='live-panel-close';panelHead.append(title,cancel);settings.prepend(panelHead);
 settings.setAttribute('aria-labelledby',title.id);
 for(const e of settings.querySelectorAll(':scope > .editor-back,:scope > .eyebrow,:scope > h2,:scope > .editor-price'))e.hidden=true;
 const wording=form.querySelector('.editor-fields');wording.dataset.editGroup='wording';
 const size=form.elements.sizeId.closest('label'),fixing=form.elements.fixing.closest('label');
 const dimensions=document.createElement('div');dimensions.className='live-dimensions';dimensions.dataset.editGroup='size';size.parentElement.before(dimensions);dimensions.append(size,fixing,dialog.querySelector('#size-guidance'));
 // Keep the single existing configuration form as authority; recolouring belongs to its live drawer.
 form.querySelector('fieldset').hidden=true;form.elements.back.closest('label').hidden=true;
 const submit=form.querySelector('[type=submit]');submit.textContent='Apply to sign';submit.classList.add('live-apply');
 const retry=document.createElement('button');retry.type='button';retry.className='live-retry secondary';retry.textContent='Try 3D again';retry.hidden=true;retry.onclick=onRetry;purchase.before(retry);
 const more=document.createElement('details');more.className='live-save-share';const summary=document.createElement('summary');summary.textContent='Save or share';more.append(summary,dialog.querySelector('.selected-purchase'),dialog.querySelector('#save-selected-form'),dialog.querySelector('#selected-result'));settings.append(more);
 dialog.querySelector('#basket-handoff').hidden=true;
 let panel=null;
 const restoreForm=()=>{
  const c=getCurrent();for(const key of ['number','address','sizeId','fixing'])if(form.elements[key])form.elements[key].value=c[key]??'';
 };
 const close=(restore=true)=>{
  if(restore)restoreForm();panel=null;delete dialog.dataset.editPanel;settings.hidden=true;settings.inert=true;
  for(const b of tools.querySelectorAll('[data-live-panel]:not([data-live-panel=colours])'))b.setAttribute('aria-expanded','false');
  if(restore)onDiscard?.();
 };
 const coloursClosed=()=>{const b=dialog.querySelector('.mme-colour-close');if(dialog.querySelector('.mme-colour-drawer[data-open=true]'))b?.click();};
 const show=id=>{
  if(id==='colours'){close();dialog.querySelector('.mme-colour-toggle')?.click();return;}
  coloursClosed();if(panel===id){close();return;}close();panel=id;dialog.dataset.editPanel=id;settings.hidden=false;settings.inert=false;settings.scrollTop=0;
  title.textContent=id==='wording'?'Edit your wording':'Size & fixings';
  for(const group of form.querySelectorAll('[data-edit-group]'))group.hidden=group.dataset.editGroup!==id;
  tools.querySelector('[data-live-panel='+id+']').setAttribute('aria-expanded','true');
  cancel.focus({preventScroll:true});
 };
 for(const b of tools.querySelectorAll('[data-live-panel]'))b.onclick=()=>show(b.dataset.livePanel);
 cancel.onclick=()=>{const id=panel;close();tools.querySelector('[data-live-panel='+id+']')?.focus({preventScroll:true});};
 const onColour=e=>{if(e.detail.open)close();tools.querySelector('[data-live-panel=colours]').setAttribute('aria-expanded',String(e.detail.open));};
 dialog.addEventListener('mme-colour-panel',onColour);
 const key=e=>{if(e.key==='Escape'&&panel){e.preventDefault();e.stopImmediatePropagation();cancel.click();}};dialog.addEventListener('keydown',key,true);
 form.onsubmit=e=>{e.preventDefault();if(form.reportValidity())void onApply();};
 return {
  refresh({ready,busy,failed=false}){const value=price();if(cost.textContent!==value)cost.textContent=value;for(const b of tools.querySelectorAll('button'))if(b.disabled!==(!ready||busy))b.disabled=!ready||busy;submit.disabled=busy;cancel.disabled=busy;retry.hidden=!failed;},
  committed(){close(false);},
  closePanel(){close();coloursClosed();},
  dispose(){dialog.removeEventListener('mme-colour-panel',onColour);dialog.removeEventListener('keydown',key,true);dialog.classList.remove('unified-personalisation');delete dialog.dataset.editPanel;}
 };
}

