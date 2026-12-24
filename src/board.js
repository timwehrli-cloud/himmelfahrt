// Das Spielfeld: sieben Himmelsinseln, durch Brücken verbunden.
const R = 10;
export const ISLES = [
  { id: 'empfang', name: 'Empfang', x: 0, y: 0, z: 26, r: R },
  { id: 'pilz', name: 'Pilzwald', x: -27, y: 2, z: 14, r: R },
  { id: 'friedhof', name: 'Friedhof', x: -27, y: 4.5, z: -15, r: R },
  { id: 'kristall', name: 'Kristallsee', x: 0, y: 7, z: -29, r: R },
  { id: 'metzger', name: 'Metzgerei', x: 27, y: 4.5, z: -15, r: R },
  { id: 'vulkan', name: 'Vulkan', x: 27, y: 2, z: 14, r: R },
  { id: 'kreisel', name: 'Kreisel', x: 0, y: 5, z: 0, r: 8.4 },
];
export const NODES = []; // {i,x,y,z,type,isle,next:[],bridge}
const add = (x, y, z, type, isle, bridge = false) => (NODES.push({ i: NODES.length, x, y, z, type, isle, next: [], bridge }), NODES.length - 1);
const link = (a, b) => NODES[a].next.push(b);

const T = [
  ['start', 'coin', 'item', 'event', 'coin'], ['coin', 'shop', 'heart', 'loss', 'item'], ['loss', 'event', 'trap', 'coin', 'heart'],
  ['coin', 'item', 'event', 'shop', 'coin'], ['coin', 'trap', 'item', 'trap', 'heart'], ['cannon', 'loss', 'shop', 'event', 'coin'],
];
const TB = ['coin', 'trap', 'cannon', 'loss', 'coin', 'item'];
const ring = [];
for (let k = 0; k < 6; k++) {
  const c = ISLES[k], p = ISLES[(k + 5) % 6], n = ISLES[(k + 1) % 6];
  const dir = (o) => { const dx = o.x - c.x, dz = o.z - c.z, l = Math.hypot(dx, dz); return [dx / l, dz / l]; };
  const a = dir(p), b = dir(n), ol = Math.hypot(c.x, c.z), o = [c.x / ol, c.z / ol];
  const P0 = [c.x + a[0] * 7.8, c.z + a[1] * 7.8], P2 = [c.x + b[0] * 7.8, c.z + b[1] * 7.8], P1 = [c.x + o[0] * 11, c.z + o[1] * 11];
  const q = (t) => [(1 - t) ** 2 * P0[0] + 2 * t * (1 - t) * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * t * (1 - t) * P1[1] + t * t * P2[1]];
  ring.push([0, 0.25, 0.5, 0.75, 1].map((t, j) => { const [x, z] = q(t); return add(x, c.y, z, T[k][j], k); }));
}
const mid = (a, b, t, type, sag = 0.5) => { const A = NODES[a], B = NODES[b]; return add(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t - sag, A.z + (B.z - A.z) * t, type, -1, true); };
export const BRIDGES = [];
for (let k = 0; k < 6; k++) {
  const r = ring[k]; for (let j = 0; j < 4; j++) link(r[j], r[j + 1]);
  const m = mid(r[4], ring[(k + 1) % 6][0], 0.5, TB[k]); link(r[4], m); link(m, ring[(k + 1) % 6][0]);
  BRIDGES.push([r[4], m, ring[(k + 1) % 6][0]]);
}
const M = ISLES[6], ry = 6.2;
const W = add(-ry, M.y, 0, 'coin', 6), S = add(0, M.y, ry, 'event', 6), E = add(ry, M.y, 0, 'trap', 6), N = add(0, M.y, -ry, 'coin', 6);
link(W, S); link(S, E); link(E, N); link(N, W);
const span = (a, b, t1, t2) => { const x = mid(a, b, 0.36, t1), y = mid(a, b, 0.68, t2); link(a, x); link(x, y); link(y, b); BRIDGES.push([a, x, y, b]); };
span(ring[1][0], W, 'loss', 'item'); span(ring[4][0], E, 'trap', 'coin');
span(S, ring[0][0], 'coin', 'loss'); span(N, ring[3][0], 'item', 'trap');

export const START = ring[0][0];
export const STAR_SPOTS = [ring[0][3], ring[1][4], ring[2][2], ring[3][2], ring[4][2], ring[5][3], E];
export const CANNONS = NODES.filter((n) => n.type === 'cannon').map((n) => n.i);
export const PREV = NODES.map(() => []);
NODES.forEach((n) => n.next.forEach((m) => PREV[m].push(n.i)));

/** Schritte von a nach b (vorwärts) */
export function dist(a, b) {
  const d = new Map([[a, 0]]), q = [a];
  while (q.length) { const x = q.shift(); if (x === b && x !== a) return d.get(x); for (const n of NODES[x].next) if (!d.has(n)) { d.set(n, d.get(x) + 1); q.push(n); } }
  return a === b ? 0 : 99;
}
