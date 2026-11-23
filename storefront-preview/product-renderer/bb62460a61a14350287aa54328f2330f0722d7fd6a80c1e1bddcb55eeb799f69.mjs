// Exact decoded reflection cache, in the existing isolated renderer cache DB.
// No GPU work, colour conversion or precision changes occur in this worker.
const DB='mme-isolated-shadow-prototype-v1',STORE='result',PREFIX='decoded-env-v1:';
const emit=(type,data)=>postMessage({type,...data});
async function span(name,fn){const start=performance.now();try{return await fn();}finally{emit('span',{span:{name,startEpochMs:performance.timeOrigin+start,durationMs:performance.now()-start,kind:'Worker elapsed time; overlaps main thread'}});}}
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
let opening;
function db(){return opening??=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);let ended=false;const timer=setTimeout(()=>{ended=true;reject(Error('Environment cache open exceeded 250ms'));},250);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'});};r.onsuccess=()=>{clearTimeout(timer);if(ended)r.result.close();else resolve(r.result);};r.onerror=()=>{clearTimeout(timer);reject(r.error);};r.onblocked=()=>{clearTimeout(timer);reject(Error('Environment cache blocked'));};});}
async function op(mode,action){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,mode),r=action(tx.objectStore(STORE));let value;const timer=setTimeout(()=>{try{tx.abort();}catch{}reject(Error('Environment cache transaction timeout'));},1500);r.onsuccess=()=>value=r.result;tx.oncomplete=()=>{clearTimeout(timer);resolve(value);};tx.onerror=tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('Cache transaction aborted'));};});}
async function load(a,name){
 const key=PREFIX+a.sha256;let status='miss',warning=null,record;
 try{record=await span('fixed.'+name+'.decodedCache.read',()=>op('readonly',s=>s.get(key)));}catch(e){status='unavailable';warning=e.message;}
 if(record){const valid=await span('fixed.'+name+'.decodedCache.verify',async()=>record.bytes instanceof ArrayBuffer&&record.bytes.byteLength===a.byteLength&&record.width===a.texture.width&&record.height===a.texture.height&&await sha(record.bytes)===a.sha256);
  if(valid){emit('cache',{name,status:'hit',bytes:a.byteLength});return record.bytes;}status='invalid';try{await op('readwrite',s=>s.delete(key));}catch{}
 }
 const bytes=await span('fixed.'+name+'.originalDecode',async()=>{
  const packed=new Uint8Array(a.packedByteLength),offsets=[];let offset=0,next=0;for(const p of a.chunks){offsets.push(offset);offset+=p.bytes;}if(offset!==packed.length)throw Error('Environment chunk lengths disagree');
  async function lane(){while(next<a.chunks.length){const i=next++,part=a.chunks[i],r=await fetch(new URL('/product-renderer/turbo-customer-6.3.0/fixed/'+part.file,location.origin));if(!r.ok)throw Error('Environment '+name+' part '+i+' HTTP '+r.status);const b=await r.arrayBuffer();if(b.byteLength!==part.bytes||await sha(b)!==part.sha256)throw Error('Environment chunk integrity mismatch');packed.set(new Uint8Array(b),offsets[i]);}}
  const results=await Promise.allSettled([lane(),lane()]);const failed=results.find(x=>x.status==='rejected');if(failed)throw failed.reason;if(await sha(packed)!==a.packedSHA256)throw Error('Environment packed integrity mismatch');
  const raw=await span('fixed.'+name+'.gzip',()=>new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());if(raw.byteLength!==a.transportBytes||await sha(raw)!==a.transportSHA256)throw Error('Environment transport integrity mismatch');
  if(a.encoding!=='rgba-u16-left-delta-byteplanes-v1')throw Error('Unknown environment encoding');
  const output=await span('fixed.'+name+'.deltaDecode',()=>{const n=a.texture.width*a.texture.height,src=new Uint8Array(raw),out=new Uint16Array(n*4);for(let c=0;c<4;c++){let previous=0;for(let i=0;i<n;i++){previous=(previous+src[c*2*n+i]+(src[(c*2+1)*n+i]<<8))&65535;out[i*4+c]=previous;}}return out.buffer;});
  if(output.byteLength!==a.byteLength||await sha(output)!==a.sha256)throw Error('Environment decoded integrity mismatch');return output;
 });
 if(status!=='unavailable')try{await span('fixed.'+name+'.decodedCache.persistBeforeReady',()=>op('readwrite',s=>s.put({id:key,bytes,width:a.texture.width,height:a.texture.height})));}catch(e){warning=e.message;}
 emit('cache',{name,status,bytes:a.byteLength,warning});return bytes;
}
try{new PerformanceObserver(list=>{for(const r of list.getEntries())emit('download',{entry:{url:r.name,initiator:r.initiatorType,startEpochMs:performance.timeOrigin+r.startTime,durationMs:r.duration,transferBytes:r.transferSize,encodedBytes:r.encodedBodySize,decodedBytes:r.decodedBodySize,deliveryType:r.deliveryType||null}});}).observe({entryTypes:['resource']});}catch{}
onmessage=async({data:{id,name,entry}})=>{try{const bytes=await load(entry,name);postMessage({type:'result',id,bytes},[bytes]);}catch(e){emit('failure',{id,message:String(e.message||e)});}};
