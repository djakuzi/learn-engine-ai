export function lerp(a, b, t) { return a + (b - a) * t; }
export function interpolatePoint(a, b, t, clamp = false) {
  const factor = clamp ? Math.max(0, Math.min(1, t)) : t;
  return a.map((v, i) => lerp(v, b[i], factor));
}
