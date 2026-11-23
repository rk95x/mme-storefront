import {customerRangeProducts} from './range-availability.mjs';
import {houseNameEligible} from './core/house-name-layout.mjs';
import {applyBrowserOffers} from './browser-catalogue-policy.mjs';
const read=name=>fetch(new URL(name,import.meta.url)).then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json()});
const request=Promise.all([read('./catalogue.json'),read('./catalogue-images.json')]);
export async function loadCatalogue(){
 const [raw,images]=await request,data=structuredClone(raw);
 data.products=customerRangeProducts(data.products);
 for(const p of data.products){
  applyBrowserOffers(p);
  if(['MR','CAR','VHS'].includes(p.family)&&houseNameEligible(p.id))p.modes=[...new Set([...p.modes,'HOUSE_NAME_ONLY'])];
  if(p.id==='tree-of-life')p.defaultConfig={...p.defaultConfig,sizeId:'298',fixing:'ADHESIVE'};
  if(p.id==='arch-house')p.defaultConfig={...p.defaultConfig,sizeId:'180',fixing:'STANDOFF'};
  // Preserve canonical mounting options; saved customer choices remain authoritative.
  if(p.id==='botanical-bee')p.defaultConfig={...p.defaultConfig,sizeId:'298'};
  p.examples={};
  for(const row of images.rows.filter(r=>r.productId===p.id)){
   if(row.approvalStatus!=='approved'&&!(row.approvalStatus==='owner-authorised-provisional'&&row.approvalId==='mme-owner-existing-unreal-provisional-20261031'&&row.provenance?.source==='retained-unreal'))throw Error('Catalogue image awaiting approval');
   p.examples[row.finishId]={config:{...p.defaultConfig,...row.configuration},delivery:row.delivery,source:row.provenance?.source||'standalone-studio',finishLabel:row.finishLabel,approvalId:row.approvalId};
  }
  if(!p.examples['sage-gold']||!p.examples['anthracite-silver'])throw Error('Approved catalogue photograph missing');
  p.example=p.examples['sage-gold'];
 }
 return data;
}
