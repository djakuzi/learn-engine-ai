import { vectorLength } from './vector.mjs';
// Policy: zero input returns zero. This is not a unit vector.
export function normalizeVector(v) {
  const length = vectorLength(v);
  return length === 0 ? [0, 0, 0] : v.map(component => component / length);
}
