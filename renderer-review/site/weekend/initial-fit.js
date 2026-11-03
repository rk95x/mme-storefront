let worker,serial=0;const pending=new Map();
export function initialFit(product,config){
 if(!worker){worker=new Worker(new URL('./initial-fit-worker.js',import.meta.url),{type:'module'});worker.onmessage=({data})=>{const p=pending.get(data.id);if(!p)return;clearTimeout(p.timer);pending.delete(data.id);data.error?p.reject(Error(data.error)):p.resolve(data.result)};worker.onerror=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('The geometry authority could not be loaded. Please retry.'));}pending.clear();worker.terminate();worker=null;};}
 return new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('Geometry validation is taking longer than expected. Please retry.'));},90000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,config,product:{id:product.id,family:product.family,sizes:product.sizes}});});
}
