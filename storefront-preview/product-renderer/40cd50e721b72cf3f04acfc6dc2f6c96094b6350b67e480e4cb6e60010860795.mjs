import {supportsSelectedPresentation} from './selected-family-scope.mjs';
import {fitSelectedFamilyOpening} from './family-camera-fit.mjs';
import {MOUNT_ANGLE} from '/product-renderer/turbo-customer-6.3.0/approved-gold-review-v1/hero-wall-startup-fix-v1/mounted-face-axes.js';
export function selectedFamilyOpening({THREE,scene,opening,configuration}){
 if(!supportsSelectedPresentation(configuration))return {camera:structuredClone(opening),evidence:null};
 scene.updateMatrixWorld(true);
 const parts=scene.children.filter(o=>o.isMesh&&o.userData.cataloguePart);
 if(parts.filter(o=>o.userData.catalogueSheet).length!==2||parts.length!==(configuration.fixing==='ADHESIVE'?2:8))throw Error('Selected family canonical assembly incomplete');
 const corners=[],cs=Math.cos(MOUNT_ANGLE),sn=Math.sin(MOUNT_ANGLE);
 for(const mesh of parts){
  if(mesh.rotation.x!==0||mesh.rotation.y!==0||mesh.rotation.z!==0||[mesh.scale.x,mesh.scale.y,mesh.scale.z].some(v=>v!==1))throw Error('Family framing expects unchanged pre-mount axes');
  const box=new THREE.Box3().setFromObject(mesh);
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push([cs*x-sn*y,sn*x+cs*y-.05,z]);
 }
 // The real placement still runs once through mmeLowerHeroAssembly and its strict axis guard.
 // Use the retained lens, rotation and .83/.77 fit margins, centred on actual mounted parts.
 return fitSelectedFamilyOpening(opening,corners);
}
