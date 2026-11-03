// Local presentation overlay. The captured renderer files remain byte-for-byte intact.
function replaceOnce(source, before, after) {
  if (!source.includes(before)) throw new Error('Snapshot integration anchor missing: ' + before.slice(0, 90));
  return source.replace(before, after);
}
function replaceBetween(source, start, end, value) {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Snapshot integration boundary missing');
  return source.slice(0, a) + value + source.slice(b);
}

export function storefrontAdapter(source) {
  source = replaceOnce(source,
    "async start(number,address,starterColourway,selection={location:'HOUSE',wordingType:'NUMBER_AND_ADDRESS'}){",
    "async start(number,address,starterColourway,selection={location:'HOUSE',wordingType:'NUMBER_AND_ADDRESS'},onlyProduct=null){");
  return replaceOnce(source,
    "const reason=showroomEnabled(p.id)?compatibility(p,selection):",
    "const reason=onlyProduct&&p.id!==onlyProduct?'Choose this design to personalise it.':showroomEnabled(p.id)?compatibility(p,selection):");
}

export function storefrontApp(source) {
  source = source.replace(/\r\n/g, '\n');
  source = "import {storefrontMarkup,bindStorefront,designStepMarkup,detailsMarkup,setChosenFinish} from './shopfront.mjs';\n" + source;
  source = replaceOnce(source, "const journeyKey='mme-customer-journey-v1';", "const journeyKey='mme-shopfront-journey-v1';");
  source = replaceOnce(source, 'const prior=adapter.previousJourney?.();', 'const prior=null;');
  source = replaceOnce(source, ' const data=await loadCatalogue();', ' let stopShop=null;\n const data=await loadCatalogue();');
  source = replaceOnce(source, 'function leaveSurface(){', 'function leaveSurface(){stopShop?.();stopShop=null;');
  source = replaceBetween(source, ' const header=()=>', ' const footer=()=>', ` const header=()=>\`<div class="shop-announcement">A little detail. A proper welcome. <span>Designed & made in Britain</span></div><header class="site-header shop-header"><a class="brand" href="/weekend/" aria-label="MME Direct home"><span class="brand-mark">m<span>m</span>e<span class="brand-dot">.</span></span><span class="brand-caption">DIRECT<br><small>MADE FOR YOUR HOME</small></span></a><nav aria-label="Main navigation"><a href="#shop-designs" class="collection-link">Shop all signs</a><a href="#shop-designs" data-shop-category="numbers">House numbers</a><a href="#shop-designs" data-shop-category="names">House names</a><a href="#how-it-works" data-shop-section="how-it-works">How it works</a></nav><a href="/weekend/checkout/?journey=basket" class="shop-basket" aria-label="Basket"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg><span>Basket</span></a><button class="review-open quiet" aria-label="Open owner review controls" hidden>Owner review</button></header>\`;
`);
  source = replaceBetween(source, ' const footer=()=>', ' function shell(content)', ` const footer=()=>\`<footer class="site-footer shop-footer"><div class="shop-footer-brand"><span class="brand-mark">mme<span class="brand-dot">.</span></span><p>A little detail.<br>A proper welcome.</p></div><div><strong>MADE FOR YOUR HOME</strong><p>Personalised house signs.<br>Thoughtful details. Entirely yours.</p></div><div><strong>GOOD TO KNOW</strong><a href="/testing/privacy/">Privacy choices</a><span class="shop-preview-note">Local design preview · Test prices<br>Checkout is not connected.</span></div></footer>\`;
`);
  source = replaceOnce(source,
    "root.querySelector('.collection-link').onclick=e=>{e.preventDefault();catalogue()};",
    "root.querySelector('.collection-link').onclick=e=>{e.preventDefault();landing();root.querySelector('#shop-designs')?.scrollIntoView()};root.querySelectorAll('[data-shop-category]').forEach(link=>link.onclick=e=>{e.preventDefault();landing();root.querySelector('[data-category=\"'+link.dataset.shopCategory+'\"]')?.click();root.querySelector('#shop-designs')?.scrollIntoView()});root.querySelector('[data-shop-section]')?.addEventListener('click',e=>{e.preventDefault();landing();root.querySelector('#how-it-works')?.scrollIntoView()});");
  source = replaceBetween(source, ' function renderLanding(){', ' function renderOpening(){', ` function renderLanding(){
  page='landing';intro?.stop();observer?.disconnect();nearObserver?.disconnect();
  const items=catalogueOrder(all.filter(p=>p.example&&showroomEnabled(p.id)));
  shell(storefrontMarkup(items));
  stopShop=bindStorefront(root,items,(p,finish)=>{journey.draft.productId=p.id;journey.draft.starterColourway=finish||'sage-gold';journey.draft.selection={location:p.family==='CAR'?'CARAVAN':'HOUSE',wordingType:p.modes.includes(journey.draft.selection.wordingType)?journey.draft.selection.wordingType:p.modes[0]};saveJourney();opening();});
  window.scrollTo(0,0);
 }
`);
  source = replaceBetween(source, ' function renderOpening(){', ' function renderWelcome(){', ` function renderOpening(){
  const product=products.get(journey.draft.productId);
  if(!product){landing();return;}
  page='selection';intro?.stop();observer?.disconnect();nearObserver?.disconnect();
  shell(designStepMarkup(product,selection,journey.draft));
  root.querySelector('#back-to-designs').onclick=()=>{landing();root.querySelector('#shop-designs')?.scrollIntoView()};
  const form=root.querySelector('#selection-form');
  form.onsubmit=e=>{e.preventDefault();selection=Object.fromEntries(new FormData(form));journey.draft.selection={...selection};saveJourney();welcome();};
  window.scrollTo(0,0);
 }
 function renderChosenDetails(){
  const product=products.get(journey.draft.productId);
  if(!product){landing();return;}
  page='welcome';intro?.stop();observer?.disconnect();nearObserver?.disconnect();
  shell(detailsMarkup(product,journey.draft));
  root.querySelector('#back-to-wording').onclick=opening;
  const form=root.querySelector('#address-form'),status=root.querySelector('#personalise-status');
  form.querySelectorAll('[name=starter]').forEach(input=>input.onchange=()=>{
   journey.draft.starterColourway=input.value;saveJourney();
   setChosenFinish(root,product,input.value);
  });
  form.onsubmit=async e=>{
   e.preventDefault();captureDraft();
   const values=new FormData(form),button=form.querySelector('[type=submit]');
   const number=selection.wordingType==='HOUSE_NAME_ONLY'?'':String(values.get('number')||'').normalize('NFC').trim();
   const address=selection.wordingType==='NUMBER_ONLY'?'':String(values.get('street')||'').normalize('NFC').trim().replace(/\\s+/g,' ');
   if(selection.wordingType!=='HOUSE_NAME_ONLY'&&!number||selection.wordingType!=='NUMBER_ONLY'&&!address){status.textContent='Please add your wording before continuing.';return;}
   const choice=String(values.get('starter')),epoch=++submissionEpoch,surface=surfaceRevision;
   button.disabled=true;button.textContent='Preparing your sign…';status.textContent='We’re checking the fit of your wording. Your chosen design stays the same.';
   try{
    Object.assign(journey.draft,{number,address,starterColourway:choice,selection:{...selection}});saveJourney();
    selectStarter(choice);resetJourneyImages();
    startPromise=adapter.start(number,address,choice,selection,product.id);
    state=await adapter.session();updateState(state);
    const next=await startPromise;
    if(epoch!==submissionEpoch||surface!==surfaceRevision||page!=='welcome')return;
    updateState(next);
    const item=state.items[product.id],eligibility=state.eligibility?.[product.id];
    if(!item||eligibility?.status!=='ELIGIBLE'){
     status.textContent=eligibility?.status==='INCOMPATIBLE'?'That wording does not fit this design. Try shorter wording or choose another design.':'Personalised preview is not available for this design yet. Your wording is kept here; you can go back and explore another design.';
     return;
    }
    journey.committed=true;saveJourney();
    landing();await openEditor(product.id);
   }catch(error){if(epoch===submissionEpoch&&surface===surfaceRevision)status.textContent='We couldn’t prepare your preview. Your details are kept here. Please try again.';}
   finally{if(button.isConnected){button.disabled=false;button.innerHTML='Preview my sign <span>↗</span>';}}
  };
  window.scrollTo(0,0);
 }
`);
  source = replaceOnce(source, ' function renderWelcome(){warmWorkshop();', ' function renderWelcome(){if(journey.draft.productId){renderChosenDetails();return;}warmWorkshop();');
  source = replaceOnce(source, "case 'catalogue':await catalogue();break;", "case 'catalogue':landing();break;");
  source = replaceOnce(source, "     await catalogue();\n     if(target?.step==='editor'", "     if(journey.draft.productId)landing();else await catalogue();\n     if(target?.step==='editor'");
  return source;
}
