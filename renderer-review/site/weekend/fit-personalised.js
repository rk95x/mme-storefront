import {geometryCall} from './browser-stills/renderer/geometry-client.mjs';
import {browserOffer} from './browser-stills.js';
const pending=new Map();
// Reuse the existing approved size sequence and canonical validation. No font,
// motif, bridge or geometry simplification is permitted to make wording fit.
export function fitPersonalised(product,config){const key=JSON.stringify(config);if(pending.has(key))return pending.get(key);
 const task=(async()=>{const attempts=[];for(const sizeId of [...new Set([config.sizeId,...product.sizes.map(s=>s.id)])]){const c={...config,sizeId};if(!browserOffer(c))continue;const started=performance.now();try{const g=await geometryCall('capsule',c,{priority:1});attempts.push({sizeId,ok:true,milliseconds:performance.now()-started});return{status:'ELIGIBLE',config:c,geometryHash:g.geometryHash,attempts,source:'cached-canonical-size-validation'};}catch(e){attempts.push({sizeId,ok:false,error:e.message,milliseconds:performance.now()-started})}}
 return{status:'QUALIFICATION_REQUIRED',config,attempts,reason:attempts.at(-1)?.error||'No approved size supports this combination.'};})();pending.set(key,task);if(pending.size>200)pending.delete(pending.keys().next().value);return task;
}
