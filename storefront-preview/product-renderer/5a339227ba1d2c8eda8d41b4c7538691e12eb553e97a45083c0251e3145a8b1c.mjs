// Isolated diagnostic only. No pixels, GPU queries, retained DOM nodes or body copies.
export function createCatalogueMemoryDiagnostic(scope, mode='off') {
 const enabled=['normal','settled','selected'].includes(mode), selectedProduct='tree-of-life';
 const events=[],owners=new Map(),metadata=new WeakMap(),objectIds=new WeakMap(),urls=new Map();
 let nextId=0,nextURL=0,dropped=0,activeDecodes=0,fetchHeaders=0,lastActivity=0,catalogueReader=null;
 const now=()=>scope.performance.now(), originTime=scope.performance.timeOrigin;
 const note=(type,row={})=>{if(!enabled)return;lastActivity=now();if(events.length>=1800){events.shift();dropped++;}events.push({type,at:lastActivity,...row});};
 const identity=o=>{if(!o||typeof o!=='object')return null;if(!objectIds.has(o))objectIds.set(o,++nextId);return objectIds.get(o);};
 function urlInfo(input){
  if(!input)return {id:0,path:null};const raw=String(input);let id=urls.get(raw);if(!id){if(urls.size>=1024)return {id:-1,path:'overflow'};id=++nextURL;urls.set(raw,id);}
  try{const u=new URL(raw,scope.location.href);return{id,path:u.protocol==='blob:'?'blob':u.protocol==='data:'?'diagnostic-placeholder':u.origin===scope.location.origin&&/^\/(?:weekend|mobile-adaptive-v032|turbo-customer-6\.3\.0|fixed|approved-gold-review-v1)\//.test(u.pathname)?u.pathname:'other'};}catch{return{id,path:'unknown'};}
 }
 function imageInfo(image){const width=image.naturalWidth||0,height=image.naturalHeight||0;return{...urlInfo(image.currentSrc||image.src),imageId:identity(image),width,height,rgba8PayloadBytes:width*height*4,complete:!!image.complete};}
 function watch(name,map,kind='image') {if(enabled&&typeof scope.WeakRef==='function')owners.set(name,{ref:new scope.WeakRef(map),kind});}
 function observe(map,key,image){if(!enabled)return;let rows=metadata.get(map);if(!rows){rows=new Map();metadata.set(map,rows);}rows.set(key,imageInfo(image));}
 function ownerSnapshots(){const result=[];for(const [name,entry]of owners){const map=entry.ref.deref();if(!map){owners.delete(name);continue;}const data=metadata.get(map),rows=[];if(data)for(const key of data.keys())if(!map.has(key))data.delete(key);
  for(const [key,value]of map){if(rows.length>=96)break;if(entry.kind==='image'){const row=data?.get(key);if(row)rows.push(row);}else {const blob=entry.kind==='blob'?value:value?.blob;rows.push({blobId:identity(blob),encodedBytes:blob?.size||0,width:value?.browserPreview?.width||0,height:value?.browserPreview?.height||0});}}
  result.push({name,entries:map.size,kind:entry.kind,observed:rows,unobservedEntries:map.size-rows.length});
 }return result;}
 function snapshot(phase='sample') {
  const doc=scope.document,images=doc?[...doc.images].slice(0,128).map(i=>({...imageInfo(i),inEditor:!!i.closest('#editor'),inCatalogue:!!i.closest('#collection'),connected:i.isConnected,displayed:!!i.getClientRects().length})):[];
  const caches=ownerSnapshots(),uniqueImages=new Map();for(const row of [...images,...caches.flatMap(x=>x.kind==='image'?x.observed:[])])uniqueImages.set(row.imageId,row);
  const catalogue=catalogueReader?.()||null;
  return{version:'catalogue-memory84-v1',mode,phase,timeOrigin:originTime,at:now(),epochMs:originTime+now(),activeDecodes,fetchAwaitingHeaders:fetchHeaders,quietMs:now()-lastActivity,catalogue,images,caches,uniqueLogicalImages:uniqueImages.size,rgba8LogicalImagePayloadBytes:[...uniqueImages.values()].reduce((n,r)=>n+r.rgba8PayloadBytes,0),photo:scope.__mmePhotoSession?{active:scope.__mmePhotoSession.active,suspended:scope.__mmePhotoSession.suspended,started:scope.__mmePhotoSession.started,finished:scope.__mmePhotoSession.finished}:null,iframes:doc?.querySelectorAll('iframe').length||0,events:events.slice(),dropped,limitations:['Logical Image identities may share browser decoded storage; RGBA8 estimates are not resident memory.','Resource Timing decodedBodySize means decompressed response body bytes, not decoded pixels.','fetchAwaitingHeaders does not measure streaming body completion. Settled admission additionally requires known catalogue jobs, image promises and DOM images complete.','Image load and explicit decode calls are observed; browser-internal eviction/redecode without these events is not directly observable.','No WebContent/GPU process memory available here; AWS native evidence must be joined by timestamps.']};
 }
 function settled(s){return !!s.catalogue?.eligibilityComplete&&s.catalogue.active===0&&s.catalogue.queue===0&&s.catalogue.pending===0&&s.activeDecodes===0&&s.fetchAwaitingHeaders===0&&s.quietMs>=3000&&s.images.every(i=>i.complete)&&s.caches.every(c=>c.kind!=='image'||c.unobservedEntries===0)&&!(s.photo?.active);}
 async function waitSettled(timeoutMs=120000){
  if(!enabled||mode!=='settled')throw Error('Settled admission is restricted to the settled diagnostic arm');
  const start=now();note('settle-start');let requested=new WeakSet();
  while(now()-start<timeoutMs){
   for(const i of scope.document.images){if(!i.src||requested.has(i))continue;requested.add(i);i.loading='eager';void i.decode().catch(()=>{});}
   const s=snapshot('settle-check');if(settled(s)){note('settled');return {...s,phase:'settled',settledAt:now(),settleWaitMs:now()-start};}await new Promise(r=>scope.setTimeout(r,200));
  }const error=Error('Catalogue did not reach verified settled state');error.evidence=snapshot('settle-timeout');throw error;
 }
 function install(){if(!enabled)return;
  const proto=scope.HTMLImageElement.prototype,decode=proto.decode;
  proto.decode=function(...args){const image=this;activeDecodes++;note('decode-start',imageInfo(image));let promise;try{promise=decode.apply(image,args);}catch(error){activeDecodes--;note('decode-error',imageInfo(image));throw error;}return Promise.resolve(promise).then(value=>{activeDecodes--;note('decode-end',imageInfo(image));return value;},error=>{activeDecodes--;note('decode-error',imageInfo(image));throw error;});};
  scope.document.addEventListener('load',e=>{if(e.target instanceof scope.HTMLImageElement)note('image-load',imageInfo(e.target));},true);
  const originalFetch=scope.fetch;scope.fetch=function(input,...args){fetchHeaders++;note('fetch-start',urlInfo(input?.url||input));let p;try{p=originalFetch.call(this,input,...args);}catch(error){fetchHeaders--;note('fetch-error');throw error;}return p.then(response=>{fetchHeaders--;note('fetch-headers',{...urlInfo(input?.url||input),status:response.status});return response;},error=>{fetchHeaders--;note('fetch-error',urlInfo(input?.url||input));throw error;});};
  const observer=new scope.PerformanceObserver(list=>{for(const e of list.getEntries())note('resource-end',{...urlInfo(e.name),initiator:e.initiatorType,start:e.startTime,end:e.responseEnd,duration:e.duration,transferBytes:e.transferSize,encodedBodyBytes:e.encodedBodySize,decodedBodyBytes:e.decodedBodySize});});observer.observe({type:'resource',buffered:true});
  note('installed');
 }
 return{enabled,mode,selectedProduct,note,watch,observe,snapshot,settled,waitSettled,install,allowProduct:p=>mode!=='selected'||(typeof p==='string'?p:p?.id||p?.productId)===selectedProduct,allowPhoto:p=>mode!=='selected'||(p?.config||p?.configuration)?.productId===selectedProduct,setCatalogueReader:fn=>{if(enabled)catalogueReader=fn;}};
}
const mode=typeof location==='object'?new URLSearchParams(location.search).get('catalogueMemory')||'off':'off';
export const catalogueMemory=createCatalogueMemoryDiagnostic(globalThis,mode);
export const omittedCatalogueImage='data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%221%22%20height=%221%22/%3E';
if(catalogueMemory.enabled){catalogueMemory.install();globalThis.__mmeCatalogueMemory=catalogueMemory;}
