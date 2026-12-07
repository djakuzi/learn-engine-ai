// Events record state; a simulation step consumes transitions exactly once.
export const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
export function createInputState(){
  const held=new Set(),pressed=new Set(),released=new Set();
  let pointer=null,dx=0,dy=0;
  function down(code){if(!held.has(code)){held.add(code);pressed.add(code);}}
  function up(code){if(held.delete(code))released.add(code);}
  function move(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y))throw RangeError('Invalid pointer');
    if(pointer){dx+=x-pointer.x;dy+=y-pointer.y;}
    pointer={x,y};
  }
  function snapshot(){return {held:[...held],pressed:[...pressed],released:[...released],pointer:pointer&&{...pointer},delta:{x:dx,y:dy}};}
  function consume(){const frame=snapshot();pressed.clear();released.clear();dx=dy=0;return frame;}
  // Focus loss cancels input instead of synthesizing game actions.
  function clear(){held.clear();pressed.clear();released.clear();pointer=null;dx=dy=0;}
  // Reset the gesture anchor, not movement already queued for the next sample.
  function endPointer(){pointer=null;}
  return {down,up,move,snapshot,consume,clear,endPointer};
}
export function localPointer(clientX,clientY,rect){return {x:clientX-rect.left,y:clientY-rect.top};}
export function aimCamera({yaw,pitch},delta,sensitivity=.25){
  if(![yaw,pitch,delta.x,delta.y,sensitivity].every(Number.isFinite)||sensitivity<0)throw RangeError('Invalid camera input');
  const nextYaw=((yaw+delta.x*sensitivity+180)%360+360)%360-180;
  return {yaw:nextYaw,pitch:Math.max(-85,Math.min(85,pitch-delta.y*sensitivity))};
}
// Convention: yaw 0 faces -Z, positive yaw faces +X, positive pitch looks up.
export function cameraForward({yaw,pitch}){
  const y=yaw*Math.PI/180,p=pitch*Math.PI/180;
  return {x:Math.sin(y)*Math.cos(p),y:Math.sin(p),z:-Math.cos(y)*Math.cos(p)};
}
