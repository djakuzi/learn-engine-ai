import React,{useEffect,useRef,useState} from 'react';
import {createScene} from '../../../../../examples/01-beginner/first-scene/scene.mjs';
export default function FirstScene(){
 const host=useRef(null), api=useRef(null); const [error,setError]=useState('');
 const [count,setCount]=useState(1), [color,setColor]=useState('#62d9b8'),[cameraX,setCameraX]=useState(4);
 useEffect(()=>{try{api.current=createScene(host.current);}catch(e){setError('Не удалось создать WebGL-сцену. Продолжи по тексту и исходному коду.');}return()=>{api.current?.dispose();api.current=null;};},[]);
 useEffect(()=>{api.current?.setCount(count);api.current?.setColor(color);api.current?.setCameraX(cameraX);},[count,color,cameraX]);
 return <div><p>Меняй состав сцены и точку наблюдения. При количестве 0 камера и рендерер остаются, но кубы исчезают.</p><div ref={host} className="lab-viewport" style={{height:320}} aria-label="Трёхмерная сцена с кубами"/>{error&&<p role="alert">{error}</p>}
 <div className="lab-controls"><label>Объекты: {count}<input aria-label="Количество кубов" type="range" min="0" max="5" value={count} onChange={e=>setCount(Number(e.target.value))}/></label><label>Цвет <input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label><label>Камера X: {cameraX}<input aria-label="Камера X" type="range" min="-6" max="6" value={cameraX} onChange={e=>setCameraX(Number(e.target.value))}/></label><button className="button button--secondary" onClick={()=>{setCount(1);setColor('#62d9b8');setCameraX(4);}}>Сброс</button></div>
 <div className="lab-data"><div>Mesh: <strong>{count}</strong></div><div>Camera: 1</div><div>Scene: 1</div><div>Renderer: {error?'недоступен':'1'}</div></div><p>Сетка — вспомогательная визуализация, не игровой объект. Кубы используют общую геометрию и материал.</p></div>;
}
