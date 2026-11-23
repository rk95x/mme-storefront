// Keep the approved material model. Avoid only an environment lookup whose
// contribution the physical shader multiplies by exactly zero at this fragment.
export function installZeroClearcoatSampleGuard({THREE,material,control}){
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
 const sample='clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );';
 const chunk=THREE.ShaderChunk.lights_fragment_maps;
 if(chunk.split(sample).length!==2)throw Error('Clearcoat source identity mismatch');
 const guarded=chunk.replace(sample,'if ( !mmeSkipZeroClearcoatSample || material.clearcoat != 0.0 ) { '+sample+' }');
 material.onBeforeCompile=function(shader,...args){
  prior.call(this,shader,...args);
  if(shader.fragmentShader.split('#include <lights_fragment_maps>').length!==2)throw Error('Clearcoat material hook identity mismatch');
  shader.uniforms.mmeSkipZeroClearcoatSample=control;
  shader.fragmentShader='uniform bool mmeSkipZeroClearcoatSample;\n'+shader.fragmentShader.replace('#include <lights_fragment_maps>',guarded);
 };
 material.customProgramCacheKey=()=>key+'-zero-clearcoat-sample-v1';
}
