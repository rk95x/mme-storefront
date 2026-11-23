// Exact retained 092 triangle-selection predicates, parameterised by the existing role mesh.
// Returns a derived planar buffer; never rewrites the canonical input or fills an aperture.
export function canonicalMirrorSurface(geometry){
 const p=geometry.attributes?.position,n=geometry.attributes?.normal;if(!p||!n||p.count!==n.count)throw Error('CANONICAL_SURFACE_ATTRIBUTES_REQUIRED');
 let frontZ=-Infinity;for(let i=0;i<p.count;i++)if(n.getZ(i)>.999)frontZ=Math.max(frontZ,p.getZ(i));
 const indices=geometry.index?Array.from(geometry.index.array):Array.from({length:p.count},(_,i)=>i),vertices=[];
 if(indices.length%3)throw Error('CANONICAL_TRIANGLES_REQUIRED');
 for(let t=0;t<indices.length;t+=3){const tri=indices.slice(t,t+3);if(tri.every(i=>n.getZ(i)>.999&&Math.abs(p.getZ(i)-frontZ)<1e-7))for(const i of tri)vertices.push(p.getX(i),p.getY(i),p.getZ(i)-frontZ);}
 if(!vertices.length)throw Error('CANONICAL_ROLE_FRONT_NOT_FOUND');return {frontZ,positions:new Float32Array(vertices),canonicalGeometry:geometry};
}
