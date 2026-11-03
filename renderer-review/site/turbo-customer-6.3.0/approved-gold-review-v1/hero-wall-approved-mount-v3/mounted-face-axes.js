export const MOUNT_ANGLE=0.020652241852847076;
// Pure validation. This module never moves a mesh or modifies a material.
// Canonical sheet axes are local; the authorised mount offset is world placement.
export function assertRetainedB1Axes({face,back,canonicalMeshes,placement,mounting,components}) {
 const fail=reason=>{throw Error('Local reflection requires retained B1 face axes: '+reason);};
 const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<=1e-9;
 const vector=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>near(v,b[i]));
 if(!['STANDOFF','ADHESIVE'].includes(mounting))fail('unknown canonical mounting');
 const expectedParts=mounting==='ADHESIVE'?2:8;
 const offset=placement?.translationMetres??[0,0,0];
 if(placement&&!vector(offset,[0,-.05,0]))fail('unapproved mounting offset');
 if(!face||!back||face===back||canonicalMeshes.length!==expectedParts)fail('incomplete canonical assembly');
 if(canonicalMeshes.filter(p=>p.userData?.catalogueSheet).length!==2)fail('expected two canonical sheets');
 if(!canonicalMeshes.includes(face)||!canonicalMeshes.includes(back))fail('sheet identity mismatch');
 if(placement&&placement.parts?.length!==canonicalMeshes.length)fail('missing placement evidence');
 if(!placement||!near(placement.rotationZRadians,MOUNT_ANGLE))fail('missing approved mounting orientation');
 const cs=Math.cos(MOUNT_ANGLE),sn=Math.sin(MOUNT_ANGLE);
 const axes=[cs,sn,0,-sn,cs,0,0,0,1],indices=[0,1,2,4,5,6,8,9,10];
 for(let i=0;i<canonicalMeshes.length;i++){
  const part=canonicalMeshes[i],p=part.position,r=part.rotation,s=part.scale,m=part.matrixWorld?.elements;
  if(!p||!r||!s||!m||!near(r.x,0)||!near(r.y,0)||!near(r.z,MOUNT_ANGLE))fail('rotated assembly part');
  if(!vector([s.x,s.y,s.z],[1,1,1]))fail('scaled assembly part');
  if(!indices.every((index,k)=>near(m[index],axes[k])))fail('world basis differs from wall axes');
  if(!vector([m[12],m[13],m[14]],[p.x,p.y,p.z])||!vector([m[3],m[7],m[11],m[15]],[0,0,0,1]))fail('unexpected parent transform');
  if(placement){
   const evidence=placement.parts[i];
   if(evidence.name!==part.name||evidence.isSheet!==!!part.userData?.catalogueSheet||!evidence.geometryIdentityPreserved||!evidence.materialIdentityPreserved)fail('placement identity mismatch');
   if(!Array.isArray(evidence.before)||evidence.before.length!==3)fail('missing canonical placement');
   const [x,y,z]=evidence.before; const expected=[cs*x-sn*y+offset[0],sn*x+cs*y+offset[1],z+offset[2]];
   if(!vector([p.x,p.y,p.z],expected)||!vector(evidence.after,expected))fail('parts do not share the authorised translation');
  }
 }
 const sheet=(mesh,z)=>{
  const p=mesh.position,x=p.x-offset[0],y=p.y-offset[1],local=[cs*x+sn*y,-sn*x+cs*y,p.z-offset[2]];
  if(!vector(local,[0,0,z]))fail(mesh.name+' canonical sheet origin/depth differs');
  return{canonicalPosition:local,worldPosition:[p.x,p.y,p.z],worldBasis:indices.map(i=>mesh.matrixWorld.elements[i])};
 };
 const sourceDepth=name=>{const c=components?.find(c=>c.name===name),expected=mounting==='ADHESIVE'?(name==='Face'?.007:.004):(name==='Face'?.013:.010);if(!c||!near(c.z,expected))fail('canonical construction depth mismatch');return c.z;};
 return{schema:'mme-retained-b1-mounted-axes.v3',mounting,validated:true,mountRotationZRadians:MOUNT_ANGLE,translationMetres:[...offset],face:sheet(face,sourceDepth('Face')),back:sheet(back,sourceDepth('Backing')),partsChecked:canonicalMeshes.length,rotationOrScaleAppliedByValidator:false};
}
