import {transformPoint} from './transform.mjs';
export const identityTransform=()=>({position:[0,0,0],rotation:[0,0,0],scale:[1,1,1]});
// Compose transforms from leaf to root; reparenting preserves local coordinates.
export function worldPoint(nodes,id,point=[0,0,0]) {
  const seen=new Set(); let p=[...point];
  while(id!==null) {
    if(seen.has(id)||!Object.hasOwn(nodes,id)) throw new Error('Invalid scene graph');
    seen.add(id);const node=nodes[id];
    p=transformPoint(p,node.transform); id=node.parent;
  }
  return p;
}
export function reparent(nodes,id,parent) {
  if(!Object.hasOwn(nodes,id)||(parent!==null&&!Object.hasOwn(nodes,parent))) throw new Error('Unknown node');
  const next={...nodes,[id]:{...nodes[id],parent}};
  worldPoint(next,id); // Reject cycles before publishing the new graph.
  return next;
}
