// Isolated GPU-resident product compositor. Same native MSAA drawing buffer,
// same output dimensions and original downstream composite shader.
// Reproduces the measured Skia sharpened-mipmap downsample. Numerical parity
// must be checked on each browser; Canvas2D downsampling is not standardized.
export function createGPUProduct(THREE,renderer){
 const source=new THREE.FramebufferTexture(1536,1920);source.colorSpace=THREE.NoColorSpace;source.minFilter=source.magFilter=THREE.NearestFilter;source.generateMipmaps=false;
 const target=new THREE.WebGLRenderTarget(1024,1280,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:false,stencilBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
 const vertex=`precision highp float;in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}`;
 const fragment=`precision highp float;uniform sampler2D sourceMap;out vec4 result;
 vec4 pix(ivec2 q){return floor(texelFetch(sourceMap,clamp(q,ivec2(0),ivec2(1535,1919)),0)*255.+.5)*(1./255.);}
 vec4 mip(ivec2 q){q=clamp(q,ivec2(0),ivec2(767,959))*2;vec4 sum=floor(pix(q)*255.+.5)+floor(pix(q+ivec2(1,0))*255.+.5)+floor(pix(q+ivec2(0,1))*255.+.5)+floor(pix(q+ivec2(1,1))*255.+.5);return floor(sum*.25)*(1./255.);}
 void main(){vec2 p=gl_FragCoord.xy*1.5-.5;ivec2 base=ivec2(floor(p));vec2 f=fract(p),s=(p+.5)*.5-.5;ivec2 b=ivec2(floor(s));vec2 f1=fract(s);vec4 lo=vec4(0.),hi=vec4(0.);
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){int y=1-j;lo+=pix(base+ivec2(i,y))*(i==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y);hi+=mip(b+ivec2(i,y))*(i==0?1.-f1.x:f1.x)*(y==0?1.-f1.y:f1.y);}
 vec4 c=lo+(hi-lo)*.08496248722076416;c=roundEven(clamp(c,0.,1.)*255.)/255.;c.rgb=c.a>0.?clamp(c.rgb/c.a,0.,1.):vec3(0.);result=c;}`;
 const material=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:{sourceMap:{value:source}},depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false});
 const scene=new THREE.Scene(),camera=new THREE.Camera(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);scene.add(quad);
 return{texture:target.texture,render(){renderer.copyFramebufferToTexture(source);renderer.setRenderTarget(target);renderer.setViewport(0,0,1024,1280);renderer.setScissorTest(false);renderer.autoClear=true;renderer.render(scene,camera);},dispose(){source.dispose();target.dispose();material.dispose();quad.geometry.dispose();},memory:{nativeRGBA8Bytes:1536*1920*4,downsampleRGBA8Bytes:1024*1280*4,driverAllocationBytes:null}};
}
