// Source planning only. This module grants neither renderer nor manufacturing admission.
const legacyPairs = new Map([['SG/MG','GOLD'],['AN/MS','SILVER'],['SG/MRG','ROSE']]);
const kinds = new Set(['MATT','GLOSS','MIRROR']);
export function createMaterialRolePlanner(catalogue) {
 const materials = catalogue.materials, offers = new Map();
 for (const product of catalogue.products) for (const offer of product.offers || []) {
  const key = JSON.stringify([product.id,offer.sizeId,offer.face,offer.back]);
  if (offers.has(key)) throw Error('Ambiguous catalogue offer');
  offers.set(key,offer);
 }
 function role(id, placement) {
  const material = materials[id];
  if (!material || !kinds.has(material.kind)) throw Error('Unknown material kind');
  const expectedType = material.kind === 'MIRROR' ? 'mirror-acrylic' : 'coloured-acrylic';
  if (material.physicalType !== expectedType) throw Error('Material type conflict');
  return Object.freeze({id, placement, kind:material.kind, swatch:material.baseColour,
   swatchIsShaderCalibration:false,
   retainedReference:id==='GB'?'GBL3':id==='GW'?'GW3':id==='SG'?'retained-sage':id==='AN'?'retained-anthracite':material.kind==='MIRROR'?'three-metals-v2':null,
   implementation:material.kind==='MIRROR'?(placement==='back'?'existing-backing-reflector; full-pair transport pending':'front-surface reflector connection required'):material.kind==='GLOSS'?(id==='GB'||id==='GW'?'exact approved shader recovered; role binding pending':'retained material authority connection pending'):'classified opaque surface connection pending'});
 }
 return Object.freeze({plan(config) {
  if(config.face===config.back)throw Error('Front and backing must differ');
  const offer=offers.get(JSON.stringify([config.productId,config.sizeId,config.face,config.back]));
  if (!offer || !offer.mountings.includes(config.fixing)) throw Error('Exact catalogue offer/fixing absent');
  const face=role(config.face,'face'),back=role(config.back,'back');
  return Object.freeze({productId:config.productId,sizeId:config.sizeId,fixing:config.fixing,
   face,back,roleClass:face.kind+'/'+back.kind,
   retainedPair:legacyPairs.get(config.face+'/'+config.back)||null,
   retainedPairScope:'Material-pair reference only; product geometry, size and mount admission remain independently required',
   geometryReference:offer.geometry?.[config.fixing]||null,
   reflectorRoles:Object.freeze([face,back].filter(x=>x.kind==='MIRROR').map(x=>x.placement)),
   rendererAdmission:false,manufacturingAdmission:false,nativeAllocationEstimate:null});
 }});
}
