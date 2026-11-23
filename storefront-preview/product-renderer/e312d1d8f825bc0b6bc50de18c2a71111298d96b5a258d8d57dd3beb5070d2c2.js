import {updateMaterialRoles} from './material-role-update.mjs';
import {installZeroClearcoatSampleGuard} from './zero-clearcoat-sample.mjs';
import {prepareSelectedShaders} from './selected-shader-preparation.mjs';
import {createResourceInventory,canvasFootprint} from '/product-renderer/weekend/resource-inventory.mjs';
import {releaseRendererOnDestroyedPage} from './renderer-release-proof.mjs';
import {edgeRegionsForModel} from './canonical-edge-regions.mjs';
import * as Startup from '/product-renderer/turbo-customer-6.3.0/startup-6.3.0/assets.mjs';
import {createFloatShadowSampling} from '/product-renderer/turbo-customer-6.3.0/startup-6.3.0/float-shadow-sampling.js';
async function benchHDR(response,label){const bytes=await B.span('hdr.'+label+'.decompress',()=>new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return B.sync('hdr.'+label+'.parse',()=>new RGBELoader().parse(bytes));}
import * as PinnedShadowCache from '/product-renderer/mobile-adaptive-v032/resources.mjs';
// The current wall-free viewer never consumes the photographic wall cache.
// Keep its unchanged verified implementation behind the existing consumers.
const ExactShadowCache={read:async(...args)=>(await import('./exact-shadow-cache.mjs')).read(...args),write:async(...args)=>(await import('./exact-shadow-cache.mjs')).write(...args)};
const PreparedShadow={read:async(...args)=>(await import('./prepared-shadow.mjs')).read(...args),capture:async(...args)=>(await import('./prepared-shadow.mjs')).capture(...args)};


import {waitForGPU} from './gpu-ready.mjs';
const B=globalThis.MMEPerf;
const zeroClearcoatControl=B.zeroClearcoatSample={value:true};
import {extractCanonicalFrontVertices} from './canonical-front-vertices.mjs';
import {Reflector} from '/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/vendor/Reflector.js';
import {loadHDRI} from '/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/outdoor-white-final.js';
const planarCaptureLinear={value:false},cutWallSpecular={value:1};globalThis.mmeShaderDrawContext=()=>({planarCaptureLinear:planarCaptureLinear.value});
import {assertRetainedB1Axes,MOUNT_ANGLE} from '/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/mounted-face-axes.js';
// One isolated colour candidate. Select before material/reflection caches freeze.
const WARM_GOLD_REVIEW=(()=>{
 const variant=new URLSearchParams(location.hash.slice(1)).get('variant');
 if(!['baseline','warm'].includes(variant))throw Error('This renderer requires the fixed warm-gold review page.');
 return Object.freeze({id:'warm-gold-v1',buildId:"mme-warm-gold-82-maple-298-v1-20261020",variant,expectedRGB:Object.freeze(variant==='warm'?[.99,.72,.28]:[.9,.66,.27])});
})();
import * as THREE from 'three';
import { RGBELoader } from '/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/vendor/RGBELoader.js';
import {initial, catalogue, attachControls, contactTexture, hardwareParts} from '/product-renderer/mobile-adaptive-v032/catalogue.mjs';
const startModel=await B.span('geometry.awaitInitial',()=>initial);let frameScale=1,wallUniforms,wallTexture;const catalogueMaterials=new Map();
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rad=Math.PI/180;
const params=new URLSearchParams(location.search), HOME={yaw:-16.60838,pitch:0,zoom:1};
const blind=params.get('blind')==='1';
let mounting=startModel.config.fixing;
let reference=mounting==='STANDOFF';
const BASE=[.26349198818206787,.02911141514778137,.5888126606941223];
const baseAz=Math.atan2(BASE[0],BASE[2]), baseElev=Math.atan2(BASE[1],Math.hypot(BASE[0],BASE[2])), baseDist=Math.hypot(...BASE);
let view={...HOME}, current={...HOME}, face=startModel.config.face, back=startModel.config.back, quality=params.get('quality')==='low'?'low':'high';
const silverLightBalance={value:back==='MS'?1:0};
let hardwareMaterial;let rawEnvironment;const sharpEnv={value:null};const studyReflectionSoftness={value:0};
let renderer,scene,camera,model,faceMaterial,cutMaterial,backMaterial,light,envTarget,envVersion=0,loaded=false,contextLost=false;
const metrics=window.mmeMetrics={version:'browser-quality-20261016-05',renderer:'Three.js r180 WebGL2',streaming:false,physicalDeviceVerified:false,userAgent:navigator.userAgent,startedAt:new Date().toISOString(),firstVisibleFrameMs:null,interactiveMs:null,frameIntervals:[],motionSamples:[],colourLatencyMs:[],contextLosses:0,resizeCount:0};
let lastFrame=0,statsStart=0,frames=0,frameSum=0,worstFrame=0,benchmark=null,colourAt=0,motionAt=0;
const points=new Map();let pinch=0;
let motionWanted=false,listening=false,active=false,neutral=null,anchor={...HOME},sensorAt=0,sensorStarted=0,permissionGranted=false,permissionPending=false,manualOff=false;
try{manualOff=sessionStorage.getItem('mme-browser-motion')==='off'}catch{}
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const quat=(a,b,g)=>{const r=Math.PI/360;return mul(mul([Math.cos(a*r),0,0,Math.sin(a*r)],[Math.cos(b*r),Math.sin(b*r),0,0]),[Math.cos(g*r),0,Math.sin(g*r),0])};
function motionUi(message){$('motion').textContent='Phone Motion: '+(active?'ON':listening?'STARTING…':motionWanted?'ENABLE':'OFF');$('motion').setAttribute('aria-pressed',String(active));$('motion-short').textContent=active?'Motion ON':motionWanted?'Enable motion':'Motion OFF';$('motion-short').setAttribute('aria-pressed',String(active));if(message)$('motion-hint').textContent=message;metrics.motion={wanted:motionWanted,listening,active,sensorAt};}
function stopMotion(message='Motion off. Drag or pinch to explore.',preserve=false){if(!preserve)motionWanted=false;window.removeEventListener('deviceorientation',onMotion);listening=false;active=false;neutral=null;motionUi(message)}
async function enableMotion(gesture=false){
 if(manualOff||listening||permissionPending)return;if(!gesture&&matchMedia('(prefers-reduced-motion: reduce)').matches){motionUi('Reduced motion enabled. Drag to explore, or tap Phone Motion to opt in.');return;}motionWanted=true;const D=window.DeviceOrientationEvent;
 if(!isSecureContext||!D){stopMotion('Motion unavailable in this browser. Touch controls remain available.');return}
 if(typeof D.requestPermission==='function'&&!permissionGranted&&!gesture){try{const states=await Promise.all(['accelerometer','gyroscope'].map(name=>navigator.permissions.query({name})));permissionGranted=states.every(p=>p.state==='granted')}catch{}}
 if(typeof D.requestPermission==='function'&&!permissionGranted&&!gesture){motionUi('Tap Phone Motion to allow sensor access. Hold your phone naturally.');return}
 permissionPending=true;
 try{if(typeof D.requestPermission==='function'&&!permissionGranted){if(await D.requestPermission()!=='granted'){stopMotion('Permission declined. Drag or pinch to explore.');return}permissionGranted=true}
  if(document.hidden||manualOff)return;listening=true;active=false;neutral=null;sensorAt=0;sensorStarted=performance.now();window.addEventListener('deviceorientation',onMotion);motionUi('Hold comfortably while the sensors start.');
 }catch{stopMotion('Sensor permission unavailable. Touch controls remain available.')}finally{permissionPending=false}
}
function onMotion(e){
 if(!loaded||!listening||document.hidden||points.size||e.beta===null||e.gamma===null||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 metrics.sensorReadings={alpha:e.alpha,beta:e.beta,gamma:e.gamma,trusted:e.isTrusted};const now=performance.now(),q=quat(Number.isFinite(e.alpha)?e.alpha:0,e.beta,e.gamma);if(sensorAt&&now-sensorAt>1500)neutral=null;sensorAt=now;
 if(!neutral){neutral=q;anchor={...view};}let d=mul([neutral[0],-neutral[1],-neutral[2],-neutral[3]],q);if(d[0]<0)d=d.map(x=>-x);
 const n=Math.hypot(d[1],d[2],d[3]),scale=n>1e-8?2*Math.atan2(n,d[0])/rad/n:0,angle=(screen.orientation?.angle??(Number(window.orientation)||0))*rad,x=d[1]*scale,y=d[2]*scale;
 view.yaw=clamp(anchor.yaw+(y*Math.cos(angle)-x*Math.sin(angle))*1.15,HOME.yaw-96,HOME.yaw+60);
 view.pitch=clamp(anchor.pitch-(x*Math.cos(angle)+y*Math.sin(angle))*1.05,-55,55);
 motionAt=now;active=true;motionUi('Tilt to explore. Pinch to zoom. Recenter sets a new neutral position.');
}
function recenter(){view={...HOME};neutral=null;points.clear();pinch=0;motionUi(active?'Hold your phone naturally. Neutral position reset.':undefined)}
function preset(name){neutral=null;stopMotion();if(name==='front')view={yaw:-baseAz/rad,pitch:baseElev/rad,zoom:1};else if(name==='oblique')view={yaw:12,pitch:-6,zoom:1};else if(name==='close')view={yaw:18,pitch:5,zoom:.55};else view={...HOME};}
function bumpTexture(){const w=256,a=new Uint8Array(w*w*4);let seed=9182;for(let i=0;i<a.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const v=105+(seed%45);a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}const t=new THREE.DataTexture(a,w,w);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(22,22);t.needsUpdate=true;return t}
async function environment(){const version=++envVersion;$('quality').disabled=true;try{const response=await fetch('../mirror-recipes/worldgold-2048.hdr.gz');if(!response.ok)throw Error('HDR unavailable');const parsed=await benchHDR(response,'legacy');const hdr=new THREE.DataTexture(parsed.data,parsed.width,parsed.height,THREE.RGBAFormat,parsed.type);hdr.colorSpace=THREE.LinearSRGBColorSpace;hdr.minFilter=THREE.LinearFilter;hdr.magFilter=THREE.LinearFilter;hdr.needsUpdate=true;hdr.flipY=true;if(version!==envVersion){hdr.dispose();return}const pmrem=new THREE.PMREMGenerator(renderer);const next=B.sync('pmrem.hdr',()=>pmrem.fromEquirectangular(hdr));scene.environment=next.texture;envTarget?.dispose();envTarget=next;rawEnvironment?.dispose();rawEnvironment=hdr;sharpEnv.value=hdr;pmrem.dispose();metrics.environmentResolution=quality==='low'?1024:2048;}finally{if(version===envVersion)$('quality').disabled=false}}
function materialFor(id){
 if(catalogueMaterials.has(id))return catalogueMaterials.get(id);
 const def=catalogue.materials[id];if(!def||!def.baseColour)throw Error('Material appearance is not authorised: '+id);
 const template=def.kind==='MIRROR'?backMaterial:faceMaterial,material=template.clone(),original=template.onBeforeCompile;
 material.onBeforeCompile=shader=>{original(shader);if(shader.uniforms.silverLightBalance)shader.uniforms.silverLightBalance={value:id==='MS'?1:0};if(def.kind==='GLOSS')shader.fragmentShader=shader.fragmentShader.replace('mix(0.5,0.18,vCut)','mix(0.12,0.18,vCut)')};
 material.customProgramCacheKey=()=>`catalogue-${def.kind}-${id}`;
 const calibrated={SG:[.2573963106,.2983290255,.1220865175],AN:[.0671086013,.0601129942,.0561538748],MG:[.9,.66,.27],MS:[.93,.94,.95]};
 if(calibrated[id])material.color.setRGB(...calibrated[id]);else material.color.set(def.baseColour);
 if(def.kind==='GLOSS'){material.roughness=.12;material.specularIntensity=1;material.clearcoat=.35;material.clearcoatRoughness=.12}
 catalogueMaterials.set(id,material);return material;
}
function palette(){
 silverLightBalance.value=back==='MS'?1:0;
 for(const mesh of scene.children.filter(x=>x.userData.catalogueSheet))mesh.material=materialFor(mesh.userData.materialRole==='FACE'?face:back);
 hardwareMaterial?.color.setRGB(...(back==='MG'?[.83,.60,.27]:[.56,.57,.58]));
 $('face-name').textContent=catalogue.materials[face].name;$('back-name').textContent=catalogue.materials[back].name;
 colourAt=loaded?performance.now():0;
}

function resize(){if(!renderer)return;const {width:w,height:h}=$('stage').getBoundingClientRect();if(!w||!h)return;const ratio=Math.min(quality==='low'?1:2,devicePixelRatio,Math.sqrt((quality==='low'?900000:2200000)/(w*h)));applyViewport(w,h,ratio);neutral=null;metrics.resizeCount++;metrics.viewport={width:w,height:h,pixelRatio:ratio,fov:camera.fov};}
function snapshot(){const entries=performance.getEntriesByType('resource').filter(e=>e.name.startsWith(location.origin));return {...metrics,frameIntervals:undefined,motionSamples:undefined,view:{...current},face,back,quality,geometryHash:model?.geometryHash,triangles:renderer?.info.render.triangles,drawCalls:renderer?.info.render.calls,gpuResources:renderer?.info.memory,jsHeapBytes:performance.memory?.usedJSHeapSize??null,gpuUtilisation:null,batteryThermal:'Not measured; requires physical-device observation',averageFps:frameSum?1000*frames/frameSum:null,minimumInstantaneousFps:worstFrame?1000/worstFrame:null,minimumFpsDefinition:'1000 / worst visible foreground frame interval, excluding first frame and hidden time',motionEventToRenderMs:metrics.motionSamples.length?{mean:metrics.motionSamples.reduce((a,b)=>a+b,0)/metrics.motionSamples.length,max:Math.max(...metrics.motionSamples),samples:metrics.motionSamples.length}:null,resources:entries.map(e=>({name:new URL(e.name).pathname,transferSize:e.transferSize,encodedBodySize:e.encodedBodySize,decodedBodySize:e.decodedBodySize,durationMs:e.duration})),resourceTransferBytes:entries.reduce((a,e)=>a+e.transferSize,0),loadTimingsDefinition:'Milliseconds from navigation start. First frame and interactive recorded after first successful render and next animation frame; includes geometry + HDR + shaders.'}}
function animate(t){if(B.startup||window.mmeLive)return;requestAnimationFrame(animate);if(!loaded||contextLost||document.hidden){lastFrame=0;return}const dt=lastFrame?t-lastFrame:0;lastFrame=t;const k=1-Math.exp(-Math.min(dt||16,100)/85);for(const key of ['yaw','pitch','zoom'])current[key]+=(view[key]-current[key])*k;
 applyCameraPose(current);renderer.render(scene,camera);
 if(metrics.firstVisibleFrameMs===null){requestAnimationFrame(()=>{metrics.firstVisibleFrameMs=performance.now();metrics.interactiveMs=performance.now();$('status').textContent=blind?'READY':'LIVE · RENDERING ON THIS DEVICE';});metrics.firstVisibleFrameMs=-1;statsStart=t;}
 if(dt){frames++;frameSum+=dt;worstFrame=Math.max(worstFrame,dt);if(metrics.frameIntervals.length<36000)metrics.frameIntervals.push(dt);if(benchmark){benchmark.frames++;benchmark.sum+=dt;benchmark.worst=Math.max(benchmark.worst,dt)}}
 if(colourAt){metrics.colourLatencyMs.push(performance.now()-colourAt);colourAt=0}if(motionAt){if(metrics.motionSamples.length>=1000)metrics.motionSamples.shift();metrics.motionSamples.push(performance.now()-motionAt);motionAt=0}
 if(benchmark&&t-benchmark.start>=60000){metrics.benchmark={...benchmark,finished:true,averageFps:benchmark.frames*1000/benchmark.sum,minimumInstantaneousFps:1000/benchmark.worst,actualDurationMs:t-benchmark.start,quality};benchmark=null;$('benchmark').disabled=false;$('benchmark').textContent='Run 60-second test';$('metrics').textContent=JSON.stringify(snapshot(),null,2)}
 if(t-(metrics.lastUiUpdate||0)>1000){metrics.lastUiUpdate=t;if(benchmark)$('benchmark').textContent=`Measuring… ${Math.ceil((60000-t+benchmark.start)/1000)}s`;if($('metrics').parentElement.open)$('metrics').textContent=`Average ${frameSum?(1000*frames/frameSum).toFixed(1):'—'} FPS · Minimum ${worstFrame?(1000/worstFrame).toFixed(1):'—'}\nFirst frame: ${Math.round(metrics.firstVisibleFrameMs)} ms\n${renderer.info.render.triangles.toLocaleString()} triangles · ${renderer.info.render.calls} draw calls\n${quality} quality · No server rendering`}
}
async function init(){
 if(B.cancelled)throw Error('3D preparation cancelled before context allocation');
 // Allocate the final unchanged live drawing buffer before any GPU work.
 // Intermediate camera setup remains identical; its retired viewport sizes
 // need no drawing-buffer allocation before the first approved live frame.
 if(B.optimisedStartup&&!B.startupComplete){$('canvas').width=1536;$('canvas').height=1920;B.mark('startup.buffer.finalAllocatedBeforeContext');}
 B.rendererAllocated=true;renderer=new THREE.WebGLRenderer({canvas:$('canvas'),antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});B.resourceInventory=createResourceInventory(()=>({...canvasFootprint(document),g:renderer.info.memory.geometries,t:renderer.info.memory.textures,p:renderer.info.programs?.length}));releaseRendererOnDestroyedPage(window,renderer,B);if(new URLSearchParams(location.search).get('startupCallProfile')==='1'){const {installStartupCallProfile}=await import('./startup-call-profile.mjs');if(!B.cancelled){B.startupCallProfile=installStartupCallProfile(renderer,B);addEventListener('pagehide',()=>B.startupCallProfile.stop(),{once:true});}}renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{const message=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].filter(Boolean).join(' | ');B.fail('shader.linkOrCompile',message||'Shader compilation/linking failed');throw Error(message||'Shader compilation/linking failed');};B.checkGL=()=>{const code=renderer.getContext().getError();B.glHealth={afterFirstLiveFrame:code===0?'PASS':'FAIL',errorCode:code};if(code)throw Error('WebGL error after first live frame: 0x'+code.toString(16));};renderer.outputColorSpace=THREE.SRGBColorSpace;THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; return color / (1.0 + max(color.r,max(color.g,color.b))); }');renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.3;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const gl=renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info');metrics.gpuRenderer=gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);scene=new THREE.Scene();scene.background=new THREE.Color('#d8d0b8');scene.environmentIntensity=.6;scene.environmentRotation.set(1.57,0,0);camera=new THREE.PerspectiveCamera(35,1,.001,10);
 faceMaterial=new THREE.MeshPhysicalMaterial({roughness:.44,metalness:0,clearcoat:0,specularIntensity:.4,ior:1.49});cutMaterial=new THREE.MeshPhysicalMaterial({roughness:.16,metalness:0,clearcoat:.35,clearcoatRoughness:.12,ior:1.49});backMaterial=new THREE.MeshStandardMaterial({metalness:1,roughness:.009,envMapIntensity:1.1});
 const m=startModel.model;model=m;const wallAO=m.contact?contactTexture(m.contact,THREE):null;wallTexture=wallAO;
 hardwareMaterial=new THREE.MeshStandardMaterial({metalness:1,roughness:.14});hardwareMaterial.onBeforeCompile=shader=>{shader.vertexShader='varying float vCap;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvCap=step(0.9,abs(normal.z));');shader.fragmentShader='varying float vCap;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.22,0.14,vCap);')};
 installGeometry(m,startModel.config);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.62,.52,.35),roughness:.94,bumpMap:B.wallFreePresentation?null:bumpTexture(),bumpScale:.00008}));wall.receiveShadow=true;scene.add(wall);
 // Wall-only static hemisphere occlusion baked from the canonical meshes at
 // their true wall distances. No screen-space pass or per-frame scene work.
 if(wallAO){wallAO.colorSpace=THREE.NoColorSpace;wallAO.generateMipmaps=true;wallAO.minFilter=THREE.LinearMipmapLinearFilter;}
 if(m.contact)wall.material.onBeforeCompile=shader=>{wallUniforms=shader.uniforms;shader.uniforms.wallAO={value:wallTexture};shader.uniforms.wallSpan={value:new THREE.Vector2(model.contact.width,model.contact.height)};shader.vertexShader='varying vec2 vWallUV;\nuniform vec2 wallSpan;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWallUV=position.xy/wallSpan+0.5;');shader.fragmentShader='varying vec2 vWallUV;\nuniform sampler2D wallAO;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nfloat insideWall=step(0.0,vWallUV.x)*step(vWallUV.x,1.0)*step(0.0,vWallUV.y)*step(vWallUV.y,1.0);reflectedLight.indirectDiffuse*=mix(1.0,texture2D(wallAO,vWallUV).r,0.65*insideWall);');};
 light=new THREE.DirectionalLight(0xffffff,1.8);light.position.set(-.95,.9,.7);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-.25,right:.25,top:.25,bottom:-.25,near:.1,far:2});light.shadow.bias=-.00002;light.shadow.normalBias=.00012;light.shadow.radius=3;light.shadow.blurSamples=8;scene.add(light);const fill=new THREE.PointLight(0xffffff,.22,3,2);fill.position.set(-.3,.45,.4);scene.add(fill);scene.add(new THREE.HemisphereLight(0xffffff,0x8e8765,.18));
 faceMaterial.onBeforeCompile=shader=>{shader.vertexShader='varying float vCut;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvCut = 1.0-step(0.9,abs(normal.z));');shader.fragmentShader='varying float vCut;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.5,0.18,vCut);');shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',THREE.ShaderChunk.lights_physical_fragment.replace('float specularIntensityFactor = specularIntensity;','float specularIntensityFactor = mix(specularIntensity,1.0,vCut);'));};backMaterial.onBeforeCompile=shader=>{shader.uniforms.sharpEnvironment=sharpEnv;shader.uniforms.studyReflectionSoftness=studyReflectionSoftness;shader.vertexShader='varying float vBackFace;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvBackFace=step(0.9,abs(normal.z));');shader.fragmentShader='varying float vBackFace;\nuniform sampler2D sharpEnvironment; uniform float studyReflectionSoftness;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.12,0.009,vBackFace);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vBackFace;diffuseColor.rgb*=mix(0.65,1.0,vBackFace);');shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );','vec3 d = normalize(envMapRotation * reflectVec); vec2 uv=vec2(atan(d.z,d.x)*0.159154943+0.5,asin(clamp(d.y,-1.0,1.0))*0.318309886+0.5); vec4 envMapColor = mix(textureCubeUV(envMap,envMapRotation * reflectVec,roughness),mix(texture2D(sharpEnvironment,uv),textureCubeUV(envMap,envMapRotation * reflectVec,0.12),studyReflectionSoftness),vBackFace);')); };
 const faceShader=faceMaterial.onBeforeCompile;
 faceMaterial.onBeforeCompile=shader=>{faceShader(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('return PI * envMapColor.rgb * envMapIntensity;','vec3 neutralIrradiance=mix(vec3(dot(envMapColor.rgb,vec3(0.2126,0.7152,0.0722))),envMapColor.rgb,0.25);return PI * neutralIrradiance * envMapIntensity * 0.8;'));};
 const neutralSilver=`uniform float silverLightBalance;
 vec3 balanceSilverLight(vec3 c){float y=dot(c,vec3(0.2126,0.7152,0.0722));float cool=clamp((c.b-c.r)/max(y,0.0001)*3.0,0.0,1.0)*smoothstep(0.75,1.0,c.b/max(c.g,0.0001));return mix(c,vec3(y),0.85*cool*silverLightBalance);}
 `;
 for(const material of [backMaterial,hardwareMaterial]){material.customProgramCacheKey=()=>material===backMaterial?'mirror-light-balance04':'hardware-light-balance04';const originalShader=material.onBeforeCompile;material.onBeforeCompile=shader=>{originalShader(shader);shader.uniforms.silverLightBalance=silverLightBalance;shader.fragmentShader=neutralSilver+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment);shader.fragmentShader=shader.fragmentShader.replace('return envMapColor.rgb * envMapIntensity;','return balanceSilverLight(envMapColor.rgb) * envMapIntensity;');};}
 palette();attachControls({change:changeCatalogue,materials:setCatalogueMaterials,pending:hideGeometry});$('quality').value=quality;B.mark('skipped.superseded.worldgold');renderer.shadowMap.enabled=quality!=='low';resize();if(!B.startup)await B.span('compile.legacyInitial',()=>renderer.compileAsync(scene,camera));else B.mark('skipped.compile.legacyInitial');loaded=true;metrics.geometryParts=m.components.map(c=>({name:c.name,triangles:c.indices?c.indices.length/3:c.positions.length/9,z:c.z}));metrics.geometryHash=m.geometryHash;metrics.mounting=mounting;metrics.catalogueVersion=catalogue.version;metrics.mountingAuthority='Pinned catalogue admission and canonical per-product manufacturing compiler';metrics.motionReuse='Relative quaternion Z-X-Y, gains 1.15/1.05, azimuth -78..78 / elevation -52..58, 85ms smoothing';
 if(params.has('view'))preset(params.get('view'));if((navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)&&!manualOff)void enableMotion();requestAnimationFrame(animate);
}
document.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>{if(!loaded)return;face=b.dataset.face;palette()});document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{if(!loaded)return;back=b.dataset.back;palette()});document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>preset(b.dataset.view));
$('motion').onclick=()=>{if(listening||active){manualOff=true;stopMotion();}else{manualOff=false;void enableMotion(true)}try{sessionStorage.setItem('mme-browser-motion',manualOff?'off':'on')}catch{}};
$('motion-short').onclick=()=>$('motion').click();$('reset').onclick=recenter;$('recenter').onclick=recenter;$('near').onclick=()=>view.zoom=clamp(view.zoom*.94,.55,2.5);$('far').onclick=()=>view.zoom=clamp(view.zoom/.94,.55,2.5);
$('quality').onchange=async()=>{quality=$('quality').value;renderer.shadowMap.enabled=quality!=='low';renderer.shadowMap.needsUpdate=true;resize();try{await environment()}catch(e){$('hint').textContent='Environment quality change failed; current lighting retained.'}};
const separation=()=>{const p=[...points.values()];return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};
$('stage').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});pinch=separation();$('stage').setPointerCapture(e.pointerId)});
$('stage').addEventListener('pointermove',e=>{const old=points.get(e.pointerId);if(!old)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2){const d=separation();if(pinch&&d)view.zoom=clamp(view.zoom*pinch/d,.55,2.5);pinch=d;}else if(points.size===1){view.yaw=clamp(view.yaw+(e.clientX-old.x)*.1,HOME.yaw-96,HOME.yaw+60);view.pitch=clamp(view.pitch+(e.clientY-old.y)*.07,-55,55)}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('stage').addEventListener(event,e=>{points.delete(e.pointerId);pinch=separation();if(active)neutral=null});
$('stage').addEventListener('wheel',e=>{e.preventDefault();view.zoom=clamp(view.zoom*Math.exp(e.deltaY*.0004),.55,2.5)},{passive:false});
$('stage').addEventListener('keydown',e=>{if(e.target.closest('button'))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))stopMotion();if(e.key==='ArrowLeft')view.yaw=clamp(view.yaw-5,HOME.yaw-96,HOME.yaw+60);if(e.key==='ArrowRight')view.yaw=clamp(view.yaw+5,HOME.yaw-96,HOME.yaw+60);if(e.key==='ArrowUp')view.pitch=clamp(view.pitch-5,-55,55);if(e.key==='ArrowDown')view.pitch=clamp(view.pitch+5,-55,55);if(e.key==='+')$('near').click();if(e.key==='-')$('far').click();if(e.key==='Home')recenter()}});
function immersiveUi(){const on=$('experience').classList.contains('immersive');$('immersive').textContent=on?'Exit immersive ✕':'Immersive ↗';$('hint').textContent=on&&innerHeight>innerWidth?'Rotate your phone for landscape · Drag or pinch':'Drag to explore · Pinch to zoom';resize()}
$('immersive').onclick=async()=>{const el=$('experience');if(el.classList.contains('immersive')){el.classList.remove('immersive');if(document.fullscreenElement)await document.exitFullscreen();try{screen.orientation.unlock()}catch{}}else{el.classList.add('immersive');try{await el.requestFullscreen();await screen.orientation.lock('landscape')}catch{}}immersiveUi()};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)$('experience').classList.remove('immersive');immersiveUi()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('experience').classList.remove('immersive');immersiveUi()}});
new ResizeObserver(resize).observe($('stage'));window.addEventListener('orientationchange',()=>{neutral=null;points.clear();resize()});screen.orientation?.addEventListener('change',()=>{neutral=null;resize()});window.addEventListener('blur',()=>{points.clear();pinch=0});
document.addEventListener('visibilitychange',()=>{lastFrame=0;neutral=null;if(document.hidden){if(listening)stopMotion('Motion paused while this page is hidden.',true);if(benchmark){metrics.benchmark={...benchmark,finished:false,invalidReason:'Tab hidden during test'};benchmark=null;$('benchmark').disabled=false;$('benchmark').textContent='Run 60-second test'}}else if(motionWanted&&!manualOff)void enableMotion()});
setInterval(()=>{if(listening&&!document.hidden&&performance.now()-(sensorAt||sensorStarted)>(sensorAt?2500:5000)){stopMotion('No sensor readings. Tap Phone Motion to retry, or use touch.',true)}},500);
$('canvas').addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;metrics.contextLosses++;$('status').textContent='Graphics paused · waiting for recovery'});$('canvas').addEventListener('webglcontextrestored',()=>{location.reload()});
$('benchmark').onclick=()=>{if(!loaded)return;benchmark={start:performance.now(),frames:0,sum:0,worst:0,viewport:{...metrics.viewport}};$('benchmark').disabled=true};
$('download').onclick=()=>{const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mme-browser-device-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
if(blind){document.body.classList.add('blind-view');document.title='Interactive sign';document.querySelector('.review-note').textContent='';document.querySelector('.intro').textContent='Drag, tilt or pinch to inspect the sign.';}
window.mmeViewer={snapshot,preset,setEnvironmentRotation:r=>{scene.environmentRotation.set(r[0],r[1],r[2]||0)},setView:v=>{stopMotion();view={yaw:clamp(v.yaw??view.yaw,HOME.yaw-96,HOME.yaw+60),pitch:clamp(v.pitch??view.pitch,-55,55),zoom:clamp(v.zoom??view.zoom,.55,2.5)}},getMeshEvidence:()=>scene.children.filter(x=>['Face','Backing'].includes(x.name)).map(x=>({name:x.name,position:x.position.toArray(),bounds:x.geometry.boundingBox,vertices:x.geometry.attributes.position.count})),recenter};
init().catch(e=>{$('error').hidden=false;$('error').textContent='The 3D viewer could not start: '+e.message+'. Try a current browser with WebGL enabled, or reload using Battery saver (?quality=low).';$('status').textContent='Viewer unavailable';metrics.error=e.message;document.getElementById('photographic-fallback').open=true;console.error(e)});

let clearContact;
function hideGeometry(){metrics.catalogueReady=false;}
function installGeometry(m,config){
 for(const mesh of [...scene.children])if(mesh.userData.cataloguePart){scene.remove(mesh);mesh.geometry.dispose()}
 model=m;mounting=config.fixing;reference=mounting==='STANDOFF';face=config.face;back=config.back;
 frameScale=Math.max(m.artboard.width/210000,m.artboard.height/150000);neutral=null;
 for(const c of m.components){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(c.positions,3));g.setAttribute('normal',new THREE.BufferAttribute(c.normals,3));g.computeBoundingBox();if(Math.abs(g.boundingBox.max.z-g.boundingBox.min.z-.003)>1e-7)throw Error('Layer thickness mismatch');const mesh=new THREE.Mesh(g,(c.materialRole==='FACE'||c.name==='Face')?faceMaterial:backMaterial);mesh.name=c.name;mesh.position.z=c.z;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={cataloguePart:true,catalogueSheet:true,materialRole:c.materialRole||(c.name==='Face'?'FACE':'BACK')};scene.add(mesh)}
 if(reference){if(!m.fixingCentres?.length)throw Error('Missing mechanical fixing authority');for(const centre of m.fixingCentres)for(const c of hardwareParts){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(c.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(c.normals,3));g.setIndex(c.indices);const mesh=new THREE.Mesh(g,hardwareMaterial);mesh.name=c.name;mesh.position.set((centre.x-m.artboard.width/2)/1e6,(m.artboard.height/2-centre.y)/1e6,c.z);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.cataloguePart=true;scene.add(mesh)}}
 metrics.geometryHash=m.geometryHash;metrics.geometryParts=m.components.map(c=>({name:c.name,triangles:c.positions.length/9,z:c.z}));metrics.mounting=mounting;metrics.configuration={...config};metrics.meshValidation=m.validation;metrics.hardwareCount=reference?m.fixingCentres.length:0;metrics.catalogueReady=true;
 const env=m.manufacturing?.manufacturingEnvelope?.overall;document.querySelector('.construction').textContent=`${env?.widthMm??m.artboard.width/1000} × ${env?.heightMm??m.artboard.height/1000} mm manufactured envelope · 3 mm face + 3 mm backing · ${reference?m.fixingCentres.length+' standoffs; 10 mm wall clearance':'Adhesive; pads supplied loose; no fixing holes'}`;
}
function setCatalogueMaterials(config){if(!metrics.catalogueReady)return;face=config.face;back=config.back;metrics.configuration={...config};palette()}
async function changeCatalogue(m,config){installGeometry(m,config);const previous=wallTexture;wallTexture=m.contact?contactTexture(m.contact,THREE):null;if(wallUniforms&&m.contact){wallUniforms.wallAO.value=wallTexture;wallUniforms.wallSpan.value.set(m.contact.width,m.contact.height)}previous?.dispose();palette();renderer.shadowMap.needsUpdate=true;resize();$('status').textContent='LIVE · RENDERING ON THIS DEVICE';$('error').hidden=true;metrics.personalisationCompleteAt=performance.now();}

function applyViewport(w,h,ratio){if(B.optimisedStartup&&!B.startupComplete){renderer.setViewport(0,0,w*ratio,h*ratio);}else{renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);}camera.aspect=w/h;
 // Same horizontal-in-portrait / vertical-in-landscape policy as frozen V1.
 const horizontal=21.457717895507812*rad;camera.fov=2*Math.atan(Math.tan(horizontal/2)*Math.max(1,camera.aspect/(1526/1230))/camera.aspect)/rad;camera.updateProjectionMatrix();}
function applyCameraPose(current){const az=baseAz+current.yaw*rad,elev=clamp(baseElev-current.pitch*rad,-1.1,1.1),dist=baseDist*current.zoom*frameScale;camera.position.set(dist*Math.cos(elev)*Math.sin(az),dist*Math.sin(elev),(reference?.013:.007)+dist*Math.cos(elev)*Math.cos(az));camera.lookAt(0,0,reference?.013:.007);}

window.STILL_RENDERER_HASH="8143119a35eff89cb2c2ad98be4186cbbe5d3bf5382e061f42c7bb41906fb8df";window.STILL_ASSETS_HASH="fdade0d1f751ea5bce4bb860dba1a4942c18f6c7fc0eb48fc515f9c7852cd258";window.STILL_PIPELINE_HASH="7ce807e6a0805969626b0e167389bd6562579ffaad49a4283f6f94d5531c4595";
// Isolated extension: shared V1 camera authority; scene and shaders are retained.
// Uses its actual renderer, scene, materials, HDR, shadows and camera.
let stillBusy=false,stillPaused=false;
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
const digest=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof v==='string'?new TextEncoder().encode(v):v))).map(v=>v.toString(16).padStart(2,'0')).join('');
const blobOf=(c,type,q)=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image encoding failed')),type,q));
window.mmeStill={
 setPaused(paused){stillPaused=!!paused;if(!stillBusy){loaded=!stillPaused;if(loaded)resize()}},
 async capture({width=1024,height=826,format='image/webp',quality:compression=.9,includePng=false,includeThumbnail=false}={}){
  if(stillBusy||(!loaded&&!stillPaused)||contextLost||!metrics.catalogueReady)throw Error('Validated renderer is not ready');
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<64||height<64||width*height>4194304)throw Error('Unsupported capture dimensions');
  if(!['image/png','image/webp'].includes(format))throw Error('Unsupported image format');
  const requested=stable(window.mmeCatalogue.configuration),approved=stable(metrics.configuration);
  if(requested!==approved)throw Error('Selection has not completed validation');
  stillBusy=true;const started=performance.now(),wasLoaded=loaded,oldView={...current},oldTarget={...view};loaded=false;
  try{
   // Both animation and capture call the same functions extracted from V1.
   const viewport={width:renderer.domElement.width/renderer.getPixelRatio(),height:renderer.domElement.height/renderer.getPixelRatio(),ratio:renderer.getPixelRatio()};
   window.__stillRestoreViewport=viewport;
   applyViewport(width,height,1);applyCameraPose(HOME);applyControlledStudyCamera();
   const cameraIdentity={preset:studyEnabled?studyRecipe.id:'approved-v1-opening',zoom:camera.zoom,orbit:studyEnabled?{yaw:studyRecipe.cameraYaw,elevation:studyRecipe.cameraElevation}:{...HOME},position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov,aspect:camera.aspect,near:camera.near,far:camera.far,projection:camera.projectionMatrix.toArray(),target:[0,0,reference?.013:.007],frameScale:typeof frameScale==='undefined'?1:frameScale};
   const identity={schema:'mme-browser-still-proof-v2',configuration:JSON.parse(approved),geometryHash:model.geometryHash,geometrySourceArtifactHash:model.artifactHash,policyHash:model.policyHash,catalogueVersion:catalogue.version,rendererSource:window.STILL_RENDERER_HASH,assetsHash:window.STILL_ASSETS_HASH,capturePipelineHash:studyEnabled?window.STUDY_PIPELINE_HASH:window.STILL_PIPELINE_HASH,presentationRecipe:studyEnabled?studyRecipe.id:null,approvedRenderer:'caeb8856461e6b43421a9dd9ac8f271dc1e0c02e',environmentResolution:metrics.environmentResolution,camera:cameraIdentity,width,height,format,quality:compression};
   const configHash=await digest(stable(identity));
   renderer.render(scene,camera);
   // Copy immediately after render; preserveDrawingBuffer is unnecessary.
   const copy=document.createElement('canvas');copy.width=width;copy.height=height;copy.getContext('2d',{colorSpace:'srgb'}).drawImage(renderer.domElement,0,0);
   if(wasLoaded&&!stillPaused){applyViewport(viewport.width,viewport.height,viewport.ratio);applyCameraPose(current);renderer.render(scene,camera);loaded=true;}
   const renderedAt=performance.now(),blob=await blobOf(copy,format,compression);
   if(blob.type!==format)throw Error('Browser does not support requested encoder');
   const png=format==='image/png'?blob:includePng?await blobOf(copy,'image/png'):null;
   let thumbnail=null;if(includeThumbnail){const thumb=document.createElement('canvas');thumb.width=384;thumb.height=Math.round(384*height/width);const tc=thumb.getContext('2d',{colorSpace:'srgb'});tc.imageSmoothingQuality='high';tc.drawImage(copy,0,0,thumb.width,thumb.height);thumbnail=await blobOf(thumb,'image/webp',.86)}
   if(stable(window.mmeCatalogue.configuration)!==requested||stable(metrics.configuration)!==approved||!metrics.catalogueReady)throw Error('Selection changed during capture; stale result discarded');
   return {blob,png,thumbnail,receipt:{...identity,configHash,imageSha256:await digest(await blob.arrayBuffer()),pngSha256:png?await digest(await png.arrayBuffer()):null,bytes:blob.size,pngBytes:png?.size??0,thumbnailBytes:thumbnail?.size??0,renderCopyMs:renderedAt-started,captureAndEncodeMs:performance.now()-started,checkoutVerified:false,source:'customer-browser',createdAt:new Date().toISOString()}};
  }finally{const previous=window.__stillRestoreViewport;if(previous){applyViewport(previous.width,previous.height,previous.ratio);applyCameraPose(current);delete window.__stillRestoreViewport}loaded=!stillPaused;stillBusy=false;}
 }
};

window.mmeStill.openingView=()=>{current={...HOME};view={...HOME};applyCameraPose(current)};window.mmeStill.resumeMotion=()=>{if((navigator.maxTouchPoints>0||matchMedia("(pointer:coarse)").matches)&&!manualOff)return enableMotion();};



// Isolated engineering composition. Source compiler, paths, positions and normals retained.
const studyEnabled=false;function applyControlledStudyCamera(){}
const prepareStart=performance.now();while(!metrics.catalogueVersion){if(metrics.error||performance.now()-prepareStart>120000)throw Error(metrics.error||'Startup timed out');await new Promise(r=>setTimeout(r,40));}
const fixedCamera=await Startup.camera;
const recipe={id:'sage-gold-photographic-plate-proof-v1',referenceSHA256:'590017e53a0333ff2d67fd8ffd4c2002f0839fa890293362071adabc7aaca429',plateSHA256:'13b45f47ff0cc33504017a222b12add2c3f04e0143e4497ca5f1cb88b63d562d',sizeMm:[298,212.857],camera:fixedCamera.camera,reflection:{id:'R01',name:'Narrower · Left 2',width:.7,offset:-.012,rotation:[0,0,0],intensity:.6},exposure:.82,environmentIntensity:.6,keyIntensityTotal:3.5,keyPosition:[-.4,.55,.85],faceLinear:[.2573963106,.2983290255,.16],faceRoughness:.34,goldLinear:[.9,.66,.27],goldChromaPreservation:.5,hardware:{metalness:1,roughness:.2,anisotropy:.55,environmentIntensity:1.6},shadowOpacity:.38,geometryAuthority:'Existing MR_TREE298 canonical compiler',scope:'Single candidate recipe shared by all wording; no per-address tuning'};
scene.background=null;renderer.setClearColor(0x000000,0);renderer.toneMappingExposure=recipe.exposure;
applyViewport=function(w,h,ratio){if(B.optimisedStartup&&!B.startupComplete){renderer.setViewport(0,0,w*ratio,h*ratio);}else{renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);}camera.aspect=w/h;camera.fov=fixedCamera.camera.fov;camera.updateProjectionMatrix();};
applyCameraPose=function(){camera.position.fromArray(fixedCamera.camera.position);camera.quaternion.fromArray(fixedCamera.camera.quaternion);camera.fov=fixedCamera.camera.fov;camera.zoom=1;camera.updateProjectionMatrix();camera.updateMatrixWorld();};
let plate,plateDecodeMs=null;
async function ensureLegacyPlate(){if(!plate){const start=performance.now();plate=await Startup.plate;plateDecodeMs=performance.now()-start;}return plate;}
if(!B.deferLegacyPlate)await ensureLegacyPlate();else B.mark('startup.legacyPlate.deferred',{reason:'Lovely-wall compositor binds its own entrance target before every draw'});
const gold=materialFor('MG');B.mark('skipped.superseded.R01');
async function createDisplayLUT(THREE,prepared,B){
 let texture=null,destroyed=false;
 function requireActive(){if(destroyed||B.cancelled)throw Error('Display LUT preparation cancelled');}
 function release(){
  if(destroyed)return;destroyed=true;
  const owned=texture;texture=null;let textureDisposed=false;
  try{owned?.dispose();textureDisposed=!!owned;}
  finally{if(owned?.image)owned.image.data=null;B.mark('lifecycle.destroyedDisplayLUTRelease',{hadTexture:!!owned,textureDisposed,dataReleased:!owned||owned.image?.data===null});}
 }
 B.releaseDestroyedDisplayLUT=release;
 try{
  requireActive();const bytes=await prepared;requireActive();
  texture=new THREE.Data3DTexture(new Uint16Array(bytes),65,65,65);texture.format=THREE.RGBAFormat;texture.type=THREE.HalfFloatType;texture.minFilter=texture.magFilter=THREE.LinearFilter;texture.unpackAlignment=1;texture.needsUpdate=true;
  requireActive();return texture;
 }catch(error){try{release();}catch{}throw error;}
}
const lut=await createDisplayLUT(THREE,Startup.lut,B);if(B.cancelled){B.releaseDestroyedDisplayLUT();throw Error('Display LUT handover cancelled');}
function useDisplay(m,preserve=0){if(m.userData.proofDisplay)return;m.userData.proofDisplay=true;const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{old(s);s.uniforms.referenceAgX={value:lut};s.uniforms.planarCaptureLinear=planarCaptureLinear;s.fragmentShader='#ifndef TONE_MAPPING\nuniform float toneMappingExposure;\n#endif\nuniform bool planarCaptureLinear;\n'+'uniform highp sampler3D referenceAgX;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`if(!planarCaptureLinear){vec3 rgb=max(gl_FragColor.rgb*toneMappingExposure,vec3(0.0));vec3 agx=texture(referenceAgX,((clamp((log2(max(rgb,vec3(.000244140625)))+12.0)/24.0,0.,1.)*64.)+.5)/65.).rgb;float y=dot(rgb,vec3(.2126,.7152,.0722));vec3 chroma=rgb*(dot(agx,vec3(.2126,.7152,.0722))/max(y,.000001));float peak=max(chroma.r,max(chroma.g,chroma.b));chroma/=max(1.,peak);gl_FragColor.rgb=mix(agx,chroma,${preserve.toFixed(2)});}`);};m.customProgramCacheKey=()=>key+'-proof-agx-'+preserve;m.needsUpdate=true;}
const sage=materialFor('SG');sage.color.setRGB(...recipe.faceLinear);sage.specularIntensity=1;sage.ior=1.49;
const priorSage=sage.onBeforeCompile;sage.onBeforeCompile=s=>{priorSage(s);s.fragmentShader=s.fragmentShader.replace('roughnessFactor=mix(0.5,0.18,vCut);','roughnessFactor=mix(0.34,0.16,vCut);');};
useDisplay(sage);useDisplay(gold,recipe.goldChromaPreservation);
// The original wall plane becomes a receiver for actual mesh shadows.
const wall=scene.children.find(m=>m.isMesh&&!m.userData.cataloguePart&&m.receiveShadow);wall.material.dispose();wall.material=new THREE.ShadowMaterial({color:0x443c29,opacity:recipe.shadowOpacity,depthWrite:false});wall.renderOrder=-1;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;light.position.set(...recipe.keyPosition);light.intensity=recipe.keyIntensityTotal/4;light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{near:.01,far:5,left:-.48,right:.48,top:.48,bottom:-.48});light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00001;light.shadow.normalBias=.000025;
for(const off of [[-.06,-.05],[.06,-.05],[.06,.05]]){const l=light.clone();l.position.x+=off[0];l.position.y+=off[1];l.shadow=light.shadow.clone();l.shadow.mapSize.set(2048,2048);scene.add(l);}for(const l of scene.children)if(l.isPointLight)l.intensity=.06;
scene.environmentIntensity=recipe.environmentIntensity;scene.environmentRotation.set(1.57,0,0);
// Existing cap/barrel geometry; add surface coordinates only for the brass BRDF.
const brass=new THREE.MeshPhysicalMaterial({color:new THREE.Color().setRGB(.83,.60,.27),metalness:1,roughness:.2,anisotropy:.55,envMapIntensity:1.6});
brass.onBeforeCompile=s=>{s.vertexShader='varying vec3 vTurnT;varying float vTurnCap;\n'+s.vertexShader;s.fragmentShader='varying vec3 vTurnT;varying float vTurnCap;\n'+s.fragmentShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTurnCap=step(.9,abs(normal.z));vTurnT=normalize(normalMatrix*vec3(-position.y+.00000001,position.x+.00000001,0.));');s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(vTurnCap>.5){material.anisotropyT=normalize(vTurnT);material.anisotropyB=normalize(cross(normal,material.anisotropyT));}');};useDisplay(brass,.25);
function bindMaterials(){for(const m of scene.children.filter(m=>m.userData.cataloguePart)){if(m.userData.catalogueSheet){m.material=materialFor(m.userData.materialRole==='FACE'?'SG':'MG');}else{const p=m.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/.011+.5;uv[i*2+1]=p.getY(i)/.011+.5;}m.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));m.material=brass;}}renderer.shadowMap.needsUpdate=true;}
bindMaterials();resize();applyCameraPose();if(!B.startup){await B.span('compile.intermediateR01',()=>renderer.compileAsync(scene,camera));B.sync('render.intermediateR01',()=>renderer.render(scene,camera));}else B.mark('skipped.compileAndRender.intermediateR01');
const recipeHash=await digest(stable(recipe)),events=[];
const baseCapture=mmeStill.capture;
async function capture({width=1448,height=1086,format='image/png'}={}){
const started=performance.now(),raw=await baseCapture({width,height,format:'image/png'}),compositeStart=performance.now(),bitmap=await createImageBitmap(raw.blob),c=document.createElement('canvas');c.width=width;c.height=height;const g=c.getContext('2d',{colorSpace:'srgb'});g.drawImage(await ensureLegacyPlate(),0,0,width,height);g.drawImage(bitmap,0,0);bitmap.close();const blob=await blobOf(c,format,.92),receipt={...raw.receipt,recipe,recipeHash,plateFile:'background-plate.png',renderLayerBytes:raw.blob.size,compositeAndEncodeMs:performance.now()-compositeStart,totalCaptureMs:performance.now()-started,bytes:blob.size,imageSha256:await digest(await blob.arrayBuffer()),geometryPreserved:true};events.push({operation:'capture',...receipt});return{blob,receipt,renderLayer:raw.blob};}
window.photoProof={ready:true,recipe,recipeHash,sceneReadyMs:performance.now(),get plateDecodeMs(){return plateDecodeMs;},legacyPlateDeferred:!!B.deferLegacyPlate,events,capture,configure:async(number,address)=>{const start=performance.now();await mmeCatalogue.configure({number,address,sizeId:'298'});bindMaterials();applyCameraPose();const result={number,address,totalPrepareMs:performance.now()-start,geometryHash:model.geometryHash};events.push({operation:'configure',...result});return result;},evidence:()=>({recipe,recipeHash,configuration:mmeCatalogue.configuration,geometryHash:model.geometryHash,artifactHash:model.artifactHash,validation:model.validation,fixingCentres:model.fixingCentres,artboard:model.artboard,hardwareCount:metrics.hardwareCount,camera:{position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov},triangles:renderer.info.render.triangles,gpuResourceCounts:renderer.info.memory,heap:performance.memory?{used:performance.memory.usedJSHeapSize,total:performance.memory.totalJSHeapSize,limit:performance.memory.jsHeapSizeLimit}:null,snapshot:mmeViewer.snapshot()})};
metrics.proofReadyMs=performance.now();

// Appendable presentation-only helper. Does not render.
// Exact B1 matrices, original Blender XYZ shared by canonical Three geometry.
const B1_CAMERA_AUTHORITY={"width":1024,"height":1280,"aspect":0.8,"position":[0.26349198818206787,0.029111415147781372,0.6018126606941223],"quaternion":[-0.021961148345850712,0.20785928344349744,0.004667986315040219,0.9779010359711507],"fov":26.649062523781566,"near":0.10000000149011612,"far":1000,"matrixWorld":[0.9135454297065735,0,-0.4067366421222687,0,-0.018259314820170403,0.998991847038269,-0.04101109132170677,0,0.4063265919685364,0.04489222913980484,0.9126244783401489,0,0.26349198818206787,0.029111415147781372,0.6018126606941223,1],"projection":[5.277777671813965,0,0,0,0,4.222222328186035,0,0,-0.00020172446966171265,-0.011593140661716461,-1.0001999139785767,-1,0,0,-0.20002000033855438,0]};
function applyB1CameraPose(renderer,camera) {
  const b=B1_CAMERA_AUTHORITY;
  camera.matrixAutoUpdate=false; camera.matrix.fromArray(b.matrixWorld);
  camera.matrixWorld.copy(camera.matrix); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  camera.position.fromArray(b.position); camera.quaternion.fromArray(b.quaternion);
  camera.fov=b.fov; camera.aspect=b.aspect; camera.near=b.near; camera.far=b.far; camera.zoom=1;
  camera.projectionMatrix.fromArray(b.projection); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.matrixWorldNeedsUpdate=false;
}
function applyB1Viewport(renderer,camera,width=1024,height=1280,pixelRatio=1) {
  if(Math.abs(width/height-B1_CAMERA_AUTHORITY.aspect)>1e-10)throw Error('B1 requires4:5 capture aspect; letterbox other display areas.');
  renderer.setPixelRatio(pixelRatio); renderer.setSize(width,height,false);
  applyB1CameraPose(renderer,camera);
}
// In fixed-opening mode call these after existing resize/configure paths, and
// replace isolated applyCameraPose/applyViewport bindings so they cannot overwrite
// this projection. Do not call camera.updateProjectionMatrix or lookAt afterwards.
// Rendering is deliberately left to the caller.

/* B1 Cycles world adapter; definitions only, no automatic load, render or scene edits.
 * For the current canonical sign axes (+X right, +Y up the sign, +Z front).
 * glossy.hdr.gz MUST be archived bee-gold-glossy-world.hdr (no '-ue').
 * veranda.hdr.gz MUST be original veranda_8k.hdr, or a declared linear box derivative.
 * The glossy bake already contains Mapping(58,0,100 degrees), HSV .85 and strength .55.
 * Keep existing physical material/geometry/display setup outside this helper.
 */
async function createCyclesMasterEnvironment({
  renderer, THREE, RGBELoader,
  glossyURL = '../cycles-assets/glossy.hdr.gz',
  diffuseURL = '../cycles-assets/veranda.hdr.gz',
  glossyWidth = 4096,
  pmremWidth = 2048
}) {
  if (!renderer || !THREE || !RGBELoader) throw Error('Existing renderer and modules are required');
  const fromHalf = THREE.DataUtils.fromHalfFloat, toHalf = THREE.DataUtils.toHalfFloat;

  function halfBox(source, width) {
    const oldWidth = source.width ?? source.image.width;
    const oldHeight = source.height ?? source.image.height;
    const oldData = source.data ?? source.image.data;
    width = Math.min(width, oldWidth);
    if (oldWidth / oldHeight !== 2 || oldWidth % width || width < 256) throw Error('Expected integer-factor 2:1 HDR resample');
    if (!(oldData instanceof Uint16Array)) throw Error('Expected linear half-float HDR data');
    if (width === oldWidth) return {width, height:oldHeight, data:oldData};
    const factor=oldWidth/width, height=width/2, data=new Uint16Array(width*height*4), divisor=factor*factor;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      let r=0,g=0,b=0;
      for(let j=0;j<factor;j++)for(let i=0;i<factor;i++){
        const o=((y*factor+j)*oldWidth+x*factor+i)*4;
        r+=fromHalf(oldData[o]);g+=fromHalf(oldData[o+1]);b+=fromHalf(oldData[o+2]);
      }
      const o=(y*width+x)*4;data[o]=toHalf(r/divisor);data[o+1]=toHalf(g/divisor);data[o+2]=toHalf(b/divisor);data[o+3]=toHalf(1);
    }
    return {width,height,data};
  }
  function texture(sample) {
    const t=new THREE.DataTexture(sample.data,sample.width,sample.height,THREE.RGBAFormat,THREE.HalfFloatType);
    t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;
    t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.flipY=true;t.needsUpdate=true;
    return t;
  }
  async function load(url,width) {
    const kind=url===glossyURL?'glossy':url===diffuseURL?'diffuse':null;
    if(!kind||width!==(kind==='glossy'?4096:2048))throw Error('Approved prepared environment dimensions required');
    const {loadPreparedEnvironment}=await import('/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/prepared-env/load.js');
    const result=await loadPreparedEnvironment(kind,texture);
    if(result.loadedResolution[0]!==width||result.loadedResolution[1]!==width/2)throw Error('Prepared environment size differs from approved recipe');
    return result;
  }

  // Sequential loading avoids two 8192x4096 half-float decode arrays being live together.
  const {preparedTarget}=await import('/product-renderer/mobile-adaptive-v032/resources.mjs');
  let diffuse,glossyTarget,diffuseTarget,transferred=false,environmentDisposed=false;
  try{
  const glossy={"sourceResolution":[8192,4096],"loadedResolution":[4096,2048]},deferShadowSource=B.optimisedStartup&&new URLSearchParams(location.search).has("deferShadowSource");diffuse=B.shadow||deferShadowSource?{"sourceResolution":[8192,4096],"loadedResolution":[2048,1024]}:await load(diffuseURL,pmremWidth);let shadowSourcePromise;
  function discardRawSource(value){const raw=value?.raw;if(raw){value.raw=null;raw.dispose();}}
  function requireActiveShadowSource(){if(B.cancelled||environmentDisposed){discardRawSource(diffuse);throw Error('Scene cancelled');}}
  async function ensureShadowSource(){
    if(B.shadow)throw Error('Fixed shadow must not rebuild environment quadrature');
    requireActiveShadowSource();if(diffuse.raw)return diffuse.raw;
    // Share the in-flight load, but give its result to the environment only
    // while this scene still owns it. Late completion releases its own texture.
    shadowSourcePromise??=B.span('shadow.source.loadOnMiss',async()=>{
      const next=await load(diffuseURL,pmremWidth);
      if(B.cancelled||environmentDisposed){discardRawSource(next);throw Error('Scene cancelled');}
      diffuse=next;return next;
    });
    const request=shadowSourcePromise;
    try{await request;requireActiveShadowSource();return diffuse.raw;}
    finally{if(shadowSourcePromise===request)shadowSourcePromise=null;}
  }
  glossyTarget=await preparedTarget('glossy',THREE,renderer);diffuseTarget=await preparedTarget('diffuse',THREE,renderer);
  if(B.cancelled)throw Error('Scene cancelled');
  if(glossyTarget.width!==diffuseTarget.width||glossyTarget.height!==diffuseTarget.height)throw Error('B1 cubeUV layout mismatch');

  // Source Blender Mapping uses Rz(z)*Ry(y)*Rx(x), not Three Euler XYZ order.
  // Raw Blender latitude-longitude -> Three equirectangular coordinates is Rx(-pi/2).
  // Therefore the original diffuse map is Rx(-pi/2)*Rz(100deg)*Rx(90deg), approximately Ry(100deg).
  const diffuseMatrix=new THREE.Matrix3().setFromMatrix4(
    new THREE.Matrix4().makeRotationX(-Math.PI/2)
      .multiply(new THREE.Matrix4().makeRotationZ(1.7453292608261108))
      .multiply(new THREE.Matrix4().makeRotationX(1.5707963705062866))
  );
  const diffuseChunk=`vec3 getIBLIrradiance( const in vec3 normal ) {
    #ifdef ENVMAP_TYPE_CUBE_UV
      vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
      vec4 envMapColor=textureCubeUV(cyclesMasterDiffuseEnvironment,cyclesMasterDiffuseWorldToMap*worldNormal,1.0);
      return PI*envMapColor.rgb*0.550000011920929;
    #else
      return vec3(0.0);
    #endif
  }`;
  const bound=new WeakMap();
  function bindMaterial(material) {
    if(bound.has(material))return;
    const oldHook=material.onBeforeCompile,oldKey=material.customProgramCacheKey();
    bound.set(material,{hook:oldHook,key:material.customProgramCacheKey,envMap:material.envMap,rotation:material.envMapRotation.clone(),intensity:material.envMapIntensity});
    material.envMap=glossyTarget.texture;
    // Three r180 negates Euler components when filling envMapRotation. This yields Rx(-pi/2).
    material.envMapRotation.set(Math.PI/2,0,0);
    material.envMapIntensity=1; // .55 is already in archived glossy radiance; never apply it twice.
    material.onBeforeCompile=function(shader,...args){
      oldHook.call(this,shader,...args);
      shader.uniforms.cyclesMasterDiffuseEnvironment={value:diffuseTarget.texture};
      shader.uniforms.cyclesMasterDiffuseWorldToMap={value:diffuseMatrix};
      let fragment=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment);
      const pattern=/vec3\s+getIBLIrradiance\s*\(\s*const in vec3 normal\s*\)\s*\{[\s\S]*?\n\s*\}/g;
      if((fragment.match(pattern)||[]).length!==1)throw Error('B1 diffuse hook must replace exactly one getIBLIrradiance');
      fragment=fragment.replace(pattern,diffuseChunk);
      shader.fragmentShader='uniform sampler2D cyclesMasterDiffuseEnvironment;\nuniform mat3 cyclesMasterDiffuseWorldToMap;\n'+fragment;
    };
    material.customProgramCacheKey=()=>oldKey+'-cycles-b1-split-world-v1';material.needsUpdate=true;
  }
  function restoreMaterial(material){
    const old=bound.get(material);if(!old)return;
    material.onBeforeCompile=old.hook;material.customProgramCacheKey=old.key;material.envMap=old.envMap;
    material.envMapRotation.copy(old.rotation);material.envMapIntensity=old.intensity;material.needsUpdate=true;bound.delete(material);
  }
  const environment={
    get rawGlossy(){throw Error('Retired raw gold environment was requested outside the locked live renderer');},ensureShadowSource,get rawDiffuse(){if(!B.shadow&&diffuse.raw)return diffuse.raw;throw Error('Fixed shadow must not rebuild environment quadrature');},glossyPMREM:glossyTarget.texture,diffusePMREM:diffuseTarget.texture,
    diffuseWorldToMap:diffuseMatrix,bindMaterial,restoreMaterial,
    evidence:{id:'cycles-b1-active-world',sourceGlossySHA256:'ae02062a40511d07df8a8c3d4bf116f067302beaf0f9ad13f20c76ea60c23aae',sourceDiffuseSHA256:'e841ebb8c74d546cce7e274e28b7260a6f83737ffb46fafa74b4cf3aaab31412',glossySourceResolution:glossy.sourceResolution,glossyRawResolution:glossy.loadedResolution,diffuseSourceResolution:diffuse.sourceResolution,diffuseRawResolution:diffuse.loadedResolution,pmrem:[glossyTarget.width,glossyTarget.height],radianceIntensity:1,diffuseStrength:.550000011920929,glossyMappingAlreadyBaked:true,glossyHSVAlreadyBaked:true,resample:'Integer linear-radiance box average; half-float storage; no display transform',worldAxes:'Existing canonical Blender sign axes, not rotated glTF interchange axes'},
    dispose(){if(environmentDisposed)return;environmentDisposed=true;shadowSourcePromise=null;try{glossyTarget.dispose();}finally{try{diffuseTarget.dispose();}finally{discardRawSource(diffuse);}}}
  };
  transferred=true;return environment;
  }finally{
    // Only a returned environment owns these resources. Failed initialization
    // must release every partial acquisition, even if another disposal throws.
    if(!transferred){try{glossyTarget?.dispose();}finally{try{diffuseTarget?.dispose();}finally{diffuse?.raw?.dispose();}}}
  }
}

// Presentation-only attribute derivation. No positions, normals, indices,
// transforms or canonical paths are modified. No distance threshold is used.
// Classes: 0 front planar face;1 rear planar face;2 exterior perimeter;
//3 aperture/fixing-hole wall. Pass the existing solid-cached.mjs region function.
function classifyCanonicalSurfaces(model,canonicalGeometry,regionFunction){
 const g=canonicalGeometry;
 if(g.coordinateUnit!=='MICROMETRE')throw Error('Expected canonical micrometres');
 const pointKey=(x,y)=>`${Object.is(x,-0)?0:x},${Object.is(y,-0)?0:y}`;
 const edgeKey=(a,b)=>a<b?`${a}|${b}`:`${b}|${a}`;
 const makeOuterEdges=role=>{
  const paths=g.paths.filter(p=>p.role===role);
  if(paths.length!==1)throw Error('Bounded Bee classifier requires exactly one canonical outer path');
  const polygons=regionFunction(paths[0].svgPathData);
  if(polygons.length!==1)throw Error('Expected one connected canonical outline');
  // Identical coordinate conversion and adjacent duplicate removal to gpuRing.
  const points=[];
  for(const [x,y]of polygons[0][0].slice(0,-1)){
   const k=pointKey(Math.fround((x-g.artboardUm.width/2)/1e6),Math.fround((g.artboardUm.height/2-y)/1e6));
   if(!points.length||points.at(-1)!==k)points.push(k);
  }
  if(points.length>1&&points[0]===points.at(-1))points.pop();
  return new Set(points.map((p,i)=>edgeKey(p,points[(i+1)%points.length])));
 };
 return model.components.map(c=>{
  const role=c.name==='Backing'&&g.paths.some(p=>p.role==='BACK_BOARD')?'BACK_BOARD':'SIGN_BODY';
  const outerEdges=makeOuterEdges(role),used=new Set(),p=c.positions,n=c.normals;
  if(c.indices)throw Error('Bounded retained nonindexed mesh expected');
  if(p.length!==n.length||p.length%9)throw Error('Invalid triangle arrays');
  const attribute=new Float32Array(p.length/3),counts=[0,0,0,0];
  for(let t=0;t<p.length;t+=9){
   const nz=n[t+2];let classification;
   if(n[t+5]!==nz||n[t+8]!==nz)throw Error('Triangle has mixed normal classes');
   if(nz===1)classification=0;
   else if(nz===-1)classification=1;
   else if(nz===0){
    const points=[...new Set([0,3,6].map(o=>pointKey(p[t+o],p[t+o+1])))];
    if(points.length!==2)throw Error('Sidewall triangle does not have exactly two canonical XY endpoints');
    const key=edgeKey(points[0],points[1]);
    classification=outerEdges.has(key)?2:3;
    if(classification===2)used.add(key);
   }else throw Error('Unexpected canonical normal; no threshold classification permitted');
   attribute[t/3]=attribute[t/3+1]=attribute[t/3+2]=classification;
   counts[classification]++;
  }
  if(used.size!==outerEdges.size||counts[2]!==outerEdges.size*2)throw Error('Exact canonical exterior edge coverage failed; do not guess an inside/outside threshold');
  return{name:c.name,attribute,attributeName:'canonicalSurfaceClass',classes:{front:0,rear:1,exteriorSidewall:2,apertureOrFixingSidewall:3},triangleCounts:{front:counts[0],rear:counts[1],exteriorSidewall:counts[2],apertureOrFixingSidewall:counts[3]},canonicalOuterEdges:outerEdges.size,exactOuterEdgesMatched:used.size,method:'Exact float32 edge-key membership against the unmodified canonical outer region; every exterior segment matched exactly twice. Exact normal.z values distinguish planar and side faces.'};
 });
}

// One source-driven B1 translation on the existing isolated Three renderer.
import {RectAreaLightUniformsLib} from '/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/vendor/RectAreaLightUniformsLib.js';
import {canonicalBrowserGeometry} from '/product-renderer/mobile-adaptive-v032/resources.mjs';
import {region} from './retained-region-only.mjs';
mmeStill.setPaused(true);
const masterRecipe=await Startup.recipe;
const masterState={mode:'current',events:[],source:masterRecipe.master,limitations:['LTC rectangular direct lights use a declared relative-radiance conversion.','Direct area-light wall visibility uses nine averaged source-position shadow samples; no Cycles indirect bounce or full shadow-catcher ratio.','Source microscopic noise and substrate transmission are not reproduced.','Existing AgX65 LUT is a sampled approximation.'],sampling:{final:[1024,1280],native:[1536,1920],ratio:1.5},fixture:'Both comparisons use exact B1 camera, B1 clean plate, canonical Bee57/210. Current means retained C1 appearance recipe on that common fixture; original C1 Goshawk image is unchanged.'};
applyViewport=function(w,h,ratio){if(B.optimisedStartup&&!B.startupComplete){renderer.setViewport(0,0,w*ratio,h*ratio);}else{renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);}applyB1CameraPose(renderer,camera);};
applyCameraPose=function(){applyB1CameraPose(renderer,camera);};
applyCameraPose();
let cyclesEnv,masterSage,masterGold,masterBrass,classes=[];
// The returned prepared targets belong to this scene until terminal destruction.
B.releaseDestroyedCyclesEnvironment=()=>{const owned=cyclesEnv;cyclesEnv=null;owned?.dispose();};
async function geometryEvidence(){const all=[];for(const m of scene.children.filter(m=>m.userData.cataloguePart)){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;all.push({name:m.name,position:m.position.toArray(),vertices:p.count,positionSHA256:await digest(p.array),normalSHA256:await digest(n.array),indexSHA256:m.geometry.index?await digest(m.geometry.index.array):null});}return all;}
async function bindMaster(){const c=await canonicalBrowserGeometry(mmeCatalogue.configuration);if(c.geometry.geometryHash!==model.geometryHash)throw Error('Canonical geometry mismatch during material classification');classes=classifyCanonicalSurfaces(model,c.geometry,await edgeRegionsForModel(model,region));for(const m of scene.children.filter(m=>m.userData.cataloguePart)){if(m.userData.catalogueSheet){const a=classes.find(c=>c.name===m.name);if(!a)throw Error('Missing canonical surface class');m.geometry.setAttribute(a.attributeName,new THREE.BufferAttribute(a.attribute,1));m.material=m.userData.materialRole==='FACE'?masterSage:masterGold;}else{const p=m.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/.011+.5;uv[2*i+1]=p.getY(i)/.011+.5;}m.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));m.material=masterBrass;}}renderer.shadowMap.needsUpdate=true;}
function classShader(shader){shader.vertexShader='attribute float canonicalSurfaceClass;varying float vSurface;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSurface=canonicalSurfaceClass;');shader.fragmentShader='varying float vSurface;\n'+shader.fragmentShader;}
async function translateMaster(){
 if(masterState.mode!=='current')throw Error('Translation can be selected once');
 const start=performance.now();const before=await geometryEvidence();
 cyclesEnv=await B.span('environment.prepared.total',()=>createCyclesMasterEnvironment({renderer,THREE,RGBELoader}));
 if(B.cancelled){B.releaseDestroyedCyclesEnvironment();throw Error('Scene cancelled');}
 RectAreaLightUniformsLib.init();
 masterSage=new THREE.MeshPhysicalMaterial({color:new THREE.Color().setRGB(.25739631056785583,.29832902550697327,.12208651751279831),metalness:0,roughness:.5,ior:1.49,specularIntensity:.4,clearcoat:.18,clearcoatRoughness:.03});
 masterSage.onBeforeCompile=s=>{classShader(s);s.uniforms.cutWallSpecular=cutWallSpecular;s.fragmentShader="uniform float cutWallSpecular;\n"+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat outsideWall=1.0-step(0.1,abs(vSurface-2.0));float innerWall=step(2.5,vSurface);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14731900394,.18731667101,.07828831673),outsideWall);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.5,.22,outsideWall),.12,innerWall);');s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',THREE.ShaderChunk.lights_physical_fragment.replace('float specularIntensityFactor = specularIntensity;','float specularIntensityFactor = mix(.4,mix(1.0,cutWallSpecular,innerWall),step(1.5,vSurface));')+'\nmaterial.clearcoat=.18*innerWall;material.clearcoatRoughness=.03;');};masterSage.customProgramCacheKey=()=> 'd1-cut-wall-specular-v1';
 masterGold=new THREE.MeshPhysicalMaterial({color:new THREE.Color().setRGB(...WARM_GOLD_REVIEW.expectedRGB),metalness:1,roughness:.009,ior:1.49,clearcoat:.32,clearcoatRoughness:.009});
 masterGold.onBeforeCompile=s=>{classShader(s);s.uniforms.masterSharp={value:cyclesEnv.rawGlossy};s.fragmentShader='uniform sampler2D masterSharp;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat coated=1.0-step(.1,abs(vSurface));diffuseColor.rgb=mix(vec3(.33,.23,.075),diffuseColor.rgb,coated);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.11,.009,coated);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=coated;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.roughness=mix(.11,.009,coated)+geometryRoughness;material.clearcoat=mix(.4,.32,coated);material.clearcoatRoughness=mix(.055,.009,coated);');s.fragmentShader=s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );','vec3 d=normalize(envMapRotation*reflectVec);vec2 sourceUV=vec2(atan(d.z,d.x)*0.159154943+0.5,asin(clamp(d.y,-1.0,1.0))*0.318309886+0.5);vec4 envMapColor=mix(textureCubeUV(envMap,d,roughness),texture2D(masterSharp,sourceUV),1.0-step(.1,abs(vSurface)));'));};masterGold.customProgramCacheKey=()=> 'b1-source-gold-v1';
 masterBrass=new THREE.MeshPhysicalMaterial({color:new THREE.Color().setRGB(.58701634407,.47699978948,.24286681414),metalness:1,roughness:.25,ior:1.49,anisotropy:.7});
 masterBrass.onBeforeCompile=s=>{s.vertexShader='varying vec3 vTurnT;varying float vTurnCap;\n'+s.vertexShader;s.fragmentShader='varying vec3 vTurnT;varying float vTurnCap;\n'+s.fragmentShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTurnCap=step(.9,abs(normal.z));vTurnT=normalize(normalMatrix*vec3(-position.y+.00000001,position.x+.00000001,0.));');s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(vTurnCap>.5){material.anisotropyT=normalize(vTurnT);material.anisotropyB=normalize(cross(normal,material.anisotropyT));}');};masterBrass.customProgramCacheKey=()=> 'b1-source-brass-v1';
 for(const m of [masterSage,masterGold,masterBrass]){useDisplay(m,0);cyclesEnv.bindMaterial(m);}
 installZeroClearcoatSampleGuard({THREE,material:masterSage,control:zeroClearcoatControl});
 const lockedEnvironment=await loadHDRI({THREE,renderer,id:'white_studio_06'});
 masterGold.envMap=lockedEnvironment.pmrem;masterGold.envMapRotation.set(0,Math.PI,0);
 for(const l of [...scene.children])if(l.isLight){scene.remove(l);l.shadow?.map?.dispose();}
 for(const def of masterRecipe.lights){const area=new THREE.RectAreaLight(new THREE.Color().setRGB(...def.colorLinear),def.threeRadianceNumericConvention,def.widthMetres,def.heightMetres);area.name=def.name;area.matrixAutoUpdate=false;area.matrix.set(...def.matrixWorldRows.flat());scene.add(area);}
 // Averaged direct visibility from source key rectangle. Only a disclosed wall-shadow approximation.
 const key=masterRecipe.lights[1],mat=new THREE.Matrix4().set(...key.matrixWorldRows.flat());
 for(const u of [-1/3,0,1/3])for(const v of [-1/3,0,1/3]){const s=new THREE.SpotLight(0xffffff,0);s.name='B1 key rectangle visibility sample';s.position.copy(new THREE.Vector3(u*key.widthMetres,v*key.heightMetres,0).applyMatrix4(mat));s.target.position.set(0,0,0);s.angle=.42;s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.camera.near=.1;s.shadow.camera.far=3;s.shadow.bias=-.00001;s.shadow.normalBias=.000025;scene.add(s,s.target);}
 wall.material=new THREE.ShadowMaterial({color:0x000000,opacity:.38,depthWrite:false});wall.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <shadowmask_pars_fragment>',THREE.ShaderChunk.shadowmask_pars_fragment.replace('float shadow = 1.0;','float shadow = 0.0;').replaceAll('shadow *=','shadow +=').replace('return shadow;','return shadow / 9.0;'));};wall.material.customProgramCacheKey=()=> 'b1-source-rectangle-visibility-average9';
 renderer.toneMappingExposure=masterRecipe.display.linearExposureMultiplier;scene.environmentIntensity=1;
 await bindMaster();applyCameraPose();const after=await geometryEvidence();if(stable(before)!==stable(after))throw Error('Geometry changed during translation');
 masterState.mode='updated';masterState.environment=cyclesEnv.evidence;masterState.translationSoftwareMs=performance.now()-start;masterState.geometryPreserved=true;masterState.events.push({operation:'translate',softwareElapsedMs:masterState.translationSoftwareMs});return masterState;
}
async function captureMaster(){const start=performance.now(),raw=await baseCapture({width:1536,height:1920,format:'image/png'});const bm=await createImageBitmap(raw.blob),c=document.createElement('canvas');c.width=1024;c.height=1280;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bm,0,0,1024,1280);bm.close();const layer=await blobOf(c,'image/png');
 const render=g.getImageData(0,0,1024,1280);g.clearRect(0,0,1024,1280);g.drawImage(await ensureLegacyPlate(),0,0,1024,1280);const bg=g.getImageData(0,0,1024,1280);const linear=x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4),srgb=x=>x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055;const table=Float64Array.from({length:256},(_,i)=>linear(i/255));
 for(let i=0;i<bg.data.length;i+=4){const a=render.data[i+3]/255;for(let k=0;k<3;k++)bg.data[i+k]=Math.round(255*srgb(table[render.data[i+k]]*a+table[bg.data[i+k]]*(1-a)));bg.data[i+3]=255;}g.putImageData(bg,0,0);const blob=await blobOf(c,'image/png');const gl=renderer.getContext();return{blob,layer,native:raw.blob,receipt:{sourceRenderReceipt:raw.receipt,mode:masterState.mode,sourceMasterSHA256:masterRecipe.master.sha256,fixture:masterState.fixture,finalSize:[1024,1280],sampling:masterState.sampling,aaSamples:gl.getParameter(gl.SAMPLES),geometry:await geometryEvidence(),configuration:mmeCatalogue.configuration,geometryHash:model.geometryHash,softwareCaptureMs:performance.now()-start,imageSHA256:await digest(await blob.arrayBuffer()),gpu:metrics.gpuRenderer,limitations:masterState.limitations}};}
window.cyclesMatch={ready:true,state:masterState,capture:captureMaster,translate:translateMaster,configure:async(number,address)=>{if(masterState.mode!=='updated')throw Error('Same updated recipe required');const start=performance.now();await mmeCatalogue.configure({number,address});mmeStill.setPaused(true);await bindMaster();applyCameraPose();const evidence={operation:'personalise',number,address,geometryHash:model.geometryHash,softwareElapsedMs:performance.now()-start};masterState.events.push(evidence);return evidence;},audit:async()=>({...masterState,camera:B1_CAMERA_AUTHORITY,sourceRecipe:masterRecipe,geometry:await geometryEvidence(),geometryHash:model.geometryHash,configuration:mmeCatalogue.configuration,classes:classes.map(({attribute,...rest})=>rest),snapshot:mmeViewer.snapshot()})};

// Wall-only, cached differential irradiance. No target photograph or target mask is an input.
function createFullVisibilityCatcher({THREE,renderer,scene,camera,wall,cyclesEnv,masterRecipe,getModel}) {
 const ShadowCache=B.shadow?PinnedShadowCache:ExactShadowCache;
 const floatSampling=createFloatShadowSampling(THREE,renderer);B.floatSampling=floatSampling.evidence;
 const span=new THREE.Vector2(.40,.36),centre=new THREE.Vector2(0,-.05),size=1024;
 const settings={environmentDirections:256,environmentQuadrature:16384,areaSamples:{key:128,sky:64,down:32},mapSize:[size,size],mapSpanMetres:span.toArray(),visibilityMSAA:4,cutoffMetres:null,opacityMultiplier:null,method:'Union of actual projected canonical mesh triangles; RGB source-weighted visibility ratio, all source rectangles plus diffuse HDR; cached per geometry/source state'};
 let jobs=[],index=0,evidence=null,resources=[],maskTarget,sumTarget,ratioTarget,projectionScene,quadScene,ratioScene,projectionMaterial,sumMaterial,ratioMaterial,screenMaterial,quad,cacheKey=null;
 const luma=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722;
 const fullscreenVertex=`precision highp float; in vec3 position; out vec2 uv; void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
 const makeMaterial=(v,f,uniforms={})=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:v,fragmentShader:floatSampling.fragment(f),uniforms,depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
 const target=(type=THREE.FloatType,extra={})=>new THREE.WebGLRenderTarget(size,size,{type,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:false,stencilBuffer:false,minFilter:floatSampling.filter(type),magFilter:floatSampling.filter(type),...extra});
 function preserve(){return{target:renderer.getRenderTarget(),clear:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha(),autoClear:renderer.autoClear,shadows:renderer.shadowMap.autoUpdate,shadowNeeds:renderer.shadowMap.needsUpdate,tone:renderer.toneMapping,color:renderer.outputColorSpace};}
 function restore(s){renderer.setRenderTarget(s.target);renderer.setClearColor(s.clear,s.alpha);renderer.autoClear=s.autoClear;renderer.shadowMap.autoUpdate=s.shadows;renderer.shadowMap.needsUpdate=s.shadowNeeds;renderer.toneMapping=s.tone;renderer.outputColorSpace=s.color;}
 function sourceEnvironment(){
  const tex=cyclesEnv.rawDiffuse,{data,width,height}=tex.image,half=data instanceof Uint16Array,matrix=cyclesEnv.diffuseWorldToMap;
  const read=(x,y,k)=>{const t=data[(Math.min(height-1,Math.max(0,y))*width+((x%width)+width)%width)*4+k];return half?THREE.DataUtils.fromHalfFloat(t):t;};
  const lookup=v=>{const u=.5+Math.atan2(v.z,v.x)/(2*Math.PI),t=.5+Math.asin(Math.max(-1,Math.min(1,v.y)))/Math.PI,x=u*width-.5,y=(tex.flipY?1-t:t)*height-.5,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;return[0,1,2].map(k=>((read(ix,iy,k)*(1-fx)+read(ix+1,iy,k)*fx)*(1-fy)+(read(ix,iy+1,k)*(1-fx)+read(ix+1,iy+1,k)*fx)*fy)*masterRecipe.world.diffuse.strength);};
  const n=settings.environmentQuadrature,entries=[],sum=[0,0,0];let cumulative=0;
  for(let i=0;i<n;i++){const r=Math.sqrt((i+.5)/n),phi=i*Math.PI*(3-Math.sqrt(5)),d=new THREE.Vector3(r*Math.cos(phi),r*Math.sin(phi),Math.sqrt(1-r*r)),rgb=lookup(d.clone().applyMatrix3(matrix).normalize()).map(x=>x*Math.PI/n),weight=luma(rgb);cumulative+=weight;rgb.forEach((x,k)=>sum[k]+=x);entries.push({d,rgb,weight,cdf:cumulative});}
  let at=0;const selected=[];
  for(let j=0;j<settings.environmentDirections;j++){const q=(j+.5)/settings.environmentDirections*cumulative;while(entries[at].cdf<q)at++;const e=entries[at];selected.push({kind:0,p:e.d.toArray(),normal:[0,0,0],energy:e.rgb.map(x=>x/e.weight*cumulative/settings.environmentDirections),source:'B1 diffuse HDR'});}
  // Preserve the exact unoccluded RGB quadrature integral after luminance importance selection.
  const selectedSum=[0,0,0];selected.forEach(s=>s.energy.forEach((x,k)=>selectedSum[k]+=x));selected.forEach(s=>s.energy=s.energy.map((x,k)=>x*sum[k]/selectedSum[k]));
  return{jobs:selected,evidence:{irradianceRGB:sum,irradianceLuminance:luma(sum),quadrature:n,importanceSamples:selected.length,distribution:'Deterministic cosine-hemisphere quadrature, stratified luminance importance resampling; RGB integral conserved',strength:masterRecipe.world.diffuse.strength,sourceResolution:[width,height],flipY:tex.flipY,matrix:matrix.toArray()}};
 }
 function radicalInverse(i){let v=0,f=.5;while(i){v+=f*(i&1);i>>=1;f*=.5;}return v;}
 function sourceRectangles(){const result=[];for(const def of masterRecipe.lights){const count=def.name.includes('large neutral')?settings.areaSamples.key:def.name.includes('sky bounce')?settings.areaSamples.sky:settings.areaSamples.down;
  const matrix=new THREE.Matrix4().set(...def.matrixWorldRows.flat()),normal=new THREE.Vector3(0,0,-1).transformDirection(matrix),energy=def.colorLinear.map(x=>x*def.threeRadianceNumericConvention*def.widthMetres*def.heightMetres/count);
  for(let i=0;i<count;i++){const u=(i+.5)/count,v=(radicalInverse(i)+.5/count)%1,p=new THREE.Vector3((u-.5)*def.widthMetres,(v-.5)*def.heightMetres,0).applyMatrix4(matrix);result.push({kind:1,p:p.toArray(),normal:normal.toArray(),energy,source:def.name});}
 }return result;}
 function createReceiver(texture){
  screenMaterial=makeMaterial(`precision highp float;uniform mat4 modelMatrix;uniform mat4 viewMatrix;uniform mat4 projectionMatrix;in vec3 position;out vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,`precision highp float;uniform sampler2D ratioMap;uniform vec2 span;uniform vec2 centre;uniform float wallMinX;in vec3 world;out vec4 ratio;void main(){vec2 uv=(world.xy-centre)/span+.5;bool inside=world.x>=wallMinX&&uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.;ratio=inside?texture(ratioMap,uv):vec4(1.);}`,{ratioMap:{value:texture},span:{value:span},centre:{value:centre},wallMinX:{value:masterRecipe.shadow.sourceReceiver.boundsMetres[0][0]}});
  ratioScene=new THREE.Scene();const receiver=new THREE.Mesh(wall.geometry,screenMaterial);receiver.matrixAutoUpdate=false;receiver.matrix.copy(wall.matrixWorld);receiver.frustumCulled=false;ratioScene.add(receiver);
 }
 function beginOriginal(){
  if(resources.length)throw Error('Only one correction preparation is permitted');
  floatSampling.assertSupported();
  floatSampling.enableExtensions();
  renderer.extensions.get('EXT_float_blend');const env=sourceEnvironment();jobs=[...env.jobs,...sourceRectangles()];
  scene.updateMatrixWorld(true);projectionScene=new THREE.Scene();projectionMaterial=makeMaterial(`precision highp float;uniform mat4 modelMatrix;uniform vec3 source;uniform int sourceKind;uniform vec2 span;uniform vec2 centre;in vec3 position;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float w;vec2 q;if(sourceKind==0){w=source.z;q=p.xy*source.z-p.z*source.xy;}else{w=source.z-p.z;q=source.z*p.xy-p.z*source.xy;}gl_Position=vec4(2.*(q-centre*w)/span,0.,w);}`,`precision highp float;out vec4 color;void main(){color=vec4(1.);}`,{source:{value:new THREE.Vector3()},sourceKind:{value:0},span:{value:span},centre:{value:centre}});
  const meshes=scene.children.filter(m=>m.isMesh&&m.userData.cataloguePart&&m.visible);
  for(const m of meshes){const proxy=new THREE.Mesh(m.geometry,projectionMaterial);proxy.matrixAutoUpdate=false;proxy.matrix.copy(m.matrixWorld);proxy.frustumCulled=false;projectionScene.add(proxy);}
  maskTarget=target(THREE.UnsignedByteType,{samples:4});sumTarget=target(THREE.FloatType,{count:2});ratioTarget=target();
  sumMaterial=makeMaterial(fullscreenVertex,`precision highp float;uniform sampler2D mask;uniform vec3 source;uniform vec3 emitterNormal;uniform vec3 energy;uniform int sourceKind;uniform vec2 span;uniform vec2 centre;in vec2 uv;layout(location=0) out vec4 blocked;layout(location=1) out vec4 unoccluded;void main(){vec3 e=energy;if(sourceKind==1){vec3 delta=source-vec3((uv-.5)*span+centre,0.);float d2=max(dot(delta,delta),1e-12);vec3 d=delta*inversesqrt(d2);e*=max(d.z,0.)*max(dot(emitterNormal,-d),0.)/d2;}blocked=vec4(e*texture(mask,uv).r,0.);unoccluded=vec4(e,0.);}`,{mask:{value:maskTarget.texture},source:{value:new THREE.Vector3()},emitterNormal:{value:new THREE.Vector3()},energy:{value:new THREE.Vector3()},sourceKind:{value:0},span:{value:span},centre:{value:centre}});
  Object.assign(sumMaterial,{transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquationAlpha:THREE.AddEquation,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor});
  quadScene=new THREE.Scene();quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),sumMaterial);quad.frustumCulled=false;quadScene.add(quad);
  ratioMaterial=makeMaterial(fullscreenVertex,`precision highp float;uniform sampler2D blocked;uniform sampler2D fullEnergy;in vec2 uv;out vec4 ratio;void main(){vec3 total=texture(fullEnergy,uv).rgb;ratio=vec4(clamp((total-texture(blocked,uv).rgb)/max(total,vec3(1e-7)),0.,1.),1.);}`,{blocked:{value:sumTarget.textures[0]},fullEnergy:{value:sumTarget.textures[1]}});
  createReceiver(ratioTarget.texture);
  resources=[projectionMaterial,maskTarget,sumTarget,ratioTarget,sumMaterial,ratioMaterial,screenMaterial,quad.geometry];
  const old=preserve();try{renderer.autoClear=false;renderer.setRenderTarget(sumTarget);renderer.setClearColor(0,0);renderer.clear();}finally{restore(old)}
  cacheKey=getModel().geometryHash+'|B1-source-visibility-v1';evidence={...settings,floatSampling:floatSampling.evidence,environment:env.evidence,totalVisibilityPasses:jobs.length,meshInputs:meshes.map(m=>({name:m.name,geometryUUID:m.geometry.uuid,triangleCount:m.geometry.index?m.geometry.index.count/3:m.geometry.attributes.position.count/3,matrixWorld:m.matrixWorld.toArray()})),cacheKey,receiverWorldZ:0,receiverMinX:masterRecipe.shadow.sourceReceiver.boundsMetres[0][0],geometryHash:getModel().geometryHash,sourceMasterSHA256:masterRecipe.master.sha256,targetShadowUsedAsInput:false,triangleUnion:'Opaque white coverage per sample; overlap counted once. Homogeneous w clips point-source vertices beyond the source.',limitations:['Direct visibility only: no secondary wall/sign bounce, wall specular BRDF or Cycles full path transport.','Finite angular/spatial quadrature; no distance cutoff, artist opacity or post-blur.','Environment and emitter visibility is cached preparation work, not per-frame path tracing. Hardware/mobile timings unverified.']};return{total:jobs.length,evidence};
 }
 function batch(count=16){if(cacheHit)return{completed:evidence.totalVisibilityPasses,total:evidence.totalVisibilityPasses,softwareElapsedMs:0};const old=preserve(),start=performance.now();try{renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;for(let end=Math.min(jobs.length,index+count);index<end;index++){const s=jobs[index];projectionMaterial.uniforms.source.value.fromArray(s.p);projectionMaterial.uniforms.sourceKind.value=s.kind;renderer.setRenderTarget(maskTarget);renderer.setClearColor(0,0);renderer.clear();renderer.render(projectionScene,camera);const u=sumMaterial.uniforms;u.source.value.fromArray(s.p);u.emitterNormal.value.fromArray(s.normal);u.energy.value.fromArray(s.energy);u.sourceKind.value=s.kind;quad.material=sumMaterial;renderer.setRenderTarget(sumTarget);renderer.render(quadScene,camera);}return{completed:index,total:jobs.length,softwareElapsedMs:performance.now()-start};}finally{restore(old)}}
 async function finishOriginal(){if(index!==jobs.length)throw Error('Visibility preparation incomplete');const old=preserve();try{renderer.autoClear=false;quad.material=ratioMaterial;renderer.setRenderTarget(ratioTarget);renderer.render(quadScene,camera);if(B.optimisedStartup&&B.asyncShadowWait===true)await B.span('shadow.gpuCompletionWait',()=>waitForGPU(renderer.getContext(),{cancelled:()=>!!B.cancelled}));const pixels=new Float32Array(size*size*4);B.sync('shadow.readback',()=>renderer.readRenderTargetPixels(ratioTarget,0,0,size,size,pixels));exactPixels=pixels;let min=1,max=0;for(let i=0;i<pixels.length;i+=4)for(let k=0;k<3;k++){const v=pixels[i+k];if(!Number.isFinite(v)||v<0||v>1)throw Error('Invalid RGB ratio');min=Math.min(min,v);max=Math.max(max,v);}if(min>.9||max<.99)throw Error('Visibility must contain both occlusion and unoccluded wall');evidence.ratioRange=[min,max];evidence.allRGBFiniteAndBounded=true;evidence.floatLinearAndBlendSupported=floatSampling.evidence.hardwareLinear&&floatSampling.evidence.blend;evidence.compatibleFloatSampling=true;return evidence;}finally{restore(old)}}
 function cameraRatio(width,height){if(index!==jobs.length||!cacheKey||cacheKey!==getModel().geometryHash+'|B1-source-visibility-v1')throw Error('Missing or stale geometry shadow; rebuild required');const rt=new THREE.WebGLRenderTarget(width,height,{type:THREE.FloatType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:false,stencilBuffer:false}),old=preserve();try{renderer.autoClear=false;renderer.setRenderTarget(rt);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(ratioScene,camera);const pixels=new Float32Array(width*height*4);renderer.readRenderTargetPixels(rt,0,0,width,height,pixels);return pixels;}finally{restore(old);rt.dispose()}}
 function invalidate(){B.exportPreparedShadow=null;exactDescriptor=null;exactPixels=null;restoredRatio=null;cacheIdentity=null;cacheHit=false;for(const r of resources)r.dispose();projectionScene?.clear();quadScene?.clear();ratioScene?.clear();resources=[];jobs=[];index=0;cacheKey=null;evidence=null;}

 let exactPixels=null,restoredRatio=null,cacheIdentity=null,cacheHit=false,exactDescriptor=null;
 async function begin(){
  if(!B.shadow&&!B.optimisedStartup){B.cache={enabled:false,status:'disabled'};return B.sync('shadow.setup',()=>beginOriginal());}
  if(resources.length)throw Error('Only one correction preparation is permitted');
  for(const name of ['colour','blend','hardwareLinear','explicitInterpolation'])B.mark('shadow.capability.'+name+'.'+(floatSampling.evidence[name]?'supported':'missing'));
  floatSampling.assertSupported({accumulation:false});floatSampling.enableExtensions();
  // Match the original descriptor's world matrices BEFORE looking up the cache.
  scene.updateMatrixWorld(true);
  try{
   const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
   const descriptor={schema:'mme-exact-shadow-v1',build:{revision:'adaptive-shadow-exact-v1'},settings,geometry:await geometryEvidence(),geometryHash:getModel().geometryHash,
    meshes:scene.children.filter(m=>m.isMesh&&m.userData.cataloguePart&&m.visible).map(m=>({name:m.name,matrix:m.matrixWorld.toArray(),drawRange:m.geometry.drawRange})),
    wallMatrix:wall.matrixWorld.toArray(),recipe:masterRecipe,environment:cyclesEnv.evidence,
    floatSampling:floatSampling.evidence,device:{userAgent:navigator.userAgent,vendor:gl.getParameter(debug?debug.UNMASKED_VENDOR_WEBGL:gl.VENDOR),renderer:gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER),version:gl.getParameter(gl.VERSION),shadingLanguage:gl.getParameter(gl.SHADING_LANGUAGE_VERSION),attributes:gl.getContextAttributes(),extensions:gl.getSupportedExtensions().sort()}};

   if(new URLSearchParams(location.search).has('shadowEnvelopeAudit')){
    const {closedBackingProof}=await import('./closed-backing-proof.mjs');
    const proof=await B.span('shadow.envelope.proof',()=>closedBackingProof(getModel(),scene.children.filter(m=>m.isMesh&&m.userData.cataloguePart&&m.visible)));
    // Receiver is z=0. The unchanged source integrator weights area rays by max(d.z,0); environment rays are cosine-hemisphere +Z. Emitters need not be beyond the front sheet.
    if(proof.eligible)proof.rayDomain='Unchanged receiver-outward hemisphere; no light or shadow algorithm modification';
    B.shadowEnvelopeDiagnostic={proof,descriptor};
    B.proveValidatedModel=async (other,inputConfiguration)=>{
     if(!proof.eligible||other.fixing!==getModel().fixing||other.components.length!==2)throw Error('Unsupported comparison construction');
     const canonical=await canonicalBrowserGeometry(inputConfiguration);if(canonical.geometry.geometryHash!==other.geometryHash)throw Error('Comparison canonical identity mismatch');
     const cls=classifyCanonicalSurfaces(other,canonical.geometry,await edgeRegionsForModel(other,region));
     const meshes=other.components.map(c=>{const source=scene.children.find(m=>m.name===c.name&&m.userData.cataloguePart);if(!source||c.z!==source.position.z)throw Error('Comparison mounting changed');return{name:c.name,matrixWorld:source.matrixWorld,geometry:{attributes:{position:{array:c.positions,itemSize:3,count:c.positions.length/3},normal:{array:c.normals,itemSize:3,count:c.normals.length/3},canonicalSurfaceClass:{array:cls.find(a=>a.name===c.name).attribute,itemSize:1,count:c.positions.length/3}}}};});
     const otherProof=await closedBackingProof(other,meshes),geometry=[];
     for(const c of other.components){const base=descriptor.geometry.find(g=>g.name===c.name);geometry.push({...base,vertices:c.positions.length/3,positionSHA256:await digest(c.positions),normalSHA256:await digest(c.normals),indexSHA256:null});}
     return{proof:otherProof,descriptor:{...descriptor,geometry,geometryHash:other.geometryHash}};
    };

   }
   exactDescriptor=descriptor;
   let cached=await B.span('shadow.cache.lookupAndValidate',()=>ShadowCache.read(descriptor));cacheIdentity=cached.key;
   if(!B.shadow&&!cached.hit){const prepared=await B.span('shadow.prepared.lookupAndValidate',()=>PreparedShadow.read(descriptor,{qualification:new URLSearchParams(location.search).has('preparedShadowAudit')}));B.preparedShadow={hit:prepared.hit,reason:prepared.reason,digest:prepared.digest,warning:prepared.warning,key:prepared.key,capability:prepared.capability,dependencyHashes:prepared.dependencyHashes};if(!prepared.hit)B.mark('shadow.prepared.fallback',{message:prepared.warning||prepared.reason});if(prepared.hit)cached=prepared;}
   if(!B.shadow&&!cached.hit&&new URLSearchParams(location.search).has('preparedShadowAudit')&&getModel().fixing==='ADHESIVE'){
    const [{readEnvelope},{closedBackingProof}]=await B.span('shadow.envelope.modules',()=>Promise.all([import('./shadow-envelope.mjs'),import('./closed-backing-proof.mjs')]));
    const proof=await B.span('shadow.envelope.validateGeometry',()=>closedBackingProof(getModel(),scene.children.filter(m=>m.isMesh&&m.userData.cataloguePart&&m.visible)));
    const envelope=await B.span('shadow.envelope.loadValidate',()=>readEnvelope(descriptor,{proof,qualification:true,fetcher:B.shadowTransport?.read}));
    B.shadowEnvelope={proof,hit:envelope.hit,reason:envelope.reason,warning:envelope.warning,key:envelope.envelopeKey,sourceGeometryHash:envelope.sourceGeometryHash,admission:envelope.admission,consumerCapability:envelope.consumerCapability};
    const admissionCode=envelope.hit?envelope.admission:envelope.reason;
    B.mark('shadow.envelope.admission.'+(['exact-producer-capability','prepared-consumer-sampling','no-matching-envelope','rejected-envelope','unqualified-or-unsupported-envelope','rejected-resource','no-qualified-exact-resource'].includes(admissionCode)?admissionCode:'other-rejection'));
    if(!envelope.hit)B.mark('shadow.envelope.fallback',{message:envelope.warning||envelope.reason});
    if(envelope.hit){cached=envelope;B.preparedShadow={hit:true,source:envelope.source,digest:envelope.digest,key:envelope.key,exactGeometryResult:false,sourceGeometryHash:envelope.sourceGeometryHash,currentGeometryHash:descriptor.geometryHash};}
   }
   B.cache={enabled:true,status:cached.hit?'hit':'miss',source:cached.source||'local',key:cached.key,byteLength:cached.hit?cached.pixels.byteLength:null,fastHit:false};
   if(cached.hit){
    const tex=new THREE.DataTexture(cached.pixels,size,size,THREE.RGBAFormat,THREE.FloatType);resources.push(tex);
    tex.minFilter=tex.magFilter=floatSampling.filter(THREE.FloatType);
    tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.colorSpace=THREE.NoColorSpace;
    tex.flipY=false;tex.generateMipmaps=false;tex.unpackAlignment=4;tex.needsUpdate=true;
    B.sync('shadow.cache.uploadSubmit',()=>renderer.initTexture(tex));
    B.sync('shadow.cache.receiverSetup',()=>createReceiver(tex));resources.push(screenMaterial);
    restoredRatio=tex;cacheHit=true;cacheKey=getModel().geometryHash+'|B1-source-visibility-v1';
    const meshes=scene.children.filter(m=>m.isMesh&&m.userData.cataloguePart&&m.visible);
    const total=settings.environmentDirections+Object.values(settings.areaSamples).reduce((a,b)=>a+b,0);
    evidence={...settings,floatSampling:floatSampling.evidence,environment:cached.evidence?.fullEvidence?.environment??null,
     totalVisibilityPasses:total,executedVisibilityPasses:0,exactResultRestored:cached.exactGeometryResult!==false,shadowResourceSource:cached.source,sourceGeometryHash:cached.sourceGeometryHash??getModel().geometryHash,
     meshInputs:meshes.map(m=>({name:m.name,geometryUUID:m.geometry.uuid,triangleCount:m.geometry.index?m.geometry.index.count/3:m.geometry.attributes.position.count/3,matrixWorld:m.matrixWorld.toArray()})),
     cacheKey,receiverWorldZ:0,receiverMinX:masterRecipe.shadow.sourceReceiver.boundsMetres[0][0],geometryHash:getModel().geometryHash,sourceMasterSHA256:masterRecipe.master.sha256,targetShadowUsedAsInput:false,
     ratioRange:cached.evidence?.ratioRange,allRGBFiniteAndBounded:true,floatLinearAndBlendSupported:floatSampling.evidence.hardwareLinear&&floatSampling.evidence.blend,compatibleFloatSampling:true};
    B.cache.fastHit=true;B.mark('skipped.shadow.quadratureAndTargets');
    return{total,completed:total,evidence};
   }
  }catch(error){B.mark('shadow.cache.fallback',{message:error.message});invalidate();B.cache={enabled:true,status:'invalid-prepared-resource',reason:String(error),fastHit:false};if(B.shadow)throw error;}
  await cyclesEnv.ensureShadowSource();return B.sync('shadow.setup',()=>beginOriginal());
 }

 async function finish(){
  if(cacheHit)return evidence;
  const result=await B.span('shadow.finish.total',()=>finishOriginal());
  if(!B.shadow&&B.optimisedStartup&&cacheIdentity&&exactPixels){const saved=exactPixels,identity=cacheIdentity,details={fullEvidence:evidence,ratioRange:evidence.ratioRange,allRGBFiniteAndBounded:evidence.allRGBFiniteAndBounded,floatLinearAndBlendSupported:evidence.floatLinearAndBlendSupported,compatibleFloatSampling:true};if(new URLSearchParams(location.search).has('preparedShadowAudit')){const descriptor=exactDescriptor;B.exportPreparedShadow=()=>PreparedShadow.capture(descriptor,saved,details);}
   B.cache.pending=true;B.persistCache=async()=>{try{const receipt=await B.span('shadow.cache.persist',()=>ShadowCache.write(identity,saved,details));Object.assign(B.cache,{stored:true,...receipt});}catch(error){B.cache.storeError=String(error);}finally{B.cache.pending=false;B.persistCache=null;}};}
  exactPixels=null;return result;
 }
 return{begin,batch,finish,cameraRatio,invalidate,evidence:()=>evidence,liveResources:()=>{if(index!==jobs.length||!cacheKey||cacheKey!==getModel().geometryHash+'|B1-source-visibility-v1')throw Error('Live view requires the existing completed geometry shadow cache');return{ratioScene,ratioTexture:restoredRatio||ratioTarget.texture,span:span.toArray(),centre:centre.toArray(),evidence};}};
}

mmeStill.setPaused(true);await cyclesMatch.translate();
const correctedCatcher=createFullVisibilityCatcher({THREE,renderer,scene,camera,wall,cyclesEnv,masterRecipe,getModel:()=>model});
async function shadowFrozen(){return{geometry:await geometryEvidence(),geometryHash:model.geometryHash,configuration:mmeCatalogue.configuration,camera:{matrix:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray()},sourceLights:scene.children.filter(l=>l.isLight).map(l=>({name:l.name,type:l.type,matrix:l.matrix.toArray(),intensity:l.intensity})),materials:[masterSage,masterGold,masterBrass].map(m=>({uuid:m.uuid,color:m.color.toArray(),roughness:m.roughness,metalness:m.metalness,programKey:m.customProgramCacheKey()})),output:[renderer.toneMapping,renderer.toneMappingExposure,renderer.outputColorSpace],environment:cyclesEnv.evidence};}
window.shadowProof={ready:true,baseline:()=>captureMaster(),audit:shadowFrozen,begin:()=>correctedCatcher.begin(),batch:n=>correctedCatcher.batch(n),finish:()=>correctedCatcher.finish(),configure:async(number,address)=>{correctedCatcher.invalidate();await cyclesMatch.configure(number,address);return{requiresVisibilityRebuild:true,geometryHash:model.geometryHash};},capture:async()=>{
 const started=performance.now(),before=await shadowFrozen(),visible=wall.visible;let raw;
 try{wall.visible=false;raw=await baseCapture({width:1536,height:1920,format:'image/png'});}finally{wall.visible=visible}
 const bitmap=await createImageBitmap(raw.blob),canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1280;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,1024,1280);bitmap.close();const product=ctx.getImageData(0,0,1024,1280),layer=await blobOf(canvas,'image/png');
 // Exact preserved camera at final aspect; ratio stays linear and bypasses AgX.
 const pixels=correctedCatcher.cameraRatio(1024,1280);ctx.clearRect(0,0,1024,1280);ctx.drawImage(await ensureLegacyPlate(),0,0,1024,1280);const bg=ctx.getImageData(0,0,1024,1280),linear=x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4),srgb=x=>x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055,table=Float64Array.from({length:256},(_,i)=>linear(i/255));
 const ratioImage=ctx.createImageData(1024,1280);for(let y=0;y<1280;y++)for(let x=0;x<1024;x++){const i=(y*1024+x)*4,j=((1279-y)*1024+x)*4,a=product.data[i+3]/255;for(let k=0;k<3;k++){const r=pixels[j+k];bg.data[i+k]=Math.round(255*srgb(table[product.data[i+k]]*a+table[bg.data[i+k]]*r*(1-a)));ratioImage.data[i+k]=Math.round(255*r);}bg.data[i+3]=ratioImage.data[i+3]=255;}
 ctx.putImageData(bg,0,0);const blob=await blobOf(canvas,'image/png');ctx.putImageData(ratioImage,0,0);const ratioPreview=await blobOf(canvas,'image/png');const after=await shadowFrozen();if(stable(before)!==stable(after))throw Error('Frozen sign state changed');
 return{blob,layer,native:raw.blob,ratioPreview,receipt:{schema:'shadow-system-correction-v1',configuration:mmeCatalogue.configuration,geometryHash:model.geometryHash,sourceMasterSHA256:masterRecipe.master.sha256,recipe:correctedCatcher.evidence(),frozenBefore:before,frozenAfter:after,softwareCaptureMs:performance.now()-started,gpu:metrics.gpuRenderer,composite:'sRGB(linear(product_sRGB)*alpha + linear(unchanged_plate_sRGB)*linear_RGB_visibility_ratio*(1-alpha))',unchangedSignMaterials:true,changedOnly:'Wall visibility system and dedicated RGB shadow ratio composite',sourceRenderReceipt:raw.receipt}};
}};

/* One isolated, bounded local-reflection candidate. Definitions only.
 * The exact B1 camera/plane and existing Sage radiance are reused. Only genuine
 * decorative aperture walls may supply local reflected radiance to gold.
 * Strength .90 is a disclosed partial incoming-radiance blend, not a physical
 * thickness, roughness or Fresnel change. No target photograph is sampled.
 */
async function createLocalCutoutReflection({THREE,scene,renderer,camera,masterSage,masterGold,masterBrass,model,canonicalGeometry,region,masterRecipe,B1_CAMERA_AUTHORITY}) {
  if(!THREE||!scene||!renderer||!camera||!masterSage||!masterGold||!masterBrass||!model||!canonicalGeometry||!region||!masterRecipe)throw Error('Local reflection requires the frozen B1 context');
  const strength=.90,g=canonicalGeometry,component=model.components.find(c=>c.name==='Face');
  const canonicalMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.userData.cataloguePart)canonicalMeshes.push(o);});
  const faces=canonicalMeshes.filter(o=>o.name==='Face'&&o.material===masterSage),backs=canonicalMeshes.filter(o=>o.name==='Backing'&&o.material===masterGold);
  if(faces.length!==1||backs.length!==1||!component||g.coordinateUnit!=='MICROMETRE'||g.geometryHash!==model.geometryHash)throw Error('Local reflection geometry/material authority mismatch');
  if(canonicalMeshes.some(o=>![masterSage,masterGold,masterBrass].includes(o.material)))throw Error('Unqualified canonical material in local reflection pass');
  const face=faces[0],back=backs[0],originalFaceGeometry=face.geometry,p=component.positions,n=component.normals;
  const mountedAxes=assertRetainedB1Axes({face,back,canonicalMeshes,placement:mmeAssemblyPlacement,mounting,components:model.components});
  if(component.indices||p.length!==n.length||p.length!==originalFaceGeometry.attributes.position.array.length||!p.every((v,i)=>v===originalFaceGeometry.attributes.position.array[i])||!n.every((v,i)=>v===originalFaceGeometry.attributes.normal.array[i]))throw Error('Frozen canonical face buffers differ');
  if(g.paths.some(q=>!['SIGN_BODY','BACK_BOARD','FIXING_HOLE','APERTURE'].includes(q.role)))throw Error('Unqualified canonical path role');
  const pointKey=(x,y)=>`${Object.is(x,-0)?0:x},${Object.is(y,-0)?0:y}`,edgeKey=(a,b)=>a<b?`${a}|${b}`:`${b}|${a}`;
  function edges(role){const result=new Set();for(const q of g.paths.filter(q=>q.role===role))for(const polygon of region(q.svgPathData))for(const ring of polygon){const keys=[];for(const [x,y]of ring){const k=pointKey(Math.fround((x-g.artboardUm.width/2)/1e6),Math.fround((g.artboardUm.height/2-y)/1e6));if(!keys.length||keys.at(-1)!==k)keys.push(k);}if(keys.at(-1)===keys[0])keys.pop();for(let i=0;i<keys.length;i++)result.add(edgeKey(keys[i],keys[(i+1)%keys.length]));}return result;}
  const exterior=edges('SIGN_BODY'),bores=edges('FIXING_HOLE'),seenExterior=new Set(),seenBores=new Set(),apertureMask=new Float32Array(p.length/3),counts={front:0,rear:0,exterior:0,aperture:0,fixingBore:0};
  for(let i=0;i<p.length;i+=9){const nz=n[i+2];if(n[i+5]!==nz||n[i+8]!==nz)throw Error('Mixed canonical triangle normals');let isAperture=false;
    if(nz===1)counts.front++;else if(nz===-1)counts.rear++;else if(nz===0){const xy=[...new Set([0,3,6].map(o=>pointKey(p[i+o],p[i+o+1])))];if(xy.length!==2)throw Error('Invalid canonical extruded wall');const k=edgeKey(xy[0],xy[1]);
      if(exterior.has(k)){counts.exterior++;seenExterior.add(k);}else if(bores.has(k)){counts.fixingBore++;seenBores.add(k);}else{counts.aperture++;isAperture=true;}
    }else throw Error('Expected exact canonical planar/extruded normals');
    for(let j=0;j<3;j++)apertureMask[i/3+j]=isAperture?1:0;
  }
  if(seenExterior.size!==exterior.size||counts.exterior!==2*exterior.size||seenBores.size!==bores.size||counts.fixingBore!==2*bores.size)throw Error('Exact perimeter/fixing classification failed');
  if(!counts.aperture)throw Error('No decorative aperture walls');
  // The accepted garden-only prepareCapture never renders a cloned face.
  // Keep the exact classification mask without duplicating immutable mesh buffers.
  const saved=new Map([masterSage,masterGold,masterBrass].map(m=>[m,{hook:m.onBeforeCompile,key:m.customProgramCacheKey}]));
  const sourceMaterialState=()=>[masterSage,masterGold,masterBrass].map(m=>({uuid:m.uuid,type:m.type,color:m.color.toArray(),metalness:m.metalness,roughness:m.roughness,ior:m.ior,specularIntensity:m.specularIntensity,clearcoat:m.clearcoat,clearcoatRoughness:m.clearcoatRoughness,side:m.side,opacity:m.opacity,transparent:m.transparent,depthTest:m.depthTest,depthWrite:m.depthWrite,envMapUUID:m.envMap?.uuid??null,envMapIntensity:m.envMapIntensity}));
  const sourcePublicMaterials=sourceMaterialState(),originalAttributeNames=Object.keys(originalFaceGeometry.attributes).sort();
  const hashArray=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('');
  async function geometryIdentity(){return{canonicalGeometryHash:model.geometryHash,facePositionSHA256:await hashArray(originalFaceGeometry.attributes.position.array),faceNormalSHA256:await hashArray(originalFaceGeometry.attributes.normal.array),faceIndexSHA256:originalFaceGeometry.index?await hashArray(originalFaceGeometry.index.array):null};}
  const originalGeometry=await geometryIdentity();
  let active=false,prepared=false,passTarget=null,passCounter=0,lastPass=null,lastDiagnostic=null,preparedCamera=null;
  const reflectionMatrix=new THREE.Matrix4(),virtualCamera=new THREE.PerspectiveCamera(),events=[];
  const uniforms={localCutoutReflection:{value:null},localCutoutReflectionMatrix:{value:reflectionMatrix},localCutoutReflectionEnabled:{value:0},localCutoutReflectionStrength:{value:strength}};
  const rawSample='vec4 envMapColor=mix(textureCubeUV(envMap,d,roughness),texture2D(masterSharp,sourceUV),1.0-step(.1,abs(vSurface)));';
  function once(text,needle,replacement,label){if(text.split(needle).length!==2)throw Error('Local reflection '+label+' requires exactly one anchor');return text.replace(needle,replacement);}
  function assertFrozen(){assertRetainedB1Axes({face,back,canonicalMeshes,placement:mmeAssemblyPlacement,mounting,components:model.components});if(scene.getObjectById(face.id)!==face||scene.getObjectById(back.id)!==back)throw Error('Stale canonical mesh: create a new local-reflection helper after personalisation');if(face.geometry!==originalFaceGeometry||(face.material!==masterSage&&!window.lockedColourway?.acceptsFace(face))||(back.material!==masterGold&&!window.reflectorGoldReview?.accepts(back)))throw Error('Source geometry/material reference changed outside the local pass');if(JSON.stringify(sourceMaterialState())!==JSON.stringify(sourcePublicMaterials))throw Error('Frozen public material settings changed');if(JSON.stringify(Object.keys(originalFaceGeometry.attributes).sort())!==JSON.stringify(originalAttributeNames))throw Error('Original face attributes changed');}
  function restore(){masterGold.onBeforeCompile=saved.get(masterGold).hook;masterGold.customProgramCacheKey=saved.get(masterGold).key;masterGold.needsUpdate=true;uniforms.localCutoutReflectionEnabled.value=0;active=false;events.push({operation:'restore'});return{restored:true,sourceGeometryAttributesUntouched:true};}
  async function apply(){assertFrozen();restore();const b=saved.get(masterGold);
    masterGold.onBeforeCompile=function(s,...args){b.hook.call(this,s,...args);Object.assign(s.uniforms,uniforms);
      s.vertexShader='uniform mat4 localCutoutReflectionMatrix;varying vec4 vLocalCutoutReflection;\n'+s.vertexShader;
      s.vertexShader=once(s.vertexShader,'#include <begin_vertex>','#include <begin_vertex>\nvLocalCutoutReflection=localCutoutReflectionMatrix*modelMatrix*vec4(transformed,1.0);','gold world position');
      s.fragmentShader='uniform sampler2D localCutoutReflection;uniform float localCutoutReflectionEnabled;uniform float localCutoutReflectionStrength;varying vec4 vLocalCutoutReflection;\n'+s.fragmentShader;
      s.fragmentShader=once(s.fragmentShader,rawSample,rawSample+`
        if(localCutoutReflectionEnabled>.5 && abs(vSurface)<.1 && vLocalCutoutReflection.w>0.0){
          vec2 localUV=vLocalCutoutReflection.xy/vLocalCutoutReflection.w;
          if(all(greaterThanEqual(localUV,vec2(0.0))) && all(lessThanEqual(localUV,vec2(1.0)))){
            vec4 localHit=texture2D(localCutoutReflection,localUV);
            // RGB already contains MSAA hit coverage. Preserve world on misses.
            float coverage=clamp(localHit.a,0.0,1.0);
            envMapColor.rgb=localCutoutReflectionStrength*localHit.rgb+(1.0-localCutoutReflectionStrength*coverage)*envMapColor.rgb;
          }
        }`,'gold radiance');
    };
    masterGold.customProgramCacheKey=()=>b.key.call(masterGold)+'-decorative-cutout-local-reflection-half-v1';masterGold.needsUpdate=true;active=true;
    const after=await geometryIdentity();if(JSON.stringify(after)!==JSON.stringify(originalGeometry)){restore();throw Error('Frozen geometry changed');}
    events.push({operation:'apply',strength,geometryAfter:after});return evidence();
  }
  const passClones=new Map();
  function linearPassMaterial(original,isSage){const key=isSage?'sage':'blocker';if(passClones.has(key))return passClones.get(key);const source=saved.get(original);if(!source)throw Error('Unqualified reflection-pass material');
    const m=original.clone();m.name=isSage?'B1 Sage aperture radiance only':'Excluded fixing zero-RGBA depth blocker';m.toneMapped=false;m.transparent=false;m.opacity=1;m.blending=THREE.NoBlending;m.premultipliedAlpha=false;m.depthTest=true;m.depthWrite=true;
    m.onBeforeCompile=function(s,...args){source.hook.call(this,s,...args);
      const display=/vec3 rgb=max\(gl_FragColor\.rgb\*toneMappingExposure,vec3\(0\.0\)\);[\s\S]*?gl_FragColor\.rgb=mix\(agx,chroma,0\.00\);/g;
      if((s.fragmentShader.match(display)||[]).length!==1)throw Error('Linear reflection pass must remove exactly one injected AgX block');
      s.fragmentShader=s.fragmentShader.replace(display,'/* Source scene-linear radiance; main gold applies exposure/AgX once. */');
      if(isSage){s.vertexShader='attribute float localReflectionAperture;varying float vLocalReflectionAperture;\n'+s.vertexShader;s.fragmentShader='varying float vLocalReflectionAperture;\n'+s.fragmentShader;
        // Do not read vSurface here: its baseline assignment occurs after this include.
        s.vertexShader=once(s.vertexShader,'#include <begin_vertex>','#include <begin_vertex>\nvLocalReflectionAperture=localReflectionAperture;','aperture varying');
        s.fragmentShader=once(s.fragmentShader,'#include <dithering_fragment>','#include <dithering_fragment>\nif(vLocalReflectionAperture<.5)gl_FragColor=vec4(0.0);','non-aperture depth blocker');
      }else s.fragmentShader=once(s.fragmentShader,'#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor=vec4(0.0);','hardware depth blocker');
    };
    m.customProgramCacheKey=()=>source.key.call(original)+'-local-cutout-linear-'+key+'-v1';passClones.set(key,m);return m;
  }
  function goldPlane(){scene.updateMatrixWorld(true);const z=model.components.find(c=>c.name==='Backing').z+.003,box=new THREE.Box3().setFromObject(back);if(Math.abs(box.max.z-z)>2e-6)throw Error('Mirror front plane differs from canonical backing');return{point:new THREE.Vector3(0,0,z),normal:new THREE.Vector3(0,0,1),bounds:{min:box.min.toArray(),max:box.max.toArray()}};}
  function mirroredCamera(plane){camera.updateMatrixWorld(true);const pos=new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld),rotation=new THREE.Matrix4().extractRotation(camera.matrixWorld),view=new THREE.Vector3().subVectors(plane.point,pos);
    if(view.dot(plane.normal)>0)throw Error('Source camera behind mirror plane');
    view.reflect(plane.normal).negate().add(plane.point);const look=new THREE.Vector3(0,0,-1).applyMatrix4(rotation).add(pos),target=new THREE.Vector3().subVectors(plane.point,look).reflect(plane.normal).negate().add(plane.point);
    virtualCamera.position.copy(view);virtualCamera.up.set(0,1,0).applyMatrix4(rotation).reflect(plane.normal);virtualCamera.lookAt(target);virtualCamera.near=camera.near;virtualCamera.far=camera.far;virtualCamera.layers.mask=camera.layers.mask;virtualCamera.updateMatrixWorld(true);virtualCamera.projectionMatrix.copy(camera.projectionMatrix);
    reflectionMatrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);reflectionMatrix.multiply(virtualCamera.projectionMatrix).multiply(virtualCamera.matrixWorldInverse);
    const clip=new THREE.Plane().setFromNormalAndCoplanarPoint(plane.normal,plane.point).applyMatrix4(virtualCamera.matrixWorldInverse),cp=new THREE.Vector4(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant),p=virtualCamera.projectionMatrix.elements,q=new THREE.Vector4((Math.sign(cp.x)+p[8])/p[0],(Math.sign(cp.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
    cp.multiplyScalar(2/cp.dot(q));p[2]=cp.x;p[6]=cp.y;p[10]=cp.z+1;p[14]=cp.w;virtualCamera.projectionMatrixInverse.copy(virtualCamera.projectionMatrix).invert();
    return{position:virtualCamera.position.toArray(),matrixWorld:virtualCamera.matrixWorld.toArray(),projection:virtualCamera.projectionMatrix.toArray(),textureMatrix:reflectionMatrix.toArray(),sourceMatrixWorld:camera.matrixWorld.toArray(),sourceProjection:camera.projectionMatrix.toArray(),clipBias:0,clipPlaneWorld:[0,0,1,-plane.point.z],normalPolicy:'Original physical normals/winding/material side; no normal negation or geometry reflection.'};
  }
  const cameraKey=()=>JSON.stringify([camera.matrixWorld.toArray(),camera.projectionMatrix.toArray()]);
  function sizeGuard(width,height){if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>4194304)throw Error('Local pass exceeds bounded capture dimensions');if(Math.abs(width/height-(B1_CAMERA_AUTHORITY?.aspect??.8))>1e-10)throw Error('Local pass must retain B1 aspect');}
  function preserve(){return{target:renderer.getRenderTarget(),cubeFace:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),toneMapping:renderer.toneMapping,exposure:renderer.toneMappingExposure,outputColorSpace:renderer.outputColorSpace,clearColor:renderer.getClearColor(new THREE.Color()),clearAlpha:renderer.getClearAlpha(),viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest(),autoClear:renderer.autoClear,autoClearColor:renderer.autoClearColor,autoClearDepth:renderer.autoClearDepth,autoClearStencil:renderer.autoClearStencil,xr:renderer.xr.enabled,shadowAuto:renderer.shadowMap.autoUpdate,shadowNeeds:renderer.shadowMap.needsUpdate,background:scene.background,overrideMaterial:scene.overrideMaterial};}
  function restoreRenderer(s){scene.background=s.background;scene.overrideMaterial=s.overrideMaterial;renderer.xr.enabled=s.xr;renderer.shadowMap.autoUpdate=s.shadowAuto;renderer.shadowMap.needsUpdate=s.shadowNeeds;renderer.toneMapping=s.toneMapping;renderer.toneMappingExposure=s.exposure;renderer.outputColorSpace=s.outputColorSpace;renderer.autoClear=s.autoClear;renderer.autoClearColor=s.autoClearColor;renderer.autoClearDepth=s.autoClearDepth;renderer.autoClearStencil=s.autoClearStencil;renderer.setRenderTarget(s.target,s.cubeFace,s.mip);renderer.setClearColor(s.clearColor,s.clearAlpha);renderer.setViewport(s.viewport);renderer.setScissor(s.scissor);renderer.setScissorTest(s.scissorTest);}
  function setupTarget(target,width,height){scene.background=null;scene.overrideMaterial=null;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=true;renderer.autoClearColor=true;renderer.autoClearDepth=true;renderer.autoClearStencil=true;renderer.setRenderTarget(target);renderer.setViewport(0,0,width,height);renderer.setScissorTest(false);renderer.setClearColor(0x000000,0);renderer.state.buffers.depth.setMask(true);renderer.clear(true,true,true);}
  async function prepareCapture(){
    // Garden-only test: no local reflection target, render or readback.
    assertFrozen();uniforms.localCutoutReflectionEnabled.value=0;
    prepared=true;preparedCamera=cameraKey();
    lastPass={disabled:true,strength:0,reason:'Owner-requested garden-only route',passCounter:0};
    return lastPass;
  }
  async function captureDiagnosticMasks({width=1536,height=1920,finalWidth=1024,finalHeight=1280}={}){if(!prepared||!passTarget)throw Error('Diagnostic masks require the existing prepared reflection pass');assertFrozen();sizeGuard(width,height);sizeGuard(finalWidth,finalHeight);camera.updateMatrixWorld(true);if(cameraKey()!==preparedCamera)throw Error('Camera changed after local reflection preparation');
    if(width!==passTarget.width||height!==passTarget.height)throw Error('Diagnostic native dimensions must match the existing reflection pass');
    const start=performance.now(),rt=new THREE.WebGLRenderTarget(width,height,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:true,stencilBuffer:false,samples:Math.min(4,renderer.capabilities.maxSamples??0)});
    const zero=new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'void main(){gl_FragColor=vec4(0.0);}',toneMapped:false,transparent:false,depthTest:true,depthWrite:true,blending:THREE.NoBlending});
    const maskGold=new THREE.ShaderMaterial({uniforms:{localReflection:{value:passTarget.texture},reflectionMatrix:{value:reflectionMatrix}},vertexShader:'attribute float canonicalSurfaceClass;uniform mat4 reflectionMatrix;varying float vClass;varying vec4 vReflection;void main(){vClass=canonicalSurfaceClass;vec4 world=modelMatrix*vec4(position,1.0);vReflection=reflectionMatrix*world;gl_Position=projectionMatrix*viewMatrix*world;}',fragmentShader:'uniform sampler2D localReflection;varying float vClass;varying vec4 vReflection;void main(){float hit=0.0;if(abs(vClass)<.1){if(vReflection.w>0.0){vec2 uv=vReflection.xy/vReflection.w;if(all(greaterThanEqual(uv,vec2(0.0)))&&all(lessThanEqual(uv,vec2(1.0))))hit=clamp(texture2D(localReflection,uv).a,0.0,1.0);}gl_FragColor=vec4(hit,1.0,0.0,1.0);}else gl_FragColor=vec4(0.0);}',toneMapped:false,transparent:false,depthTest:true,depthWrite:true,blending:THREE.NoBlending,side:masterGold.side});
    const state=preserve(),changed=[],pixels=new Uint8Array(width*height*4);
    try{scene.traverse(o=>{if(!o.isMesh)return;changed.push({o,material:o.material,visible:o.visible});if(o===back)o.material=maskGold;else if(o.userData.cataloguePart){if(o.material.side!==THREE.FrontSide)throw Error('Diagnostic blocker requires the retained FrontSide materials');o.material=zero;}else o.visible=false;});setupTarget(rt,width,height);renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,width,height,pixels);
    }finally{for(const c of changed){c.o.material=c.material;c.o.visible=c.visible;}restoreRenderer(state);rt.dispose();zero.dispose();maskGold.dispose();}
    assertFrozen();
    async function encode(channel){const native=document.createElement('canvas');native.width=width;native.height=height;const ctx=native.getContext('2d',{willReadFrequently:true}),im=ctx.createImageData(width,height);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const src=((height-1-y)*width+x)*4+channel,dst=(y*width+x)*4,v=pixels[src];im.data[dst]=im.data[dst+1]=im.data[dst+2]=v;im.data[dst+3]=255;}ctx.putImageData(im,0,0);const out=document.createElement('canvas');out.width=finalWidth;out.height=finalHeight;const c=out.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(native,0,0,finalWidth,finalHeight);return await new Promise((resolve,reject)=>out.toBlob(blob=>blob?resolve(blob):reject(Error('Diagnostic PNG encoding failed')),'image/png'));}
    const localHitBlob=await encode(0),goldVisibleBlob=await encode(1);
    lastDiagnostic={diagnosticOnly:true,newAppearanceCandidate:false,nativeSize:[width,height],finalSize:[finalWidth,finalHeight],samples:Math.min(4,renderer.capabilities.maxSamples??0),localHitMask:'Actual main-view coated-gold coverage multiplied by existing reflected-pass aperture hit coverage; strength is deliberately not baked into coverage.',goldVisibleMask:'Actual main-view coated-gold coverage, respecting opaque source Face and hardware depth.',downsample:'Same browser canvas high-quality1536x1920 to1024x1280 downsample as locked baseline',softwareElapsedMs:performance.now()-start,rendererStateRestored:true};events.push({operation:'captureDiagnosticMasks'});return{reflection:localHitBlob,gold:goldVisibleBlob,localHitBlob,goldVisibleBlob,evidence:lastDiagnostic};
  }
  function evidence(){return{id:'local-cutout-reflection-v1',active,prepared,strength,strengthMeaning:'Owner-directed 90% incoming local radiance replacement. An explicit partial-blend approximation, not source-derived reflectivity, physical thickness or half band width.',sourceMasterSHA256:masterRecipe.master.sha256,geometry:originalGeometry,classification:{method:'Exact canonical SIGN_BODY/FIXING_HOLE edge membership; remaining validated extruded sidewalls are decorative APERTURE. Classification mask is retained separately; original Face geometry is unchanged.',triangleCounts:counts,exactExteriorEdges:exterior.size,exactFixingEdges:bores.size,attributeName:'localReflectionAperture',originalAttributeNames,originalFaceGeometryUUID:originalFaceGeometry.uuid,passFaceGeometryUUID:null,passFaceGeometryAllocated:false,excludedFromRadiance:['Sage front and rear','outer perimeter','fixing bores','standoffs and hardware','gold itself','background receiver']},sourcePublicMaterials,scope:'Only coated gold front indirect glossy/clearcoat incoming radiance changes. Main-view Sage, gold material values, direct light, diffuse world, existing reflected environment on misses, hardware, camera, geometry, approved shadow and display recipe remain frozen.',lastPass,lastDiagnostic,limitations:['Strength0.90 is deliberately partial radiance blending and is not a physically complete opaque mirror visibility replacement.','One planar reflection only; secondary reflections and local indirect transport are absent.','Local reflected aperture radiance uses the retained baseline Sage shader and therefore inherits its lighting mismatch versus Cycles.','Source gold roughness0.009 is retained; this planar reflection is not separately convolved by a roughness lobe.','Non-aperture surfaces act as zero-RGBA depth blockers, yielding original-world fallback at excluded nearest hits rather than displaying those surfaces.','No extra depth, gap, bevel, normal edit, blur, AO or painted shadow is introduced.','No hardware/mobile or production performance claim; any timings are isolated software-rendering measurements.'],events};}
  function maskData(){return{attributeName:'localReflectionAperture',itemSize:1,array:apertureMask,triangleCounts:counts,geometryHash:model.geometryHash};}
  function dispose(){restore();passTarget?.dispose();passTarget=null;for(const m of passClones.values())m.dispose();passClones.clear();prepared=false;}
  return{apply,prepareCapture,restore,evidence,captureDiagnosticMasks,maskData,dispose};
}

// Append-only proof adapter. The 106-file baseline remains byte-identical above.
let localProofHelper=null;
async function prepareLocalHelper(){
 if(localProofHelper)throw Error('One helper / one candidate only');
 const canonical=await canonicalBrowserGeometry(mmeCatalogue.configuration);
 if(canonical.geometryHash&&canonical.geometryHash!==model.geometryHash)throw Error('Canonical source mismatch');
 localProofHelper=await createLocalCutoutReflection({THREE,scene,renderer,camera,masterSage,masterGold,masterBrass,model,canonicalGeometry:canonical.geometry,region:await edgeRegionsForModel(model,region),masterRecipe,B1_CAMERA_AUTHORITY});
 return localProofHelper.evidence();
}
async function reflectionAudit(){
 const gl=renderer.getContext(),materials={};
 for(const[key,m]of Object.entries({sage:masterSage,gold:masterGold,hardware:masterBrass})){
  const p=renderer.properties.get(m).currentProgram;
  materials[key]={uuid:m.uuid,key:m.customProgramCacheKey(),color:m.color.toArray(),roughness:m.roughness,metalness:m.metalness,clearcoat:m.clearcoat,clearcoatRoughness:m.clearcoatRoughness,ior:m.ior,specularIntensity:m.specularIntensity,envMap:m.envMap?.uuid,envMapIntensity:m.envMapIntensity,side:m.side,depthWrite:m.depthWrite,transparent:m.transparent,opacity:m.opacity,vertex:B.auditShaderSources&&p?gl.getShaderSource(p.vertexShader):null,fragment:B.auditShaderSources&&p?gl.getShaderSource(p.fragmentShader):null};
 }
 return{frozen:await shadowFrozen(),materials,localReflection:localProofHelper?.evidence()??{active:false},wallCache:B.wallFreePresentation?{cacheKey:null,prepared:false,omitted:'wall-free-live-presentation'}:correctedCatcher.evidence()};
}
window.localReflectionProof={ready:true,
 beginShadow:()=>shadowProof.begin(),shadowBatch:n=>shadowProof.batch(n),finishShadow:()=>shadowProof.finish(),
 capture:async()=>{const c=await shadowProof.capture();return{...c,receipt:{...c.receipt,schema:'local-cutout-reflection-v1',changedOnly:localProofHelper?'Incoming local reflected radiance on valid exposed gold aperture hits':'None: unchanged approved baseline reproduction',audit:await reflectionAudit(),ownerGate:'Candidate unapproved; no second address or live integration'}};},
 prepareHelper:prepareLocalHelper,
 apply:async()=>{if(!localProofHelper)throw Error('Helper not prepared');await localProofHelper.apply();return await localProofHelper.prepareCapture({width:1536,height:1920});},
 masks:()=>localProofHelper.captureDiagnosticMasks(),
 restore:()=>localProofHelper?.restore(),audit:reflectionAudit
};


// Append-only isolated audit adapter. The accepted 90% source above is byte-identical.
let brassActive=false,brassApplications=0;
const brassMeshes=[];
scene.traverse(o=>{if(o.isMesh&&o.userData.cataloguePart&&!o.userData.catalogueSheet){if(o.material!==masterBrass)throw Error('Unexpected hardware material');brassMeshes.push(o);}});
if(brassMeshes.length!==(reference?model.fixingCentres.length*hardwareParts.length:0)||masterBrass.anisotropy!==.7)throw Error('Unexpected retained hardware');
const originalPrivateChunk=THREE.ShaderChunk.lights_physical_pars_fragment,originalBrassHook=masterBrass.onBeforeCompile,originalBrassKey=masterBrass.customProgramCacheKey;
const brassEvidence={id:'brass-anisotropy-only-v1',changedProperty:'anisotropy',before:.7,after:.3369177,sameMaterialObject:true,shaderSourceChanged:false,rejectedRectangleIntegratorIncluded:false};
function brassMaterialAudit(m){const gl=renderer.getContext(),p=renderer.properties.get(m).currentProgram,inspectGPU=B.auditGPUUniforms===true,loc=inspectGPU&&p?gl.getUniformLocation(p.program,'anisotropyVector'):null;return{uuid:m.uuid,key:m.customProgramCacheKey(),color:m.color.toArray(),roughness:m.roughness,metalness:m.metalness,anisotropy:m.anisotropy,uniformAnisotropyVector:loc?Array.from(gl.getUniform(p.program,loc)):null,ior:m.ior,clearcoat:m.clearcoat,envMap:m.envMap?.uuid,envMapIntensity:m.envMapIntensity,envMapRotation:m.envMapRotation.toArray(),side:m.side,depthWrite:m.depthWrite,transparent:m.transparent,opacity:m.opacity,gpuUniformObserved:inspectGPU&&!!loc,vertex:B.auditShaderSources&&p?gl.getShaderSource(p.vertexShader):null,fragment:B.auditShaderSources&&p?gl.getShaderSource(p.fragmentShader):null};}
async function brassAudit(){return{...(await reflectionAudit()),actualHardware:brassMaterialAudit(masterBrass),assignments:brassMeshes.map(m=>({name:m.name,materialUUID:m.material.uuid,geometryUUID:m.geometry.uuid,position:m.position.toArray()})),correction:brassEvidence,brassActive,sharedPhysicalChunkUntouched:THREE.ShaderChunk.lights_physical_pars_fragment===originalPrivateChunk,sourceHardwareHooksUnchanged:masterBrass.onBeforeCompile===originalBrassHook&&masterBrass.customProgramCacheKey===originalBrassKey};}
function applyBrass(){if(!reference){if(brassMeshes.length)throw Error('Adhesive hardware must be absent');brassActive=true;return{notApplicable:true,mounting:'ADHESIVE'};}if(brassApplications++)throw Error('One candidate only');if(!localProofHelper?.evidence().prepared||localProofHelper.evidence().strength!==.9)throw Error('Accepted90% pass required');if(masterBrass.anisotropy!==.7)throw Error('Unexpected source anisotropy');masterBrass.anisotropy=.3369177;brassActive=true;return brassEvidence;}
function restoreBrass(){masterBrass.anisotropy=.7;brassActive=false;return{restored:true};}
async function hardwareCoverage(){
 const w=1536,h=1920,fw=1024,fh=1280,rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:true,stencilBuffer:false,samples:4});
 const opts={vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',toneMapped:false,depthTest:true,depthWrite:true,blending:THREE.NoBlending,side:THREE.FrontSide};
 const zero=new THREE.ShaderMaterial({...opts,fragmentShader:'void main(){gl_FragColor=vec4(0.0,0.0,0.0,1.0);}'}),one=new THREE.ShaderMaterial({...opts,fragmentShader:'void main(){gl_FragColor=vec4(1.0);}'});
 const saved={target:renderer.getRenderTarget(),cube:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,space:renderer.outputColorSpace,color:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha(),viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest(),auto:renderer.autoClear,background:scene.background,override:scene.overrideMaterial,shadowAuto:renderer.shadowMap.autoUpdate,shadowNeeds:renderer.shadowMap.needsUpdate,xr:renderer.xr.enabled};
 const changes=[],pixels=new Uint8Array(w*h*4);
 try{scene.traverse(o=>{if(!o.isMesh)return;changes.push({o,material:o.material,visible:o.visible});if(o.userData.cataloguePart){o.material=brassMeshes.includes(o)?one:zero;}else o.visible=false;});scene.background=null;scene.overrideMaterial=null;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);renderer.setClearColor(0,1);renderer.clear(true,true,true);renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,w,h,pixels);
 }finally{for(const c of changes){c.o.material=c.material;c.o.visible=c.visible;}scene.background=saved.background;scene.overrideMaterial=saved.override;renderer.xr.enabled=saved.xr;renderer.shadowMap.autoUpdate=saved.shadowAuto;renderer.shadowMap.needsUpdate=saved.shadowNeeds;renderer.toneMapping=saved.tone;renderer.toneMappingExposure=saved.exposure;renderer.outputColorSpace=saved.space;renderer.autoClear=saved.auto;renderer.setRenderTarget(saved.target,saved.cube,saved.mip);renderer.setClearColor(saved.color,saved.alpha);renderer.setViewport(saved.viewport);renderer.setScissor(saved.scissor);renderer.setScissorTest(saved.scissorTest);rt.dispose();zero.dispose();one.dispose();}
 const native=document.createElement('canvas');native.width=w;native.height=h;const ctx=native.getContext('2d'),im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dst=(y*w+x)*4,src=((h-1-y)*w+x)*4;im.data[dst]=im.data[dst+1]=im.data[dst+2]=pixels[src];im.data[dst+3]=255;}ctx.putImageData(im,0,0);
 const final=document.createElement('canvas');final.width=fw;final.height=fh;const c=final.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(native,0,0,fw,fh);
 return{native:await blobOf(native,'image/png'),final:await blobOf(final,'image/png'),evidence:{diagnosticOnly:true,method:'Actual six hardware meshes with original depth/geometry/camera; canonical sheets are black opaque depth blockers. 4xMSAA, same native resolution and browser downsample.',nativeSize:[w,h],finalSize:[fw,fh],samples:4,geometryMaskNotFixedImage:true,hardwareNames:brassMeshes.map(m=>m.name)}};
}

window.brassProof={ready:true,apply:applyBrass,restore:restoreBrass,audit:brassAudit,masks:hardwareCoverage,capture:async()=>{const c=await localReflectionProof.capture();return{...c,receipt:{...c.receipt,schema:'brass-anisotropy-only-v1',changedOnly:brassActive?'Shared hardware anisotropy0.7 to0.3369177 only':'None: accepted90% reproduction',ownerGate:'Candidate unapproved; stop for owner visual review',audit:await brassAudit()}};}};


// Isolated right-fixing colour uniform only. Existing source above is byte-identical.
const rightFinishSetting=await Startup.finish;
const rightFixings=brassMeshes.filter(m=>m.position.x>0),leftFixings=brassMeshes.filter(m=>m.position.x<0);
// Canonical fixing centres may be vertical or horizontal; side colouring only applies to actual right-side hardware.
if(brassMeshes.some(m=>!Number.isFinite(m.position.x)))throw Error('Invalid canonical fixing position');
let rightFinishMaterial=null,rightFinishApplied=false,rightFinishAttempts=0;
const drawnHardware={};
for(const mesh of brassMeshes){const old=mesh.onAfterRender;mesh.onAfterRender=function(...args){old?.apply(this,args);if(B.auditGPUUniforms!==true)return;const m=this.material;if(m!==masterBrass&&m!==rightFinishMaterial)return;const gl=renderer.getContext(),p=renderer.properties.get(m).currentProgram;if(!p)return;const loc=gl.getUniformLocation(p.program,'diffuse');drawnHardware[(this.position.x>0?'right':'left')+':'+this.name]={materialUUID:m.uuid,diffuseUniform:loc?Array.from(gl.getUniform(p.program,loc)):null,color:m.color.toArray()};};}
function rightFinishAllowed(configuration){return configuration.back==='MG';}
function applyRightFinish(){
 if(!reference){rightFinishApplied=true;return{applied:true,notApplicable:true,mounting:'ADHESIVE'};}
 if(!rightFinishAllowed(mmeCatalogue.configuration))return{applied:false,reason:'Gold-only correction; silver hardware untouched'};
 if(rightFinishAttempts++)throw Error('One candidate only');
 if(masterBrass.anisotropy!==.3369177||!localProofHelper?.evidence().prepared||localProofHelper.evidence().strength!==.9)throw Error('Current accepted scene required');
 rightFinishMaterial=masterBrass.clone();rightFinishMaterial.name='Right fixing gold identity — isolated material colour';
 // clone() does not retain custom shader callbacks. Reuse the complete existing chain and key.
 rightFinishMaterial.onBeforeCompile=masterBrass.onBeforeCompile;
 rightFinishMaterial.customProgramCacheKey=masterBrass.customProgramCacheKey;
 rightFinishMaterial.color.setRGB(...rightFinishSetting.rightBaseColorLinear);
 for(const m of rightFixings)m.material=rightFinishMaterial;
 rightFinishApplied=true;return{applied:true,onlyChangedMaterialProperty:'color',oldColor:masterBrass.color.toArray(),newColor:rightFinishMaterial.color.toArray(),rightParts:rightFixings.map(m=>m.name)};
}
function restoreRightFinish(){for(const m of rightFixings)m.material=masterBrass;rightFinishApplied=false;return{restored:true};}
async function rightFinishAudit(){if(!reference)return{...(await brassProof.audit()),rightFinishApplied,actualRight:null,actualLeft:null,drawnHardware:{},rightHookIdentical:true,rightKeyIdentical:true,hardwareAbsent:true};return{...(await brassProof.audit()),rightFinishApplied,setting:rightFinishSetting,actualRight:rightFixings.length?brassMaterialAudit(rightFixings[0].material):null,actualLeft:leftFixings.length?brassMaterialAudit(leftFixings[0].material):null,drawnHardware:structuredClone(drawnHardware),rightHookIdentical:rightFixings.every(m=>m.material.onBeforeCompile===masterBrass.onBeforeCompile),rightKeyIdentical:rightFixings.every(m=>m.material.customProgramCacheKey===masterBrass.customProgramCacheKey),silverGuard:{MG:rightFinishAllowed({back:'MG'}),MS:rightFinishAllowed({back:'MS'})},leftMeshNames:leftFixings.map(m=>m.name),rightMeshNames:rightFixings.map(m=>m.name)};}
window.rightFinishProof={ready:true,apply:applyRightFinish,restore:restoreRightFinish,audit:rightFinishAudit,capture:async()=>{const c=await localReflectionProof.capture();return{...c,receipt:{...c.receipt,schema:'right-standoff-gold-v1',changedOnly:rightFinishApplied?'Right fixing material color only':'Current anisotropy0.3369177 image reproduced',audit:await rightFinishAudit()}};}};

async function scopedHardwareCoverage(selected){
 const w=1536,h=1920,fw=1024,fh=1280,rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,colorSpace:THREE.NoColorSpace,depthBuffer:true,stencilBuffer:false,samples:4});
 const opts={vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',toneMapped:false,depthTest:true,depthWrite:true,blending:THREE.NoBlending,side:THREE.FrontSide};
 const zero=new THREE.ShaderMaterial({...opts,fragmentShader:'void main(){gl_FragColor=vec4(0.0,0.0,0.0,1.0);}'}),one=new THREE.ShaderMaterial({...opts,fragmentShader:'void main(){gl_FragColor=vec4(1.0);}'});
 const saved={target:renderer.getRenderTarget(),cube:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,space:renderer.outputColorSpace,color:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha(),viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest(),auto:renderer.autoClear,background:scene.background,override:scene.overrideMaterial,shadowAuto:renderer.shadowMap.autoUpdate,shadowNeeds:renderer.shadowMap.needsUpdate,xr:renderer.xr.enabled};
 const changes=[],pixels=new Uint8Array(w*h*4);
 try{scene.traverse(o=>{if(!o.isMesh)return;changes.push({o,material:o.material,visible:o.visible});if(o.userData.cataloguePart){o.material=selected.includes(o)?one:zero;}else o.visible=false;});scene.background=null;scene.overrideMaterial=null;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);renderer.setClearColor(0,1);renderer.clear(true,true,true);renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,w,h,pixels);
 }finally{for(const c of changes){c.o.material=c.material;c.o.visible=c.visible;}scene.background=saved.background;scene.overrideMaterial=saved.override;renderer.xr.enabled=saved.xr;renderer.shadowMap.autoUpdate=saved.shadowAuto;renderer.shadowMap.needsUpdate=saved.shadowNeeds;renderer.toneMapping=saved.tone;renderer.toneMappingExposure=saved.exposure;renderer.outputColorSpace=saved.space;renderer.autoClear=saved.auto;renderer.setRenderTarget(saved.target,saved.cube,saved.mip);renderer.setClearColor(saved.color,saved.alpha);renderer.setViewport(saved.viewport);renderer.setScissor(saved.scissor);renderer.setScissorTest(saved.scissorTest);rt.dispose();zero.dispose();one.dispose();}
 const native=document.createElement('canvas');native.width=w;native.height=h;const ctx=native.getContext('2d'),im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dst=(y*w+x)*4,src=((h-1-y)*w+x)*4;im.data[dst]=im.data[dst+1]=im.data[dst+2]=pixels[src];im.data[dst+3]=255;}ctx.putImageData(im,0,0);
 const final=document.createElement('canvas');final.width=fw;final.height=fh;const c=final.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(native,0,0,fw,fh);
 return{native:await blobOf(native,'image/png'),final:await blobOf(final,'image/png'),evidence:{diagnosticOnly:true,method:'Selected actual three-part fixing with original depth/geometry/camera; canonical sheets are black opaque depth blockers. 4xMSAA, same native resolution and browser downsample.',nativeSize:[w,h],finalSize:[fw,fh],samples:4,geometryMaskNotFixedImage:true,hardwareNames:selected.map(m=>m.name)}};
}


rightFinishProof.masks=side=>scopedHardwareCoverage(side==='right'?rightFixings:leftFixings);

// Isolated live-view integration. Approved still calls retain their exact path.
// Only the existing scene is exposed; no source material or manufacturing mesh changes.
const {installLiveAdapter}=await import('/product-renderer/mobile-adaptive-v032/live-adapter.js');
function stopLegacyForLive(){manualOff=true;stopMotion('Live view uses its own optional phone-motion control.');mmeStill.setPaused(true);loaded=false;}
stopLegacyForLive();
window.mmeLive=installLiveAdapter({THREE,renderer,scene,camera,wall,plate,opening:B1_CAMERA_AUTHORITY,
 applyOpening:()=>applyB1CameraPose(renderer,camera),stopLegacy:stopLegacyForLive,
 prepareReflection:options=>{if(!localProofHelper)throw Error('Accepted local reflection is not ready');return localProofHelper.prepareCapture(options);},
 renderApproved:()=>rightFinishProof.capture(),catcherResources:()=>correctedCatcher.liveResources(),
 geometryEvidence,approvedAudit:rightFinishAudit,configuration:()=>({...mmeCatalogue.configuration,...window.lockedColourway?.configuration()}),
 geometryHash:()=>model.geometryHash,isReady:()=>!contextLost&&metrics.catalogueReady&&(rightFinishApplied||!rightFinishAllowed(mmeCatalogue.configuration))&&brassActive&&localProofHelper?.evidence().prepared});
const liveLegacyViewport=applyViewport,liveLegacyCameraPose=applyCameraPose;
applyViewport=function(...args){if(!window.mmeLive.freezeLegacyCamera)return liveLegacyViewport(...args);};
applyCameraPose=function(...args){if(!window.mmeLive.freezeLegacyCamera)return liveLegacyCameraPose(...args);};

// Read-only, opt-in draw evidence. This does not render or alter a shader,
// material, camera, scene, geometry, reflection, exposure, or saved address.
// arm() must run after canonical configuration, immediately before an
// existing approved still capture / live entry. Only the next matching
// backing draw is queried; normal interactive frames incur no GL queries.
(() => {
  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const finiteRGB = value => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
  const closeRGB = (a, b) => finiteRGB(a) && finiteRGB(b) && a.every((value, index) => Math.abs(value - b[index]) <= 0.000001);
  const hooks = new WeakMap();
  const programIds = new WeakMap();
  const state = {armed: false, armSequence: 0, drawSequence: 0, label: null, lastDraw: null, errors: []};
  let programCount = 0;
  const build = clone(WARM_GOLD_REVIEW);
  const note = error => {
    state.errors.push({armSequence: state.armSequence, message: error instanceof Error ? error.message : String(error)});
    if (state.errors.length > 10) state.errors.shift();
  };
  const materialState = material => material ? {
    uuid: material.uuid,
    name: material.name,
    type: material.type,
    colorLinear: material.color?.toArray() ?? null,
    metalness: material.metalness,
    roughness: material.roughness,
    ior: material.ior,
    clearcoat: material.clearcoat,
    clearcoatRoughness: material.clearcoatRoughness,
    anisotropy: material.anisotropy,
    envMapUUID: material.envMap?.uuid ?? null,
    envMapIntensity: material.envMapIntensity
  } : null;
  const cameraState = () => ({
    uuid: camera.uuid,
    position: camera.position.toArray(),
    quaternion: camera.quaternion.toArray(),
    matrixWorld: camera.matrixWorld.toArray(),
    projectionMatrix: camera.projectionMatrix.toArray(),
    fov: camera.fov,
    aspect: camera.aspect,
    near: camera.near,
    far: camera.far,
    zoom: camera.zoom
  });
  function observe(mesh, drawRenderer, drawScene, drawCamera, drawGeometry, drawMaterial) {
    if (!state.armed || drawRenderer !== renderer || drawScene !== scene || drawCamera !== camera ||
        drawMaterial !== masterGold || mesh.material !== masterGold) return;
    // Consume the arm even if verification fails; never hide a failure with a
    // later draw. The parent page may explicitly arm a subsequent capture.
    state.armed = false;
    state.drawSequence += 1;
    const record = {
      armSequence: state.armSequence,
      drawSequence: state.drawSequence,
      label: state.label,
      capturedAt: new Date().toISOString(),
      meshName: mesh.name,
      meshUUID: mesh.uuid,
      geometryUUID: drawGeometry?.uuid ?? null,
      canonicalGeometryHash: model?.geometryHash ?? null,
      configuration: clone(window.mmeCatalogue?.configuration ?? null),
      material: materialState(masterGold),
      expectedColorLinear: clone(build.expectedRGB),
      camera: cameraState(),
      renderer: {
        toneMapping: renderer.toneMapping,
        exposure: renderer.toneMappingExposure,
        outputColorSpace: renderer.outputColorSpace,
        frame: renderer.info?.render?.frame ?? null,
        targetUUID: renderer.getRenderTarget()?.uuid ?? null
      },
      programBoundToMaterial: false,
      gpuDiffuseLinear: null,
      matchesExpectedMaterialColor: false,
      matchesExpectedGPUColor: false,
      verified: false,
      scope: 'Actual main-camera gold backing draw. GPU diffuse is a material input, not a display-pixel or visual-match verdict.'
    };
    try {
      const gl = renderer.getContext();
      const program = renderer.properties.get(masterGold).currentProgram;
      if (!program?.program) throw Error('Gold material has no current compiled program at its draw.');
      const bound = gl.getParameter(gl.CURRENT_PROGRAM);
      record.programBoundToMaterial = bound === program.program;
      record.threeProgramId = program.id ?? null;
      if (!record.programBoundToMaterial) throw Error('The bound GL program is not the gold material program.');
      if (!programIds.has(bound)) programIds.set(bound, ++programCount);
      record.observedProgramId = programIds.get(bound);
      const uniform = gl.getUniformLocation(bound, 'diffuse');
      if (uniform == null) throw Error('The drawn gold program has no readable diffuse uniform.');
      const value = gl.getUniform(bound, uniform);
      record.gpuDiffuseLinear = value == null ? null : Array.from(value);
      if (!finiteRGB(record.gpuDiffuseLinear)) throw Error('The drawn gold diffuse uniform is not a finite RGB vector.');
      record.matchesExpectedMaterialColor = closeRGB(record.material.colorLinear, build.expectedRGB);
      record.matchesExpectedGPUColor = closeRGB(record.gpuDiffuseLinear, build.expectedRGB);
      record.materialMatchesGPU = closeRGB(record.material.colorLinear, record.gpuDiffuseLinear);
      record.verified = record.matchesExpectedMaterialColor && record.matchesExpectedGPUColor && record.materialMatchesGPU;
      if (!record.verified) throw Error('The drawn gold colour does not match this build’s declared material colour.');
    } catch (error) {
      record.error = error instanceof Error ? error.message : String(error);
      note(error);
    }
    state.lastDraw = record;
  }
  function installBackingHooks() {
    if (!masterGold) throw Error('Configure the approved gold scene before arming draw evidence.');
    let count = 0;
    scene.traverse(mesh => {
      if (!mesh.isMesh || !mesh.userData.catalogueSheet || mesh.material !== masterGold) return;
      count += 1;
      if (hooks.has(mesh)) return;
      const previous = mesh.onAfterRender;
      const hook = function(...args) {
        if (typeof previous === 'function') previous.apply(this, args);
        observe(this, ...args);
      };
      hooks.set(mesh, {previous, hook});
      mesh.onAfterRender = hook;
    });
    if (count !== 1) throw Error('Expected exactly one canonical gold backing mesh; found ' + count + '.');
    return count;
  }
  const api = {
    arm(label = 'approved-view') {
      state.armed = false;
      state.armSequence += 1;
      state.label = String(label).slice(0, 120);
      state.lastDraw = null;
      try {
        installBackingHooks();
        state.armed = true;
      } catch (error) {
        note(error);
      }
      return api.snapshot();
    },
    snapshot() {
      const hardwareDraws = clone(drawnHardware);
      const hardwareKeys = Object.keys(hardwareDraws);
      return clone({
        schema: 'mme-warm-gold-main-draw-evidence.v1',
        build,
        armed: state.armed,
        armSequence: state.armSequence,
        lastDraw: state.lastDraw,
        currentMaterial: materialState(masterGold),
        expectedColorLinear: build.expectedRGB,
        hardware: {
          currentLeft: materialState(masterBrass),
          currentRight: materialState(rightFinishMaterial),
          drawnParts: hardwareDraws,
          drawnPartCount: hardwareKeys.length,
          allSixPartsObserved: hardwareKeys.length === 6 &&
            hardwareKeys.filter(key => key.startsWith('left:')).length === 3 &&
            hardwareKeys.filter(key => key.startsWith('right:')).length === 3,
          scope: 'Preserved existing per-part hardware draw receipts; no standoff colour or finish is changed by this diagnostic.'
        },
        errors: state.errors,
        localRenderingStartedByDiagnostic: false,
        renderCallsMadeByDiagnostic: 0,
        visualMatchApproved: false
      });
    }
  };
  window.mmeGoldDiagnostic = Object.freeze(api);
})();

// Preparation access only; accepted product recipe unchanged.
window.mmeAnglePrepare=()=>renderer.compileAsync(scene,camera);

// Isolated rigid mounting translation, before visibility/reflection preparation.
// Vertex buffers, normals, rotations, materials, lights and wall remain untouched.
let mmeAssemblyPlacement=null;
window.mmeLowerHeroAssembly=()=>{
 if(mmeAssemblyPlacement)throw Error('Hero assembly has already been placed');
 if(correctedCatcher.evidence())throw Error('Place the assembly before shadow preparation');
 if(localProofHelper)throw Error('Place the assembly before local reflection preparation');
 const parts=scene.children.filter(o=>o.isMesh&&o.userData.cataloguePart);
 if(parts.filter(o=>o.userData.catalogueSheet).length!==2||parts.length!==2+(reference?model.fixingCentres.length*hardwareParts.length:0))throw Error('Unexpected canonical assembly');
 const rows=parts.map(o=>({o,before:o.position.toArray(),quaternion:o.quaternion.toArray(),scale:o.scale.toArray(),geometry:o.geometry,material:o.material}));
 for(const r of rows){if(r.quaternion.some((v,i)=>Math.abs(v-[0,0,0,1][i])>1e-9))throw Error('Unexpected pre-mount orientation');const [x,y,z]=r.before,c=Math.cos(MOUNT_ANGLE),s=Math.sin(MOUNT_ANGLE);r.o.position.set(c*x-s*y,s*x+c*y-.05,z);r.o.rotation.z=MOUNT_ANGLE;r.o.updateMatrixWorld(true);}
 scene.updateMatrixWorld(true);
 mmeAssemblyPlacement={rotationZRadians:MOUNT_ANGLE,translationMetres:[0,-.05,0],parts:rows.map(r=>{
  if(r.o.geometry!==r.geometry||r.o.material!==r.material)throw Error('Geometry or material changed during placement');
  return{name:r.o.name,isSheet:!!r.o.userData.catalogueSheet,before:r.before,after:r.o.position.toArray(),quaternion:r.o.quaternion.toArray(),scale:r.o.scale.toArray(),matrixWorld:r.o.matrixWorld.toArray(),geometryIdentityPreserved:true,materialIdentityPreserved:true};
 })};
 return mmeAssemblyPlacement;
};
window.mmeHeroPlacementEvidence=()=>({placement:mmeAssemblyPlacement,shadowInputs:correctedCatcher.evidence()?.meshInputs,shadowWindowCentre:correctedCatcher.evidence()?correctedCatcher.liveResources().centre:null,current:scene.children.filter(o=>o.isMesh&&o.userData.cataloguePart).map(o=>({name:o.name,position:o.position.toArray(),quaternion:o.quaternion.toArray(),scale:o.scale.toArray(),matrixWorld:o.matrixWorld.toArray()}))});

// Pure preflight before expensive preparation. The same guard runs again in
// helper creation and each reflected pass; it cannot authorise rotated geometry.
window.mmeValidateMountedAxes=()=>{
 scene.updateMatrixWorld(true);
 const canonicalMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.userData.cataloguePart)canonicalMeshes.push(o);});
 if(!mmeAssemblyPlacement)throw Error('Authorised 50 mm lowering has not been applied');
 return assertRetainedB1Axes({face:canonicalMeshes.find(o=>o.name==='Face'),back:canonicalMeshes.find(o=>o.name==='Backing'),canonicalMeshes,placement:mmeAssemblyPlacement,mounting,components:model.components});
};

// Standard baseline retained verbatim; experimental planar face is derived from existing front triangles.
function createLockedReflectionOwner(B){
 let geometry=null,reflector=null,destroyed=false,failure=null;const extras=[],detachers=[];
 function assertActive(){if(destroyed||B.cancelled)throw Error('Locked reflection preparation cancelled');}
 function dispose(){
  if(destroyed){if(failure)throw failure;return;}destroyed=true;
  const retired=reflector,owned=[['target',reflector?.getRenderTarget()],['material',reflector?.material],['geometry',geometry],...extras.map((v,i)=>['role-extra-'+i,v])],errors=[];
  reflector=geometry=null;
  try{retired?.removeFromParent();}catch(error){errors.push({owner:'parent',message:String(error.message||error)});}
  for(const [owner,value]of owned){try{value?.dispose();}catch(error){errors.push({owner,message:String(error.message||error)});}}
  for(const fn of detachers)try{fn();}catch(error){errors.push({owner:'role-detach',message:String(error.message||error)});}
  B.mark('lifecycle.destroyedLockedReflectionRelease',{owners:owned.filter(([,value])=>value).map(([owner])=>owner),errors});
  if(errors.length){failure=Error('Locked reflection release incomplete');throw failure;}
 }
 return{assertActive,dispose,ownResource(value){extras.push(value);return value;},onDispose(fn){detachers.push(fn);},ownGeometry(value){assertActive();geometry=value;return value;},ownReflector(value){assertActive();reflector=value;return value;}};
}
// Install an actual release owner before shadow/material preparation can fail.
const mirrorRoles=new Set(),reflectionOwners=new Set();let materialPairRuntime=null;
B.releaseDestroyedLockedReflection=()=>{const errors=[];for(const owner of reflectionOwners)try{owner.dispose();}catch(e){errors.push(e);}if(materialPairRuntime&&!materialPairRuntime.disposed)errors.push(Error('Material roles not quiesced'));if(errors.length)throw new AggregateError(errors,'Material release incomplete');reflectionOwners.clear();};
window.installLockedFinishes=async()=>{
 if(window.lockedColourway)throw Error('Locked finishes already installed');
 const env=await loadHDRI({THREE,renderer,id:'white_studio_06'});
 if(B.cancelled)throw Error('Material preparation cancelled');
 function createMirrorRole({role,id,mesh,recipe}){
 const reflectionOwner=createLockedReflectionOwner(B);reflectionOwners.add(reflectionOwner);reflectionOwner.assertActive();
 const standard=new THREE.MeshStandardMaterial({color:0xffdf73,metalness:1.0,roughness:0.05,envMapIntensity:1.0});
 reflectionOwner.ownResource(standard);standard.envMap=masterGold.envMap;standard.envMapRotation.copy(masterGold.envMapRotation);useDisplay(standard,0);
 const sheet={mesh,geometry:mesh.geometry},g=sheet.geometry;
 const {frontZ,vertices}=extractCanonicalFrontVertices(g);
 if(!vertices.length)throw Error('Canonical backing front not found');
 const planeGeometry=reflectionOwner.ownGeometry(new THREE.BufferGeometry());planeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 const reflector=reflectionOwner.ownReflector(new Reflector(planeGeometry,{color:0xffdf73,textureWidth:512,textureHeight:512,multisample:0,clipBias:0}));
 reflector.name='Isolated canonical '+role+' planar reflection';reflector.visible=false;reflector.renderOrder=1;
 sheet.mesh.updateMatrix();reflector.matrixAutoUpdate=false;reflector.matrix.copy(sheet.mesh.matrix).multiply(new THREE.Matrix4().makeTranslation(0,0,frontZ));sheet.mesh.parent.add(reflector);
 // HDR-safe multiplicative tint, not Reflector's default display-oriented overlay blend.
 reflector.material.uniforms.reflectionGain={value:4};
 reflector.material.uniforms.bypassGoldTint={value:false};
 const originalReflectorTint=reflector.material.uniforms.color.value.clone();
 const goldTintVariants={"D1":[0.9505463143644985,0.7408746413782838,0.2876991949425417],"D2":[0.9362435080925889,0.757965615792889,0.1605151466334326],"D3":[0.8995411208385696,0.7569188069988098,0.27895843167124457]};
 reflector.material.fragmentShader='uniform float reflectionGain; uniform bool bypassGoldTint;\n'+reflector.material.fragmentShader.replace('blendOverlay( base.rgb, color )','base.rgb * (bypassGoldTint ? vec3(1.0) : color) * reflectionGain');
 useDisplay(reflector.material,0);
 const diagnosticDisplayBypass={value:false},displayEvidence={compiled:false};
 const originalGoldCompile=reflector.material.onBeforeCompile;
 reflector.material.onBeforeCompile=function(shader,...args){
  originalGoldCompile.call(this,shader,...args);
  shader.uniforms.reflectionBypassDisplay=diagnosticDisplayBypass;
  shader.fragmentShader='uniform bool reflectionBypassDisplay;\n'+shader.fragmentShader;
  const present=shader.fragmentShader.includes('if(!planarCaptureLinear)');
  shader.fragmentShader=shader.fragmentShader.replace('if(!planarCaptureLinear)','if(!planarCaptureLinear && !reflectionBypassDisplay)').replace('#include <colorspace_fragment>','if(!planarCaptureLinear && reflectionBypassDisplay) gl_FragColor.rgb *= toneMappingExposure;\n#include <colorspace_fragment>');
  displayEvidence.compiled=true;displayEvidence.displayBranchInstalled=present;
 };
 const originalGoldKey=reflector.material.customProgramCacheKey();reflector.material.customProgramCacheKey=()=>originalGoldKey+'-cream-stage-inspection';
 reflector.getRenderTarget().texture.colorSpace=THREE.LinearSRGBColorSpace;
 const sides=new THREE.MeshStandardMaterial({color:0xffdf73,metalness:1,roughness:.05,envMapIntensity:1});
 reflectionOwner.ownResource(sides);sides.envMap=standard.envMap;sides.envMapRotation.copy(standard.envMapRotation);
 sides.onBeforeCompile=s=>{s.vertexShader='varying float backingNormalZ;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbackingNormalZ=normal.z;');s.fragmentShader='varying float backingNormalZ;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(backingNormalZ>.999)discard;');};
 sides.customProgramCacheKey=()=> 'reflector-proof-retained-backing-sides';useDisplay(sides,0);
 reflectionOwner.assertActive();const originalReflect=reflector.onBeforeRender;
 scene.updateMatrixWorld(true);
 // Approved locked captures never include experimental studio cards.
 // Keep the actual HDR environment and canonical reflection geometry unchanged.
 B.mark('materials.unusedControlSurfacesOmitted',{role,id});
 let reflectionPasses=0,mode='A',captureActive=false,captureEvidence=null;
 const capturedMeshes=new Set(),renderHooks=[];
 const captureFrames=[];let captureDepth=0;
 reflector.onBeforeRender=function(r,s,c,...rest){reflectionOwner.assertActive();
  const frame=captureFrames[captureDepth]??(captureFrames[captureDepth]={saved:{rotation:new THREE.Euler(),viewport:new THREE.Vector4(),scissor:new THREE.Vector4()},otherRoles:[]});captureDepth++;
  const {saved,otherRoles}=frame;let roleCount=0;
  for(const x of mirrorRoles)if(x.reflector!==reflector){const row=otherRoles[roleCount]??(otherRoles[roleCount]={});roleCount++;row.x=x;row.visible=x.reflector.visible;row.material=x.mesh.material;x.reflector.visible=false;x.mesh.material=x.standard;}otherRoles.length=roleCount;
  saved.background=s.background;saved.rotation.copy(s.backgroundRotation);saved.intensity=s.backgroundIntensity;saved.blur=s.backgroundBlurriness;saved.tone=r.toneMapping;saved.space=r.outputColorSpace;r.getViewport(saved.viewport);r.getScissor(saved.scissor);saved.scissorTest=r.getScissorTest();
  try{
   s.background=env.raw;s.backgroundRotation.copy(standard.envMapRotation);s.backgroundIntensity=1;s.backgroundBlurriness=0;
   planarCaptureLinear.value=true;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;
   captureActive=true;capturedMeshes.clear();
   originalReflect.call(this,r,s,c,...rest);reflectionPasses++;
   captureEvidence={pass:reflectionPasses,mode,backgroundIsLoadedHDR:s.background===env.raw,backgroundTextureUUID:s.background?.uuid,source:'white_studio_06_2k.hdr',sourceDimensions:[env.raw.image?.width,env.raw.image?.height],rotationRadians:s.backgroundRotation.toArray().slice(0,3),backgroundIntensity:s.backgroundIntensity,backgroundBlur:s.backgroundBlurriness,linearCapture:r.outputColorSpace===THREE.LinearSRGBColorSpace,noCaptureToneMapping:r.toneMapping===THREE.NoToneMapping,target:[reflector.getRenderTarget().width,reflector.getRenderTarget().height],studioSurfaceDraws:0,meshDrawNames:[...capturedMeshes],goldGain:reflector.material.uniforms.reflectionGain.value,tintBypassed:reflector.material.uniforms.bypassGoldTint.value,displayBypassed:diagnosticDisplayBypass.value,displayExposure:r.toneMappingExposure};
  }finally{
   captureActive=false;for(const {x,visible,material}of otherRoles){x.reflector.visible=visible;x.mesh.material=material;}
   planarCaptureLinear.value=false;s.background=saved.background;s.backgroundRotation.copy(saved.rotation);s.backgroundIntensity=saved.intensity;s.backgroundBlurriness=saved.blur;r.toneMapping=saved.tone;r.outputColorSpace=saved.space;r.setViewport(saved.viewport);r.setScissor(saved.scissor);r.setScissorTest(saved.scissorTest);
   for(const row of otherRoles){row.x=null;row.material=null;}saved.background=null;captureDepth--;
  }
 };
 const api={
  accepts(mesh){return mesh===sheet.mesh&&mesh.geometry===g&&(mesh.material===standard||mesh.material===sides);},
  select(next){reflectionOwner.assertActive();if(!['GOLD','SILVER','ROSE'].includes(next))throw Error('Unknown locked finish');if(sheet.mesh.geometry!==g)throw Error('Canonical backing changed');mode=next;const silver=next==='SILVER',rose=next==='ROSE';reflector.material.uniforms.color.value.fromArray(rose?[0.5840784178830671,0.2746773120495699,0.22322795730611386]:silver?[1,1,1]:goldTintVariants.D1);reflector.material.uniforms.bypassGoldTint.value=silver;reflector.material.uniforms.reflectionGain.value=rose?4.2:4;diagnosticDisplayBypass.value=true;cutWallSpecular.value=.4;sides.color.set(rose?0xc98f82:silver?0xffffff:0xffdf73);sheet.mesh.material=sides;reflector.visible=true;return{mode,tintLinear:reflector.material.uniforms.color.value.toArray(),reflectionGain:reflector.material.uniforms.reflectionGain.value,agxBypass:true,cutWallSpecular:.4,innerClearcoat:rose?.09:.18,innerDiffuseLift:rose?1.16:1,displayExposure:renderer.toneMappingExposure,geometryUnchanged:sheet.mesh.geometry===g,target:[512,512]};},
  stats(){return{captureEvidence,displayEvidence,captureSurfacesEnabled:false,controlSurfaces:{enabled:false,surfaces:0,triangles:0,geometryBytes:0,completedSurfaceDrawCalls:0,additionalRenderTargets:0,additionalRenderPasses:0,extraTextures:0},mode,reflectionPasses,target:[512,512],colourMiB:2,depthEstimateMiB:1,rendererTextureCount:renderer.info.memory.textures,rendererGeometryCount:renderer.info.memory.geometries};}
 };

 const previousMaterial=mesh.material;api.select(recipe.mode);mesh.material=previousMaterial;reflector.visible=false;const entry={reflector,mesh,standard};mirrorRoles.add(entry);let destroyed=false;return {role,id,geometry:g,material:sides,activate(){if(destroyed)throw Error('Mirror role released');reflector.visible=true;},deactivate(){reflector.visible=false;},dispose(){if(destroyed)return;destroyed=true;mirrorRoles.delete(entry);captureFrames.length=0;for(const h of renderHooks)if(h.object.onAfterRender===h.installed)h.object.onAfterRender=h.previous;reflectionOwner.dispose();reflectionOwners.delete(reflectionOwner);},stats:api.stats};

 }
 const faceMesh=scene.children.find(o=>o.name==='Face'&&o.userData.catalogueSheet),faceGeometry=faceMesh.geometry;
 // Existing catalogue Anthracite calibration. Same classified surface/lighting/display logic.
 let anthracite,roseSage;
 function getAnthracite(){if(anthracite)return anthracite;
 anthracite=masterSage.clone();anthracite.color.setRGB(.0671086013,.0601129942,.0561538748);
 const sageHook=masterSage.onBeforeCompile,sageKey=masterSage.customProgramCacheKey();
 anthracite.onBeforeCompile=function(shader,...args){sageHook.call(this,shader,...args);shader.fragmentShader=shader.fragmentShader.replace('vec3(.14731900394,.18731667101,.07828831673)','vec3(.0671086013,.0601129942,.0561538748)');};
 anthracite.customProgramCacheKey=()=>sageKey+'-catalogue-anthracite';
 return anthracite;}
 function getRoseSage(){if(roseSage)return roseSage;
 const roseInnerClearcoat={value:.09},roseInnerDiffuseLift={value:1.16};
 roseSage=masterSage.clone();roseSage.userData.proofDisplay=false;
 roseSage.onBeforeCompile=s=>{classShader(s);s.uniforms.cutWallSpecular=cutWallSpecular;s.uniforms.roseInnerClearcoat=roseInnerClearcoat;s.uniforms.roseInnerDiffuseLift=roseInnerDiffuseLift;s.fragmentShader="uniform float cutWallSpecular; uniform float roseInnerClearcoat; uniform float roseInnerDiffuseLift;\n"+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace("#include <lights_fragment_end>","#include <lights_fragment_end>\nreflectedLight.directDiffuse *= mix(1.0,roseInnerDiffuseLift,innerWall); reflectedLight.indirectDiffuse *= mix(1.0,roseInnerDiffuseLift,innerWall);");s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat outsideWall=1.0-step(0.1,abs(vSurface-2.0));float innerWall=step(2.5,vSurface);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14731900394,.18731667101,.07828831673),outsideWall);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.5,.22,outsideWall),.12,innerWall);');s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',THREE.ShaderChunk.lights_physical_fragment.replace('float specularIntensityFactor = specularIntensity;','float specularIntensityFactor = mix(.4,mix(1.0,cutWallSpecular,innerWall),step(1.5,vSurface));')+'\nmaterial.clearcoat=roseInnerClearcoat*innerWall;material.clearcoatRoughness=.03;');};roseSage.customProgramCacheKey=()=> 'rose-inner-wall-lift-v1';
 useDisplay(roseSage,0);cyclesEnv.bindMaterial(roseSage);
 installZeroClearcoatSampleGuard({THREE,material:roseSage,control:zeroClearcoatControl});
 return roseSage;}

 const backMesh=scene.children.find(o=>o.name==='Backing'&&o.userData.catalogueSheet);
 const {createMaterialRoleFactory}=await import('./material-roles.mjs');
 const factory=createMaterialRoleFactory({catalogue,THREE,templates:{sage:masterSage,get anthracite(){return getAnthracite();},get roseSage(){return getRoseSage();}},retainedCatalogueMaterial:id=>{
 // Preserve RP's approved colour and matt finish; bind the established studio lighting/display.
 const material=materialFor(id);if(id==='RP'){useDisplay(material,0);cyclesEnv.bindMaterial(material);}
 return material;
},
 assertClassifiedGeometry(mesh){if(!mesh.geometry?.attributes?.canonicalSurfaceClass)throw Error('Classified canonical mesh required');},
 glossEnvironment:{texture:env.pmrem,id:'white_studio_06',borrowed:true},createMirrorRole});
 let current=null,leases=null,closed=false,disposePromise=null;
 const sceneMeshes={face:faceMesh,back:backMesh},originalGeometries={face:faceMesh.geometry,back:backMesh.geometry};
 const modePairs={GOLD:{face:'SG',back:'MG'},SILVER:{face:'AN',back:'MS'},ROSE:{face:'SG',back:'MRG'}};
 const runtime=materialPairRuntime=window.lockedColourway={
 get disposed(){return closed&&factory.activeRoles===0;},
 acceptsFace(mesh){return mesh===faceMesh&&mesh.geometry===originalGeometries.face&&mesh.material===leases?.face.material;},
 configuration(){return current?{face:current.face,back:current.back}:{face:'SG',back:'MG'};},
 async selectPair(pair){
  if(closed||B.cancelled)throw Error('Material owner closing');
  const config={...mmeCatalogue.configuration,...pair};if(config.face===config.back)throw Error('Front and backing must differ');factory.plan(config);
  for(const role of ['face','back'])if(sceneMeshes[role].geometry!==originalGeometries[role])throw Error('Canonical material-role geometry changed');
  const update=await updateMaterialRoles({current,config,prior:leases,meshes:sceneMeshes,factory,isClosing:()=>closed||B.cancelled,
   assertCurrent:()=>{if(closed||B.cancelled)throw Error('Material preparation cancelled');},
   prepare:async()=>{
   const retired=scene.children.filter(l=>l.isLight&&l.castShadow&&l.intensity===0&&l.name==='B1 key rectangle visibility sample').map(light=>({light,visible:light.visible}));if(retired.length!==9)throw Error('Live compile light identity mismatch');for(const x of retired)x.light.visible=false;try{await prepareSelectedShaders({THREE,renderer,scene,camera,wall,mirrors:mirrorRoles,environment:env,linearCapture:planarCaptureLinear,assertCurrent:()=>{if(closed||B.cancelled)throw Error('Material preparation cancelled');}});}finally{for(const x of retired)x.light.visible=x.visible;}if(closed||B.cancelled)throw Error('Material preparation cancelled');
   },commit:next=>{leases=next;current=config;}});
  globalThis.MMEPerf?.mark('materials.roleUpdate',{...update,face:config.face,back:config.back,activeRoles:factory.activeRoles,mirrorRoles:mirrorRoles.size});
  return {configuration:this.configuration(),geometryUnchanged:true,roles:{face:{id:config.face,placement:'face'},back:{id:config.back,placement:'back'}}};
 },
 select(mode){if(!modePairs[mode])throw Error('Unknown colourway');return this.selectPair(modePairs[mode]);},
 async prepare(){return this;},
 stats(){return {configuration:this.configuration(),activeRoles:factory.activeRoles,mirrorRoles:mirrorRoles.size};},
 dispose(){if(disposePromise)return disposePromise;closed=true;disposePromise=factory.dispose().finally(()=>{anthracite?.dispose();roseSage?.dispose();anthracite=roseSage=null;leases=null;});return disposePromise;}
 };
 window.reflectorGoldReview={accepts:mesh=>mesh===backMesh&&mesh.geometry===originalGeometries.back&&mesh.material===leases?.back.material,stats:()=>runtime.stats()};
 return runtime;
};
