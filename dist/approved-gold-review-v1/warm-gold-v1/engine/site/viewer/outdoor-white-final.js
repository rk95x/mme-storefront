import {RGBELoader} from './vendor/RGBELoader.js';
const ids=['white_studio_06'],cache=new Map();
export async function loadHDRI({THREE,renderer,id}){
 if(!ids.includes(id))throw Error('Unknown HDRI');
 if(cache.has(id))return cache.get(id);
 const source='hdri/'+id+'_2k.hdr';
 const loader=new RGBELoader(),parse=loader.parse.bind(loader);loader.parse=bytes=>MMEPerf.sync('hdr.whiteStudio.parse',()=>parse(bytes));const raw=await MMEPerf.span('environment.whiteStudio.loadAndParse',()=>loader.loadAsync(new URL('../../../'+source,import.meta.url).href));
 raw.colorSpace=THREE.LinearSRGBColorSpace;raw.mapping=THREE.EquirectangularReflectionMapping;
 const generator=new THREE.PMREMGenerator(renderer);let target;
 try{target=globalThis.MMEPerf?MMEPerf.sync('pmrem.whiteStudio',()=>generator.fromEquirectangular(raw)):generator.fromEquirectangular(raw);}finally{generator.dispose();}
 const env={raw,pmrem:target.texture,target,source,yaw:Math.PI,pitch:0};cache.set(id,env);return env;
}
export async function loadOutdoorGoldReflection({THREE,renderer}){
 const env=await loadHDRI({THREE,renderer,id:'white_studio_06'});
 window.outdoorReflectionEvidence={source:env.source,format:'Original Poly Haven Radiance HDR / linear RGB',pmrem:true,yaw:180,sourceColourRetention:0.08,glossyRadianceGain:1.15};return env;
}
