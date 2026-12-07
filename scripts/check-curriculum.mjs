import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCurriculum } from './curriculum-validator.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(resolve(root, 'curriculum/manifest.json'), 'utf8'));
const errors = validateCurriculum(manifest, path => existsSync(resolve(root, path)));
for (const lesson of manifest.lessons.filter(l => l.status === 'available')) {
  if (!lesson.path || !existsSync(resolve(root, lesson.path))) continue;
  const source = readFileSync(resolve(root, lesson.path), 'utf8');
  if (!source.startsWith('---\n') || !source.split('---')[1].includes('slug: ' + lesson.slug + '\n')) errors.push('Slug mismatch: ' + lesson.id);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Curriculum valid: ' + manifest.levels.length + ' levels; ' + manifest.lessons.length + ' lessons');
}
