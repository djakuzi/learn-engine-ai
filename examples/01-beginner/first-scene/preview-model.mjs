// CPU-only teaching view, not a WebGL or Three.js renderer.
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>a.map(v=>v/Math.hypot(...a));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const NEAR=.1;
export function previewCamera(x=4,aspect=1.6){
  if(!Number.isFinite(x)||x< -6||x>6||!Number.isFinite(aspect)||aspect<=0)throw RangeError('Invalid camera');
  const eye=[x,3,5],forward=unit(eye.map(v=>-v)),right=unit(cross(forward,[0,1,0])),up=cross(right,forward),focal=1/Math.tan(50*Math.PI/360);
  return {eye,forward,right,up,focal,aspect};
}
export function previewView(p,c){const d=sub(p,c.eye);return [dot(d,c.right),dot(d,c.up),dot(d,c.forward)];}
export function previewProject(p,c){if(p[2]<NEAR-1e-10)return null;return [p[0]*c.focal/c.aspect/p[2],p[1]*c.focal/p[2],p[2]];}
export function previewLine(a,b,c){let u=previewView(a,c),v=previewView(b,c);if(u[2]<NEAR&&v[2]<NEAR)return null;if(u[2]<NEAR)u=mix(u,v,(NEAR-u[2])/(v[2]-u[2]));if(v[2]<NEAR)v=mix(v,u,(NEAR-v[2])/(u[2]-v[2]));return [previewProject(u,c),previewProject(v,c)];}
const vertices=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
const faces=[{ids:[0,3,2,1],normal:[0,0,-1]},{ids:[4,5,6,7],normal:[0,0,1]},{ids:[0,4,7,3],normal:[-1,0,0]},{ids:[1,2,6,5],normal:[1,0,0]},{ids:[3,7,6,2],normal:[0,1,0]},{ids:[0,1,5,4],normal:[0,-1,0]}];
export function previewScene(count,cameraX,aspect){
  if(!Number.isInteger(count)||count<0||count>5)throw RangeError('count must be 0..5');
  const c=previewCamera(cameraX,aspect),polygons=[],grid=[];
  for(let i=0;i<count;i++){
    const center=(i-(count-1)/2)*1.35;
    const points=vertices.map(([x,y,z])=>[x+center,y,z]);
    for(const face of faces){
      const p=points[face.ids[0]];
      if(dot(face.normal,sub(c.eye,p))<=0)continue;
      const projected=face.ids.map(j=>previewProject(previewView(points[j],c),c));
      if(projected.some(v=>!v))continue;
      polygons.push({object:i,points:projected,depth:projected.reduce((sum,v)=>sum+v[2],0)/4});
    }
  }
  for(let i=-6;i<=6;i++)for(const [a,b] of [[[i,-.51,-6],[i,-.51,6]],[[-6,-.51,i],[6,-.51,i]]]){const line=previewLine(a,b,c);if(line)grid.push(line);}
  // Sufficient for this nonintersecting, evenly spaced set of cubes; not a general Z-buffer.
  polygons.sort((a,b)=>b.depth-a.depth);
  return {polygons,grid,eye:c.eye};
}
