import {canonicalBrowserGeometry,retainedClipper} from './core/core-bridge.js';
import {solidGeometry,robustSolidGeometry} from './solid-browser.js';
import {validateMesh} from './mesh-check.mjs';
import {contactVisibility} from './contact.mjs';
const allowed=fetch('./catalogue.json').then(r=>r.json());
const hardware=fetch('./assets/hardware.json').then(r=>r.json());
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
async function sha(v){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(v))))].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()}
self.onmessage=async({data:{id,config,model,prior}})=>{try{
 const data=await allowed,p=data.products.find(p=>p.id===config.productId),b=p?.offers.find(b=>b.sizeId===config.sizeId&&b.face===config.face&&b.back===config.back);
 if(!b?.mountings.includes(config.fixing))throw Error('TEST unavailable: combination has no manufacturing approval');
 if(!model&&config.productId==='arch-house'){
  await fetch('/api/cycles/session',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
  const response=await fetch('/api/cycles/browser-geometry',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({configuration:config})});const packet=await response.json();if(!response.ok)throw Error(packet.error||'Arch geometry unavailable');
  const {geometryHash,...payload}=packet.canonicalGeometry;if(await sha(payload)!==geometryHash)throw Error('Arch canonical geometry hash mismatch');
  model=packet.model;for(const [k,v]of Object.entries({number:config.number,address:config.address,sizeId:config.sizeId,signMaterialId:config.face,detailMaterialId:config.back,mountingMethodId:config.fixing}))if(model.configuration[k]!==v)throw Error('Arch canonical configuration mismatch: '+k);
  if(model.geometryHash!==geometryHash)throw Error('Arch model identity mismatch');model.components=model.components.map(c=>({...c,positions:new Float32Array(c.positions),normals:new Float32Array(c.normals)}));model.validation=validateMesh(model);
 }
 if(!model){
  if(typeof config.number!=='string'||typeof config.address!=='string'||config.number.length>20||config.address.length>100||/[<>\x00-\x1f]/.test(config.number+config.address))throw Error('Invalid wording');
  const policy=p.policies?.find(s=>s.sizeId===config.sizeId);if(policy?.number?.characterPattern&&!new RegExp(policy.number.characterPattern,'u').test(config.number))throw Error('This family does not support that house number or suffix');
  const compile=prior?(await import('./core/core-bridge-prior.js')).canonicalBrowserGeometry:canonicalBrowserGeometry;const capsule=await compile(config),g=capsule.geometry,c=capsule.configuration;
  for(const [key,value] of Object.entries({number:config.number,address:config.address,sizeId:config.sizeId,signMaterialId:config.face,detailMaterialId:config.back,mountingMethodId:config.fixing}))if(c[key]!==value)throw Error('Canonical configuration mismatch: '+key);
  const {geometryHash,...payload}=g;if(await sha(payload)!==geometryHash&&await sha({...payload,mountingCompilerVersion:'mme-mounting-variant-compiler-v1'})!==geometryHash)throw Error('Canonical geometry hash mismatch');
  model=solidGeometry(capsule);try{model.validation=validateMesh(model)}catch(e){if(!e.message.startsWith('Cut-safe mesh validation failed:'))throw e;model=robustSolidGeometry(capsule,retainedClipper);model.validation=validateMesh(model);}model.manufacturing=g.manufacturing;model.configuration=c;
 }
 model.contact??=contactVisibility(model,await hardware);const transfer=[...new Set([...model.components.flatMap(c=>[c.positions.buffer,c.normals.buffer]),model.contact.pixels.buffer])];self.postMessage({id,model},transfer);
 }catch(e){self.postMessage({id,error:e.message})}};
