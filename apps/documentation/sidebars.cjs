const manifest = require('../../curriculum/manifest.json');
const modules = manifest.modules.filter(module => module.level === 1).map(module => {
  const items = manifest.lessons
    .filter(lesson => lesson.level === module.level && lesson.module === module.number && lesson.status === 'available')
    .map(lesson => lesson.path.replace(/^docs\//, '').replace(/\.mdx?$/, ''));
  if (!items.length) return null;
  const moduleIndex = items[0].split('/sections/')[0] + '/index';
  return { type: 'category', label: module.title, link: { type: 'doc', id: moduleIndex }, items };
}).filter(Boolean);

module.exports = {
  learning: ['learning/index', {
    type: 'category', label: '01 · Beginner', link: { type: 'doc', id: 'learning/01-beginner/index' },
    items: modules,
  }],
  project: [
    'project/architecture/index', 'project/architecture/sections/roadmap',
    'project/curriculum/index', 'project/workflow/index',
    'project/workflow/rules/lesson-writing', 'project/agents/index',
    'apps/documentation/index',
  ],
};
