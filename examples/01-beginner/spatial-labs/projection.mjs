// Orthographic display adapter, not game math. Y is up; camera orbit changes only the picture.
export function projectPoint([x, y, z], yaw, pitch = Math.PI / 7) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const depth = x * s + z * c;
  return [x * c - z * s, -y * Math.cos(pitch) + depth * Math.sin(pitch)];
}
