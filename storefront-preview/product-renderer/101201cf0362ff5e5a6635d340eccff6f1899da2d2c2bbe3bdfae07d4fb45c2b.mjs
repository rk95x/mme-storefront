const {decodedEnvironment}=await import(globalThis.MMEPerf.optimisedStartup?'./environment-client.mjs':'/product-renderer/turbo-customer-6.3.0/startup-6.3.0/environment-client.mjs');
// Fixed 57 Cedar Lane preview only. These are validated compiler outputs, not
// an alternative personalisation or manufacturing compiler.
const B=globalThis.MMEPerf;
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const manifestPromise=fetch('/product-renderer/turbo-customer-6.3.0/fixed/manifest.json').then(async r=>{if(!r.ok)throw Error('Fixed resource manifest unavailable');const bytes=await r.arrayBuffer();if(await sha(bytes)!=='65358b92243b13b5aa27908dc362bde4c96183daaee143c80246979b91bae9ab')throw Error('Fixed resource manifest integrity mismatch');return JSON.parse(new TextDecoder().decode(bytes));});
const pending=new Map();let resourcesDestroyed=false;
function releaseCancelledResources(){
 if(resourcesDestroyed)return;resourcesDestroyed=true;
 const pendingBefore=pending.size;pending.clear();
 B.mark('fixed.resources.cancelled',{pendingBefore,pendingAfter:pending.size});
}
const cancelResources=B.cancel.bind(B);B.cancel=reason=>{try{releaseCancelledResources();}finally{cancelResources(reason);}};
globalThis.addEventListener?.('pagehide',releaseCancelledResources,{once:true});
function requireActiveResources(){if(resourcesDestroyed||B.cancelled)throw Error('Scene cancelled');}
async function resource(name){requireActiveResources();if(pending.has(name))return pending.get(name);const promise=B.span('fixed.'+name+'.loadVerifyDecode',async()=>{const m=await manifestPromise;requireActiveResources();const a=m.resources[name];if(name.startsWith('pmrem-')){try{const decoded=await decodedEnvironment(name,a);requireActiveResources();return decoded;}catch(e){requireActiveResources();B.mark('environment.workerFallback.'+name,{message:e.message});}}const packed=await loadPacked(a,name);requireActiveResources();if(await sha(packed)!==a.packedSHA256)throw Error('Fixed '+name+' transport integrity mismatch');let bytes=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();requireActiveResources();if(a.encoding==='rgb-u32-left-delta-byteplanes-v1'){if(bytes.byteLength!==a.transportBytes||await sha(bytes)!==a.transportSHA256)throw Error('Shadow transport integrity mismatch');const n=1024*1024,src=new Uint8Array(bytes),out=new Uint32Array(n*4);for(let i=0;i<n;i++)out[i*4+3]=0x3f800000;for(let c=0;c<3;c++){let previous=0;for(let i=0;i<n;i++){let delta=0;for(let k=0;k<4;k++)delta|=src[(c*4+k)*n+i]<<(k*8);previous=(previous+delta)>>>0;out[i*4+c]=previous;}}bytes=out.buffer;}if(a.encoding==='rgba-u16-left-delta-byteplanes-v1'){if(bytes.byteLength!==a.transportBytes||await sha(bytes)!==a.transportSHA256)throw Error('PMREM transport integrity mismatch');const n=a.texture.width*a.texture.height,src=new Uint8Array(bytes),out=new Uint16Array(n*4);for(let c=0;c<4;c++){let previous=0;for(let i=0;i<n;i++){previous=(previous+src[c*2*n+i]+(src[(c*2+1)*n+i]<<8))&65535;out[i*4+c]=previous;}}bytes=out.buffer;}if(bytes.byteLength!==a.byteLength||await sha(bytes)!==a.sha256)throw Error('Fixed '+name+' decoded integrity mismatch');requireActiveResources();return bytes;});pending.set(name,promise);return promise;}
function decode(v){if(!v||typeof v!=='object')return v;if(v.$typed){const types={Float32Array,Float64Array,Uint8Array,Uint16Array,Uint32Array,Int32Array};if(!types[v.$typed])throw Error('Unknown fixed buffer type');const s=atob(v.base64),bytes=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);return new types[v.$typed](bytes.buffer);}if(Array.isArray(v))return v.map(decode);return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,decode(x)]));}
let modelPromise,canonicalPromise;
function checkConfig(c,expected){for(const[k,v]of Object.entries(expected))if(c[k]!==v)throw Error('Fixed Botanical Bee configuration mismatch: '+k);}
export async function fixedModel(config){const m=await manifestPromise;checkConfig(config,m.config);modelPromise??=resource('model').then(bytes=>decode(JSON.parse(new TextDecoder().decode(bytes))));const out=await modelPromise;if(out.model.geometryHash!==m.geometryHash)throw Error('Fixed geometry identity mismatch');return out.model;}
async function fixedCanonicalBrowserGeometry(config){const m=await manifestPromise;checkConfig(config,m.config);canonicalPromise??=resource('canonical').then(bytes=>decode(JSON.parse(new TextDecoder().decode(bytes))));const out=await canonicalPromise;if(out.geometry.geometryHash!==m.geometryHash)throw Error('Fixed canonical identity mismatch');return out;}
export async function read(descriptor){const m=await manifestPromise;if(descriptor.geometryHash!==m.geometryHash||descriptor.meshes.length!==2)throw Error('Precomputed shadow geometry mismatch');
 if(JSON.stringify(descriptor.settings)!==JSON.stringify(m.shadowSettings)||await sha(new TextEncoder().encode(JSON.stringify(descriptor.recipe)))!==m.recipeSHA256)throw Error('Precomputed shadow recipe mismatch');
 const c=Math.cos(m.mountRadians),s=Math.sin(m.mountRadians);for(const mesh of descriptor.meshes){const z=mesh.name==='Face'?.007:mesh.name==='Backing'?.004:NaN,expected=[c,s,0,0,-s,c,0,0,0,0,1,0,0,-.05,z,1];if(mesh.matrix.some((v,i)=>Math.abs(v-expected[i])>1e-12)||!Number.isFinite(z))throw Error('Precomputed shadow mounting mismatch');}
 for(const g of descriptor.geometry){const expected=m.geometryBuffers.find(x=>x.name===g.name);if(!expected||g.positionSHA256!==expected.positions||g.normalSHA256!==expected.normals)throw Error('Precomputed shadow mesh buffer mismatch');}
 const pixels=new Float32Array(await resource('shadow'));if(pixels.length!==1024*1024*4)throw Error('Precomputed shadow dimensions mismatch');return{key:m.resources.shadow.sha256,hit:true,pixels,evidence:{ratioRange:m.shadowRange,allRGBFiniteAndBounded:true,compatibleFloatSampling:true,preparedOn:m.preparedOn}};
}
export function write(){throw Error('Pinned fixed assets are immutable');}

export async function preparedTarget(name,THREE,renderer){
 const manifest=await manifestPromise,a=manifest.resources['pmrem-'+name],m=a.texture,resourceName='pmrem-'+name,request=resource(resourceName),owner=pending.get(resourceName);
 let bytes,target,source,returned=false;
 try{
  bytes=await request;requireActiveResources();
  target=new THREE.WebGLRenderTarget(m.width,m.height,{type:m.type,format:m.format,colorSpace:m.colorSpace,minFilter:m.minFilter,magFilter:m.magFilter,depthBuffer:false,stencilBuffer:false});
  for(const k of ['mapping','wrapS','wrapT','flipY'])target.texture[k]=m[k];target.texture.generateMipmaps=false;
  source=new THREE.DataTexture(new Uint16Array(bytes),m.width,m.height,m.format,m.type);source.colorSpace=m.colorSpace;source.flipY=false;source.generateMipmaps=false;source.needsUpdate=true;
  renderer.initRenderTarget(target);B.sync('fixed.pmrem.'+name+'.uploadSubmit',()=>renderer.copyTextureToTexture(source,target.texture));
  const uploadedSource=source;source=null;uploadedSource.dispose();
  if(renderer.getContext().getError())throw Error('Prepared PMREM upload failed: '+name);
  requireActiveResources();returned=true;return target;
 }finally{
  // A successful target belongs to the caller; every temporary or failed
  // allocation belongs here, including cancellation and upload exceptions.
  try{source?.dispose();}finally{
   try{if(!returned)target?.dispose();}finally{
    if(pending.get(resourceName)===owner){pending.delete(resourceName);if(bytes)B.mark('fixed.pmrem.'+name+'.releasedDecodedCPU',{byteLength:bytes.byteLength});}
   }
  }
 }
}

// Independent immutable downloads begin together, while scene modules and the
// fixed mesh initialise. The same promises are consumed later; no duplicate fetch.
manifestPromise.then(m=>{if(B.cancelled)return;if(m.mode==='concurrent')for(const name of (B.shadow?['model','canonical','shadow','pmrem-glossy','pmrem-diffuse']:['pmrem-glossy','pmrem-diffuse']))void resource(name).catch(()=>{});}).catch(()=>{});

async function loadPacked(a,name){if(!a.chunks){const r=await fetch('/product-renderer/turbo-customer-6.3.0/fixed/'+a.file);if(!r.ok)throw Error('Fixed '+name+' HTTP '+r.status);return r.arrayBuffer();}const output=new Uint8Array(a.packedByteLength),offsets=[];let offset=0,next=0;for(const p of a.chunks){offsets.push(offset);offset+=p.bytes;}if(offset!==output.length)throw Error('Fixed chunk lengths disagree');async function worker(){while(next<a.chunks.length){const i=next++,part=a.chunks[i],r=await fetch('/product-renderer/turbo-customer-6.3.0/fixed/'+part.file);if(!r.ok)throw Error('Fixed '+name+' part '+i+' HTTP '+r.status);const bytes=await r.arrayBuffer();if(bytes.byteLength!==part.bytes||await sha(bytes)!==part.sha256)throw Error('Fixed '+name+' part integrity mismatch');output.set(new Uint8Array(bytes),offsets[i]);}}const results=await Promise.allSettled([worker(),worker()]);const failed=results.find(r=>r.status==='rejected');if(failed)throw failed.reason;return output.buffer;}

export async function canonicalBrowserGeometry(config){if(globalThis.MMEPerf.shadow)return fixedCanonicalBrowserGeometry(config);if(B.optimisedStartup){const {geometryCall}=await import('/product-renderer/weekend/browser-stills/renderer/geometry-client.mjs');return B.span('geometry.reuseCanonicalWorker',()=>geometryCall('canonical',config,{priority:-3}));}const {canonicalBrowserGeometry:compile}=await import('/product-renderer/weekend/browser-stills/renderer/core/core-bridge.js');return compile(config);}
