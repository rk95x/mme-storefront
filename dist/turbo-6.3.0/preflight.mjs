// Tiny capability allocation only; this context is released before the 3D scene.
export function preflight(makeCanvas=()=>document.createElement('canvas')) {
 const canvas=makeCanvas(); canvas.width=canvas.height=2;
 let gl; const result={webgl2:false,colour:false,blend:false,linear:false,framebufferComplete:false,gzipDecode:false,path:'photograph',status:'FAILED'};
 try {
  if(typeof globalThis.DecompressionStream!=='function')throw Error('This browser cannot decode the full-quality compressed environment (DecompressionStream unavailable). Please use the photograph.');
  new DecompressionStream('gzip');result.gzipDecode=true;
  gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL 2 could not be created.');
  result.webgl2=true;
  result.colour=!!gl.getExtension('EXT_color_buffer_float');
  result.blend=!!gl.getExtension('EXT_float_blend');
  result.linear=!!gl.getExtension('OES_texture_float_linear');
  result.maxTextureSize=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  result.maxRenderbufferSize=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  if(!result.colour)throw Error('Full-quality rendering requires float colour targets.');result.precomputedShadowRequired=!result.blend;
  if(result.maxTextureSize<4096||result.maxRenderbufferSize<2048)throw Error('GPU texture or render-target limits are below the full-quality viewer requirements.');
  const texture=gl.createTexture(),fb=gl.createFramebuffer();
  try {
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,2,2,0,gl.RGBA,gl.FLOAT,null);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
   result.framebufferComplete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   if(!result.framebufferComplete||gl.getError()!==gl.NO_ERROR)throw Error('Float framebuffer allocation failed.');
  } finally {gl.deleteFramebuffer(fb);gl.deleteTexture(texture);}
  result.path=result.linear?'native float-linear':'Float32 nearest with explicit bilinear interpolation';
  result.status='PASS';
 } catch(e) {result.message=e.message;} finally {gl?.getExtension('WEBGL_lose_context')?.loseContext();canvas.remove?.();result.contextReleased=true;}
 return result;
}
