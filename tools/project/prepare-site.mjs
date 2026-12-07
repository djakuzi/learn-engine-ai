import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { challenges, challengeFrames } from './challenge-frame.mjs';
import { practiceCatalog } from '../../apps/documentation/src/components/learning-hub.mjs';
import { validateManifest } from '../curriculum/validate.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const load = path => JSON.parse(readFileSync(resolve(root,path),'utf8'));
const manifest = load('curriculum/manifest.json');
const labs = load('curriculum/laboratories.json');
const errors = validateManifest(manifest);
if (errors.length) throw Error(errors.join('\n'));
const registry = load('examples/registry.json');
const known = new Set(labs.laboratories.map(l=>l.id));
const sources = {};
for (const [id, path] of Object.entries(registry)) {
  if (!known.has(id) || !/^examples\/[a-z0-9/-]+\.mjs$/.test(path) || path.split('/').includes('..')) throw Error(`Invalid source: ${id}`);
  sources[id] = readFileSync(resolve(root,path),'utf8');
}
for (const l of manifest.lessons) {
  if (!existsSync(resolve(root,l.document))) continue;
  const md = readFileSync(resolve(root,l.document),'utf8');
  for (const match of md.matchAll(/```learn-(lab|source|progress|challenge)\s*\n([a-zA-Z0-9-]+)\s*\n```/g)) {
    const [,type,id] = match;
    if (type === 'progress' ? id !== l.id : type === 'challenge' ? !challenges.some(c=>c.id===id&&c.lesson===l.id) : !Object.hasOwn(sources,id) || !l.examples.includes(id)) throw Error(`${l.id}: invalid ${type} reference ${id}`);
  }
}
const out=resolve(root,'apps/documentation/src/generated'); mkdirSync(out,{recursive:true});
writeFileSync(resolve(out,'learning.json'),JSON.stringify({manifest,labs:labs.laboratories,sources,challenges:challengeFrames,practice:practiceCatalog(manifest.lessons,labs.laboratories,challenges),assessment:load('curriculum/beginner-assessment.json')},null,2)+'\n');
console.log(`Prepared ${manifest.lessons.length} lessons; ${Object.keys(sources).length} example sources`);
