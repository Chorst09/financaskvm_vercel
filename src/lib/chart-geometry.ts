/** Geometry independent of rendering so signs, zeroes and complete circles can be verified. */
export function prismGeometry(x: number, y: number, width: number, height: number, horizontal = false) {
  if (![x, y, width, height].every(Number.isFinite) || width === 0 || height === 0) return null;
  const left = Math.min(x, x + width);
  const top = Math.min(y, y + height);
  const w = Math.abs(width);
  const h = Math.abs(height);
  const depth = Math.min(7, (horizontal ? h : w) * 0.22);
  const dx = depth;
  const dy = -depth * 0.75;
  const right = left + w;
  const bottom = top + h;
  return {
    front: { x: left, y: top, width: w, height: h },
    side: `M ${right} ${bottom} l ${dx} ${dy} V ${top + dy} L ${right} ${top} Z`,
    cap: `M ${left} ${top} l ${dx} ${dy} H ${right + dx} L ${right} ${top} Z`,
    highlight: `M ${left} ${top} H ${right} V ${bottom}`,
  };
}

const radians = Math.PI / 180;
const flatten = 0.72;

function wall(cx: number, cy: number, radius: number, start: number, end: number, depth: number) {
  const point = (angle: number) => [cx + radius * Math.cos(-angle * radians), cy + radius * flatten * Math.sin(-angle * radians)];
  const [x1, y1] = point(start);
  const [x2, y2] = point(end);
  const sweep = end < start ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius * flatten} 0 0 ${sweep} ${x2} ${y2} L ${x2} ${y2 + depth} A ${radius} ${radius * flatten} 0 0 ${1 - sweep} ${x1} ${y1 + depth} Z`;
}

export function pieWallPaths(cx: number, cy: number, inner: number, outer: number, start: number, end: number, depth: number) {
  if (![cx, cy, inner, outer, start, end, depth].every(Number.isFinite) || outer <= 0 || inner < 0 || inner > outer || start === end) return null;
  // Split at the horizon; a complete circle must use more than one SVG arc.
  const low = Math.min(start, end);
  const high = Math.max(start, end);
  const boundaries = [low];
  for (let angle = (Math.floor(low / 180) + 1) * 180; angle < high; angle += 180) boundaries.push(angle);
  boundaries.push(high);
  const paths: string[] = [];
  for (let i = 1; i < boundaries.length; i++) {
    const a = boundaries[i - 1];
    const b = boundaries[i];
    const front = Math.sin(-(a + b) / 2 * radians) > 0;
    if (front) paths.push(wall(cx, cy, outer, a, b, depth));
    else if (inner > 0) paths.push(wall(cx, cy, inner, a, b, depth));
  }
  // Adjacent slices share radial boundaries. Drawing their radial faces would
  // obscure neighboring top faces because Recharts paints sectors in data order.
  return paths;
}
