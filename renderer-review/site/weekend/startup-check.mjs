// The existing normal customer 3D button, under a scoped private QA invitation.
// No diagnostic entry button, fixture automation or manual export.
export function installStartupCapture({win=window,doc=document,storage=localStorage}={}){
 const key='mme-customer-startup-outbox-v3',fragment=new URLSearchParams(win.location.hash.slice(1));
 let state;try{state=JSON.parse(storage.getItem(key)||'null');}catch{}
 state=state?.schema===3?state:{schema:3,ticket:null,outbox:[],last:null};
 if(fragment.get('qa')){state.ticket=fragment.get('qa');win.history.replaceState(win.history.state,'',win.location.pathname+win.location.search);}
 // The signed invitation is the owner's explicit private QA collection authorisation.
 if(!state.ticket)return;
 let active=null,sending=false,retryTimer=null,storageFailed=false;
 const persist=()=>{try{storage.setItem(key,JSON.stringify(state));storageFailed=false;return true;}catch{storageFailed=true;return false;}};
 persist();
 const profile=()=>{const n=win.navigator,ua=n.userAgent;return{browser:(ua.match(/SamsungBrowser\/[\d.]+/)||ua.match(/(?:Chrome|CriOS|Version)\/[\d.]+/)||['Unknown'])[0],os:(ua.match(/Android [\d.]+/)||ua.match(/(?:iPhone OS|CPU OS) [\d_]+/)||[n.userAgentData?.platform||n.platform||'Unknown'])[0],deviceClass:/Mobile|Android/.test(ua)?'mobile':'desktop',screenWidth:win.screen.width,screenHeight:win.screen.height,pixelRatio:win.devicePixelRatio,logicalProcessors:n.hardwareConcurrency,deviceMemoryGiB:n.deviceMemory};};
 const frame=()=>doc.querySelector('#browser-3d-slot iframe');
 function status(text){let node=doc.querySelector('#startup-save-status'),host=doc.querySelector('#viewer-status')||doc.querySelector('#editor');if(!host)return;if(!node){node=doc.createElement('span');node.id='startup-save-status';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.style.cssText='display:block;padding:6px 0;margin:0;color:#173c31;background:#fff;border:1px solid #738474;border-radius:6px;font:14px system-ui';host.append(node);}node.textContent=text;}
 function show(){if(active&&!active.ended){status('Recording 3D startup automatically…');return;}const last=state.last;if(!last)return;if(last.saved)status('SAVED — startup '+(last.tapToInteractiveMs==null?'failure recorded':(last.tapToInteractiveMs/1000).toFixed(2)+' seconds')+'. Private collector receipt confirmed.');else status(storageFailed?'NOT SAVED — device storage unavailable; upload will still be attempted.':'Saving startup result… automatic retry is enabled.');}
 function schedule(){if(!retryTimer)retryTimer=win.setTimeout(()=>{retryTimer=null;void flush();},5000);}
 async function flush(){if(sending||!state.outbox.length)return;sending=true;
  try{while(state.outbox.length){const index=state.outbox.findIndex(x=>!x.blocked);if(index<0)break;const item=state.outbox[index];try{
    const response=await win.fetch('/testing/api/startup-check',{method:'POST',headers:{'content-type':'application/json','x-mme-startup-ticket':item.ticket},body:item.body,keepalive:true,signal:AbortSignal.timeout(10000)});
    const receipt=await response.json(),payload=JSON.parse(item.body);
    if(response.status>=400&&response.status<500&&![408,429].includes(response.status)){item.blocked={status:response.status};persist();status('NOT SAVED — the collector refused this result. The recorded data remains on this device.');continue;}
    if(!response.ok||!receipt.stored||receipt.collectionChannel!=='qa'||!receipt.id||receipt.attemptId!==payload.attemptId||receipt.checkpoint!==payload.checkpoint)throw Error('Collector did not confirm this result');
    state.outbox.splice(index,1);if(['interactive','failure','timeout','cancelled'].includes(payload.checkpoint)&&state.last?.attemptId===payload.attemptId){state.last.saved=true;state.last.receiptId=receipt.id;}
    persist();show();
   }catch{schedule();if(active?.ended||!active)status('NOT SAVED YET — connection or collector unavailable. Results are retained for automatic retry.');break;}}
  }finally{sending=false;}
 }
 function queue(name){if(!active||active.checkpoints.has(name))return;active.checkpoints.add(name);
  const payload={checkpoint:name,attemptId:active.id,consent:true,trustedTap:true,visible:!doc.hidden,elapsedMs:win.performance.now()-active.tap,tapToInteractiveMs:active.interactiveMs,profile:active.profile,configuration:active.configuration,geometryHash:active.geometryHash,stages:active.stages.slice(),timeline:active.timeline.slice(),spans:active.spans.slice(),selection:active.selection,errors:active.errors.slice(),clientRevision:'normal-button-3'};
  state.outbox.push({ticket:active.ticket,body:JSON.stringify(payload)});persist();void flush();
 }
 function stage(name){if(!active||active.ended)return;const elapsedMs=win.performance.now()-active.tap;active.timeline.push({stage:name,elapsedMs});if(active.timeline.length>96)active.timeline.shift();if(!active.stages.some(s=>s.stage===name))active.stages.push({stage:name,elapsedMs});if(['navigation','canonical','scene','shadow','reflections','finishes','first-frame','fallback','resume'].includes(name))queue(name);}
 function collectFrame(){if(!active)return;try{const w=frame()?.contentWindow,report=w?.MMEPerf?.report?.();if(report){active.configuration=report.configuration||active.configuration;active.geometryHash=report.geometryHash||active.geometryHash;active.selection=report.selection||null;active.spans=(report.spans||[]).filter(s=>!s.name.startsWith('frame.')).slice(-80).map(s=>({name:s.name,startMs:s.startMs+report.timeOrigin-win.performance.timeOrigin-active.tap,durationMs:s.durationMs}));}else if(frame()){const q=new URLSearchParams(new URL(frame().src).hash.slice(1));active.configuration=JSON.parse(q.get('config')||'null');active.geometryHash=q.get('geometryHash');}}catch{}}
 function finish(outcome){if(!active||active.ended)return;collectFrame();stage(outcome);active.interactiveMs=outcome==='interactive'?win.performance.now()-active.tap:null;active.ended=true;win.clearTimeout(active.timer);state.last={attemptId:active.id,tapToInteractiveMs:active.interactiveMs,saved:false};queue(outcome);persist();show();}
 doc.addEventListener('click',e=>{const button=e.target.closest?.('#open-browser-3d'),slot=doc.querySelector('#browser-3d-slot');if(!button||!e.isTrusted||button.disabled)return;
  if(slot&&!slot.hidden){if(active&&!active.ended)finish('cancelled');return;}
  if(active&&!active.ended)finish('cancelled');
  active={id:win.crypto.randomUUID(),ticket:state.ticket,tap:win.performance.now(),profile:profile(),configuration:null,geometryHash:null,stages:[],timeline:[],spans:[],errors:[],selection:null,checkpoints:new Set(),interactiveMs:null,ended:false};
  // Persist the tap before any renderer work; uploads never block normal startup.
  stage('navigation');show();active.timer=win.setTimeout(()=>finish('timeout'),180000);
 },true);
 win.addEventListener('mme-test-measure',e=>{if(!active||active.ended)return;if(e.detail?.event==='viewer-stage'){collectFrame();stage(e.detail.stage);if(['failure','timeout'].includes(e.detail.stage))finish(e.detail.stage);}if(e.detail?.event==='viewer-error')finish('failure');});
 win.addEventListener('message',e=>{if(!active||active.ended||e.origin!==win.location.origin||e.source!==frame()?.contentWindow)return;if(['composition-error','mme-live-error','bench-failure'].includes(e.data?.type)){active.errors.push({kind:'viewer',stage:'viewer',category:'runtime-error',atMs:win.performance.now()-active.tap});collectFrame();} });
 new win.MutationObserver(()=>{if(!active||active.ended)return;const editor=doc.querySelector('#editor');if(editor?.classList.contains('live-3d-open'))finish('interactive');else if(editor&&!editor.open)finish('cancelled');else if(doc.querySelector('#open-browser-3d')?.textContent.includes('Retry'))finish('failure');}).observe(doc.body,{subtree:true,attributes:true,attributeFilter:['class','open'],childList:true});
 doc.addEventListener('visibilitychange',()=>{if(active&&!active.ended&&doc.hidden){collectFrame();queue('hidden');}if(!doc.hidden)void flush();});
 win.addEventListener('online',()=>void flush());win.addEventListener('pageshow',()=>{show();void flush();});
 win.addEventListener('error',()=>{if(active&&!active.ended){active.errors.push({kind:'javascript',stage:'viewer',category:'runtime-error',atMs:win.performance.now()-active.tap});queue('error');}});
 win.addEventListener('unhandledrejection',()=>{if(active&&!active.ended){active.errors.push({kind:'promise',stage:'viewer',category:'runtime-error',atMs:win.performance.now()-active.tap});queue('error');}});
 void flush();return {flush,snapshot:()=>({activeAttempt:active?.id,pending:state.outbox.length,last:state.last,storageFailed})};
}
if(typeof window!=='undefined')installStartupCapture();
