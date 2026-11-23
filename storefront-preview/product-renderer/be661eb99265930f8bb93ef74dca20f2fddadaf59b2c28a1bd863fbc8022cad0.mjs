// Hardware is an independent, unchanged resource. Adhesive sheets have no
// mounting hardware; general/standoff consumers still get the original array.
export function createHardwareLoader(load){
 let pending;
 const all=()=>pending??=(Promise.resolve().then(load).catch(error=>{pending=null;throw error;}));
 return {all,forConfiguration(config){return config?.fixing==='ADHESIVE'?Promise.resolve([]):all();}};
}
