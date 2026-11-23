const roles=['face','back'];
// Sage's approved aperture treatment depends on a Rose Gold backing. All other
// retained recipes depend only on their own role's material identity.
export function materialRoleKey(config,role){
 return config?`${role}:${config[role]}:${role==='face'&&config.face==='SG'&&config.back==='MRG'?'rose-aperture':'standard'}`:null;
}
export async function updateMaterialRoles({current,config,prior,meshes,factory,assertCurrent,isClosing=()=>false,prepare,commit}){
 const changed=roles.filter(role=>!prior||materialRoleKey(current,role)!==materialRoleKey(config,role));
 assertCurrent();
 if(!changed.length)return {created:[],reused:[...roles]};
 const next={...prior},created=[];
 try{
  for(const role of changed){
   next[role]=await factory.create(config,role,meshes[role]);created.push(role);
   next[role].deactivate?.();assertCurrent();
  }
  for(const role of changed){prior?.[role].deactivate?.();meshes[role].material=next[role].material;next[role].activate?.();}
  await prepare();assertCurrent();
 }catch(error){
  // Restore borrowed/unchanged roles without disposing or reactivating them.
  for(const role of created)next[role].deactivate?.();
  if(prior&&!isClosing())for(const role of changed){meshes[role].material=prior[role].material;prior[role].activate?.();}
  const cleanup=await Promise.allSettled(created.map(role=>factory.release(next[role])));
  const errors=cleanup.filter(x=>x.status==='rejected').map(x=>x.reason);
  if(errors.length)throw new AggregateError([error,...errors],'MATERIAL_UPDATE_AND_RELEASE_FAILED');
  throw error;
 }
 // Commit before releasing replaced owners. A disposal failure must remain an
 // error, not roll the scene back to a material that has already been disposed.
 commit(next);
 const released=await Promise.allSettled(changed.filter(role=>prior?.[role]).map(role=>factory.release(prior[role])));
 const errors=released.filter(x=>x.status==='rejected').map(x=>x.reason);
 if(errors.length)throw new AggregateError(errors,'REPLACED_MATERIAL_RELEASE_FAILED');
 return {created:changed,reused:roles.filter(role=>!changed.includes(role))};
}
