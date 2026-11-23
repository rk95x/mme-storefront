// Owner decision 2026-11-03. Availability is independent of visual approval,
// publication and manufacturing qualification. This module never edits geometry.
export const RANGE_AVAILABILITY_AUTHORITY='OWNER-RANGE-WITHHOLD-ALNMOUTH-NEW-FOREST-20261103';
export const WITHHELD_CUSTOMER_RANGES=Object.freeze(['ALNMOUTH','NEW_FOREST']);
const normalise=value=>String(value??'').trim().toUpperCase().replace(/[ -]+/g,'_');
function withheldToken(value){
 const token=normalise(value);
 return WITHHELD_CUSTOMER_RANGES.find(range=>token===range||token.startsWith(range+'_')||token.startsWith(range+'.'))||null;
}
// Inspect identifiers, never house wording or display names. Check all supplied
// authorities so a false family field cannot override a withheld product ID.
export function withheldCustomerRange(...identities){
 for(const item of identities){
  if(typeof item==='string'){const range=withheldToken(item);if(range)return range;}
  else if(item&&typeof item==='object'){
   for(const key of ['family','familyCode','id','productId','productVersionId']){
    const range=withheldToken(item[key]);if(range)return range;
   }
   for(const key of ['defaultConfig','configuration','config','design','record']){
    const range=item[key]&&withheldCustomerRange(item[key]);if(range)return range;
   }
  }
 }
 return null;
}
export const customerRangeAllowed=(...identities)=>!withheldCustomerRange(...identities);
export const customerRangeProducts=products=>products.filter(product=>customerRangeAllowed(product));
export function assertCustomerRangeAvailable(...identities){
 const range=withheldCustomerRange(...identities);
 if(range)throw Object.assign(Error('This range is currently unavailable. Please choose another design.'),{code:'OWNER_RANGE_WITHHELD',status:409,range,authority:RANGE_AVAILABILITY_AUTHORITY});
}
export function assertCustomerSelectionAvailable(payload){
 assertCustomerRangeAvailable(payload,payload?.product,payload?.approvedBrowserPreview?.config);
 for(const key of ['items','lines'])if(Array.isArray(payload?.[key])){
  for(const item of payload[key])assertCustomerSelectionAvailable(item);
 }
}
