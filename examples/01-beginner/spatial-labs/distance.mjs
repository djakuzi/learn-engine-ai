import { subtractVectors } from './operations.mjs';
import { vectorLength } from './vector.mjs';
export function measureDistance(a, b, radius) {
  const delta = subtractVectors(b, a);
  const distance = vectorLength(delta);
  return { delta, distance, inside: distance <= radius };
}
