// Das Spielfeld: drei Ebenen, wie eine Treppe angeordnet. Hinten oben der Himmel, in der Mitte die Erde, vorne unten die Hölle.
// Es gibt immer genau eine geladene Karte. Die Listen behalten ihre Identität, nur der Inhalt wechselt.
import { KARTEN } from './maps.js';
const R = 10;
export const ISLES = [], NODES = [], BRIDGES = [], STAR_SPOTS = [], CANNONS = [], LANDING = [], PREV = []; // NODES: {i,x,y,z,type,isle,lv,next:[],bridge}, BRIDGES: {n:[Felder], kind}
export let START = 0, HEAVEN = 0, HELL = 0, KARTE = '', WELT = null;
export const LEVELS = { 1: 'Himmel', 0: 'Erde', '-1': 'Hölle' };
const TREPPE = [
  { id: 'empfang', name: 'Empfang', x: 0, y: 0, z: 26, r: R, lv: 0, trap: 'stacheln' },
  { id: 'pilz', name: 'Pilzwald', x: -27, y: 2, z: 14, r: R, lv: 0, trap: 'stacheln' },
  { id: 'friedhof', name: 'Friedhof', x: -27, y: 4.5, z: -15, r: R, lv: 0, trap: 'hand' },
  { id: 'kristall', name: 'Kristallsee', x: 0, y: 7, z: -29, r: R, lv: 0, trap: 'stacheln' },
  { id: 'metzger', name: 'Metzgerei', x: 27, y: 4.5, z: -15, r: R, lv: 0, trap: 'hammer' },
  { id: 'vulkan', name: 'Vulkan', x: 27, y: 2, z: 14, r: R, lv: 0, trap: 'feuer' },
  { id: 'kreisel', name: 'Kreisel', x: 0, y: 5, z: 0, r: 8.4, lv: 0, trap: 'auto' },
  { id: 'pforte', name: 'Himmelspforte', x: 0, y: 19, z: -64, r: 8.8, lv: 1 },
  { id: 'wolke', name: 'Wolke 7', x: -24, y: 21, z: -78, r: 9.2, lv: 1 },
  { id: 'thron', name: 'Thronsaal', x: 0, y: 24, z: -94, r: 8.8, lv: 1 },
  { id: 'buffet', name: 'Ewiges Buffet', x: 24, y: 21, z: -78, r: 9.2, lv: 1 },
  { id: 'schlund', name: 'Höllenschlund', x: 0, y: -14, z: 62, r: 8.8, lv: -1 },
  { id: 'kueche', name: 'Teufelsküche', x: -24, y: -16, z: 76, r: 9.2, lv: -1 },
  { id: 'amt', name: 'Amt für Verdammnis', x: 0, y: -18, z: 92, r: 8.8, lv: -1 },
  { id: 'folter', name: 'Folterkeller', x: 24, y: -16, z: 76, r: 9.2, lv: -1 },
];
const add = (x, y, z, type, isle, bridge = false, lv = ISLES[isle]?.lv ?? 0) => (NODES.push({ i: NODES.length, x, y, z, type, isle, lv, next: [], bridge }), NODES.length - 1);
const link = (a, b) => NODES[a].next.push(b);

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

function treppe() {
  ISLES.push(...TREPPE.map((I) => ({ ...I, a: 0 })));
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
  START = E[0][0]; HEAVEN = H[0][2]; HELL = D[0][2]; STAR_SPOTS.push(E[0][3], E[1][4], E[2][2], E[3][2], E[4][2], E[5][3], KE, H[2][2], D[2][2]);
}

// ---------- Karten nach Bauplan ----------
let PLAN = null, WEGE = [];
/** Insel k an einen Ort stellen und drehen. Ihre Felder kommen mit */
export function stelle(k, x, y, z, a) { const I = ISLES[k], c = Math.cos(a), s = Math.sin(a); I.x = x; I.y = y; I.z = z; I.a = a; for (const i of I.n) { const n = NODES[i]; n.x = x + n.lx * c + n.lz * s; n.y = y; n.z = z - n.lx * s + n.lz * c; } }
/** Felder auf den Wegen zwischen ihre Enden legen */
export function wege() { for (const w of WEGE) { const A = NODES[w.a], B = NODES[w.b], m = w.f.length; w.f.forEach((i, j) => { const t = m === 1 ? 0.5 : m === 2 ? 0.36 + j * 0.32 : 0.26 + j * 0.24, n = NODES[i]; n.x = A.x + (B.x - A.x) * t; n.y = A.y + (B.y - A.y) * t - (w.kind === 'holz' || w.kind === 'schiene' ? 0.5 : 0); n.z = A.z + (B.z - A.z) * t; }); } }
/** Welche Insel steht auf einem Platz wie «e2»? */
const wer = (w, r) => (typeof r === 'number' ? r : w[r[0]][+r.slice(1)]), feld = (w, [r, j]) => { const L = ISLES[wer(w, r)].n; return L[j < 0 ? L.length + j : j]; };
function plan(K) {
  PLAN = K; K.inseln.forEach((I, k) => {
    const m = I.felder.length, s = I.r / 10, q = 6.5 * s, J = { ...I, x: I.x || 0, y: I.y || 0, z: I.z ?? 26, a: 0, n: [] }; ISLES.push(J);
    I.felder.forEach((ty, j) => { const w = I.kreis ? j * Math.PI * 2 / m : 1.95 - 3.9 * j / (m - 1), i = add(0, 0, 0, ty, k), N = NODES[i]; N.lx = Math.sin(w) * (I.kreis ? 0.68 * I.r : q); N.lz = Math.cos(w) * (I.kreis ? 0.68 * I.r : q) * (k ? 1 : 0.62); J.n.push(i); });
  });
  WEGE = K.wege.map((w, i) => ({ ...w, i, f: w.f.map((ty) => { const lv = 0; return add(0, 0, 0, ty, -1, true, lv); }) }));
  K.inseln.forEach((I, k) => { if (I.x !== undefined || !k) stelle(k, I.x || 0, I.y || 0, I.z ?? 26, 0); });
}
/** Grundstellung einer Karte. Ohne Bauplan gibt es keine Veränderungen */
export const grund = (id) => { const K = KARTEN[id]; return K?.ringe ? { e: [...K.ringe.e.inseln], h: [...K.ringe.h.inseln], d: [...K.ringe.d.inseln], zu: [], s: 0 } : null; };
/** Plätze, Wege und Sperren nach einem Zustand einrichten */
export function setzeWelt(w, stellen = true) {
  if (!PLAN || !w) return; WELT = JSON.parse(JSON.stringify(w)); if (stellen) for (const r of ['e', 'h', 'd']) w[r].forEach((k, i) => { const p = PLAN.ringe[r].platz[i]; stelle(k, p.x, p.y, p.z, p.a); });
  NODES.forEach((n) => (n.next.length = 0)); BRIDGES.length = 0;
  ISLES.forEach((I) => { for (let j = 0; j < I.n.length - 1; j++) link(I.n[j], I.n[j + 1]); if (I.kreis) link(I.n.at(-1), I.n[0]); });
  for (const W of WEGE) { W.a = feld(w, W.von); W.b = feld(w, W.nach); W.dicht = w.zu.includes(W.i) || (W.seil !== undefined && W.seil !== w.s); const l = [W.a, ...W.f, W.b], la = NODES[W.a].lv, lb = NODES[W.b].lv; W.f.forEach((i, j) => (NODES[i].lv = W.f.length > 1 && j >= W.f.length / 2 ? lb : W.f.length > 1 ? la : la || lb)); for (let j = W.dicht ? 1 : 0; j < l.length - 1; j++) link(l[j], l[j + 1]); BRIDGES.push({ n: l, kind: W.kind, zu: W.dicht, w: W.i, seil: W.seil }); }
  if (stellen) wege(); netz();
}
function netz() { DC.clear(); PREV.length = 0; NODES.forEach(() => PREV.push([])); NODES.forEach((n) => n.next.forEach((m) => PREV[m].push(n.i))); LANDING.length = CANNONS.length = 0; CANNONS.push(...NODES.filter((n) => n.type === 'cannon').map((n) => n.i)); /* wo man landet, wenn man durch eine Wolke bricht */ LANDING.push(...NODES.filter((n) => n.lv === 0 && !n.bridge && n.type === 'coin').map((n) => n.i)); }
/** Ist jedes offene Feld erreichbar und kommt man von überall zum Start zurück? */
export const ganz = () => NODES.every((n) => dist(n.i, START) < 99 && (dist(START, n.i) < 99 || (n.bridge && BRIDGES.some((b) => b.zu && b.n.slice(1, -1).includes(n.i)))));
/** Neuer Zustand: art «dreh» schiebt einen Ring um einen Platz weiter, «sturz» vertauscht zwei Inseln. Dazu neue Sperren */
export function wandeln(w, ring, art, rnd = Math.random) {
  const alt = WELT, n = JSON.parse(JSON.stringify(w)), L = n[ring]; if (art === 'dreh') L.unshift(L.pop()); else { const i = Math.floor(rnd() * L.length), j = (i + 1 + Math.floor(rnd() * (L.length - 1))) % L.length; [L[i], L[j]] = [L[j], L[i]]; }
  if (WEGE.some((x) => x.seil !== undefined)) n.s = (n.s + 1 + Math.floor(rnd() * 2)) % 3; const C = WEGE.filter((x) => x.zu).map((x) => x.i);
  for (let t = 0; t < 60; t++) { const z = [...C].sort(() => rnd() - 0.5).slice(0, t < 40 ? PLAN.sperren : 1); n.zu = z.sort((a, b) => a - b); setzeWelt(n, false); if (ganz()) { setzeWelt(alt, false); return n; } }
  n.zu = []; setzeWelt(alt, false); return n;
}
/** Lädt eine Karte und stellt den Zustand her. Gibt true zurück, wenn die Karte neu ist */
export function lade(id, w) {
  if (!KARTEN[id]) id = 'treppe'; const neu = id !== KARTE; if (neu) { for (const l of [ISLES, NODES, BRIDGES, STAR_SPOTS]) l.length = 0; PLAN = null; WELT = null; WEGE = []; KARTE = id; const K = KARTEN[id]; if (K.inseln) { plan(K); START = ISLES[0].n[0]; HEAVEN = ISLES[K.himmel[0]].n[K.himmel[1]]; HELL = ISLES[K.hoelle[0]].n[K.hoelle[1]]; ISLES.forEach((I) => (I.stern || []).forEach((j) => STAR_SPOTS.push(I.n[j]))); } else { treppe(); netz(); } }
  if (PLAN) { const z = w || grund(id); if (neu || JSON.stringify(z) !== JSON.stringify(WELT)) setzeWelt(z); } return neu;
}

/** Jede Insel hat ihre eigene Falle */
export const trapKind = (i) => (NODES[i].bridge ? 'stacheln' : ISLES[NODES[i].isle].trap || 'stacheln');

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

lade('treppe');
