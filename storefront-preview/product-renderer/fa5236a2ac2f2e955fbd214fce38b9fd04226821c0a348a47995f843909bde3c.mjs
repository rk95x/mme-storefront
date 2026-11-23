// Customer wording policy; canonical manufacturing modes are not extended here.
export const wordingTypes=[['NUMBER_ONLY','Number only'],['HOUSE_NAME_ONLY','House name only'],['NUMBER_AND_ADDRESS','Number and street'],['HOUSE_NAME_AND_STREET','House name and street']];
export function wordingFields(type){
 if(type==='NUMBER_ONLY')return [{key:'number',label:'House number'}];
 if(type==='HOUSE_NAME_ONLY')return [{key:'street',label:'House name'}];
 if(type==='NUMBER_AND_ADDRESS')return [{key:'number',label:'House number'},{key:'street',label:'Street name'}];
 if(type==='HOUSE_NAME_AND_STREET')return [{key:'houseName',label:'House name'},{key:'street',label:'Street name'}];
 throw Error('Choose a wording type.');
}
export function readWording(type,values){
 const text=key=>String(values[key]||'').normalize('NFC').trim().replace(/\s+/g,' ');
 return {number:type==='NUMBER_ONLY'||type==='NUMBER_AND_ADDRESS'?text('number'):'',address:type==='NUMBER_ONLY'?'':text('street'),houseName:type==='HOUSE_NAME_AND_STREET'?text('houseName'):''};
}
export function supportsWording(product,type){return product.modes.includes(type);}
export function modeForConfig(c){return c.houseName?'HOUSE_NAME_AND_STREET':!c.number&&c.address?'HOUSE_NAME_ONLY':c.number&&!c.address?'NUMBER_ONLY':'NUMBER_AND_ADDRESS';}
export function compatibility(product,selection){return supportsWording(product,selection.wordingType)?null:'This design does not support this wording layout.';}
export function productWording(product,config,type){
 if(!supportsWording(product,type))throw Error('Choose a design that supports your wording type.');
 return {...config,number:type==='HOUSE_NAME_ONLY'?'':config.number,address:type==='NUMBER_ONLY'?'':config.address};
}
export function switchWordingDraft(journey,type){
 const old=journey.draft.selection.wordingType;if(old===type)return journey.draft;
 journey.wordingDrafts||={};journey.wordingDrafts[old]={number:journey.draft.number||'',address:journey.draft.address||'',houseName:journey.draft.houseName||''};
 Object.assign(journey.draft,journey.wordingDrafts[type]||{number:'',address:'',houseName:''});journey.draft.selection={location:'HOUSE',wordingType:type};return journey.draft;
}
