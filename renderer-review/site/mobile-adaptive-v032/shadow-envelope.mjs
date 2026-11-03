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
// This is a visually qualified shared shadow, not a bit-identical per-word
// cache. It never changes customer geometry or writes into the exact cache.
export async function readEnvelope(descriptor,{proof,qualification=false,registry=entries,fetcher=fetch}={}){
 const miss=reason=>({hit:false,source:'prepared-envelope',reason});
 if(!qualification||!proof?.eligible)return miss('unqualified-or-unsupported-envelope');
 try{
  const key=await envelopeKey(descriptor,proof),capability=await capabilityKey(descriptor);
  const entry=registry.find(e=>e.envelopeKey===key&&e.qualification?.status==='under-test'&&e.resource?.producerCapability===capability&&
    ['geometryProof','rawComparison','appearanceComparison','visualReview','crossDesignGeometryProof','crossDesignAppearanceComparison','crossDesignVisualReview'].every(k=>SHA.test(e.qualification?.evidenceSHA256?.[k]||'')));
  if(!entry)return miss('no-matching-envelope');
  const source=hydrateDescriptor(entry.sourceDescriptor);
  if(await envelopeKey(source,entry.sourceProof)!==key||await resourceKey(source)!==entry.resource.key)throw Error('Source envelope identity mismatch');
  const loaded=await readPrepared(source,{registry:[entry.resource],qualification:true,fetcher});
  if(!loaded.hit)return {...loaded,source:'prepared-envelope'};
  return {...loaded,source:'prepared-envelope-under-test',envelopeKey:key,exactGeometryResult:false,currentGeometryHash:descriptor.geometryHash,sourceGeometryHash:source.geometryHash,visualEvidence:entry.qualification.evidenceSHA256};
 }catch(error){return {...miss('rejected-envelope'),warning:String(error.message)};}
}
