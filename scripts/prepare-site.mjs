import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../apps/documentation/src/generated/', import.meta.url);
const examples = ['game-state', 'first-scene'];
const sources = Object.fromEntries(examples.map(name => [
  name, readFileSync(new URL('../examples/01-beginner/' + name + '.mjs', import.meta.url), 'utf8')
]));
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('example-sources.json', dir), JSON.stringify(sources, null, 2) + '\n');
