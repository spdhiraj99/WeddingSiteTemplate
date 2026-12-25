// Shared game rules and navigation. Coordinates are logical canvas pixels.
export const TILE = 40;
export const ROUND_SECONDS = 60;
const LANDSCAPE_MAP = [
  '#####################',
  '#.........#.........#',
  '#.###.###.#.###.###.#',
  '#...#...........#...#',
  '###.#.##.#.#.##.#.###',
  '#.....#..#.#..#.....#',
  '#.###...##.##...###.#',
  '#.....#.......#.....#',
  '###.#.#.###.#.#.#.###',
  '#...#...#...#...#...#',
  '#.#####.#.#.#.#####.#',
  '#.........#.........#',
  '#####################',
];
export let MAP = LANDSCAPE_MAP;
export let WIDTH = MAP[0].length * TILE;
export let HEIGHT = MAP.length * TILE;
export const DIRECTIONS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const LANDSCAPE_SPAWNS = { bride: [1, 1], guard: [9, 7], groom: [11, 7], chaser: [19, 11], interceptor: [1, 11], rival: [19, 1] };
export let SPAWNS = LANDSCAPE_SPAWNS;
let portraitArena = false;
export const arenaCell = ([x, y]) => portraitArena ? [y, x] : [x, y];
// Transpose the same connected maze; physics and steering remain in screen coordinates.
export function configureArena(portrait = false) {
  portraitArena = portrait;
  MAP = portrait ? [...LANDSCAPE_MAP[0]].map((_, x) => LANDSCAPE_MAP.map(row => row[x]).join('')) : LANDSCAPE_MAP;
  WIDTH = MAP[0].length * TILE;
  HEIGHT = MAP.length * TILE;
  SPAWNS = Object.fromEntries(Object.entries(LANDSCAPE_SPAWNS).map(([key, point]) => [key, arenaCell(point)]));
  openCells = MAP.flatMap((row, y) => [...row].flatMap((v, x) => v === '.' ? [[x, y]] : []));
}
export const walkable = (x, y) => MAP[y]?.[x] === '.';
export const center = ([x, y]) => ({ x: (x + .5) * TILE, y: (y + .5) * TILE });
export const cell = (actor) => [Math.floor(actor.x / TILE), Math.floor(actor.y / TILE)];
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const sameCell = (a, b) => a[0] === b[0] && a[1] === b[1];
export let openCells = MAP.flatMap((row, y) => [...row].flatMap((v, x) => v === '.' ? [[x, y]] : []));
export function nearestOpen(point) {
  return openCells.reduce((best, c) => Math.abs(c[0] - point[0]) + Math.abs(c[1] - point[1]) < Math.abs(best[0] - point[0]) + Math.abs(best[1] - point[1]) ? c : best, openCells[0]);
}
export function findPath(from, to) {
  if (!walkable(...from) || !walkable(...to)) return [];
  const queue = [from], parents = new Map([[from.join(','), null]]);
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i];
    if (sameCell(at, to)) {
      const path = []; let current = at;
      while (current) { path.unshift(current); current = parents.get(current.join(',')); }
      return path;
    }
    for (const [dx, dy] of Object.values(DIRECTIONS)) {
      const next = [at[0] + dx, at[1] + dy], key = next.join(',');
      if (walkable(...next) && !parents.has(key)) { parents.set(key, at); queue.push(next); }
    }
  }
  return [];
}
export function clearLine(a, b) {
  const steps = Math.max(1, Math.ceil(distance(a, b) / 8));
  for (let i = 0; i <= steps; i++) {
    if (!walkable(Math.floor((a.x + (b.x - a.x) * i / steps) / TILE), Math.floor((a.y + (b.y - a.y) * i / steps) / TILE))) return false;
  }
  return true;
}
// Pick an open junction distant from opponents; avoid fleeing into dead ends.
export function escapeGoal(actor, opponents) {
  const from = cell(actor);
  let best = from, bestScore = -Infinity;
  for (const candidate of openCells) {
    const degree = Object.values(DIRECTIONS).filter(([dx, dy]) => walkable(candidate[0] + dx, candidate[1] + dy)).length;
    if (degree < 2) continue;
    const point = center(candidate);
    const safety = Math.min(...opponents.map(enemy => distance(point, enemy)));
    const score = safety - distance(point, actor) * .12;
    if (score > bestScore) { best = candidate; bestScore = score; }
  }
  return best;
}
export function applyStun(actor, time, duration = 1.25) {
  if (!actor.core && (time < actor.stunUntil || time < actor.immuneUntil)) return false;
  actor.stunUntil = Math.max(actor.stunUntil, time + duration);
  actor.immuneUntil = actor.core ? 0 : actor.stunUntil + 2.2;
  actor.windup = null;
  return true;
}
export function roundWinner(ownerTeam) {
  return ownerTeam === 'bride' || ownerTeam === 'groom' ? ownerTeam : 'draw';
}
export function roundScore(stats, won) {
  return Math.max(0, Math.round((won ? 1000 : 0) + stats.controlSeconds * 10 + stats.steals * 100 + stats.stuns * 25 - stats.catches * 40));
}

// Speeds are logical pixels per second; difficulty changes opponents, not input.
export const DIFFICULTIES = {
  easy: { cores:2, speed:108, groomSpeed:96, reaction:.65, dashCooldown:8, dashSpeed:200, windup:.65 },
  normal: { cores:3, speed:123, groomSpeed:108, reaction:.4, dashCooldown:5.5, dashSpeed:230, windup:.5 },
  hard: { cores:5, speed:132, groomSpeed:116, reaction:.25, dashCooldown:4, dashSpeed:250, windup:.4 },
};
export function canDashAt(actor, target, time) {
  return target && time >= actor.dashReadyAt && time >= actor.stunUntil && !actor.windup &&
    distance(actor,target) > 70 && distance(actor,target) < 220 && clearLine(actor,target) &&
    (Math.abs(actor.x-target.x)<8 || Math.abs(actor.y-target.y)<8);
}

// Fixed-step physics may cross a waypoint between render updates. Accept crossing,
// not just proximity, so a missed centre never leaves an actor pushing into a wall.
export function reachedWaypoint(actor, target, step) {
  if(distance(actor,target)<=step+.5)return true;
  const [dx,dy]=DIRECTIONS[actor.direction];
  const along=(target.x-actor.x)*dx+(target.y-actor.y)*dy;
  const across=Math.abs((target.x-actor.x)*dy-(target.y-actor.y)*dx);
  return along<=0 && across<1;
}
