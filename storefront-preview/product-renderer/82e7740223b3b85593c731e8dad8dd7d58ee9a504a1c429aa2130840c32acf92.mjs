// Isolated source candidate. No renderer admission, UI filtering or geometry mutation.
import {createMaterialRolePlanner} from './material-role-plan.mjs';
import {createGlossAcrylicCalibration} from './approved-gloss-acrylic-calibration.mjs';
const need=(condition,code)=>{if(!condition)throw Error(code);};
const deepFreeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(deepFreeze);Object.freeze(value);}return value;};
// Exact retained three-metals-v2 lock. These are planar capture parameters, not swatches.
export const MIRRORS=deepFreeze({
 MG:{mode:'GOLD',tintLinear:[.9505463143644985,.7408746413782838,.2876991949425417],gain:4,bypassTint:false,sidesColour:0xffdf73},
 MS:{mode:'SILVER',tintLinear:[1,1,1],gain:4,bypassTint:true,sidesColour:0xffffff},
 MRG:{mode:'ROSE',tintLinear:[.5840784178830671,.2746773120495699,.22322795730611386],gain:4.2,bypassTint:false,sidesColour:0xc98f82}
});
export const MIRROR_COMMON=deepFreeze({target:[512,512],storage:'HalfFloatType',multisample:0,clipBias:0,blur:0,agxBypass:true,exposure:.8122523896446279,sides:{metalness:1,roughness:.05,envMapIntensity:1},environment:{id:'white_studio_06',rotationRadians:[0,Math.PI,0],intensity:1,backgroundBlur:0,studioSurfacesInCapture:false}});
const recovered=new Set(['SG','AN','GB','GW','MG','MS','MRG']);
export function createRolePlan(catalogue){
 const planner=createMaterialRolePlanner(catalogue);
 return config=>{const plan=planner.plan(config);return {...plan,face:{...plan.face,recipeRecovered:recovered.has(plan.face.id)},back:{...plan.back,recipeRecovered:recovered.has(plan.back.id)},unresolvedMaterialIds:[...new Set([config.face,config.back].filter(id=>!recovered.has(id)))],catalogueOfferRemainsValid:true,rendererEnabled:false};};
}
function bounded(call,milliseconds){
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('ROLE_RELEASE_TIMEOUT')),milliseconds);Promise.resolve().then(call).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});
}
function disposalLatch(call,timeout){
 let state='active',promise=null,error=null;
 return {get state(){return state;},get error(){return error;},dispose(){if(promise)return promise;state='pending';promise=bounded(call,timeout).then(value=>{state='released';return value;},failure=>{state='failed';error=failure;throw failure;});return promise;}};
}
export function createOwnedRole({role,id,material,owned=[],detach=()=>{},geometry,cleanupTimeoutMs=15000}){
 need(Number.isFinite(cleanupTimeoutMs)&&cleanupTimeoutMs>0&&cleanupTimeoutMs<=30000,'BOUNDED_CLEANUP_REQUIRED');
 need(material!==geometry&&!material?.isTexture&&!owned.some(r=>r===geometry||r?.isTexture),'BORROWED_RESOURCE_OWNERSHIP_FORBIDDEN');
 const resources=[...new Set([material,...owned].filter(Boolean))];
 // Only explicit ownership is destroyed; material texture references are borrowed.
 const latch=disposalLatch(async()=>{const errors=[];try{await bounded(detach,cleanupTimeoutMs);}catch(e){errors.push(e);}const settled=await Promise.allSettled(resources.map(r=>bounded(()=>r.dispose(),cleanupTimeoutMs)));errors.push(...settled.filter(x=>x.status==='rejected').map(x=>x.reason));if(errors.length)throw new AggregateError(errors,'ROLE_RESOURCE_RELEASE_FAILED');},cleanupTimeoutMs);
 return {role,id,material,geometry,get disposed(){return latch.state==='released';},get disposalState(){return latch.state;},assertGeometry(mesh){need(latch.state==='active','ROLE_DISPOSED');need(mesh.geometry===geometry,'CANONICAL_GEOMETRY_CHANGED');},dispose:latch.dispose};
}
export function createMaterialRoleFactory({catalogue,THREE,templates,assertClassifiedGeometry,glossEnvironment,createMirrorRole,retainedCatalogueMaterial,cleanupTimeoutMs=15000}){
 need(Number.isFinite(cleanupTimeoutMs)&&cleanupTimeoutMs>0&&cleanupTimeoutMs<=30000,'BOUNDED_CLEANUP_REQUIRED');
 const plan=createRolePlan(catalogue),owners=new WeakMap(),outstanding=new Set();let disposed=false,disposalPromise=null;
 function track(lease){let record=owners.get(lease);if(record)return record;record=disposalLatch(()=>lease.dispose(),cleanupTimeoutMs);owners.set(lease,record);outstanding.add(record);return record;}
 function releaseRecord(record){const result=record.dispose();result.then(()=>outstanding.delete(record),()=>{});return result;}
 async function rejectPreparation(lease,error){
  // An invalid adapter result never becomes an accepted material. Its owner cleanup is
  // nevertheless tracked and awaited, so a failure remains in the terminal barrier.
  if(lease&&typeof lease.dispose==='function'){try{await releaseRecord(track(lease));}catch(cleanupError){throw new AggregateError([error,cleanupError],'MATERIAL_PREPARATION_AND_RELEASE_FAILED');}}
  else{const unreleasable={dispose(){throw Error('MATERIAL_PREPARATION_OWNER_MISSING');}};try{await releaseRecord(track(unreleasable));}catch(cleanupError){throw new AggregateError([error,cleanupError],'MATERIAL_PREPARATION_AND_RELEASE_FAILED');}}
  throw error;
 }
 async function create(config,role,mesh){
  need(!disposed,'MATERIAL_FACTORY_DISPOSED');need(role==='face'||role==='back','EXACT_MATERIAL_ROLE_REQUIRED');
  const selected=plan(config),descriptor=selected[role],id=descriptor.id;
  need(descriptor.recipeRecovered||typeof retainedCatalogueMaterial==='function','RETAINED_RECIPE_CONNECTION_REQUIRED:'+id);
  need(mesh?.geometry&&typeof assertClassifiedGeometry==='function','CLASSIFIED_CANONICAL_MESH_REQUIRED');assertClassifiedGeometry(mesh,role);
  if(descriptor.kind==='MIRROR'){
   need(typeof createMirrorRole==='function','MIRROR_ROLE_ADAPTER_REQUIRED');
   const lease=createMirrorRole({role,id,mesh,recipe:MIRRORS[id],common:MIRROR_COMMON});
   try{need(lease?.role===role&&lease.id===id&&lease.geometry===mesh.geometry&&typeof lease.dispose==='function','EXACT_MIRROR_OWNERSHIP_REQUIRED');need(lease.material?.isMaterial===true&&typeof lease.material.dispose==='function'&&lease.material!==mesh.geometry&&!lease.material.isTexture,'MIRROR_SIDES_MATERIAL_REQUIRED');}catch(error){return rejectPreparation(lease,error);}track(lease);return lease;
  }
  // Preserve the exact legacy Sage/Rose aperture treatment only in its existing front role.
  const template=!descriptor.recipeRecovered?retainedCatalogueMaterial(id):id==='AN'?templates.anthracite:(id==='SG'&&role==='face'&&config.back==='MRG'?templates.roseSage:templates.sage);
  need(template?.clone&&typeof template.onBeforeCompile==='function','RETAINED_CLASSIFIED_TEMPLATE_REQUIRED');
  const material=template.clone();material.onBeforeCompile=template.onBeforeCompile;material.customProgramCacheKey=template.customProgramCacheKey;
  try{
   if(id==='GB'||id==='GW'){
    need(glossEnvironment?.texture&&glossEnvironment.id==='white_studio_06'&&glossEnvironment.borrowed===true,'APPROVED_GLOSS_PMREM_REQUIRED');
    const calibration=createGlossAcrylicCalibration({THREE});calibration.bind(material);calibration.select(id==='GB'?'GBL3':'GW3');
    material.envMap=glossEnvironment.texture;material.envMapRotation.set(0,Math.PI,0);material.envMapIntensity=1;
    material.metalness=0;material.ior=1.49;material.transmission=0;material.opacity=1;material.transparent=false;material.emissive?.set(0);material.specularColor?.setRGB(1,1,1);
    material.userData.materialRoleCalibration=calibration.evidence();
   }
   material.name='MME '+role+' '+id;material.needsUpdate=true;
   const lease=createOwnedRole({role,id,material,geometry:mesh.geometry,cleanupTimeoutMs});track(lease);return lease;
  }catch(error){return rejectPreparation(createOwnedRole({role,id,material,geometry:mesh.geometry,cleanupTimeoutMs}),error);}
 }
 return {plan,create,release(lease){const record=owners.get(lease);need(record,'UNKNOWN_ROLE_LEASE');return releaseRecord(record);},dispose(){if(disposalPromise)return disposalPromise;disposed=true;disposalPromise=(async()=>{const settled=await Promise.allSettled([...outstanding].map(releaseRecord)),errors=settled.filter(x=>x.status==='rejected').map(x=>x.reason);if(errors.length)throw new AggregateError(errors,'MATERIAL_FACTORY_RELEASE_FAILED');})();return disposalPromise;},get activeRoles(){return outstanding.size;},get failedRoles(){return [...outstanding].filter(x=>x.state==='failed').length;}};
}
