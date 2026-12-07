import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateCurriculum } from '../scripts/curriculum-validator.mjs';
const get = () => JSON.parse(readFileSync(new URL('../curriculum/manifest.json', import.meta.url), 'utf8'));

test('baseline graph', () => assert.deepEqual(validateCurriculum(get()), []));
test('duplicate ID rejected', () => {
  const m = get(); m.lessons.push(m.lessons[0]);
  assert.ok(validateCurriculum(m).some(e => e.includes('Duplicate')));
});
test('cycle, missing and future dependency rejected', () => {
  const m = get(); m.lessons[0].prerequisites = [m.lessons[1].id, 'missing'];
  const e = validateCurriculum(m);
  assert.ok(e.some(s => s.includes('Cycle')));
  assert.ok(e.some(s => s.includes('Future prerequisite')));
  assert.ok(e.some(s => s.includes('Invalid prerequisites')));
});
test('missing file rejected', () => assert.ok(validateCurriculum(get(), () => false).some(e => e.includes('Missing lesson file'))));
