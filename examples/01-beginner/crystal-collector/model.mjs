import {movementVelocity,integratePosition} from '../input-labs/movement.mjs';

export const arena = Object.freeze({half:7, playerRadius:.45, pickupRadius:.85, speed:4});
export const layout = Object.freeze([[-5,-4],[0,-5],[5,-4],[5,1],[3,5],[-3,5],[-5,1],[0,2]].map(([x,z],i)=>Object.freeze({id:i+1,x,z})));
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function createGame(){
  return {player:{x:0,z:0},crystals:layout.map(c=>({...c,collected:false})),elapsed:0,status:'ready',lastCollected:[]};
}
export function score(state){return state.crystals.filter(c=>c.collected).length;}
export function setGameRunning(state,running){
  if(state.status==='won')return state;
  return {...state,status:running?'playing':state.status==='ready'?'ready':'paused'};
}
export function updateGame(state,intent,dt){
  if(!Number.isFinite(dt)||dt<0||dt>.1)throw RangeError('Expected dt in [0, 0.1] seconds');
  if(state.status!=='playing'||dt===0)return state;
  const velocity=movementVelocity(intent,arena.speed);
  const next=integratePosition(state.player,velocity,dt);
  const bound=arena.half-arena.playerRadius;
  const player={x:clamp(next.x,-bound,bound),z:clamp(next.z,-bound,bound)};
  const lastCollected=[];
  const crystals=state.crystals.map(c=>{
    if(c.collected||Math.hypot(player.x-c.x,player.z-c.z)>arena.pickupRadius)return c;
    lastCollected.push(c.id);return {...c,collected:true};
  });
  return {player,crystals,lastCollected,elapsed:state.elapsed+dt,status:crystals.every(c=>c.collected)?'won':'playing'};
}
