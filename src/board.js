// Das Spielfeld: drei Ebenen, wie eine Treppe angeordnet. Hinten oben der Himmel, in der Mitte die Erde, vorne unten die Hölle.
const R = 10;
export const ISLES = [
  { id: 'empfang', name: 'Empfang', x: 0, y: 0, z: 26, r: R, lv: 0 },
  { id: 'pilz', name: 'Pilzwald', x: -27, y: 2, z: 14, r: R, lv: 0 },
  { id: 'friedhof', name: 'Friedhof', x: -27, y: 4.5, z: -15, r: R, lv: 0 },
  { id: 'kristall', name: 'Kristallsee', x: 0, y: 7, z: -29, r: R, lv: 0 },
  { id: 'metzger', name: 'Metzgerei', x: 27, y: 4.5, z: -15, r: R, lv: 0 },
  { id: 'vulkan', name: 'Vulkan', x: 27, y: 2, z: 14, r: R, lv: 0 },
  { id: 'kreisel', name: 'Kreisel', x: 0, y: 5, z: 0, r: 8.4, lv: 0 },
  { id: 'pforte', name: 'Himmelspforte', x: 0, y: 19, z: -64, r: 8.8, lv: 1 },
  { id: 'wolke', name: 'Wolke 7', x: -24, y: 21, z: -78, r: 9.2, lv: 1 },
  { id: 'thron', name: 'Thronsaal', x: 0, y: 24, z: -94, r: 8.8, lv: 1 },
  { id: 'buffet', name: 'Ewiges Buffet', x: 24, y: 21, z: -78, r: 9.2, lv: 1 },
  { id: 'schlund', name: 'Höllenschlund', x: 0, y: -14, z: 62, r: 8.8, lv: -1 },
  { id: 'kueche', name: 'Teufelsküche', x: -24, y: -16, z: 76, r: 9.2, lv: -1 },
  { id: 'amt', name: 'Amt für Verdammnis', x: 0, y: -18, z: 92, r: 8.8, lv: -1 },
  { id: 'folter', name: 'Folterkeller', x: 24, y: -16, z: 76, r: 9.2, lv: -1 },
];
export const LEVELS = { 1: 'Himmel', 0: 'Erde', '-1': 'Hölle' };
export const NODES = []; // {i,x,y,z,type,isle,lv,next:[],bridge}
const add = (x, y, z, type, isle, bridge = false, lv = ISLES[isle]?.lv ?? 0) => (NODES.push({ i: NODES.length, x, y, z, type, isle, lv, next: [], bridge }), NODES.length - 1);
const link = (a, b) => NODES[a].next.push(b);
export const BRIDGES = []; // {n:[Felder], kind}

/** Felder einer Insel im Bogen, vom Weg der vorherigen zur nächsten Insel */
function arc(k, prev, next, cx, cz, types) {
  const c = ISLES[k], s = c.r / 10, dir = (o) => { const dx = o.x - c.x, dz = o.z - c.z, l = Math.hypot(dx, dz); return [dx / l, dz / l]; };
  const a = dir(ISLES[prev]), b = dir(ISLES[next]), ol = Math.hypot(c.x - cx, c.z - cz), o = [(c.x - cx) / ol, (c.z - cz) / ol];
  const P0 = [c.x + a[0] * 7.8 * s, c.z + a[1] * 7.8 * s], P2 = [c.x + b[0] * 7.8 * s, c.z + b[1] * 7.8 * s], P1 = [c.x + o[0] * 11 * s, c.z + o[1] * 11 * s];
  // Im Himmel und in der Hölle laufen die Felder rund um die Inselmitte
  const A0 = Math.atan2(a[1], a[0]), Am = Math.atan2(o[1], o[0]), turn = (x, y) => { let d = y - x; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }, d1 = turn(A0, Am), d2 = turn(Am, Math.atan2(b[1], b[0]));
  if (c.lv) { const r = types.map((ty, j) => { const w = A0 + (d1 + d2) * j / (types.length - 1), q = 6.5 * s; return add(c.x + Math.cos(w) * q, c.y, c.z + Math.sin(w) * q, ty, k); }); for (let j = 0; j < r.length - 1; j++) link(r[j], r[j + 1]); return r; }
  const r = types.map((ty, j) => { const t = j / (types.length - 1), q = (i) => (1 - t) ** 2 * P0[i] + 2 * t * (1 - t) * P1[i] + t * t * P2[i]; return add(q(0), c.y, q(1), ty, k); });
  for (let j = 0; j < r.length - 1; j++) link(r[j], r[j + 1]); return r;
}
const mid = (a, b, t, type, sag = 0.5) => { const A = NODES[a], B = NODES[b]; return add(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t - sag, A.z + (B.z - A.z) * t, type, -1, true, Math.abs(t) < 0.5 ? A.lv : B.lv); };
const span = (a, b, types, kind = 'holz', sag = 0.5) => { const m = types.map((ty, i) => mid(a, b, types.length === 1 ? 0.5 : 0.36 + i * 0.32, ty, sag)), l = [a, ...m, b]; for (let i = 0; i < l.length - 1; i++) link(l[i], l[i + 1]); BRIDGES.push({ n: l, kind }); };
const loop = (isles, cx, cz, T, TB, kind) => { const n = isles.length, r = isles.map((k, i) => arc(k, isles[(i + n - 1) % n], isles[(i + 1) % n], cx, cz, T[i])); r.forEach((q, i) => span(q.at(-1), r[(i + 1) % n][0], [TB[i]], kind)); return r; };

// ---------- Erde ----------
const E = loop([0, 1, 2, 3, 4, 5], 0, 0, [
  ['start', 'besitz', 'item', 'event', 'coin'], ['coin', 'shop', 'heart', 'loch', 'item'], ['besitz', 'event', 'trap', 'loch', 'heart'],
  ['coin', 'besitz', 'event', 'shop', 'coin'], ['lift', 'besitz', 'item', 'trap', 'heart'], ['cannon', 'loch', 'shop', 'trap', 'besitz'],
], ['besitz', 'loss', 'cannon', 'besitz', 'coin', 'besitz'], 'holz');
const M = ISLES[6], ry = 6.2;
const KW = add(-ry, M.y, 0, 'coin', 6), KS = add(0, M.y, ry, 'event', 6), KE = add(ry, M.y, 0, 'trap', 6), KN = add(0, M.y, -ry, 'lift', 6);
link(KW, KS); link(KS, KE); link(KE, KN); link(KN, KW);
span(E[1][0], KW, ['besitz', 'item']); span(E[4][0], KE, ['trap', 'besitz']); span(KS, E[0][0], ['coin', 'besitz']); span(KN, E[3][0], ['item', 'trap']);

// ---------- Himmel: viele Bonusfelder, aber dünne Wolken ----------
const H = loop([7, 8, 9, 10], 0, -79, [
  ['gold', 'wunder', 'segen', 'item'], ['riss', 'besitz', 'shop', 'wunder'], ['gold', 'item', 'gold', 'riss'], ['segen', 'spende', 'riss', 'besitz'],
], ['besitz', 'riss', 'gold', 'wunder'], 'wolke');
span(E[3][1], H[0][2], ['coin', 'spende'], 'treppe', 0); span(H[0][1], E[3][3], ['besitz', 'coin'], 'regenbogen', 0);

// ---------- Hölle: alles oder nichts ----------
const D = loop([11, 12, 13, 14], 0, 77, [
  ['schatz', 'lift', 'wette', 'lava'], ['schatz', 'lava', 'shop', 'rad'], ['besitz', 'pakt', 'schatz', 'lava'], ['beil', 'rad', 'steuer', 'besitz'],
], ['lava', 'beil', 'besitz', 'pakt'], 'ketten');
span(E[0][3], D[0][2], ['loss', 'schatz'], 'schlund', 0); span(D[0][1], E[0][1], ['lava', 'coin'], 'knochen', 0);

export const START = E[0][0], HEAVEN = H[0][2], HELL = D[0][2];
export const STAR_SPOTS = [E[0][3], E[1][4], E[2][2], E[3][2], E[4][2], E[5][3], KE, H[2][2], D[2][2]];
export const CANNONS = NODES.filter((n) => n.type === 'cannon').map((n) => n.i);
/** Wo man landet, wenn man durch eine Wolke bricht */
export const LANDING = NODES.filter((n) => n.lv === 0 && !n.bridge && n.type === 'coin').map((n) => n.i);
export const PREV = NODES.map(() => []);
NODES.forEach((n) => n.next.forEach((m) => PREV[m].push(n.i)));

/** Jede Insel hat ihre eigene Falle */
export const trapKind = (i) => (NODES[i].bridge ? 'stacheln' : ['stacheln', 'stacheln', 'hand', 'stacheln', 'hammer', 'feuer', 'auto'][NODES[i].isle] || 'stacheln');

/** Schritte von a nach b (vorwärts) */
const DC = new Map();
export function dist(a, b) {
  if (a === b) return 0; if (!DC.has(a)) { const d = new Map([[a, 0]]), q = [a]; while (q.length) { const x = q.shift(); for (const n of NODES[x].next) if (!d.has(n)) { d.set(n, d.get(x) + 1); q.push(n); } } DC.set(a, d); }
  return DC.get(a).get(b) ?? 99;
}
/** Kürzester Weg von a nach b als Liste von Feldern */
export function path(a, b) { const l = [a]; let x = a; while (x !== b && l.length < 90) { x = [...NODES[x].next].sort((p, q) => dist(p, b) - dist(q, b))[0]; l.push(x); } return l; }
/** Alle Felder, die mit 1 bis n Schritten erreichbar sind: Feld → Liste der Schrittzahlen */
export function reach(a, n) { const r = new Map(); let cur = new Set([a]); for (let s = 1; s <= n; s++) { const nx = new Set(); for (const x of cur) for (const m of NODES[x].next) nx.add(m); for (const m of nx) { if (!r.has(m)) r.set(m, []); r.get(m).push(s); } cur = nx; } return r; }
export const isleOf = (i) => { let x = i; while (NODES[x].bridge) x = NODES[x].next[0]; return ISLES[NODES[x].isle]; };
