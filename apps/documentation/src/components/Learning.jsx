import React, { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import CodeBlock from '@theme/CodeBlock';
import Link from '@docusaurus/Link';
import BrowserOnly from '@docusaurus/BrowserOnly';
import data from '../generated/learning.json';
import { attachDraftBridge } from './challenge-drafts.mjs';
import { summarizeLearning } from './learning-hub.mjs';
import { createProgressSession } from './progress.mjs';
const SpatialLab=React.lazy(()=>import('./labs/SpatialLab'));
const ObjectLab=React.lazy(()=>import('./labs/ObjectLab'));
const CameraLab=React.lazy(()=>import('./labs/CameraLab'));
const TimeLab=React.lazy(()=>import('./labs/TimeLab'));
const InputLab=React.lazy(()=>import('./labs/InputLab'));
const registry = {
  'crystal-collector': React.lazy(()=>import('./labs/CrystalCollector')),
  'input-inspector': InputLab,
  'movement': InputLab,
  'diagonal-movement': InputLab,
  'fps-comparison': TimeLab,
  'game-loop': TimeLab,
  'camera-playground': CameraLab,
  'fov-playground': CameraLab,
  'clipping-planes': CameraLab,
  'light-playground': CameraLab,
  'transform-editor': ObjectLab,
  'scene-graph': ObjectLab,
  'local-world': ObjectLab,
  'geometry-inspector': ObjectLab,
  'material-editor': ObjectLab,
  'scene-lifecycle': ObjectLab,

  'xyz-playground': SpatialLab,
  'coordinate-systems': SpatialLab,
  'vector-editor': SpatialLab,
  'vector-operations': SpatialLab,
  'normalization': SpatialLab,
  'distance': SpatialLab,
  'trigonometry': SpatialLab,
  'interpolation': SpatialLab,
  'game-state': React.lazy(()=>import('./labs/GameState')),
  'first-scene': React.lazy(()=>import('./labs/FirstScene')),
};
export const lessonUrl = l => '/docs/'+l.document.replace(/^docs\//,'').replace(/\.md$/,'/');
class LabBoundary extends React.Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<p role="alert">Не удалось загрузить лабораторию. Закрой её и повтори запуск или продолжи по исходному коду и тексту.</p>:this.props.children;}
}
export function LearnLab({id}) {
  const [active,setActive]=useState(false);
  const lab=data.labs.find(l=>l.id===id); const Component=registry[id];
  if (!lab || !Component) return <p role="alert">Лаборатория пока не реализована.</p>;
  return <section className="learn-lab" aria-label={lab.question}>
    <div className="lab-kicker">INTERACTIVE LAB / PREVIEW</div><h3>{lab.question}</h3>
    {active ? <><button className="button button--secondary" onClick={()=>setActive(false)}>Закрыть лабораторию</button><BrowserOnly fallback={<p>Загрузка…</p>}>{()=> <LabBoundary><Suspense fallback={<p>Загрузка…</p>}><Component id={id}/></Suspense></LabBoundary>}</BrowserOnly></> : <button className="button button--primary" onClick={()=>setActive(true)}>Запустить эксперимент</button>}
    <p className="lab-challenge"><strong>Задание:</strong> {lab.challenge}</p>
  </section>;
}
export function LearnSource({id}) {
  const [open,setOpen]=useState(false);
  return Object.hasOwn(data.sources,id) ? <details className="learn-source" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Исходный исполняемый код</summary>{open&&<CodeBlock language="javascript" title={id}>{data.sources[id]}</CodeBlock>}</details> : <p role="alert">Исходник не найден.</p>;
}
const getStorage=()=>{try{return window.localStorage;}catch{return null;}};
const progressSession=createProgressSession();
export function useProgress() {
  const [ids,setIds]=useState([]);const [persisted,setPersisted]=useState(true);
  useEffect(()=>{const refresh=()=>{setIds(progressSession.refresh(getStorage()));setPersisted(progressSession.persisted());}; refresh(); window.addEventListener('storage',refresh); window.addEventListener('learn-progress',refresh); return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('learn-progress',refresh);};},[]);
  const toggle=(id,done)=>{const next=progressSession.update(getStorage(),id,done);setIds(next.ids);setPersisted(next.persisted);window.dispatchEvent(new Event('learn-progress'));};
  return [ids,toggle,persisted];
}
export function LearnProgress({id}) {
  const [ids,toggle,persisted]=useProgress(); const lesson=data.manifest.lessons.find(l=>l.id===id);
  if (!lesson) return null;
  return <section className="learn-lab"><h3>Самопроверка</h3><p>{lesson.assessment}</p>{lesson.status!=='planned'?<label><input type="checkbox" checked={ids.includes(id)} onChange={e=>toggle(id,e.target.checked)}/> Могу выполнить самостоятельно (самооценка)</label>:<p>Урок пока запланирован.</p>}{!persisted&&<p role="status">Хранилище недоступно: отметки сохраняются только до перезагрузки.</p>}</section>;
}
export function CourseMap() {
  const [ids]=useProgress();
  return <div className="course-grid">{data.manifest.levels.map(level=>{
    const lessons=data.manifest.lessons.filter(l=>l.level===level.id), ready=lessons.filter(l=>l.status==='ready');
    const done=lessons.filter(l=>l.status!=='planned'&&ids.includes(l.id)).length;
    return <article className="course-card" key={level.id}><div className="lab-kicker">LEVEL 0{level.id} / {level.slug.toUpperCase()}</div><h2>{level.title}</h2><p>Проект: {level.project}</p><p>{lessons.length?`${ready.length} / ${lessons.length} уроков готовы · самооценка ${done}`:'Запланировано'}</p><Link className="button button--secondary" to={`/docs/learning/0${level.id}-${level.slug}/`}>Программа</Link></article>;
  })}</div>;
}
export function BeginnerMap(){
  return <div>{data.manifest.levels[0].modules.map(module=><section key={module}><h3>{module.replaceAll('-',' ')}</h3><ul>{data.manifest.lessons.filter(l=>l.level===1&&l.module===module).map(l=><li key={l.id}>{l.status==='planned'?l.title:<Link to={lessonUrl(l)}>{l.title}</Link>} — {l.status==='ready'?'готово':l.status==='in-progress'?'preview':'запланировано'}</li>)}</ul></section>)}</div>;
}

export function LearnChallenge({id}) {
  const [active,setActive]=useState(false);
  const frame=data.challenges?.[id];
  const dispose=useRef(null);
  const bindFrame=useCallback(node=>{dispose.current?.();dispose.current=node?attachDraftBridge(node,id,getStorage()):null;},[id]);
  if(!frame)return <p role="alert">Испытание не найдено.</p>;
  return <section className="learn-lab"><div className="lab-kicker">BUILD CHALLENGE</div><button className="button button--primary" onClick={()=>setActive(!active)}>{active?'Закрыть редактор':'Открыть редактор и тесты'}</button>{active&&<iframe ref={bindFrame} title={`Практическое задание: ${id}`} sandbox="allow-scripts" srcDoc={frame} style={{width:'100%',height:'780px',border:0,marginTop:'12px',borderRadius:'8px'}}/>}</section>;
}

export function LearningDashboard(){
  const [ids]=useProgress(),stats=summarizeLearning(data.manifest.lessons.filter(l=>l.level===1),ids,data.manifest.levels[0].modules);
  return <section className="learning-dashboard"><div><div className="lab-kicker">ТВОЙ МАРШРУТ</div><strong>{stats.done} / {stats.total} уроков</strong><progress value={stats.done} max={stats.total}/><small>Самооценка, не подтверждение квалификации</small></div><div><div className="lab-kicker">ПРАКТИКА</div><strong>{data.practice.length} заданий и лабораторий</strong><Link to="/labs/">Открыть каталог →</Link></div><div><div className="lab-kicker">СЛЕДУЮЩИЙ ШАГ</div><strong>{stats.next?.title||'Итоговое испытание'}</strong><Link to={stats.next?lessonUrl(stats.next):'/assessment/'}>Продолжить →</Link></div></section>;
}
