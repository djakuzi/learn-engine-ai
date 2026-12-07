import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('curriculum/manifest.json', root), 'utf8'));
const docId = (path) => path.replace(/^docs\//, '').replace(/\.md$/, '');
export default { learning: ['learning/index', ...manifest.levels.map(level => {
  const prefix = `learning/0${level.id}-${level.slug}`;
  const items = level.modules.flatMap(module => {
    const lessons = manifest.lessons.filter(l => l.level === level.id && l.module === module && l.status !== 'planned' && existsSync(new URL(l.document, root)));
    const overview = `${prefix}/${module}/index`;
    const link = existsSync(new URL(`docs/${overview}.md`, root)) ? {type:'doc',id:overview} : undefined;
    return lessons.length ? [{ type: 'category', label: module.replaceAll('-', ' '), ...(link ? {link} : {}), items: lessons.map(l => ({ type:'doc', id:docId(l.document), label: l.status === 'ready' ? l.title : `${l.title} · preview` })) }] : [];
  });
  return items.length ? { type: 'category', label: `0${level.id} / ${level.slug}`, link: {type:'doc',id:`${prefix}/index`}, items } : { type:'doc',id:`${prefix}/index`,label:`0${level.id} / ${level.slug} · planned` };
})] };
