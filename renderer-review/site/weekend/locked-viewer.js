// Integration only: the immutable approved engines own geometry, pixels and material recipes.
import {turboScope,route as turboRoute} from './turbo-scope.mjs';
const pairs={GOLD:{face:'SG',back:'MG'},SILVER:{face:'AN',back:'MS'},ROSE:{face:'SG',back:'MRG'}};
const modeFor=c=>Object.keys(pairs).find(k=>pairs[k].face===c.face&&pairs[k].back===c.back);
export const usesLockedViewer=c=>['botanical-bee','tree-of-life','motif-cat'].includes(c?.productId)&&['210','298'].includes(c.sizeId)&&['ADHESIVE','STANDOFF'].includes(c.fixing)&&c.scene==='buff-ashlar'&&!!modeFor(c);
let active;
const measure=(event,extra={})=>dispatchEvent(new CustomEvent('mme-test-measure',{detail:{event,...extra}}));
const same=(a,b)=>['family','productId','sizeId','number','address','face','back','fixing','scene','profile','version'].every(k=>a[k]===b[k]);
export function closeLockedViewer(){if(!active)return;const a=active;active=null;clearTimeout(a.timer);clearTimeout(a.switchTimer);clearInterval(a.clock);removeEventListener('message',a.listener);document.removeEventListener('visibilitychange',a.visibility);a.post('mme-live-command',{action:'dispose'});a.reject?.(Error('3D preparation cancelled. Your photograph is retained.'));a.shell.remove();}
export function pauseLockedViewer(){const a=active;if(!a?.ready||a.pending)return false;clearTimeout(a.timer);clearInterval(a.clock);a.paused=true;a.post('mme-live-command',{action:'pause'});return true;}
export async function openLockedViewer(c,container,options={}){
 const {expectedGeometryHash}=options;
 if(!usesLockedViewer(c))throw Error('This selection is outside the approved lovely-wall viewer.');
 if(!/^[A-F0-9]{64}$/.test(expectedGeometryHash||''))throw Error('Create the matching personalised photograph before opening 3D.');
 if(active?.ready&&active.paused&&active.shell.parentElement===container&&active.hash===expectedGeometryHash&&same(active.config,c)){
  const retained=active;if(options.graphicsAdmission)await options.graphicsAdmission();
  const a=active;if(a!==retained||!a?.ready||!a.paused)throw Error('3D resume was cancelled');a.options=options;a.paused=false;a.resuming=true;a.started=performance.now();a.trace=[];measure('viewer-start');a.stage('resume','Resuming your prepared 3D sign');
  return new Promise((resolve,reject)=>{a.resolve=resolve;a.reject=reject;a.timer=setTimeout(()=>a.fail('3D did not resume. Your photograph is retained. Tap Retry 3D.',{retryRenderer:false}),10000);a.post('mme-live-command',{action:'enter'});});
 }
 closeLockedViewer();
 const rollback=new URLSearchParams(location.search).get('viewer'),turbo=turboScope(c,expectedGeometryHash),release=rollback==='approved'?'approved-rollback':rollback==='buffers'?(turbo?'buffer-reuse-rollback':'approved-personalised-rollback'):'adaptive-032-1';let jobId=crypto.randomUUID();
 const shell=document.createElement('section');shell.className='acceptance-locked-viewer';shell.dataset.viewerRelease=release;
 shell.innerHTML='<div class="locked-viewer-stage"></div><div class="locked-viewer-finishes" aria-label="Locked colourways"><button type="button" data-mode="GOLD">Sage + Gold</button><button type="button" data-mode="SILVER">Anthracite + Silver</button><button type="button" data-mode="ROSE">Sage + Rose Gold</button></div>';
 const buttons=[...shell.querySelectorAll('[data-mode]')],frame=document.createElement('iframe');frame.title='Your personalised sign in 3D';frame.allow='accelerometer; gyroscope; fullscreen';frame.allowFullscreen=true;
 const a=active={shell,frame,jobId,config:structuredClone(c),hash:expectedGeometryHash,mode:modeFor(c),options,ready:false,pending:false,composed:false,started:performance.now(),trace:[]};
 measure('viewer-start');
 a.post=(type,data={})=>frame.contentWindow?.postMessage({type,jobId,...data},location.origin);
 const evidence=()=>{shell.dataset.startupEvidence=JSON.stringify({viewer:release,reused:!!a.resuming,stages:a.trace,resources:a.resources||null});container.dataset.startupEvidence=shell.dataset.startupEvidence;};
 a.stage=(stage,label)=>{const elapsedMs=Math.round((performance.now()-a.started)*10)/10;a.trace.push({stage,elapsedMs});a.trace=a.trace.slice(-24);a.label=label;if(!turbo&&!a.ready&&['canonical','scene','shadow','reflections','finishes','first-frame'].includes(stage)){clearTimeout(a.timer);const remaining=120000-(performance.now()-(a.preparingSince??a.started));a.timer=setTimeout(()=>a.fail('3D preparation took too long. Your photograph is retained.',{retryRenderer:false}),Math.max(1,Math.min(45000,remaining)));}a.options.onProgress?.(label+'…');measure('viewer-stage',{stage,elapsedMs});evidence();};
 const controls=()=>buttons.forEach(b=>{b.disabled=!a.ready||a.pending;b.setAttribute('aria-pressed',String(b.dataset.mode===a.mode));});controls();
 const resources=()=>{try{const rows=frame.contentWindow.performance.getEntriesByType('resource'),groups=new Map();for(const r of rows)groups.set(r.name,(groups.get(r.name)||0)+1);a.resources={requests:rows.length,transferredBytes:rows.reduce((n,r)=>n+r.transferSize,0),duplicateRequests:[...groups.values()].reduce((n,v)=>n+Math.max(0,v-1),0),networkSpanMs:rows.length?Math.round(Math.max(...rows.map(r=>r.responseEnd))-Math.min(...rows.map(r=>r.startTime))):0};}catch{a.resources=null;}evidence();};
 a.fail=(message='The approved 3D scene could not load. Your photograph is retained. Tap Retry 3D.',{retryRenderer=true}={})=>{if(active!==a)return;
 if(retryRenderer&&!['approved','buffers','baseline'].includes(rollback)&&!a.fallbackAttempted){
  a.preparingSince=performance.now();a.wasInteractiveBeforeFallback=a.ready;a.fallbackAttempted=true;clearTimeout(a.timer);clearTimeout(a.switchTimer);a.ready=false;a.pending=false;a.composed=false;a.initialFinish=false;a.admissionStarted=false;a.graphicsAdmitted=false;
  a.post('mme-live-command',{action:'dispose'});jobId=crypto.randomUUID();a.jobId=jobId;
  const u=new URL(frame.src);u.searchParams.set('mode','baseline');const hash=new URLSearchParams(u.hash.slice(1));hash.set('jobId',jobId);hash.set('mode',a.mode);hash.set('config',JSON.stringify(a.config));u.hash=hash.toString();
  a.stage('fallback','Recovering the sign with the original render path');controls();frame.src=u.href;
  a.timer=setTimeout(()=>a.fail('The device could not recover 3D. Your photograph is retained.',{retryRenderer:false}),45000);return;
 }
const wasReady=a.ready||a.wasInteractiveBeforeFallback;a.ready=false;clearTimeout(a.timer);clearTimeout(a.switchTimer);clearInterval(a.clock);controls();a.stage(message.includes('too long')?'timeout':'failure',message);measure('viewer-error');resources();a.reject?.(Error(message));a.reject=null;a.post('mme-live-command',{action:'dispose'});frame.remove();if(wasReady)a.options.onFailure?.(message);};
 const identity=r=>r?.geometryHash===a.hash&&r?.number===a.config.number&&r?.address===a.config.address;
 function ready(){if(active!==a||(a.ready&&!a.resuming)||a.paused)return;clearTimeout(a.timer);clearInterval(a.clock);a.ready=true;a.reject=null;controls();a.stage('interactive','Interactive 3D ready');resources();measure('viewer-ready');a.resolve?.(frame.contentWindow);a.resolve=null;a.resuming=false;}
 a.listener=e=>{if(active!==a||e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.jobId!==jobId)return;const m=e.data;
  if(m.type==='viewer-prepare-ready'){if(!a.admissionStarted){a.admissionStarted=true;void Promise.resolve().then(()=>a.options.graphicsAdmission?.()).then(()=>{if(active===a&&!a.paused){a.graphicsAdmitted=true;measure('graphics-admitted');a.post('viewer-graphics-admitted');}}).catch(error=>a.fail(error.message,{retryRenderer:false}));}else if(a.graphicsAdmitted)a.post('viewer-graphics-admitted');return;}
  if(m.type==='viewer-stage'&&['canonical','scene','shadow','reflections','finishes','first-frame'].includes(m.stage)){a.stage(m.stage,m.name);return;}
  if(m.type==='composition-progress'){const stage=m.name?.includes('shadow')?'shadow':m.name?.includes('Gold')?'finishes':'scene';if(a.trace.at(-1)?.stage!==stage)a.stage(stage,stage==='shadow'?'Preparing the sign’s wall shadow':stage==='finishes'?'Preparing the approved metal finishes':'Loading the prepared Turbo scene');return;}
  if(['composition-error','mme-live-error','bench-failure'].includes(m.type)){a.fail();return;}
  if(m.type==='composition-complete'){
   if(a.composed)return;const r=turbo?frame.contentWindow.reviewJobResult?.receipt:null;if(!identity(turbo?{...r?.requested,geometryHash:r?.geometryHash}:m)){a.fail();return;}a.composed=true;
   if(turbo)a.stage('first-frame','Your genuine 3D frame is ready');
   if((rollback==='approved'||rollback==='buffers')&&turbo&&a.mode!=='GOLD')a.initialFinish=true;a.post('mme-live-command',{action:'enter'});
  }
  if(m.type==='mme-live-state'&&a.composed){if(!identity(m.state)){a.fail();return;}if(m.state?.active===true){if(a.initialFinish){if(!a.initialFinishRequested){a.initialFinishRequested=true;a.post('locked-colourway',{mode:a.mode});}}else ready();}}
  if(m.type==='colourway-applied'){
   if(!pairs[m.mode])return;
   if(a.initialFinish){if(m.mode!==a.mode){a.fail();return;}a.initialFinish=false;ready();return;}
   if(!a.ready||!a.pending||m.mode!==a.requestedMode)return;clearTimeout(a.switchTimer);a.mode=m.mode;a.pending=false;measure('material-ready');Object.assign(a.config,pairs[m.mode]);controls();a.options.onColours?.(structuredClone(a.config));
  }
 };addEventListener('message',a.listener);
 a.visibility=()=>{if(active===a&&a.ready&&!a.paused)a.post('mme-live-command',{action:document.hidden?'pause':'resume'});};document.addEventListener('visibilitychange',a.visibility);
 for(const b of buttons)b.onclick=()=>{if(!a.ready||a.pending||a.mode===b.dataset.mode)return;a.pending=true;a.requestedMode=b.dataset.mode;controls();measure('material-start');a.switchTimer=setTimeout(()=>a.fail('The finish could not update. Your photograph is retained. Tap Retry 3D.'),15000);a.post('locked-colourway',{mode:b.dataset.mode});};
 const promise=new Promise((resolve,reject)=>{a.resolve=resolve;a.reject=reject;a.timer=setTimeout(()=>a.fail('3D preparation took too long on this device. Your photograph is retained. Tap Retry 3D.',{retryRenderer:false}),45000);});
 a.stage('navigation',turbo?'Opening Turbo Bee 6.3':'Opening your personalised 3D sign');
 a.clock=setInterval(()=>{if(active===a&&!a.ready)a.options.onProgress?.(a.label+' · '+Math.floor((performance.now()-a.started)/1000)+'s. You can return to the photograph.');},1000);
 const legacy=rollback==='approved'||rollback==='buffers';
 // This isolated candidate uses the same normal button. A live private QA
 // invitation admits pending exact resources; unsigned visitors retain fallback.
 let preparedQA=false;
 try{const state=JSON.parse(localStorage.getItem('mme-customer-startup-outbox-v3')||'null'),part=state?.ticket?.split('.')[0];if(part){const q=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/')));preparedQA=q.kind==='startup-qa'&&q.channel==='qa'&&q.exp>Date.now();}}catch{}
 const preparationOptions='&legacyContact=off&deferShadowSource=1'+(options.graphicsAdmission?'&awaitGraphicsAdmission=1':'')+(preparedQA?'&preparedShadowAudit=1':'');
 frame.src=(legacy?(turbo?(rollback==='buffers'?'/customer-gpu-v030-r2/buffer-rollback.html':turboRoute):'/customer-viewer-v029/scene.html?product=botanical-bee'):'/mobile-adaptive-v032/scene.html?product='+encodeURIComponent(c.productId)+preparationOptions+(rollback==='baseline'?'&mode=baseline':''))+'#'+new URLSearchParams({jobId,number:c.number,address:c.address,sizeId:c.sizeId,variant:'baseline',mode:modeFor(c),geometryHash:expectedGeometryHash,config:JSON.stringify(c)});
 shell.querySelector('.locked-viewer-stage').append(frame);container.append(shell);
 return promise;
}

export function releasePausedLockedViewer(){if(active?.paused)closeLockedViewer();}
