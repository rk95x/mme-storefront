import {storeHeaderMarkup} from './store-header.mjs';
// Local presentation overlay. The captured renderer files remain byte-for-byte intact.
import {rendererLifecycleSource} from './renderer-lifecycle-source.mjs';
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
  source = source.replace("from './locked-viewer.js'", "from '/product-renderer/weekend/locked-viewer.js'");
  source = "import {storefrontMarkup,bindStorefront,designStepMarkup,detailsMarkup,setChosenFinish} from './shopfront.mjs';\n" + source;
  source = "import {productPageMarkup,mountProductPage,syncProductPage,bindPreviewBasket} from './product-page.mjs';\n" + source;
  source = replaceOnce(source, "const journeyKey='mme-customer-journey-v1';", "const journeyKey='mme-shopfront-journey-v1';");
  source = replaceOnce(source, 'const prior=adapter.previousJourney?.();', 'const prior=null;');
  source = replaceOnce(source, ' const data=await loadCatalogue();', ' let stopShop=null;\n const data=await loadCatalogue();');
  source = replaceOnce(source, 'function leaveSurface(){', 'function leaveSurface(){stopShop?.();stopShop=null;');
  source = replaceBetween(source, ' const header=()=>', ' const footer=()=>', ` const header=()=>${JSON.stringify(storeHeaderMarkup({local:true,ownerReview:true}))};\n`);
  source = replaceBetween(source, ' const footer=()=>', ' function shell(content)', ` const footer=()=>\`<footer class="site-footer shop-footer"><div class="shop-footer-brand"><span class="brand-mark">mme<span class="brand-dot">.</span></span><p>A little detail.<br>A proper welcome.</p></div><div><strong>MADE FOR YOUR HOME</strong><p>Personalised house signs.<br>Thoughtful details. Entirely yours.</p></div><div><strong>GOOD TO KNOW</strong><a href="mailto:info@mmesales.co.uk">info@mmesales.co.uk</a><a href="/testing/privacy/">Privacy choices</a><span class="shop-preview-note">Local design preview · Test prices<br>Checkout is not connected.</span></div></footer>\`;
`);
  source = replaceOnce(source,
    "root.querySelector('.collection-link').onclick=e=>{e.preventDefault();catalogue()};",
    "root.querySelector('.collection-link').onclick=e=>{e.preventDefault();landing();root.querySelector('[data-category=all]')?.click();root.querySelector('#shop-designs')?.scrollIntoView()};root.querySelectorAll('[data-shop-category]').forEach(link=>link.onclick=e=>{e.preventDefault();landing();root.querySelector('[data-category=\"'+link.dataset.shopCategory+'\"]')?.click();root.querySelector('#shop-designs')?.scrollIntoView()});root.querySelector('[data-shop-section]')?.addEventListener('click',e=>{e.preventDefault();landing();root.querySelector('#how-it-works')?.scrollIntoView()});");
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
  source = replaceOnce(source, 'root.querySelector(\'.review-open\').onclick=showReview;', "bindPreviewBasket(root);root.querySelector('.review-open').onclick=showReview;");
  source = replaceBetween(source, ' const f=p.face.find(m=>m.id===c.face);d.innerHTML=', "\n d.querySelector('.editor-photo').append", " d.innerHTML=productPageMarkup({p,c,wordingMode,price:configPrice(p,c),image:displayImage(p),number:state.number,address:state.address});");
  source = replaceOnce(source, 'displayedDialogAsset=asset;d.querySelector', 'if(asset)displayedDialogAsset=asset;d.querySelector');
  source = replaceOnce(source, "d.showModal();recordStep('editor',false,pid);updateEditor();", "d.showModal();mountProductPage(d,{product:p,getItem:()=>state.items[pid],getAccepted:currentChoiceMatches,amountMinor:customerTestTerms.amountMinor,previewOnly:config=>browserPreviewOnly(config)||p.publication?.purchasable===false,formatPrice:values=>configPrice(p,values),beforeLeave:()=>closeBrowser3D()});recordStep('editor',false,pid);updateEditor();");
  source = replaceOnce(source, "if(dirty)return;", "syncProductPage(d);if(dirty)return;");
  source = replaceOnce(source, "d.querySelector('#editor-image-label').textContent=d.querySelector('.product-photo-status').textContent;", "d.querySelector('#editor-image-label').textContent='Your personalised sign · on a wall';");
  source = source.replace('Interactive 3D ready. Drag or use phone motion. Slow on some iPhones.', 'Your personalised sign is ready to explore.');
  source = replaceOnce(source,"if(item.status==='READY'&&!currentStandalonePreview(item,standaloneStyleHash)&&productPhotos?.view==='primary')", "if(item.status==='READY'&&!accepted&&!currentStandalonePreview(item,standaloneStyleHash)&&productPhotos?.view==='primary')");
  source = replaceOnce(source, "const onJourneyPop=e=>{void restoreStep(e.state?.mmeJourney||{step:'landing'});};", "const onJourneyPop=async e=>{try{await closeBrowser3D();await restoreStep(e.state?.mmeJourney||{step:'landing'});}catch{toast('Please reload before opening another 3D sign.');}};");
  source = replaceOnce(source,"<strong>GOOD TO KNOW</strong>", "<strong>GOOD TO KNOW</strong><a href=\"/weekend/products/\">Browse all house sign designs</a>");
  source = replaceOnce(source,"}else{const target={id:journey.id,step:journey.step,product:journey.product};", "}else if(entry.has('browse')){landing();const category=entry.get('category');if(['all','numbers','names'].includes(category))root.querySelector('[data-category=\"'+category+'\"]')?.click();if(location.hash)requestAnimationFrame(()=>root.querySelector(location.hash==='#how-it-works'?'#how-it-works':'#shop-designs')?.scrollIntoView());const clean=new URL(location.href);clean.searchParams.delete('browse');clean.searchParams.delete('category');history.replaceState(history.state,'',clean);}else if(entry.has('product')&&products.has(entry.get('product'))&&showroomEnabled(entry.get('product'))){const p=products.get(entry.get('product'));journey.draft.productId=p.id;journey.draft.starterColourway=['sage-gold','anthracite-silver'].includes(entry.get('finish'))?entry.get('finish'):'sage-gold';journey.draft.selection={location:p.family==='CAR'?'CARAVAN':'HOUSE',wordingType:p.modes[0]};journey.committed=false;saveJourney();opening();const clean=new URL(location.href);clean.searchParams.delete('product');clean.searchParams.delete('finish');history.replaceState(history.state,'',clean);}else{const target={id:journey.id,step:journey.step,product:journey.product};");
  return source;
}

export function storefrontBrowserStills(source) {
  source="import {renderLog} from '/product-renderer/weekend/render-log.mjs';\n"+source;
  source=replaceOnce(source, "from './locked-viewer.js'", "from '/product-renderer/weekend/locked-viewer.js'");
  return replaceBetween(source,'export async function openBrowser3D(', 'export function cachedBrowserExample',rendererLifecycleSource);
}

export function storefrontPhotoController(source) {
  return replaceOnce(source,
    "url=standalone?item.asset:generic.url;acceptedAsset=standalone?item.asset:null;\n    label=standalone?'Your personalised product photograph':'Example product · '+generic.finishLabel;",
    "const matching=standalone||item.status==='READY'&&!!item.asset;url=matching?item.asset:generic.url;acceptedAsset=matching?item.asset:null;\n    label=standalone?'Your personalised product photograph':matching?'Your personalised sign on a wall':'Example product · '+generic.finishLabel;");
}

// Presentation overlay only: the pinned geometry and material recipes stay intact.
export function storefrontRenderer(relative,data) {
  if(relative!=='product-renderer/mobile-adaptive-v032/live-adapter.js')return data;
  let source=data.toString('utf8');
  source=replaceOnce(source,'vec3 background=vec3(236.,235.,233.)/255.;','vec3 background=vec3(250.,249.,246.)/255.;');
  source=replaceOnce(source,'background+=.012*max(0.,1.-length((screenUV-vec2(.38,.66))*2.));','// The studio backdrop matches the storefront exactly.');
  source=replaceOnce(source,'vec3 visibility=vec3(1.-.27*coverage);','vec3 visibility=vec3(1.-.18*coverage);');
  return Buffer.from(source);
}
