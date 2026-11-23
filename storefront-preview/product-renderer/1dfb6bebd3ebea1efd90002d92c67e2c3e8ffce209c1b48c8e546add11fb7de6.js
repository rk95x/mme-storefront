import {RGBELoader} from './vendor/RGBELoader.js';
const ids=['white_studio_06'],cache=new Map(),rawCache=new Map();
const B=globalThis.MMEPerf,releasedRaw=new WeakSet(),rawValues=new Set();let destroyed=false;
function releaseRaw(raw){if(!raw||releasedRaw.has(raw))return;releasedRaw.add(raw);rawValues.delete(raw);try{raw.dispose();}finally{if(raw.image)raw.image.data=null;}}
function requireActive(raw){if(destroyed||B?.cancelled){releaseRaw(raw);throw Error('Scene cancelled');}}
export function releaseDestroyedHDRI(){
 if(destroyed)return;destroyed=true;
 try{for(const env of cache.values()){try{env.target.dispose();}finally{releaseRaw(env.raw);}}}
 finally{try{for(const raw of rawValues)releaseRaw(raw);}finally{cache.clear();rawCache.clear();}}
}
if(B){
 B.releaseDestroyedHDRI=releaseDestroyedHDRI;
 const cancel=B.cancel?.bind(B);B.cancel=reason=>{try{releaseDestroyedHDRI();}finally{cancel?.(reason);}};
}
// Preparation can finish before any renderer exists; it owns terminal cleanup too.
globalThis.addEventListener?.('pagehide',()=>releaseDestroyedHDRI(),{once:true});

export async function loadHDRI({THREE,renderer,id}){
 requireActive();if(!ids.includes(id))throw Error('Unknown HDRI');
 if(cache.has(id))return cache.get(id);
 const source='hdri/'+id+'_2k.hdr';
 const raw=await prepareHDRI(id);requireActive(raw);
 raw.colorSpace=THREE.LinearSRGBColorSpace;raw.mapping=THREE.EquirectangularReflectionMapping;
 const generator=new THREE.PMREMGenerator(renderer);let target;
 try{target=globalThis.MMEPerf?MMEPerf.sync('pmrem.whiteStudio',()=>generator.fromEquirectangular(raw)):generator.fromEquirectangular(raw);}finally{generator.dispose();}
 const env={raw,pmrem:target.texture,target,source,yaw:Math.PI,pitch:0};cache.set(id,env);return env;
}
export async function loadOutdoorGoldReflection({THREE,renderer}){
 const env=await loadHDRI({THREE,renderer,id:'white_studio_06'});
 window.outdoorReflectionEvidence={source:env.source,format:'Original Poly Haven Radiance HDR / linear RGB',pmrem:true,yaw:180,sourceColourRetention:0.08,glossyRadianceGain:1.15};return env;
}

// Context-free preparation: identical original loader/parser, no renderer,
// PMREM, WebGL, colour conversion or GPU work until loadHDRI consumes it.
export function prepareHDRI(id){
 if(destroyed||B?.cancelled)return Promise.reject(Error('Scene cancelled'));
 if(!ids.includes(id))return Promise.reject(Error('Unknown HDRI'));
 if(rawCache.has(id))return rawCache.get(id);
 const source='hdri/'+id+'_2k.hdr';
 const loader=new RGBELoader(),parse=loader.parse.bind(loader);loader.parse=bytes=>MMEPerf.sync('hdr.whiteStudio.parse',()=>parse(bytes));
 const promise=MMEPerf.span('environment.whiteStudio.loadAndParse',()=>loader.loadAsync(new URL('../../../'+source,import.meta.url).href)).then(raw=>{requireActive(raw);rawValues.add(raw);return raw;}).catch(error=>{rawCache.delete(id);throw error;});
 rawCache.set(id,promise);return promise;
}
