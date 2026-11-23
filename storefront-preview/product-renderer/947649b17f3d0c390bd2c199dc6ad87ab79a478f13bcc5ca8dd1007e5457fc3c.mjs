import {renderLog} from './render-log.mjs';
// Bounded scalar observations only. Stage tokens survive the existing typed
// collector filter; no new endpoint, private text, pixel read or GPU query.
// g/t/p=renderer geometry/texture/program counts; c/b=canvas count/RGBA payload
// estimate; f/i=DOM iframe/image counts; e/m=worker cache entries/payload budget;
// k/q=component packages/queued jobs; j/u/s=photo jobs/waiters/suspended;
// r/n=parent worker requests/in-flight identities. These are NOT native RSS.
const phases=new Set(['before-first-frame','first-frame','bridge-ready','before-release','after-release','before-open','ready','before-detach','after-detach','suspend','drained','resume','live-model','canonical']);
const keys=['g','t','p','c','b','f','i','e','m','k','q','j','u','s','r','n'];
export function createResourceInventory(read,{prefix='render',limit=12,emit=stage=>renderLog.note(stage,'checkpoint')}={}){
 let emitted=0;const counts=new Map();
 return phase=>{
  if((counts.get(phase)||0)>=3||emitted>=Math.min(12,Math.max(0,limit))||!phases.has(phase)||!['render','customer','geometry','photograph'].includes(prefix))return false;
  try{
   const row=read();let stage=prefix+'.resources73.'+phase;
   for(const key of keys){const value=row?.[key];if(Number.isSafeInteger(value)&&value>=0&&value<2**40){const token='.'+key+value;if(stage.length+token.length<=160)stage+=token;}}
   if(stage===prefix+'.resources73.'+phase)return false;
   emitted++;counts.set(phase,(counts.get(phase)||0)+1);emit(stage);return true;
  }catch{return false;}
 };
}
export function canvasFootprint(doc){
 const canvases=doc.querySelectorAll('canvas');let bytes=0;
 // Fixed traversal bound; no retained node list, pixel copy or layout read.
 for(let i=0;i<Math.min(32,canvases.length);i++){const {width,height}=canvases[i];if(Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&width>=0&&height>=0&&width<=32768&&height<=32768)bytes+=width*height*4;}
 return {c:canvases.length,b:bytes};
}
