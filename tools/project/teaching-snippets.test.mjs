import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {movementVelocity,integratePosition} from '../../examples/01-beginner/input-labs/movement.mjs';
const base=new URL('../../docs/learning/01-beginner/',import.meta.url);
const snippet=(path,needle)=>{const md=readFileSync(new URL(path,base),'utf8');const blocks=[...md.matchAll(/```js\n([\s\S]*?)\n```/g)];const block=blocks.find(b=>b[1].includes(needle));assert.ok(block,needle);return block[1];};
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('manual normalization example from lesson handles sign and zero',()=>{const fn=vm.runInNewContext(snippet('game-mathematics/sections/normalization.md','function normalizeDirection')+'\nnormalizeDirection');assert.deepEqual(Array.from(fn(-6,0,8)),[-.6,0,.8]);assert.deepEqual(Array.from(fn(0,0,0)),[0,0,0]);approx(Math.hypot(...fn(1,1,1)),1);});
test('orbit example from lesson returns to start and preserves radius',()=>{const fn=vm.runInNewContext(snippet('game-mathematics/sections/trigonometry.md','function orbitPosition')+'\norbitPosition');for(const t of [0,.5,1,2,3,4]){const p=fn(t);approx(Math.hypot(p.x-1,p.z-2),4);}approx(fn(1).x,1);approx(fn(1).z,6);approx(fn(4).x,5);approx(fn(4).z,2);});
test('delta-time lesson travel example at 30, 60 and 144 frames',()=>{const fn=vm.runInNewContext(snippet('game-time/sections/delta-time.md','function travel')+'\ntravel',{console:{assert:assert.ok}});for(const fps of [30,60,144])approx(fn(fps,1,4),4);});
test('movement lesson snippet uses real module contracts',()=>{const source=snippet('movement-and-input/sections/player-control.md',"from './movement.mjs'").replace(/^import.*\n/,'');vm.runInNewContext(source,{movementVelocity,integratePosition,console:{assert:assert.ok}});});

test('game model lesson reproduces a duplicate collection without rendering',async()=>{
 const {createState,collectCrystal}=await import('../../examples/01-beginner/game-state/model.mjs');
 const source=snippet('introduction/sections/game-model.md','const second = collectCrystal').replace(/^import.*\n/,'');
 vm.runInNewContext(source,{createState,collectCrystal,console:{assert:assert.ok}});
});
test('camera follow example preserves offset without mutating target',()=>{
 const fn=vm.runInNewContext(snippet('camera-and-rendering/sections/camera-direction.md','function followPose')+'\nfollowPose');
 const p=[2,0,-3],a=fn(p),b=fn([3,0,-3]);
 assert.deepEqual(Array.from(a.position),[2,5,4]);assert.deepEqual(Array.from(b.position),[3,5,4]);assert.deepEqual(Array.from(a.target),p);assert.deepEqual(p,[2,0,-3]);
});

test('standalone setup lesson pins the same Three.js and Vite versions as the repository',()=>{
 const pkg=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8'));
 const md=readFileSync(new URL('first-3d-scene/sections/setup.md',base),'utf8');
 assert.ok(md.includes('npm install three@'+pkg.dependencies.three+'\n'));
 assert.ok(md.includes('npm install -D vite@'+pkg.devDependencies.vite+'\n'));
});

test('lesson distinguishes fixed-duration interpolation from per-frame convergence',()=>{
 const fn=vm.runInNewContext(snippet('game-mathematics/sections/interpolation.md','function compareInterpolation')+'\ncompareInterpolation');
 const a=fn(30),b=fn(60);
 assert.equal(a.fixed,50);assert.equal(b.fixed,50);
 approx(a.repeated,100*(1-.9**30));approx(b.repeated,100*(1-.9**60));
 assert.ok(b.repeated>a.repeated&&b.repeated<100);
});
