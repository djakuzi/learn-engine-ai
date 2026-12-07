import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>readFileSync(resolve(root,p),'utf8');
const {lessons}=JSON.parse(read('curriculum/manifest.json'));
const registry=JSON.parse(read('examples/registry.json'));
const implemented=lessons.filter(l=>l.status!=='planned');
const content=l=>read(l.document);
test('implemented lessons have explicit outcomes, independent exercises, hidden answers, and sources',()=>{
 for(const l of implemented){const md=content(l);assert.match(md,/\*\*Результат[^*]*\*\*/u,l.id);assert.match(md,/^## .*?([Пп]рактик|[Зз]ад[а-я]*|испытан)/mu,l.id);assert.match(md,/<details>\s*<summary>[^<]+<\/summary>/u,l.id);assert.match(md,/Источник(?:и| по JavaScript)?:/u,l.id);assert.match(md,/^## Контроль понимания|^## Проверка понимания/mu,l.id);}
});
test('required prerequisites are explicitly linked in lessons',()=>{const documents=new Map(lessons.map(l=>[l.id,resolve(root,l.document)]));for(const l of implemented){const links=new Set([...content(l).matchAll(/\]\(([^):]+\.md)\)/g)].map(m=>resolve(dirname(documents.get(l.id)),m[1])));for(const id of l.prerequisites)assert.ok(links.has(documents.get(id)),`${l.id} missing ${id}`);}});
test('each lesson has exactly one self-assessment marker for its own ID',()=>{for(const l of implemented){const markers=[...content(l).matchAll(/```learn-progress\s*\n([^\n]+)\s*\n```/g)];assert.deepEqual(markers.map(m=>m[1]),[l.id],l.id);}});
test('all registered labs are referenced by at least one actual lesson',()=>{const used=new Set(implemented.flatMap(l=>[...content(l).matchAll(/```learn-lab\s*\n([^\n]+)\s*\n```/g)].map(m=>m[1])));assert.deepEqual([...used].sort(),Object.keys(registry).sort());});
test('display math uses portable fenced blocks, no single-line double dollars',()=>{for(const l of implemented)assert.doesNotMatch(content(l),/^\$\$.*\$\$$/m,l.id);});
