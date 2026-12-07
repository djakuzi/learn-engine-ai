import React, { useEffect, useState } from 'react';

export default function LessonProgress({ id }) {
  const key = 'learn-engine:lesson:' + id;
  const [done, setDone] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    try { setDone(localStorage.getItem(key) === 'done'); }
    catch { setUnavailable(true); }
  }, [key]);
  function update(event) {
    const checked = event.target.checked;
    setDone(checked);
    try { if (checked) localStorage.setItem(key, 'done'); else localStorage.removeItem(key); }
    catch { setUnavailable(true); }
  }
  return <div><label><input type="checkbox" checked={done} onChange={update} /> Я могу самостоятельно применить изученный механизм</label>{unavailable && <small>Локальное сохранение недоступно; отметка действует до перезагрузки.</small>}</div>;
}
