// A deliberately simplified diffuse-light model, not a Three.js shader.
export function diffuseFactor(normalAngle, lightAngle, intensity, ambient, material='lit') {
  if (![normalAngle,lightAngle,intensity,ambient].every(Number.isFinite)||intensity<0||ambient<0) throw new RangeError('Invalid light');
  if (material==='unlit') return 1;
  const alignment = Math.cos((normalAngle-lightAngle)*Math.PI/180);
  return Math.min(1, ambient + intensity * Math.max(0, alignment));
}
