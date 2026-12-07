import React,{useEffect,useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {lessonUrl} from '../components/Learning';
import {assessmentSummary,normalizeAssessment} from '../components/learning-hub.mjs';
import data from '../generated/learning.json';
const spec=data.assessment,KEY='learn-engine:assessment:v1';
export default function Assessment(){
 const [rows,setRows]=useState({}),[loaded,setLoaded]=useState(false),[storageMessage,setStorageMessage]=useState('');
 useEffect(()=>{try{setRows(normalizeAssessment(spec,JSON.parse(localStorage.getItem(KEY)||'{}')));}catch{setStorageMessage('Хранилище недоступно или повреждено.');}setLoaded(true);},[]);
 function update(id,patch){const next={...rows,[id]:{checked:false,note:'',...rows[id],...patch}};setRows(next);try{localStorage.setItem(KEY,JSON.stringify(next));setStorageMessage('Сохранено локально.');}catch{setStorageMessage('Хранилище недоступно: изменения действуют до закрытия страницы.');}}
 const summary=assessmentSummary(spec,rows);
 return <Layout title={spec.title}><main className="learn-home assessment-page"><div className="lab-kicker">BEGINNER / BOSS CHALLENGE</div><h1>{spec.title}</h1><section className="course-card"><h2>{spec.project}</h2><p>{spec.brief}</p><p>{spec.rules}</p></section><div className="assessment-summary"><strong role="status">{summary.verified} / {summary.total} критериев с отметкой и заметкой{summary.complete?' · Самооценка завершена':''}</strong><progress max={summary.total} value={summary.verified}/><small role="status">{storageMessage}</small></div>{spec.criteria.map((c,i)=><section className="learn-lab" key={c.id}><div className="lab-kicker">{String(i+1).padStart(2,'0')} / {c.module}</div><h2>{c.title}</h2><p>{c.task}</p><p className="assessment-evidence"><strong>Критерий проверки:</strong> {c.evidence}</p><div className="practice-links">{c.lessons.map(id=>data.manifest.lessons.find(l=>l.id===id)).map(l=><Link key={l.id} to={lessonUrl(l)}>{l.title}</Link>)}</div><label htmlFor={'note-'+c.id}>Доказательство / заметка (код, тест, измерение)</label><textarea id={'note-'+c.id} rows={3} maxLength={2000} disabled={!loaded} value={rows[c.id]?.note||''} onChange={e=>update(c.id,{note:e.target.value})}/><label className="assessment-check"><input type="checkbox" disabled={!loaded} checked={rows[c.id]?.checked===true} onChange={e=>update(c.id,{checked:e.target.checked})}/> Выполнил самостоятельно</label></section>)}</main></Layout>;
}
