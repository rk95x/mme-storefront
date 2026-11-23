import {renderLog} from '../weekend/render-log.mjs';
// Download only. Geometry/capability/byte integrity admission stays in the
// existing prepared-shadow reader. No pixels or graphics are prepared here.
export function createShadowTransport({fetcher=fetch,record=()=>{},maximumMs=30000}={}){
 const pending=new Map(),controllers=new Set();let disposed=false;
 const path=file=>'/product-renderer/mobile-adaptive-v032/prepared-shadows/'+file;
 function start(entry){
  if(disposed||!entry||!/^[a-f0-9]{64}\.f32\.gz$/.test(entry.file)||!Number.isInteger(entry.packedBytes)||entry.packedBytes<1||entry.packedBytes>16777216)return null;
  const url=path(entry.file);if(pending.has(url))return pending.get(url);
  const controller=new AbortController();controllers.add(controller);const started=performance.now();
  const timer=setTimeout(()=>controller.abort(new Error('Prepared shadow prefetch deadline')),maximumMs);
  const log=renderLog.begin('shadow.transport.prefetchDownload');const promise=(async()=>{try{
   const response=await fetcher(url,{signal:controller.signal,credentials:'same-origin'});if(!response.ok)throw Error('Prepared shadow HTTP '+response.status);
   const bytes=await response.arrayBuffer();if(bytes.byteLength!==entry.packedBytes)throw Error('Prepared shadow prefetch length mismatch');
   record({name:'shadow.transport.prefetchDownload',startMs:started,durationMs:performance.now()-started,status:'downloaded'});return bytes;
  }catch(error){renderLog.end(log,error);record({name:'shadow.transport.prefetchDownload',startMs:started,durationMs:performance.now()-started,status:'failed'});throw error;}finally{renderLog.end(log);clearTimeout(timer);controllers.delete(controller);}})();
  promise.catch(()=>{});pending.set(url,promise);return promise;
 }
 async function read(url,options={}){
  const promise=pending.get(url);if(!promise)return fetcher(url,options);
  let listener;
  try{
   if(options.signal?.aborted)throw options.signal.reason;
   const cancelled=new Promise((_,reject)=>{listener=()=>reject(options.signal.reason||new Error('Prepared shadow read cancelled'));options.signal?.addEventListener('abort',listener,{once:true});});
   const bytes=await Promise.race([promise,cancelled]);return new Response(bytes,{status:200,headers:{'content-type':'application/octet-stream'}});
  }finally{options.signal?.removeEventListener('abort',listener);pending.delete(url);}
 }
 function dispose(){disposed=true;for(const c of controllers)c.abort(new Error('Viewer disposed'));controllers.clear();pending.clear();}
 return {start,read,dispose};
}
