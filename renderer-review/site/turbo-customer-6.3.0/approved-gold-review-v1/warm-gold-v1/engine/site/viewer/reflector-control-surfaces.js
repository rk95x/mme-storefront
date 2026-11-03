// Two real, curved studio cards, visible exclusively to the planar reflection camera.
// No lights, image textures, render targets or sign-material edits.
export function createReflectionControlSurfaces({THREE,scene,origin}){
 const group=new THREE.Group();group.name='B-only reflection studio surfaces';group.visible=false;scene.add(group);
 let drawCalls=0;const definitions=[
  {name:'Soft neutral white curved band',azimuth:[-85,45],elevation:[-14,14],radius:1.4,radiance:1.6},
  {name:'Lower dark neutral curved band',azimuth:[-85,45],elevation:[-32,-10],radius:1.5,radiance:.07}
 ];
 let triangles=0,geometryBytes=0;
 for(const def of definitions){
  const positions=[],uvs=[],indices=[],nx=32,ny=4,rad=Math.PI/180;
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const u=x/nx,v=y/ny,a=(def.azimuth[0]+u*(def.azimuth[1]-def.azimuth[0]))*rad,e=(def.elevation[0]+v*(def.elevation[1]-def.elevation[0]))*rad;
   positions.push(origin.x+def.radius*Math.sin(a)*Math.cos(e),origin.y+def.radius*Math.sin(e),origin.z+def.radius*Math.cos(a)*Math.cos(e));uvs.push(u,v);
  }
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*(nx+1)+x;indices.push(i,i+1,i+nx+1,i+1,i+nx+2,i+nx+1);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);
  triangles+=indices.length/3;geometryBytes+=geometry.attributes.position.array.byteLength+geometry.attributes.uv.array.byteLength+geometry.index.array.byteLength;
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,toneMapped:false,uniforms:{radiance:{value:def.radiance}},vertexShader:'varying vec2 cardUv;void main(){cardUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float radiance;varying vec2 cardUv;void main(){float edgeX=smoothstep(0.0,0.18,min(cardUv.x,1.0-cardUv.x));float edgeY=smoothstep(0.0,0.35,min(cardUv.y,1.0-cardUv.y));gl_FragColor=vec4(vec3(radiance),edgeX*edgeY);}'});
  const mesh=new THREE.Mesh(geometry,material);mesh.name=def.name;mesh.castShadow=false;mesh.receiveShadow=false;mesh.onAfterRender=()=>{drawCalls++;};group.add(mesh);
 }
 return{group,stats:()=>({surfaces:2,triangles,geometryBytes,completedSurfaceDrawCalls:drawCalls,additionalRenderTargets:0,additionalRenderPasses:0,definitions})};
}
