import {wall as preparedWall} from './assets.mjs';
// Separate photographic context only. Never receives or modifies product scene.
export async function createEntranceContext({THREE,renderer,camera}){
 const {data,hash,bitmap}=await preparedWall;
 if(globalThis.MMEPerf?.cancelled)throw Error('Wall context preparation cancelled');
 let texture=null,g=null,material=null,scene=null,target=null,disposed=false;
 function dispose(){
  if(disposed)return;disposed=true;
  const owned=[['target',target],['texture',texture],['geometry',g],['material',material]],retiredScene=scene,errors=[];
  target=texture=g=material=scene=null;
  for(const [owner,value]of owned){try{value?.dispose();}catch(error){errors.push({owner,message:String(error.message||error)});}}
  try{retiredScene?.clear();}catch(error){errors.push({owner:'scene',message:String(error.message||error)});}
  globalThis.MMEPerf?.mark?.('lifecycle.destroyedEntranceRelease',{owners:owned.filter(([,value])=>value).map(([owner])=>owner),errors});
  if(errors.length)throw Error('Entrance resource release incomplete');
 }
 try{
 texture=new THREE.Texture(bitmap);texture.flipY=false;texture.colorSpace=THREE.NoColorSpace;texture.generateMipmaps=true;
 texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());texture.needsUpdate=true;
 const hom=(h,x,y)=>{const w=h[6]*x+h[7]*y+h[8];return[(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w];};
 const world=(pixel)=>new THREE.Vector3(...hom(data.pixelToWall,...pixel),0);
 const vertices=[[0,0],[data.width,0],[data.width,data.height],[0,data.height]].flatMap(p=>world(p).toArray());
 g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex([0,1,2,0,2,3]);
 material=new THREE.ShaderMaterial({uniforms:{photo:{value:texture},wallToPixel:{value:new THREE.Matrix3().set(...data.wallToPixel)},sourceSize:{value:new THREE.Vector2(data.width,data.height)}},
  vertexShader:'varying vec2 wallXY;void main(){wallXY=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform sampler2D photo;uniform mat3 wallToPixel;uniform vec2 sourceSize;varying vec2 wallXY;void main(){vec3 h=wallToPixel*vec3(wallXY,1.0);vec2 uv=h.xy/h.z/sourceSize;if(any(lessThan(uv,vec2(0.0)))||any(greaterThan(uv,vec2(1.0))))discard;gl_FragColor=vec4(texture2D(photo,vec2(uv.x,1.0-uv.y)).rgb,1.0);}',
  side:THREE.DoubleSide,toneMapped:false});
 scene=new THREE.Scene();scene.add(new THREE.Mesh(g,material));
 target=new THREE.WebGLRenderTarget(1024,1280,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:true,stencilBuffer:false,samples:Math.min(4,renderer.capabilities.maxSamples)});
 let frames=0;
 function render(){if(disposed)throw Error('Entrance resources destroyed');renderer.setRenderTarget(target);renderer.setViewport(0,0,1024,1280);renderer.setScissorTest(false);renderer.autoClear=true;renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.setClearColor(0x665f50,1);renderer.clear(true,true,true);renderer.render(scene,camera);frames++;}
 function audit(){return{registrationId:data.id,pixelToWall:data.pixelToWall,source:data.source,sha256:hash,native:[bitmap.width,bitmap.height],frames,sourceUnedited:true,productAccess:false,authority:data.authority,limitations:data.limits,mountSourcePixel:data.mountSourcePixel};}
 return{scene,target,render,audit,world,sourceCamera:null,dispose};
 }catch(error){try{dispose();}catch{}throw error;}
}
