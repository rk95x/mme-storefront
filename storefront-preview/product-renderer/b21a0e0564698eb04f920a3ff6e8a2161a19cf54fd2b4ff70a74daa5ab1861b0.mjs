// CPU camera arithmetic only. Source fit margins: retained browser-stills still-app.js:222.
// Keep the approved lens, rotation, photographic registration and mesh coordinates.
// New family views require remote qualification; this is not inherited visual approval.
export const familyFrameMargins=Object.freeze({x:.83,y:.77});
export function familyProjection(opening,point,pullback=0){
 const m=opening.matrixWorld,p=opening.projection;
 const position=opening.position.map((v,i)=>v+pullback*m[8+i]);
 const d=point.map((v,i)=>v-position[i]);
 const v=[0,4,8].map(j=>d.reduce((n,x,i)=>n+x*m[j+i],0));v.push(1);
 const clip=[0,1,2,3].map(row=>v.reduce((n,x,col)=>n+p[col*4+row]*x,0));
 return {x:clip[0]/clip[3],y:clip[1]/clip[3],depth:-v[2],w:clip[3]};
}
export function fitSelectedFamilyOpening(opening,corners){
 if(!Array.isArray(corners)||!corners.length||corners.some(p=>!Array.isArray(p)||p.length!==3||p.some(v=>!Number.isFinite(v))))throw Error('Family framing requires actual finite mounted bounds');
 if(opening.matrixWorld?.length!==16||opening.projection?.length!==16||opening.position?.length!==3||[...opening.matrixWorld,...opening.projection,...opening.position].some(v=>!Number.isFinite(v)))throw Error('Invalid retained camera');
 const center=[0,1,2].map(i=>(Math.min(...corners.map(p=>p[i]))+Math.max(...corners.map(p=>p[i])))/2);
 const camera=structuredClone(opening),m=camera.matrixWorld;
 // Translate only in the retained camera's right/up plane to centre the exact assembly.
 for(const j of [0,4]){const offset=center.reduce((sum,v,i)=>sum+(v-camera.position[i])*m[j+i],0);for(let i=0;i<3;i++)camera.position[i]+=offset*m[j+i];}
 for(let i=0;i<3;i++)m[12+i]=camera.position[i];
 const fit=d=>corners.every(p=>{const q=familyProjection(camera,p,d);return q.w>0&&q.depth>camera.near&&q.depth<camera.far&&Math.abs(q.x)<=familyFrameMargins.x&&Math.abs(q.y)<=familyFrameMargins.y;});
 let lo=-Math.min(...corners.map(p=>familyProjection(camera,p).depth))+camera.near,hi=0;
 if(!fit(hi)){hi=.001;while(hi<=4&&!fit(hi))hi*=2;if(hi>4)throw Error('Family bounds exceed camera range');}
 for(let n=0;n<48;n++){const mid=(lo+hi)/2;if(fit(mid))hi=mid;else lo=mid;}
 camera.position=camera.position.map((v,i)=>v+hi*m[8+i]);for(let i=0;i<3;i++)m[12+i]=camera.position[i];
 return {camera,evidence:{method:'Centred mounted bounds with retained .83/.77 margins, lens and rotation',pullbackMetres:hi,center,margin:familyFrameMargins,points:corners.length,visualQualified:false}};
}
