import {createInputState,movementKeys,localPointer,aimCamera,cameraForward} from './input.mjs';
import {movementIntent,movementVelocity,integratePosition,simulateMovement} from './movement.mjs';
import {createLoop} from '../time-labs/loop.mjs';
export const inputLabIds=['input-inspector','movement','diagonal-movement'];
const inFmt=n=>Number(n.toFixed(3)).toString();
const inPair=p=>`(${inFmt(p.x)}, ${inFmt(p.z)})`;
const inMetric=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`;
const inKeys=['KeyW','KeyA','KeyS','KeyD'];
export function mountInputLab(host,id){
  if(!inputLabIds.includes(id))throw Error('Unknown input lab');
  const inspector=id==='input-inspector',diagonal=id==='diagonal-movement';
  const state=createInputState(),virtual=new Set(), abort=new AbortController();
  const root=document.createElement('section');root.className='spatial-lab object-lab input-lab';host.append(root);
  const title=inspector?'Input Inspector':diagonal?'Diagonal Movement':'Movement Laboratory';
  root.innerHTML=`<div class="spatial-head"><span>INPUT LAB / 0${inputLabIds.indexOf(id)+1}</span><button data-action="reset">Сброс</button></div><h3>${title}</h3><p>${inspector?'Сфокусируй площадку, удерживай WASD, отпускай и считывай очереди событий. Перетаскивай указатель, чтобы вращать учебную камеру. Space считывает кадр без потери фокуса.':'Сфокусируй площадку для WASD или задай постоянный ввод кнопками. Запусти движение или выполни контролируемый шаг. Сплошная линия — последние 180 точек пути, пунктир — смещение от старта.'}</p><div tabindex="0" data-surface role="group" aria-label="Площадка управления WASD и стрелками" style="touch-action:${inspector?'none':'auto'};outline-offset:3px"><svg class="spatial-viewport" viewBox="0 0 640 300" role="img" aria-label="${inspector?'Инспектор клавиш и направления камеры':'Траектории движения на плоскости XZ'}"></svg></div><p data-focus></p><div class="spatial-actions" aria-label="Виртуальные клавиши">${inKeys.map(k=>`<button data-key="${k}" aria-pressed="false">${k.slice(-1)}</button>`).join('')}</div><div class="spatial-metrics"></div>${inspector?`<div class="spatial-actions"><button data-action="sample">Считать input frame</button><button data-action="blur">Имитировать потерю фокуса</button><button data-action="aim-left">Yaw −15°</button><button data-action="aim-right">Yaw +15°</button><button data-action="aim-up">Pitch +15°</button><button data-action="aim-down">Pitch −15°</button></div><p data-last></p>`:`<div class="spatial-actions"><button data-action="play">Запустить</button><button data-action="pause">Пауза</button><button data-action="step">Шаг 1/60 с</button><button data-action="trial">Опыт за 2 с</button></div><div class="spatial-controls"><label><span>Скорость, м/с</span><input data-setting="speed" type="range" min="1" max="5" step="1" value="3"><output data-speed>3</output></label><label><span>FPS опыта</span><select data-setting="fps"><option>30</option><option selected>60</option><option>144</option></select></label><label><span>Режим игрока</span><select data-setting="normalize"><option value="true">Ограничение длины</option><option value="false">Сырой вектор</option></select></label></div>`}<div class="spatial-task"><strong>Инженерное испытание</strong><p>${inspector?'Нажми и отпусти W, считай input frame и затем имитируй потерю фокуса с удерживаемой клавишей.':'Выбери W+D, скорость 3 м/с, ограничение длины, запусти опыт за 2 секунды. Сравни результаты: 6 м и около 8,485 м.'}</p><button data-action="check">Проверить</button><p data-feedback role="status"></p></div>`;
  const surface=root.querySelector('[data-surface]'),svg=root.querySelector('svg'),metrics=root.querySelector('.spatial-metrics'),feedback=root.querySelector('[data-feedback]');
  let speed=3,fps=60,normalize=true,position={x:0,z:0},rawPosition={x:0,z:0},limitedPosition={x:0,z:0},elapsed=0,trial=null,trails=[[],[],[]],aim={yaw:0,pitch:0},last=null,drag=null,sawEdges=false,sawClear=false;
  const listen=(el,event,handler)=>el.addEventListener(event,handler,{signal:abort.signal});
  const active=()=>[...new Set([...state.snapshot().held,...virtual])];
  const effective=(code,down)=>{if(down)state.down(code);else state.up(code);};
  // Physical and virtual inputs are separate sources, combined before transitions.
  const physical=new Set();
  function syncKey(code){effective(code,physical.has(code)||virtual.has(code));}
  function clearInput(){physical.clear();virtual.clear();state.clear();drag=null;}
  function lostFocus(){const had=active().length>0;clearInput();sawClear||=had;controller.pause();render();}
  function resetMotion(){position={x:0,z:0};rawPosition={x:0,z:0};limitedPosition={x:0,z:0};elapsed=0;trial=null;trails=[[position],[rawPosition],[limitedPosition]];}
  function recordTrails(){[position,rawPosition,limitedPosition].forEach((p,i)=>{const trail=trails[i],last=trail.at(-1);if(!last||last.x!==p.x||last.z!==p.z){trail.push(p);if(trail.length>180)trail.shift();}});}
  function step(dt){const input=state.consume(),intent=movementIntent(input.held);position=integratePosition(position,movementVelocity(intent,speed,normalize),dt);rawPosition=integratePosition(rawPosition,movementVelocity(intent,speed,false),dt);limitedPosition=integratePosition(limitedPosition,movementVelocity(intent,speed,true),dt);elapsed+=dt;trial=null;recordTrails();}
  const controller=createLoop({request:cb=>window.requestAnimationFrame(cb),cancel:h=>window.cancelAnimationFrame(h),onFrame(dt){step(dt);render();}});
  function render(){
    const s=state.snapshot(),intent=movementIntent(active()),raw=movementVelocity(intent,speed,false),limited=movementVelocity(intent,speed,true),velocity=normalize?limited:raw;
    root.querySelector('[data-focus]').textContent=document.activeElement===surface?'Площадка в фокусе — WASD активны.':'Кликни или перейди Tab на площадку для WASD. Кнопки задают постоянный ввод.';
    for(const button of root.querySelectorAll('[data-key]'))button.setAttribute('aria-pressed',String(virtual.has(button.dataset.key)));
    if(inspector){const f=cameraForward(aim);const keyLabels=inKeys.map((k,i)=>`<rect x="${26+i*59}" y="42" width="48" height="45" rx="8" fill="${s.held.includes(k)?'#5eead4':'#233c50'}"/><text x="${50+i*59}" y="70" text-anchor="middle" font-size="17" fill="${s.held.includes(k)?'#10202b':'#e5edf5'}">${k.slice(-1)}</text>`).join('');
      svg.innerHTML=`<text x="24" y="25" fill="#a8bdd2" font-size="12">KEYBOARD / HELD</text>${keyLabels}<text x="24" y="110" fill="#a8bdd2" font-size="12">Указатель: ${s.pointer?`${inFmt(s.pointer.x)}, ${inFmt(s.pointer.y)} px`:'—'}</text><text x="24" y="133" fill="#5eead4" font-size="13">Δ: ${inFmt(s.delta.x)}, ${inFmt(s.delta.y)} px</text>${[[420,83,f.x,-f.z,'Yaw / XZ'],[420,220,Math.cos(aim.pitch*Math.PI/180),f.y,'Pitch / высота']].map(([x,y,a,b,label])=>`<circle cx="${x}" cy="${y}" r="52" fill="none" stroke="#496178"/><path d="M${x-55} ${y}H${x+55}M${x} ${y-55}V${y+55}" stroke="#33475b"/><path d="M${x} ${y}L${x+a*45} ${y-b*45}" stroke="#5eead4" stroke-width="4"/><circle cx="${x+a*45}" cy="${y-b*45}" r="5" fill="#5eead4"/><text x="${x}" y="${y+69}" text-anchor="middle" fill="#a8bdd2" font-size="12">${label}</text>`).join('')}`;
      metrics.innerHTML=inMetric('Pressed',s.pressed.join(', ')||'—')+inMetric('Held',s.held.join(', ')||'—')+inMetric('Released',s.released.join(', ')||'—')+inMetric('Yaw',`${inFmt(aim.yaw)}°`)+inMetric('Pitch',`${inFmt(aim.pitch)}°`)+inMetric('Forward XYZ',`(${inFmt(f.x)}, ${inFmt(f.y)}, ${inFmt(f.z)})`);
      root.querySelector('[data-last]').textContent=last?`Последний sample: pressed [${last.pressed}], held [${last.held}], released [${last.released}], Δ (${inFmt(last.delta.x)}, ${inFmt(last.delta.y)}) px.`:'Input frame ещё не считан.';
    }else{
      const points=diagonal?[[rawPosition,'#fca5a5','Raw',trails[1]],[limitedPosition,'#5eead4','Limited',trails[2]]]:[[position,'#5eead4','Player',trails[0]]];
      const bound=Math.max(3,...points.flatMap(([p,,,trail])=>[p,...trail].flatMap(v=>[Math.abs(v.x),Math.abs(v.z)])))*1.15,px=x=>320+x/bound*126,py=z=>150+z/bound*126;
      svg.innerHTML=`<text x="18" y="24" fill="#a8bdd2" font-size="12">XZ / вид сверху · ±${inFmt(bound)} м</text>${Array.from({length:9},(_,i)=>`<path d="M${194+i*31.5} 24V276M194 ${24+i*31.5}H446" stroke="#33475b" stroke-width=".7"/>`).join('')}<path d="M194 150H446M320 24V276" stroke="#6b849a"/><text x="450" y="146" fill="#fca5a5" font-size="12">+X</text><text x="325" y="290" fill="#93c5fd" font-size="12">+Z</text>${points.map(([p,color,label,trail],i)=>`<polyline data-trail="${label}" points="${trail.map(v=>`${px(v.x)},${py(v.z)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-opacity=".8"/><path d="M320 150L${px(p.x)} ${py(p.z)}" stroke="${color}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${px(p.x)}" cy="${py(p.z)}" r="${i?7:10}" fill="${color}" stroke="#e5edf5"/><text x="16" y="${55+i*23}" fill="${color}" font-size="12">${label}: ${inPair(p)}</text>`).join('')}<text x="18" y="278" fill="#a8bdd2" font-size="12">${inFmt(elapsed)} с</text>`;
      metrics.innerHTML=inMetric('Intent XZ',inPair(intent))+inMetric('Velocity XZ',`${inPair(velocity)} м/с`)+inMetric('Скорость без ограничения',`${inFmt(Math.hypot(raw.x,raw.z))} м/с`)+inMetric('С ограничением',`${inFmt(Math.hypot(limited.x,limited.z))} м/с`)+inMetric('Позиция игрока',`${inPair(position)} м`)+inMetric('Raw расстояние от старта',`${inFmt(Math.hypot(rawPosition.x,rawPosition.z))} м`)+inMetric('Limited расстояние от старта',`${inFmt(Math.hypot(limitedPosition.x,limitedPosition.z))} м`)+inMetric('Время',`${inFmt(elapsed)} с`);
      root.querySelector('[data-speed]').textContent=speed;
      for(const b of root.querySelectorAll('[data-action]'))if(['play','pause','step','trial'].includes(b.dataset.action))b.disabled=b.dataset.action==='pause'?!controller.isRunning():controller.isRunning();
      for(const el of root.querySelectorAll('[data-setting]'))el.disabled=controller.isRunning();
    }
  }
  function sample(){last=state.consume();sawEdges||=last.pressed.includes('KeyW')&&last.released.includes('KeyW');}
  listen(surface,'keydown',e=>{if(inspector&&e.code==='Space'){e.preventDefault();if(!e.repeat)sample();render();return;}if(!movementKeys.includes(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();physical.add(e.code);syncKey(e.code);render();});
  listen(surface,'keyup',e=>{if(!movementKeys.includes(e.code))return;e.preventDefault();physical.delete(e.code);syncKey(e.code);render();});
  listen(surface,'focus',render);listen(surface,'blur',lostFocus);listen(window,'blur',lostFocus);listen(document,'visibilitychange',()=>{if(document.hidden)lostFocus();});
  if(inspector){
    listen(surface,'pointerdown',e=>{if(drag!==null||e.button!==0)return;surface.focus();drag=e.pointerId;state.endPointer();const p=localPointer(e.clientX,e.clientY,surface.getBoundingClientRect());state.move(p.x,p.y);surface.setPointerCapture(e.pointerId);render();});
    listen(surface,'pointermove',e=>{if(drag!==e.pointerId)return;const p=localPointer(e.clientX,e.clientY,surface.getBoundingClientRect()),prev=state.snapshot().pointer;state.move(p.x,p.y);if(prev)aim=aimCamera(aim,{x:p.x-prev.x,y:p.y-prev.y});render();});
    const end=e=>{if(drag===e.pointerId){drag=null;render();}};listen(surface,'pointerup',end);listen(surface,'pointercancel',end);listen(surface,'lostpointercapture',end);
  }
  listen(root,'pointerdown',e=>{if(e.target.dataset.key&&document.activeElement===surface)e.preventDefault();});
  listen(root,'change',e=>{const key=e.target.dataset.setting;if(!key)return;if(key==='speed')speed=Number(e.target.value);if(key==='fps')fps=Number(e.target.value);if(key==='normalize')normalize=e.target.value==='true';trial=null;render();});
  listen(root,'input',e=>{if(e.target.dataset.setting==='speed'){speed=Number(e.target.value);trial=null;render();}});
  listen(root,'click',e=>{const k=e.target.dataset.key,a=e.target.dataset.action;if(k){if(virtual.has(k))virtual.delete(k);else virtual.add(k);syncKey(k);render();return;}if(!a)return;feedback.textContent='';
    if(a==='reset'){controller.pause();clearInput();resetMotion();aim={yaw:0,pitch:0};last=null;sawEdges=sawClear=false;speed=3;fps=60;normalize=true;for(const el of root.querySelectorAll('[data-setting]'))el.value=String({speed,fps,normalize}[el.dataset.setting]);}
    if(a==='sample')sample();
    if(a==='blur')lostFocus();
    if(a.startsWith('aim-'))aim=aimCamera(aim,{x:a==='aim-left'?-60:a==='aim-right'?60:0,y:a==='aim-up'?-60:a==='aim-down'?60:0});
    if(a==='play'){surface.focus();controller.start();}
    if(a==='pause')controller.pause();
    if(a==='step')step(1/60);
    if(a==='trial'){const intent=movementIntent(active());position=simulateMovement(intent,speed,2,fps,normalize);rawPosition=simulateMovement(intent,speed,2,fps,false);limitedPosition=simulateMovement(intent,speed,2,fps,true);elapsed=2;trails=[[{x:0,z:0},position],[{x:0,z:0},rawPosition],[{x:0,z:0},limitedPosition]];trial={intent,speed,normalize};}
    if(a==='check'){const ok=inspector?sawEdges&&sawClear&&active().length===0:trial&&trial.intent.x===1&&trial.intent.z===-1&&trial.speed===3&&trial.normalize&&Math.abs(Math.hypot(position.x,position.z)-6)<1e-8;feedback.textContent=ok?'Верно. Испытание пройдено.':'Пока нет. Выполни условия испытания.';}
    render();
  });
  resetMotion();render();return()=>{controller.dispose();abort.abort();clearInput();root.remove();};
}
