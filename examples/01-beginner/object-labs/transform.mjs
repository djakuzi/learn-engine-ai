// Active rotations about fixed world-aligned axes; degrees in UI, radians in formulas.
export function rotateAxis([x,y,z], axis, degrees) {
  const a=degrees*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  if(axis==='X') return [x,y*c-z*s,y*s+z*c];
  if(axis==='Y') return [x*c+z*s,y,-x*s+z*c];
  if(axis==='Z') return [x*c-y*s,x*s+y*c,z];
  throw new RangeError('Unknown axis');
}
export function transformPoint(point, {position,rotation,scale}, order='SRT', axes='XYZ') {
  if(!['SRT','STR','RST','RTS','TSR','TRS'].includes(order)||!['XYZ','XZY','YXZ','YZX','ZXY','ZYX'].includes(axes)) throw new RangeError('Invalid order');
  let p=[...point];
  for(const operation of order) {
    if(operation==='S') p=p.map((v,i)=>v*scale[i]);
    if(operation==='R') for(const axis of axes) p=rotateAxis(p,axis,rotation['XYZ'.indexOf(axis)]);
    if(operation==='T') p=p.map((v,i)=>v+position[i]);
  }
  return p;
}
