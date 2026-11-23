import {reflectionBytePrefetch} from './reflection-byte-prefetch.mjs';
import {renderLog} from './render-log.mjs';
const pinnedManifest='65358b92243b13b5aa27908dc362bde4c96183daaee143c80246979b91bae9ab';
const sha=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
let preparation,timer,pool,entered3D=false,quietSince=performance.now();
const events=[];
const note=(event,data={})=>{events.push({event,at:performance.now(),...data});renderLog.note('customer.reflection-prefetch.'+event,JSON.stringify(data));};
const allowed=()=>!navigator.connection?.saveData&&!['slow-2g','2g'].includes(navigator.connection?.effectiveType);
const idle=()=>document.visibilityState==='visible'&&!!document.querySelector('#collection, .workshop, .phase1-wording')&&!document.querySelector('#editor[open]')&&(window.__mmePhotoSession?.active??0)===0&&(window.__mmeGeometryPreparation?.snapshot?.().activeRequests??0)===0;
// Inspect only keys in the EXISTING decoded-resource cache. Never create a DB,
// read the large cached arrays, trust unverified pixels, or modify cache records.
async function decodedKeys(resources){
  try{
    if(indexedDB.databases&&!(await indexedDB.databases()).some(d=>d.name==='mme-isolated-shadow-prototype-v1'))return new Set();
    return await new Promise(resolve=>{
      let done=false,database;const finish=value=>{if(done)return;done=true;clearTimeout(timeout);database?.close();resolve(value);};
      const timeout=setTimeout(()=>finish(new Set()),250),request=indexedDB.open('mme-isolated-shadow-prototype-v1');
      request.onupgradeneeded=()=>request.transaction.abort();
      request.onerror=request.onblocked=()=>finish(new Set());
      request.onsuccess=()=>{
        database=request.result;if(done){database.close();return;}
        if(!database.objectStoreNames.contains('result'))return finish(new Set());
        const tx=database.transaction('result','readonly'),found=new Set();
        for(const [name,resource]of resources){const q=tx.objectStore('result').getKey('decoded-env-v1:'+resource.sha256);q.onsuccess=()=>{if(q.result!==undefined)found.add(name);};}
        tx.oncomplete=()=>finish(found);tx.onerror=tx.onabort=()=>finish(new Set());
      };
    });
  }catch{return new Set();}
}
async function prepare(){
  const response=await fetch('/product-renderer/turbo-customer-6.3.0/fixed/manifest.json',{priority:'low'});if(!response.ok)throw Error('Reflection manifest unavailable');
  const bytes=await response.arrayBuffer();if(await sha(bytes)!==pinnedManifest)throw Error('Reflection manifest identity differs');
  const manifest=JSON.parse(new TextDecoder().decode(bytes)),resources=['pmrem-glossy','pmrem-diffuse'].map(name=>[name,manifest.resources[name]]);
  const cached=await decodedKeys(resources),entries=[];
  for(const [name,resource]of resources){
    if(cached.has(name)){note('decoded-cache-present',{name});continue;}
    for(const part of resource.chunks)entries.push({url:new URL('/product-renderer/turbo-customer-6.3.0/fixed/'+part.file,location.origin).href,bytes:part.bytes});
  }
  if(entered3D)return;
  pool=reflectionBytePrefetch(entries,{record:note,mayStart:()=>!entered3D&&allowed()&&idle()});
  window.__mmeReflectionBytes={claim:(url,bytes)=>pool.claim(url,bytes),snapshot:()=>({...pool.snapshot(),events:[...events]})};
  note('eligible',{bytes:entries.reduce((n,e)=>n+e.bytes,0),resources:entries.length});
}
// Only the existing immutable reflection byte pool is warmed. No product,
// wall, shadow envelope, image decode or WebGL scene is prepared in this owner.
window.__mmeViewerPreparation={snapshot:()=>({entered3D,timerActive:!!timer,pool:pool?.snapshot()||null,events:[...events]})};
async function tick(){
  timer=null;if(entered3D||!allowed())return;
  if(!idle())quietSince=performance.now();
  if(idle()&&performance.now()-quietSince>=1500){
    try{await(preparation??=prepare());if(!entered3D)void pool?.start();}catch(error){note('unavailable',{message:error.message});return;}
  }
  if(!entered3D&&(!pool||pool.snapshot().queued||pool.snapshot().running))timer=setTimeout(tick,500);
}
function schedulePreparation(){if(!entered3D&&!timer){quietSince=performance.now();timer=setTimeout(tick,500);}}
function foregroundHandover(){if(entered3D)return;entered3D=true;clearTimeout(timer);timer=null;pool?.stop();note('foreground-handover');}
// Build84 emitted a photographic-render event and used a separate 3D button.
// The static selected-only portal does neither. Follow its real journey owner.
addEventListener('mme-test-stage',event=>{if(['workshop','catalogue','details'].includes(event.detail?.stage))schedulePreparation();});
addEventListener('mme-selected-viewer-enter',foregroundHandover);
addEventListener('mme-selected-viewer-released',()=>{pool?.dispose();note('released');});
addEventListener('pagehide',()=>{foregroundHandover();pool?.dispose();},{once:true});
// Module loading may complete after the stage event; inspect the current DOM.
if(document.querySelector('#editor[open]'))foregroundHandover();else if(idle())schedulePreparation();
