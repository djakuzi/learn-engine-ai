export function movementIntent(held){
  const keys=new Set(held),active=(...codes)=>Number(codes.some(code=>keys.has(code)));
  return {x:active('KeyD','ArrowRight')-active('KeyA','ArrowLeft'),z:active('KeyS','ArrowDown')-active('KeyW','ArrowUp')};
}
export function movementVelocity(intent,speed,normalize=true){
  if(![intent.x,intent.z,speed].every(Number.isFinite)||speed<0)throw RangeError('Invalid movement');
  const length=Math.hypot(intent.x,intent.z);
  // Digital input is in [-1,1]; cap magnitude instead of boosting analog input.
  const divisor=normalize?Math.max(1,length):1;
  return {x:intent.x/divisor*speed,z:intent.z/divisor*speed};
}
export function integratePosition(position,velocity,dt){
  if(![position.x,position.z,velocity.x,velocity.z,dt].every(Number.isFinite)||dt<0)throw RangeError('Invalid integration');
  return {x:position.x+velocity.x*dt,z:position.z+velocity.z*dt};
}
export function simulateMovement(intent,speed,seconds,fps,normalize=true){
  if(!Number.isFinite(seconds)||seconds<0||!Number.isInteger(fps)||fps<=0||fps>1000||seconds>60)throw RangeError('Invalid trial');
  let position={x:0,z:0};const velocity=movementVelocity(intent,speed,normalize);
  const frames=Math.floor(seconds*fps);
  for(let i=0;i<frames;i++)position=integratePosition(position,velocity,1/fps);
  return integratePosition(position,velocity,Math.max(0,seconds-frames/fps));
}
