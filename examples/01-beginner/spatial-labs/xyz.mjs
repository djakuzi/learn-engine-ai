// Coordinates and the three orthogonal projections of a point.
export function pointGuides([x, y, z]) {
  return { point: [x, y, z], floor: [x, 0, z], xAxis: [x, 0, 0], yAxis: [0, y, 0], zAxis: [0, 0, z] };
}
