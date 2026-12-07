import {previewScene} from './preview-model.mjs';
const $=id=>document.getElementById(id);
const canvas=$('scene'),ctx=canvas.getContext('2d');
const controls=['count','color','camera-x'].map($);
let observer;
function renderPreview(){
  if(!ctx){$('status').textContent='Canvas 2D недоступен. Используй текст урока.';return;}
  const {width,height}=canvas.getBoundingClientRect();const ratio=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
  const w=canvas.width,h=canvas.height, count=Number($('count').value),x=Number($('camera-x').value),color=$('color').value;
  const scene=previewScene(count,x,w/h);
  const xy=p=>[(p[0]+1)*w/2,(1-p[1])*h/2];
  ctx.fillStyle='#101b28';ctx.fillRect(0,0,w,h);ctx.lineWidth=ratio;
  ctx.strokeStyle='#34495a';for(const line of scene.grid){ctx.beginPath();ctx.moveTo(...xy(line[0]));ctx.lineTo(...xy(line[1]));ctx.stroke();}
  // MeshBasicMaterial analogue: same fill for all visible faces; outlines are explanatory.
  ctx.fillStyle=color;ctx.strokeStyle='#132b35';ctx.lineWidth=1.5*ratio;
  for(const face of scene.polygons){ctx.beginPath();face.points.forEach((p,i)=>i?ctx.lineTo(...xy(p)):ctx.moveTo(...xy(p)));ctx.closePath();ctx.fill();ctx.stroke();}
  $('count-value').textContent=count;$('camera-value').textContent=x.toFixed(2);$('status').textContent=`Кубов: ${count} · видимых граней: ${scene.polygons.length} · камера (${x}, 3, 5)`;
}
const controller=new AbortController(), options={signal:controller.signal};
for(const el of controls)el.addEventListener('input',()=>{$('feedback').textContent='';renderPreview();},options);
$('reset').addEventListener('click',()=>{$('count').value='1';$('color').value='#62d9b8';$('camera-x').value='4';$('feedback').textContent='';renderPreview();},options);
$('check').addEventListener('click',()=>{$('feedback').textContent=Number($('count').value)===3&&$('color').value==='#eab308'&&Number($('camera-x').value)===-4?'Верно: три параметра сцены настроены.':'Проверь количество, цвет и координату камеры.';},options);
observer=new ResizeObserver(renderPreview);observer.observe(canvas);renderPreview();
window.addEventListener('pagehide',e=>{if(!e.persisted){controller.abort();observer.disconnect();}},{signal:controller.signal});

if(!$('cpu-source').textContent){fetch('./preview-model.mjs').then(r=>{if(!r.ok)throw Error('Source unavailable');return r.text();}).then(text=>{$('cpu-source').textContent=text;}).catch(()=>{$('cpu-source').textContent='Исходник: preview-model.mjs';});}
