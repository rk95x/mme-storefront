// Compatibility is selected by WebGL capability, never by device model.
// The high-capability path returns the original shader text and filters.
export const explicitBilinearGLSL=`
precision highp float;
vec4 sampleFloat32Bilinear(highp sampler2D sourceMap, vec2 uv) {
 ivec2 dimensions=textureSize(sourceMap,0);
 vec2 pixel=uv*vec2(dimensions)-0.5;
 ivec2 base=ivec2(floor(pixel));vec2 weight=fract(pixel);
 ivec2 high=dimensions-ivec2(1);
 vec4 a=texelFetch(sourceMap,clamp(base,ivec2(0),high),0);
 vec4 b=texelFetch(sourceMap,clamp(base+ivec2(1,0),ivec2(0),high),0);
 vec4 c=texelFetch(sourceMap,clamp(base+ivec2(0,1),ivec2(0),high),0);
 vec4 d=texelFetch(sourceMap,clamp(base+ivec2(1,1),ivec2(0),high),0);
 return mix(mix(a,b,weight.x),mix(c,d,weight.x),weight.y);
}
`;
export function createFloatShadowSampling(THREE,renderer){
 const supported={colour:renderer.extensions.has('EXT_color_buffer_float'),blend:renderer.extensions.has('EXT_float_blend'),linear:renderer.extensions.has('OES_texture_float_linear')};
 return{
  mode:supported.linear?'original-float32-linear':'float32-nearest-explicit-bilinear',
  assertSupported({accumulation=true}={}){if(!supported.colour||(accumulation&&!supported.blend))throw Error('32-bit shadow accumulation requires EXT_color_buffer_float and EXT_float_blend. This candidate does not implement a lower-precision fallback.');},
  filter(type){return type===THREE.FloatType&&!supported.linear?THREE.NearestFilter:THREE.LinearFilter;},
  fragment(source){
   if(supported.linear)return source;
   let changed=false;
   const result=source.replace(/texture\((blocked|fullEnergy|ratioMap),uv\)/g,(_,map)=>{changed=true;return 'sampleFloat32Bilinear('+map+',uv)';});
   return changed?explicitBilinearGLSL+result:source;
  },
  enableExtensions(){if(supported.linear)renderer.extensions.get('OES_texture_float_linear');if(supported.blend)renderer.extensions.get('EXT_float_blend');},
  evidence:{storage:'RGBA32F unchanged',hardwareLinear:supported.linear,explicitInterpolation:!supported.linear,blend:supported.blend,colour:supported.colour}
 };
}
