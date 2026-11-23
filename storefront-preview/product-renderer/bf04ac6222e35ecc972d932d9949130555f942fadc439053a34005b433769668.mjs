// Display-only topology: closed shells may touch at an identical edge. Retain
// that diagnostic; do not confuse it with an unpaired/open edge or cut approval.
// Same closed-mesh checks, using exact Float32 vertex identities and numeric
// undirected edge keys. No coordinate, normal or manufacturing data is edited.
export function validateMeshFast(model,original){
 if(model.components.some(c=>!(c.positions instanceof Float32Array)||!(c.normals instanceof Float32Array)||c.positions.length/3>2000000))return original(model);
 const results=[];
 for(const c of model.components){const p=c.positions,n=c.normals,count=p.length/3,edges=new Map();let volume=0,degenerate=0,badNormals=0;
  if(p.length%9||n.length!==p.length)throw Error('Invalid triangle buffers');
  const bits=new Uint32Array(p.buffer,p.byteOffset,p.length);let capacity=1;while(capacity<count*2)capacity*=2;const table=new Int32Array(capacity);table.fill(-1);const ids=new Uint32Array(count);let next=0;
  const word=i=>bits[i]===0x80000000?0:bits[i];
  function vertex(i){const offset=i*3,x=word(offset),y=word(offset+1),z=word(offset+2);let hash=Math.imul(Math.imul(Math.imul(2166136261^x,16777619)^y,16777619)^z,16777619);hash^=hash>>>16;let slot=hash&(capacity-1);while(table[slot]!==-1){const j=table[slot]*3;if(word(j)===x&&word(j+1)===y&&word(j+2)===z)return ids[table[slot]];slot=(slot+1)&(capacity-1);}table[slot]=i;ids[i]=next;return next++;}
  function edge(a,b){const key=a<b?a*count+b:b*count+a,v=edges.get(key)||{count:0,balance:0};v.count++;v.balance+=a<b?1:-1;edges.set(key,v);}
  for(let i=0;i<p.length;i+=9){const ax=p[i],ay=p[i+1],az=p[i+2],bx=p[i+3],by=p[i+4],bz=p[i+5],cx=p[i+6],cy=p[i+7],cz=p[i+8];if(![ax,ay,az,bx,by,bz,cx,cy,cz].every(Number.isFinite))throw Error('Nonfinite mesh');
   const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
   if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<1e-20){degenerate++;continue;}
   volume+=(((0+ax*(by*cz-bz*cy))+ay*(bz*cx-bx*cz))+az*(bx*cy-by*cx))/6;
   const a=vertex(i/3),b=vertex(i/3+1),d=vertex(i/3+2);edge(a,b);edge(b,d);edge(d,a);
  }
  for(let i=0;i<n.length;i+=3)if(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)>1e-4)badNormals++;
  let invalidEdges=0,coincidentClosedEdges=0;for(const e of edges.values()){if(e.balance!==0||e.count<2||e.count%2!==0)invalidEdges++;else if(e.count>2)coincidentClosedEdges++;}
  const expected=c.areaUm2/1e12*.003,volumeRelativeError=Math.abs(volume-expected)/expected;
  const result={part:c.name,triangles:p.length/9,degenerate,badNormals,invalidEdges,coincidentClosedEdges,volumeRelativeError,scope:'DISPLAY_MESH_ONLY',manufacturingAuthorised:false};results.push(result);
  if(degenerate||badNormals||invalidEdges||!(volumeRelativeError<1e-5))throw Error('Cut-safe mesh validation failed: '+JSON.stringify(result));
 }
 return results;
}
