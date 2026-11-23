import {sha,stable} from './exact-shadow-cache.mjs';
import {read as readPrepared,resourceKey,capabilityKey} from './prepared-shadow.mjs';
import {entries} from './shadow-envelope-registry.mjs';
const hashJSON=v=>sha(new TextEncoder().encode(JSON.stringify(stable(v))));
const SHA=/^[a-f0-9]{64}$/;
export function hydrateDescriptor(input){const d=structuredClone(input);for(const mesh of d.meshes||[])if(mesh.drawRange?.count===null)mesh.drawRange.count=Infinity;return d;}
export async function envelopeKey(descriptor,proof){
 if(!proof?.eligible||proof.schema!=='closed-adhesive-shadow-envelope-v2'||proof.provenance.geometryHash!==descriptor.geometryHash)throw Error('Unproven current shadow geometry');
 if(Object.values(proof.conditions).some(x=>x!==true&&x!==0)||proof.conditions.backingHoleCount!==0)throw Error('Unsupported envelope conditions');
 if(descriptor.geometry.length!==2||descriptor.geometry.some(g=>!['Face','Backing'].includes(g.name)||g.indexSHA256!==null))throw Error('Unsupported shadow geometry');
 const {device,geometryHash,...dependencies}=descriptor;
 dependencies.geometry=descriptor.geometry.map(g=>g.name==='Face'?{...g,vertices:'validated-convex-envelope',positionSHA256:proof.dependencies.frontOuterTrianglesSHA256,normalSHA256:'validated-parallel-extrusion-v2'}:g);
 // The motif identifier is not a shadow dependency once the actual closed
 // backing and every front exterior triangle have passed the physical proof.
 // Keep size, fixing, materials, options and all future fields in the key.
 const {productVersionId,...configuration}=proof.dependencies.canonicalConfiguration;
 if(typeof productVersionId!=='string'||!productVersionId)throw Error('Missing canonical product identity');
 return hashJSON({schema:'mme-visual-shadow-envelope-v3',dependencies,closedBacking:{...proof.dependencies,canonicalConfiguration:configuration}});
}
// A prepared texture is sampled, never accumulated on the consumer. Require
// the same storage and bilinear sampling contract. The existing explicit
// bilinear consumer samples the unchanged prepared RGBA32F texels; it does not
// need the producer's hardware-linear or float-blending extensions.
// This is only an under-test envelope admission; exact cache keys stay intact.
export function replayDescriptor(descriptor,producer){
 const current=descriptor?.floatSampling,source=producer?.floatSampling;
 if(!current||!source||current.colour!==true||source.colour!==true||
    typeof current.blend!=='boolean'||typeof source.blend!=='boolean'||
    !/^WebGL GLSL ES 3\.00(?:\s|$)/.test(descriptor?.device?.shadingLanguage||'')||
    !/^WebGL GLSL ES 3\.00(?:\s|$)/.test(producer?.device?.shadingLanguage||''))return null;
 const bilinear=s=>typeof s.hardwareLinear==='boolean'&&typeof s.explicitInterpolation==='boolean'&&s.hardwareLinear!==s.explicitInterpolation;
 if(!bilinear(current)||!bilinear(source))return null;
 const {blend:unusedCurrent,hardwareLinear:unusedCurrentLinear,explicitInterpolation:unusedCurrentExplicit,...samplingCurrent}=current;
 const {blend:unusedProducer,hardwareLinear:unusedProducerLinear,explicitInterpolation:unusedProducerExplicit,...samplingProducer}=source;
 if(JSON.stringify(stable(samplingCurrent))!==JSON.stringify(stable(samplingProducer)))return null;
 return {...descriptor,floatSampling:{...current,blend:source.blend,hardwareLinear:source.hardwareLinear,explicitInterpolation:source.explicitInterpolation}};
}
// This is a visually qualified shared shadow, not a bit-identical per-word
// cache. It never changes customer geometry or writes into the exact cache.
export async function readEnvelope(descriptor,{proof,qualification=false,registry=entries,fetcher=fetch}={}){
 const miss=reason=>({hit:false,source:'prepared-envelope',reason});
 if(!qualification||!proof?.eligible)return miss('unqualified-or-unsupported-envelope');
 try{
  const key=await envelopeKey(descriptor,proof),capability=await capabilityKey(descriptor);
  const qualified=e=>e.qualification?.status==='under-test'&&
    ['geometryProof','rawComparison','appearanceComparison','visualReview','crossDesignGeometryProof','crossDesignAppearanceComparison','crossDesignVisualReview'].every(k=>SHA.test(e.qualification?.evidenceSHA256?.[k]||''));
  let entry=registry.find(e=>e.envelopeKey===key&&qualified(e)&&e.resource?.producerCapability===capability),admission='exact-producer-capability';
  if(!entry){
   for(const candidate of registry.filter(qualified)){
    const source=hydrateDescriptor(candidate.sourceDescriptor),replay=replayDescriptor(descriptor,source);
    if(!replay||await envelopeKey(replay,proof)!==candidate.envelopeKey)continue;
    // The resource must still be authenticated against its original producer.
    if(await capabilityKey(source)!==candidate.resource?.producerCapability)continue;
    entry=candidate;admission='prepared-consumer-sampling';break;
   }
  }
  if(!entry)return miss('no-matching-envelope');
  const source=hydrateDescriptor(entry.sourceDescriptor);
  if(await envelopeKey(source,entry.sourceProof)!==entry.envelopeKey||await resourceKey(source)!==entry.resource.key)throw Error('Source envelope identity mismatch');
  const loaded=await readPrepared(source,{registry:[entry.resource],qualification:true,fetcher});
  if(!loaded.hit)return {...loaded,source:'prepared-envelope'};
  return {...loaded,source:'prepared-envelope-under-test',envelopeKey:entry.envelopeKey,admission,consumerCapability:capability,exactGeometryResult:false,currentGeometryHash:descriptor.geometryHash,sourceGeometryHash:source.geometryHash,visualEvidence:entry.qualification.evidenceSHA256};
 }catch(error){return {...miss('rejected-envelope'),warning:String(error.message)};}
}
