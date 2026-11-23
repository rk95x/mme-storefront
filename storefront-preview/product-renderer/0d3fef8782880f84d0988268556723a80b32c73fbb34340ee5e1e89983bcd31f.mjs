import {installHostedRelay} from '../testing/hosted-render-relay.mjs';
import {observeAssetTiming} from '../testing/asset-timing-observer.mjs';
import {safeRecord} from '../testing/render-log-output.mjs';
// Only classified diagnostics leave the renderer; arbitrary exception text is private.
export function safeRenderReason(value){
 const text=String(value?.message||value||'');
 const codes=['no-qualified-exact-resource','rejected-resource','no-qualified-envelope','downloaded','failed','hit','miss','unavailable','write-failed','invalid','complete','interactive'];
 if(codes.includes(text.toLowerCase()))return text.toLowerCase();
 for(const [pattern,reason] of [[/timeout|timed out|too long|did not resume|could not update|deadline|exceeded.*(?:ms|seconds)/i,'timeout'],[/integrity|digest|sha256|hash mismatch/i,'integrity-check-failed'],[/abort|cancel|disposed|page hidden/i,'cancelled-or-disposed'],[/context lost|WebGL health/i,'graphics-context-error'],[/HTTP\s+(\d{3})/i,'http-error'],[/network|fetch|connection/i,'network-error'],[/capability|qualif/i,'qualification-miss'],[/cache.*blocked/i,'cache-blocked'],[/validation|geometry.*mismatch/i,'geometry-validation-failed'],[/fallback/i,'fallback'],[/progress/i,'progress-update'],[/checkpoint|selected/i,'checkpoint'],[/sharing.*in-flight/i,'in-flight-reuse'],[/admission granted/i,'graphics-admitted'],[/return|resumed/i,'photographic-return']])if(pattern.test(text))return reason==='http-error'?reason+'-'+text.match(pattern)[1]:reason;
 return 'detail-suppressed';
}
// Observation only. No rendering settings, requests, cache keys or scene data.
export function createRenderLogger({now=()=>performance.now(),wall=()=>Date.now(),write=(line,error)=>console[error?'error':'log'](line),context='browser',schedule=fn=>setInterval(fn,1000),unschedule=id=>clearInterval(id)}={}){
 const active=new Map(),sinks=new Set();let serial=0,timer;
 const clean=value=>String(value??'').replace(/[\r\n\u0000-\u001f]/g,' ').replace(/https?:\/\/\S+/g,'[URL]').slice(0,240);
 const descriptions={'customer.tap-to-interactive':'Total time from customer 3D tap to actual interaction','customer.request-and-photograph-drain':'Requesting 3D while the current photograph drains','startup.graphicsAdmission':'Waiting for exclusive graphics access','startup.scene.module-and-initialisation':'Loading and initialising the existing 3D scene','geometry.awaitInitial':'Waiting for the personalised canonical model','shadow.begin':'Loading or preparing the approved wall shadow','shadow.batch':'Completing the existing shadow sample batch','shadow.complete':'Waiting for shadow GPU completion and readback','reflections.prepare':'Preparing the approved reflections','finishes.prepare':'Preparing the approved material finishes','first-live-render':'Rendering and copying the first complete interactive image','photograph.full-request-to-image-ready':'Total photographic request until decoded image is ready'};
 const emit=(event,token,extra={})=>{try{const at=wall(),elapsed=Math.max(0,now()-token.startMs);const record={at:new Date(at).toISOString(),context,id:token.id,stage:token.stage,operation:descriptions[token.stage]||token.stage.replace(/[._-]/g,' '),event,startedAt:token.startedAt,elapsedMs:Math.round(elapsed*1000)/1000,...extra};write('[MME_RENDER] '+JSON.stringify(record),event==='ERROR');for(const sink of sinks){try{sink(record);}catch{}}}catch{/* Logging must not fail a render. */}};
 const tick=()=>{for(const token of active.values()){const elapsed=now()-token.startMs;if(elapsed-token.lastWait>=5000){token.lastWait=elapsed;emit('WAIT',token,{message:'Still waiting for this stage; overlapping stages are reported separately.'});}}};
 function begin(stage){const token={id:context+'-'+(++serial),stage:clean(stage),startMs:now(),startedAt:new Date(wall()).toISOString(),lastWait:0};active.set(token.id,token);emit('START',token);if(!timer){try{timer=schedule(tick);timer?.unref?.();}catch{}}return token;}
 function end(token,error=null,outcome='complete'){if(!token||!active.delete(token.id))return;const endedAt=new Date(wall()).toISOString();emit(error?'ERROR':'END',token,{finishedAt:endedAt,durationMs:Math.round(Math.max(0,now()-token.startMs)*1000)/1000,outcome:error?'error':clean(outcome),...(error?{error:safeRenderReason(error)}:{})});if(!active.size&&timer){try{unschedule(timer);}catch{}timer=null;}}
 function note(stage,message){const token={id:context+'-event',stage:clean(stage),startMs:now(),startedAt:new Date(wall()).toISOString()};emit('INFO',token,{message:safeRenderReason(message)});}
 async function span(stage,fn){const token=begin(stage);try{const value=await fn();end(token);return value;}catch(error){end(token,error);throw error;}}
 function sync(stage,fn){const token=begin(stage);try{const value=fn();end(token);return value;}catch(error){end(token,error);throw error;}}
 function asset(data){const token={id:context+'-asset-'+(++serial),stage:'assets.resource',startMs:now(),startedAt:new Date(wall()).toISOString()};const record=safeRecord({at:new Date(wall()).toISOString(),context,id:token.id,stage:token.stage,event:'INFO',...data});if(record)emit('INFO',token,record);}
 return {begin,end,note,span,sync,tick,asset,addSink(fn){sinks.add(fn);return()=>sinks.delete(fn);}};
}
let scope='browser';try{if(typeof document==='undefined')scope='browser-worker';else if(globalThis.parent!==globalThis)scope='browser-frame';scope+=':'+globalThis.crypto.randomUUID().slice(0,8);}catch{}
export const renderLog=createRenderLogger({context:scope});
if(typeof location!=='undefined'){try{installHostedRelay(renderLog);observeAssetTiming(renderLog);}catch{console.warn('[MME_RENDER_DELIVERY] Diagnostic relay unavailable');}} 

// Additive listeners only; do not intercept clicks, messages or rendering state.
export function installCustomerRenderLogs(win=globalThis){
 if(!win.document||win.__mmeCustomerRenderLogs)return;win.__mmeCustomerRenderLogs=true;
 let total,stage,stageName,colour,visibilityObserver;
 const finish=(error,outcome)=>{visibilityObserver?.disconnect();renderLog.end(stage,error,outcome);stage=null;stageName=null;renderLog.end(total,error,outcome);total=null;};
 win.document.addEventListener('click',e=>{const button=e.target.closest?.('#open-browser-3d');if(!button||!e.isTrusted||button.disabled)return;const slot=win.document.querySelector('#browser-3d-slot');if(slot?.hidden){finish(null,'superseded');total=renderLog.begin('customer.tap-to-interactive');stageName='request';stage=renderLog.begin('customer.request-and-photograph-drain');watchVisibility();}},true);
 win.addEventListener('mme-test-measure',e=>{const d=e.detail||{};
  if(d.event==='viewer-stage'&&total){if(d.stage!==stageName){renderLog.end(stage,d.stage==='timeout'?Error('timeout'):null);stageName=d.stage;stage=renderLog.begin('customer.'+d.stage);}else renderLog.note('customer.'+d.stage,'Progress update');}
  if(d.event==='graphics-admitted')renderLog.note('customer.photograph-drain','Exclusive graphics admission granted');
  if(d.event==='viewer-ready')renderLog.note('customer.renderer-ready','Renderer checkpoint');
  if(d.event==='viewer-error')finish(Error('Viewer reported failure; see renderer stage error'),'failed');
  if(d.event==='material-start'){renderLog.end(colour,null,'superseded');colour=renderLog.begin('customer.colour-change');}
  if(d.event==='material-ready'){renderLog.end(colour);colour=null;}
 });
 function checkVisibility(){
  if(!total)return;const editor=win.document.querySelector('#editor'),slot=win.document.querySelector('#browser-3d-slot');
  if(editor?.classList.contains('live-3d-open')&&!slot?.hidden&&slot?.style.opacity==='1'){
   renderLog.note('customer.first-visible-frame','Renderer checkpoint');finish(null,'interactive');
  }else if(editor&&!editor.open)finish(null,'closed');
  else if(win.document.querySelector('#open-browser-3d')?.textContent.includes('Retry'))finish(Error('Viewer startup failure'),'failed');
 }
 // Observe only while this logger owns an active 3D timing interval.
 // Idle cinematic/catalogue mutations cannot produce useful visibility evidence.
 function watchVisibility(){if(!win.MutationObserver||!win.document.body)return;visibilityObserver??=new win.MutationObserver(checkVisibility);visibilityObserver.observe(win.document.body,{subtree:true,attributes:true,attributeFilter:['class','style','open','hidden'],childList:true});}
 win.addEventListener('pagehide',()=>{finish(null,'page-hidden-or-disposed');renderLog.end(colour,null,'page-hidden-or-disposed');});
 win.document.addEventListener('click',e=>{if(e.target.closest?.('.live-back,.dialog-close'))finish(null,'returned-or-closed');},true);
}
