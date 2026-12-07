export function toRadians(degrees) { return degrees * Math.PI / 180; }
export function toDegrees(radians) { return radians * 180 / Math.PI; }
export function angleDirection(radians) {
  const cos = Math.cos(radians), sin = Math.sin(radians);
  // Treat values extremely close to a pole as undefined for this visualization.
  const tan = Math.abs(cos) < 1e-12 ? null : sin / cos;
  return { cos, sin, tan, direction: [cos, 0, sin] };
}
