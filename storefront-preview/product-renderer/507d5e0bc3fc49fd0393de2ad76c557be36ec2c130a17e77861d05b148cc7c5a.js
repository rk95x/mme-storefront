import {retainPreparationFailure,customerPreparationError} from './preparation-failure.mjs';
import {materialDefinitions,pairSets} from '/product-renderer/mobile-adaptive-v032/selected-all-bindings.mjs';
import {selectedFamilyBinding} from '/product-renderer/mobile-adaptive-v032/selected-family-scope.mjs';
import {materialCommand,acceptMaterialAck} from '/product-renderer/mobile-adaptive-v032/material-command.mjs';
import {FIRST_FRAME_LABELS,createFirstFrameProgressGate} from '/product-renderer/mobile-adaptive-v032/first-frame-progress.mjs';
import {supportsSelectedPresentation} from '/product-renderer/mobile-adaptive-v032/selected-family-scope.mjs';
import {createRendererReleaseEvidence,terminalDestructionCompletesFenceDeadline} from './renderer-release-evidence.mjs';
const releaseEvidence=createRendererReleaseEvidence();
export const lockedViewerReleaseEvidence=()=>({summary:releaseEvidence.snapshot(),history:releaseEvidence.history()});
import {retireUnadmittedFrame} from './unadmitted-frame.mjs';
import {renderLog} from './render-log.mjs';
import {createResourceInventory,canvasFootprint} from './resource-inventory.mjs';
const resourceInventory=createResourceInventory(()=>{const w=globalThis.__mmeGeometryPreparation?.snapshot?.();return {...canvasFootprint(document),f:document.querySelectorAll('iframe').length,i:document.images.length,r:w?.activeRequests,n:w?.inFlightIdentities};},{prefix:'customer'});
// Integration only: the immutable approved engines own geometry, pixels and material recipes.
import {turboScope,route as turboRoute} from './turbo-scope.mjs';
const pairs={GOLD:{face:'SG',back:'MG'},SILVER:{face:'AN',back:'MS'},ROSE:{face:'SG',back:'MRG'}};
const modeFor=c=>Object.keys(pairs).find(k=>pairs[k].face===c.face&&pairs[k].back===c.back);
export const usesLockedViewer=supportsSelectedPresentation;
function disposeLockedFrame(a){
 if(a.disposal)return a.disposal;
 resourceInventory('before-detach');a.post('mme-live-command',{action:'dispose'});
 a.disposal=(async()=>{
  if(retireUnadmittedFrame(a,location.origin)){renderLog.note('customer.renderer-release.before-admission','Cancelled before graphics admission; frame destroyed');return {completionAuthority:'frame-destroyed-before-graphics-admission'};}
  let quiescenceError,quiescence;const quiescenceStarted=performance.now();
  try{const owner=a.frame.contentWindow,quiesce=owner?.__mmeQuiesceRenderer||owner?.mmeLive?.quiesceDestroyed;if(typeof quiesce!=='function')throw Error('Terminal quiescence unavailable');quiescence=await quiesce();}
  catch(error){quiescenceError=error;}
  // Mandatory actual release still runs on every failed/timed-out quiescence.
  const proof=releaseEvidence.capture(a.frame,{quiescence,quiescenceError,quiescenceDurationMs:performance.now()-quiescenceStarted});
  renderLog.note('customer.renderer-release.'+proof.status.toLowerCase(),'Terminal frame release: '+proof.status);
  // A drained/stopped scene may finish by verified context destruction after a
  // fence deadline. All other quiescence errors still reject admission.
  if(quiescenceError&&!terminalDestructionCompletesFenceDeadline(quiescenceError,proof))throw quiescenceError;
  if(proof.status!=='RETURNED'||proof.errorStages.length)throw Error('Terminal renderer release incomplete');
  return {quiescence,proof,completionAuthority:proof.completionAuthority};
 })();return a.disposal;
}
let active,closing=Promise.resolve(),viewerIntent=0;
async function recoverLockedFrame(a,{isCurrent,dispose,navigate}){
 await dispose(a);
 if(!isCurrent())return false;
 // A fresh document owns a fresh terminal promise, after old cleanup succeeds.
 a.disposal=null;a.recovering=false;a.initialFinishRequested=false;
 navigate();return true;
}
const measure=(event,extra={})=>dispatchEvent(new CustomEvent('mme-test-measure',{detail:{event,...extra}}));
const same=(a,b)=>['family','productId','sizeId','number','address','face','back','fixing','scene','profile','version'].every(k=>a[k]===b[k]);
export function closeLockedViewer(){viewerIntent++;return closeActiveLockedViewer();}
function closeActiveLockedViewer(){if(!active)return closing;const a=active;active=null;clearTimeout(a.timer);clearTimeout(a.switchTimer);clearInterval(a.clock);removeEventListener('message',a.listener);document.removeEventListener('visibilitychange',a.visibility);closing=disposeLockedFrame(a).finally(()=>{a.reject?.(Error('3D preparation cancelled. Your photograph is retained.'));a.shell.remove();resourceInventory('after-detach');});return closing;}
export function pauseLockedViewer(){const a=active;if(!a?.ready||a.pending)return false;clearTimeout(a.timer);clearInterval(a.clock);a.paused=true;a.post('mme-live-command',{action:'pause'});return true;}
export async function openLockedViewer(c,container,options={}){
 const intent=++viewerIntent;const {expectedGeometryHash}=options;resourceInventory('before-open');
 if(!usesLockedViewer(c))throw Error('This selection is outside the approved lovely-wall viewer.');
 if(!/^[A-F0-9]{64}$/.test(expectedGeometryHash||''))throw Error('Create the matching personalised photograph before opening 3D.');
 if(active?.ready&&active.paused&&active.shell.parentElement===container&&active.hash===expectedGeometryHash&&same(active.config,c)){
  const retained=active;if(options.graphicsAdmission)await options.graphicsAdmission();
  const a=active;if(intent!==viewerIntent||a!==retained||!a?.ready||!a.paused)throw Error('3D resume was cancelled');a.options=options;a.paused=false;a.resuming=true;a.started=performance.now();a.trace=[];measure('viewer-start');a.stage('resume','Resuming your prepared 3D sign');
  return new Promise((resolve,reject)=>{a.resolve=resolve;a.reject=reject;a.timer=setTimeout(()=>a.fail('3D did not resume. Your photograph is retained. Tap Retry 3D.',{retryRenderer:false}),10000);a.post('mme-live-command',{action:'enter'});});
 }
 await closeActiveLockedViewer();
 if(intent!==viewerIntent)throw Error('3D opening was cancelled before frame admission');
 const rollback=new URLSearchParams(location.search).get('viewer'),turbo=turboScope(c,expectedGeometryHash),release=rollback==='approved'?'approved-rollback':rollback==='buffers'?(turbo?'buffer-reuse-rollback':'approved-personalised-rollback'):'adaptive-032-1';let jobId=crypto.randomUUID();
 const shell=document.createElement('section');shell.className='acceptance-locked-viewer';shell.dataset.viewerRelease=release;
 shell.innerHTML='<style>.acceptance-locked-viewer{position:relative}.mme-colour-toggle{position:absolute;left:12px;top:12px;z-index:4}.mme-colour-drawer{position:absolute;inset:0 auto 0 0;width:min(300px,85%);z-index:5;background:#fff;padding:18px;overflow:auto;transform:translateX(-110%);visibility:hidden;transition:transform .2s ease,visibility .2s}.mme-colour-drawer[data-open="true"]{transform:translateX(0);visibility:visible}.mme-role-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.mme-role-options button{min-height:48px;border:1px solid #ccc;background:#fff;padding:6px;font-size:12px}.mme-role-options button[aria-pressed="true"]{outline:2px solid #334b42}.mme-role-options i{display:block;width:24px;height:24px;margin:auto;border:1px solid #888;border-radius:50%}@media(prefers-reduced-motion:reduce){.mme-colour-drawer{transition:none}}</style><div class="locked-viewer-stage"></div><button type="button" class="mme-colour-toggle" aria-expanded="false">Change colour</button><aside id="live-colour-panel" class="mme-colour-drawer" aria-label="Sign colours" inert><button type="button" class="mme-colour-close">Done</button></aside>';
 const drawer=shell.querySelector('.mme-colour-drawer'),toggle=shell.querySelector('.mme-colour-toggle');
 const setDrawer=open=>{drawer.dataset.open=String(open);shell.dataset.coloursOpen=String(open);drawer.inert=!open;toggle.setAttribute('aria-expanded',String(open));if(open)drawer.querySelector('button').focus({preventScroll:true});else (container.closest('dialog')?.querySelector('[data-live-panel=colours]')||toggle).focus({preventScroll:true});shell.dispatchEvent(new CustomEvent('mme-colour-panel',{bubbles:true,detail:{open}}));};
 toggle.onclick=()=>setDrawer(drawer.dataset.open!=='true');drawer.querySelector('.mme-colour-close').onclick=()=>setDrawer(false);drawer.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setDrawer(false);}};
 const tabs=document.createElement('div');tabs.className='mme-role-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Choose sign layer');drawer.append(tabs);
 const selectRole=role=>{for(const t of tabs.children){const selected=t.dataset.colourRoleTab===role;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;}for(const g of drawer.querySelectorAll('[data-colour-group]'))g.hidden=g.dataset.colourGroup!==role;};
 for(const role of ['face','back']){const tab=document.createElement('button');tab.type='button';tab.textContent=role==='face'?'Front':'Backing';tab.dataset.colourRoleTab=role;tab.id='colour-tab-'+role;tab.setAttribute('role','tab');tab.setAttribute('aria-controls','colour-group-'+role);tab.onclick=()=>selectRole(role);tabs.append(tab);const group=document.createElement('fieldset'),legend=document.createElement('legend'),grid=document.createElement('div');group.dataset.colourGroup=role;group.id='colour-group-'+role;group.setAttribute('role','tabpanel');group.setAttribute('aria-labelledby',tab.id);legend.textContent=role==='face'?'Front colour':'Backing colour';grid.className='mme-role-options';group.append(legend,grid);for(const [id,m]of Object.entries(materialDefinitions)){const button=document.createElement('button'),chip=document.createElement('i'),label=document.createElement('span');button.type='button';button.dataset.materialRole=role;button.dataset.materialId=id;button.setAttribute('aria-label',(role==='face'?'Front ':'Backing ')+m.name);chip.style.background=m.baseColour;chip.setAttribute('aria-hidden','true');label.textContent=m.name;button.append(chip,label);grid.append(button);}drawer.append(group);}
 tabs.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const role=e.key==='Home'?'face':e.key==='End'?'back':tabs.querySelector('[aria-selected=true]').dataset.colourRoleTab==='face'?'back':'face';selectRole(role);tabs.querySelector('[data-colour-role-tab='+role+']').focus();};selectRole('face');

 const buttons=[...shell.querySelectorAll('[data-material-role]')],frame=document.createElement('iframe');frame.title='Your personalised sign in 3D';frame.allow='accelerometer; gyroscope; fullscreen';frame.allowFullscreen=true;
 const a=active={shell,frame,jobId,config:structuredClone(c),hash:expectedGeometryHash,mode:modeFor(c),options,frameProgress:createFirstFrameProgressGate(),ready:false,pending:false,composed:false,started:performance.now(),trace:[]};
 measure('viewer-start');
 a.post=(type,data={})=>frame.contentWindow?.postMessage({type,jobId,...data},location.origin);
 const evidence=()=>{shell.dataset.startupEvidence=JSON.stringify({viewer:release,reused:!!a.resuming,stages:a.trace,resources:a.resources||null});container.dataset.startupEvidence=shell.dataset.startupEvidence;};
 a.stage=(stage,label)=>{const elapsedMs=Math.round((performance.now()-a.started)*10)/10;a.trace.push({stage,elapsedMs});a.trace=a.trace.slice(-24);a.label=label;if(!turbo&&!a.ready&&['canonical','scene','shadow','reflections','finishes','frame-product','frame-wall','first-frame'].includes(stage)){clearTimeout(a.timer);const remaining=120000-(performance.now()-(a.preparingSince??a.started));a.timer=setTimeout(()=>a.fail('3D preparation took too long. Your photograph is retained.',{retryRenderer:false}),Math.max(1,Math.min(45000,remaining)));}a.options.onProgress?.(label+'…');measure('viewer-stage',{stage,elapsedMs});evidence();};
 const validPair=next=>{const binding=selectedFamilyBinding(next);return !!binding&&pairSets[binding.pairSet].includes(next.face+'/'+next.back);};
 const controls=()=>buttons.forEach(b=>{const next={...a.config,[b.dataset.materialRole]:b.dataset.materialId};b.disabled=!a.ready||a.pending||!validPair(next);b.setAttribute('aria-pressed',String(a.config[b.dataset.materialRole]===b.dataset.materialId));});controls();
 const resources=()=>{try{const rows=frame.contentWindow.performance.getEntriesByType('resource'),groups=new Map();for(const r of rows)groups.set(r.name,(groups.get(r.name)||0)+1);a.resources={requests:rows.length,transferredBytes:rows.reduce((n,r)=>n+r.transferSize,0),duplicateRequests:[...groups.values()].reduce((n,v)=>n+Math.max(0,v-1),0),networkSpanMs:rows.length?Math.round(Math.max(...rows.map(r=>r.responseEnd))-Math.min(...rows.map(r=>r.startTime))):0};}catch{a.resources=null;}evidence();};
 a.fail=(message='The approved 3D scene could not load. Your photograph is retained. Tap Retry 3D.',{retryRenderer=true,cause}={})=>{if(active!==a||(a.recovering&&retryRenderer))return;a.failureDetail=retainPreparationFailure(cause||Error(message),a.trace.at(-1)?.stage||'startup',frame);renderLog.note('customer.failure.'+(a.trace.at(-1)?.stage||'startup'),message);
 if(retryRenderer&&!['approved','buffers','baseline'].includes(rollback)&&!a.fallbackAttempted){
  a.preparingSince=performance.now();a.wasInteractiveBeforeFallback=a.ready;a.fallbackAttempted=true;clearTimeout(a.timer);clearTimeout(a.switchTimer);a.ready=false;a.pending=false;a.composed=false;a.initialFinish=false;a.admissionStarted=false;a.graphicsAdmitted=false;
  a.recovering=true;
  a.recovery=recoverLockedFrame(a,{isCurrent:()=>active===a,dispose:disposeLockedFrame,navigate:()=>{
   jobId=crypto.randomUUID();a.jobId=jobId;a.frameProgress=createFirstFrameProgressGate();
   const u=new URL(frame.src);u.searchParams.set('mode','baseline');const hash=new URLSearchParams(u.hash.slice(1));hash.set('jobId',jobId);hash.set('mode',a.mode);hash.set('config',JSON.stringify(a.config));u.hash=hash.toString();
   renderLog.note('customer.fallback.original-renderer',message);a.stage('fallback','Recovering the sign with the original render path');controls();frame.src=u.href;
   a.timer=setTimeout(()=>a.fail('The device could not recover 3D. Your photograph is retained.',{retryRenderer:false}),45000);
  }}).catch(error=>{if(active===a)a.fail('3D cleanup failed. Reload before opening another sign.',{retryRenderer:false,cause:error});});return;
 }
const wasReady=a.ready||a.wasInteractiveBeforeFallback;a.ready=false;clearTimeout(a.timer);clearTimeout(a.switchTimer);clearInterval(a.clock);controls();a.stage(message.includes('too long')?'timeout':'failure',message);measure('viewer-error');resources();a.reject?.(customerPreparationError(message,a.failureDetail));a.reject=null;closing=disposeLockedFrame(a).finally(()=>frame.remove());void closing.catch(()=>{});if(wasReady)a.options.onFailure?.(message);};
 const identity=r=>r?.geometryHash===a.hash&&r?.number===a.config.number&&r?.address===a.config.address;
 function ready(){if(active!==a||(a.ready&&!a.resuming)||a.paused)return;clearTimeout(a.timer);clearInterval(a.clock);a.ready=true;a.reject=null;const reset=frame.contentDocument?.querySelector('#live-reset');if(reset)reset.textContent='Reset camera';controls();a.stage('interactive','Interactive 3D ready');resourceInventory('ready');resources();measure('viewer-ready');a.resolve?.(frame.contentWindow);a.resolve=null;a.resuming=false;}
 a.listener=e=>{if(active!==a||a.recovering||e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.jobId!==jobId)return;const m=e.data;
  if(m.type==='viewer-frame-progress'){
   if(a.ready||a.composed||a.paused||a.disposal||!a.trace.some(x=>x.stage==='finishes'))return;
   if(!turbo&&performance.now()-(a.preparingSince??a.started)>=120000){a.fail('3D preparation took too long. Your photograph is retained.',{retryRenderer:false});return;}
   const progress=a.frameProgress.accept(m.step);if(!progress.ack)return;
   if(progress.advanced)a.stage(m.step,FIRST_FRAME_LABELS[m.step]);
   a.post('viewer-frame-progress-ack',{step:m.step});return;
  }
  if(m.type==='viewer-prepare-ready'){if(!a.admissionStarted){a.admissionStarted=true;void Promise.resolve().then(()=>a.options.graphicsAdmission?.()).then(()=>{if(active===a&&!a.paused){a.graphicsAdmitted=true;measure('graphics-admitted');a.post('viewer-graphics-admitted');}}).catch(error=>a.fail(error.message,{retryRenderer:false}));}else if(a.graphicsAdmitted)a.post('viewer-graphics-admitted');return;}
  if(m.type==='viewer-stage'&&['canonical','scene','shadow','reflections','finishes','first-frame'].includes(m.stage)){a.stage(m.stage,m.name);return;}
  if(m.type==='composition-progress'){const stage=m.name?.includes('shadow')?'shadow':m.name?.includes('Gold')?'finishes':'scene';if(a.trace.at(-1)?.stage!==stage)a.stage(stage,stage==='shadow'?'Preparing the sign’s wall shadow':stage==='finishes'?'Preparing the approved metal finishes':'Loading the prepared Turbo scene');return;}
  if(['composition-error','mme-live-error','bench-failure'].includes(m.type)){renderLog.note('customer.renderer-error.'+(a.trace.at(-1)?.stage||'startup'),m.message);a.fail(undefined,{cause:m});return;}
  if(m.type==='composition-complete'){
   if(a.composed)return;const r=turbo?frame.contentWindow.reviewJobResult?.receipt:null;if(!identity(turbo?{...r?.requested,geometryHash:r?.geometryHash}:m)){a.fail();return;}a.composed=true;
   if(turbo)a.stage('first-frame','Your genuine 3D frame is ready');
   if((rollback==='approved'||rollback==='buffers')&&turbo&&a.mode!=='GOLD')a.initialFinish=true;a.post('mme-live-command',{action:'enter'});
  }
  if(m.type==='mme-live-state'&&a.composed){if(!identity(m.state)){a.fail();return;}if(m.state?.active===true){if(a.initialFinish){if(!a.initialFinishRequested){a.initialFinishRequested=true;a.post('locked-colourway',{mode:a.mode});}}else ready();}}
  if(m.type==='material-pair-applied'){
   if(!a.ready||!a.pending||!a.materialCommand)return;
   try{const confirmed=acceptMaterialAck(a.materialCommand,m,{origin:e.origin,expectedOrigin:location.origin,source:e.source,expectedSource:frame.contentWindow,closed:a.paused||!!a.disposal});clearTimeout(a.switchTimer);Object.assign(a.config,{face:confirmed.face,back:confirmed.back});a.mode=modeFor(a.config);a.pending=false;a.materialCommand=null;controls();measure('material-ready');a.options.onColours?.(structuredClone(a.config));}catch(error){a.fail('The colour update could not be verified. Return to the photograph.');}return;
  }
  if(m.type==='colourway-applied'){
   if(!pairs[m.mode])return;
   if(a.initialFinish){if(m.mode!==a.mode){a.fail();return;}a.initialFinish=false;ready();return;}
   if(!a.ready||!a.pending||m.mode!==a.requestedMode)return;clearTimeout(a.switchTimer);a.mode=m.mode;a.pending=false;measure('material-ready');Object.assign(a.config,pairs[m.mode]);controls();a.options.onColours?.(structuredClone(a.config));
  }
 };addEventListener('message',a.listener);
 a.visibility=()=>{if(active===a&&a.ready&&!a.paused)a.post('mme-live-command',{action:document.hidden?'pause':'resume'});};document.addEventListener('visibilitychange',a.visibility);
 for(const b of buttons)b.onclick=()=>{
  const role=b.dataset.materialRole,id=b.dataset.materialId;if(!a.ready||a.pending||a.config[role]===id)return;
  const next={...a.config,[role]:id};if(!validPair(next))return;
  a.materialRevision=(a.materialRevision||0)+1;a.materialCommand=materialCommand({jobId:a.jobId,commandId:crypto.randomUUID(),revision:a.materialRevision,geometryHash:a.hash,current:a.config,next,plan:config=>({catalogueOfferRemainsValid:validPair(config)})});
  a.pending=true;controls();measure('material-start');a.switchTimer=setTimeout(()=>a.fail('The colours could not update. Your photograph is retained.'),15000);a.post('material-pair',a.materialCommand);
 };

 const promise=new Promise((resolve,reject)=>{a.resolve=resolve;a.reject=reject;a.timer=setTimeout(()=>a.fail('3D preparation took too long on this device. Your photograph is retained. Tap Retry 3D.',{retryRenderer:false}),45000);});
 a.stage('navigation',turbo?'Opening Turbo Bee 6.3':'Opening your personalised 3D sign');
 a.clock=setInterval(()=>{if(active===a&&!a.ready)a.options.onProgress?.(a.label+' · '+Math.floor((performance.now()-a.started)/1000)+'s. You can return to the photograph.');},1000);
 const legacy=rollback==='approved'||rollback==='buffers';
 // This isolated candidate uses the same normal button. A live private QA
 // invitation admits pending exact resources; unsigned visitors retain fallback.
 let preparedQA=false;
 try{const state=JSON.parse(localStorage.getItem('mme-customer-startup-outbox-v3')||'null'),part=state?.ticket?.split('.')[0];if(part){const q=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/')));preparedQA=q.kind==='startup-qa'&&q.channel==='qa'&&q.exp>Date.now();}}catch{}
 const preparationOptions='&legacyContact=off&deferShadowSource=1'+(options.graphicsAdmission?'&awaitGraphicsAdmission=1':'')+(preparedQA?'&preparedShadowAudit=1':'');
 frame.src=(legacy?(turbo?(rollback==='buffers'?'/product-renderer/customer-gpu-v030-r2/buffer-rollback.html':turboRoute):'/customer-viewer-v029/scene.html?product=botanical-bee'):'/product-renderer/mobile-adaptive-v032/scene.html?product='+encodeURIComponent(c.productId)+preparationOptions+(rollback==='baseline'?'&mode=baseline':''))+'#'+new URLSearchParams({jobId,number:c.number,address:c.address,sizeId:c.sizeId,variant:'baseline',mode:modeFor(c),geometryHash:expectedGeometryHash,config:JSON.stringify(c)});
 shell.querySelector('.locked-viewer-stage').append(frame);container.append(shell);
 return promise;
}

export function releasePausedLockedViewer(){return active?.paused?closeLockedViewer():closing;}
