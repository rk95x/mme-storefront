import * as THREE from 'three';
import { RGBELoader } from './vendor/RGBELoader.js';
import {initial, catalogue, attachControls, contactTexture, hardwareParts} from './catalogue.mjs';
const startModel=await initial;let frameScale=1,wallUniforms,wallTexture;const catalogueMaterials=new Map();
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rad=Math.PI/180;
const params=new URLSearchParams(location.search), HOME={yaw:-16.60838,pitch:0,zoom:1};
const blind=params.get('blind')==='1';
let mounting=startModel.config.fixing;
let reference=mounting==='STANDOFF';
const BASE=[.26349198818206787,.02911141514778137,.5888126606941223];
const baseAz=Math.atan2(BASE[0],BASE[2]), baseElev=Math.atan2(BASE[1],Math.hypot(BASE[0],BASE[2])), baseDist=Math.hypot(...BASE);
let view={...HOME}, current={...HOME}, face=startModel.config.face, back=startModel.config.back, quality=params.get('quality')==='low'?'low':'high';
const silverLightBalance={value:back==='MS'?1:0};
let hardwareMaterial;let rawEnvironment;const sharpEnv={value:null};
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
 if(manualOff||listening||permissionPending)return;motionWanted=true;const D=window.DeviceOrientationEvent;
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
 const now=performance.now(),q=quat(Number.isFinite(e.alpha)?e.alpha:0,e.beta,e.gamma);if(sensorAt&&now-sensorAt>1500)neutral=null;sensorAt=now;
 if(!neutral){neutral=q;anchor={...view};}let d=mul([neutral[0],-neutral[1],-neutral[2],-neutral[3]],q);if(d[0]<0)d=d.map(x=>-x);
 const n=Math.hypot(d[1],d[2],d[3]),scale=n>1e-8?2*Math.atan2(n,d[0])/rad/n:0,angle=(screen.orientation?.angle??(Number(window.orientation)||0))*rad,x=d[1]*scale,y=d[2]*scale;
 view.yaw=clamp(anchor.yaw+clamp((y*Math.cos(angle)-x*Math.sin(angle))*.65,-58.5,58.5),HOME.yaw-58.5,HOME.yaw+58.5);
 view.pitch=clamp(anchor.pitch+clamp(-(x*Math.cos(angle)+y*Math.sin(angle))*.585,-26,26),-26,26);
 motionAt=now;active=true;motionUi('Tilt to explore. Pinch to zoom. Recenter sets a new neutral position.');
}
function recenter(){view={...HOME};neutral=null;points.clear();pinch=0;motionUi(active?'Hold your phone naturally. Neutral position reset.':undefined)}
function preset(name){neutral=null;stopMotion();if(name==='front')view={yaw:-baseAz/rad,pitch:baseElev/rad,zoom:1};else if(name==='oblique')view={yaw:12,pitch:-6,zoom:1};else if(name==='close')view={yaw:18,pitch:5,zoom:.55};else view={...HOME};}
function bumpTexture(){const w=256,a=new Uint8Array(w*w*4);let seed=9182;for(let i=0;i<a.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const v=105+(seed%45);a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}const t=new THREE.DataTexture(a,w,w);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(22,22);t.needsUpdate=true;return t}
async function environment(){const version=++envVersion;$('quality').disabled=true;try{const response=await fetch(`assets/environment-neutral-${quality==='low'?1024:2048}.hdr.gz`);if(!response.ok)throw Error('HDR unavailable');const parsed=new RGBELoader().parse(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());const hdr=new THREE.DataTexture(parsed.data,parsed.width,parsed.height,THREE.RGBAFormat,parsed.type);hdr.colorSpace=THREE.LinearSRGBColorSpace;hdr.minFilter=THREE.LinearFilter;hdr.magFilter=THREE.LinearFilter;hdr.needsUpdate=true;hdr.flipY=true;if(version!==envVersion){hdr.dispose();return}const pmrem=new THREE.PMREMGenerator(renderer);const next=pmrem.fromEquirectangular(hdr);scene.environment=next.texture;envTarget?.dispose();envTarget=next;rawEnvironment?.dispose();rawEnvironment=hdr;sharpEnv.value=hdr;pmrem.dispose();metrics.environmentResolution=quality==='low'?1024:2048;}finally{if(version===envVersion)$('quality').disabled=false}}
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
function animate(t){requestAnimationFrame(animate);if(!loaded||contextLost||document.hidden){lastFrame=0;return}const dt=lastFrame?t-lastFrame:0;lastFrame=t;const k=1-Math.exp(-Math.min(dt||16,100)/120);for(const key of ['yaw','pitch','zoom'])current[key]+=(view[key]-current[key])*k;
 applyCameraPose(current);renderer.render(scene,camera);
 if(metrics.firstVisibleFrameMs===null){requestAnimationFrame(()=>{metrics.firstVisibleFrameMs=performance.now();metrics.interactiveMs=performance.now();$('status').textContent=blind?'READY':'LIVE · RENDERING ON THIS DEVICE';});metrics.firstVisibleFrameMs=-1;statsStart=t;}
 if(dt){frames++;frameSum+=dt;worstFrame=Math.max(worstFrame,dt);if(metrics.frameIntervals.length<36000)metrics.frameIntervals.push(dt);if(benchmark){benchmark.frames++;benchmark.sum+=dt;benchmark.worst=Math.max(benchmark.worst,dt)}}
 if(colourAt){metrics.colourLatencyMs.push(performance.now()-colourAt);colourAt=0}if(motionAt){if(metrics.motionSamples.length>=1000)metrics.motionSamples.shift();metrics.motionSamples.push(performance.now()-motionAt);motionAt=0}
 if(benchmark&&t-benchmark.start>=60000){metrics.benchmark={...benchmark,finished:true,averageFps:benchmark.frames*1000/benchmark.sum,minimumInstantaneousFps:1000/benchmark.worst,actualDurationMs:t-benchmark.start,quality};benchmark=null;$('benchmark').disabled=false;$('benchmark').textContent='Run 60-second test';$('metrics').textContent=JSON.stringify(snapshot(),null,2)}
 if(t-(metrics.lastUiUpdate||0)>1000){metrics.lastUiUpdate=t;if(benchmark)$('benchmark').textContent=`Measuring… ${Math.ceil((60000-t+benchmark.start)/1000)}s`;if($('metrics').parentElement.open)$('metrics').textContent=`Average ${frameSum?(1000*frames/frameSum).toFixed(1):'—'} FPS · Minimum ${worstFrame?(1000/worstFrame).toFixed(1):'—'}\nFirst frame: ${Math.round(metrics.firstVisibleFrameMs)} ms\n${renderer.info.render.triangles.toLocaleString()} triangles · ${renderer.info.render.calls} draw calls\n${quality} quality · No server rendering`}
}
async function init(){
 renderer=new THREE.WebGLRenderer({canvas:$('canvas'),antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.SRGBColorSpace;THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; return color / (1.0 + max(color.r,max(color.g,color.b))); }');renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.3;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const gl=renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info');metrics.gpuRenderer=gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);scene=new THREE.Scene();scene.background=new THREE.Color('#d8d0b8');scene.environmentIntensity=.6;scene.environmentRotation.set(1.57,0,0);camera=new THREE.PerspectiveCamera(35,1,.001,10);
 faceMaterial=new THREE.MeshPhysicalMaterial({roughness:.44,metalness:0,clearcoat:0,specularIntensity:.4,ior:1.49});cutMaterial=new THREE.MeshPhysicalMaterial({roughness:.16,metalness:0,clearcoat:.35,clearcoatRoughness:.12,ior:1.49});backMaterial=new THREE.MeshStandardMaterial({metalness:1,roughness:.009,envMapIntensity:1.1});
 const m=startModel.model;model=m;const wallAO=contactTexture(m.contact);wallTexture=wallAO;
 hardwareMaterial=new THREE.MeshStandardMaterial({metalness:1,roughness:.14});hardwareMaterial.onBeforeCompile=shader=>{shader.vertexShader='varying float vCap;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvCap=step(0.9,abs(normal.z));');shader.fragmentShader='varying float vCap;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.22,0.14,vCap);')};
 installGeometry(m,startModel.config);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.62,.52,.35),roughness:.94,bumpMap:bumpTexture(),bumpScale:.00008}));wall.receiveShadow=true;scene.add(wall);
 // Wall-only static hemisphere occlusion baked from the canonical meshes at
 // their true wall distances. No screen-space pass or per-frame scene work.
 wallAO.colorSpace=THREE.NoColorSpace;wallAO.generateMipmaps=true;wallAO.minFilter=THREE.LinearMipmapLinearFilter;
 wall.material.onBeforeCompile=shader=>{wallUniforms=shader.uniforms;shader.uniforms.wallAO={value:wallTexture};shader.uniforms.wallSpan={value:new THREE.Vector2(model.contact.width,model.contact.height)};shader.vertexShader='varying vec2 vWallUV;\nuniform vec2 wallSpan;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWallUV=position.xy/wallSpan+0.5;');shader.fragmentShader='varying vec2 vWallUV;\nuniform sampler2D wallAO;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nfloat insideWall=step(0.0,vWallUV.x)*step(vWallUV.x,1.0)*step(0.0,vWallUV.y)*step(vWallUV.y,1.0);reflectedLight.indirectDiffuse*=mix(1.0,texture2D(wallAO,vWallUV).r,0.65*insideWall);');};
 light=new THREE.DirectionalLight(0xffffff,1.8);light.position.set(-.95,.9,.7);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-.25,right:.25,top:.25,bottom:-.25,near:.1,far:2});light.shadow.bias=-.00002;light.shadow.normalBias=.00012;light.shadow.radius=3;light.shadow.blurSamples=8;scene.add(light);const fill=new THREE.PointLight(0xffffff,.22,3,2);fill.position.set(-.3,.45,.4);scene.add(fill);scene.add(new THREE.HemisphereLight(0xffffff,0x8e8765,.18));
 faceMaterial.onBeforeCompile=shader=>{shader.vertexShader='varying float vCut;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvCut = 1.0-step(0.9,abs(normal.z));');shader.fragmentShader='varying float vCut;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.5,0.18,vCut);');shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',THREE.ShaderChunk.lights_physical_fragment.replace('float specularIntensityFactor = specularIntensity;','float specularIntensityFactor = mix(specularIntensity,1.0,vCut);'));};backMaterial.onBeforeCompile=shader=>{shader.uniforms.sharpEnvironment=sharpEnv;shader.vertexShader='varying float vBackFace;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvBackFace=step(0.9,abs(normal.z));');shader.fragmentShader='varying float vBackFace;\nuniform sampler2D sharpEnvironment;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.12,0.009,vBackFace);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vBackFace;diffuseColor.rgb*=mix(0.65,1.0,vBackFace);');shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );','vec3 d = normalize(envMapRotation * reflectVec); vec2 uv=vec2(atan(d.z,d.x)*0.159154943+0.5,asin(clamp(d.y,-1.0,1.0))*0.318309886+0.5); vec4 envMapColor = mix(textureCubeUV(envMap,envMapRotation * reflectVec,roughness),texture2D(sharpEnvironment,uv),vBackFace);')); };
 const faceShader=faceMaterial.onBeforeCompile;
 faceMaterial.onBeforeCompile=shader=>{faceShader(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('return PI * envMapColor.rgb * envMapIntensity;','vec3 neutralIrradiance=mix(vec3(dot(envMapColor.rgb,vec3(0.2126,0.7152,0.0722))),envMapColor.rgb,0.25);return PI * neutralIrradiance * envMapIntensity * 0.8;'));};
 const neutralSilver=`uniform float silverLightBalance;
 vec3 balanceSilverLight(vec3 c){float y=dot(c,vec3(0.2126,0.7152,0.0722));float cool=clamp((c.b-c.r)/max(y,0.0001)*3.0,0.0,1.0)*smoothstep(0.75,1.0,c.b/max(c.g,0.0001));return mix(c,vec3(y),0.85*cool*silverLightBalance);}
 `;
 for(const material of [backMaterial,hardwareMaterial]){material.customProgramCacheKey=()=>material===backMaterial?'mirror-light-balance04':'hardware-light-balance04';const originalShader=material.onBeforeCompile;material.onBeforeCompile=shader=>{originalShader(shader);shader.uniforms.silverLightBalance=silverLightBalance;shader.fragmentShader=neutralSilver+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment);shader.fragmentShader=shader.fragmentShader.replace('return envMapColor.rgb * envMapIntensity;','return balanceSilverLight(envMapColor.rgb) * envMapIntensity;');};}
 palette();attachControls({change:changeCatalogue,materials:setCatalogueMaterials,pending:hideGeometry});$('quality').value=quality;await environment();renderer.shadowMap.enabled=quality!=='low';resize();await renderer.compileAsync(scene,camera);loaded=true;metrics.geometryParts=m.components.map(c=>({name:c.name,triangles:c.indices?c.indices.length/3:c.positions.length/9,z:c.z}));metrics.geometryHash=m.geometryHash;metrics.mounting=mounting;metrics.catalogueVersion=catalogue.version;metrics.mountingAuthority='Pinned catalogue admission and canonical per-product manufacturing compiler';metrics.motionReuse='Relative quaternion Z-X-Y, gains .65/.585, 58.5/26 degree range, 120ms smoothing';
 if(params.has('view'))preset(params.get('view'));if((navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)&&!manualOff)void enableMotion();requestAnimationFrame(animate);
}
document.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>{if(!loaded)return;face=b.dataset.face;palette()});document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{if(!loaded)return;back=b.dataset.back;palette()});document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>preset(b.dataset.view));
$('motion').onclick=()=>{if(listening||active){manualOff=true;stopMotion();}else{manualOff=false;void enableMotion(true)}try{sessionStorage.setItem('mme-browser-motion',manualOff?'off':'on')}catch{}};
$('motion-short').onclick=()=>$('motion').click();$('reset').onclick=recenter;$('recenter').onclick=recenter;$('near').onclick=()=>view.zoom=clamp(view.zoom*.94,.55,2.5);$('far').onclick=()=>view.zoom=clamp(view.zoom/.94,.55,2.5);
$('quality').onchange=async()=>{quality=$('quality').value;renderer.shadowMap.enabled=quality!=='low';renderer.shadowMap.needsUpdate=true;resize();try{await environment()}catch(e){$('hint').textContent='Environment quality change failed; current lighting retained.'}};
const separation=()=>{const p=[...points.values()];return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};
$('stage').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});pinch=separation();$('stage').setPointerCapture(e.pointerId)});
$('stage').addEventListener('pointermove',e=>{const old=points.get(e.pointerId);if(!old)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2){const d=separation();if(pinch&&d)view.zoom=clamp(view.zoom*pinch/d,.55,2.5);pinch=d;}else if(points.size===1&&!active){view.yaw=clamp(view.yaw+(e.clientX-old.x)*.1,-80,55);view.pitch=clamp(view.pitch+(e.clientY-old.y)*.07,-55,55)}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('stage').addEventListener(event,e=>{points.delete(e.pointerId);pinch=separation();if(active)neutral=null});
$('stage').addEventListener('wheel',e=>{e.preventDefault();view.zoom=clamp(view.zoom*Math.exp(e.deltaY*.0004),.55,2.5)},{passive:false});
$('stage').addEventListener('keydown',e=>{if(e.target.closest('button'))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))stopMotion();if(e.key==='ArrowLeft')view.yaw=clamp(view.yaw-5,-80,55);if(e.key==='ArrowRight')view.yaw=clamp(view.yaw+5,-80,55);if(e.key==='ArrowUp')view.pitch=clamp(view.pitch-5,-55,55);if(e.key==='ArrowDown')view.pitch=clamp(view.pitch+5,-55,55);if(e.key==='+')$('near').click();if(e.key==='-')$('far').click();if(e.key==='Home')recenter()}});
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
window.mmeViewer={snapshot,preset,setEnvironmentRotation:r=>{scene.environmentRotation.set(r[0],r[1],r[2]||0)},setView:v=>{stopMotion();view={yaw:clamp(v.yaw??view.yaw,-80,55),pitch:clamp(v.pitch??view.pitch,-55,55),zoom:clamp(v.zoom??view.zoom,.55,2.5)}},getMeshEvidence:()=>scene.children.filter(x=>['Face','Backing'].includes(x.name)).map(x=>({name:x.name,position:x.position.toArray(),bounds:x.geometry.boundingBox,vertices:x.geometry.attributes.position.count})),recenter};
init().catch(e=>{$('error').hidden=false;$('error').textContent='The 3D viewer could not start: '+e.message+'. Try a current browser with WebGL enabled, or reload using Battery saver (?quality=low).';$('status').textContent='Viewer unavailable';metrics.error=e.message;document.getElementById('photographic-fallback').open=true;console.error(e)});

let clearContact;
function hideGeometry(){for(const mesh of scene?.children||[])if(mesh.userData.cataloguePart)mesh.visible=false;if(renderer)renderer.shadowMap.needsUpdate=true;if(wallUniforms){clearContact??=contactTexture({pixels:new Uint8Array([255,255,255,255]),W:1,H:1});wallUniforms.wallAO.value=clearContact}metrics.catalogueReady=false;}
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
async function changeCatalogue(m,config){installGeometry(m,config);const previous=wallTexture;wallTexture=contactTexture(m.contact);if(wallUniforms){wallUniforms.wallAO.value=wallTexture;wallUniforms.wallSpan.value.set(m.contact.width,m.contact.height)}previous?.dispose();palette();renderer.shadowMap.needsUpdate=true;resize();$('status').textContent='LIVE · RENDERING ON THIS DEVICE';$('error').hidden=true;metrics.personalisationCompleteAt=performance.now();}

function applyViewport(w,h,ratio){renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;
 // Same horizontal-in-portrait / vertical-in-landscape policy as frozen V1.
 const horizontal=21.457717895507812*rad;camera.fov=2*Math.atan(Math.tan(horizontal/2)*Math.max(1,camera.aspect/(1526/1230))/camera.aspect)/rad;camera.updateProjectionMatrix();}
function applyCameraPose(current){const az=baseAz+current.yaw*rad,elev=clamp(baseElev-current.pitch*rad,-1.1,1.1),dist=baseDist*current.zoom*frameScale;camera.position.set(dist*Math.cos(elev)*Math.sin(az),dist*Math.sin(elev),(reference?.013:.007)+dist*Math.cos(elev)*Math.cos(az));camera.lookAt(0,0,reference?.013:.007);}

window.STILL_RENDERER_HASH="38bc1dcbff6b5a383c07061def97afb2bcaae6ddff8846533a4f1182c072e173";window.STILL_ASSETS_HASH="fdade0d1f751ea5bce4bb860dba1a4942c18f6c7fc0eb48fc515f9c7852cd258";window.STILL_PIPELINE_HASH="7ce807e6a0805969626b0e167389bd6562579ffaad49a4283f6f94d5531c4595";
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
   applyViewport(width,height,1);applyCameraPose(HOME);
   const cameraIdentity={preset:'approved-v1-opening',orbit:{...HOME},position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov,aspect:camera.aspect,near:camera.near,far:camera.far,projection:camera.projectionMatrix.toArray(),target:[0,0,reference?.013:.007],frameScale:typeof frameScale==='undefined'?1:frameScale};
   const identity={schema:'mme-browser-still-proof-v2',configuration:JSON.parse(approved),geometryHash:model.geometryHash,geometrySourceArtifactHash:model.artifactHash,policyHash:model.policyHash,catalogueVersion:catalogue.version,rendererSource:window.STILL_RENDERER_HASH,assetsHash:window.STILL_ASSETS_HASH,capturePipelineHash:window.STILL_PIPELINE_HASH,approvedRenderer:'caeb8856461e6b43421a9dd9ac8f271dc1e0c02e',environmentResolution:metrics.environmentResolution,camera:cameraIdentity,width,height,format,quality:compression};
   const configHash=await digest(stable(identity));
   renderer.render(scene,camera);
   // Copy immediately after render; preserveDrawingBuffer is unnecessary.
   const copy=document.createElement('canvas');copy.width=width;copy.height=height;copy.getContext('2d',{colorSpace:'srgb'}).drawImage(renderer.domElement,0,0);
   const renderedAt=performance.now(),blob=await blobOf(copy,format,compression);
   if(blob.type!==format)throw Error('Browser does not support requested encoder');
   const png=format==='image/png'?blob:includePng?await blobOf(copy,'image/png'):null;
   let thumbnail=null;if(includeThumbnail){const thumb=document.createElement('canvas');thumb.width=384;thumb.height=Math.round(384*height/width);const tc=thumb.getContext('2d',{colorSpace:'srgb'});tc.imageSmoothingQuality='high';tc.drawImage(copy,0,0,thumb.width,thumb.height);thumbnail=await blobOf(thumb,'image/webp',.86)}
   if(stable(window.mmeCatalogue.configuration)!==requested||stable(metrics.configuration)!==approved||!metrics.catalogueReady)throw Error('Selection changed during capture; stale result discarded');
   return {blob,png,thumbnail,receipt:{...identity,configHash,imageSha256:await digest(await blob.arrayBuffer()),pngSha256:png?await digest(await png.arrayBuffer()):null,bytes:blob.size,pngBytes:png?.size??0,thumbnailBytes:thumbnail?.size??0,renderCopyMs:renderedAt-started,captureAndEncodeMs:performance.now()-started,checkoutVerified:false,source:'customer-browser',createdAt:new Date().toISOString()}};
  }finally{current=oldView;view=oldTarget;const previous=window.__stillRestoreViewport;if(previous){applyViewport(previous.width,previous.height,previous.ratio);applyCameraPose(current);delete window.__stillRestoreViewport}loaded=!stillPaused;stillBusy=false;}
 }
};

window.mmeStill.openingView=()=>{current={...HOME};view={...HOME};applyCameraPose(current)};window.mmeStill.resumeMotion=()=>{if((navigator.maxTouchPoints>0||matchMedia("(pointer:coarse)").matches)&&!manualOff)return enableMotion();};
