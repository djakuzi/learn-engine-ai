import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import learnLab from '../../apps/documentation/src/remark/learnLab.mjs';
import {readProgress,updateProgress} from '../../apps/documentation/src/components/progress.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const load=p=>JSON.parse(readFileSync(resolve(root,p),'utf8'));
test('lesson fence is replaced with typed MDX component',()=>{const tree={children:[{type:'code',lang:'learn-lab',value:'game-state'},{type:'code',lang:'js',value:'x'}]};learnLab()(tree);assert.deepEqual(tree.children[0],{type:'mdxJsxFlowElement',name:'LearnLab',attributes:[{type:'mdxJsxAttribute',name:'id',value:'game-state'}],children:[]});assert.equal(tree.children[1].lang,'js');});
test('malformed lab id fails compilation',()=>{assert.throws(()=>learnLab()({children:[{type:'code',lang:'learn-lab',value:'../bad'}]}),/Invalid/);});
test('progress persists uniquely and can be removed',()=>{let value=null;const storage={getItem:()=>value,setItem:(_,v)=>{value=v;}};assert.deepEqual(readProgress(storage),[]);updateProgress(storage,'x',true);updateProgress(storage,'x',true);assert.deepEqual(readProgress(storage),['x']);updateProgress(storage,'x',false);assert.deepEqual(readProgress(storage),[]);});
test('progress recovers from malformed and unavailable storage',()=>{assert.deepEqual(readProgress({getItem:()=>'{'}),[]);assert.deepEqual(readProgress(null),[]);assert.deepEqual(updateProgress(null,'x',true),['x']);});
test('local marketplace entries resolve and skill metadata matches directory',()=>{const market=load('.agents/plugins/marketplace.json');const names=[];for(const plugin of market.plugins){const dir=resolve(root,plugin.source.path);const metadata=JSON.parse(readFileSync(resolve(dir,'.codex-plugin/plugin.json'),'utf8'));assert.equal(plugin.name,metadata.name);for(const n of readdirSync(resolve(dir,'skills'))){const file=readFileSync(resolve(dir,'skills',n,'SKILL.md'),'utf8');assert.ok(file.startsWith(`---\nname: ${n}\n`));assert.ok(file.includes('description:'));names.push(n);}}assert.equal(new Set(names).size,names.length);assert.equal(names.length,15);});
test('local Markdown lesson links resolve and previews have files',()=>{const m=load('curriculum/manifest.json');for(const l of m.lessons.filter(l=>l.status!=='planned')){const path=resolve(root,l.document);assert.ok(existsSync(path),l.id);const md=readFileSync(path,'utf8');for(const match of md.matchAll(/\]\(([^)]+\.md)\)/g)){if(match[1].startsWith('http'))continue;assert.ok(existsSync(resolve(dirname(path),match[1])),`${l.id}: ${match[1]}`);}}});
test('Beginner overview lists current statuses and links',()=>{const m=load('curriculum/manifest.json');const index=readFileSync(resolve(root,'docs/learning/01-beginner/index.md'),'utf8');for(const l of m.lessons.filter(l=>l.level===1)){const expected=l.status==='planned'?`- ${l.title} — запланировано.`:`- [${l.title}](${l.document.replace('docs/learning/01-beginner/','')}) — ${l.status==='ready'?'готово':'preview'}.`;assert.ok(index.includes(expected),l.id);}});

test('GitHub math fences become display math without changing ordinary code',()=>{
 const tree={children:[{type:'code',lang:'math',value:'x^2'},{type:'code',lang:'js',value:'x'}]};learnLab()(tree);
 assert.equal(tree.children[0].type,'math');assert.equal(tree.children[0].data.hChildren[0].children[0].value,'x^2');assert.deepEqual(tree.children[0].data.hChildren[0].properties.className,['language-math','math-display']);assert.equal(tree.children[1].lang,'js');
});

test('progress session preserves multiple edits when a write fails and recovers',async()=>{
 const {createProgressSession}=await import('../../apps/documentation/src/components/progress.mjs');const session=createProgressSession();let value='["old"]',denied=true;
 const storage={getItem:()=>value,setItem:(_,v)=>{if(denied)throw Error('quota');value=v;}};
 assert.deepEqual(session.refresh(storage),['old']);assert.deepEqual(session.update(storage,'a',true),{ids:['old','a'],persisted:false});assert.deepEqual(session.refresh(storage),['old','a']);assert.deepEqual(session.update(storage,'b',true).ids,['old','a','b']);denied=false;assert.deepEqual(session.update(storage,'old',false),{ids:['a','b'],persisted:true});assert.deepEqual(JSON.parse(value),['a','b']);
});
test('progress session keeps state without a storage adapter',async()=>{
 const {createProgressSession}=await import('../../apps/documentation/src/components/progress.mjs');const session=createProgressSession();session.update(null,'a',true);session.update(null,'b',true);assert.deepEqual(session.refresh(null),['a','b']);assert.deepEqual(session.update(null,'a',false).ids,['b']);assert.equal(session.persisted(),false);
});
