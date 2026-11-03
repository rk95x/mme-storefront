import {workshopGeometry} from './core/core-bridge.js';
import {qualifySizes} from './eligibility.js';
let serial=Promise.resolve();
self.onmessage=({data:{id,product,config}})=>{
 serial=serial.then(async()=>{try{self.postMessage({id,result:await qualifySizes(product,config,workshopGeometry)});}catch(e){self.postMessage({id,error:e.message});}});
};
