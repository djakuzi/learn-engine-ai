import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const unique = (values) => new Set(values).size === values.length;
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isTextList = (value) => Array.isArray(value) && value.every(isText) && unique(value);
const statuses = new Set(['planned', 'in-progress', 'ready']);

export function validateManifest(manifest, { root = repositoryRoot, fileExists = existsSync } = {}) {
  const errors = [];
  if (!manifest || manifest.schemaVersion !== 1 || !Array.isArray(manifest.levels) || !Array.isArray(manifest.lessons)) {
    return ['Invalid manifest shape or schemaVersion'];
  }
  const { levels, lessons } = manifest;
  const expected = ['beginner', 'junior', 'middle', 'senior', 'expert', 'boss'];
  if (levels.length !== 6) errors.push('Exactly six levels are required');
  const levelById = new Map();
  for (const [i, level] of levels.entries()) {
    if (!level || level.id !== i + 1 || level.slug !== expected[i] || !isText(level.title) || !isText(level.project) || !statuses.has(level.status) || !isTextList(level.modules) || !level.modules.length) {
      errors.push(`Invalid level at index ${i}`); continue;
    }
    levelById.set(level.id, level);
  }
  const byId = new Map(), order = new Map(), concepts = new Map(), documents = new Set();
  for (const [i, lesson] of lessons.entries()) {
    if (!lesson || !isText(lesson.id)) { errors.push(`Missing lesson ID at index ${i}`); continue; }
    const { id } = lesson;
    if (byId.has(id)) { errors.push(`Duplicate lesson ID: ${id}`); continue; }
    byId.set(id, lesson); order.set(id, i);
    const level = levelById.get(lesson.level);
    if (!level || !level.modules.includes(lesson.module)) errors.push(`${id}: unknown level/module`);
    if (!/^L0[1-6]-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !id.startsWith(`L0${lesson.level}-`)) errors.push(`${id}: invalid ID format`);
    if (!statuses.has(lesson.status)) errors.push(`${id}: invalid status`);
    for (const field of ['title','assessment','document']) if (!isText(lesson[field])) errors.push(`${id}: invalid ${field}`);
    for (const field of ['prerequisites','concepts','objectives','examples']) if (!isTextList(lesson[field])) errors.push(`${id}: invalid ${field}`);
    for (const field of ['concepts','objectives']) if (!lesson[field]?.length) errors.push(`${id}: empty ${field}`);
    for (const concept of Array.isArray(lesson.concepts) ? lesson.concepts : []) {
      if (concepts.has(concept)) errors.push(`Duplicate canonical concept: ${concept} (${concepts.get(concept)}, ${id})`);
      else concepts.set(concept, id);
    }
    if (isText(lesson.document)) {
      const target = resolve(root, lesson.document), rel = relative(root, target);
      const prefix = level ? `docs/learning/0${level.id}-${level.slug}/${lesson.module}/sections/` : '';
      if (!prefix || !lesson.document.startsWith(prefix) || !/^[a-z0-9/.-]+\.md$/.test(lesson.document) || lesson.document.split('/').includes('..') || isAbsolute(lesson.document) || rel.startsWith(`..${sep}`) || rel === '..') errors.push(`${id}: invalid document path`);
      if (documents.has(target)) errors.push(`${id}: duplicate document path`);
      documents.add(target);
      if (lesson.status === 'ready' && !fileExists(target)) errors.push(`${id}: ready document does not exist`);
    }
  }
  const dependencies = (lesson) => Array.isArray(lesson?.prerequisites) ? lesson.prerequisites : [];
  for (const [id, lesson] of byId) {
    for (const dep of dependencies(lesson)) {
      const previous = byId.get(dep);
      if (!previous) { errors.push(`${id}: unknown prerequisite ${dep}`); continue; }
      if (previous.level > lesson.level || order.get(dep) >= order.get(id)) errors.push(`${id}: prerequisite must precede lesson: ${dep}`);
      if (lesson.status === 'ready' && previous.status !== 'ready') errors.push(`${id}: ready lesson depends on non-ready lesson ${dep}`);
    }
    for (const dep of [...(Array.isArray(lesson.related) ? lesson.related : []), ...(Array.isArray(lesson.extends) ? lesson.extends : [])]) {
      if (!byId.has(dep) || dep === id) errors.push(`${id}: invalid related/extends reference ${dep}`);
    }
  }
  const visiting = new Set(), visited = new Set();
  function visit(id) {
    if (visiting.has(id)) { errors.push(`Cyclic prerequisite at ${id}`); return; }
    if (visited.has(id) || !byId.has(id)) return;
    visiting.add(id);
    for (const dep of dependencies(byId.get(id))) visit(dep);
    visiting.delete(id); visited.add(id);
  }
  for (const id of byId.keys()) visit(id);
  for (const level of levelById.values()) {
    if (level.status === 'ready') {
      for (const module of level.modules) {
        const members = lessons.filter(l => l?.level === level.id && l.module === module);
        if (!members.length || members.some(l => l.status !== 'ready')) errors.push(`Ready level ${level.id} has incomplete module ${module}`);
      }
      if (level.id > 1 && levelById.get(level.id - 1)?.status !== 'ready') errors.push(`Ready level ${level.id} requires previous level ready`);
    }
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const manifest = JSON.parse(readFileSync(resolve(repositoryRoot, 'curriculum/manifest.json'), 'utf8'));
    const errors = validateManifest(manifest);
    if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
    else console.log(`Curriculum valid: ${manifest.levels.length} levels, ${manifest.lessons.length} lessons`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
