// The game object owns rules; the visual adapter receives a snapshot.
export function makeCrystal(id,position) {return {id,position:[...position],collected:false};}
export function collect(object) {return object.collected?object:{...object,collected:true};}
export function syncCrystal(object,mesh) {mesh.position.set(...object.position);mesh.visible=!object.collected;}
