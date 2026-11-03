// Same-page reuse of an already decoded, authorised receipt. The immutable job key
// binds the canonical geometry/input; full configuration includes its compiler version.
// Renderer/material authority is explicit and must change with visual authority.
export const PREVIEW_AUTHORITY='a63dee7-coverage-057b83fd313d849b:scene-c269f90ed92bf678f8585c409f48a9911de0638603bb615bdbe03b8efe1abc34';
export function configurationIdentity(config){if(!config||Object.getPrototypeOf(config)!==Object.prototype)return null;const keys=Object.keys(config).sort();if(keys.some(k=>typeof config[k]!=='string'))return null;return JSON.stringify(keys.map(k=>[k,config[k]]));}
export class CompletedPreviews {
 constructor({limit=32,ttlMs=15*60*1000,now=()=>Date.now(),authority=PREVIEW_AUTHORITY}={}){this.rows=new Map();this.limit=limit;this.ttlMs=ttlMs;this.now=now;this.authority=authority;}
 identity(config){const id=configurationIdentity(config);return id&&this.authority+'\n'+id;}
 remember(item){const id=this.identity(item?.config);if(!id||item.status!=='READY'||!item.asset||!item.key)return;this.rows.delete(id);this.rows.set(id,{at:this.now(),item:structuredClone(item)});while(this.rows.size>this.limit)this.rows.delete(this.rows.keys().next().value);}
 rememberReceipt(job){const id=this.identity(job?.config);if(!id||job.status!=='COMPLETED'||!job.imageUrl||!job.key)return;this.rows.delete(id);this.rows.set(id,{at:this.now(),item:{config:structuredClone(job.config),asset:job.imageUrl,key:job.key,status:'DELIVERY_PENDING'}});while(this.rows.size>this.limit)this.rows.delete(this.rows.keys().next().value);}
 find(config){const id=this.identity(config),row=id&&this.rows.get(id);if(!row)return null;if(this.now()-row.at>this.ttlMs){this.rows.delete(id);return null;}this.rows.delete(id);this.rows.set(id,row);return structuredClone(row.item);}
 clear(){this.rows.clear();}
}
