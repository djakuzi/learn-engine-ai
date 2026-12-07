import {createComparison} from './fps.mjs';
import {createFrameModel,createLoop} from './loop.mjs';
export const timeLabIds=['fps-comparison','game-loop'];
const timeFmt=n=>Number(n.toFixed(3)).toString();
const timeMetric=(name,value)=>`<div><small>${name}</small><strong>${value}</strong></div>`;
const timeRange=(key,label,min,max,step=1)=>`<label><span>${label}</span><input data-key="${key}" type="range" min="${min}" max="${max}" step="${step}"><output data-value="${key}"></output></label>`;
const timeSelect=(key,label,options)=>`<label><span>${label}</span><select data-key="${key}">${options.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
export function mountTimeLab(host,id){
  if(!timeLabIds.includes(id))throw Error('Unknown time lab');
  const comparison=id==='fps-comparison';
  const defaults={fps:60,speed:3,duration:2,gap:1000,policy:'cap'};
  let settings={...defaults},model,controller,playback=0,disposed=false;
  const root=document.createElement('section');root.className='spatial-lab object-lab time-lab';host.append(root);
  const controls=comparison?timeSelect('fps','Симулируемые FPS',[[30,'30 FPS'],[60,'60 FPS'],[144,'144 FPS']])+timeRange('speed','Скорость, м/с',1,5)+timeRange('duration','Длительность, с',1,5):timeRange('speed','Скорость, м/с',1,5)+timeRange('gap','Искусственный интервал, мс',100,2000,100)+timeSelect('policy','Обработка интервала',[['cap','Clamp до 100 мс'],['raw','Без ограничения']]);
  root.innerHTML=`<div class="spatial-head"><span>TIME LAB / ${comparison?'01':'02'}</span><button data-action="reset">Сброс</button></div><h3>${comparison?'FPS Comparison':'Game Loop Inspector'}</h3><svg class="spatial-viewport" viewBox="0 0 640 260" role="img" aria-label="${comparison?'Сравнение расстояний':'Игровое и отображённое состояние'}"></svg><p data-description></p><div class="spatial-metrics"></div><div class="spatial-actions"><button data-action="play">Запустить</button><button data-action="pause">Пауза</button><button data-action="step">Шаг кадра</button>${comparison?'<button data-action="finish">До конца</button>':'<button data-action="update">Только update</button><button data-action="render">Только render</button><button data-action="gap">Вставить интервал</button>'}</div><div class="spatial-controls" style="margin-top:1rem">${controls}</div><div class="spatial-task"><strong>Инженерное испытание</strong><p>${comparison?'Выбери 144 FPS, скорость 3 м/с и время 2 с. Заверши эксперимент: корректный объект должен пройти 6 м, ошибочный — 14,4 м.':'Сделай один update без render и убедись, что состояние опережает изображение. Затем выполни render. Вставь интервал не менее 1000 мс с ограничением и проверь результат.'}</p><button data-action="check">Проверить</button><p data-feedback role="status"></p></div>`;
  const svg=root.querySelector('svg'),metrics=root.querySelector('.spatial-metrics'),feedback=root.querySelector('[data-feedback]');
  let observedSplit=false,observedRender=false,observedGap=false;
  function syncControls(){for(const el of root.querySelectorAll('[data-key]')){el.value=settings[el.dataset.key];const output=root.querySelector(`[data-value="${el.dataset.key}"]`);if(output)output.textContent=el.value;}}
  function renderView(){
    const s=model.snapshot(),running=controller.isRunning();
    const tracks=comparison?[['Шаг на кадр',s.perFrame,'#fca5a5'],['Скорость × dt',s.perSecond,'#5eead4']]:[['Game State',s.position,'#fcd34d'],['Rendered State',s.displayed,'#5eead4']];
    const extent=comparison?Math.max(1,s.speed*s.duration*2.4):Math.max(10,Math.ceil(s.position/5)*5);
    const x=v=>35+570*v/extent;
    svg.innerHTML=`<text x="24" y="23" fill="#a8bdd2" font-size="13">${comparison?'ОДИНАКОВЫЙ МАСШТАБ / МЕТРЫ':'СОСТОЯНИЕ И СНИМОК / МЕТРЫ'}</text>${Array.from({length:6},(_,i)=>`<line x1="${x(extent*i/5)}" y1="35" x2="${x(extent*i/5)}" y2="218" stroke="#33475b" stroke-dasharray="3 4"/><text x="${x(extent*i/5)}" y="242" fill="#a8bdd2" font-size="12" text-anchor="middle">${timeFmt(extent*i/5)}</text>`).join('')}${tracks.map(([label,value,color],i)=>{const y=90+i*100;return `<text x="35" y="${y-32}" fill="${color}" font-size="15">${label}: ${timeFmt(value)} м</text><rect x="35" y="${y-8}" width="570" height="16" rx="8" fill="#24394b"/><rect x="35" y="${y-8}" width="${x(value)-35}" height="16" rx="8" fill="${color}" fill-opacity=".35"/><circle cx="${x(value)}" cy="${y}" r="10" fill="${color}" stroke="#e5edf5"/>`;}).join('')}`;
    metrics.innerHTML=comparison?timeMetric('Кадры',`${s.frame} / ${s.totalFrames}`)+timeMetric('Frame time',`${timeFmt(s.dt*1000)} мс`)+timeMetric('Время симуляции',`${timeFmt(s.elapsed)} с`)+timeMetric('Без dt',`${timeFmt(s.perFrame)} м`)+timeMetric('С dt',`${timeFmt(s.perSecond)} м`):timeMetric('Update',s.updates)+timeMetric('Render',s.renders)+timeMetric('Game State',`${timeFmt(s.position)} м`)+timeMetric('Rendered State',`${timeFmt(s.displayed)} м`)+timeMetric('Raw Δt',`${timeFmt(s.raw*1000)} мс`)+timeMetric('Принято Δt',`${timeFmt(s.dt*1000)} мс`)+timeMetric('Время игры',`${timeFmt(s.time)} с`)+timeMetric('Владелец RAF',controller.hasPending()||running?'1':'0');
    root.querySelector('[data-description]').textContent=comparison?'FPS моделируются независимо от частоты монитора. Оба объекта получают одинаковое количество шагов; playback только визуализирует опыт.':'Реальный RAF при запуске; вручную — шаг 1/60 с. Искусственный интервал применяется только при остановке. Clamp отбрасывает лишнее время, не компенсирует его.';
    for(const button of root.querySelectorAll('[data-action]')){const a=button.dataset.action;button.disabled=a==='play'?(running||s.done||s.pending):a==='pause'?!running:['step','finish','update','gap'].includes(a)?(running||s.done||s.pending):a==='render'?(running||!s.pending):false;}
    for(const el of root.querySelectorAll('[data-key]'))el.disabled=running||(!comparison&&s.pending);
  }
  function configure(){controller?.dispose();playback=0;observedSplit=observedRender=observedGap=false;model=comparison?createComparison(settings):createFrameModel(settings.speed);
    controller=createLoop({request:cb=>window.requestAnimationFrame(cb),cancel:handle=>window.cancelAnimationFrame(handle),onFrame(dt,raw){
      if(comparison){playback+=dt;const frameTime=1/settings.fps;while(playback+1e-10>=frameTime&&!model.snapshot().done){model.step();playback-=frameTime;}if(model.snapshot().done)controller.pause();}
      else model.frame(raw);
      renderView();
    }});syncControls();renderView();}
  function change(e){const key=e.target.dataset.key;if(!key||controller.isRunning())return;settings[key]=key==='policy'?e.target.value:Number(e.target.value);feedback.textContent='';if(comparison||key==='speed')configure();else {syncControls();renderView();}}
  function click(e){const a=e.target.dataset.action;if(!a||e.target.disabled)return;feedback.textContent='';
    if(a==='reset'){settings={...defaults};configure();return;}
    if(a==='play')controller.start();
    if(a==='pause'){controller.pause();playback=0;}
    if(a==='step')comparison?model.step():model.frame(1/60);
    if(a==='finish')while(!model.snapshot().done)model.step();
    if(a==='update'){model.update(1/60);observedSplit=model.snapshot().position!==model.snapshot().displayed;}
    if(a==='render'){model.render();observedRender=observedSplit&&model.snapshot().position===model.snapshot().displayed;}
    if(a==='gap'){const s=model.frame(settings.gap/1000,settings.policy==='cap'?.1:Number.MAX_VALUE);observedGap=settings.gap>=1000&&s.dt===.1;}
    if(a==='check'){const s=model.snapshot();const ok=comparison?s.done&&settings.fps===144&&settings.speed===3&&settings.duration===2&&Math.abs(s.perSecond-6)<1e-8:observedSplit&&observedRender&&observedGap;feedback.textContent=ok?'Верно. Испытание пройдено.':'Пока нет. Выполни условия испытания.';}
    renderView();
  }
  function visibility(){if(document.hidden&&controller.isRunning()){controller.pause();playback=0;renderView();}}
  root.addEventListener('input',change);root.addEventListener('change',change);root.addEventListener('click',click);document.addEventListener('visibilitychange',visibility);configure();
  return()=>{if(disposed)return;disposed=true;controller.dispose();document.removeEventListener('visibilitychange',visibility);root.removeEventListener('input',change);root.removeEventListener('change',change);root.removeEventListener('click',click);root.remove();};
}
