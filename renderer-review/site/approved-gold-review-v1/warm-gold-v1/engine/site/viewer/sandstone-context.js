// Isolated photographic surroundings only. The approved product scene is never passed here.
// The source is one cropped image: missing source coverage remains visible and audited.
export function buildRegisteredSurroundings(THREE,data) {
  const [width,height]=data.calibrationPixels;
  const sourceCamera=new THREE.PerspectiveCamera(data.camera.fov,width/height,.1,1000);
  sourceCamera.matrixAutoUpdate=false;
  sourceCamera.matrix.fromArray(data.camera.matrixWorld);
  sourceCamera.matrixWorld.copy(sourceCamera.matrix);
  sourceCamera.matrixWorldInverse.copy(sourceCamera.matrix).invert();
  sourceCamera.position.fromArray(data.camera.position);
  sourceCamera.quaternion.setFromRotationMatrix(sourceCamera.matrix);
  sourceCamera.projectionMatrix.fromArray(data.camera.projection);
  sourceCamera.projectionMatrixInverse.copy(sourceCamera.projectionMatrix).invert();
  const sourceVP=sourceCamera.projectionMatrix.clone().multiply(sourceCamera.matrixWorldInverse);
  const inverseVP=sourceVP.clone().invert(),eye=sourceCamera.position;
  function ray(pixel){return new THREE.Vector3(pixel[0]/width*2-1,1-pixel[1]/height*2,.5).applyMatrix4(inverseVP).sub(eye).normalize();}
  function world(pixel,z=0){const direction=ray(pixel);return eye.clone().addScaledVector(direction,(z-eye.z)/direction.z);}
  function ground(pixel){const direction=ray(pixel);return eye.clone().addScaledVector(direction,(data.anchors.groundY-eye.y)/direction.y);}
  const descriptors=[];
  function polygon(name,outline,holes=[],z=0,mapper=null,authority='Observed image boundary; depth inferred.'){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    shape.holes=holes.map(points=>new THREE.Path(points.map(p=>new THREE.Vector2(...p))));
    const geometry=new THREE.ShapeGeometry(shape),attribute=geometry.attributes.position,positions=[];
    for(let i=0;i<attribute.count;i++){const pixel=[attribute.getX(i),attribute.getY(i)];positions.push(...(mapper?mapper(pixel):world(pixel,z)).toArray());}
    descriptors.push({name,positions:new Float32Array(positions),index:new Uint32Array(geometry.index.array),authority});
    geometry.dispose();
  }
  function quad(name,pixels,depths,authority='Inferred connecting surface between observed boundaries.'){
    descriptors.push({name,positions:new Float32Array(pixels.flatMap((p,i)=>world(p,depths[i]).toArray())),index:new Uint32Array([0,1,2,0,2,3]),authority});
  }
  function strips(name,outer,inner,front,back,edges=outer.map((_,i)=>i)){
    for(const i of edges){const j=(i+1)%outer.length;quad(name+' '+i,[outer[i],outer[j],inner[j],inner[i]],[front,front,back,back]);}
  }
  const f=data.features,doorDepth=data.depths.doorLeaf,frameDepth=doorDepth+.018;
  // The cropped photograph edge is not a real left jamb or lintel: no fabricated return there.
  polygon('Observed sandstone facade',f.facade,[f.windowFront]);
  strips('Observed right doorway reveal',f.doorFront,f.doorFrame,0,frameDepth,[1]);
  strips('Observed doorway threshold',f.doorFront,f.doorFrame,0,frameDepth,[2]);
  polygon('Observed black door frame',f.doorFrame,[f.doorLeaf],frameDepth);
  polygon('Observed black door leaf',f.doorLeaf,f.doorGlass,doorDepth);
  strips('Door leaf frame setback',f.doorFrame,f.doorLeaf,frameDepth,doorDepth,[0,1,2]);
  for(let i=0;i<f.doorGlass.length;i++){
    polygon('Observed recessed door glazing '+i,f.doorGlass[i],[],doorDepth-.012);
    strips('Door glazing inset '+i,f.doorGlass[i],f.doorGlass[i],doorDepth,doorDepth-.012);
  }
  strips('Observed window reveal',f.windowFront,f.windowFrame,0,data.depths.windowFrame,[0,2,3]);
  polygon('Observed window frame',f.windowFrame,f.windowGlass,data.depths.windowFrame);
  for(let i=0;i<f.windowGlass.length;i++){
    polygon('Observed inset window glazing '+i,f.windowGlass[i],[],data.depths.windowGlass);
    strips('Window glazing inset '+i,f.windowGlass[i],f.windowGlass[i],data.depths.windowFrame,data.depths.windowGlass);
  }
  polygon('Observed projecting window sill',f.sill,[],data.depths.sill);
  strips('Observed sill return',f.sill,f.sill,data.depths.sill,0,[0,2,3]);
  polygon('Observed paving and threshold ground',f.ground,[],0,ground,'Observed paving silhouette intersected with the preserved physical ground plane.');
  polygon('Observed shallow foreground planting',f.planting,[],.10,p=>{
    const amount=Math.max(0,Math.min(1,(p[1]-813)/(height-813)));
    return world(p,.10+.16*amount);
  },'Shallow photographed planting surface only; individual leaves and hidden backs are not recovered.');
  return{descriptors,world,sourceCamera,sourceVP};
}

export function measureSourceCoverage(THREE,scene,camera,sourceVP,width=51,height=65) {
  scene.updateMatrixWorld(true);
  const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2(),clip=new THREE.Vector4(),eye=new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
  let missing=0,geometryMissing=0,sourceMissing=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    ndc.set((x+.5)/width*2-1,1-(y+.5)/height*2);
    const direction=new THREE.Vector3(ndc.x,ndc.y,.5).applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld).sub(eye).normalize();
    raycaster.set(eye,direction);
    const hits=raycaster.intersectObjects(scene.children,false);
    let supported=false;
    for(const hit of hits){
      clip.set(hit.point.x,hit.point.y,hit.point.z,1).applyMatrix4(sourceVP);
      const u=clip.x/clip.w*.5+.5,v=clip.y/clip.w*.5+.5;
      if(clip.w>0&&u>=0&&u<=1&&v>=0&&v<=1){supported=true;break;}
    }
    if(!supported){missing++;if(hits.length)sourceMissing++;else geometryMissing++;}
  }
  return{method:'Read-only first-supported-surface ray intersections on a uniform viewport grid; not an exact raster-pixel count.',sampleWidth:width,sampleHeight:height,samples:width*height,uncoveredSamples:missing,uncoveredFraction:missing/(width*height),geometryMissingSamples:geometryMissing,sourceMissingSamples:sourceMissing,allSamplesSupported:missing===0};
}

export async function createEntranceContext({THREE,renderer,camera}) {
  const started=performance.now(),ROOT=new URL('../../new-entrance/preferred/',import.meta.url);
  const host=window.parent!==window&&window.parent.location.origin===location.origin?window.parent:window;
  const response=await fetch(new URL('registration.json',ROOT));
  if(!response.ok)throw Error('New entrance registration is unavailable.');
  const data=await response.json();
  const shared=host.__mmeSandstoneSourceV2Cache||(host.__mmeSandstoneSourceV2Cache={assets:new Map(),pending:new Map(),buildCount:0,uses:0});
  // Owner-approved texture for this pass. URL parameters cannot select another size.
  const requestedResolution=2048;
  const initialResolution=requestedResolution;
  let currentResolution=initialResolution,currentAsset=null,texture=null,cacheHit=false,textureSwitches=0,switchQueue=Promise.resolve();
  async function asset(resolution){
    if(resolution!==2048)throw Error('This owner-approved candidate uses the 2048 texture only.');
    if(renderer.capabilities.maxTextureSize<resolution)throw Error('This device does not support the requested entrance texture size.');
    const variant=data.runtime[String(resolution)],key=data.id+'|'+variant.sha256+'|'+resolution;
    if(shared.assets.has(key)){cacheHit=true;shared.uses++;return shared.assets.get(key);}
    if(shared.pending.has(key)){cacheHit=true;shared.uses++;return await shared.pending.get(key);}
    const promise=(async()=>{
      const fetched=await fetch(new URL(variant.file,ROOT));
      if(!fetched.ok)throw Error('The supplied entrance texture is unavailable.');
      const blob=await fetched.blob(),bytes=await blob.arrayBuffer();
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
      if(digest!==variant.sha256)throw Error('The supplied entrance texture checksum differs.');
      const bitmap=await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'});
      if(bitmap.width!==resolution||bitmap.height!==resolution)throw Error('The entrance derivative dimensions differ from its registration.');
      const result={bitmap,key,sha256:digest,bytes:blob.size,resolution};
      shared.assets.set(key,result);shared.buildCount++;shared.uses++;return result;
    })();
    shared.pending.set(key,promise);
    try{return await promise;}finally{shared.pending.delete(key);}
  }
  function makeTexture(value){
    const result=new THREE.Texture(value.bitmap);
    result.flipY=false;result.colorSpace=THREE.NoColorSpace;
    result.wrapS=result.wrapT=THREE.ClampToEdgeWrapping;
    result.minFilter=THREE.LinearMipmapLinearFilter;result.magFilter=THREE.LinearFilter;
    result.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());result.needsUpdate=true;
    return result;
  }
  currentAsset=await asset(initialResolution);texture=makeTexture(currentAsset);
  const built=buildRegisteredSurroundings(THREE,data),{descriptors,sourceVP,sourceCamera,world}=built;
  const material=new THREE.ShaderMaterial({name:'Supplied square entrance on inferred registered surroundings',uniforms:{photo:{value:texture},sourceVP:{value:sourceVP}},
    vertexShader:'varying vec4 sourceClip;uniform mat4 sourceVP;void main(){vec4 p=modelMatrix*vec4(position,1.0);sourceClip=sourceVP*p;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform sampler2D photo;varying vec4 sourceClip;void main(){vec2 uv=sourceClip.xy/sourceClip.w*.5+.5;if(sourceClip.w<=0.0||any(lessThan(uv,vec2(0.0)))||any(greaterThan(uv,vec2(1.0))))discard;gl_FragColor=vec4(texture2D(photo,uv).rgb,1.0);}',
    side:THREE.DoubleSide,toneMapped:false,depthTest:true,depthWrite:true});
  const scene=new THREE.Scene();let vertexCount=0,triangles=0;
  for(const part of descriptors){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(part.positions),3));
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(part.index),1));geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,material);mesh.name=part.name;scene.add(mesh);
    vertexCount+=part.positions.length/3;triangles+=part.index.length/3;
  }
  const target=new THREE.WebGLRenderTarget(1024,1280,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:true,stencilBuffer:false,samples:Math.min(4,renderer.capabilities.maxSamples)});
  let frames=0,lastMs=0;const loadedMs=performance.now()-started;
  function render(){
    const start=performance.now();
    renderer.setRenderTarget(target);renderer.setViewport(0,0,1024,1280);renderer.setScissorTest(false);
    renderer.autoClear=true;renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
    renderer.setClearColor(0x665f50,1);renderer.clear(true,true,true);renderer.render(scene,camera);
    lastMs=performance.now()-start;frames++;
  }
  function audit(){
    return{schema:'mme-supplied-square-entrance.v2',registrationId:data.id,source:{file:'engine/new-entrance/preferred/'+data.runtime[String(currentResolution)].file,native:[currentResolution,currentResolution],bytes:currentAsset.bytes,sha256:currentAsset.sha256,upscaledMaster:true,originalInformationGrid:[1254,1254]},loadedMs,cacheHit,cacheBuilds:shared.buildCount,cacheUses:shared.uses,frames,lastSubmissionMs:lastMs,meshes:descriptors.length,vertexCount,triangles,texture:{requestedResolution,currentResolution,width:currentResolution,height:currentResolution,estimatedRGBA8MipBytes:currentResolution*currentResolution*4*4/3,anisotropy:texture.anisotropy,switches:textureSwitches,maxTextureSize:renderer.capabilities.maxTextureSize},cameraCalibration:data.authority,sourceCamera:data.camera,mountSourcePixel:data.anchors.mountSourcePixel,doorCalibration:data.anchors,wallDatum:0,doorDepth:-data.depths.doorLeaf,windowDepth:-data.depths.windowGlass,sourceArchitecture:descriptors.map(({name,authority})=>({name,authority})),coverage:measureSourceCoverage(THREE,scene,camera,sourceVP),limitations:data.limitations,locks:{separateScene:true,signAccess:false,productMaterialsChanged:false,productEnvironmentChanged:false,productShadowsChanged:false,productGeometryChanged:false,controlsChanged:false,originalsPreserved:true}};
  }
  function setResolution(value){
    const resolution=Number(value);
    const change=async()=>{
      if(resolution!==2048)throw Error('This owner-approved candidate is locked to 2048.');
      if(resolution===currentResolution)return audit();
      const nextAsset=await asset(resolution),nextTexture=makeTexture(nextAsset),previousTexture=texture;
      texture=nextTexture;currentAsset=nextAsset;currentResolution=resolution;
      material.uniforms.photo.value=texture;textureSwitches++;previousTexture.dispose();
      // The caller requests a fresh frame through the existing live adapter.
      return audit();
    };
    const result=switchQueue.then(change);switchQueue=result.catch(()=>{});return result;
  }
  window.sandstoneTextureReview={setResolution,state:()=>({requestedResolution,currentResolution,sha256:currentAsset.sha256,textureSwitches}),audit};
  return{scene,target,render,audit,world,sourceCamera};
}
