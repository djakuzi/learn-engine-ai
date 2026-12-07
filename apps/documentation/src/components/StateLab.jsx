import React, { useState } from 'react';
import { createState, step, isWon } from '../../../../examples/01-beginner/game-state.mjs';
import LessonProgress from './LessonProgress';

export default function StateLab() {
  const [state, setState] = useState(createState);
  const won = isWon(state);
  return <section className="learn-lab" aria-label="Лаборатория игрового состояния">
    <strong>Эксперимент: состояние и команды</strong>
    <p className="learn-status" aria-live="polite">Собрано: {state.collected} / {state.target}. {won ? 'Победа!' : 'Игра продолжается'}</p>
    <pre>{JSON.stringify(state, null, 2)}</pre>
    <div className="learn-actions">
      <button className="button button--primary" onClick={() => setState(s => step(s, 'collect'))}>collect</button>
      <button className="button button--secondary" onClick={() => setState(s => step(s, 'unknown'))}>unknown</button>
      <button className="button button--secondary" onClick={() => setState(s => step(s, 'reset'))}>reset</button>
    </div>
    <LessonProgress id="game-as-system" />
  </section>;
}
