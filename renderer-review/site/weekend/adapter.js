import {savePreview,assertCurrentPreview} from './customer-save.mjs';
import {shareThumbnail} from './browser-share-image.js';
import {geometryCall} from './browser-stills/renderer/geometry-client.mjs';
import {fitPersonalised} from './fit-personalised.js';
import {prepareAlternate} from './catalogue-preparation.js';
import {showroomPolicy,showroomEnabled} from './clean-showroom.js';
import {browserStill,browserOffer,browserProduct,cachedBrowserExample,cachedBrowserFit,browserPreviewOnly,browserUsesPriorAuthority} from './browser-stills.js';
import {retainedJob} from './retained-job.js';
import {CompletedPreviews} from './completed-previews.js';
import {loadCatalogue} from './catalogue-data.js';
import {compatibility} from './eligibility.js';
import {starterConfiguration,starterFromRecord,requireStarter} from './starter-colours.js';
import {initialFit} from './initial-fit.js';
import {assertPreviewAvailable} from './preview-availability.js';
import {showroomSaving} from './showroom-save.js';
import {catalogueOrder} from './catalogue-order.js';
import {deliver} from './delivery-retry.js';
import{decodedImage}from'./image-delivery.js';
import{RevealSchedule}from'./scheduler.js';
import {preparationOrder} from './render-order.js';
const data=await loadCatalogue(),products=new Map(data.products.map(p=>[p.id,p])),queue=new RevealSchedule();
const sorted=catalogueOrder([...products.values()]);
const completedPreviews=new CompletedPreviews(),pendingCache=new WeakMap();
const deliveryListeners=new Set();const notifyDelivery=()=>{for(const fn of deliveryListeners){try{fn(snapshot())}catch{}}};let state={number:'5',address:'GOSHAWK COURT',generation:0,items:{},counts:{},review:{history:[],activeCustomers:1,queueLength:0}},active=0,paused=false,submitting=false,serial=0;
const clone=x=>structuredClone(x),same=(a,b)=>JSON.stringify(Object.keys(a).sort().map(k=>[k,a[k]]))===JSON.stringify(Object.keys(b).sort().map(k=>[k,b[k]]));
async function api(path,body){throw Error("Unavailable in this partial acceptance release: saving, sharing, basket, checkout, recovery email and Manager need the isolated backend. Nothing has been saved or ordered.");return deliver('/api/cycles'+path,{method:body?'POST':'GET',headers:body?{'content-type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});}
// Browser-only personalisation has no server session or authenticated identity.
const ensureSession=async()=>null;
void ensureSession().catch(()=>{});
for(const p of products.values())state.items[p.id]={product:p.id,revision:++serial,config:clone(p.defaultConfig),status:'AWAITING_ASSET',message:'Choose your details to personalise this example.'};
let restoredState;try{restoredState=JSON.parse(sessionStorage.getItem('mme-weekend-reveal-state')||'null')}catch{}
let preferredStarter;try{preferredStarter=sessionStorage.getItem('mme-starter-colourway')}catch{}
try{state.starterColourway=starterFromRecord(restoredState||{})||requireStarter(preferredStarter||'sage-gold').id}catch{state.starterColourway='sage-gold'}
for(const p of products.values())state.items[p.id].config=starterConfiguration(p,p.defaultConfig,state.starterColourway);
function rememberStarter(){try{if(state.starterColourway)sessionStorage.setItem('mme-starter-colourway',state.starterColourway)}catch{}}
function restoreStarter(record){state.starterColourway=starterFromRecord(record);rememberStarter();if(state.starterColourway)for(const p of products.values()){const i=state.items[p.id];if(i.status==='AWAITING_ASSET'&&!i.asset&&!i.key)i.config=starterConfiguration(p,p.defaultConfig,state.starterColourway);}}
const snapshot=()=>{state.showroom=saving.status();try{sessionStorage.setItem('mme-weekend-reveal-state',JSON.stringify(state))}catch{}state.counts={};for(const i of (state.catalogueIds||Object.keys(state.items)).map(id=>state.items[id]).filter(Boolean))state.counts[i.status]=(state.counts[i.status]||0)+1;state.review.queueLength=queue.waiting.size;return clone(state)};
async function pump(){if(active>=1||paused||submitting)return;const next=queue.next({interactiveOnly:!!focusedProduct});if(!next)return;active++;const item=state.items[next.product],revision=next.revision,requested=clone(item.config),started=performance.now();let admitted=false,released=false,fallbackRelease=null;const release=()=>{if(!released){released=true;active--;queueMicrotask(pump)}};
 try{submitting=true;item.submittedUtc=Date.now();
 if(browserOffer(requested)){
  item.status='RENDERING';notifyDelivery();
  try{let local;const cachedFit=next.interactive?null:await cachedBrowserFit(requested,item.authorityVersion);const sizes=next.interactive?[requested.sizeId]:[...new Set([cachedFit?.sizeId,requested.sizeId,...(browserProduct(products.get(item.product),requested)?.sizes||[]).map(s=>s.id)].filter(Boolean))];item.geometryAttempts=[];for(const sizeId of sizes){const attempt={...requested,sizeId};try{local=await browserStill(attempt,{authorityVersion:item.authorityVersion,interactive:next.interactive===true,current:()=>state.items[item.product]?.revision===revision});item.config=attempt;item.fitNote='Matching '+sizeId+' mm · '+(attempt.fixing==='ADHESIVE'?'adhesive fixing':'standoff fixing');break}catch(e){item.geometryAttempts.push({sizeId,error:e.message});if(e.browserFailureClass!=='geometry'||next.interactive||sizeId===sizes.at(-1))throw e}}
   if(state.items[item.product]?.revision!==revision)return;
   Object.assign(item,{status:'READY',asset:local.asset,key:undefined,browserPreview:local.browserPreview,browserReceipt:local.receipt,cacheHit:local.cacheHit,measured:true,imageReadyPerformance:performance.now(),imageReadyUtc:Date.now(),imageBytes:local.blob.size,deliverySeconds:(performance.now()-started)/1000,timing:{source:'browser',...local.timing}});
   if(!next.interactive)void prepareAlternate(item.config,()=>state.items[item.product]?.revision===revision);
   return;
  }catch(error){if(state.items[item.product]?.revision!==revision)return;throw error;}
 }
 // Catalogue browsing never submits cloud work. Only an explicit unsupported editor request can do so.
 if(!next.interactive&&!item.key){item.status='AWAITING_ASSET';item.message='Example shown. Open this design to request an unsupported preview.';return;}
 // Provider availability and cloud jobs must never hold the local-render slot.
 item.status='AWAITING_ASSET';item.message='Showing the recorded example while cloud fallback is checked.';notifyDelivery();
 submitting=false;release();fallbackRelease=await fallbackSlot();if(state.items[item.product]?.revision!==revision)return;
 const readiness=await fallbackReadiness();if(state.items[item.product]?.revision!==revision)return;if(!['READY','BUSY'].includes(readiness.state))throw Error(item.browserFailure||'Browser preview unavailable for this selection. The exact cached example remains available; cloud fallback is currently offline.');
 item.status='QUEUED';item.message=undefined;
 if(!item.key)window.__mmeBrowserStills.backendRenderRequests++;
 let job=item.key?await api('/jobs/'+item.key):await api('/render',{config:requested,explicitRequest:true,retry:true,catalogue:true,interactive:next.interactive===true});admitted=true;item.admittedUtc=Date.now();submitting=false;queueMicrotask(pump);const key=job.key;item.key=key;
 job=await retainedJob(job,{read:key=>api('/jobs/'+key),current:()=>state.items[item.product]?.revision===revision,release,onPending:(j,elapsed,error)=>{item.status=j.status==='QUEUED'?'QUEUED':'RENDERING';item.waitingSinceUtc??=Date.now();item.message=error?'Connection interrupted. Your accepted request is retained; reconnecting…':elapsed>=30000?'Waiting for the qualified renderer. Your request is retained.':undefined;}});if(!job)return;
 if(job.status!=='COMPLETED'||!job.imageUrl){const error=Error('This preview did not complete. Retry this design in Make It Yours.');error.retryRender=job.status==='FAILED'&&job.canRetry;throw error;}if(!same(job.config,requested))throw Error('PREVIEW_CONFIGURATION_MISMATCH');
 // Refill the durable queue before downloading the completed photograph.
 item.completedObservedUtc=Date.now();item.timing=job.timing;release();if(state.items[item.product]?.revision!==revision){completedPreviews.rememberReceipt({...job,config:requested});return;}const delivered=await decodedImage(job.imageUrl);
 const readyItem={...item,config:requested};Object.assign(readyItem,{status:'READY',asset:job.imageUrl,key:job.key,cacheHit:job.cacheHit===true,measured:true,imageReadyPerformance:delivered.readyPerformance,imageReadyUtc:delivered.readyUtc,imageDownloadStartedUtc:delivered.downloadStartedUtc,imageBytesReceivedUtc:delivered.bytesReceivedUtc,imageBytes:delivered.bytes,processingSeconds:undefined,queueSeconds:undefined,deliverySeconds:(performance.now()-started)/1000});completedPreviews.remember(readyItem);if(state.items[item.product]?.revision===revision)Object.assign(item,readyItem);
 }catch(e){if(state.items[item.product]?.revision===revision){if(e.retryRender&&(item.workerRetries||0)<1){Object.assign(item,{key:undefined,status:'QUEUED',workerRetries:1,message:'Retrying this image once…'});queue.put(item.product,revision,next.interactive===true);}else Object.assign(item,{status:'FAILED',message:e.message});}}
 finally{fallbackRelease?.();if(!admitted)submitting=false;release();queueMicrotask(notifyDelivery);}
}
function enqueue(p,c,interactive=false,initialWave=false,authorityVersion=undefined){const qualifiedBrowser=browserOffer(c);if(c.productId==='arch-house'&&!qualifiedBrowser)throw Error('Arch 180 uses standoffs; Arch 250 uses adhesive. Arch 300 is held.');if(!qualifiedBrowser)assertPreviewAvailable(c);if(c.face===c.back)throw Error('Choose different front and rear colours.');if(!qualifiedBrowser&&!p.pairs[c.face]?.includes(c.back))throw Error('This material combination is not approved for this design.');if(!qualifiedBrowser&&!p.fixings.includes(c.fixing))throw Error('This fixing is not available for this design.');const r=p.routing;const appearance=r?.appearanceFamily&&(!r.onlyBackings||r.onlyBackings.includes(c.back));c.family=qualifiedBrowser?c.family:appearance?r.appearanceFamily:r?.legacyFamily||c.family;
 if(!qualifiedBrowser&&appearance&&r.adapter.startsWith('shared-adhesive'))c.fixing='ADHESIVE';
 completedPreviews.remember(state.items[p.id]);const cached=interactive&&completedPreviews.find(c);
 const item={product:p.id,config:c,authorityVersion,revision:++serial,status:'QUEUED',recovered:false};state.items[p.id]=item;
 if(cached){const reuseStarted=performance.now(),revision=item.revision;queue.waiting.delete(p.id);item.status='RENDERING';item.message='Loading your exact previous photograph…';const reuse=decodedImage(cached.asset).then(delivered=>{if(state.items[p.id]?.revision!==revision)return;Object.assign(item,cached,{revision,config:c,status:'READY',message:undefined,localReuse:true,cacheHit:true,recovered:false,imageReadyPerformance:performance.now(),imageReadyUtc:Date.now(),deliverySeconds:(performance.now()-reuseStarted)/1000,submittedUtc:undefined,admittedUtc:undefined,completedObservedUtc:undefined,timing:undefined});notifyDelivery();}).catch(()=>{if(state.items[p.id]?.revision!==revision)return;queue.put(p.id,revision,true);void pump();});pendingCache.set(item,reuse);return item;}
 queue.put(p.id,item.revision,interactive,initialWave);void pump();return item;}
const colourChangeEpoch=new Map();
let bridge;
let fallbackTail=Promise.resolve(),readinessValue=null,readinessAt=0,readinessPending=null;
async function fallbackSlot(){const prior=fallbackTail;let unlock;fallbackTail=new Promise(resolve=>{unlock=resolve});await prior;return unlock;}
async function fallbackReadiness(){if(readinessValue&&Date.now()-readinessAt<15000)return readinessValue;return readinessPending??=api('/readiness').then(value=>{readinessValue=value;readinessAt=Date.now();return value}).finally(()=>{readinessPending=null});}

async function save(pid){throw Error("Unavailable in this partial acceptance release: saving, sharing, basket, checkout, recovery email and Manager need the isolated backend. Nothing has been saved or ordered.");await ensureSession();const item=state.items[pid];if(browserPreviewOnly(item?.config))throw Error('This design is available for TEST preview only. Basket and checkout are disabled.');if(item?.status!=='READY')throw Error('Create the matching realistic preview before saving.');bridge??=await import('./core/core-bridge.js');if(item.browserPreview){if(!bridge.saveBrowserRendered)throw Error('Secure browser-preview saving is not yet enabled in this TEST build.');const serializer=browserUsesPriorAuthority(item.browserPreview.authority)?await import('./core/core-bridge-prior.js'):bridge;const canonical=await geometryCall('workshop',item.config,{priority:0,prior:browserUsesPriorAuthority(item.browserPreview.authority)});
if(state.items[pid]!==item||item.status!=='READY')throw Error('Design changed during validation. Save the current preview again.');
if(canonical.geometryHash!==item.browserPreview.geometryHash)throw Error('Canonical geometry does not match the displayed preview.');
const wording={number:canonical.number,address:canonical.address},payload={...item,config:{...item.config,...wording},browserPreview:{...item.browserPreview,configuration:{...item.browserPreview.configuration,...wording}}};
const record=await serializer.saveBrowserRendered(payload);if(state.items[pid]!==item||item.status!=='READY')throw Error('Design changed during validation. Save the current preview again.');return record}return bridge.saveRendered(item);}
const saving=showroomSaving({api,getState:()=>state,canSaveItem:item=>!browserPreviewOnly(item.config),saveAnchor:async item=>save(item.product),onRecovered:r=>{restoreStarter(r);state.catalogueIds=r.items.map(i=>i.product);state.eligibilityComplete=true;state.selection=null;state.number=r.number;state.address=r.address;state.generation||=1;for(const item of r.items){const current=state.items[item.product];if(!current||!products.has(item.product))continue;if(current.recovered!==false){if(!item.key&&item.status==='QUEUED'){enqueue(products.get(item.product),clone(item.config));continue;}state.items[item.product]={...item,status:item.status==='RUNNING'?'RENDERING':item.status,revision:current.recovered?current.revision:++serial,cacheHit:true,recovered:true};}}}});
let editLine=null,focusedProduct=null;
export const liveAdapter={acceptancePartial:true,async shareItems(selected){const items=[];for(const id of (state.catalogueIds||Object.keys(state.items))){const item=state.items[id];if(!item||selected&&id!==selected)continue;if(item.status==='READY'&&item.browserPreview){if(browserPreviewOnly(item.config))continue;const record=await save(id),imageBase64=await shareThumbnail(item);if(state.items[id]!==item||item.status!=='READY')throw Error('Design changed while sharing. Try again.');items.push({product:id,config:record.approvedBrowserPreview.config,browser:{designId:record.id,imageBase64}});}else items.push({product:id,config:item.config,key:item.status==='READY'?item.key:null});}return items;},subscribe(fn){deliveryListeners.add(fn);return()=>deliveryListeners.delete(fn);},
 api,
 previousJourney(){return restoredState?.generation&&restoredState.selection?clone({number:restoredState.number||'',address:restoredState.address||'',starterColourway:restoredState.starterColourway||'sage-gold',selection:restoredState.selection}):null;},
 browserConfiguration(pid){return structuredClone(state.items[pid]?.config)},
 async restoreShare(id){await ensureSession();if(!/^[a-f0-9]{48}$/.test(id))throw Error("Invalid share");const r=await api("/shares/"+id);await api("/shares/"+id+"/adopt",{});const first=r.items.find(i=>i.key)||r.items[0];state.catalogueIds=r.items.map(i=>i.product);state.eligibilityComplete=true;state.selection=null;state.number=first.config.number;state.address=first.config.address;state.generation||=1;state.sharedAttribution=r.attribution;restoreStarter(r);for(const i of r.items){state.items[i.product]={...i,revision:++serial,recovered:true,cacheHit:true};if(i.browserPresentation)enqueue(products.get(i.product),clone(i.config),i.product===r.selected);}return r.selected;},
 async emailDesign(id,customerEmail){throw Error("Unavailable in this partial acceptance release: saving, sharing, basket, checkout, recovery email and Manager need the isolated backend. Nothing has been saved or ordered.");const r=await fetch('/api/sandbox/save-email',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({designId:id,customerEmail})});const j=await r.json();if(!r.ok)throw Error(j.error||'Email could not be confirmed.');return j;},
 async restoreDesign(id){await ensureSession();if(!/^[a-f0-9]{32}$/.test(id))throw Error('Invalid saved sign');const record=await api('/designs/'+id);if(record.approvedBrowserPreview){const c=record.approvedBrowserPreview.config;await api('/designs/'+id+'/browser-validation',{previewId:id,revision:record.configurationRevision,configuration:c});state.catalogueIds=[c.productId];state.eligibilityComplete=true;state.selection=null;restoreStarter({items:[{config:c}]});state.number=c.number;state.address=c.address;enqueue(products.get(c.productId),clone(c),true,false,record.approvedBrowserPreview.renderer.cacheVersion);return c.productId;}if(!record.realisticRender?.config||!record.realisticAsset?.imageUrl)throw Error('Saved photograph unavailable');const c=record.realisticRender.config;state.catalogueIds=[c.productId];state.eligibilityComplete=true;state.selection=null;restoreStarter({items:[{config:c}]});state.number=c.number;state.address=c.address;state.generation||=1;state.items[c.productId]={product:c.productId,config:clone(c),revision:++serial,status:'READY',asset:record.realisticAsset.imageUrl,key:record.realisticRender.key,cacheHit:true,recovered:true};await decodedImage(record.realisticAsset.imageUrl);return c.productId;},
 async restoreShowroom(id){await ensureSession();await saving.restore(id);return snapshot()},
 async saveShowroom(email){await ensureSession();return saving.save(email)},
 async restore(lineId,{localOnly=false}={}){
  if(lineId){const basket=JSON.parse(localStorage.getItem('bradleys-customer-basket-v1')||'[]'),line=basket.find(l=>l.id===lineId);if(line?.record?.approvedBrowserPreview){editLine=line.id;state.basketEditLine=editLine;return this.restoreDesign(line.record.id)}if(!line||!products.has(line.record.productId)||!line.record.realisticRender?.config)return null;editLine=line.id;state.basketEditLine=editLine;const r=line.record,c=r.realisticRender.config;state.catalogueIds=[c.productId];state.eligibilityComplete=true;state.selection=null;restoreStarter({items:[{config:c}]});state.number=c.number;state.address=c.address;state.items[r.productId]={product:r.productId,config:clone(c),revision:++serial,status:'READY',asset:r.realisticAsset.imageUrl,key:r.realisticRender.key,cacheHit:true};return r.productId;}
  try{await ensureSession();if(!localOnly&&await saving.resume())return null;}catch{}
  try{const prior=restoredState;editLine=prior?.basketEditLine||null;state.basketEditLine=editLine;if(prior?.items&&prior.eligibilityComplete===false&&prior.selection){const preparation=this.start(prior.number,prior.address,prior.starterColourway,prior.selection);if(localOnly){const generation=state.generation;void preparation.catch(error=>{if(state.generation===generation){state.recoveryError=error.message;notifyDelivery();}});}else await preparation;return null;}if(prior?.items){state.catalogueIds=prior.catalogueIds||Object.keys(prior.items);state.eligibilityComplete=prior.eligibilityComplete??true;state.eligibility=prior.eligibility;state.selection=prior.selection;state.number=prior.number;state.address=prior.address;state.generation=prior.generation||0;restoreStarter(prior);for(const [pid,item]of Object.entries(prior.items))if(products.has(pid)){if(item.browserPreview||item.asset?.startsWith('blob:')){enqueue(products.get(pid),clone(item.config));}else if(item.status==='READY'){state.items[pid]={...item,imageReadyPerformance:undefined,imageReadyUtc:undefined,revision:++serial};}else if(['QUEUED','RENDERING','FAILED'].includes(item.status)&&item.config){if(item.key){state.items[pid]={...item,status:'QUEUED',revision:++serial};queue.put(pid,serial,false);void pump();}else enqueue(products.get(pid),clone(item.config));}}}}catch{}return null;
 },
 revealSeconds:2,session:async()=>snapshot(),async viewport(visible=[],near=[]){queue.visible=new Set(visible);queue.near=new Set(near);void pump();return snapshot()},
 reorderCatalogue(ids){const previous=state.catalogueIds||[];if(ids.length!==previous.length||new Set(ids).size!==ids.length||ids.some(id=>!previous.includes(id)))throw Error('Invalid catalogue order');state.catalogueIds=[...ids];return snapshot();},
 chooseStarter(choice){requireStarter(choice);if(choice!==state.starterColourway){saving.reset();paused=true;queue.clear();state.generation++;delete state.catalogueIds;delete state.eligibility;state.eligibilityComplete=true;state.starterColourway=choice;for(const p of products.values())state.items[p.id]={product:p.id,revision:++serial,config:starterConfiguration(p,p.defaultConfig,choice),status:'AWAITING_ASSET',message:'Choose your details to personalise this example.'};}rememberStarter();return snapshot()},
 async changeCatalogueFinish(choice){
  const generation=state.generation,colour=requireStarter(choice);await ensureSession();if(generation!==state.generation)return snapshot();state.starterColourway=choice;rememberStarter();paused=false;
  for(const pid of state.catalogueIds||[]){const item=state.items[pid];if(!item?.config)continue;enqueue(products.get(pid),{...item.config,face:colour.face,back:colour.back},false);}
  notifyDelivery();return snapshot();
 },
 async start(number,address,starterColourway,selection={location:'HOUSE',wordingType:'NUMBER_AND_ADDRESS'}){
  requireStarter(starterColourway);focusedProduct=null;editLine=null;delete state.basketEditLine;saving.reset();state.catalogueIds=[];state.eligibilityComplete=false;paused=false;queue.clear();
  state.number=number;state.address=address;state.selection=clone(selection);state.starterColourway=starterColourway;rememberStarter();state.generation++;
  const generation=state.generation;state.eligibilityComplete=false;state.catalogueIds=[];state.eligibility={};
  const compatible=sorted.filter(p=>{const reason=showroomEnabled(p.id)?compatibility(p,selection):showroomPolicy.hidden[p.id]||'Temporarily unavailable in this showroom.';const c=starterConfiguration(p,{number,address},starterColourway);state.items[p.id]={product:p.id,config:c,revision:++serial,status:reason?'EXCLUDED':'PREPARING'};state.eligibility[p.id]={status:reason?'INCOMPATIBLE':'CHECKING',reason};return !reason;});notifyDelivery();
  // A single background validation worker protects mobile responsiveness. Each
  // verified design starts rendering immediately; every approved size is checked.
  const localPriority=p=>!!browserProduct(p,{...state.items[p.id].config,...(selection.location==='CARAVAN'?{fixing:'ADHESIVE'}:{})});
  for(const p of catalogueOrder(compatible)){
   if(state.generation!==generation)return snapshot();
   if(p.geometryReference){state.eligibility[p.id]={status:'REFERENCE_ONLY',reason:'Approved Arch recipes; personalised browser integration pending.'};Object.assign(state.items[p.id],{status:'AWAITING_ASSET',message:'Example shown; approved Arch personalisation integration is pending.'});notifyDelivery();continue;}const admittedRevision=state.items[p.id].revision,c=state.items[p.id].config;if(selection.location==='CARAVAN')c.fixing='ADHESIVE';
   let result;try{const localProduct=browserProduct(p,c);const fittedConfig=localProduct&&!localProduct.sizes.some(s=>s.id===c.sizeId)?{...c,sizeId:localProduct.sizes[0].id}:c;const master=cachedBrowserExample(fittedConfig);result=master?{status:'ELIGIBLE',config:fittedConfig,geometryHash:master.receipt.geometryHash,attempts:[],source:'pinned-exact-browser-cache'}:browserOffer(fittedConfig)?await fitPersonalised(p,fittedConfig):await initialFit(p,fittedConfig);}catch(e){result={status:'QUALIFICATION_REQUIRED',reason:e.message,attempts:[]};}
   if(state.generation!==generation)return snapshot();
   if(state.items[p.id].revision!==admittedRevision){
    const foreground=state.items[p.id];
    state.eligibility[p.id]={status:'ELIGIBLE',config:clone(foreground.config),source:'retained-foreground-selection'};
    state.catalogueIds=compatible.filter(p=>state.eligibility[p.id]?.status==='ELIGIBLE').map(p=>p.id);
    if(focusedProduct===p.id&&foreground.status==='QUEUED'){queue.put(p.id,foreground.revision,true);void pump();}
    notifyDelivery();continue;
   }
   state.eligibility[p.id]=result;
   if(result.status==='ELIGIBLE'){
    try{const item=enqueue(p,result.config,focusedProduct===p.id,compatible.indexOf(p)<6);item.geometryHash=result.geometryHash;
    item.fitNote='Matching '+(p.sizes.find(s=>s.id===result.config.sizeId)?.label||result.config.sizeId)+' · '+(result.config.fixing==='ADHESIVE'?'adhesive fixing':'standoff fixing');
    state.catalogueIds=compatible.filter(p=>state.eligibility[p.id]?.status==='ELIGIBLE').map(p=>p.id);
    }catch(e){state.eligibility[p.id]={status:'QUALIFICATION_REQUIRED',reason:e.message,stage:'enqueue'};Object.assign(state.items[p.id],{status:'QUALIFICATION_REQUIRED',message:e.message});}
   }else Object.assign(state.items[p.id],{status:result.status==='INCOMPATIBLE'?'EXCLUDED':'QUALIFICATION_REQUIRED',message:result.reason});
   notifyDelivery();
  }
  state.eligibilityComplete=true;notifyDelivery();return snapshot();
 },
 resetJourney(){
  saving.reset();focusedProduct=null;editLine=null;delete state.basketEditLine;paused=true;queue.clear();state.generation++;
  state.number='';state.address='';state.selection=null;state.catalogueIds=[];state.eligibility={};state.eligibilityComplete=true;state.starterColourway='sage-gold';
  for(const p of products.values())state.items[p.id]={product:p.id,revision:++serial,config:starterConfiguration(p,p.defaultConfig,'sage-gold'),status:'AWAITING_ASSET'};
  rememberStarter();return snapshot();
 },
 async introConfiguration(){for(let n=0;n<900;n++){const id=state.catalogueIds?.[0];if(id)return clone(state.items[id].config);if(state.eligibilityComplete)throw Error('No eligible sign for the workshop illustration.');await new Promise(r=>setTimeout(r,100));}throw Error('Geometry preparation timed out.');},
 async select(pid){focusedProduct=pid;const item=state.items[pid];if(item?.status==='QUEUED'&&!item.key)queue.put(pid,item.revision,true);return snapshot()},
 async change(pid,values){const generation=state.generation,epoch=(colourChangeEpoch.get(pid)||0)+1;colourChangeEpoch.set(pid,epoch);await ensureSession();if(generation!==state.generation||epoch!==colourChangeEpoch.get(pid))return snapshot();paused=false;const p=products.get(pid);if(state.selection&&compatibility(p,state.selection))throw Error('This design does not support your selected sign type.');const changed=enqueue(p,{...state.items[pid].config,...values},true);await pendingCache.get(changed);return snapshot()},
 endSelection(){focusedProduct=null;void pump()},
 pause(){paused=true;queue.clear();for(const item of Object.values(state.items))if(item.status==='QUEUED'&&!item.key){item.status='AWAITING_ASSET';item.message='Personalisation paused. Choose this design to continue.'}return snapshot()},
 async savePreview(pid,email,expected){const item=state.items[pid];assertCurrentPreview(item,expected);return savePreview(item,email,'0.1.30-standalone');},
 save,
 async addToBasket({productId}){const item=state.items[productId],p=products.get(productId);const record=await save(productId);if(editLine){const basket=JSON.parse(localStorage.getItem('bradleys-customer-basket-v1')||'[]'),index=basket.findIndex(l=>l.id===editLine);if(index<0)throw Error('This basket item was removed. Your design is saved.');const previous=basket[index];await bridge.addSavedToBasket(record);const next=JSON.parse(localStorage.getItem('bradleys-customer-basket-v1')),replacement=next.pop();next[index]={...replacement,id:previous.id,quantity:previous.quantity};localStorage.setItem('bradleys-customer-basket-v1',JSON.stringify(next));sessionStorage.removeItem('bradleys-basket-edit');}else await bridge.addSavedToBasket(record);this.pause();location.assign('/weekend/checkout/?journey=basket');}
};


