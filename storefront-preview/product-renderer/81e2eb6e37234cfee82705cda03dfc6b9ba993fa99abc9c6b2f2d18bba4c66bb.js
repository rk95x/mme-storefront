// Input and message bridge only. All geometry, materials and rendering belong
// to the retained approved scene exposed by mmeLive in still-app.js.
const api=window.mmeLive;
if(!api?.outputCanvas||!api.enter||!api.pause||!api.setTarget)throw Error('The approved live-scene adapter is unavailable.');
const query=new URLSearchParams(location.hash.slice(1)),jobId=query.get('jobId');
const result=window.reviewJobResult,receipt=result?.receipt;
if(!jobId||result?.status!=='complete'||receipt?.jobId!==jobId)throw Error('Live 3D requires the completed approved photograph.');
const identity={number:receipt.requested.number,address:receipt.requested.address,geometryHash:receipt.geometryHash};
const origin=location.origin,clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const limits=api.state().limits,gains={yaw:1.8,pitch:1.65};
let wanted=false,disposed=false,commandEpoch=0,motionWanted=false,motionListening=false,motionActive=false,permissionGranted=false,permissionPending=false,neutral=null,anchor=null,sensorAt=0,sensorStart=0,pinch=0;
const pointers=new Map();
// Bounded observation only: fixed codes, no coordinates, text or sensor values.
const inputSeen=new Set();let inputFrameBaseline=null;
function inputNote(code){if(inputSeen.has(code)||inputSeen.size>=32)return;inputSeen.add(code);try{globalThis.MMEPerf?.mark('customer.input.bridge.'+code);}catch{}}
function inputFrame(liveState){try{if(inputFrameBaseline!==null&&(liveState||api.state()).frameCount>inputFrameBaseline){inputFrameBaseline=null;inputNote('frame-after-target');}}catch{}}

const shell=document.createElement('section');shell.id='live-shell';shell.setAttribute('aria-label','Interactive '+identity.number+' '+identity.address+' sign');
shell.innerHTML='<div id="live-surface" tabindex="0" aria-label="Drag to rotate and tilt the sign. Pinch to zoom. Arrow keys also move the view."></div><div class="live-heading"><span>LIVE 3D · YOUR EXACT SIGN</span><strong id="live-address"></strong></div><div class="live-toolbar"><div class="live-controls"><button id="live-reset" type="button">Reset view</button><button id="live-motion" type="button" aria-pressed="false">Phone motion: OFF</button><button id="live-near" type="button" aria-label="Zoom in">＋</button><button id="live-far" type="button" aria-label="Zoom out">−</button></div><p id="live-interaction-hint" role="status">Drag to rotate and tilt · pinch to zoom</p><p class="live-construction">298 × 212.857 mm · 3 mm + 3 mm acrylic · adhesive construction · pads supplied loose</p></div>';
const config=api.state().configuration;const size=window.mmeCatalogue.catalogue.products.find(p=>p.id===config.productId)?.sizes.find(s=>s.id===config.sizeId);shell.querySelector('.live-construction').textContent=(size?.label||config.sizeId+' mm')+' · 3 mm + 3 mm acrylic · '+(config.fixing==='ADHESIVE'?'adhesive construction · pads supplied loose':'raised standoff fixing');
document.body.classList.add('live-review');document.body.append(shell);
const $=id=>document.getElementById(id),surface=$('live-surface');
$('live-address').textContent=identity.number+' '+identity.address;surface.append(api.outputCanvas);api.outputCanvas.setAttribute('aria-hidden','true');
document.addEventListener('pointerdown',event=>inputNote(surface.contains(event.target)?'down-in-surface':'down-outside-surface'),{capture:true,passive:true});
surface.addEventListener('pointerdown',event=>{inputNote(event.isTrusted?'down-trusted':'down-synthetic');inputNote(wanted&&!disposed?'down-admitted':'down-inactive');},{capture:true,passive:true});
surface.addEventListener('pointermove',event=>{inputNote(pointers.has(event.pointerId)?'move-matched':'move-unmatched');},{capture:true,passive:true});
for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,()=>inputNote(name),{capture:true,passive:true});

function notify(type,values={}){if(!disposed)parent.postMessage({type,jobId,...values},origin);}
function checkIdentity(){if(window.mmeCatalogue.configuration.number!==identity.number||window.mmeCatalogue.configuration.address!==identity.address||api.state().geometryHash!==identity.geometryHash)throw Error('The live scene no longer matches its approved photograph.');}
function state(liveState){return{...(liveState||api.state()),...identity,motion:{wanted:motionWanted,listening:motionListening,active:motionActive,gains,physicalDeviceVerified:false},limits};}
function publish(liveState){if(disposed)return;notify('mme-live-state',{state:state(liveState)});}
function error(value){const message=value instanceof Error?value.message:String(value);$('live-interaction-hint').textContent=message;notify('mme-live-error',{message});}
function setTarget(patch){if(!wanted||disposed)return;const liveState=api.state(),current=liveState.target||liveState.current;const next={...current,...patch};for(const key of Object.keys(limits)){if(!Number.isFinite(next[key]))return;next[key]=clamp(next[key],...limits[key]);}const changed=Object.keys(limits).some(key=>next[key]!==current[key]);if(!changed)return;const frameBefore=liveState.frameCount;api.setTarget(next);if(changed){inputNote('target-requested');if(inputFrameBaseline===null)inputFrameBaseline=frameBefore;inputFrame();}}
function motionUI(message){const button=$('live-motion'),label='Phone motion: '+(motionActive?'ON':motionListening?'STARTING�':'OFF'),pressed=String(motionActive);if(button.textContent!==label)button.textContent=label;if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);if(message&&$('live-interaction-hint').textContent!==message)$('live-interaction-hint').textContent=message;}
function stopMotion({preserve=false,message='Drag to rotate and tilt · pinch to zoom'}={}){if(!preserve)motionWanted=false;window.removeEventListener('deviceorientation',onMotion);motionListening=false;motionActive=false;neutral=null;sensorAt=0;motionUI(message);}
async function enableMotion(gesture=false){
 if(!wanted||disposed||motionListening||permissionPending)return;
 motionWanted=true;const D=window.DeviceOrientationEvent;
 if(!window.isSecureContext||!D){stopMotion({message:'Phone motion is unavailable here. Drag and pinch still work.'});return;}
 if(typeof D.requestPermission==='function'&&!permissionGranted&&!gesture){motionUI('Tap Phone motion to allow sensor access.');return;}
 permissionPending=true;
 try{
  if(typeof D.requestPermission==='function'&&!permissionGranted){const decision=await D.requestPermission();if(decision!=='granted'){stopMotion({message:'Sensor permission declined. Drag and pinch still work.'});return;}permissionGranted=true;}
  if(!wanted||disposed||!motionWanted||document.hidden)return;
  motionListening=true;motionActive=false;neutral=null;sensorAt=0;sensorStart=performance.now();window.addEventListener('deviceorientation',onMotion);motionUI('Hold your phone naturally while its sensors start.');publish();
 }catch{stopMotion({message:'Sensor permission is unavailable. Drag and pinch still work.'});}finally{permissionPending=false;}
}
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const quat=(a,b,g)=>{const r=Math.PI/360;return mul(mul([Math.cos(a*r),0,0,Math.sin(a*r)],[Math.cos(b*r),Math.sin(b*r),0,0]),[Math.cos(g*r),0,Math.sin(g*r),0]);};
function onMotion(event){
 if(!wanted||!motionListening||disposed||document.hidden||pointers.size||!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
 const now=performance.now(),q=quat(Number.isFinite(event.alpha)?event.alpha:0,event.beta,event.gamma);if(sensorAt&&now-sensorAt>1500)neutral=null;sensorAt=now;
 if(!neutral){neutral=q;anchor={...(api.state().target||api.state().current)};}
 let delta=mul([neutral[0],-neutral[1],-neutral[2],-neutral[3]],q);if(delta[0]<0)delta=delta.map(x=>-x);
 const r=Math.PI/180,n=Math.hypot(delta[1],delta[2],delta[3]),scale=n>1e-8?2*Math.atan2(n,delta[0])/r/n:0,angle=(screen.orientation?.angle??(Number(window.orientation)||0))*r,x=delta[1]*scale,y=delta[2]*scale;
 setTarget({yaw:anchor.yaw+(y*Math.cos(angle)-x*Math.sin(angle))*gains.yaw,pitch:anchor.pitch-(x*Math.cos(angle)+y*Math.sin(angle))*gains.pitch});
 motionActive=true;motionUI('Tilt naturally to explore · Reset view returns to the approved angle.');
}
function clearPointers(){pointers.clear();pinch=0;neutral=null;}
const separation=()=>{const p=[...pointers.values()];return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0;};
// Safari can enter text selection despite pointerdown.preventDefault().
// Cancel the separate native touch default only on the active 3D surface.
surface.addEventListener('touchstart',event=>{if(wanted&&!disposed)event.preventDefault();},{passive:false});
surface.addEventListener('contextmenu',event=>{if(wanted&&!disposed)event.preventDefault();});
surface.addEventListener('pointerdown',event=>{if(!wanted)return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});pinch=separation();surface.setPointerCapture(event.pointerId);event.preventDefault();});
surface.addEventListener('pointermove',event=>{const old=pointers.get(event.pointerId);if(!old||!wanted)return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});const target=api.state().target||api.state().current;if(pointers.size===2){const d=separation();if(d&&pinch)setTarget({zoom:target.zoom*pinch/d});pinch=d;}else if(pointers.size===1)setTarget({yaw:target.yaw+(event.clientX-old.x)*.24,pitch:target.pitch+(event.clientY-old.y)*.19});event.preventDefault();});
for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,event=>{pointers.delete(event.pointerId);pinch=separation();neutral=null;});
surface.addEventListener('wheel',event=>{if(!wanted)return;event.preventDefault();const target=api.state().target||api.state().current;setTarget({zoom:target.zoom*Math.exp(event.deltaY*.0005)});},{passive:false});
surface.addEventListener('keydown',event=>{if(!wanted||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(event.key))return;event.preventDefault();const target=api.state().target||api.state().current;if(event.key.startsWith('Arrow'))stopMotion();if(event.key==='ArrowLeft')setTarget({yaw:target.yaw-4});if(event.key==='ArrowRight')setTarget({yaw:target.yaw+4});if(event.key==='ArrowUp')setTarget({pitch:target.pitch-4});if(event.key==='ArrowDown')setTarget({pitch:target.pitch+4});if(event.key==='+'||event.key==='=')setTarget({zoom:target.zoom*.9});if(event.key==='-')setTarget({zoom:target.zoom/.9});if(event.key==='Home')void reset();});
async function reset(){if(!wanted||disposed)return;clearPointers();try{await api.reset();checkIdentity();publish();}catch(e){error(e);}}
$('live-reset').addEventListener('click',()=>reset());
$('live-near').addEventListener('click',()=>setTarget({zoom:(api.state().target||api.state().current).zoom*.9}));
$('live-far').addEventListener('click',()=>setTarget({zoom:(api.state().target||api.state().current).zoom/.9}));
$('live-motion').addEventListener('click',()=>{if(motionWanted||motionListening){stopMotion();publish();}else void enableMotion(true);});
window.addEventListener('mme-live-state',event=>{if(!disposed){inputFrame(event.detail);publish(event.detail);}});
window.addEventListener('orientationchange',clearPointers);screen.orientation?.addEventListener('change',clearPointers);window.addEventListener('blur',clearPointers);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMotion({preserve:true});clearPointers();api.pause();}else if(wanted&&motionWanted)void enableMotion(false);});
const sensorTimer=setInterval(()=>{if(motionListening&&!document.hidden&&performance.now()-(sensorAt||sensorStart)>(sensorAt?2500:5000)){stopMotion({message:'No sensor readings. Tap Phone motion to retry, or drag and pinch.'});publish();}},500);
window.addEventListener('message',async event=>{
 const data=event.data;if(disposed||event.origin!==origin||event.source!==parent||data?.type!=='mme-live-command'||data.jobId!==jobId)return;
 try{
  if(data.action==='pause'||data.action==='dispose'){inputNote(data.action);wanted=false;commandEpoch++;stopMotion({preserve:data.action==='pause'});clearPointers();api.pause();publish();if(data.action==='pause'&&globalThis.MMEPerf?.persistCache)setTimeout(()=>void globalThis.MMEPerf.persistCache?.(),0);if(data.action==='dispose'){disposed=true;clearInterval(sensorTimer);}return;}
  if(data.action==='enter'){inputSeen.clear();inputFrameBaseline=null;inputNote('enter');wanted=true;const epoch=++commandEpoch;checkIdentity();await api.enter({reuseFrame:true});if(disposed||!wanted||epoch!==commandEpoch){api.pause();return;}checkIdentity();publish();if(motionWanted)void enableMotion(false);return;}
  if(data.action==='resume'){wanted=true;const pose=api.state().current,target=api.state().target;await api.enter({pose,reuseFrame:true});api.setTarget(target);if(motionWanted)void enableMotion(false);return;}
  if(data.action==='inspect'){stopMotion();clearPointers();setTarget(data.pose);publish();return;}
  if(data.action==='reset'){await reset();return;}
 }catch(e){error(e);}
});
api.pause();checkIdentity();window.mmeLiveBridge={ready:true,identity,limits,gains,state,physicalDeviceVerified:false};
notify('mme-live-ready',{identity});
