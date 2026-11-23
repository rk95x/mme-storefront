import {createFrameGPUProfile} from './frame-gpu-profile.mjs';
import {supportsSelectedPresentation} from './selected-family-scope.mjs';
import {checkpointFirstFrameWork} from './first-frame-progress.mjs';
import {createTerminalQuiescence} from './terminal-quiescence.mjs';
import {selectedFamilyOpening} from './family-presentation.mjs';
import {createGPUProduct} from './gpu-product.mjs';
import {installAdaptiveRuntime} from './runtime.mjs';
import {createStudioShadow} from './studio-shadow.mjs';
const B=globalThis.MMEPerf;

// Live presentation adapter for the existing approved photographic scene.
// No new renderer, geometry, light or product material is created here.
export function installLiveAdapter(context) {
  const {THREE,renderer,scene,camera,wall,plate,opening:sourceOpening,stopLegacy,
    prepareReflection,renderApproved,catcherResources,geometryEvidence,
    approvedAudit,configuration,geometryHash,isReady}=context;
  // One fixed family framing. Switching210/298 changes physical geometry only.
  // Original approved camera orientation/projection/pivot; radius set once for largest admitted size.
  // One composition camera, derived from the original approved direction/lens.
  // Sign meshes, lights and the existing world-space shadow cache remain fixed.
  if(!window.mmeCompositionCamera)throw Error('Declared composition camera missing');
  const familyPresentation=selectedFamilyOpening({THREE,scene,opening:window.mmeCompositionCamera,configuration:configuration()});
  const opening=familyPresentation.camera,familyDistanceRatio=298/210;
  const wallCoverage={constrain:pose=>pose,audit:()=>({wallFree:true,limitsUnchanged:true})};
  function applyOpening(){camera.matrixAutoUpdate=false;camera.matrix.fromArray(opening.matrixWorld);camera.matrixWorld.copy(camera.matrix);camera.matrixWorldInverse.copy(camera.matrix).invert();camera.position.fromArray(opening.position);camera.quaternion.setFromRotationMatrix(camera.matrix);camera.fov=opening.fov;camera.aspect=opening.aspect;camera.near=opening.near;camera.far=opening.far;camera.zoom=1;camera.projectionMatrix.fromArray(opening.projection);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.matrixWorldNeedsUpdate=false;}
  const pipeline=installAdaptiveRuntime({renderer,B,configuration,geometryHash});
  const frameGPU=createFrameGPUProfile(renderer,{enabled:new URLSearchParams(location.search).get('frameGpuProfile')==='1'});
  window.mmeLiveGPUProfile=()=>frameGPU.report();
  const SIZE={width:1024,height:1280,nativeWidth:1536,nativeHeight:1920};
  const HOME=Object.freeze({yaw:0,pitch:0,zoom:1});
  const LIMITS=Object.freeze(window.mmeWallReview.limits);
  const outputCanvas=document.createElement('canvas');
  outputCanvas.id='mme-live-canvas';outputCanvas.width=SIZE.width;outputCanvas.height=SIZE.height;
  outputCanvas.setAttribute('aria-label','Live personalised sign. Drag to rotate and tilt; pinch to zoom.');
  const output=outputCanvas.getContext('2d',{colorSpace:'srgb'});
  const productCanvas=document.createElement('canvas');productCanvas.width=SIZE.width;productCanvas.height=SIZE.height;
  const product=productCanvas.getContext('2d',{colorSpace:'srgb'});
  product.imageSmoothingEnabled=true;product.imageSmoothingQuality='high';
  const events=[],frames=[];
  let materialChanging=false;
  let active=false,busy=false,openingCapture=false,current={...HOME},target={...HOME};
  let initialized=false,lastMode=null,frameCount=0,lastFrameMs=null,error=null;
  let queue=Promise.resolve(),raf=0,lastTick=0,epoch=0,immutable=null,terminalQuiescing=false;
  let gpuProduct=null,studioShadow=null;
  addEventListener('pagehide',event=>{if(!event.persisted)releaseDestroyedGPUResources();});
  let ratioTarget=null,productTexture=null,photoTexture=null,compositeScene=null,compositeMaterial=null;
  let compositeQuad=null,displayCamera=null,lastCaptureReceipt=null,originalSize=null;
  let gpuResourcesDestroyed=false;
  function requireActiveGPUResources(){if(gpuResourcesDestroyed)throw Error('Live GPU resources destroyed');}
  function releaseDestroyedGPUResources(){
    if(gpuResourcesDestroyed)return;gpuResourcesDestroyed=true;
    const owned=[['frameGPUProfile',frameGPU],['studioShadow',studioShadow],['gpuProduct',gpuProduct],['ratioTarget',ratioTarget],['productTexture',productTexture],['photoTexture',photoTexture],['compositeGeometry',compositeQuad?.geometry],['compositeMaterial',compositeMaterial],['entranceContext',entranceContext]],errors=[];
    studioShadow=gpuProduct=ratioTarget=productTexture=photoTexture=compositeMaterial=null;entranceContext=entrancePromise=null;
    const retiredScene=compositeScene;compositeScene=compositeQuad=displayCamera=null;
    try{pause();}catch(error){errors.push({owner:'pause',message:String(error.message||error)});}
    for(const [owner,value]of owned){try{value?.dispose();}catch(error){errors.push({owner,message:String(error.message||error)});}}
    try{retiredScene?.clear();}catch(error){errors.push({owner:'scene',message:String(error.message||error)});}
    B.mark('lifecycle.destroyedLiveGPURelease',{owners:owned.filter(([,value])=>value).map(([owner])=>owner),errors});
    if(errors.length)throw Error('Destroyed live GPU resource release incomplete');
  }
  // Isolated surroundings only: never inserted into the approved product scene.
  // The source photograph is shared and decoded once in the isolated parent.
  let entranceContext=null,entrancePromise=null;let shaderProgramsBefore=null;
  async function ensureEntranceContext(){
    requireActiveGPUResources();
    if(!entranceContext)return entrancePromise??=(async()=>{
      const {createEntranceContext}=await import('/product-renderer/turbo-customer-6.3.0/startup-6.3.0/sandstone-context.js');requireActiveGPUResources();
      const created=await createEntranceContext({THREE,renderer,camera,opening,openingVP});
      if(gpuResourcesDestroyed||B.cancelled){created.dispose();throw Error('Entrance handover cancelled');}
      entranceContext=created;return entranceContext;
    })();
    return entranceContext;
  }
  const origin=new THREE.Vector3(...familyPresentation.evidence.center),baseMatrix=new THREE.Matrix4().fromArray(opening.matrixWorld);
  const baseRight=new THREE.Vector3().setFromMatrixColumn(baseMatrix,0).normalize();
  const basePosition=new THREE.Vector3().fromArray(opening.position);
  const openingVP=new THREE.Matrix4().fromArray(opening.projection).multiply(baseMatrix.clone().invert());
  // Wall-free presentation does not create or load the sandstone context.
  const clone=v=>JSON.parse(JSON.stringify(v));
  const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof bytes==='string'?new TextEncoder().encode(bytes):bytes)),x=>x.toString(16).padStart(2,'0')).join('');
  const blobOf=canvas=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Live image encoding failed.')),'image/png'));
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function normalize(value,base=target){const out={};for(const key of ['yaw','pitch','zoom']){const n=value?.[key]??base[key];if(!Number.isFinite(n))throw Error(`Invalid live ${key}.`);out[key]=clamp(n,...LIMITS[key]);}return wallCoverage.constrain(out,current); }
  const home=pose=>pose.yaw===0&&pose.pitch===0&&pose.zoom===1;
  const near=(a,b)=>Math.abs(a.yaw-b.yaw)<.008&&Math.abs(a.pitch-b.pitch)<.008&&Math.abs(a.zoom-b.zoom)<.0001;
  function state(){return{productPipeline:pipeline.mode,bufferReuse:B.buffers,active,busy,ready:initialized,pose:{...current},current:{...current},target:{...target},limits:clone(LIMITS),frameCount,lastFrameMs,lastMode,geometryHash:geometryHash(),configuration:clone(configuration()),width:SIZE.width,height:SIZE.height,nativeWidth:SIZE.nativeWidth,nativeHeight:SIZE.nativeHeight,error};}
  function notify(){window.dispatchEvent(new CustomEvent('mme-live-state',{detail:state()}));}
  function record(operation,data={}){events.push({operation,at:performance.now(),...data});if(events.length>80)events.shift();}
  function enqueue(action){if(terminalQuiescing)return Promise.reject(Error('Renderer is closing'));const next=queue.then(()=>{if(terminalQuiescing)throw Error('Renderer is closing');return action();});queue=next.catch(()=>{});return next;}
  function assertReady(){if(terminalQuiescing)throw Error('Renderer is closing');requireActiveGPUResources();if(!isReady())throw Error('The approved personalised scene is not ready.');if(!supportsSelectedPresentation(configuration()))throw Error('Live review requires an exact offered product, size, mounting and distinct material pair.');}
  function productDimensions(){const bounds=new THREE.Box3();for(const o of scene.children){if(o.isMesh&&o.userData.catalogueSheet){o.geometry.computeBoundingBox();bounds.union(o.geometry.boundingBox);}}const size=bounds.getSize(new THREE.Vector3());return{width:size.x||.21,height:size.y||.15};}
  function cameraPose(pose){
    if(home(pose)){applyOpening();return;}
    const rotation=new THREE.Matrix4().makeRotationY(pose.yaw*Math.PI/180)
      .multiply(new THREE.Matrix4().makeRotationAxis(baseRight,pose.pitch*Math.PI/180));
    const position=basePosition.clone().sub(origin).applyMatrix4(rotation).multiplyScalar(pose.zoom).add(origin);
    const matrix=rotation.clone().multiply(baseMatrix);matrix.setPosition(position);
    camera.matrixAutoUpdate=false;camera.matrix.copy(matrix);camera.matrixWorld.copy(matrix);
    camera.matrixWorldInverse.copy(matrix).invert();camera.position.copy(position);camera.quaternion.setFromRotationMatrix(matrix);
    camera.fov=opening.fov;camera.aspect=opening.aspect;camera.near=opening.near;camera.far=opening.far;camera.zoom=1;
    camera.projectionMatrix.fromArray(opening.projection);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.matrixWorldNeedsUpdate=false;
    if(camera.position.z<=.013)throw Error('Live camera must remain in front of the mounted sign.');
  }
  function rendererState(){return{target:renderer.getRenderTarget(),cube:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,space:renderer.outputColorSpace,color:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha(),viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest(),auto:renderer.autoClear,autoColor:renderer.autoClearColor,autoDepth:renderer.autoClearDepth,autoStencil:renderer.autoClearStencil,shadowAuto:renderer.shadowMap.autoUpdate,shadowNeeds:renderer.shadowMap.needsUpdate,background:scene.background,override:scene.overrideMaterial,xr:renderer.xr.enabled};}
  function restoreRenderer(s){renderer.setRenderTarget(s.target,s.cube,s.mip);renderer.toneMapping=s.tone;renderer.toneMappingExposure=s.exposure;renderer.outputColorSpace=s.space;renderer.setClearColor(s.color,s.alpha);renderer.setViewport(s.viewport);renderer.setScissor(s.scissor);renderer.setScissorTest(s.scissorTest);renderer.autoClear=s.auto;renderer.autoClearColor=s.autoColor;renderer.autoClearDepth=s.autoDepth;renderer.autoClearStencil=s.autoStencil;renderer.shadowMap.autoUpdate=s.shadowAuto;renderer.shadowMap.needsUpdate=s.shadowNeeds;scene.background=s.background;scene.overrideMaterial=s.override;renderer.xr.enabled=s.xr;}
  function initGPU(){
    requireActiveGPUResources();
    if(compositeScene)return;
    // Neutral, texture-free receiver; geometry-derived shadow prepared once.
    const savedStudio=rendererState();
    try{studioShadow=createStudioShadow(THREE,renderer,scene,{measure:(label,fn)=>frameGPU.measure(label,()=>B.sync(label,fn))});studioShadow.render();}finally{restoreRenderer(savedStudio);}
    productTexture=new THREE.CanvasTexture(productCanvas);productTexture.colorSpace=THREE.NoColorSpace;productTexture.minFilter=THREE.NearestFilter;productTexture.magFilter=THREE.NearestFilter;productTexture.generateMipmaps=false;
    // The live wall target is assigned before the composite draw; the legacy plate is never sampled.
    if(!B.deferLegacyPlate){photoTexture=new THREE.Texture(plate);photoTexture.colorSpace=THREE.NoColorSpace;photoTexture.minFilter=THREE.LinearFilter;photoTexture.magFilter=THREE.LinearFilter;photoTexture.generateMipmaps=false;photoTexture.wrapS=THREE.ClampToEdgeWrapping;photoTexture.wrapT=THREE.ClampToEdgeWrapping;photoTexture.needsUpdate=true;}
    const vertex=`precision highp float;in vec3 position;out vec2 screenUV;void main(){screenUV=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
    const fragment=`precision highp float;
      uniform sampler2D productMap;uniform sampler2D plateMap;uniform sampler2D ratioMap;
      uniform mat4 inverseViewProjection;uniform mat4 openingViewProjection;uniform vec3 cameraPositionWorld;
      uniform vec2 shadowSpan;uniform vec2 shadowCenter;uniform bool openingPose;in vec2 screenUV;out vec4 finalColor;
      vec3 linearRGB(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.040450001),c));}
      vec3 srgbRGB(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308001),c));}
      void main(){
        vec4 p=texture(productMap,screenUV);
        // This texture is the current camera's background-only 3D render.
        // No out-of-image photographic border is stretched into the view.
        vec3 background=vec3(236.,235.,233.)/255.;
        background+=.012*max(0.,1.-length((screenUV-vec2(.38,.66))*2.));
        vec4 farPoint=inverseViewProjection*vec4(screenUV*2.-1.,1.,1.);
        vec3 ray=farPoint.xyz/farPoint.w-cameraPositionWorld;
        vec3 hit=cameraPositionWorld-ray*(cameraPositionWorld.z/ray.z);
        vec2 shadowUV=(hit.xy-shadowCenter)/shadowSpan+.5;
        float coverage=0.;
        if(all(greaterThanEqual(shadowUV,vec2(0.)))&&all(lessThanEqual(shadowUV,vec2(1.))))coverage=texture(ratioMap,shadowUV).r;
        vec3 visibility=vec3(1.-.27*coverage);
        vec3 result=srgbRGB(linearRGB(p.rgb)*p.a+linearRGB(background)*visibility*(1.-p.a));
        finalColor=vec4(floor(clamp(result,0.,1.)*255.+.5)/255.,1.);
      }`;
    compositeMaterial=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:{productMap:{value:productTexture},plateMap:{value:photoTexture},ratioMap:{value:studioShadow.texture},shadowSpan:{value:studioShadow.span},shadowCenter:{value:studioShadow.center},inverseViewProjection:{value:new THREE.Matrix4()},openingViewProjection:{value:openingVP.clone()},cameraPositionWorld:{value:new THREE.Vector3()},openingPose:{value:true}},depthTest:false,depthWrite:false,transparent:false,blending:THREE.NoBlending,toneMapped:false});
    compositeScene=new THREE.Scene();compositeQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),compositeMaterial);compositeQuad.frustumCulled=false;compositeScene.add(compositeQuad);displayCamera=new THREE.Camera();
    record('gpu-composite-ready',{wallFree:true,studioShadow:studioShadow.evidence});
  }
  async function shaderPrograms(){const a=await approvedAudit();return Object.fromEntries(['actualLeft','actualRight'].map(k=>[k,{vertex:a[k]?.vertex??null,fragment:a[k]?.fragment??null}]));}
  async function immutableState(){
    // approvedAudit already includes a fresh geometryEvidence proof in frozen.
    // Reuse that same-call snapshot; do not hash every position/normal/index twice.
    const a=await B.span('frame.approvedStateAudit',()=>approvedAudit());
    if(!Array.isArray(a.frozen?.geometry))throw Error('Approved geometry audit missing');
    const clean=m=>Object.fromEntries(['uuid','key','color','roughness','metalness','anisotropy','ior','clearcoat','envMap','envMapIntensity','envMapRotation','side','depthWrite','transparent','opacity'].filter(k=>m?.[k]!==undefined).map(k=>[k,m[k]]));
    return{configuration:clone(configuration()),geometryHash:geometryHash(),geometry:a.frozen.geometry,sourceLights:a.frozen.sourceLights,materials:a.frozen.materials,output:a.frozen.output,environment:a.frozen.environment,left:clean(a.actualLeft),right:clean(a.actualRight),assignments:a.assignments,localStrength:a.localReflection.strength,wallCacheKey:a.wallCache.cacheKey,shaderHashes:{leftVertex:await digest(a.actualLeft?.vertex||''),leftFragment:await digest(a.actualLeft?.fragment||''),rightVertex:await digest(a.actualRight?.vertex||''),rightFragment:await digest(a.actualRight?.fragment||'')},hardwareChecks:{sharedPhysicalChunkUntouched:a.sharedPhysicalChunkUntouched,sourceHardwareHooksUnchanged:a.sourceHardwareHooksUnchanged,rightHookIdentical:a.rightHookIdentical,rightKeyIdentical:a.rightKeyIdentical}};
  }
  async function renderGPU(pose,{onFirstFrameProgress=null,frameEpoch=epoch}={}){
    assertReady();B.sync('frame.initComposite',()=>initGPU());requireActiveGPUResources();cameraPose(pose);
    const saved=rendererState(),visible=wall.visible;
    // Only the nine zero-intensity lights from the retired wall-shadow route.
    // The physical area lights, prepared 480-sample shadow, material source and
    // reflection render stay unchanged. Restore visibility after this pass.
    const retiredLights=scene.children.filter(l=>l.isLight&&l.castShadow&&l.intensity===0&&l.name==='B1 key rectangle visibility sample').map(l=>({light:l,visible:l.visible}));if(retiredLights.length!==9)throw Error('Retired light qualification mismatch');if(!B.keepRetiredLights)for(const x of retiredLights)x.light.visible=false;
    const restoreIdle=()=>{wall.visible=visible;restoreRenderer(saved);for(const x of retiredLights)x.light.visible=x.visible;};
    const firstFrameBoundary=step=>B.span('frame.progress.'+step,()=>checkpointFirstFrameWork({step,
      assertCurrent:()=>{requireActiveGPUResources();if(terminalQuiescing||!active||B.cancelled||frameEpoch!==epoch)throw Error('First-frame work cancelled');},
      capture:()=>({renderer:rendererState(),wallVisible:wall.visible,lights:retiredLights.map(x=>x.light.visible)}),
      restoreIdle,report:onFirstFrameProgress,
      restoreWork:work=>{restoreRenderer(work.renderer);wall.visible=work.wallVisible;retiredLights.forEach((x,i)=>{x.light.visible=work.lights[i];});}
    }));
    try{
      requireActiveGPUResources();
      await B.span('frame.prepareReflection',()=>prepareReflection({width:SIZE.nativeWidth,height:SIZE.nativeHeight}));requireActiveGPUResources();
      renderer.setRenderTarget(null);if(!B.buffers||renderer.getPixelRatio()!==1)renderer.setPixelRatio(1);if(!B.buffers||renderer.domElement.width!==SIZE.nativeWidth||renderer.domElement.height!==SIZE.nativeHeight)renderer.setSize(SIZE.nativeWidth,SIZE.nativeHeight,false);renderer.setViewport(0,0,SIZE.nativeWidth,SIZE.nativeHeight);renderer.setScissorTest(false);
      renderer.autoClear=true;renderer.autoClearColor=true;renderer.autoClearDepth=true;renderer.autoClearStencil=true;
      scene.background=null;scene.overrideMaterial=null;renderer.setClearColor(0,0);wall.visible=false;
      if(scene.children.some(l=>l.isLight&&l.castShadow&&l.intensity!==0))throw Error('Nonzero shadow light prevents optimisation');renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;const originals=[];if(B.captureDrawPrograms){B.drawPrograms=[];for(const mesh of scene.children.filter(m=>m.isMesh&&m.userData.cataloguePart)){const prior=mesh.onAfterRender;originals.push([mesh,prior]);mesh.onAfterRender=function(...args){prior?.apply(this,args);const gl=renderer.getContext(),program=gl.getParameter(gl.CURRENT_PROGRAM),shaders=gl.getAttachedShaders(program);const sources=Object.fromEntries(shaders.map(shader=>[gl.getShaderParameter(shader,gl.SHADER_TYPE)===gl.VERTEX_SHADER?'vertex':'fragment',gl.getShaderSource(shader)]));const context=globalThis.mmeShaderDrawContext();if(!B.drawPrograms.some(p=>p.mesh===mesh.name&&p.context.planarCaptureLinear===context.planarCaptureLinear))B.drawPrograms.push({mesh:mesh.name,context,...sources});};}}try{B.sync('frame.productDrawSubmit',()=>frameGPU.measure('product-with-reflections',()=>renderer.render(scene,camera)));}finally{for(const [mesh,prior]of originals)mesh.onAfterRender=prior;}
      // This is the identical C1 browser-canvas downsample used by the still path.
      if(['gpu-resident','gpu-reuse'].includes(pipeline.mode)){gpuProduct??=createGPUProduct(THREE,renderer);if(pipeline.diagnostic)await pipeline.fence('precedingGPU');requireActiveGPUResources();B.sync('pipeline.gpuProductCopyDownsample',()=>gpuProduct.render());if(pipeline.diagnostic)await pipeline.fence('productGPU');requireActiveGPUResources();compositeMaterial.uniforms.productMap.value=gpuProduct.texture;}else{B.sync('frame.productDownsampleAndGPUDrain',()=>{product.clearRect(0,0,SIZE.width,SIZE.height);product.drawImage(renderer.domElement,0,0,SIZE.width,SIZE.height);productTexture.needsUpdate=true;});compositeMaterial.uniforms.productMap.value=productTexture;}
      if(pipeline.mode==='upload-early'){if(pipeline.diagnostic)await pipeline.fence('precedingGPU');requireActiveGPUResources();B.sync('pipeline.earlyTextureUpload',()=>renderer.initTexture(productTexture));if(pipeline.diagnostic)await pipeline.fence('uploadGPU');requireActiveGPUResources();}
      if(onFirstFrameProgress)await firstFrameBoundary('frame-product');
      // Independent context pass: no contribution to product reflections,
      // product illumination or the accepted wall-visibility calculation.
      // No visible architecture or receiver-shadow pass. Product and reflection passes above are unchanged.
      if(onFirstFrameProgress)await firstFrameBoundary('frame-wall');
      renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
      const u=compositeMaterial.uniforms;u.inverseViewProjection.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);u.cameraPositionWorld.value.copy(camera.position);u.openingPose.value=home(pose);
      renderer.setRenderTarget(null);if(!B.buffers)renderer.setSize(SIZE.width,SIZE.height,false);renderer.setViewport(0,0,SIZE.width,SIZE.height);renderer.autoClear=true;renderer.setClearColor(0,1);
      if(pipeline.diagnostic&&pipeline.mode!=='upload-early'&&!['gpu-resident','gpu-reuse'].includes(pipeline.mode)){await pipeline.fence('precedingGPU');requireActiveGPUResources();B.sync('pipeline.isolatedTextureUpload',()=>renderer.initTexture(productTexture));await pipeline.fence('uploadGPU');requireActiveGPUResources();}
      B.sync('frame.compositeSubmit',()=>frameGPU.measure('composite',()=>renderer.render(compositeScene,displayCamera)));
      B.sync('frame.outputCopyAndGPUDrain',()=>{output.clearRect(0,0,SIZE.width,SIZE.height);if(B.buffers)output.drawImage(renderer.domElement,0,SIZE.nativeHeight-SIZE.height,SIZE.width,SIZE.height,0,0,SIZE.width,SIZE.height);else output.drawImage(renderer.domElement,0,0);});
      lastMode='gpu-live-linear-composite';
    }finally{if(!gpuResourcesDestroyed)restoreIdle();}
  }
  async function renderOpening(){
    assertReady();cameraPose(HOME);await prepareReflection({width:SIZE.nativeWidth,height:SIZE.nativeHeight});
    openingCapture=true;
    try{
      const image=await renderApproved();const bitmap=await createImageBitmap(image.blob);
      output.clearRect(0,0,SIZE.width,SIZE.height);output.drawImage(bitmap,0,0);bitmap.close();
      lastCaptureReceipt={geometryHash:image.receipt.geometryHash,configuration:clone(image.receipt.configuration),unchangedFrozenState:JSON.stringify(image.receipt.frozenBefore)===JSON.stringify(image.receipt.frozenAfter),native:[SIZE.nativeWidth,SIZE.nativeHeight],final:[SIZE.width,SIZE.height]};
      lastMode='fresh-approved-opening-render';
    }finally{openingCapture=false;cameraPose(HOME);}
  }
  async function frame(pose,{gpu=false,onFirstFrameProgress=null}={}){
    if(!active)throw Error('Live 3D is paused.');
    const frameEpoch=epoch,start=performance.now();B.frameStartedAt=start;B.renderedMode=pipeline.mode;busy=true;notify();
    try{
      await B.span('frame.renderAndComposite',()=>renderGPU(pose,{onFirstFrameProgress,frameEpoch}));
      current={...pose};frameCount++;lastFrameMs=performance.now()-start;
      frames.push({frame:frameCount,elapsedMs:lastFrameMs,mode:lastMode,pose:{...current}});if(frames.length>90)frames.shift();
      error=null;pipeline.completed({startMs:start,endMs:performance.now(),moving:frameCount>1&&!near(current,target),visible:!document.hidden});return state();
    }catch(e){if(e?.name!=='FirstFrameProgressError'&&!terminalQuiescing&&active&&!B.cancelled&&!gpuResourcesDestroyed&&frameEpoch===epoch&&!renderer.getContext().isContextLost()&&pipeline.fail(String(e.message||e))){gpuProduct?.dispose();gpuProduct=null;B.renderedMode=pipeline.mode;await renderGPU(pose,{onFirstFrameProgress,frameEpoch});current={...pose};frameCount++;lastFrameMs=performance.now()-start;error=null;return state();}error=e instanceof Error?e.message:String(e);active=false;throw e;}
    finally{busy=false;notify();if(active&&!near(current,target))schedule();}
  }
  function schedule(){if(terminalQuiescing||!active||raf||busy||near(current,target))return;raf=requestAnimationFrame(async now=>{raf=0;if(!active||busy)return;const ticket=epoch;const dt=lastTick?Math.min(100,Math.max(1,now-lastTick)):16;lastTick=now;const k=1-Math.exp(-dt/85),next={};for(const key of ['yaw','pitch','zoom'])next[key]=current[key]+(target[key]-current[key])*k;if(near(next,target))Object.assign(next,target);try{await enqueue(()=>ticket===epoch&&active?frame(wallCoverage.constrain(next,current)):undefined);}catch(e){record('frame-error',{message:String(e)});}if(ticket===epoch)schedule();});}
  function setTarget(value){if(materialChanging)return state();if(terminalQuiescing)throw Error('Renderer is closing');target=normalize(value);record('target',{pose:{...target}});notify();schedule();return state();}
  async function setView(value){target=normalize(value);epoch++;if(raf)cancelAnimationFrame(raf);raf=0;lastTick=0;const pose={...target};const result=await enqueue(()=>frame(pose));schedule();return result;}
  async function enter({pose:requestedPose=null,reuseFrame=false,onFirstFrameProgress=null}={}){
    return enqueue(async()=>{
      assertReady();stopLegacy();active=true;error=null;target=requestedPose?normalize(requestedPose,HOME):{...HOME};epoch++;if(raf)cancelAnimationFrame(raf);raf=0;lastTick=0;
      if(!originalSize)originalSize={size:renderer.getSize(new THREE.Vector2()),ratio:renderer.getPixelRatio()};
      if(!initialized){immutable=await B.span('frame.entryImmutableState',()=>immutableState());if(B.auditShaderSources)shaderProgramsBefore=await shaderPrograms();initialized=true;}
      const reused=!!reuseFrame&&frameCount>0&&JSON.stringify(current)===JSON.stringify(target);
      record('enter',{geometryHash:geometryHash(),cachedFrameReused:reused});if(!reused)await frame(target,{onFirstFrameProgress:frameCount===0?onFirstFrameProgress:null});else notify();
      return{...state(),initialFrameFreshlyRendered:!reused,cachedFrameReused:reused,openingCameraExact:false,originalStillCameraPreserved:true};
    });
  }
  function pause(){active=false;epoch++;if(raf)cancelAnimationFrame(raf);raf=0;lastTick=0;record('pause');notify();return state();}
  // Only called by the terminal frame-release hook, after pause and context loss.
  // Retained pause/reopen keeps both canvases and their exact displayed pixels.
  function releaseDestroyedCanvases(){
    const before={output:[outputCanvas.width,outputCanvas.height],product:[productCanvas.width,productCanvas.height]},errors=[];
    for(const [name,canvas]of [['output',outputCanvas],['product',productCanvas]]){
      try{canvas.width=0;canvas.height=0;}catch(error){errors.push({name,message:String(error.message||error)});}
    }
    const proof={before,after:{output:[outputCanvas.width,outputCanvas.height],product:[productCanvas.width,productCanvas.height]},errors};
    B.mark('lifecycle.destroyedLiveCanvasRelease',proof);
    if(errors.length)throw Error('Destroyed live canvas release incomplete');
    return proof;
  }
  async function reset(){target={...HOME};epoch++;if(raf)cancelAnimationFrame(raf);raf=0;lastTick=0;return enqueue(()=>frame(HOME));}
  async function audit(){
    await queue;const now=await immutableState();const same=immutable?JSON.stringify(now)===JSON.stringify(immutable):null;
    return{materialRoles:window.lockedColourway?.stats?.(),shaderPrograms:B.auditShaderSources?{before:shaderProgramsBefore,after:await shaderPrograms()}:undefined,coverage:wallCoverage.audit(),schema:'mme-approved-gold-live-audit.v1',geometryHash:geometryHash(),configuration:clone(configuration()),state:state(),openingCamera:clone(opening),originalApprovedOpening:clone(sourceOpening),familyCamera:{candidateFamilyFit:familyPresentation.evidence,sourceDistanceRatio:familyDistanceRatio,mode:"One analytic composition framing; original rotation and lens",automaticSidePullback:false},currentCamera:{matrix:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray(),position:camera.position.toArray()},frozenAppearanceUnchanged:same,approvedState:now,renderStats:{backend:window.mmeMetrics?.gpuRenderer||'Browser WebGL2',timingLabel:/SwiftShader|software/i.test(window.mmeMetrics?.gpuRenderer||'')?'Software-rendering measurements only':'This browser session; physical Samsung performance unverified',frameCount,lastFrameMs,recentFrames:clone(frames)},wall:{z:0,method:'Neutral wall-free studio receiver; retained product reflection and material passes.',studioShadow:studioShadow?.evidence,opening:'New environment camera only; original still path and original viewer remain preserved.',camera:{mode:'Restored original fixed-FOV orbit',size:productDimensions(),fixedFamilyRadius:true},reconstruction:entranceContext?.audit?.()??{loaded:false},outsidePhoto:'Bounded viewing range; no extension or photographic border stretching.'},localReflection:{strength:.9,method:'Existing actual-aperture mirrored-camera pass refreshed for each rendered view; approved material and distant environment untouched.'},sampling:{native:[SIZE.nativeWidth,SIZE.nativeHeight],final:[SIZE.width,SIZE.height],downsample:['gpu-resident','gpu-reuse'].includes(pipeline.mode)?'GPU-resident sharpened mipmap; numeric parity reported separately':'Original Canvas2D high-quality C1 downsample'},composite:{opening:'Fresh product and new architecture composite; original approved still is separately preserved.',motion:'GPU linear product/background/accepted-ratio composite with the same transfer function; opening GPU comparison available separately.'},lastOpeningCapture:lastCaptureReceipt,events:clone(events)};
  }
  async function capture({mode='display'}={}){
    const blob=await enqueue(async()=>{
      if(!active)throw Error('Open Live 3D before capturing.');
      const pose={...current};if(mode==='gpu')await frame(pose,{gpu:true});else if(mode!=='display')throw Error('Unsupported live capture mode.');
      return blobOf(outputCanvas);
    });
    const receipt=await audit();receipt.imageSHA256=await digest(await blob.arrayBuffer());receipt.captureMode=mode;return{blob,receipt};
  }
  async function captureProduct(){if(lastMode!=='gpu-live-linear-composite')throw Error('Product diagnostic requires a completed moved view.');return blobOf(productCanvas);}
  function updateFinish(next){return enqueue(async()=>{if(!active)throw Error('Live scene is paused');const before={...current},beforeTarget={...target};const receipt=await window.lockedColourway.select(next);immutable=await immutableState();await frame(before);return{...receipt,cameraPreserved:JSON.stringify(current)===JSON.stringify(before),targetPreserved:JSON.stringify(target)===JSON.stringify(beforeTarget)};});}
  function updateMaterialPair(pair){return enqueue(async()=>{if(!active||terminalQuiescing)throw Error('Live scene unavailable');const before={...current},beforeTarget={...target};materialChanging=true;try{const receipt=await window.lockedColourway.selectPair(pair);immutable=await immutableState();await frame(before);return {...receipt,drawn:true,cameraPreserved:JSON.stringify(current)===JSON.stringify(before),targetPreserved:JSON.stringify(target)===JSON.stringify(beforeTarget)};}finally{materialChanging=false;schedule();}});}
  const quiesceDestroyed=createTerminalQuiescence({stop:()=>{terminalQuiescing=true;pause();},drain:async()=>{await queue;await window.lockedColourway?.dispose();},getContext:()=>renderer.getContext()});
  pipeline.bindLive(()=>({active,busy,frameCount}));
  return{outputCanvas,canvas:outputCanvas,state,enter,pause,quiesceDestroyed,releaseDestroyedGPUResources,releaseDestroyedCanvases,reset,setView,setTarget,updateFinish,updateMaterialPair,capture,captureProduct,captureGPU:()=>capture({mode:'gpu'}),audit,get freezeLegacyCamera(){return active&&!openingCapture;}};
}
