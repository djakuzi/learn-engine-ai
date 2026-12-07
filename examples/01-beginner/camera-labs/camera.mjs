// A camera looking in the XZ plane; positive depth means in front of it.
export function cameraSpace(point, camera, target) {
  const dx = target.x - camera.x, dz = target.z - camera.z;
  const length = Math.hypot(dx, dz);
  if (!length) throw new RangeError('Camera and target must differ');
  const fx = dx / length, fz = dz / length;
  const x = point.x - camera.x, z = point.z - camera.z;
  return { x: -fz * x + fx * z, y: point.y - camera.y, depth: fx * x + fz * z };
}
export function visibleHeight(depth, fov) {
  if (!(depth > 0 && fov > 0 && fov < 180)) throw new RangeError('Invalid depth or FOV');
  return 2 * depth * Math.tan(fov * Math.PI / 360);
}
export function project(point, { mode = 'perspective', fov = 60, aspect = 1, orthoHeight = 8, near = .1, far = 100 } = {}) {
  if (!(aspect > 0 && orthoHeight > 0 && near > 0 && far > near)) throw new RangeError('Invalid projection');
  if (!['perspective','orthographic'].includes(mode)) throw new RangeError('Invalid projection mode');
  if (!Number.isFinite(point.depth) || point.depth < near || point.depth > far) return null;
  const height = mode === 'perspective' ? visibleHeight(point.depth, fov) : orthoHeight;
  return { x: 2 * point.x / (height * aspect), y: 2 * point.y / height, height };
}
export function bufferSize(width, height, pixelRatio) {
  if (![width,height,pixelRatio].every(n=>Number.isFinite(n)&&n>0)) throw new RangeError('Invalid viewport');
  const w = Math.floor(width * pixelRatio), h = Math.floor(height * pixelRatio);
  return { width:w, height:h, pixels:w*h };
}
