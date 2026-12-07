import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {collectRoutes,validateRoutes,missingBuiltRoutes} from './routes.mjs';
import sidebars from '../../apps/documentation/sidebars.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const pages=collectRoutes(root);
test('all published document slugs and relative links are consistent',()=>{assert.deepEqual(validateRoutes(pages),[]);});
test('all ten module overview pages and all lesson IDs resolve in sidebar',()=>{
 const {levels,lessons}=JSON.parse(readFileSync(join(root,'curriculum/manifest.json'),'utf8'));
 const ids=new Set(pages.map(p=>p.id));const beginner=sidebars.learning.find(i=>i.type==='category'&&i.link.id==='learning/01-beginner/index');
 assert.equal(beginner.items.length,levels[0].modules.length);
 for(const [i,m] of levels[0].modules.entries()){
  const group=beginner.items[i];assert.equal(group.link.id,`learning/01-beginner/${m}/index`);assert.ok(ids.has(group.link.id));
  const expected=lessons.filter(l=>l.level===1&&l.module===m&&l.status!=='planned').map(l=>l.document.replace(/^docs\//,'').replace(/\.md$/,''));assert.deepEqual(group.items.map(l=>l.id),expected);assert.ok(expected.every(id=>ids.has(id)));
 }
});
test('production route check detects missing page outputs and accepts an exact fixture',()=>{
 const dir=mkdtempSync(join(tmpdir(),'learn-route-'));try{const fixture=[{expected:'/learning/example/'}];assert.deepEqual(missingBuiltRoutes(fixture,dir),['index.html','labs/index.html','assessment/index.html','docs/learning/example/index.html']);
 for(const rel of ['index.html','labs/index.html','assessment/index.html','docs/learning/example/index.html']){const p=join(dir,rel);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,'<!doctype html>');}assert.deepEqual(missingBuiltRoutes(fixture,dir),[]);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
