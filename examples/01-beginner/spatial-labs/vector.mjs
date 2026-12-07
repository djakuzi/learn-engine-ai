// A vector's components are signed displacements. Its length is nonnegative.
export function vectorLength([x, y, z]) {
  return Math.hypot(x, y, z);
}
