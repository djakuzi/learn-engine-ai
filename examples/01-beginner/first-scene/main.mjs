import {createScene} from './scene.mjs';
const host=document.querySelector('#scene'); const status=document.querySelector('#status');
const count=document.querySelector('#count');const color=document.querySelector('#color');const cameraX=document.querySelector('#camera-x');
const controller=new AbortController();const options={signal:controller.signal};
try {
 const api=createScene(host);
 const update=()=>{api.setCount(Number(count.value));api.setColor(color.value);api.setCameraX(Number(cameraX.value));status.textContent=`Кубов: ${count.value}`;};
 count.addEventListener('input',update,options);color.addEventListener('input',update,options);cameraX.addEventListener('input',update,options);
 document.querySelector('#reset').addEventListener('click',()=>{count.value='1';color.value='#62d9b8';cameraX.value='4';update();},options);
 window.addEventListener('pagehide',e=>{if(!e.persisted){controller.abort();api.dispose();}},options);update();
}catch{status.textContent='WebGL недоступен. Проверь поддержку браузером.';controller.abort();}
