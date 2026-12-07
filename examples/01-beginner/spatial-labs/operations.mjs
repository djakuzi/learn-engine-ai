export function addVectors(a, b) { return a.map((v, i) => v + b[i]); }
export function subtractVectors(a, b) { return a.map((v, i) => v - b[i]); }
export function scaleVector(a, k) { return a.map(v => v * k); }
export function vectorOperation(a, b, operation, k = 1) {
  if (operation === 'add') return addVectors(a, b);
  if (operation === 'subtract') return subtractVectors(a, b);
  if (operation === 'scale') return scaleVector(a, k);
  throw new RangeError('Unknown vector operation');
}
