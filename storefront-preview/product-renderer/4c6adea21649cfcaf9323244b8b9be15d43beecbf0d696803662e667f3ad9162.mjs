// Read the exact original front-cap triangles in their existing order.
// Avoid copying every index and allocating slice/every arrays for each triangle.
// Source positions, normals, indices and tolerance are unchanged.
export function extractCanonicalFrontVertices(geometry){
 const p=geometry.attributes.position,n=geometry.attributes.normal,vertices=[];
 let frontZ=-Infinity;
 for(let i=0;i<p.count;i++)if(n.getZ(i)>.999)frontZ=Math.max(frontZ,p.getZ(i));
 const index=geometry.index?.array,count=index?index.length:p.count;
 for(let t=0;t<count;t+=3){
  const a=index?index[t]:t,b=index?index[t+1]:t+1,c=index?index[t+2]:t+2;
  if(n.getZ(a)>.999&&Math.abs(p.getZ(a)-frontZ)<1e-7&&
     n.getZ(b)>.999&&Math.abs(p.getZ(b)-frontZ)<1e-7&&
     n.getZ(c)>.999&&Math.abs(p.getZ(c)-frontZ)<1e-7){
   vertices.push(p.getX(a),p.getY(a),p.getZ(a)-frontZ,
                 p.getX(b),p.getY(b),p.getZ(b)-frontZ,
                 p.getX(c),p.getY(c),p.getZ(c)-frontZ);
  }
 }
 return {frontZ,vertices};
}
