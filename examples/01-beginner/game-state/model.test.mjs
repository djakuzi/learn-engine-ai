import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createState,collectCrystal,isWon} from './model.mjs';
test('collecting a crystal changes only the new state',()=>{
 const s=createState(); const next=collectCrystal(s,1);
 assert.deepEqual(s,{score:0,collected:[],total:3}); assert.equal(next.score,1); assert.deepEqual(next.collected,[1]);
});
test('duplicate and invalid ids do not change state',()=>{
 const s=collectCrystal(createState(),1); for(const id of [1,0,4,1.5,'2',NaN]) assert.equal(collectCrystal(s,id),s);
});
test('win requires all distinct crystals',()=>{
 let s=createState(); assert.equal(isWon(s),false); s=collectCrystal(s,3); s=collectCrystal(s,1); assert.equal(isWon(s),false); s=collectCrystal(s,2); assert.equal(isWon(s),true);
});
test('instances are independent',()=>{ const a=collectCrystal(createState(),1); const b=createState(); assert.equal(a.score,1); assert.equal(b.score,0); });
