import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import manifest from '../../../../curriculum/manifest.json';

export default function Home() {
  const availableLessons = manifest.lessons.filter(l => l.status === 'available');
  const available = availableLessons.length;
  const [completed, setCompleted] = useState([]);
  useEffect(() => {
    try { setCompleted(availableLessons.filter(l => localStorage.getItem('learn-engine:lesson:' + l.id) === 'done').map(l => l.id)); }
    catch { /* localStorage may be unavailable */ }
  }, []);
  const next = availableLessons.find(l => !completed.includes(l.id));
  return (
    <Layout title="Обучение" description="Интерактивный курс 3D Game Development">
      <main className="container learn-home">
        <section className="learn-hero">
          <p className="learn-kicker">INTERACTIVE DEVELOPER DOCUMENTATION</p>
          <h1>Понимай, как работают игры.</h1>
          <p className="learn-lead">От первой 3D-сцены до архитектуры собственного игрового движка. Математика, графика и симуляция — через код и эксперименты.</p>
          <div className="learn-actions">
            <Link className="button button--primary button--lg" to={next ? "/docs" + next.slug : "/docs/learning/01-beginner"}>{completed.length ? "Продолжить обучение" : "Начать обучение"}</Link>
            <Link className="button button--secondary button--lg" to="/docs/learning/01-beginner/first-scene">3D-лаборатория</Link>
          </div>
          <p className="learn-kicker">6 УРОВНЕЙ · {available} ИЗ {manifest.lessons.length} ТЕМ LEVEL 01 ДОСТУПНЫ</p>
          <p>Освоено на этом устройстве: {completed.length} / {available}</p>
        </section>
        <section aria-label="Учебная карта" className="learn-grid">
          {manifest.levels.map(level => <article className="learn-level" key={level.number}>
            <p className="learn-kicker">LEVEL {String(level.number).padStart(2, '0')} / {level.status === 'planned' ? 'ЗАПЛАНИРОВАН' : 'В РАЗРАБОТКЕ'}</p>
            <h2>{level.rank}</h2><p><strong>{level.title}</strong></p><p>{level.outcome}</p><p>{level.scope}</p>
            {level.slug && <Link to={'/docs' + level.slug}>Открыть программу →</Link>}
          </article>)}
        </section>
        <p>Порядок и обязательные знания описаны в <Link to="/docs/learning">учебной карте</Link>. Прогресс отмечается вручную в уроках и хранится в браузере.</p>
      </main>
    </Layout>
  );
}
