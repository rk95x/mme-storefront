import {retainPreparationFailure} from './preparation-failure.mjs';
import {installLivePersonalisation} from './live-personalisation.mjs';
import {mountSelectedCinematic} from './selected-cinematic.mjs';
import {cinematicColours} from './cinematic-colours.mjs';
import {customerPrice} from './customer-price.mjs';
import {normaliseEditorWording,editorWordingMode,wordingProblem,customerViewerError} from './customer-wording.mjs';
import {renderLog} from './render-log.mjs';
import {createSelectedStartupSignal} from './selected-startup-signal.mjs';
import {selectedViewer} from './selected-viewer.mjs';

import {showShare} from './share-ui.js';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options=(rows,value,label=x=>x.name||x.label||x.id)=>rows.map(x=>`<option value="${escape(x.id)}" ${x.id===value?'selected':''}>${escape(label(x))}</option>`).join('');
const identity=c=>JSON.stringify(['productId','sizeId','number','address','face','back','fixing','scene','profile','version'].map(k=>[k,c[k]]));
export function openSelectedEditor({dialog,root,product,config,adapter,photograph,price,sizeGuide,onClose,interest,position,getState,isCurrent,cinematicFinish,onColoursChanged}){
 if(typeof isCurrent!=='function')throw Error('Selected editor requires an app-owned current-editor lease');
 dialog.classList.add('selected-editor');
 const startup=createSelectedStartupSignal({readState:()=>selectedViewer.snapshot()});
 let ui=null,transitionURL=null,transitionCanvas=null,changingGeometry=false,preparationFailed=false;
 let current=normaliseEditorWording(product,config),ready=null,request=0,closed=false,saving=false,photoVisible=false,materialPending=false,closing3D=false,closePromise=null;
 const mode=editorWordingMode(product,current);const updatePrice=()=>{const el=dialog.querySelector('.editor-price');if(el)el.textContent=customerPrice();};
 const track=type=>interest.track(type,product.id,position);
 const chosenOptions=()=>({front:current.face,back:current.back,size:current.sizeId,fixing:current.fixing});
 dialog.innerHTML=`<button class="dialog-close" aria-label="Close sign editor">×</button><div class="editor-photo"><img id="editor-image" src="${escape(photograph)}" alt="${escape(product.name)} catalogue photograph"><span id="editor-image-label">Design photograph</span><div id="browser-3d-slot"></div></div><section class="editor-settings"><button class="editor-back text-link" type="button">← Back to collection</button><p class="eyebrow">MAKE IT YOURS</p><h2>${escape(product.name)}</h2><p class="editor-price">${escape(price)}</p><p id="viewer-status" role="status" aria-live="polite">Preparing your personalised sign…</p><form id="config-form"><div class="editor-fields"><label ${mode==='HOUSE_NAME_ONLY'?'hidden':''}>House number<input name="number" value="${escape(current.number)}" maxlength="12" ${mode!=='HOUSE_NAME_ONLY'?'required':'disabled'}></label><label ${mode==='NUMBER_ONLY'?'hidden':''}>${mode==='HOUSE_NAME_ONLY'?'House name':'Street name'}<input name="address" value="${escape(current.address)}" maxlength="80" ${mode!=='NUMBER_ONLY'?'required':'disabled'}></label></div><fieldset><legend>Front colour</legend><div class="swatches">${product.face.map(m=>`<button type="button" class="swatch ${m.id===current.face?'chosen':''}" data-face="${escape(m.id)}" aria-label="Front ${escape(m.name)}" aria-pressed="${m.id===current.face}" title="${escape(m.name)}" style="--swatch:${escape(m.colour)}"></button>`).join('')}</div><input name="face" type="hidden" value="${escape(current.face)}"></fieldset><div class="editor-fields"><label>Backing colour<select name="back">${options(product.back.filter(m=>m.id!==current.face&&product.pairs[current.face]?.includes(m.id)),current.back)}</select></label><label>Size<select name="sizeId">${options(product.sizes,current.sizeId)}</select></label></div><label>Fixing<select name="fixing">${options([...new Set([...product.fixings,current.fixing])].map(id=>({id})),current.fixing,x=>x.id==='ADHESIVE'?'Adhesive fixing':'Raised standoff fixing')}</select></label><input type="hidden" name="scene" value="${escape(current.scene)}"><p id="size-guidance">${escape(sizeGuide(current))}</p><button class="primary" type="submit">Update your 3D sign ↗</button></form><div class="selected-purchase"><button class="primary" id="basket-handoff" type="button" disabled>Add to basket ↗</button><button class="secondary" id="save-reveal" type="button" disabled>Save this design</button><button class="secondary" id="share-sign" type="button" disabled>Share this design</button></div><form id="save-selected-form" hidden><label>Email for your private 30-day recovery link<input type="email" name="email" autocomplete="email" maxlength="254" required></label><button class="primary" type="submit">Send my saved design</button></form><p id="selected-result" role="status"></p></section>`;
 const form=dialog.querySelector('#config-form'),slot=dialog.querySelector('#browser-3d-slot'),status=dialog.querySelector('#viewer-status'),image=dialog.querySelector('#editor-image'),result=dialog.querySelector('#selected-result');
 let readyNoticeTimer,cinematic=null,firstPreparation=true;
 status.classList.add('selected-viewer-notice');dialog.querySelector('.editor-photo').append(status);
 const clearNotice=()=>{clearTimeout(readyNoticeTimer);status.hidden=false;status.dataset.state='message';slot.removeAttribute('aria-busy');};
 const liveBasket=document.createElement('button');liveBasket.type='button';liveBasket.id='live-basket-handoff';liveBasket.className='selected-live-basket primary';liveBasket.textContent='Add to basket';liveBasket.disabled=true;liveBasket.onclick=()=>dialog.querySelector('#basket-handoff').click();dialog.querySelector('.editor-photo').append(liveBasket);
 const values=()=>normaliseEditorWording(product,{...current,...Object.fromEntries(new FormData(form))});
 function buttons(){if(closed||!isCurrent())return;const busy=saving||closing3D||materialPending||changingGeometry||dialog.classList.contains('live-3d-loading');for(const id of ['basket-handoff','live-basket-handoff','save-reveal','share-sign'])dialog.querySelector('#'+id).disabled=busy||!ready||identity(values())!==identity(current);ui?.refresh({ready:!!ready,busy,failed:preparationFailed});}
 // Viewer finish buttons confirm through onColours. Block commerce from intent
 // until that acknowledgement; an in-flight finish must not save the old pair.
 const materialIntent=e=>{if(status.dataset.state==='ready')status.hidden=true;const b=e.target?.closest?.('button[data-mode],button[data-material-role]');if(!b||!slot.contains(b)||b.disabled||b.getAttribute('aria-pressed')==='true')return;if(saving){e.preventDefault();e.stopImmediatePropagation();return;}materialPending=true;buttons();};
 slot.addEventListener('click',materialIntent,true);
 function releaseTransition(){if(transitionURL){URL.revokeObjectURL(transitionURL);image.removeAttribute('src');}transitionURL=null;if(transitionCanvas){transitionCanvas.width=0;transitionCanvas.height=0;transitionCanvas.remove();transitionCanvas=null;}}
 function retainFrame(blob){releaseTransition();transitionURL=URL.createObjectURL(blob);image.src=transitionURL;dialog.querySelector('#editor-image-label').textContent='Your personalised sign';}
 function retainDisplayedFrame(){
  // A single disposable Canvas2D display copy, not a renderer or manufacturing receipt.
  // No PNG encoding, geometry audit, texture creation or additional WebGL context.
  const source=slot.querySelector('iframe')?.contentDocument?.querySelector('#mme-live-canvas');
  if(!source?.width||!source?.height)throw Error('Your current sign image is not ready.');
  releaseTransition();transitionCanvas=document.createElement('canvas');transitionCanvas.id='editor-transition-frame';transitionCanvas.setAttribute('role','img');transitionCanvas.setAttribute('aria-label','Your personalised sign while its changes are prepared');
  transitionCanvas.width=source.width;transitionCanvas.height=source.height;
  try{const context=transitionCanvas.getContext('2d');if(!context)throw Error('Your current sign image could not be retained.');context.drawImage(source,0,0);image.after(transitionCanvas);image.hidden=true;}catch(error){releaseTransition();throw error;}
 }
 function showExample(){clearNotice();slot.hidden=true;image.hidden=!!transitionCanvas;dialog.classList.remove('live-3d-open','live-3d-loading');}
 async function enter(){
  if(saving||closing3D||closed||materialPending||changingGeometry)return;const next=values(),problem=wordingProblem(product,next);if(problem){status.hidden=false;status.dataset.state='message';status.textContent=problem;buttons();return;}if(ready&&identity(next)===identity(current)){ui?.committed();return;}const mine=++request;
  if(ready){changingGeometry=true;buttons();try{retainDisplayedFrame();}catch(error){if(!closed&&mine===request){status.hidden=false;status.textContent=customerViewerError(error);}return;}finally{changingGeometry=false;buttons();}}
  if(closed||mine!==request)return;materialPending=false;preparationFailed=false;ready=null;current=adapter.setSelection(product.id,next);onColoursChanged?.(current);photoVisible=false;
  interest.track('options',product.id,position,chosenOptions());dialog.querySelector('#size-guidance').textContent=sizeGuide(current);updatePrice();
  slot.hidden=false;image.hidden=!!transitionCanvas;dialog.classList.add('live-3d-loading');clearNotice();status.dataset.state='loading';slot.setAttribute('aria-busy','true');status.textContent='Preparing your interactive 3D sign';buttons();
  const startupAttempt=startup.enter(product.id);
  const presentReadyNotice=()=>{if(closed||mine!==request)return;status.hidden=false;status.dataset.state='ready';status.textContent='Your 3D sign is ready — tilt or drag to explore';readyNoticeTimer=setTimeout(()=>{if(!closed&&mine===request&&dialog.classList.contains('live-3d-open'))status.hidden=true;},2500);};
  if(firstPreparation){firstPreparation=false;cinematic=mountSelectedCinematic({dialog,config:structuredClone(current),finish:cinematicFinish||'sage-gold',palette:cinematicColours(product,current),onHandoff:()=>{slot.inert=false;presentReadyNotice();}});slot.inert=true;}

  try{const opened=await selectedViewer.enter(current,slot,{onPreparationAdmitted:()=>cinematic?.prepare(),onProgress:()=>{cinematic?.prepare();},onFailure:message=>{if(mine===request){startup.failed(startupAttempt);cinematic?.fail(Error(message));materialPending=false;ready=null;preparationFailed=true;showExample();status.textContent=customerViewerError(message);buttons();}},onColours:next=>{
   if(closed||mine!==request)return;materialPending=false;current={...current,face:next.face,back:next.back};form.elements.face.value=current.face;
   form.elements.back.innerHTML=options(product.back.filter(m=>m.id!==current.face&&product.pairs[current.face]?.includes(m.id)),current.back);
   for(const b of form.querySelectorAll('[data-face]')){b.classList.toggle('chosen',b.dataset.face===current.face);b.setAttribute('aria-pressed',String(b.dataset.face===current.face));}
   adapter.setSelection(product.id,current);onColoursChanged?.(current);updatePrice();interest.track('options',product.id,position,chosenOptions());buttons();
  }});
   if(closed||mine!==request)return;ready=opened.readiness;startup.ready(startupAttempt,ready);image.hidden=true;releaseTransition();image.removeAttribute('src');ui?.committed();dialog.classList.remove('live-3d-loading');dialog.classList.add('live-3d-open');clearNotice();track('interactive');buttons();if(cinematic&&['playing','waiting'].includes(cinematic.snapshot().state)){cinematic.ready(ready);}else presentReadyNotice();
  }catch(error){if(closed||mine!==request)return;startup.failed(startupAttempt);cinematic?.fail(error);preparationFailed=true;showExample();status.textContent=customerViewerError(error);buttons();}
 }
 form.onsubmit=e=>{e.preventDefault();void enter();};form.oninput=()=>buttons();
 for(const b of form.querySelectorAll('[data-face]'))b.onclick=()=>{if(saving)return;form.elements.face.value=b.dataset.face;form.elements.back.innerHTML=options(product.back.filter(m=>m.id!==b.dataset.face&&product.pairs[b.dataset.face]?.includes(m.id)),form.elements.back.value);for(const x of form.querySelectorAll('[data-face]')){x.classList.toggle('chosen',x===b);x.setAttribute('aria-pressed',String(x===b));}form.requestSubmit();};

 async function prepareReceipt(){
  if(materialPending||!ready||identity(values())!==identity(current))throw Error('Review your current choices in 3D before saving.');
  const proof=await selectedViewer.verifyCurrentGeometry();if(identity(proof.configuration)!==identity(current))throw Error('Your choices changed. Reopen the current sign.');
  const captured=await renderLog.span('basket.capture.current-and-own-bytes',()=>selectedViewer.captureCurrentFrame());
  // Obtain the validated capsule while its existing worker still owns it.
  // Only the small save identity survives normal terminal cleanup.
  const saveAuthority=await renderLog.span('basket.canonical.reuse-existing-worker',()=>adapter.prepareSelectedSaveAuthority(current,proof.geometryHash));
  retainFrame(captured.blob);request++;startup.close();await selectedViewer.close();showExample();status.hidden=false;status.dataset.state='saving';status.textContent='Saving the exact design you reviewed…';
  // Reuse the actual displayed 3D image, truthfully identified as a live capture.
  // The existing save path still independently validates canonical geometry,
  // ownership, materials and revisions; no client pixels authorise manufacture.
  const item=await renderLog.span('basket.capture.encode-and-bind',()=>adapter.prepareSelectedReceipt(product.id,current,proof.geometryHash,captured,saveAuthority));
  if(closed)throw Error('The editor closed before saving.');
  releaseTransition();image.src=item.asset;dialog.querySelector('#editor-image-label').textContent='Your personalised sign';return item;
 }
 async function action(kind,email){
  if(saving||closing3D||closed)return;if(materialPending){result.textContent='Wait for your selected finish to appear before saving.';return;}saving=true;buttons();form.inert=true;slot.inert=true;
  try{await prepareReceipt();if(kind==='basket'){
    await adapter.addToBasket({productId:product.id,isCurrent:()=>!closed,beforeNavigate:async record=>{void interest.attribute(record.id,product.id,position);track('basket');void interest.flush();}});
   }else if(kind==='save'){
    const record=await adapter.save(product.id);if(closed)return;await interest.attribute(record.id,product.id,position);if(closed)return;await adapter.emailDesign(record.id,email);if(!closed)result.textContent='Your design is saved. Check your email for the private recovery link, valid for 30 days.';
   }else{await showShare({api:adapter.api,prepareItems:adapter.shareItems,state:await adapter.session(),selected:product.id,root});}
  }catch(error){retainPreparationFailure(error,'basket.save',slot.querySelector('iframe'));if(!closed){const message=kind==='basket'?'Your sign was not added to the basket. Your choices are retained. Try 3D again to retry saving.':kind==='share'?'We could not create your share link. Your choices are retained. Please try again.':'Your recovery email could not be confirmed. Your choices are retained. Please try again.';result.textContent=message;status.hidden=false;status.dataset.state='error';status.textContent=message;}}finally{if(!closed){saving=false;form.inert=false;slot.inert=false;ready=null;photoVisible=true;preparationFailed=kind==='basket';buttons();if(kind!=='basket')void enter();}}
 }
 dialog.querySelector('#basket-handoff').onclick=()=>void action('basket');dialog.querySelector('#share-sign').onclick=()=>void action('share');
 dialog.querySelector('#save-reveal').onclick=()=>{dialog.querySelector('#save-selected-form').hidden=false;dialog.querySelector('#save-selected-form input').focus();};
 dialog.querySelector('#save-selected-form').onsubmit=e=>{e.preventDefault();void action('save',e.currentTarget.elements.email.value.trim());};
 const fit=()=>{const v=window.visualViewport;dialog.style.setProperty('--editor-height',(v?.height||innerHeight)+'px');dialog.style.setProperty('--editor-top',(v?.offsetTop||0)+'px');};
 window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit);fit();
 const close=()=>{
  if(closePromise)return closePromise;
  clearTimeout(readyNoticeTimer);ui?.dispose();releaseTransition();cinematic?.dispose();cinematic=null;closed=true;request++;slot.removeEventListener('click',materialIntent,true);startup.close();
  closePromise=(async()=>{
   try{await selectedViewer.close();}
   catch(error){status.textContent='3D cleanup failed. Reload before opening another sign.';throw error;}
   finally{window.visualViewport?.removeEventListener('resize',fit);window.visualViewport?.removeEventListener('scroll',fit);}
   // The app owns this lease. A retired editor cannot clear replacement state.
   if(isCurrent()){adapter.endSelection();dialog.classList.remove('live-3d-open','live-3d-loading','selected-editor');track('returned');if(dialog.open){dialog.onclose=null;dialog.close();}onClose();}
  })();return closePromise;
 };
 // Native close events cannot consume a Promise; explicit app close() joins it.
 const requestClose=()=>{void close().then(()=>{if(dialog.open){dialog.onclose=null;dialog.close();}}).catch(()=>{});};
 dialog.onclose=()=>{void close().catch(()=>{});};dialog.oncancel=e=>{e.preventDefault();requestClose();};
 dialog.querySelector('.dialog-close').onclick=requestClose;dialog.querySelector('.editor-back').onclick=requestClose;
 // Only an actual backdrop gesture closes the editor; empty dialog padding does not.
 const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 let backdropDown=false;dialog.onpointerdown=e=>{backdropDown=outside(e);};dialog.onclick=e=>{if(backdropDown&&outside(e))requestClose();backdropDown=false;};

 ui=installLivePersonalisation({dialog,form,product,price:()=>customerPrice(current),getCurrent:()=>current,onApply:enter,onRetry:enter,onDiscard:buttons});buttons();
 track('selected');dialog.showModal();void enter();return {close,refresh(){buttons();}};
}
