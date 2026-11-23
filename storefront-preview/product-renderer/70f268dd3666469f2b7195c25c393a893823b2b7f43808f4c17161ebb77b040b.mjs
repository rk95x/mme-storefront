import {createAdaptivePolicy} from './adaptive-policy.mjs';
import {turboScope} from '/product-renderer/weekend/turbo-scope.mjs';
export function installAdaptiveRuntime({renderer,B,configuration,geometryHash}) {
  const gl=renderer.getContext(),params=new URLSearchParams(location.search);
  const capabilities={webgl2:typeof gl.texStorage2D==='function',colourFloat:!!gl.getExtension('EXT_color_buffer_float'),maxTextureSize:gl.getParameter(gl.MAX_TEXTURE_SIZE)};
  const requested=params.get('mode');
  const policy=createAdaptivePolicy({gpuEligible:turboScope(configuration(),geometryHash())||params.get('gpuQualification')==='1',capabilities,forced:requested,onChange:mode=>{B.buffers=['reuse','gpu-reuse'].includes(mode);B.arm=mode;}});
  B.buffers=['reuse','gpu-reuse'].includes(policy.mode);B.arm=policy.mode;
  globalThis.mmeAdaptive=policy;
  // Retained adapter expects the pipeline interface. No probe wraps WebGL methods.
  return {get mode(){return policy.mode;},diagnostic:false,bindLive(){},completed:policy.completed,fail:policy.fail,snapshot:policy.snapshot};
}
