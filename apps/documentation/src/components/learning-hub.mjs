// Shared pure selectors for Docusaurus and the portable preview.
export function summarizeLearning(lessons, marked, modules) {
  const ids=new Set(marked);
  const available=lessons.filter(l=>l.status!=='planned');
  const done=available.filter(l=>ids.has(l.id)).length;
  return {total:available.length,done,next:available.find(l=>!ids.has(l.id)&&l.prerequisites.every(id=>ids.has(id)))??available.find(l=>!ids.has(l.id))??null,
    modules:modules.map(id=>{const ls=available.filter(l=>l.module===id);return {id,total:ls.length,done:ls.filter(l=>ids.has(l.id)).length};})};
}
export function normalizeAssessment(spec, value) {
  const source=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  return Object.fromEntries(spec.criteria.flatMap(c=>{const row=source[c.id];return row&&typeof row==='object'&&typeof row.note==='string'?[[c.id,{checked:row.checked===true,note:row.note.slice(0,2000)}]]:[];}));
}
export function assessmentSummary(spec, value) {
  const rows=normalizeAssessment(spec,value);
  const verified=spec.criteria.filter(c=>rows[c.id]?.checked&&rows[c.id].note.trim()).length;
  return {total:spec.criteria.length,verified,complete:verified===spec.criteria.length,remaining:spec.criteria.filter(c=>!rows[c.id]?.checked||!rows[c.id].note.trim()).map(c=>c.id)};
}
export function filterPractice(items,query='',module='all',kind='all') {
  const words=query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return items.filter(item=>(module==='all'||item.modules.includes(module))&&(kind==='all'||item.kind===kind)&&words.every(word=>item.search.toLocaleLowerCase().includes(word)));
}
export function practiceCatalog(lessons,labs,challenges) {
  const map=new Map(lessons.map(l=>[l.id,l]));
  return [...labs.map(l=>({id:l.id,kind:'lab',title:l.question,description:l.challenge,lessonIds:l.lessonIds})),...challenges.map(c=>({id:c.id,kind:'code',title:c.title,description:c.prompt,lessonIds:[c.lesson]}))].map(item=>{
    const linked=item.lessonIds.map(id=>map.get(id)).filter(Boolean);
    return {...item,modules:[...new Set(linked.map(l=>l.module))],search:[item.id,item.title,item.description,...linked.flatMap(l=>[l.title,...l.concepts])].join(' ')};
  });
}
