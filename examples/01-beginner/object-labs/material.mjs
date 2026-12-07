// Appearance data belongs to the visual representation, not the geometry.
export function createMaterial({color='#5eead4',wireframe=false,opacity=1}={}) {
  if(!/^#[0-9a-f]{6}$/i.test(color)||!Number.isFinite(opacity)||opacity<0||opacity>1)throw new RangeError('Invalid material');
  return {color,wireframe:Boolean(wireframe),opacity};
}
export function changeMaterial(mesh,changes) {
  return {...mesh,material:createMaterial({...mesh.material,...changes})};
}
