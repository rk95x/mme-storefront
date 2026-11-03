import * as THREE from 'three';
const $=id=>document.getElementById(id);
export const catalogue=await fetch('./catalogue.json').then(r=>r.json());
export const hardwareParts=await fetch('./assets/hardware.json').then(r=>r.json());
import {geometryCall} from './geometry-client.mjs';
let generation=0,adapter,config,priorPolicy=false;
const run=(config,model,prior)=>model?new Promise((resolve,reject)=>{const w=new Worker('./worker.mjs',{type:'module'}),timer=setTimeout(()=>{w.terminate();reject(Error('Retained geometry validation timed out'))},120000);w.onmessage=({data})=>{clearTimeout(timer);w.terminate();data.error?reject(Error(data.error)):resolve(data.model)};w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};w.postMessage({id:1,config,model,prior})}):geometryCall('model',config,{prior,priority:-2});
export function contactTexture(contact){const t=new THREE.DataTexture(contact.pixels,contact.W,contact.H);t.flipY=true;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t}
function product(){return catalogue.products.find(p=>p.id===config.productId)}
function binding(){return product()?.offers.find(b=>b.sizeId===config.sizeId&&b.face===config.face&&b.back===config.back)}
function option(select,values,current){select.replaceChildren(...values.map(v=>new Option(v.label??v.value,v.value)));select.value=values.some(v=>v.value===current)?current:values[0]?.value??'';return select.value}
function safePair(preferFace=config.face,preferBack=config.back){const offers=product().offers.filter(b=>b.sizeId===config.sizeId),b=offers.find(b=>b.face===preferFace&&b.back===preferBack)||offers.find(b=>b.face===preferFace)||offers[0];if(!b)throw Error('TEST unavailable: size is not approved');Object.assign(config,{face:b.face,back:b.back});if(!b.mountings.includes(config.fixing))config.fixing=b.mountings[0]}
function controls(){const p=product();$('product').value=p.id;const available=[...new Set(p.offers.map(b=>b.sizeId))];option($('size'),available.map(value=>({value,label:p.sizes.find(s=>s.id===value)?.label||value})),config.sizeId);
 const offers=p.offers.filter(b=>b.sizeId===config.sizeId);option($('face-select'),[...new Set(offers.map(b=>b.face))].map(value=>({value,label:catalogue.materials[value].name+' ('+value+')'})),config.face);
 option($('back-select'),offers.filter(b=>b.face===config.face).map(b=>({value:b.back,label:catalogue.materials[b.back].name+' ('+b.back+')'})),config.back);option($('mounting'),binding().mountings.map(value=>({value,label:value==='ADHESIVE'?'Adhesive · loose pads':'Standoffs'})),config.fixing);
 const match=(config.number||'').match(/^(.*?)([A-Za-z]?)$/);$('number').value=match?.[1]||'';$('suffix').value=match?.[2]||'';$('address').value=config.address||'';
 const houseOnly=p.id.includes('HOUSE_NAME'),numberOnly=p.id.includes('NUMBER_ONLY'),policy=p.policies?.find(s=>s.sizeId===config.sizeId);$('number').closest('.number-fields').hidden=houseOnly;$('address').hidden=numberOnly;$('address-label').hidden=numberOnly;$('address-label').textContent=houseOnly?'House name':'Address or house name';
 $('number').maxLength=policy?.number?.maximumCharacters||4;$('address').maxLength=policy?.address?.maximumCharacters||40;$('number').required=!!policy?.number?.required&&!houseOnly;$('address').required=!!policy?.address?.required&&!numberOnly;
 const suffixAllowed=!policy?.number?.characterPattern||new RegExp(policy.number.characterPattern,'u').test('28A');$('suffix').disabled=!suffixAllowed;$('suffix').title=suffixAllowed?'Optional letter suffix':'This family permits numeric house numbers only';if(!suffixAllowed)$('suffix').value='';
 $('fallback-photo').hidden=!p.photo;if(p.photo)$('fallback-photo').src=p.photo;document.querySelector('#stage .eyebrow').textContent=p.name;document.querySelector('#stage h1').textContent=[config.number,config.address].filter(Boolean).join(' · ');$('stage').setAttribute('aria-label',p.name+' interactive 3D viewer');
}
function status(message,error=false){$('availability').textContent=message;$('availability').dataset.state=error?'error':'ok';$('error').hidden=!error;if(error){$('error').textContent=message;$('status').textContent='TEST UNAVAILABLE';$('photographic-fallback').open=true}}
async function geometry(c){const p=catalogue.products.find(p=>p.id===c.productId),b=p?.offers.find(b=>b.sizeId===c.sizeId&&b.face===c.face&&b.back===c.back);if(!b?.mountings.includes(c.fixing))throw Error('TEST unavailable: this size, material or mounting combination is not authorised');const key=b.geometry[c.fixing],source=catalogue.models[key];let model;
 if((priorPolicy||!catalogue.cutMinimumAuthority)&&source&&c.number===source.config.number&&c.address===source.config.address){const [meta,buf]=await Promise.all([fetch(`models/${key}.json`).then(r=>{if(!r.ok)throw Error('Model metadata unavailable');return r.json()}),fetch(`models/${key}.bin.gz`).then(r=>{if(!r.ok)throw Error('Model data unavailable');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()})]);if(meta.geometryHash!==source.geometryHash)throw Error('Cached geometry identity mismatch');model={...meta,contact:{...meta.contact,pixels:new Uint8Array(buf,meta.contact.pixels.offset,meta.contact.pixels.length)},components:meta.components.map(c=>({...c,positions:new Float32Array(buf,c.positions.offset,c.positions.length),normals:new Float32Array(buf,c.normals.offset,c.normals.length)}))}}
 return run(c,model,priorPolicy);
}
async function apply(){const mine=++generation,requested={...config};adapter?.pending();for(const id of ['apply','face-select','back-select','size','mounting'])$(id).disabled=true;status('Checking your exact wording and preparing canonical 3D…');$('status').textContent='VALIDATING YOUR SIGN…';
 try{const model=await geometry(requested);if(mine!==generation)return;await adapter?.change(model,requested);status('Interactive 3D ready · local rendering · TEST only');return {model,config:requested}}catch(e){if(mine===generation){adapter?.pending();status('TEST unavailable for this selection: '+e.message,true)}throw e}finally{if(mine===generation)for(const id of ['apply','face-select','back-select','size','mounting'])$(id).disabled=false}
}
const requested=new URLSearchParams(location.search).get('product');const first=catalogue.products.find(p=>p.id===requested&&p.offers.length)||catalogue.products.find(p=>p.id==='tree-of-life')||catalogue.products.find(p=>p.offers.length);config={...first.defaultConfig};
// Review input only. The manufacturing compiler and all appearance settings remain original.
const reviewInput=new URLSearchParams(location.hash.slice(1));
if(reviewInput.has('jobId')){
 if(first.id!=='botanical-bee'||config.face!=='SG'||config.back!=='MG'||config.fixing!=='STANDOFF')throw Error('Approved Botanical Bee configuration required');
 // This isolated acceptance test explicitly selects the authorised adhesive construction.
 config={...config,fixing:'ADHESIVE'};
 const allowed=first.sizes.filter(s=>first.offers.some(o=>o.sizeId===s.id&&o.face===config.face&&o.back===config.back&&o.mountings.includes(config.fixing))).sort((a,b)=>b.widthUm*b.heightUm-a.widthUm*a.heightUm);
 const sizeId=reviewInput.get('sizeId')||allowed[0]?.id;
 if(!allowed.some(s=>s.id===sizeId))throw Error('Requested physical size is not authorised for this design and finish');
 const number=(reviewInput.get('number')??'57').trim(),address=(reviewInput.get('address')??'CEDAR LANE').trim();
 if(!number||number.length>4||address.length>40)throw Error('Number or wording exceeds the canonical input limit');
 config={...config,number,address,sizeId};
}

const groups=new Map();for(const p of catalogue.products){if(!groups.has(p.family)){const g=document.createElement('optgroup');g.label=p.family;groups.set(p.family,g);$('product').append(g)}const o=new Option(p.name+(p.offers.length?'':' — TEST unavailable'),p.id);o.disabled=!p.offers.length;groups.get(p.family).append(o)}
$('coverage').textContent=`${catalogue.counts.designs} of ${catalogue.counts.totalDesigns} designs · ${catalogue.counts.eligibleOffers.toLocaleString()} validated offers · held designs shown below`;
controls();
export const initial=apply();
export function attachControls(a){adapter=a;status('Interactive 3D ready · local rendering · TEST only');
 const change=()=>{controls();apply().catch(()=>{})};
 $('product').onchange=()=>{config={...catalogue.products.find(p=>p.id===$('product').value).defaultConfig};const u=new URL(location.href);u.searchParams.set('product',config.productId);history.replaceState(null,'',u);change()};
 $('size').onchange=()=>{config.sizeId=$('size').value;safePair();change()};$('mounting').onchange=()=>{config.fixing=$('mounting').value;change()};
 const colour=()=>{const before=config.fixing;safePair($('face-select').value,$('back-select').value);controls();if(config.fixing!==before)apply().catch(()=>{});else adapter.materials(config)};$('face-select').onchange=colour;$('back-select').onchange=colour;
 $('personalise').onsubmit=e=>{e.preventDefault();config.number=product().id.includes('HOUSE_NAME')?'':($('number').value.trim()+$('suffix').value.trim());config.address=product().id.includes('NUMBER_ONLY')?'':$('address').value.trim();change()};
 window.mmeCatalogue={catalogue,get configuration(){return {...config}},configure:async (next,options={})=>{priorPolicy=options.prior===true;const old=config.productId;if(next.productId&&next.productId!==old){const p=catalogue.products.find(p=>p.id===next.productId);if(!p?.offers.length)throw Error('TEST unavailable');config={...p.defaultConfig}}Object.assign(config,next);controls();return apply()},setMaterials:(face,back)=>{const b=product().offers.find(b=>b.sizeId===config.sizeId&&b.face===face&&b.back===back&&b.mountings.includes(config.fixing));if(!b)throw Error('TEST unavailable material pair');Object.assign(config,{face,back});controls();adapter.materials(config)}};
}
