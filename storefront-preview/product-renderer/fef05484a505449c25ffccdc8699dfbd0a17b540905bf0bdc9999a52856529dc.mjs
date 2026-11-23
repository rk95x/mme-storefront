// Completed JavaScript work only: neither GPU completion nor interactive readiness.
export const FIRST_FRAME_LABELS=Object.freeze({
 'frame-product':'Preparing the sign in your first 3D view',
 'frame-wall':'Preparing the surroundings in your first 3D view'
});
const steps=Object.keys(FIRST_FRAME_LABELS);
const protocolError=message=>Object.assign(Error(message),{name:'FirstFrameProgressError'});
export function createFirstFrameProgressGate(){
 let completed=0;
 return {accept(step){
  const index=steps.indexOf(step);
  if(index<0||index>completed)return {ack:false,advanced:false};
  if(index<completed)return {ack:true,advanced:false};
  completed++;return {ack:true,advanced:true};
 }};
}
export async function checkpointFirstFrameWork({step,capture,restoreIdle,report,assertCurrent,restoreWork}){
 assertCurrent();const working=capture();restoreIdle();
 // Await the parent's authenticated acknowledgement, not an already-resolved
 // microtask: its deadline/progress and cancellation tasks get a real turn.
 await report(step);assertCurrent();restoreWork(working);
}
export function createFirstFrameProgressReporter({jobId,source,origin,eventTarget=globalThis,isCurrent=()=>true,setTimer=setTimeout,clearTimer=clearTimeout}){
 let pending=null,disposed=false;
 const rejectPending=error=>{const row=pending;if(!row)return;pending=null;clearTimer(row.timer);row.reject(error);};
 const listener=e=>{
  if(e.source!==source||e.origin!==origin||e.data?.jobId!==jobId)return;
  if(e.data.type==='mme-live-command'&&e.data.action==='dispose'){dispose();return;}
  if(!pending||e.data.type!=='viewer-frame-progress-ack'||e.data.step!==pending.step)return;
  const row=pending;pending=null;clearTimer(row.timer);
  if(!isCurrent()){row.reject(protocolError('First-frame progress cancelled'));return;}row.resolve();
 };
 eventTarget.addEventListener('message',listener);
 function dispose(){if(disposed)return;disposed=true;eventTarget.removeEventListener('message',listener);rejectPending(protocolError('First-frame progress cancelled'));}
 return {report(step){
  if(disposed||!isCurrent())return Promise.reject(protocolError('First-frame progress cancelled'));
  if(!steps.includes(step)||pending)return Promise.reject(protocolError('Invalid concurrent first-frame progress'));
  return new Promise((resolve,reject)=>{
   const row={step,resolve,reject,timer:null};pending=row;
   row.timer=setTimer(()=>{if(pending===row)rejectPending(protocolError('First-frame progress acknowledgement timed out'));},5000);
   try{source.postMessage({type:'viewer-frame-progress',jobId,step},origin);}catch(error){rejectPending(protocolError('First-frame progress delivery failed'));}
  });
 },dispose};
}
