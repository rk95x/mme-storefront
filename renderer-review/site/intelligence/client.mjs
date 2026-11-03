import {SCHEMA,consentVersion,phoneModels,browsers,cleanSession} from './schema.mjs';
import {recommendQuality} from './quality-policy.mjs';
const prefKey='mme-intelligence-preferences-v1',proofKey='mme-intelligence-erasure-v1',sessionKey='mme-intelligence-session-v1';
const read=(key,store=localStorage)=>{try{return JSON.parse(store.getItem(key));}catch{return null;}};
const write=(key,value,store=localStorage)=>{try{store.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
const freshSecret=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
async function api(path,data,headers={}){const r=await fetch('/testing/api/'+path,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(data),credentials:'same-origin',cache:'no-store'});const body=await r.json();if(!r.ok)throw Error(body.error||'Submission unavailable');return body;}
function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
export async function startIntelligence(collector){
 const catalogue=await fetch('/intelligence/catalogue-allowlist.json').then(r=>r.json());
 let preferences=read(prefKey)||{version:consentVersion,diagnostics:false,behaviour:false},session=read(sessionKey,sessionStorage),invited=false,stage=document.querySelector('[data-journey-step]')?.dataset.journeyStep||'unknown',product=null,lastInteraction=performance.now(),lastAction=null,visible=new Set(),lastUpload=0,uploading=false,pending=false;
 const release=collector.config;
 collector.subscribe(()=>{if(preferences.diagnostics)pending=true;});
 if(!session||session.release!==release.release||session.build!==release.build||Date.now()-session.started>=86400000)session={sessionId:crypto.randomUUID(),deletionSecret:freshSecret(),release:release.release,build:release.build,started:Date.now(),revision:0,events:[]};
 const persist=()=>write(sessionKey,session,sessionStorage);
 const say=t=>{const el=document.querySelector('[data-intelligence-notice]');if(el)el.textContent=t;};
 const remembered=()=>{const now=Date.now(),ps=(read(proofKey)||[]).filter(p=>p.expires>now);if(!ps.some(p=>p.sessionId===session.sessionId))ps.push({sessionId:session.sessionId,deletionSecret:session.deletionSecret,expires:now+30*86400000});return write(proofKey,ps);};
 function profile(){const p=collector.data.profile||{},match=(p.browser||'').match(/^(\S+)\s+(\d+)/),name=match?.[1];return {browser:({SamsungBrowser:'Samsung Internet',EdgiOS:'Edge',EdgA:'Edge',FxiOS:'Firefox',CriOS:'Chrome',Edg:'Edge',Chrome:'Chrome',Version:'Safari',Safari:'Safari',Firefox:'Firefox'}[name])||'Unknown',browserMajor:match?Number(match[2]):null,os:p.os,deviceClass:p.deviceClass,webglSupported:p.webglVersion?true:null,webglVersion:p.webglVersion?.includes('2.0')?'2':p.webglVersion?'1':null,maxTextureSize:p.maxTextureSize,gpuFamily:p.gpuRenderer?'browser-masked':'unavailable',deviceMemoryGiB:p.deviceMemoryGiB,logicalProcessors:p.logicalProcessors,screenBucket:p.screenWidth==null?null:p.screenWidth<600?'small':p.screenWidth<1200?'medium':'large',pixelRatioBucket:p.pixelRatio==null?null:p.pixelRatio>=3?'3+':p.pixelRatio>=2?'2':'1',networkType:p.networkType,networkRttMs:p.networkRttMs};}
 function report(){return cleanSession({schema:SCHEMA,dataset:'TEST',sessionId:session.sessionId,release:release.release,build:release.build,revision:Math.max(1,session.revision),consent:preferences,reference:{model:preferences.model,usualBrowser:preferences.usualBrowser},profile:profile(),measurements:collector.data.measurements,errors:collector.data.errors,events:session.events},{catalogue,invited});}
 function active(){return preferences.diagnostics||preferences.behaviour;}
 function event(type,extra={}){if(!preferences.behaviour)return;if(type==='active_dwell'){const old=session.events.find(e=>e.type===type&&e.product===extra.product);if(old&&old.durationSeconds+(extra.durationSeconds||0)<=300){old.durationSeconds+=extra.durationSeconds||0;pending=true;persist();return;}}session.events.push({type,stage,product,atSeconds:(Date.now()-session.started)/1000,...extra});session.events=session.events.slice(-160);pending=true;persist();}
 async function upload(force=false){
  if(!active()||uploading||(!force&&(!pending||Date.now()-lastUpload<300000)))return;
  if(!remembered()){say('Local storage is unavailable. Nothing sent; download your JSON instead.');return;}
  uploading=true;lastUpload=Date.now();try{session.revision++;persist();const ticket=await api('ticket',{}),result=await api('intelligence/session',{report:report(),deletionSecret:session.deletionSecret,invitation:preferences.invitation},{'x-mme-ticket':ticket.ticket});pending=false;say('Private report saved · revision '+result.revision+' · retained up to 30 days. Codex does not receive it automatically.');}catch{say('Report not confirmed saved. Retry later or download JSON. Browsing is unaffected.');}finally{uploading=false;}
 }
 async function validateInvite(){const supplied=new URLSearchParams(location.hash.slice(1)).get('invite');if(supplied){if(preferences.invitation!==supplied)preferences.introSeen=false;preferences.invitation=supplied;history.replaceState(null,'',location.pathname);}
  if(preferences.invitation){try{invited=(await api('intelligence/invitation',{invitation:preferences.invitation})).invited;}catch{invited=false;}}
 }
 addEventListener('storage',e=>{if(e.key!==prefKey)return;preferences=read(prefKey)||{version:consentVersion,diagnostics:false,behaviour:false};if(!preferences.diagnostics)collector.clear();if(!preferences.behaviour){session.events=[];persist();}});
 await validateInvite();
 if(preferences.version!==consentVersion)preferences={version:consentVersion,diagnostics:false,behaviour:false};
 if(preferences.diagnostics)collector.analyse();
 if(active()){remembered();persist();pending=true;event('stage');setTimeout(()=>upload(true),1500);}
 addEventListener('mme-test-stage',e=>{const next=e.detail?.stage;if(typeof next!=='string')return;stage=next;event('stage');});
 addEventListener('mme-test-measure',e=>{if(e.detail?.event==='viewer-error')event('error');if(preferences.diagnostics)pending=true;});
 // Reusable semantic events carry catalogued IDs only, never form text or URLs.
 addEventListener('mme-intelligence',e=>{const d=e.detail||{};if(['save','recovery_return','basket_add','checkout_start','motion_on','motion_off','touch_rotation','delay'].includes(d.type))event(d.type,{product:catalogue.products.includes(d.product)?d.product:product,durationSeconds:d.durationSeconds});});
 const interact=()=>{lastInteraction=performance.now();};
 for(const name of ['pointerdown','keydown','scroll'])addEventListener(name,interact,{passive:true});
 document.addEventListener('click',e=>{
  const target=e.target.closest?.('[data-open],[data-face],a');if(!target)return;
  if(target.dataset.open&&catalogue.products.includes(target.dataset.open)){product=target.dataset.open;event('design_inspect');}
  if(target.dataset.face&&!target.classList.contains('chosen')){event('front_change',{material:target.dataset.face});event('customise');}
  const action=target.dataset.open||target.dataset.face;if(action&&lastAction?.id===action&&performance.now()-lastAction.at<1500)event('repeated_action');if(action)lastAction={id:action,at:performance.now()};
  if(target.tagName==='A'&&target.getAttribute('href')?.startsWith('/')&&!target.getAttribute('href').startsWith('//'))event('in_site_exit');
 },{passive:true,capture:true});
 document.addEventListener('change',e=>{if(e.target.matches('[name=back]')){event('back_change',{material:e.target.value});event('customise');}if(e.target.matches('[name=sizeId]')){event('size_change',{size:e.target.value});event('customise');}});
 const observed=new WeakSet(),io=new IntersectionObserver(entries=>{for(const en of entries){const id=en.target.dataset.product;if(!catalogue.products.includes(id))continue;if(en.isIntersecting&&en.intersectionRatio>=.5){if(!visible.has(id))event('design_view',{product:id});visible.add(id);}else visible.delete(id);}}, {threshold:.5});
 function observe(){for(const id of visible)if(!document.querySelector('[data-product=\"'+id+'\"]'))visible.delete(id);for(const el of document.querySelectorAll('[data-product]'))if(!observed.has(el)){observed.add(el);io.observe(el);}}
 observe();new MutationObserver(observe).observe(document.body,{childList:true,subtree:true});
 setInterval(()=>{if(document.visibilityState!=='visible')return;if(performance.now()-lastInteraction<30000&&visible.size){const perDesign=5/visible.size;for(const id of visible)event('active_dwell',{product:id,durationSeconds:perDesign});}upload();},5000);
 const frames=new WeakSet();function attach(){for(const frame of document.querySelectorAll('.acceptance-locked-viewer iframe')){if(frames.has(frame))continue;frames.add(frame);const bind=()=>{try{frame.contentDocument?.addEventListener('pointerdown',()=>{event('touch_rotation');interact();},{passive:true});}catch{}};frame.addEventListener('load',bind);bind();}}
 attach();new MutationObserver(attach).observe(document.body,{childList:true,subtree:true});
 const form=document.querySelector('#intelligence-settings');
 if(form){
  const $=id=>document.getElementById(id);$('reference-fields').hidden=false;$('invited-intro').hidden=!invited||preferences.introSeen===true;
  for(const [id,values]of [['model',phoneModels],['usual-browser',browsers]])for(const value of values){const option=document.createElement('option');option.value=option.textContent=value;$(id).append(option);}
  $('model').value=preferences.model||phoneModels[0];$('usual-browser').value=preferences.usualBrowser||'Unknown';$('diagnostics').checked=preferences.diagnostics;$('behaviour').checked=preferences.behaviour;
  $('release').textContent=release.release+' · build '+release.build;
  form.onsubmit=async e=>{e.preventDefault();const previousDiagnostics=preferences.diagnostics;preferences={...preferences,version:consentVersion,diagnostics:$('diagnostics').checked,behaviour:$('behaviour').checked,introSeen:invited||preferences.introSeen===true,model:$('model').value,usualBrowser:$('usual-browser').value,reference:$('diagnostics').checked,welcomeVersion:1};write(prefKey,preferences);$('invited-intro').hidden=true;if(preferences.diagnostics)collector.analyse();else if(previousDiagnostics)collector.clear();if(!preferences.behaviour)session.events=[];persist();pending=true;say(active()?'Choices saved. Preparing your consented report.':'Choices saved. Central analytics are off. Use Withdraw to erase previously sent reports.');if(active())await upload(true);};
  $('analyse').onclick=()=>{if(!$('diagnostics').checked){say('Select diagnostic consent and save your choices before Device Analysis.');return;}if(!preferences.diagnostics){say('Save your consent choices first.');return;}collector.analyse();pending=true;const r=report();$('analysis').textContent=JSON.stringify({profile:r.profile,measurements:r.measurements,classification:r.classification,qualityRecommendation:recommendQuality({classification:r.classification})},null,2);say('Device Analysis complete. Unavailable values remain null; quality is unchanged.');};
  $('send').onclick=()=>{if(!active())say('Enable at least one optional consent and save your choices first.');else upload(true);};
  $('download').onclick=()=>{if(!active()){say('No consented session to export.');return;}download(report(),'MME-consented-TEST-session.json');};
  $('withdraw').onclick=async()=>{preferences={version:consentVersion,welcomeVersion:1,diagnostics:false,behaviour:false};write(prefKey,preferences);collector.clear();$('diagnostics').checked=$('behaviour').checked=false;$('analysis').textContent='Diagnostics cleared. Collection is off.';$('reference-fields').hidden=true;$('invited-intro').hidden=true;const proofs=(read(proofKey)||[]).filter(p=>p.expires>Date.now()),pendingProofs=[];for(const proof of proofs){try{await api('intelligence/withdraw',{sessionId:proof.sessionId,deletionSecret:proof.deletionSecret});}catch{pendingProofs.push(proof);}}write(proofKey,pendingProofs);session={sessionId:crypto.randomUUID(),deletionSecret:freshSecret(),release:release.release,build:release.build,started:Date.now(),revision:0,events:[]};sessionStorage.removeItem(sessionKey);say(pendingProofs.length?'Collection stopped. Some server deletions are not confirmed; retry Withdraw when connected.':'Collection stopped. Reports for sessions remembered in this browser were deleted. Other-browser reports expire within 30 days.');};
 }
 return {report,upload,event,active};
}
