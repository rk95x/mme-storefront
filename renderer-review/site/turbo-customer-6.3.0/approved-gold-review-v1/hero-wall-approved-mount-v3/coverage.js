// Pure camera/photograph boundary math. No rendering or texture modification.
export function createCoverage(THREE,opening,registration){
 const base=new THREE.Matrix4().fromArray(opening.matrixWorld),right=new THREE.Vector3().setFromMatrixColumn(base,0).normalize();
 const pivot=new THREE.Vector3(0,0,.013),basePosition=new THREE.Vector3(...opening.position);
 const projection=new THREE.Matrix4().fromArray(opening.projection),hi=new THREE.Matrix3().set(...registration.wallToPixel);
 const margin=2,home={yaw:0,pitch:0,zoom:1};
 function supported(p){
  const rot=new THREE.Matrix4().makeRotationY(p.yaw*Math.PI/180).multiply(new THREE.Matrix4().makeRotationAxis(right,p.pitch*Math.PI/180));
  const position=basePosition.clone().sub(pivot).applyMatrix4(rot).multiplyScalar(p.zoom).add(pivot);
  const matrix=rot.clone().multiply(base).setPosition(position);
  const inverse=projection.clone().multiply(matrix.invert()).invert();
  for(const [x,y] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
   const a=new THREE.Vector3(x,y,-1).applyMatrix4(inverse),d=new THREE.Vector3(x,y,1).applyMatrix4(inverse).sub(a);
   if(d.z>=-1e-10)return false;
   const t=-a.z/d.z;if(t<0)return false;
   const point=a.addScaledVector(d,t),q=new THREE.Vector3(point.x,point.y,1).applyMatrix3(hi),u=q.x/q.z,v=q.y/q.z;
   if(u<margin||v<margin||u>registration.width-margin||v>registration.height-margin)return false;
  }return true;
 }
 const mix=(a,b,t)=>Object.fromEntries(['yaw','pitch','zoom'].map(k=>[k,a[k]+(b[k]-a[k])*t]));
 let lastRestriction=null;
 function constrain(desired,from=home){
  if(!supported(from))from=home;
  let previous=0;
  // Check the smooth motion path as well as its endpoint.
  for(let i=1;i<=32;i++){
   const t=i/32;
   if(!supported(mix(from,desired,t))){
    let lo=previous,hi=t;for(let j=0;j<20;j++){const mid=(lo+hi)/2;if(supported(mix(from,desired,mid)))lo=mid;else hi=mid;}
    const safe=mix(from,desired,Math.max(0,lo-1e-6));lastRestriction={requested:{...desired},applied:{...safe},reason:'Original photograph boundary',sourceMarginPixels:margin};return safe;
   }previous=t;
  }
  lastRestriction=null;return desired;
 }
 if(!supported(home))throw Error('Calibrated opening exceeds original photograph');
 return {supported,constrain,audit:()=>({method:'All four camera corner rays must intersect inside the original photograph, with a two-source-pixel safety margin',margin,lastRestriction})};
}
