import './startup-check.mjs';
if(new URLSearchParams(location.search).get('review')==='mobile'){
 const records=[],events=[];let current=null,serial=0;
 const box=document.createElement('details');box.id='mobile-review';box.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9999;max-width:320px;padding:10px;background:#fff;color:#172022;border:1px solid #888;border-radius:8px;font:14px system-ui';
 box.innerHTML='<summary>3D candidate test</summary><p>Keep moving the sign for 60 seconds. Check all three metals, phone motion and return to photography. Results stay on this device.</p><label>Phone / browser / OS<input id="review-device" placeholder="Device and version from Settings"></label><label>Observed problems<textarea id="review-notes" placeholder="Movement, image differences, heat, freezes"></textarea></label><button type="button" id="review-download">Download test results</button><p id="review-status">No 3D run recorded yet.</p>';
 document.body.append(box);
 const report=()=>({schema:'mme-mobile-customer-review/1',candidate:'0.1.32-mobile-adaptive-candidate',physicalDeviceVerified:false,deviceDeclared:box.querySelector('input').value,notes:box.querySelector('textarea').value,userAgent:navigator.userAgent,at:new Date().toISOString(),records,events,photoGateAtExport:gate()});
 globalThis.__mmeMobileReview={report};
 const gate=()=>globalThis.__mmePhotoSession?structuredClone(globalThis.__mmePhotoSession):null;
 function sample(){if(!current)return;const frame=document.querySelector('#browser-3d-slot iframe');try{const w=frame?.contentWindow;if(w?.MMEPerf){current.viewer=w.MMEPerf.report();current.source=frame.getAttribute('src')?.split('#')[0];current.frameTimeOrigin=w.performance.timeOrigin;current.segments??=[];let segment=current.segments.at(-1);if(!segment||segment.timeOrigin!==current.frameTimeOrigin){segment={timeOrigin:current.frameTimeOrigin,source:current.source};current.segments.push(segment);}segment.viewer=current.viewer;}
   if(w?.mmeLive){const s=w.mmeLive.state();if(s.error)current.errors.push({at:performance.now(),message:s.error});}
  }catch(e){current.errors.push({at:performance.now(),message:e.message});}
  const g=gate();current.photoSamples.push({at:performance.now(),suspended:g?.suspended,active:g?.active,started:g?.started,finished:g?.finished});if(current.photoSamples.length>180)current.photoSamples.shift();
 }
 function finish(reason){if(!current)return;sample();current.end=performance.now();current.endReason=reason;current.gateEnd=gate();const frames=(current.segments||[]).flatMap(s=>(s.viewer?.frames||[]).map(f=>({...f,parentAtMs:s.timeOrigin+f.atMs-performance.timeOrigin}))),ready=current.interactiveAt??current.tapAt;
  current.fpsWindows=[0,5,10,30,55].map(second=>{const start=ready+second*1000,end=start+5000;const n=frames.filter(f=>f.parentAtMs>=start&&f.parentAtMs<end).length;return{fromSeconds:second,toSeconds:second+5,completed:current.end>=end,fps:current.end>=end?n/5:null,definition:'Completed frames in wall-clock window; valid sustained FPS only while tester continuously moves sign'};});
  current=null;
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('button');if(!button)return;
  if(button.id==='open-browser-3d'&&document.querySelector('#browser-3d-slot')?.hidden){finish('new-run');current={id:++serial,trustedTap:e.isTrusted,tapAt:performance.now(),interactiveAt:null,firstFrameAt:null,errors:[],photoSamples:[],gateBefore:gate()};records.push(current);}
  else if(button.matches('.live-back,.dialog-close')||(button.id==='open-browser-3d'&&!document.querySelector('#browser-3d-slot')?.hidden))finish('explicit-photo-return-or-close');
 },true);
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==document.querySelector('#browser-3d-slot iframe')?.contentWindow||!current)return;
  if(e.data?.type==='viewer-stage'&&e.data.stage==='first-frame'&&!current.firstFrameAt)current.firstFrameAt=performance.now();
  if(['composition-error','mme-live-error'].includes(e.data?.type))current.errors.push({at:performance.now(),message:e.data.message||e.data.type});
 });
 new MutationObserver(()=>{if(current&&!current.interactiveAt&&document.querySelector('#editor')?.classList.contains('live-3d-open')){current.interactiveAt=performance.now();current.tapToInteractiveMs=current.interactiveAt-current.tapAt;current.tapToFirstFrameMs=current.firstFrameAt?current.firstFrameAt-current.tapAt:null;current.gateInteractive=gate();box.querySelector('#review-status').textContent='Run '+current.id+': interactive in '+(current.tapToInteractiveMs/1000).toFixed(2)+' s. Keep moving for 60 seconds.';}}).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
 setInterval(sample,1000);
 document.addEventListener('visibilitychange',()=>events.push({type:document.hidden?'hidden':'visible',at:performance.now()}));
 box.querySelector('#review-download').onclick=async()=>{sample();if(current){const saved=current;finish('export');current=saved;}const r=report();try{r.release=await(await fetch('/product-renderer/testing/release.json')).json();}catch{}const blob=new Blob([JSON.stringify(r,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mme-mobile-v032-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
}
