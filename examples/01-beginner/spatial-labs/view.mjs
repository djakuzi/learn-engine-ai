import { pointGuides } from './xyz.mjs';
import { mapBasis, rotateBasis } from './handedness.mjs';
import { vectorLength } from './vector.mjs';
import { addVectors, subtractVectors, scaleVector, vectorOperation } from './operations.mjs';
import { normalizeVector } from './normalization.mjs';
import { measureDistance } from './distance.mjs';
import { toRadians, toDegrees, angleDirection } from './trigonometry.mjs';
import { interpolatePoint } from './interpolation.mjs';
import { projectPoint } from './projection.mjs';

const O = [0,0,0], axes = ['X','Y','Z'];
const colors = { x:'#fca5a5', y:'#86efac', z:'#93c5fd', a:'#fcd34d', b:'#c4b5fd', result:'#5eead4', muted:'#94a3b8' };
const fmt = n => Math.abs(n) < 0.00005 ? '0' : String(Number(n.toFixed(4)));
const tuple = v => `(${v.map(fmt).join('; ')})`;
const close = (a,b) => Math.abs(a-b) < 0.0001;
const same = (a,b) => a.every((v,i)=>close(v,b[i]));
const number = (key,label,value,min=-5,max=5,step=0.25) => ({key,label,value,min,max,step,type:'range'});
const vector = (prefix,label,values) => axes.map((axis,i)=>number(prefix+axis,`${label} · ${axis}`,values[i]));
const select = (key,label,value,options) => ({key,label,value,options,type:'select'});
const toggle = (key,label,value) => ({key,label,value,type:'checkbox'});
const read = (s,prefix) => axes.map(axis=>s[prefix+axis]);
const orbit = number('orbit','Поворот вида, °',35,-180,180,5);
const input = (key,label) => ({key,label,value:'',type:'number'});
const arrow = (a,b,color,label) => ({kind:'arrow',a,b,color,label});
const line = (a,b,color=colors.muted) => ({kind:'line',a,b,color});
const point = (a,color,label) => ({kind:'point',a,color,label});
const guides = v => {const {floor,xAxis,zAxis,yAxis}=pointGuides(v);return [line(v,floor),line(floor,xAxis),line(floor,zAxis),line(v,yAxis)];};
const specs = {
  'xyz-playground': {
    title:'Spatial / XYZ', description:'Координаты точки и её проекции. Вращение вида не изменяет положение.',
    controls:[...vector('p','Позиция',[2,1,-1]),orbit],
    evaluate(s){const p=read(s,'p');return {shapes:[...guides(p),point(p,colors.result,'P')],metrics:[['Позиция P',tuple(p)],['Проекция XZ',tuple(pointGuides(p).floor)],['Высота Y',fmt(p[1])]]};},
    task:'Размести P в (−2; 3; 1), затем поверни вид. Координаты должны остаться прежними.',check:s=>same(read(s,'p'),[-2,3,1])&&!close(s.orbit,35),
  },
  'coordinate-systems': {
    title:'Spatial / Handedness', description:'Зеркальное отображение базиса через плоскость XY. Положительные локальные вращения заданы явно.',
    controls:[select('hand','Ориентация','right',[['right','Правая'],['left','Левая']]),select('axis','Ось вращения','y',[['x','X'],['y','Y'],['z','Z']]),number('angle','Угол, °',90,-180,180,15),orbit],
    evaluate(s){const start=rotateBasis(s.axis,0),v=rotateBasis(s.axis,toRadians(s.angle)),map=p=>mapBasis(p,s.hand);return {hand:s.hand,shapes:[arrow(O,scaleVector(map(start),3),colors.muted,'Старт'),arrow(O,scaleVector(map(v),3),colors.result,'R')],metrics:[['Базис',s.hand==='left'?'левый (Z отражена)':'правый'],['Локальный R',tuple(v)],['R в общем виде',tuple(map(v))]]};},
    task:'Выбери левую систему, ось X и +90°. Начальная +Y перейдёт в локальную +Z, отображаемую как −Z.',check:s=>s.hand==='left'&&s.axis==='x'&&close(s.angle,90),
  },
  'vector-editor': {
    title:'Vector / Components', description:'Длина и подписанные компоненты трёхмерного смещения.',controls:[...vector('v','Вектор',[3,4,0]),orbit],
    evaluate(s){const v=read(s,'v');return {shapes:[...guides(v),arrow(O,v,colors.result,'v')],metrics:[['v',tuple(v)],['Длина |v|',fmt(vectorLength(v))],['Сумма квадратов',fmt(v.reduce((a,x)=>a+x*x,0))]]};},
    task:'Построй вектор длины 5 с отрицательной компонентой X и ненулевой Z.',check:s=>{const v=read(s,'v');return close(vectorLength(v),5)&&v[0]<0&&v[2]!==0;},
  },
  'vector-operations': {
    title:'Vector / Operations',description:'Два смещения, результирующая стрелка и режим прогнозирования.',
    controls:[...vector('a','A',[2,1,0]),...vector('b','B',[-1,1,2]),select('op','Операция','add',[['add','A + B'],['subtract','A − B'],['scale','A × k']]),number('k','Множитель k',-1,-3,3,0.5),toggle('reveal','Показать результат',false),orbit,input('guessX','Прогноз X'),input('guessY','Прогноз Y'),input('guessZ','Прогноз Z')],
    evaluate(s){const a=read(s,'a'),b=read(s,'b'),r=vectorOperation(a,b,s.op,s.k);const shapes=[arrow(O,a,colors.a,'A'),arrow(O,b,colors.b,'B')];if(s.reveal){if(s.op!=='scale') shapes.push(arrow(a,r,colors.b,s.op==='add'?'B':'−B'));shapes.push(arrow(O,r,colors.result,'R'));}return {shapes,metrics:[['A',tuple(a)],['B',tuple(b)],['Результат',s.reveal?tuple(r):'Скрыт до прогноза']]};},
    task:'Не раскрывая результат, введи три компоненты выбранной операции и проверь прогноз.',check:s=>[s.guessX,s.guessY,s.guessZ].every(v=>v!==''&&Number.isFinite(Number(v)))&&same([s.guessX,s.guessY,s.guessZ].map(Number),vectorOperation(read(s,'a'),read(s,'b'),s.op,s.k)),
  },
  'normalization': {
    title:'Vector / Normalization',description:'Сохрани направление, изменив длину. Сравни исходный и единичный векторы.',controls:[...vector('v','Вектор',[3,0,4]),toggle('normalize','Нормализовать',true),{...orbit,value:-35}],
    evaluate(s){const v=read(s,'v'),r=s.normalize?normalizeVector(v):v;return {shapes:[arrow(O,v,colors.muted,'Исходный'),arrow(O,r,colors.result,'Результат')],metrics:[['|v|',fmt(vectorLength(v))],['Результат',tuple(r)],['Длина результата',fmt(vectorLength(r))],['Статус',vectorLength(v)===0?'Нулевой вход — нет направления':s.normalize?'Единичный вектор':'Без нормализации']]};},
    task:'Установи все компоненты в ноль и включи нормализацию. Результат должен быть нулём, а не NaN.',check:s=>s.normalize&&vectorLength(read(s,'v'))===0,
  },
  'distance': {
    title:'Geometry / Pickup Radius',description:'Проверка сбора предмета: расстояние между центрами и порог. Окружность в XZ — сечение сферы по высоте A.',
    controls:[...vector('a','Игрок A',[0,0,0]),...vector('b','Кристалл B',[3,0,4]),number('radius','Радиус сбора',3,0,8,0.25),{...orbit,value:-35}],
    evaluate(s){const a=read(s,'a'),b=read(s,'b'),m=measureDistance(a,b,s.radius);const ring=Array.from({length:49},(_,i)=>addVectors(a,[s.radius*Math.cos(i*Math.PI/24),0,s.radius*Math.sin(i*Math.PI/24)]));return {shapes:[...ring.slice(1).map((p,i)=>line(ring[i],p,colors.muted)),point(a,colors.a,'A'),point(b,m.inside?colors.result:colors.b,'B'),arrow(a,b,colors.result,'Δ')],metrics:[['B − A',tuple(m.delta)],['Расстояние',fmt(m.distance)],['Сбор',m.inside?'Да — в радиусе':'Нет — вне радиуса']]};},
    task:'Размести B на расстоянии 5 от A и установи радиус 5. Проверь, что граница включена.',check:s=>close(s.radius,5)&&close(measureDistance(read(s,'a'),read(s,'b'),s.radius).distance,5),
  },
  'trigonometry': {
    title:'Direction / Unit Circle',description:'Угол на плоскости XZ: отсчёт от +X в сторону +Z. Переключение единиц сохраняет физический угол.',controls:[number('angle','Угол',45,-360,360,15),select('units','Единицы','degrees',[['degrees','Градусы'],['radians','Радианы']])],
    evaluate(s){const r=s.units==='degrees'?toRadians(s.angle):s.angle,d=angleDirection(r);const ring=Array.from({length:73},(_,i)=>[Math.cos(i*Math.PI/36),0,Math.sin(i*Math.PI/36)]);return {flat:true,shapes:[...ring.slice(1).map((p,i)=>line(ring[i],p)),line(d.direction,[d.cos,0,0],colors.a),line(d.direction,[0,0,d.sin],colors.b),arrow(O,d.direction,colors.result,'d')],metrics:[['Градусы',fmt(toDegrees(r))+'°'],['Радианы',fmt(r)],['cos (X)',fmt(d.cos)],['sin (Z)',fmt(d.sin)],['tan',d.tan===null?'Не определён':fmt(d.tan)],['Направление',tuple(d.direction)]]};},
    task:'Установи 90° или π/2 рад: X ≈ 0, Z = 1, тангенс не определён.',check:s=>close(s.units==='degrees'?toRadians(s.angle):s.angle,Math.PI/2),
  },
  'interpolation': {
    title:'Motion / Lerp',description:'Параметр t перемещает точку вдоль отрезка и за его пределы.',controls:[...vector('a','Начало A',[-2,0,-1]),...vector('b','Конец B',[2,2,1]),number('t','Коэффициент t',0.5,-1,2,0.05),toggle('clamp','Ограничить t от 0 до 1',false),orbit],
    evaluate(s){const a=read(s,'a'),b=read(s,'b'),p=interpolatePoint(a,b,s.t,s.clamp);return {shapes:[line(a,b,colors.b),line(a,p,colors.muted),point(a,colors.a,'A'),point(b,colors.b,'B'),point(p,colors.result,'P')],metrics:[['P',tuple(p)],['Эффективный t',fmt(s.clamp?Math.max(0,Math.min(1,s.t)):s.t)],['Режим',s.t<0||s.t>1?s.clamp?'Ограничение':'Экстраполяция':'Интерполяция']]};},
    task:'Установи t = 1.5 и включи ограничение. P должна совпасть с B.',check:s=>close(s.t,1.5)&&s.clamp,
  },
};
export const spatialLabIds = Object.keys(specs);

function draw(svg,result,s){
  const NS='http://www.w3.org/2000/svg';
  const make=(tag,attrs,text)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;svg.append(el);return el;};
  svg.replaceChildren();
  const flat=result.flat, hand=result.hand||'right';
  const coords=result.shapes.flatMap(o=>[o.a,...(o.b?[o.b]:[])]);
  const extent=flat?1.35:Math.max(3,...coords.flatMap(p=>p.map(Math.abs)))*1.12;
  const project=p=>flat?[p[0],-p[2]]:projectPoint(p,toRadians(s.orbit||0));
  const scaled=[...coords,...axes.flatMap((_,i)=>[-1,1].map(sign=>mapBasis(axes.map((_,j)=>i===j?sign*extent:0),hand)))].map(project);
  const scale=Math.min(170/Math.max(1,...scaled.map(p=>Math.abs(p[0]))),105/Math.max(1,...scaled.map(p=>Math.abs(p[1]))));
  const xy=p=>{const [x,y]=project(p);return [210+x*scale,137+y*scale];};
  const segment=(a,b,color,width=1,dash='')=>{const [x1,y1]=xy(a),[x2,y2]=xy(b);make('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash});};
  const text=(p,label,color)=>{const [x,y]=xy(p);make('text',{x:x+6,y:y-7,fill:color,'font-size':12,'font-weight':600,stroke:'#101d2b','stroke-width':3,'paint-order':'stroke'},label);};
  // Floor grid, fixed spacing for small scenes; arrows and values remain visible when zoom adjusts.
  const n=flat?1:Math.min(10,Math.floor(extent));
  for(let i=-n;i<=n;i++){segment([-n,0,i],[n,0,i],'#26384c');segment([i,0,-n],[i,0,n],'#26384c');}
  for(let i=0;i<3;i++){if(flat&&i===1)continue;const a=mapBasis(axes.map((_,j)=>i===j?-extent:0),hand),b=mapBasis(axes.map((_,j)=>i===j?extent:0),hand);segment(a,b,colors[axes[i].toLowerCase()],1.3);text(b,'+'+axes[i],colors[axes[i].toLowerCase()]);}
  text(O,'0',colors.muted);
  for(const o of result.shapes){
    if(o.kind==='line'){segment(o.a,o.b,o.color,1.3,'4 4');continue;}
    if(o.kind==='point'){const [cx,cy]=xy(o.a);make('circle',{cx,cy,r:6,fill:o.color,stroke:'#101d2b','stroke-width':2});text(o.a,o.label,o.color);continue;}
    segment(o.a,o.b,o.color,3);const [x,y]=xy(o.b),[ax,ay]=xy(o.a);const dx=x-ax,dy=y-ay,len=Math.hypot(dx,dy);
    if(len>2){const ux=dx/len,uy=dy/len;make('path',{d:`M${x} ${y} L${x-10*ux-4*uy} ${y-10*uy+4*ux} L${x-10*ux+4*uy} ${y-10*uy-4*ux} Z`,fill:o.color});}else make('circle',{cx:x,cy:y,r:4,fill:o.color});
    text(o.b,o.label,o.color);
  }
  make('text',{x:14,y:20,fill:'#a8bdd2','font-size':10,'letter-spacing':1},flat?'XZ / UNIT CIRCLE':'ORTHOGRAPHIC VIEW / XYZ');
  make('text',{x:14,y:264,fill:'#a8bdd2','font-size':10},`1 unit ≈ ${fmt(scale)} ед. SVG`);
}

export function mountSpatialLab(host,id){
  const spec=specs[id];if(!spec)throw Error(`Unknown spatial lab: ${id}`);
  const initial=()=>Object.fromEntries(spec.controls.map(c=>[c.key,c.value]));let s=initial();
  const root=document.createElement('section');root.className='spatial-lab';root.innerHTML=`<div class="spatial-head"><span>INTERACTIVE / ${spec.title}</span><button type="button" data-reset>Сброс</button></div><p>${spec.description}</p><svg class="spatial-viewport" viewBox="0 0 420 276" role="img" aria-label="Пространственная схема, числовые значения ниже"></svg><div class="spatial-metrics" aria-label="Результаты"></div><div class="spatial-controls"></div><div class="spatial-task"><strong>Инженерное испытание</strong><p>${spec.task}</p><button type="button" data-check>Проверить</button><p data-feedback role="status"></p></div>`;
  host.append(root);const controls=root.querySelector('.spatial-controls'),svg=root.querySelector('svg'),metrics=root.querySelector('.spatial-metrics'),feedback=root.querySelector('[data-feedback]');const elements=new Map();
  for(const c of spec.controls){const label=document.createElement('label'),name=document.createElement('span');name.textContent=c.label;label.append(name);let el;
    if(c.type==='select'){el=document.createElement('select');for(const [value,title] of c.options){const option=document.createElement('option');option.value=value;option.textContent=title;el.append(option);}}
    else{el=document.createElement('input');el.type=c.type;if(c.type==='range'){el.min=c.min;el.max=c.max;el.step=c.step;}if(c.type==='number')el.step='any';}
    el.dataset.key=c.key;label.append(el);const out=document.createElement('output');if(c.type==='range')label.append(out);controls.append(label);elements.set(c.key,{el,out,c});
  }
  function sync(){for(const [key,{el,out,c}] of elements){if(c.type==='checkbox')el.checked=s[key];else{if(id==='trigonometry'&&key==='angle'){const rad=s.units==='radians';el.min=rad?-2*Math.PI:-360;el.max=rad?2*Math.PI:360;el.step=rad?Math.PI/12:15; // preserve exact unit conversion across switches
      if(rad)el.step='any';}el.value=s[key];}if(c.type==='range')out.textContent=fmt(s[key]);}}
  function render(){sync();const r=spec.evaluate(s);draw(svg,r,s);metrics.replaceChildren(...r.metrics.map(([name,value])=>{const div=document.createElement('div'),small=document.createElement('small'),strong=document.createElement('strong');small.textContent=name;strong.textContent=value;div.append(small,strong);return div;}));}
  function change(e){const key=e.target.dataset.key;if(!elements.has(key))return;const {c}=elements.get(key);const value=c.type==='checkbox'?e.target.checked:c.type==='range'?Number(e.target.value):e.target.value;
    if(id==='trigonometry'&&key==='units'&&value!==s.units){s.angle=value==='radians'?toRadians(s.angle):toDegrees(s.angle);if(value==='degrees')s.angle=Math.round(s.angle*1e10)/1e10;}
    s[key]=value;feedback.textContent='';if(c.type!=='number')render();}
  function click(e){if(e.target.matches('[data-reset]')){s=initial();feedback.textContent='';render();}if(e.target.matches('[data-check]'))feedback.textContent=spec.check(s)?'Верно. Испытание выполнено.':'Пока нет. Проверь условия испытания и числовые значения.';}
  root.addEventListener('input',change);root.addEventListener('change',change);root.addEventListener('click',click);render();
  return ()=>{root.removeEventListener('input',change);root.removeEventListener('change',change);root.removeEventListener('click',click);root.remove();};
}
