export function mountScene(container, THREE) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x172033);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(3, 2, 4);
  camera.lookAt(0, 0, 0);

  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshNormalMaterial();
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);
  container.append(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('aria-label', 'Трёхмерная сцена с кубом');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  let disposed = false;
  function render() {
    if (!disposed) renderer.render(scene, camera);
  }

  function resize() {
    if (disposed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    render();
  }

  let observer;
  function dispose() {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }
  try {
    observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    setX(x) {
      if (disposed) return;
      mesh.position.x = x;
      render();
    },
    setRotation(angle) {
      if (disposed) return;
      mesh.rotation.y = angle;
      render();
    },
    dispose,
  };
}
