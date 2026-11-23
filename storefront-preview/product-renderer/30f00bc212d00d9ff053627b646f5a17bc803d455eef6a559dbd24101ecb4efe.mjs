// Prepare the actual visible product and linear reflection variants together.
// Keep shader validation enabled. No draw, new scene, geometry or texture ownership.
export async function prepareSelectedShaders({THREE,renderer,scene,camera,wall,mirrors,environment,linearCapture,assertCurrent,now=()=>performance.now(),wait=()=>new Promise(r=>setTimeout(r,10)),timeoutMs=30000}){
 assertCurrent();
 const programs=new Set(),saved={wall:wall.visible,background:scene.background,rotation:scene.backgroundRotation.clone(),intensity:scene.backgroundIntensity,blur:scene.backgroundBlurriness,tone:renderer.toneMapping,space:renderer.outputColorSpace,linear:linearCapture.value};
 const roles=[...mirrors].filter(x=>x.reflector.visible);
 const rolesBefore=roles.map(x=>({x,visible:x.reflector.visible,material:x.mesh.material}));
 // Third compile argument supplies the existing scene lights. Do not duplicate
 // them in the compile scope or compile invisible retired wall/control meshes.
 const scope={traverseVisible(){},traverse(fn){scene.traverseVisible(o=>{if(o!==wall)fn(o);});}};
 const B=globalThis.MMEPerf;
 function measure(name,fn){const prior=B?.costPhase;if(B)B.costPhase=name;try{return B?.sync?B.sync(name,fn):fn();}finally{if(B)B.costPhase=prior;}}
 function submit(label){
  assertCurrent();
  const materials=measure('finishes.shaderSubmit.'+label,()=>renderer.compile(scope,camera,scene));
  for(const material of materials){
   const program=renderer.properties.get(material).currentProgram;
   if(!program?.isReady)throw Error('Compiled program readiness unavailable');
   programs.add(program);
  }
 }
 function restore(){
  for(const {x,visible,material}of rolesBefore){x.reflector.visible=visible;x.mesh.material=material;}
  wall.visible=saved.wall;scene.background=saved.background;scene.backgroundRotation.copy(saved.rotation);scene.backgroundIntensity=saved.intensity;scene.backgroundBlurriness=saved.blur;
  renderer.toneMapping=saved.tone;renderer.outputColorSpace=saved.space;linearCapture.value=saved.linear;
 }
 try{
  wall.visible=false;scene.background=null;submit('display');
  for(const current of roles){
   for(const {x,material}of rolesBefore){x.reflector.visible=false;x.mesh.material=x===current?material:x.standard;}
   scene.background=environment.raw;scene.backgroundRotation.copy(current.standard.envMapRotation);scene.backgroundIntensity=1;scene.backgroundBlurriness=0;
   renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;linearCapture.value=true;submit('reflection');
  }
 }finally{restore();}
 // Snapshot program objects, not mutable material.currentProgram: each material
 // has multiple output variants, and compileAsync alone watches only the last.
 const start=now(),queuedPrograms=programs.size;let queryMs=0,polls=0;
 try{while(programs.size){
  assertCurrent();
  const queryStart=now(),prior=B?.costPhase;if(B)B.costPhase='finishes.shaderReadiness';try{for(const program of programs)if(program.isReady())programs.delete(program);}finally{queryMs+=now()-queryStart;polls++;if(B)B.costPhase=prior;}
  if(!programs.size)break;
  if(now()-start>timeoutMs)throw Error('Selected shader preparation timed out');
  await wait();
 }}finally{B?.mark?.('finishes.shaderReadinessCost',{elapsedMs:now()-start,queryMs,polls,queuedPrograms,remainingPrograms:programs.size});}
 assertCurrent();
}
