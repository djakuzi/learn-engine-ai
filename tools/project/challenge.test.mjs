import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {challenges,challengeFrames,executeChallenge} from './challenge-frame.mjs';
import learnLab from '../../apps/documentation/src/remark/learnLab.mjs';
const root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
for(const spec of challenges){
  test(`${spec.id}: solution passes every published test, starter fails`,()=>{
    const result=executeChallenge(spec.solution,spec.tests);assert.ok(result.length>=3);assert.ok(result.every(r=>r.pass),JSON.stringify(result));
    const starter=executeChallenge(spec.starter,spec.tests);assert.ok(starter.some(r=>!r.pass));
  });
}
test('all challenges are linked exactly once, in owning lesson',()=>{
  const {lessons}=JSON.parse(read('curriculum/manifest.json'));
  const ids=new Set(challenges.map(c=>c.id));assert.equal(ids.size,challenges.length);
  const markers=lessons.flatMap(l=>[...read(l.document).matchAll(/```learn-challenge\n([^\n]+)\n```/g)].map(m=>({id:m[1],lesson:l.id})));
  assert.deepEqual(markers,challenges.map(({id,lesson})=>({id,lesson})));
  assert.equal(Object.keys(challengeFrames).length,challenges.length);
});
test('syntax failure is reported without throwing into caller',()=>assert.equal(executeChallenge('function {','')[0].pass,false));
test('challenge marker produces the correct MDX element',()=>{const tree={children:[{type:'code',lang:'learn-challenge',value:'round-model'}]};learnLab()(tree);assert.equal(tree.children[0].name,'LearnChallenge');});
test('five workshop solutions compose into a complete collectible round',()=>{
  const code=challenges.filter(c=>['round-model','scene-binding','movement-pickup','score-mode','reset-round'].includes(c.id)).map(c=>c.solution).join('\n');
  const source=`${code}\nreturn {createRound,crystalViews,moveAndCollect,summarize,transition,resetRound};`;
  const {createRound,crystalViews,moveAndCollect,summarize,transition,resetRound}=new Function(source)();
  const layout=[[-5,-4],[0,-5],[5,-4],[5,1],[3,5],[-3,5],[-5,1],[0,2]].map(([x,z],i)=>({id:i+1,x,z}));
  let s=createRound(layout);s.status=transition(s.status,'play',s.crystals);
  function update(intent,dt){if(s.status!=='playing'||dt===0)return;const next=moveAndCollect(s.player,s.crystals,intent,dt);s={...s,...next,elapsed:s.elapsed+dt,status:transition(s.status,'update',next.crystals)};}
  for(const crystal of layout){for(let i=0;i<200&&!s.crystals.find(c=>c.id===crystal.id).collected;i++){const x=crystal.x-s.player.x,z=crystal.z-s.player.z;const len=Math.max(1,Math.hypot(x,z));update({x:x/len,z:z/len},1/30);}assert.ok(s.crystals.find(c=>c.id===crystal.id).collected);}
  assert.deepEqual(summarize(s.crystals),{score:8,remaining:0,won:true});assert.equal(s.status,'won');assert.ok(crystalViews(s.crystals,s.elapsed).every(c=>!c.visible));const final=s;update({x:1,z:0},.1);assert.equal(s,final);
  const calls=[];s=resetRound({pause:()=>calls.push('pause'),clearInput:()=>calls.push('clear'),createRound:()=>createRound(layout),render:v=>assert.ok(crystalViews(v.crystals,v.elapsed).every(c=>c.visible))});assert.deepEqual(calls,['pause','clear']);assert.equal(s.status,'ready');assert.equal(summarize(s.crystals).score,0);
});
