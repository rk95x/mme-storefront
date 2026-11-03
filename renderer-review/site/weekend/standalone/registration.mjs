// Pure registration maths. No renderer, canvas, font or manufacturing authority.
export function invert3(a){
 const [[b,c,d],[e,f,g],[h,i,j]]=a;
 const out=[[f*j-g*i,d*i-c*j,c*g-d*f],[g*h-e*j,b*j-d*h,d*e-b*g],[e*i-f*h,c*h-b*i,b*f-c*e]];
 const det=b*out[0][0]+c*out[1][0]+d*out[2][0];
 if(!Number.isFinite(det)||Math.abs(det)<1e-12)throw Error('Singular photographic registration');
 return out.map(r=>r.map(x=>x/det));
}
export function homography(from,to){
 if(from.length!==4||to.length!==4)throw Error('Four plane corners required');
 const a=[];for(let i=0;i<4;i++){const[x,y]=from[i],[u,v]=to[i];a.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);}
 for(let col=0;col<8;col++){
  let pivot=col;for(let r=col+1;r<8;r++)if(Math.abs(a[r][col])>Math.abs(a[pivot][col]))pivot=r;
  if(Math.abs(a[pivot][col])<1e-12)throw Error('Degenerate camera registration');
  [a[col],a[pivot]]=[a[pivot],a[col]];const q=a[col][col];a[col]=a[col].map(x=>x/q);
  for(let r=0;r<8;r++)if(r!==col){const f=a[r][col];a[r]=a[r].map((x,k)=>x-f*a[col][k]);}
 }
 const h=a.map(r=>r[8]);return[h.slice(0,3),h.slice(3,6),[h[6],h[7],1]];
}
export function registeredManifest(g,registration,scenePresentationHash){
 const {width,height,frontCornersPx,cameraLocal,frontZ}=registration;
 const mounting=g.mountingMethodId??(g.productVersionId==='classic-arch-cut-through.owner-masters.20261015'&&g.ownerSourceSha256==='24B4DAD6C388F5C568A7F8CE8ED0D55201A57F90346BF41D61210C6F3349D9ED'?'STANDOFF':null);
 if(g.coordinateUnit!=='MICROMETRE'||!['ADHESIVE','STANDOFF'].includes(mounting))throw Error('Canonical construction required');
 const axes=registration.mountedAxes,standoff=mounting==='STANDOFF',faceZ=standoff?.013:.007,backZ=standoff?.010:.004;
 if(!axes?.validated||axes.mounting!==mounting||axes.partsChecked!==(standoff?8:2)||Math.abs(axes.face.canonicalPosition[2]-faceZ)>1e-9||Math.abs(axes.back.canonicalPosition[2]-backZ)>1e-9)throw Error('Unverified canonical sheet depths or hardware');
 if(!scenePresentationHash||width!==1024||height!==1280||Math.abs(frontZ-.003)>1e-7)throw Error('Unqualified camera/layer registration');
 const variableIds=registration.variableApertureSourceLayerIds??[];
 if(variableIds.some(id=>!g.paths.some(p=>p.sourceLayerId===id&&p.role==='APERTURE')||g.paths.some(p=>p.sourceLayerId===id&&p.role!=='APERTURE')))throw Error('Variable photographic layer is not a canonical aperture');
 const w=g.artboardUm.width/1e6,h=g.artboardUm.height/1e6;
 const H=homography([[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]],frontCornersPx);
 return {version:'0.7.0-wall-plates-pending-review',qualification:'RESEARCH_ONLY',width,height,
  geometryScope:{productVersionId:g.productVersionId,sizeId:g.sizeId,artboardUm:g.artboardUm},
  scenePresentationHash,registration,homography:H,inverseHomography:invert3(H),camera:cameraLocal,frontZ,thicknessM:.003,
  // Same physical mask pitch as accepted studio baseline; bounded per package.
  maskSize:[Math.ceil(w/.00015625),Math.ceil(h/.00015625)],eraseRects:[[0,0,width,height]],
  variableApertureSourceLayerIds:variableIds,
  fixedPaths:g.paths.filter(p=>!p.text&&!variableIds.includes(p.sourceLayerId)).map(p=>({role:p.role,sourceLayerId:p.sourceLayerId,svgPathData:p.svgPathData})),
  trainingSource:'This package source geometry only; independent holdout pixels excluded',assets:{},
  limits:['Directional cut-wall radiance remains approximate pending owner inspection.','Exact fixed paths, size, scene and finish only.','No manufacturing or checkout authorisation is conferred.']};
}
