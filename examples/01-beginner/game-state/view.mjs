import {createState, collectCrystal, isWon} from './model.mjs';

// The standalone demo and documentation mount exactly the same view.
export function mountGameState(host) {
  let state=createState(), lastFrame=state, rendering=true, visible=true;
  const controller=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal});
  host.innerHTML=`<div class="state-lab">
    <p>Заморозь кадр, собери кристалл и сравни данные модели с изображением.</p>
    <div class="lab-controls"><button data-collect="1">Собрать 1</button><button data-collect="2">Собрать 2</button><button data-collect="3">Собрать 3</button><button data-reset>Сброс</button></div>
    <div class="lab-controls" style="margin-top:12px"><label><input type="checkbox" data-visible checked> Показывать сцену</label><label><input type="checkbox" data-render checked> Обновлять изображение</label></div>
    <div class="lab-viewport" data-viewport style="padding:12px"></div>
    <div class="lab-data" aria-live="polite"><div>Счёт модели: <strong data-model></strong></div><div>Счёт кадра: <strong data-frame></strong></div><div>Победа: <strong data-won></strong></div></div>
    <pre data-snapshot></pre>
    <fieldset><legend>Проверь себя</legend><p>Если заморозить кадр со счётом 0 и собрать кристалл, какими станут счёт модели и кадра?</p><div class="lab-controls"><button data-answer="wrong">0 / 0</button><button data-answer="correct">1 / 0</button><button data-answer="wrong">1 / 1</button></div><p data-feedback role="status"></p></fieldset>
  </div>`;
  const q=(sel)=>host.querySelector(sel);
  function draw() {
    if(rendering) lastFrame=state;
    q('[data-model]').textContent=state.score; q('[data-frame]').textContent=lastFrame.score;
    q('[data-won]').textContent=isWon(state)?'да':'нет';
    q('[data-snapshot]').textContent=JSON.stringify(state,null,2);
    q('[data-viewport]').innerHTML=visible?`<svg viewBox="0 0 360 160" role="img" aria-label="Последний кадр: собрано ${lastFrame.score} из 3" style="width:100%;display:block"><rect x="12" y="12" width="336" height="136" rx="8" fill="#182c37" stroke="#52737c"/>${[1,2,3].map((id,i)=>`<g transform="translate(${82+i*98} 75)">${!lastFrame.collected.includes(id)?'<path d="M0 -28 L20 0 L0 28 L-20 0Z" fill="#69e2c3" stroke="#d5fff3"/><path d="M0 -28V28 M-20 0H20" stroke="#228879"/>':'<circle r="15" fill="none" stroke="#6e8793" stroke-dasharray="4 4"/>'}<text y="51" text-anchor="middle" fill="#f1f5f9" font-size="12">${id}</text></g>`).join('')}</svg>`:'<p>Сцена скрыта. Состояние доступно ниже.</p>';
  }
  for(const button of host.querySelectorAll('[data-collect]')) listen(button,'click',()=>{state=collectCrystal(state,Number(button.dataset.collect));draw();});
  listen(q('[data-visible]'),'change',e=>{visible=e.target.checked;draw();});
  listen(q('[data-render]'),'change',e=>{rendering=e.target.checked;draw();});
  listen(q('[data-reset]'),'click',()=>{state=createState();lastFrame=state;rendering=visible=true;q('[data-visible]').checked=q('[data-render]').checked=true;q('[data-feedback]').textContent='';draw();});
  for(const button of host.querySelectorAll('[data-answer]')) listen(button,'click',()=>{q('[data-feedback]').textContent=button.dataset.answer==='correct'?'Верно: правило меняет данные, но замороженный кадр остаётся прежним.':'Проверь эксперимент: кадр и модель обновляются независимо.';});
  draw();
  return ()=>{controller.abort();host.replaceChildren();};
}
