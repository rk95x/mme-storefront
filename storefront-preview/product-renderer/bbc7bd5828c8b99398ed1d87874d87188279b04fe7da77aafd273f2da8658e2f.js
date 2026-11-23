import {customerRangeAllowed} from './range-availability.mjs';
import {houseNameEligible} from './core/house-name-layout.mjs';
export const wordingTypes=[['NUMBER_AND_ADDRESS','House number and street name'],['NUMBER_ONLY','House number only'],['HOUSE_NAME_ONLY','House name only']];
export function modeForConfig(c){return !c.number&&c.address?'HOUSE_NAME_ONLY':c.number&&!c.address?'NUMBER_ONLY':'NUMBER_AND_ADDRESS';}
export function compatibility(product,selection){
 if(!customerRangeAllowed(product))return 'This range is currently unavailable.';
 if(selection.wordingType==='HOUSE_NAME_ONLY'&&!houseNameEligible(product.id))return 'This design is not offered for house-name-only signs.';
 if(!['HOUSE','CARAVAN'].includes(selection.location)||!wordingTypes.some(([id])=>id===selection.wordingType))throw Error('Choose your sign location and wording.');
 // CAR is the published caravan family. Adhesive house products are not converted.
 if(selection.location==='CARAVAN'&&(product.family!=='CAR'||!product.fixings.includes('ADHESIVE')))return 'No approved adhesive caravan construction for this design.';
 if(selection.location==='HOUSE'&&product.family==='CAR'&&product.fixings.includes('ADHESIVE'))return 'This design belongs to the adhesive caravan collection.';
 if(!product.modes.includes(selection.wordingType))return 'This design does not support the selected wording layout.';
 return null;
}
export async function qualifySizes(product,config,compile){
 if(!customerRangeAllowed(product,config))return {config,attempts:[],status:'OWNER_RANGE_WITHHELD',reason:'This range is currently unavailable.'};
 if(modeForConfig(config)==='HOUSE_NAME_ONLY'&&!houseNameEligible(product.id))return {config,attempts:[],status:'PRODUCT_EXCLUDED',reason:'This design is not offered for house-name-only signs.'};
 const attempts=[];let selected=null;
 for(const sizeId of [...new Set([config.sizeId,...product.sizes.map(s=>s.id)])]){
  const started=performance.now();try{
   const c={...config,sizeId},g=await compile(c),fitted={...c,number:g.number??c.number,address:g.address??c.address};
   if(!g.geometryHash)throw Error('Geometry verification unavailable');
   attempts.push({sizeId,ok:true,geometryHash:g.geometryHash,milliseconds:performance.now()-started});selected={config:fitted,geometryHash:g.geometryHash};return {...selected,attempts,status:'ELIGIBLE'};
  }catch(e){attempts.push({sizeId,ok:false,error:e.message,milliseconds:performance.now()-started});}
 }
 if(selected)return {...selected,attempts,status:'ELIGIBLE'};
 // An old bridge validator or unavailable authority is not proof of incompatibility.
 const legacyBridge=['OFFSET','CONTOUR'].includes(product.family)&&attempts.some(a=>/3 mm|acrylic web|stencil bridges/.test(a.error||''));
 const fitOnly=attempts.every(a=>/cannot fit|too long|maximum|characters|between letters|wording|number|required|supported character/i.test(a.error||''));
 return {config,attempts,status:legacyBridge||!fitOnly?'QUALIFICATION_REQUIRED':'INCOMPATIBLE',reason:legacyBridge?'The live bridge validator needs qualification against the approved 1.5 mm rule. This is not a confirmed wording incompatibility.':attempts.at(-1)?.error||'Geometry validation unavailable.'};
}
