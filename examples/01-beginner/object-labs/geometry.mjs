// Indexed teaching meshes: shared positions only, no normals or UV seams.
export function createGeometry(type,segments=1) {
  if(!Number.isInteger(segments)||segments<1||segments>12) throw new RangeError('segments: 1..12');
  if(type==='cube') return {vertices:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],triangles:[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[3,7,6],[3,6,2],[0,4,7],[0,7,3],[1,2,6],[1,6,5]]};
  if(type==='pyramid') return {vertices:[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[0,2,0]],triangles:[[0,1,2],[0,2,3],[0,4,1],[1,4,2],[2,4,3],[3,4,0]]};
  if(type!=='plane') throw new RangeError('Unknown primitive');
  const vertices=[],triangles=[];
  for(let z=0;z<=segments;z++)for(let x=0;x<=segments;x++)vertices.push([2*x/segments-1,0,2*z/segments-1]);
  for(let z=0;z<segments;z++)for(let x=0;x<segments;x++) {const a=z*(segments+1)+x,b=a+1,c=a+segments+1,d=c+1;triangles.push([a,c,b],[b,c,d]);}
  return {vertices,triangles};
}
export function geometryStats({vertices,triangles}) {
  const edges=new Set();
  for(const [a,b,c] of triangles)for(const [i,j] of [[a,b],[b,c],[c,a]])edges.add([Math.min(i,j),Math.max(i,j)].join(':'));
  return {vertices:vertices.length,triangles:triangles.length,edges:edges.size};
}
