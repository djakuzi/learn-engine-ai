import * as THREE from 'three';
import {arena,layout} from './model.mjs';
export function mountThreeRenderer(host){
  const renderer=new THREE.WebGLRenderer({antialias:true});
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a1525);
  const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(13,17,17);camera.lookAt(0,0,0);
  const resources=new Set();let observer,disposed=false,lastState,lastDebug;
  const own=r=>(resources.add(r),r);
  function dispose(){if(disposed)return;disposed=true;observer?.disconnect();scene.clear();for(const r of resources)r.dispose();try{renderer.dispose();}finally{try{renderer.forceContextLoss();}finally{renderer.domElement.remove();}}}
  try{
    const mesh=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;};
    const ground=mesh(own(new THREE.BoxGeometry(14,.5,14)),own(new THREE.MeshStandardMaterial({color:0x274852,roughness:.92})),0,-.25,0);
    const grid=new THREE.GridHelper(14,14,0x6aada3,0x42616e);grid.position.y=.012;scene.add(grid);own(grid.geometry);own(grid.material);
    scene.add(new THREE.AmbientLight(0xbdd9ff,1.4));const light=new THREE.DirectionalLight(0xffe6c1,2.4);light.position.set(-5,9,3);scene.add(light);
    const player=mesh(own(new THREE.BoxGeometry(.9,.95,.9)),own(new THREE.MeshStandardMaterial({color:0xffbd70})),0,.475,0);
    const top=new THREE.Mesh(own(new THREE.BoxGeometry(.46,.35,.46)),own(new THREE.MeshStandardMaterial({color:0xffdfaa})));top.position.y=.62;player.add(top);
    const geometry=own(new THREE.OctahedronGeometry(.61));const material=own(new THREE.MeshStandardMaterial({color:0x48e8ca,emissive:0x135e51,roughness:.36,metalness:.18}));
    const crystals=new Map(layout.map(c=>{const o=mesh(geometry,material,c.x,1.05,c.z);o.scale.y=1.55;return [c.id,o];}));
    const ring=mesh(own(new THREE.RingGeometry(arena.pickupRadius-.025,arena.pickupRadius+.025,64)),own(new THREE.MeshBasicMaterial({color:0xffd48b,side:THREE.DoubleSide})),0,.035,0);ring.rotation.x=-Math.PI/2;
    const axes=new THREE.AxesHelper(1.6);scene.add(axes);own(axes.geometry);own(axes.material);
    function render(state,debug){if(disposed)return;lastState=state;lastDebug=debug;player.position.set(state.player.x,.475,state.player.z);for(const c of state.crystals){const o=crystals.get(c.id);o.visible=!c.collected;o.position.y=1.05+Math.sin(state.elapsed*3+c.id)*.13;o.rotation.y=state.elapsed*.8+c.id;}ring.position.set(state.player.x,.035,state.player.z);axes.position.set(state.player.x,.05,state.player.z);ring.visible=axes.visible=debug;renderer.render(scene,camera);}
    function resize(){if(disposed)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);if(lastState)render(lastState,lastDebug);}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.domElement.className='crystal-scene';renderer.domElement.setAttribute('aria-label','Трёхмерная арена Crystal Collector');host.append(renderer.domElement);observer=new ResizeObserver(resize);observer.observe(host);resize();return {render,dispose};
  }catch(error){dispose();throw error;}
}
