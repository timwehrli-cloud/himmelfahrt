// Die siebte Ladung Minispiele: Heiligenscheine klauen, Seelen verwalten, Blitzen ausweichen, Wünsche fangen, Wolken stapeln, Hörner züchten. Reine Logik, läuft nur beim Host.
import { Sim, TAU, angd, ein, dez } from './sim.js'; import { Zettel } from './sim4.js'; import { hash } from './sim3.js'; import { rowPos } from './sim2.js'; import { PERSONEN, BERUFE, TODE, GUT, BOESE, WEISUNGEN } from './amt.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, { sin, cos, abs, hypot, atan2, min, max, floor, round, PI, sqrt } = Math, NIX = { x: 0, y: 0, a: 0, hit: 0 };
const input = (inp, p) => inp[p.id] || p.b, zahl = (v) => String(v).replace('-', '−');

// ---------- Heiligenschein-Diebstahl ----------
/** Jeder Schein auf dem Kopf bringt pro Sekunde einen Punkt. Der Knopf greift zu. Greifen beide gleichzeitig zu, ist der Griff abgewehrt */
class Heilig extends Sim {
  pts = true; spawnR() { return 6.2; } maxT() { return 48; } done() { return false; } init() { this.L = []; this.nl = 6; this.nr = 0; this.P.forEach((p) => Object.assign(p, { n: 1, q: 0, sch: 1.5, gr: 0 })); }
  update(dt, inp) {
    for (const p of this.P) {
      const i = input(inp, p); p.sch = max(0, p.sch - dt); this.move(p, { ...i, hit: 0 }, dt, { speed: 6.4 - min(6, p.n) * 0.2 });
      if (i.hit && p.cd <= 0 && p.stun <= 0) { p.cd = 0.8; p.act = 0.3; p.gr = 1; p.vx = sin(p.f) * 10.5; p.vz = cos(p.f) * 10.5; this.fx('griff', p.x, p.z, { p: p.i }); }
      this.round(p, 8.6); p.q += p.n * dt; p.score = floor(p.q);
    }
    this.collide(0.5);
    for (const p of this.P) { if (!p.gr || p.act <= 0) { p.gr = 0; continue; } for (const q of this.P) {
      if (q === p || q.tm === p.tm || q.sch > 0) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz); if (d > 1.5 || abs(angd(p.f, atan2(dx, dz))) > 1.15) continue; p.gr = 0;
      if (q.gr && abs(angd(q.f, atan2(-dx, -dz))) < 1.15) { q.gr = 0; for (const [a, s] of [[p, -1], [q, 1]]) { a.stun = 0.45; a.vx = dx / (d || 1) * 7 * s; a.vz = dz / (d || 1) * 7 * s; a.sch = 0.6; } this.fx('abwehr', (p.x + q.x) / 2, (p.z + q.z) / 2); }
      else if (q.n > 0) { q.n--; p.n++; q.sch = 1.6; q.stun = 0.3; q.vx = dx / (d || 1) * 6; q.vz = dz / (d || 1) * 6; this.fx('klau', q.x, q.z, { p: p.i, q: q.i }); } break; } }
    // Ab und zu schwebt ein herrenloser Schein vom Himmel
    this.nl -= dt; if (this.nl <= 0 && this.L.length < 2) { const a = this.rnd() * TAU, r = sqrt(this.rnd()) * 6.5; this.nl = 7 + this.rnd() * 3; this.L.push({ id: this.nr++, x: sin(a) * r, z: cos(a) * r, y: 6 }); this.fx('segen', sin(a) * r, cos(a) * r); }
    this.L = this.L.filter((l) => { l.y = max(0.9, l.y - 2.6 * dt); if (l.y > 1.6) return true; const g = this.P.find((p) => p.stun <= 0 && hypot(p.x - l.x, p.z - l.z) < 1); if (g) { g.n++; this.fx('fund', l.x, l.z, { p: g.i }); return false; } return true; });
  }
  ext() { return { n: this.P.map((p) => p.n), s: this.P.map((p) => (p.sch > 0 ? 1 : 0)), l: this.L.map((l) => [l.id, r2(l.x), r2(l.z), r2(l.y)]) }; }
  think(p, b) {
    const [e, d] = this.near(p), l = this.L.find((q) => q.y < 3 && hypot(q.x - p.x, q.z - p.z) < 5), mich = e && d < 2.1 && p.n > 0 && this.rnd() < 0.16; if (l) return { x: l.x, z: l.z, hit: mich };
    let z = null, m = -1e9; for (const q of this.P) if (q.tm !== p.tm && q.sch <= 0.3 && q.n > 0) { const w = q.n * 1.1 - hypot(q.x - p.x, q.z - p.z) * 0.6 + (p.i * 7 + q.i * 13 + floor(this.t / 6) * 5) % 7 * 0.8; /* nicht alle auf dieselbe Person */ if (w > m) { m = w; z = q; } }
    // Ein Drittel der Zeit in Sicherheit bringen, was man hat. So verteilen sich alle, statt einen Klumpen zu bilden
    const u = floor(this.t / 2.8 + p.i * 0.37), weg = (u + p.i) % 3 === 0; if (weg && (!e || d > 1.8)) { const g = hash(p.i * 31 + u) * TAU, r = 3 + hash(p.i * 17 + u) * 4; return { x: sin(g) * r, z: cos(g) * r, hit: mich }; }
    if (z && (p.n < 3 || this.rnd() < 0.5)) { const f = hypot(z.x - p.x, z.z - p.z); let ax = 0, az = 0; for (const q of this.P) if (q !== p && q !== z) { const g = hypot(p.x - q.x, p.z - q.z) || 0.1; if (g < 2.2) { ax += (p.x - q.x) / g; az += (p.z - q.z) / g; } } return { x: z.x + z.vx * 0.2 + ax * min(1, f * 0.4), z: z.z + z.vz * 0.2 + az * min(1, f * 0.4), hit: (f < 2.1 && abs(angd(p.f, atan2(z.x - p.x, z.z - p.z))) < 0.8 && this.rnd() < 0.4) || mich }; }
    // Fliehen im Bogen quer übers Feld, statt sich am Rand in die Enge treiben zu lassen
    if (e) { const a = atan2(p.x, p.z), k = a - atan2(e.x, e.z), g = a + (sin(k) >= 0 ? 1.15 : -1.15); return { x: sin(g) * 4.4, z: cos(g) * 4.4, hit: mich }; } return {};
  }
}

// ---------- Bürokratie der Unterwelt ----------
/** Akte Nummer n: Person, Beruf, Alter, Todesursache, Tat, Weisung und das richtige Urteil (0 Himmel, 1 Hölle). Alle bekommen denselben Stapel */
export const BLOCK = 5;
export function akte(seed, n) {
  const h = (k) => hash(seed + n * 53 + k * 19), z = (L, k) => L[floor(h(k) * L.length)], b = floor(n / BLOCK), w = b ? (floor(hash(seed + 7) * WEISUNGEN.length) + b - 1) % WEISUNGEN.length : -1, W = w < 0 ? null : WEISUNGEN[w], [name, m] = z(PERSONEN, 1);
  const a = { n, name, m, alter: 19 + floor(h(2) * 68), beruf: floor(h(3) * BERUFE.length), tod: floor(h(4) * TODE.length), gut: h(5) < 0.5, w }; let trifft = false;
  // Etwa die Hälfte der Akten fällt unter die Weisung, und meistens widerspricht die Tat dann dem Urteil
  if (W) { if (W.alles) trifft = true; else { trifft = h(6) < 0.55; if (W.beruf !== undefined) { if (trifft) a.beruf = W.beruf; else if (a.beruf === W.beruf) a.beruf = (a.beruf + 1) % BERUFE.length; } if (W.tod !== undefined) { if (trifft) a.tod = W.tod; else if (a.tod === W.tod) a.tod = (a.tod + 1) % TODE.length; } if (W.alt !== undefined) a.alter = trifft ? W.alt + 1 + floor(h(7) * 14) : min(a.alter, W.alt - 1); if (W.jung !== undefined) a.alter = trifft ? 18 + floor(h(7) * (W.jung - 18)) : max(a.alter, W.jung + 1); if (trifft && h(8) < 0.75) a.gut = W.ziel === 1; } }
  a.tat = (a.gut ? GUT : BOESE)[floor(h(9) * (a.gut ? GUT : BOESE).length)]; a.r = trifft ? (W.alles ? (a.gut ? 1 : 0) : W.ziel) : a.gut ? 0 : 1; a.trifft = trifft; return a;
}
class Amt extends Zettel {
  maxT() { return 48; } get tempo() { return [1.7, 3.4]; } get fehl() { return 0.15; } wort(v) { return `${zahl(v)} ${abs(v) === 1 ? 'Punkt' : 'Punkte'}`; }
  update(dt, inp) { super.update(dt, inp); for (const p of this.P) p.score = p.ok * 2 - p.bad * 2; }
}

// ---------- Göttlicher Zorn ----------
/** Jeder Einschlag wird am Boden angekündigt. Der erste Treffer versengt, der zweite ist der letzte */
class Zorn extends Sim {
  spawnR() { return 5.2; } maxT() { return 80; } init() { this.S = []; this.nx = 1.2; this.nr = 0; this.wt = 0; this.P.forEach((p) => Object.assign(p, { lp: 2, sch: 0 })); }
  neu(x, z, r, w, o = {}) { const d = hypot(x, z); if (d > 8.6) { x *= 8.6 / d; z *= 8.6 / d; } this.S.push({ id: this.nr++, x, z, r, t: w, w, ...o }); }
  /** Der Gott denkt sich etwas aus. Je länger es dauert, desto mehr fällt ihm ein */
  angriff() {
    const t = this.t, w = max(0.62, 1.4 - t * 0.014), L = this.live, R = this.rnd, arten = ['ziel', 'streu']; if (t > 8) arten.push('linie', 'ziel'); if (t > 16) arten.push('ring', 'streu'); if (t > 24) arten.push('jagd', 'jagd'); if (t > 32) arten.push('gross', 'kreuz'); const a = arten[floor(R() * arten.length)]; this.fx('zorn', 0, 0, { a });
    if (a === 'ziel') for (const p of L) this.neu(p.x + p.vx * R() * 0.7, p.z + p.vz * R() * 0.7, 1.45, w + R() * 0.25);
    if (a === 'streu') { const n = 5 + floor(t / 7) + floor(L.length / 2); for (let i = 0; i < n; i++) { const g = R() * TAU, r = sqrt(R()) * 8.2; this.neu(sin(g) * r, cos(g) * r, 1.35, w + i * 0.05); } }
    if (a === 'linie' || a === 'kreuz') for (let k = 0; k < (a === 'kreuz' ? 2 : 1); k++) { const g = (this.lw = k ? this.lw + PI / 2 : R() * PI), o = (R() - 0.5) * 7; for (let i = -3; i <= 3; i++) this.neu(sin(g) * i * 2.5 + cos(g) * o, cos(g) * i * 2.5 - sin(g) * o, 1.35, w + (i + 3) * 0.09); }
    if (a === 'ring') { const aussen = R() < 0.5; for (const [r, v] of aussen ? [[7, 0], [3.6, 0.75]] : [[3.6, 0], [7, 0.75]]) { const n = round(r * 2.1); for (let i = 0; i < n; i++) this.neu(sin(i / n * TAU) * r, cos(i / n * TAU) * r, 1.35, w + 0.1 + v); } }
    if (a === 'jagd') for (let i = 0; i < min(3, 1 + floor(t / 30)); i++) { const p = L[floor(R() * L.length)]; if (p) this.neu(p.x, p.z, 1.5, w + 0.75, { j: p.i }); }
    if (a === 'gross') { const p = L[floor(R() * L.length)]; if (p) this.neu(p.x * 0.7, p.z * 0.7, 3.5, w + 0.6); }
  }
  update(dt, inp) {
    for (const p of this.live) { p.sch = max(0, p.sch - dt); this.move(p, input(inp, p), dt, { speed: 6.4, dash: 13 }); this.round(p, 8.5); } this.collide(0.5);
    this.nx -= dt; if (this.nx <= 0) { this.angriff(); this.nx = max(0.6, 2.2 - this.t * 0.026) * (0.75 + this.rnd() * 0.5); }
    this.S = this.S.filter((s) => {
      // Manche Blitze verfolgen jemanden, bis kurz vor dem Einschlag
      if (s.j !== undefined && s.t > 0.45) { const p = this.P[s.j], dx = p.x - s.x, dz = p.z - s.z, d = hypot(dx, dz), v = min(d, 5.6 * dt); if (p.alive && d > 0.01) { s.x += dx / d * v; s.z += dz / d * v; } }
      s.t -= dt; if (s.t > 0) return true; this.fx('blitz', s.x, s.z, { r: s.r }); for (const p of this.live) if (p.sch <= 0 && hypot(p.x - s.x, p.z - s.z) < s.r) { if (--p.lp <= 0) this.kill(p, 'burn'); else { p.stun = 0.5; p.sch = 1.7; const d = hypot(p.x - s.x, p.z - s.z) || 1; p.vx = (p.x - s.x) / d * 6; p.vz = (p.z - s.z) / d * 6; this.fx('seng', p.x, p.z, { p: p.i }); } } return false;
    });
  }
  ext() { return { s: this.S.map((s) => [s.id, r2(s.x), r2(s.z), s.r, r2(s.t), r2(s.w)]), l: this.P.map((p) => p.lp), g: this.P.map((p) => (p.sch > 0 ? 1 : 0)) }; }
  think(p, b) {
    b.mut ??= 0.45 + this.rnd() * 0.45; let x = -p.x * 0.12, z = -p.z * 0.12, not = 0; for (const s of this.S) { if (s.t > 0.2 + b.mut) continue; const dx = p.x - s.x, dz = p.z - s.z, d = hypot(dx, dz) || 0.1; if (d < s.r + 0.9) { const k = (s.r + 1.1 - d) * 2.5; x += dx / d * k; z += dz / d * k; if (d < s.r && s.t < 0.35) not = 1; } }
    if (abs(x) + abs(z) < 0.5) { b.wx = (b.wx || 0) + this.rnd() - 0.5; x += sin(b.wx) * 0.8; z += cos(b.wx) * 0.8; } return { x: p.x + x, z: p.z + z, hit: not && this.rnd() < 0.55 };
  }
}

// ---------- Der letzte Wunsch ----------
/** Was vom Himmel fällt. Art: 0 Wunsch, 1 schöner Wunsch, 2 Herzenswunsch, 3 Fluch */
export const WUNSCHWERT = [1, 2, 5, -3];
class Wunsch extends Sim {
  pts = true; spawnR() { return 5; } maxT() { return 48; } done() { return false; } init() { this.W = []; this.nx = 0.3; this.nr = 0; }
  update(dt, inp) {
    for (const p of this.P) { this.move(p, input(inp, p), dt, { speed: 6.5, dash: 12.5 }); this.round(p, 8.4); } this.collide(0.5); const t = this.t, n = this.P.length;
    this.nx -= dt; if (this.nx <= 0) { this.nx = max(0.16, 0.85 - t * 0.008) * 3.2 / (2 + n * 0.8) * (0.6 + this.rnd() * 0.8); const g = this.rnd() * TAU, r = sqrt(this.rnd()) * 7.9, q = this.rnd(), fl = min(0.42, 0.22 + t * 0.005), a = q < fl ? 3 : q < fl + 0.05 ? 2 : q < fl + 0.27 ? 1 : 0, w = max(1.05, 2 - t * 0.016) * (a === 2 ? 0.75 : 1); this.W.push({ id: this.nr++, x: sin(g) * r, z: cos(g) * r, a, t: w, w, i: floor(this.rnd() * 997) }); }
    this.W = this.W.filter((o) => { o.t -= dt; if (o.t > 0) return true; let m = 1.15, g = null; for (const p of this.P) if (p.stun <= 0) { const d = hypot(p.x - o.x, p.z - o.z); if (d < m) { m = d; g = p; } } if (!g) { this.fx('leer', o.x, o.z, { a: o.a }); return false; } const v = WUNSCHWERT[o.a], s = max(-g.score, v); g.score += s; if (o.a === 3) g.stun = 0.8; this.fx(o.a === 3 ? 'fluch' : 'wunsch', o.x, o.z, { p: g.i, v: s, a: o.a, i: o.i }); return false; });
  }
  ext() { return this.W.map((o) => [o.id, r2(o.x), r2(o.z), o.a, r2(o.t), r2(o.w)]); }
  think(p, b) {
    let z = null, m = -1e9, fx = 0, fz = 0; for (const o of this.W) { const d = hypot(o.x - p.x, o.z - p.z); if (o.a === 3) { if (d < 1.9 && o.t < 0.8) { fx += (p.x - o.x) / (d || 0.1) * 3; fz += (p.z - o.z) / (d || 0.1) * 3; } continue; } if (d / 6.3 > o.t + 0.25) continue; const w = WUNSCHWERT[o.a] * 2 - d * 0.6 - o.t * 0.8 + hash(o.id * 7 + p.i) * 2 - min(4, this.P.filter((q) => q !== p && hypot(o.x - q.x, o.z - q.z) < d).length) * 1.1; /* wo schon andere stehen, lohnt es sich nicht */ if (w > m) { m = w; z = o; } }
    b.schl ??= 0.55 + this.rnd() * 0.35; if (this.rnd() > b.schl) { fx = fz = 0; } return z ? { x: z.x + fx, z: z.z + fz, hit: hypot(z.x - p.x, z.z - p.z) > 3 && z.t < 0.6 && this.rnd() < 0.3 } : { x: p.x * 0.8 + fx, z: p.z * 0.8 + fz };
  }
}

// ---------- Himmlische Baustelle ----------
/** Wolkensorten: Breite, Höhe im Bild, Gewicht, Meter */
export const WOLKEN = [{ w: 1.15, h: 0.62, m: 1, v: 3 }, { w: 1.6, h: 0.62, m: 1.6, v: 3 }, { w: 2.1, h: 0.5, m: 2.2, v: 2 }, { w: 1.4, h: 0.92, m: 2.8, v: 5 }], SOCKEL = 1.9, KRAN = 2.3;
export const wolke = (seed, n) => (n < 1 ? 1 : floor(hash(seed + n * 31) * 4));
/** Wie schief steht der Turm? Liefert den tiefsten Bruch (−1: hält) und die Neigung. T: Wolken als [x, Sorte] */
export function statik(T) {
  let sm = 0, sx = 0, bruch = -1, n = 0; for (let j = T.length - 1; j >= 0; j--) { sm += WOLKEN[T[j][1]].m; sx += WOLKEN[T[j][1]].m * T[j][0]; const [ux, uw] = j ? [T[j - 1][0], WOLKEN[T[j - 1][1]].w] : [0, SOCKEL], k = (sx / sm - ux) / (uw / 2); if (abs(k) > 1) bruch = j; if (abs(k) > abs(n)) n = k; } return { bruch, n };
}
class Bau extends Sim {
  pts = true; maxT() { return 58; } done() { return false; } wort(v) { return `${v} m`; } init() { this.seed = floor(this.rnd() * 1e6); this.wi = 0; this.nw = 12; this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, T: [], c: (this.rnd() - 0.5) * 2, k: 0, fa: null, ne: 0 }); }); }
  /** Der Haken pendelt, je höher der Turm, desto stärker */
  haken(p) { return clamp(p.c + sin(this.t * 2.1 + p.i * 1.7) * min(0.75, 0.12 + p.T.length * 0.026), -KRAN, KRAN); }
  update(dt, inp) {
    this.nw -= dt; if (this.nw <= 0) { this.wi = this.wi ? 0 : (this.rnd() < 0.5 ? -1 : 1); this.nw = this.wi ? 2.6 : 8 + this.rnd() * 5; if (this.wi) this.fx('wind', 0, 0, { d: this.wi }); }
    for (const p of this.P) {
      const i = input(inp, p); p.c = clamp(p.c + (p.stun > 0 ? 0 : i.x * 3.4) * dt + this.wi * 1.25 * dt, -KRAN, KRAN);
      if (p.fa) { p.fa.t -= dt; if (p.fa.t <= 0) this.lande(p); } else if (i.hit && p.cd <= 0 && p.stun <= 0) { p.fa = { x: this.haken(p), k: wolke(this.seed, p.k), t: 0.34 }; p.k++; this.fx('los', p.x, p.z, { p: p.i }); }
    }
  }
  lande(p) {
    const { x, k } = p.fa, o = p.T.at(-1), ux = o ? o[0] : 0, uw = o ? WOLKEN[o[1]].w : SOCKEL, d = x - ux; p.fa = null; p.cd = 0.3; if (abs(d) > uw / 2 + WOLKEN[k].w * 0.3) { p.stun = 0.6; this.fx('daneben', p.x, p.z, { p: p.i, dx: r2(x), so: k }); return; }
    p.T.push([r2(x), k]); const s = statik(p.T); p.ne = s.n; if (s.bruch >= 0) { const w = p.T.splice(s.bruch); p.ne = statik(p.T).n; p.stun = 1.2; this.fx('kippt', p.x, p.z, { p: p.i, n: w.length, b: s.bruch, d: s.n > 0 ? 1 : -1 }); } else this.fx('sitzt', p.x, p.z, { p: p.i, g: abs(d) < 0.12 ? 1 : 0, v: WOLKEN[k].v }); p.score = p.T.reduce((a, q) => a + WOLKEN[q[1]].v, 0);
  }
  /** Von jedem Turm reisen nur die obersten Wolken mit, das reicht fürs Bild */
  ext() { return { w: this.wi, p: this.P.map((p) => [r2(this.haken(p)), wolke(this.seed, p.k), p.fa ? [r2(p.fa.x), p.fa.k, r2(p.fa.t)] : 0, p.T.length, r2(p.ne), p.T.slice(-7).flat()]) }; }
  botInput(id) {
    const p = this.by(id), b = p.b; if (this.t < 0 || p.fa || p.stun > 0) return NIX; if (b.k !== p.k) { b.k = p.k; const o = p.T.at(-1), n = p.T.length ? statik(p.T).n : 0; b.g ??= 0.3 + this.rnd() * 0.45; b.x = (o ? o[0] : 0) - n * 0.28 + (this.rnd() + this.rnd() - 1) * b.g; b.w = this.t + 0.35 + this.rnd() * 0.7; }
    const d = b.x - this.haken(p); return { x: clamp(d * 2.2, -1, 1), y: 0, a: 0, hit: this.t > b.w && abs(d) < 0.09 ? 1 : 0 };
  }
}

// ---------- Hörner wachsen ----------
/** Halbe Spannweite der Hörner bei h Zentimetern. Genau so breit ist man auch zu treffen */
export const spann = (h) => 0.5 + min(2.3, h * 0.0135);
export const FUTTER = [3, 7, 20];
class Horn extends Sim {
  pts = true; spawnR() { return 5.5; } maxT() { return 50; } done() { return false; } wort(v) { return `${v} cm`; } init() { this.E = []; this.B = []; this.nr = 0; this.ne = 0; this.nb = 3; this.P.forEach((p) => Object.assign(p, { score: 10, sch: 1 })); for (let i = 0; i < 10 + this.P.length * 2; i++) this.futter(); }
  futter(x, z, a) { if (x === undefined) { const g = this.rnd() * TAU, r = sqrt(this.rnd()) * 7.9; x = sin(g) * r; z = cos(g) * r; } const q = this.rnd(); this.E.push({ id: this.nr++, x, z, a: a ?? (q < 0.04 ? 2 : q < 0.24 ? 1 : 0), t: 0.35 }); }
  /** Getroffen: Ein Drittel bricht ab und liegt als Futter herum */
  bruch(p, vx, vz, wie) { const w = max(3, round(p.score * 0.34)), v = min(p.score, w); p.score -= v; p.stun = 0.65; p.sch = 1.5; p.vx = vx; p.vz = vz; this.fx('bruch', p.x, p.z, { p: p.i, v, w: wie }); for (let i = 0; i < min(5, floor(v / 6)); i++) { const g = this.rnd() * TAU, r = 1.3 + this.rnd() * 1.4, x = p.x + sin(g) * r, z = p.z + cos(g) * r; if (hypot(x, z) < 8.2) this.futter(x, z, 0); } }
  update(dt, inp) {
    const t = this.t; for (const p of this.P) { p.sch = max(0, p.sch - dt); this.move(p, input(inp, p), dt, { speed: 6.6 - min(2.2, p.score * 0.012), dash: 12 }); this.round(p, 8.4); } this.collide(0.5);
    this.ne -= dt; if (this.ne <= 0 && this.E.length < 14 + this.P.length * 2) { this.ne = 0.4 * 4 / (3 + this.P.length); this.futter(); }
    this.E = this.E.filter((e) => { e.t -= dt; if (e.t > 0) return true; const g = this.P.find((p) => p.stun <= 0 && hypot(p.x - e.x, p.z - e.z) < 0.95); if (!g) return true; g.score += FUTTER[e.a]; this.fx('mampf', e.x, e.z, { p: g.i, a: e.a }); return false; });
    // Feuerkugeln rollen quer über die Insel
    this.nb -= dt; if (this.nb <= 0) { this.nb = max(0.5, 1.9 - t * 0.026) * (0.7 + this.rnd() * 0.6); const g = this.rnd() * TAU, q = this.P[floor(this.rnd() * this.P.length)], zx = this.rnd() < 0.55 ? q.x : (this.rnd() - 0.5) * 9, zz = this.rnd() < 0.55 ? q.z : (this.rnd() - 0.5) * 9, x = sin(g) * 10.6, z = cos(g) * 10.6, d = hypot(zx - x, zz - z) || 1, v = 4.6 + min(4, t * 0.07) + this.rnd() * 1.4; this.B.push({ id: this.nr++, x, z, vx: (zx - x) / d * v, vz: (zz - z) / d * v, w: 0.9, r: this.rnd() < 0.2 ? 0.95 : 0.6 }); }
    this.B = this.B.filter((b) => { if (b.w > 0) { b.w -= dt; return true; } b.x += b.vx * dt; b.z += b.vz * dt; for (const p of this.P) if (p.sch <= 0) { const s = spann(p.score), rx = cos(p.f), rz = -sin(p.f), dx = b.x - p.x, dz = b.z - p.z, u = clamp(dx * rx + dz * rz, -s, s), d = hypot(dx - rx * u, dz - rz * u); if (d < b.r + 0.32) this.bruch(p, b.vx * 0.8, b.vz * 0.8, 0); } return hypot(b.x, b.z) < 12; });
  }
  /** Mit Schwung in andere hinein: Die Hörner der anderen splittern */
  touch(p, q) { for (const [a, b] of [[p, q], [q, p]]) if (a.act > 0 && b.sch <= 0 && a.tm !== b.tm && b.score > 0 && abs(angd(a.f, atan2(b.x - a.x, b.z - a.z))) < 1) { a.act = 0; this.bruch(b, sin(a.f) * 8, cos(a.f) * 8, 1); return; } }
  ext() { return { e: this.E.map((e) => [e.id, r2(e.x), r2(e.z), e.a]), b: this.B.map((b) => [b.id, r2(b.x), r2(b.z), b.r, r2(max(0, b.w)), r2(atan2(b.vx, b.vz))]), g: this.P.map((p) => (p.sch > 0 ? 1 : 0)) }; }
  think(p, b) {
    let x = 0, z = 0, not = 0; const s = spann(p.score); for (const q of this.B) { const v = hypot(q.vx, q.vz), nx = q.vx / v, nz = q.vz / v, dx = p.x - q.x, dz = p.z - q.z, l = dx * nx + dz * nz; if (l < -0.5 || l > v * 0.9 + 1) continue; const e = dx * nz - dz * nx, r = q.r + s * 0.75 + 0.7; if (abs(e) < r) { const k = (r - abs(e)) * 3 * (e < 0 ? -1 : 1); x += nz * k; z -= nx * k; if (l < 2) not = 1; } }
    b.schl ??= 0.6 + this.rnd() * 0.35; if (this.rnd() < b.schl && (x || z)) return { x: p.x + x - p.x * 0.15, z: p.z + z - p.z * 0.15, hit: not && this.rnd() < 0.3 };
    let f = null, m = 1e9; for (const e of this.E) { const d = hypot(e.x - p.x, e.z - p.z) / (1 + e.a * 0.5); if (d < m) { m = d; f = e; } } const [q, d] = this.near(p), a = q && d < 2.4 && q.sch <= 0 && q.score > 25 && this.rnd() < 0.12; return a ? { x: q.x, z: q.z, hit: 1 } : f ? { x: f.x, z: f.z } : {};
  }
}
export default { heilig: Heilig, amt: Amt, zorn: Zorn, wunsch: Wunsch, bau: Bau, hoerner: Horn };
