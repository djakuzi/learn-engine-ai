// The left-handed frame in this demo is the mirror of the right-handed frame across XY.
export function mapBasis([x, y, z], handedness = 'right') {
  return [x, y, handedness === 'left' ? -z : z];
}
// Keep the same numeric rotation convention in local coordinates; mirror the result with mapBasis.
export function rotateBasis(axis, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  if (axis === 'x') return [0, c, s]; // +Y towards +Z
  if (axis === 'y') return [s, 0, c]; // +Z towards +X
  return [c, s, 0]; // +X towards +Y
}
