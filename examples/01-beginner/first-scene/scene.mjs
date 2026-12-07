import * as THREE from 'three';

// A scene is created only when the learner starts the lab.
export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101b28);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(4, 3, 5);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  let geometry, material, grid;
  const meshes = [];
  let disposed = false;
  let observer;
  function render() {
    if (!disposed) renderer.render(scene, camera);
  }
  function resize() {
    if (disposed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }
  function setCount(count) {
    if (disposed) return;
    if (!Number.isInteger(count) || count < 0 || count > 5) throw new RangeError('count must be 0..5');
    while (meshes.length > count) scene.remove(meshes.pop());
    while (meshes.length < count) {
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      meshes.push(mesh);
    }
    meshes.forEach((mesh, i) => { mesh.position.x = (i - (count - 1) / 2) * 1.35; });
    render();
  }
  function setColor(color) { if (!disposed) { material.color.set(color); render(); } }
  function setCameraX(x) { if (!disposed) { camera.position.x = x; camera.lookAt(0,0,0); render(); } }
  function dispose() {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    scene.clear();
    meshes.length = 0;
    geometry?.dispose();
    material?.dispose();
    grid?.geometry.dispose();
    grid?.material.dispose();
    try { renderer.dispose(); } finally {
      try { renderer.forceContextLoss(); } finally { renderer.domElement.remove(); }
    }
  }
  try {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    geometry = new THREE.BoxGeometry(1, 1, 1);
    material = new THREE.MeshBasicMaterial({ color: 0x62d9b8 });
    grid = new THREE.GridHelper(12, 12, 0x687b8f, 0x34495a);
    grid.position.y = -0.51;
    scene.add(grid);
    container.appendChild(renderer.domElement);
    observer = new ResizeObserver(resize);
    observer.observe(container);
    setCount(1);
    resize();
  } catch (error) {
    dispose();
    throw error;
  }
  return { setCount, setColor, setCameraX, dispose };
}
