export function validateCurriculum(manifest, hasFile = () => true) {
  const errors = [];
  const levels = manifest.levels;
  const lessons = manifest.lessons;
  if (levels.length !== 6 || levels.some((l, i) => l.number !== i + 1)) errors.push('Expected levels 1–6');
  const beginnerModules = manifest.modules.filter(m => m.level === 1);
  if (beginnerModules.length !== 10 || beginnerModules.some((m, i) => m.number !== i + 1)) errors.push('Expected Level 01 modules 1–10');
  const moduleKeys = manifest.modules.map(m => m.level + ':' + m.number);
  if (new Set(moduleKeys).size !== moduleKeys.length || manifest.modules.some(m => !levels.some(l => l.number === m.level))) errors.push('Invalid module definitions');
  const ids = new Map(), slugs = new Set(), paths = new Set();
  for (const [i, l] of lessons.entries()) {
    if (!l.id || ids.has(l.id)) errors.push('Duplicate or empty ID: ' + l.id);
    ids.set(l.id, { lesson: l, i });
    if (!l.slug || slugs.has(l.slug)) errors.push('Duplicate or empty slug: ' + l.slug);
    slugs.add(l.slug);
    if (!levels.some(x => x.number === l.level) || !manifest.modules.some(x => x.number === l.module && x.level === l.level)) errors.push('Invalid first-stage level/module: ' + l.id);
    if (!l.title || !l.objective || !l.competencies.length || !l.criteria.length) errors.push('Missing metadata: ' + l.id);
    if (l.status === 'available') {
      if (!l.path || !l.path.startsWith('docs/learning/') || !hasFile(l.path)) errors.push('Missing lesson file: ' + l.id);
      if (paths.has(l.path)) errors.push('Duplicate path: ' + l.path);
      paths.add(l.path);
    } else if (l.status !== 'planned' || l.path !== null) errors.push('Invalid planned lesson: ' + l.id);
  }
  for (const [i, l] of lessons.entries()) {
    for (const key of ['prerequisites', 'related', 'next']) {
      if (new Set(l[key]).size !== l[key].length) errors.push('Duplicate ' + key + ': ' + l.id);
      for (const id of l[key]) {
        const target = ids.get(id);
        if (!target || id === l.id) { errors.push('Invalid ' + key + ': ' + l.id + ' -> ' + id); continue; }
        if (key === 'prerequisites') {
          if (target.i >= i || target.lesson.level > l.level || (target.lesson.level === l.level && target.lesson.module > l.module)) errors.push('Future prerequisite: ' + l.id + ' -> ' + id);
          if (l.status === 'available' && target.lesson.status !== 'available') errors.push('Unavailable prerequisite: ' + l.id + ' -> ' + id);
          if (!target.lesson.next.includes(l.id)) errors.push('Missing reverse edge: ' + id + ' -> ' + l.id);
        }
        if (key === 'next' && !target.lesson.prerequisites.includes(l.id)) errors.push('Unexpected next edge: ' + l.id + ' -> ' + id);
      }
    }
  }
  const visiting = new Set(), done = new Set();
  function visit(id) {
    if (visiting.has(id)) { errors.push('Cycle at ' + id); return; }
    if (done.has(id) || !ids.has(id)) return;
    visiting.add(id);
    for (const dependency of ids.get(id).lesson.prerequisites) visit(dependency);
    visiting.delete(id);
    done.add(id);
  }
  for (const id of ids.keys()) visit(id);
  return errors;
}
