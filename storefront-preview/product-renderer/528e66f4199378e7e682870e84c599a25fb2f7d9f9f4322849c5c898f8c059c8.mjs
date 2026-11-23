// Presentation-only studio receiver. Shared canonical meshes are read, never edited.
// One geometry mask and two separable blur passes per viewer; one lookup per live frame.
export function createStudioShadow(THREE,renderer,sourceScene,{measure=(_label,fn)=>fn()}={}){
 const meshes=sourceScene.children.filter(x=>x.isMesh&&x.visible&&x.userData.cataloguePart);
 const light=new THREE.Vector3(-.4,.55,.85),bounds=new THREE.Box3(),world=new THREE.Box3();
 let rearClearance=Infinity;
 for(const mesh of meshes){mesh.updateMatrixWorld(true);if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();const b=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);world.union(b);if(mesh.userData.materialRole==='BACK')rearClearance=Math.min(rearClearance,b.min.z);
  for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){if(z>=light.z)throw Error('Studio receiver outside mounting range');bounds.expandByPoint(new THREE.Vector3((x-light.x*z/light.z)/(1-z/light.z),(y-light.y*z/light.z)/(1-z/light.z),0));}}
 if(!Number.isFinite(rearClearance))throw Error('Studio receiver requires canonical backing');
 const softness=.0005+Math.max(0,rearClearance)*.25;
 bounds.expandByScalar(.025);const span=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const mask=new THREE.WebGLRenderTarget(512,512,{depthBuffer:false,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 const temp=mask.clone();const projection=new THREE.ShaderMaterial({uniforms:{source:{value:light}},vertexShader:'uniform vec3 source;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec2 q=(p.xy-source.xy*p.z/source.z)/(1.-p.z/source.z);gl_Position=projectionMatrix*viewMatrix*vec4(q,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:THREE.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending});
 const scene=new THREE.Scene();for(const mesh of meshes){const copy=new THREE.Mesh(mesh.geometry,projection);copy.matrixAutoUpdate=false;copy.matrix.copy(mesh.matrixWorld);copy.frustumCulled=false;scene.add(copy);}
 const camera=new THREE.OrthographicCamera(bounds.min.x,bounds.max.x,bounds.max.y,bounds.min.y,.01,2);camera.position.z=1;camera.updateMatrixWorld();
 const blur=new THREE.ShaderMaterial({uniforms:{inputMap:{value:mask.texture},stepUV:{value:new THREE.Vector2()}},vertexShader:'varying vec2 sampleUV;void main(){sampleUV=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D inputMap;uniform vec2 stepUV;varying vec2 sampleUV;void main(){float v=texture2D(inputMap,sampleUV).r*.227027;v+=(texture2D(inputMap,sampleUV+stepUV*1.384615).r+texture2D(inputMap,sampleUV-stepUV*1.384615).r)*.316216;v+=(texture2D(inputMap,sampleUV+stepUV*3.230769).r+texture2D(inputMap,sampleUV-stepUV*3.230769).r)*.070270;gl_FragColor=vec4(v,v,v,1.);}',depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending});
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),blur),screen=new THREE.Scene();screen.add(quad);
 let disposed=false;
 return {texture:mask.texture,span:new THREE.Vector2(span.x,span.y),center:new THREE.Vector2(center.x,center.y),evidence:{method:'Canonical mesh projection onto neutral z=0 studio receiver; separable soft shadow',mountingClearanceMm:rearClearance*1000,softnessMm:softness*1000,parts:meshes.length,geometryChanged:false,sourcePosition:light.toArray(),receiverZ:0,maskSize:512},
 render(){renderer.autoClear=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.setClearColor(0,1);renderer.setScissorTest(false);renderer.setRenderTarget(mask);measure('studioShadow.mask',()=>renderer.render(scene,camera));blur.uniforms.stepUV.value.set(softness/span.x,0);renderer.setRenderTarget(temp);measure('studioShadow.blurHorizontal',()=>renderer.render(screen,new THREE.Camera()));blur.uniforms.inputMap.value=temp.texture;blur.uniforms.stepUV.value.set(0,softness/span.y);renderer.setRenderTarget(mask);measure('studioShadow.blurVertical',()=>renderer.render(screen,new THREE.Camera()));},
 dispose(){if(disposed)return;disposed=true;mask.dispose();temp.dispose();projection.dispose();blur.dispose();quad.geometry.dispose();scene.clear();screen.clear();}
 };
}
