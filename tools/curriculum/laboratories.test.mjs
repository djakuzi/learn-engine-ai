import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (file) => JSON.parse(readFileSync(new URL(`../../curriculum/${file}`, import.meta.url), 'utf8'));
const { lessons } = read('manifest.json');
const { laboratories } = read('laboratories.json');
const expected = new Set(lessons.flatMap(l => l.examples));
test('all laboratory references resolve uniquely', () => {
  const ids = laboratories.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(new Set(ids), expected);
});
test('every laboratory has an educational question, controls, observables and challenge', () => {
  for (const lab of laboratories) {
    assert.ok(lab.question.trim());
    assert.ok(lab.challenge.trim());
    assert.ok(lab.controls.length && lab.controls.every(s => s.trim()));
    assert.ok(lab.observables.length && lab.observables.every(s => s.trim()));
    assert.deepEqual(lab.lessonIds, lessons.filter(l => l.examples.includes(lab.id)).map(l => l.id));
  }
});
