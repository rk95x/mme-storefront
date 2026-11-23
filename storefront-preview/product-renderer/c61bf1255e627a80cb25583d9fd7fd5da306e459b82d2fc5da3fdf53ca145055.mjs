import {sha, stable, validate} from './exact-shadow-cache.mjs';
import {entries} from './prepared-shadow-registry.mjs';

const hashJSON = value => sha(new TextEncoder().encode(JSON.stringify(stable(value))));
const required = ['schema','build','settings','geometry','geometryHash','meshes','wallMatrix','recipe','environment','floatSampling'];
const SHA = /^[a-f0-9]{64}$/;

// Device identity is provenance, not an appearance input. Keep every other
// field, including unknown future fields, so a new dependency fails closed.
export async function resourceKey(descriptor) {
  for (const key of required) if (descriptor?.[key] == null) throw Error('Missing shadow dependency: '+key);
  const {device, ...dependencies} = descriptor;
  return hashJSON({schema:'mme-portable-exact-shadow-v1',dependencies});
}

// Admission uses actual rendering capabilities, never individual phone models.
// The full current float-sampling evidence is conservative: differences miss.
export async function capabilityKey(descriptor) {
  if (!descriptor?.floatSampling || !descriptor?.device?.shadingLanguage) throw Error('Missing shadow capability evidence');
  return hashJSON({floatSampling:descriptor.floatSampling,shadingLanguage:descriptor.device.shadingLanguage});
}

export async function select(descriptor, registry=entries) {
  if (!registry.length) return null; // No extra fetch or hashing on today's cold path.
  const key=await resourceKey(descriptor), capability=await capabilityKey(descriptor);
  return registry.find(entry => entry.schema===1 && entry.key===key &&
    entry.qualification?.status==='verified' &&
    entry.qualification?.capabilityKeys?.includes(capability) &&
    ['images','movement','colours','photoReturn','cleanup'].every(k=>SHA.test(entry.qualification?.evidenceSHA256?.[k]||'')) &&
    SHA.test(entry.digest||'') && SHA.test(entry.packedDigest||'') &&
    entry.bytes===16777216 && Number.isInteger(entry.packedBytes) && entry.packedBytes>0 && entry.packedBytes<=16777216 &&
    entry.file===entry.packedDigest+'.f32.gz') || null;
}

export async function read(descriptor, {registry=entries, fetcher=fetch, signal, qualification=false}={}) {
  let entry=await select(descriptor,registry),underTest=false;
  // Explicit remote QA only. Pending resources are never admitted to normal
  // customers, and results retain their under-test classification.
  if (!entry && qualification) {
    const key=await resourceKey(descriptor),capability=await capabilityKey(descriptor);
    entry=registry.find(e=>e.schema===1&&e.key===key&&e.qualification?.status==='under-test'&&
      e.producerCapability===capability&&SHA.test(e.digest||'')&&SHA.test(e.packedDigest||'')&&
      e.bytes===16777216&&Number.isInteger(e.packedBytes)&&e.packedBytes>0&&e.packedBytes<=16777216&&
      e.file===e.packedDigest+'.f32.gz');
    underTest=!!entry;
  }
  if (!entry) return {hit:false,source:'prepared',reason:'no-qualified-exact-resource',...(qualification?{key:await resourceKey(descriptor),capability:await capabilityKey(descriptor),dependencyHashes:Object.fromEntries(await Promise.all(Object.entries(descriptor).filter(([k])=>k!=='device').map(async([k,v])=>[k,await hashJSON(v)])))}:{})};
  try {
    const timeout=AbortSignal.timeout(3000);
    const response=await fetcher('/product-renderer/mobile-adaptive-v032/prepared-shadows/'+entry.file,
      {signal:signal?AbortSignal.any([signal,timeout]):timeout,credentials:'same-origin'});
    if (!response.ok) throw Error('Prepared shadow HTTP '+response.status);
    const packed=await response.arrayBuffer();
    if (packed.byteLength!==entry.packedBytes || await sha(packed)!==entry.packedDigest) throw Error('Prepared shadow transport integrity mismatch');
    let bytes=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    if(entry.encoding){
      if(entry.encoding!=='rgb-u32-left-delta-byteplanes-v1'||entry.transportBytes!==12582912||bytes.byteLength!==entry.transportBytes||!SHA.test(entry.transportSHA256||'')||await sha(bytes)!==entry.transportSHA256)throw Error('Prepared shadow encoded transport integrity mismatch');
      const n=1024*1024,source=new Uint8Array(bytes),out=new Uint32Array(n*4);
      for(let i=0;i<n;i++)out[i*4+3]=0x3f800000;
      for(let c=0;c<3;c++){let previous=0;for(let i=0;i<n;i++){let delta=0;for(let k=0;k<4;k++)delta|=source[(c*4+k)*n+i]<<(k*8);previous=(previous+delta)>>>0;out[i*4+c]=previous;}}
      bytes=out.buffer;
    }
    const pixels=await validate({schema:1,key:entry.key,bytes,digest:entry.digest,evidence:entry.evidence},entry.key);
    return {hit:true,key:entry.key,pixels,evidence:entry.evidence,source:underTest?'prepared-under-test':'prepared',digest:entry.digest,executedVisibilityPasses:0};
  } catch(error) {
    return {hit:false,source:'prepared',reason:'rejected-resource',warning:String(error.message)};
  }
}

// Called only by an explicitly armed remote QA export, after the unchanged
// cold calculation. Export is NOT qualification or automatic publication.
export async function capture(descriptor, pixels, evidence) {
  const key=await resourceKey(descriptor),bytes=pixels.buffer.slice(pixels.byteOffset,pixels.byteOffset+pixels.byteLength);
  const digest=await sha(bytes);
  await validate({schema:1,key,bytes,digest,evidence},key);
  return {schema:1,key,bytes,digest,evidence,descriptor,
    producerCapability:await capabilityKey(descriptor),qualification:{status:'unverified'}};
}
