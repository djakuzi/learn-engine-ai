import React, { useEffect, useRef, useState } from 'react';
import { mountScene } from '../../../../examples/01-beginner/first-scene.mjs';
import LessonProgress from './LessonProgress';

export default function SceneLab() {
  const host = useRef(null);
  const scene = useRef(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [x, setX] = useState(0);
  const [rotation, setRotation] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    let instance;
    setReady(false);
    setError('');
    import('three').then(THREE => {
      if (cancelled || !host.current) return;
      instance = mountScene(host.current, THREE);
      scene.current = instance;
      setReady(true);
    }).catch(() => {
      if (!cancelled) setError('Не удалось создать WebGL2-сцену. Проверьте поддержку WebGL2; текст и исходник доступны ниже.');
    });
    return () => {
      cancelled = true;
      instance?.dispose();
      scene.current = null;
    };
  }, [active]);
  function reset() {
    setX(0); setRotation(0);
    scene.current?.setX(0); scene.current?.setRotation(0);
  }
  return <section className="learn-lab" aria-label="Лаборатория первой 3D-сцены">
    <div className="learn-actions">
      <button className="button button--primary" onClick={() => { reset(); setActive(a => !a); }}>
        {active ? 'Остановить сцену' : 'Запустить сцену'}
      </button>
      <button className="button button--secondary" disabled={!active || !ready} onClick={reset}>Сбросить</button>
    </div>
    {active && <div ref={host} className="learn-scene" />}
    {active && !ready && !error && <p role="status">Инициализация сцены…</p>}
    {active && error && <p role="alert">{error}</p>}
    <label>Позиция X: {x.toFixed(1)}
      <input type="range" min="-2" max="2" step="0.1" value={x} disabled={!active || !ready} onChange={e => { const v = Number(e.target.value); setX(v); scene.current?.setX(v); }} />
    </label>
    <label>Поворот Y (радианы): {rotation.toFixed(1)}
      <input type="range" min="-3.2" max="3.2" step="0.1" value={rotation} disabled={!active || !ready} onChange={e => { const v = Number(e.target.value); setRotation(v); scene.current?.setRotation(v); }} />
    </label>
    <LessonProgress id="first-scene" />
  </section>;
}
