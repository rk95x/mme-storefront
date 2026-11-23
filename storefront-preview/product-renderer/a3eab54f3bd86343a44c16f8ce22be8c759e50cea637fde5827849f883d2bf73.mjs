import {customerRangeAllowed} from './range-availability.mjs';
// Catalogue browsing keeps choices only. It never prepares geometry or photos.
export function catalogueSelection(products,{number,address,starterColourway,selection},configurationFor,compatibility){
 const items={},eligibility={},catalogueIds=[];
 for(const product of products){if(!customerRangeAllowed(product))continue;const reason=compatibility(product,selection),config=configurationFor(product,{number,address},starterColourway);
  if(selection.location==='CARAVAN')config.fixing='ADHESIVE';
  items[product.id]={product:product.id,config,status:reason?'EXCLUDED':'AWAITING_ASSET'};
  eligibility[product.id]={status:reason?'INCOMPATIBLE':'SELECTION_REQUIRED',reason:reason||undefined};
  if(!reason)catalogueIds.push(product.id);
 }
 return {items,eligibility,catalogueIds,eligibilityComplete:true};
}
export function persistedChoices(state){
 return {number:state.number,address:state.address,generation:state.generation,selection:state.selection,starterColourway:state.starterColourway,catalogueIds:state.catalogueIds,eligibilityComplete:true,basketEditLine:state.basketEditLine,
  items:Object.fromEntries(Object.entries(state.items).map(([id,item])=>[id,{product:id,config:item.config,status:item.status==='EXCLUDED'?'EXCLUDED':'AWAITING_ASSET'}]))};
}
