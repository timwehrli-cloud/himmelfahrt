// Die neueren Minispiele. Wie in sim.js: reine Logik, läuft nur beim Host.
import { Sim, TAU, angd, ein, sek } from './sim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, { sin, cos, abs, hypot, atan2, PI, min, max, floor, round } = Math;
const input = (inp, p) => inp[p.id] || p.b;

// ---------- Alle gegen alle, manche auch in Teams ----------
/** Kugelhagel: Feuerbälle fliegen in Mustern aus der Mitte. In Zweierteams hängen beide an einer Kette */
class Feuer extends Sim {
  spawnR() { return 6.5; } maxT() { return 65; }
  init() { this.B = []; this.nt = 0.6; this.a = 0; this.w = 0; if (this.mode !== 'ffa') { const T = [...new Set(this.P.map((p) => p.tm))]; this.P.forEach((p) => { const k = T.indexOf(p.tm), m = this.P.filter((q) => q.tm === p.tm).indexOf(p), a = k / T.length * TAU + (m - 0.5) * 0.28; p.x = sin(a) * 6.5; p.z = cos(a) * 6.5; }); } }
  burst(A, v) { this.fx('fb', 0, 0, { a: A.map(r2), v: r2(v), t: r2(this.t) }); for (const a of A) this.B.push({ x: sin(a) * 1.5, z: cos(a) * 1.5, vx: sin(a) * v, vz: cos(a) * v }); }
  update(dt, inp) {
    this.nt -= dt; const h = min(1, this.t / 45);
    if (this.nt <= 0) {
      const k = this.w++ % 14, v = 3.7 + h * 2.4;
      if (k < 3) { const n = floor(9 + h * 7), o = this.rnd() * TAU; this.burst([...Array(n)].map((_, i) => o + i / n * TAU), v); this.nt = 1.5 - h * 0.6; }
      else if (k < 11) { this.a += 0.42; this.burst([0, 1, 2].map((i) => this.a + i / 3 * TAU), v + 0.4); this.nt = 0.3 - h * 0.08; }
      else { const L = this.live, q = L[floor(this.rnd() * L.length)] || this.P[0], a = atan2(q.x, q.z); this.burst([-0.22, 0, 0.22].map((d) => a + d), v + 1.6); this.nt = 0.75 - h * 0.25; }
    }
    this.B = this.B.filter((b) => { b.x += b.vx * dt; b.z += b.vz * dt; return hypot(b.x, b.z) < 9.6; });
    for (const p of this.live) { this.move(p, input(inp, p), dt, { speed: 5.8, dash: 13 }); this.round(p, 8.5); const r = hypot(p.x, p.z); if (r < 2) { p.x *= 2 / (r || 1); p.z *= 2 / (r || 1); } }
    this.collide(0.5);
    if (this.mode !== 'ffa') { const L = this.live; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (L[i].tm === L[j].tm) { const p = L[i], q = L[j], dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz), m = 3.1; if (d > m) { const o = (d - m) / 2 / d; p.x += dx * o; p.z += dz * o; q.x -= dx * o; q.z -= dz * o; } } }
    for (const p of this.live) if (this.B.some((b) => hypot(b.x - p.x, b.z - p.z) < 0.72)) { this.kill(p, 'burn'); if (this.mode !== 'ffa') this.P.filter((q) => q.tm === p.tm && q.alive).forEach((q) => this.kill(q, 'burn')); }
  }
  think(p, b) { let fx = 0, fz = 0, m = 9; for (const s of this.B) for (const k of [0.1, 0.35, 0.6]) { const dx = p.x - s.x - s.vx * k, dz = p.z - s.z - s.vz * k, d = hypot(dx, dz) + 0.01; if (d < 2.3) { const l = (2.3 - d) * 1.5; fx += dx / d * l; fz += dz / d * l; } if (k < 0.3) m = min(m, d); } const r = hypot(p.x, p.z); fx += p.x / (r || 1) * (6.6 - r) * 0.35; fz += p.z / (r || 1) * (6.6 - r) * 0.35; b.t = 0.07; if (this.rnd() < 0.05 + this.t * 0.002) return { x: p.x - fx, z: p.z - fz }; return { x: p.x + fx * 3, z: p.z + fz * 3, hit: m < 0.9 && this.rnd() < 0.3 }; }
}
/** Farbenlehre: Nur eine Farbe trägt, der Rest fällt weg */
export const FN = 6, FS = 2.55;
class Farben extends Sim {
  maxT() { return 80; }
  init() { this.r = 0; this.next(); }
  next() { this.r++; this.ph = 0; this.tm = 0; this.c = floor(this.rnd() * 4); this.T = max(1.35, 4.2 - this.r * 0.3); const n = FN * FN, k = max(3, 9 - floor(this.r * 0.7)), l = [...Array(n).keys()].sort(() => this.rnd() - 0.5); this.G = Array(n).fill(0); l.forEach((i, j) => { this.G[i] = j < k ? this.c : (this.c + 1 + floor(this.rnd() * 3)) % 4; }); }
  tile(x, z) { const a = floor(x / FS + FN / 2), b = floor(z / FS + FN / 2); return a < 0 || b < 0 || a >= FN || b >= FN ? -1 : b * FN + a; }
  ground(x, z) { const i = this.tile(x, z); return i < 0 || (this.ph === 1 && this.G[i] !== this.c) ? -50 : 0; }
  update(dt, inp) {
    this.tm += dt;
    if (this.ph === 0 && this.tm > this.T + 0.7) { this.ph = 1; this.tm = 0; this.fx('drop', 0, 0); }
    else if (this.ph === 1 && this.tm > 1.7) { this.next(); this.fx('neu', 0, 0); }
    for (const p of this.live) { this.move(p, input(inp, p), dt, { speed: 6.3, acc: 34, push: 11 }); if (p.y > -0.5) { const m = FN * FS / 2 + (this.ph === 1 ? 9 : 0.5); this.box(p, m, m); } if (p.y < -7) this.kill(p, 'fall'); }
    this.collide(0.52);
  }
  ext() { return [this.ph, r2(this.tm), this.c, this.G.join(''), r2(this.T), this.r]; }
  think(p, b) { if (this.ph === 0 && this.tm < 0.7 + (b.sk ??= 0.1 + this.rnd() * 0.5)) return { x: p.x * 0.8, z: p.z * 0.8 }; let q = null, m = 99; this.G.forEach((c, i) => { if (c !== this.c) return; const x = (i % FN + 0.5 - FN / 2) * FS, z = (floor(i / FN) + 0.5 - FN / 2) * FS, d = hypot(x - p.x, z - p.z) + this.live.filter((o) => o !== p && hypot(o.x - x, o.z - z) < 1.5).length * 0.8; if (d < m) { m = d; q = { x, z }; } }); const e = this.near(p); return { ...(q || {}), hit: m < 1.2 && e[1] < 1.5 && this.rnd() < 0.25 }; }
}
/** Reise nach Jerusalem: Stoppt die Musik, braucht jeder einen Thron */
class Stuehle extends Sim {
  spawnR() { return 6.6; } maxT() { return 120; }
  init() { this.r = 0; this.next(); }
  next() { this.r++; const n = this.live.length, c = max(1, n - max(1, floor(n / 4))); this.ph = 0; this.tm = 0; this.T = 3 + this.rnd() * 5; this.C = [...Array(c)].map((_, i) => { const a = i / c * TAU + this.r, q = c === 1 ? 0 : c > 7 ? (i % 2 ? 3.6 : 2.2) : 2.4; return { x: sin(a) * q, z: cos(a) * q, a, by: -1 }; }); this.P.forEach((p) => { p.hold = 0; p.b.w = null; }); }
  update(dt, inp) {
    this.tm += dt;
    if (this.ph === 0 && this.tm > this.T) { this.ph = 1; this.tm = 0; this.fx('stopp', 0, 0); }
    if (this.ph === 1 && (this.C.every((c) => c.by >= 0) || this.tm > 7)) { this.ph = 2; this.tm = 0; this.live.filter((p) => !p.hold).forEach((p) => { this.fx('blitz', p.x, p.z, { p: p.i }); this.kill(p, 'burn'); }); }
    if (this.ph === 2 && this.tm > 1.7 && this.live.length > 1) { this.next(); this.fx('musik', 0, 0); }
    for (const p of this.live) {
      if (p.hold) { const c = this.C.find((c) => c.by === p.i); p.x = c.x; p.z = c.z; p.y = 0.62; p.f = c.a; p.vx = p.vz = 0; continue; }
      p.y = 0; this.move(p, input(inp, p), dt, { speed: 6, acc: 30, push: 11 }); this.round(p, 8.4); const r = hypot(p.x, p.z);
      if (this.ph === 0 && r < 5.4) { p.x *= 5.4 / (r || 1); p.z *= 5.4 / (r || 1); }
      if (this.ph === 1 && p.stun <= 0) { const c = this.C.find((c) => c.by < 0 && hypot(c.x - p.x, c.z - p.z) < 0.95); if (c) { c.by = p.i; p.hold = 1; this.fx('sitz', c.x, c.z, { p: p.i }); } }
    }
    const L = this.live.filter((p) => !p.hold); for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const p = L[a], q = L[b], dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz); if (d < 1.05 && d > 0.001) { const o = (1.05 - d) / 2; p.x -= dx / d * o; p.z -= dz / d * o; q.x += dx / d * o; q.z += dz / d * o; } }
  }
  shove(p, pow) { const h = this.P.filter((q) => q.hold); h.forEach((q) => (q.hx = q.x, q.x = 99)); super.shove(p, pow); h.forEach((q) => (q.x = q.hx)); }
  ext() { return [this.ph, r2(this.tm), this.C.map((c) => [r2(c.x), r2(c.z), r2(c.a % TAU), c.by])]; }
  think(p, b) { const a = atan2(p.x, p.z); if (this.ph === 0) { b.rt = 0.12 + this.rnd() * 0.4; return { x: sin(a + 0.35) * 5.9, z: cos(a + 0.35) * 5.9 }; } if (this.ph === 2 || this.tm < b.rt) return {}; let q = null, m = 99; for (const c of this.C) if (c.by < 0) { const d = hypot(c.x - p.x, c.z - p.z) * (0.85 + this.rnd() * 0.3); if (d < m) { m = d; q = c; } } return q ? { x: q.x, z: q.z, hit: this.near(p, (o) => !o.hold)[1] < 1.4 && this.rnd() < 0.2 } : {}; }
}
/** Plätze für Spiele, bei denen alle nebeneinander stehen: ab 9 Personen zwei Reihen */
export const rowPos = (i, n, w = 2.4, dz = 3.4, two = n > 8) => { const c = two ? Math.ceil(n / 2) : n, r = floor(i / c); return [((i % c) - ((r ? n - c : c) - 1) / 2) * w, r * -dz]; };
/** Turmbau zu Babel: Blöcke genau aufeinander setzen */
class Turm extends Sim {
  pts = true; maxT() { return 45; } done() { return false; }
  init() { const n = this.P.length; this.P.forEach((p, i) => { const [x, z] = rowPos(i, n); Object.assign(p, { x, z, f: 0, ox: x, top: 0, w: 1, s: this.rnd() * TAU, sp: 2.1 }); }); }
  sx(p) { return p.top + sin(p.s) * 1.35; }
  update(dt, inp) {
    for (const p of this.P) {
      if (p.stun > 0) continue; p.s += dt * p.sp; const i = input(inp, p); if (!i.hit || p.cd > 0) continue; p.cd = 0.22;
      const x = this.sx(p), d = x - p.top, a = abs(d);
      if (a > p.w * 0.94) { this.fx('fehl', p.x, p.z, { p: p.i, d: r2(d), w: r2(p.w), n: p.score }); p.stun = 1.1; p.w = max(0.4, p.w - 0.05); }
      else { const perf = a < 0.1; if (perf) p.w = min(1, p.w + 0.07); else { p.w -= a; p.top += d / 2; } p.score++; p.act = 0.2; this.fx('block', p.x, p.z, { p: p.i, d: r2(perf ? 0 : d), w: r2(p.w), n: p.score, perf: perf ? 1 : 0 }); if (p.w < 0.16) { this.fx('sturz', p.x, p.z, { p: p.i }); p.score = max(0, p.score - 3); p.w = 0.8; p.stun = 1.5; } p.top *= 0.6; p.s = (this.rnd() < 0.5 ? 1 : -1) * PI / 2 + PI * 2; p.sp = min(4.6, 2.1 + p.score * 0.1); }
    }
  }
  ext() { return this.P.map((p) => [r2(p.top), r2(p.w), r2(p.s % TAU), r2(p.sp)]); }
  wort(v) { return ein(v, 'Stockwerk', 'Stockwerke'); }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || p.stun > 0) return { x: 0, y: 0, a: 0, hit: 0 }; if (b.n !== p.score) { b.n = p.score; b.e = (this.rnd() + this.rnd() - 1) * 0.42; b.w = this.t + 0.5 + this.rnd() * 1.1; } const d = this.sx(p) - p.top; return { x: 0, y: 0, a: 0, hit: this.t > b.w && abs(d - b.e) < 0.08 ? 1 : 0 }; }
}
/** Seelenangeln: warten, zucken lassen, im richtigen Moment ziehen */
class Angeln extends Sim {
  pts = true; spawnR() { return 6.9; } maxT() { return 42; } done() { return false; }
  init() { this.P.forEach((p) => { p.f = atan2(-p.x, -p.z); this.cast(p, 0.6); }); }
  /** p.ti ist die Wartezeit. p.tm wäre die Teamnummer */
  cast(p, d = 0) { p.st = 0; p.ti = d + 1.1 + this.rnd() * 3.2; p.zu = floor(this.rnd() * 3); const r = this.rnd(); p.k = r < 0.12 ? 3 : r < 0.27 ? -2 : r < 0.5 ? 2 : 1; }
  update(dt, inp) {
    for (const p of this.P) {
      p.ti -= dt; const hit = input(inp, p).hit;
      if (p.st === 3) { if (p.ti <= 0) this.cast(p); continue; }
      if (hit) { if (p.st === 2) { p.score = max(0, p.score + p.k); this.fx('fang', p.x, p.z, { p: p.i, v: p.k }); p.act = 0.3; } else this.fx('leer', p.x, p.z, { p: p.i }); p.st = 3; p.ti = p.st === 2 ? 0.7 : 1; continue; }
      if (p.ti <= 0) { if (p.st === 0 && p.zu > 0) { p.zu--; p.st = 1; p.ti = 0.28; this.fx('zupf', p.x, p.z, { p: p.i }); } else if (p.st === 1) { p.st = 0; p.ti = 0.5 + this.rnd() * 1.5; } else if (p.st === 0) { p.st = 2; p.ti = 0.62; this.fx('biss', p.x, p.z, { p: p.i }); } else { this.fx('weg', p.x, p.z, { p: p.i }); this.cast(p, 0.2); } }
    }
  }
  ext() { return this.P.map((p) => [p.st, p.k]); }
  botInput(id) { const p = this.by(id), b = p.b; let hit = 0; if (this.t > 0) { if (p.st !== b.s) { b.s = p.st; b.r = this.t + 0.2 + this.rnd() * 0.42; b.ig = this.rnd() < (p.st === 1 ? 0.92 : p.k < 0 ? 0.6 : 0.08); } if ((p.st === 2 || p.st === 1) && !b.ig && this.t > b.r) hit = 1; } return { x: 0, y: 0, a: 0, hit }; }
}
/** Blutbad: den Boden in der eigenen Farbe einsauen */
export const MN = 26, MS = 0.68;
class Malen extends Sim {
  pts = true; gemein = true; spawnR() { return 6.5; } maxT() { return 42; } done() { return false; }
  init() { this.G = Array(MN * MN).fill(-1); this.D = new Map(); this.ft = 0; this.full = 1; this.IN = this.G.map((_, i) => hypot(...this.at(i)) < 8.6); this.tot = this.IN.filter(Boolean).length; }
  at(i) { return [(i % MN + 0.5 - MN / 2) * MS, (floor(i / MN) + 0.5 - MN / 2) * MS]; }
  paint(x, z, r, o) { const c = Math.ceil(r / MS), a = floor(x / MS + MN / 2), b = floor(z / MS + MN / 2); for (let j = b - c; j <= b + c; j++) for (let i = a - c; i <= a + c; i++) { if (i < 0 || j < 0 || i >= MN || j >= MN) continue; const k = j * MN + i, [X, Z] = this.at(k); if (this.IN[k] && hypot(X - x, Z - z) < r) this.G[k] = o; } }
  update(dt, inp) {
    for (const p of this.P) {
      const i = input(inp, p); this.move(p, i, dt, { speed: 6 }); this.round(p, 8.5); p.px ??= p.x; p.pz ??= p.z; if (p.stun <= 0) { this.paint(p.x, p.z, 0.98, p.tm); if (hypot(p.x - p.px, p.z - p.pz) > 0.42) { p.px = p.x; p.pz = p.z; this.fx('pt', p.x, p.z, { o: p.tm, r: 0.98 }); } }
      if (i.hit && p.cd <= 0 && p.stun <= 0) { p.cd = 2.1; p.act = 0.25; const x = p.x + sin(p.f) * 2.6, z = p.z + cos(p.f) * 2.6; this.paint(x, z, 2.05, p.tm); this.fx('klecks', x, z, { o: p.tm, r: 2.05, p: p.i }); for (const q of this.P) if (q.tm !== p.tm && hypot(q.x - x, q.z - z) < 1.9) { q.stun = 1.1; q.vx = q.vz = 0; this.fx('hit', q.x, q.z, { p: q.i }); } }
    }
    this.collide(); this.ft -= dt; if (this.ft <= 0) { this.ft = 1; this.full++; this.schluss(); }
  }
  /** Fläche auszählen, am Ende noch ein letztes Mal */
  schluss() { const n = {}; this.G.forEach((o) => (n[o] = (n[o] || 0) + 1)); this.P.forEach((p) => (p.score = Math.round((n[p.tm] || 0) / this.tot * 100))); }
  ext() { return this.ft > 0.93 ? this.G.map((o) => (o < 0 ? '.' : String.fromCharCode(65 + o))).join('') : 0; }
  wort(v) { return `${v} % der Fläche`; }
  think(p, b) { if (!b.w || hypot(b.w[0] - p.x, b.w[1] - p.z) < 1 || this.rnd() < 0.03) { let m = -99; for (let k = 0; k < 14; k++) { const i = floor(this.rnd() * this.G.length); if (!this.IN[i]) continue; const [x, z] = this.at(i), s = (this.G[i] === p.tm ? -6 : this.G[i] < 0 ? 1 : 2) - hypot(x - p.x, z - p.z) * 0.35; if (s > m) { m = s; b.w = [x, z]; } } } return { x: b.w[0], z: b.w[1], hit: this.rnd() < 0.3 }; }
}
/** Sargrennen: drei Runden um den Friedhof */
export const TR = { ix: 5, iz: 2.3, ox: 10.2, oz: 7, laps: 4, pud: [[7.6, 0.4, 1], [-1.2, 4.7, 1.05], [-7.4, -1.6, 1], [2.6, -4.6, 1.05]] };
class Rennen extends Sim {
  lauf = true;
  maxT() { return 70; }
  /** Startplätze werden ausgelost. Gezählt wird ab der gemeinsamen Startlinie, darum starten die hinteren Reihen mit einem kleinen Minus */
  init() { const L = this.P.map(() => this.rnd()), R = L.map((_, i) => i).sort((a, b) => L[a] - L[b]); this.P.forEach((p, k) => { const i = R[k]; p.x = -0.6 - floor(i / 4) * 1.5; p.z = 3 + (i % 4) * 1.05; p.f = PI / 2; p.ang = this.an(p); p.pr = -angd(PI / 2, p.ang); p.boo = 0; }); }
  an(p) { return atan2(p.z / 4.65, p.x / 7.6); }
  done() { const f = this.P.filter((p) => p.fin).length; return f >= this.P.length - 1 || (this.P.length > 5 && f >= Math.ceil(this.P.length * 0.6)); }
  update(dt, inp) {
    for (const p of this.P) {
      const i = input(inp, p); p.boo = max(0, p.boo - dt);
      if (p.fin) { p.vx *= 1 - 3 * dt; p.vz *= 1 - 3 * dt; } else if (p.stun <= 0) { const v = p.boo > 0 ? 12.5 : 8.4, g = 2.6 * dt; p.vx += (i.x * v - p.vx) * g; p.vz += (i.y * v - p.vz) * g; if (hypot(p.vx, p.vz) > 1) p.f = atan2(p.vx, p.vz); if (i.hit && p.cd <= 0) { p.cd = 3; p.boo = 0.85; const k = hypot(i.x, i.y) || 1; p.vx += i.x / k * 4; p.vz += i.y / k * 4; this.fx('dash', p.x, p.z, { p: p.i }); } } else { p.vx *= 1 - 1.6 * dt; p.vz *= 1 - 1.6 * dt; p.f += dt * 13; }
      p.x += p.vx * dt; p.z += p.vz * dt;
      const e = hypot(p.x / TR.ox, p.z / TR.oz); if (e > 1) { const nx = p.x / TR.ox ** 2, nz = p.z / TR.oz ** 2, l = hypot(nx, nz); p.x /= e; p.z /= e; const d = (p.vx * nx + p.vz * nz) / l; if (d > 0) { p.vx -= nx / l * d * 1.4; p.vz -= nz / l * d * 1.4; } }
      const k = hypot(p.x / TR.ix, p.z / TR.iz); if (k < 1) { const nx = p.x / TR.ix ** 2, nz = p.z / TR.iz ** 2, l = hypot(nx, nz) || 1; p.x /= k || 1; p.z /= k || 1; const d = (p.vx * nx + p.vz * nz) / l; if (d < 0) { p.vx -= nx / l * d * 1.4; p.vz -= nz / l * d * 1.4; } }
      if (p.stun <= 0 && !p.fin && (p.im = max(0, (p.im || 0) - dt)) <= 0) for (const [x, z, r] of TR.pud) if (hypot(x - p.x, z - p.z) < r) { p.stun = 0.8; p.im = 2; this.fx('glut', p.x, p.z, { p: p.i }); }
      const a = this.an(p); if (!p.fin) { p.pr -= angd(p.ang, a); p.score = clamp(floor(p.pr / TAU) + 1, 1, TR.laps); if (p.pr > TR.laps * TAU) { p.fin = this.t; this.fx('goal', p.x, p.z, { p: p.i }); } } p.ang = a;
    }
    this.collide(0.62);
  }
  ext() { return this.P.map((p) => (p.fin ? 9 : p.boo > 0 ? 1 : 0)); }
  key(p) { return p.fin ? 9000 - Math.round(p.fin * 10) : this.weg(p); } show(id) { const p = this.by(id); return p.fin ? `im Ziel nach ${sek(p.fin)}` : `${this.weg(p)} % der Strecke`; }
  weg(p) { return clamp(floor(p.pr / TAU / TR.laps * 100), 0, 99); }
  think(p, b) { b.t = 0.08; b.o ??= (this.rnd() - 0.5) * 0.24; const a = this.an(p) - 0.42; let k = 1 + b.o, x = cos(a) * 7.6 * k, z = sin(a) * 4.65 * k; for (const [u, v, r] of TR.pud) if (hypot(u - x, v - z) < r + 0.7 && b.o < 5) { k = hypot(u / 7.6, v / 4.65) > 1 ? 0.8 : 1.23; x = cos(a) * 7.6 * k; z = sin(a) * 4.65 * k; } return { x, z, hit: this.rnd() < 0.05 }; }
}
/** Flatterstunde: mit Stummelflügeln durch die Säulen der Hölle */
export const FL = { gap: 3.5, w: 1.1 };
class Flattern extends Sim {
  maxT() { return 70; } key(p) { return p.alive ? 1e6 : p.score; } show(id) { const p = this.by(id); return p.alive ? 'überlebt' : ein(p.score, 'Säule', 'Säulen'); }
  /** Wer weiter hinten fliegt, muss die letzte Säule auch noch schaffen, bevor der Sieg feststeht */
  done() { const L = this.live; return !L.length || (super.done() && Math.max(...L.map((p) => p.score)) > Math.max(-1, ...this.P.filter((p) => !p.alive).map((p) => p.score))); }
  init() { this.S = []; this.nx = 1.6; this.n = 0; const n = this.P.length; this.P.forEach((p, i) => { p.x = -6.2 + (n > 1 ? i / (n - 1) : 0) * min(7, n * 0.95); p.z = (i % 3 - 1) * 0.6; p.y = 5 + (i % 2) * 0.7; p.f = PI / 2; p.air = true; }); }
  v() { return 4.3 + this.t * 0.055; }
  update(dt, inp) {
    this.nx -= dt; if (this.nx <= 0) { this.nx = max(1.15, 2.05 - this.t * 0.014); this.S.push({ i: this.n++, x: 13.5, g: 2.6 + this.rnd() * 5, m: this.t > 18 && this.rnd() < 0.4 ? 1 : 0, k: this.rnd() * TAU }); }
    for (const s of this.S) { s.x -= this.v() * dt; if (s.m) s.y = s.g + sin(this.t * 2 + s.k) * 1.1; else s.y = s.g; } this.S = this.S.filter((s) => s.x > -14); const G = max(2.5, FL.gap - this.t * 0.012);
    for (const p of this.live) { if (input(inp, p).hit && p.cd <= 0) { p.vy = 6.6; p.cd = 0.1; p.act = 0.18; this.fx('flap', p.x, p.z, { p: p.i, y: r2(p.y) }); } p.vy = max(-11, p.vy - 19 * dt); p.y += p.vy * dt; if (p.y > 10.4) { p.y = 10.4; p.vy = min(0, p.vy); } if (p.y < 0.1) this.kill(p, 'burn'); else for (const s of this.S) if (abs(s.x - p.x) < FL.w / 2 + 0.36 && abs(p.y + 0.75 - s.y) > G / 2 - 0.42) this.kill(p, 'saw'); else if (s.x < p.x - FL.w / 2 - 0.36 && s.i >= p.score) p.score = s.i + 1; }
  }
  ext() { return [this.S.map((s) => [s.i, r2(s.x), r2(s.y)]), r2(max(2.5, FL.gap - this.t * 0.012))]; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || !p.alive) return { x: 0, y: 0, a: 0, hit: 0 }; const s = this.S.filter((s) => s.x > p.x - 1).sort((a, c) => a.x - c.x)[0]; if (b.si !== s?.i) { b.si = s?.i; b.e = (this.rnd() - 0.5) * (0.7 + this.t * 0.03); } const y = (s ? s.y : 5) - 1.05 + (b.e || 0); return { x: 0, y: 0, a: 0, hit: p.y < y && p.vy < 1 ? 1 : 0 }; }
}

// ---------- Zwei Seiten ----------
/** Schädelkick: Fussball mit einem Totenkopf */
export const FB = { X: 9.4, Z: 5.9, G: 2.5 };
class Kick extends Sim {
  /** Steht es nach 70 Sekunden gleich, zählt das nächste Tor */
  maxT() { return this.sc && this.sc[0] === this.sc[1] ? 95 : 70; } done() { return max(...this.sc) >= 3 || (this.t > 70 && this.sc[0] !== this.sc[1]); }
  init() { this.T = [...new Set(this.P.map((p) => p.tm))].sort((a, b) => a - b); this.P.forEach((p) => (p.sd = this.T.indexOf(p.tm) % 2)); this.sc = [0, 0]; this.anstoss(); }
  /** Alle zurück auf ihre Seite, der Schädel in die Mitte */
  anstoss() { this.b = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0 }; this.pa = 0; this.ruhe = 0; this.frost = this.t > 0 ? 0.7 : 0; for (const s of [0, 1]) { const m = this.P.filter((p) => p.sd === s); m.forEach((p, i) => { p.x = (s ? 1 : -1) * (3.2 + (i % 3) * 1.8); p.z = (i - (m.length - 1) / 2) * min(2, 9 / m.length); p.vx = p.vz = p.stun = 0; p.f = s ? -PI / 2 : PI / 2; }); } }
  update(dt, inp) {
    const b = this.b, cnt = [0, 1].map((s) => this.P.filter((p) => p.sd === s).length); this.frost = max(0, this.frost - dt); if (this.t > 70 && !this.gold) { this.gold = 1; if (this.sc[0] === this.sc[1]) this.fx('gold', 0, 0); }
    if (this.pa > 0) { this.pa -= dt; if (this.pa <= 0) this.anstoss(); }
    for (const p of this.P) {
      const i = input(inp, p), h = i.hit && p.cd <= 0 && p.stun <= 0 && !this.frost; this.move(p, this.frost ? { x: 0, y: 0 } : { ...i, hit: 0 }, dt, { speed: 5.9 + (cnt[p.sd] < cnt[1 - p.sd] ? 0.6 : 0) }); if (!h) continue;
      const dx = this.b.x - p.x, dz = this.b.z - p.z, d = hypot(dx, dz) || 1; p.cd = 0.4; p.act = 0.25; this.fx('push', p.x, p.z, { p: p.i });
      // Schuss: dahin, wo man hinschaut. Steht der Schädel neben einem, hilft das Spiel etwas nach
      if (d < 2.1 && this.pa <= 0) { const q = this.b, a = atan2(sin(p.f) * 0.75 + dx / d * 0.4, cos(p.f) * 0.75 + dz / d * 0.4); q.vx = sin(a) * 16; q.vz = cos(a) * 16; q.vy = 4.2; this.fx('tritt', q.x, q.z, { p: p.i }); }
      else for (const q of this.P) if (q.sd !== p.sd && hypot(q.x - p.x, q.z - p.z) < 1.5) { q.stun = 0.5; q.vx = (q.x - p.x) * 8; q.vz = (q.z - p.z) * 8; this.fx('hit', q.x, q.z, { p: q.i }); }
    }
    this.collide(0.5); for (let k = 0; k < 3; k++) this.ball(dt / 3); for (const p of this.P) this.box(p, FB.X - 0.4, FB.Z - 0.4);
    // Klemmt der Schädel irgendwo oder will ihn niemand, gibt es einen Schubs zur Mitte
    const c = this.b; this.ruhe = this.pa <= 0 && hypot(c.vx, c.vz) < 1.1 && (abs(c.z) > FB.Z - 1.3 || abs(c.x) > FB.X - 1.4 || this.ruhe > 3) ? this.ruhe + dt : this.pa <= 0 && hypot(c.vx, c.vz) < 0.3 ? this.ruhe + dt * 0.5 : 0; if (this.ruhe > 1.6 && this.t > 1) { const a = atan2(-c.x, -c.z) + (this.rnd() - 0.5) * 0.7; c.vx = sin(a) * 8; c.vz = cos(a) * 8; c.vy = 5; this.ruhe = 0; this.fx('spark', c.x, c.z); }
  }
  /** Ein kleiner Zeitschritt für den Schädel: Rollen, Wände, Pfosten, Netz und Füsse. Er wird nie versetzt, sondern immer nur geschoben */
  ball(dt) {
    const b = this.b, R = 0.7, X = FB.X, Z = FB.Z, G = FB.G, k = 1 - (b.y > 0.05 ? 0.25 : 1.1) * dt; b.vx *= k; b.vz *= k; const v = hypot(b.vx, b.vz); if (v > 17) { b.vx *= 17 / v; b.vz *= 17 / v; }
    b.x += b.vx * dt; b.z += b.vz * dt; b.vy -= 20 * dt; b.y += b.vy * dt; if (b.y < 0) { b.y = 0; b.vy = abs(b.vy) > 2 ? -b.vy * 0.5 : 0; }
    const ab = (nx, nz, tief, e = 0.75) => { const m = min(tief, 0.09); b.x += nx * m; b.z += nz * m; const w = b.vx * nx + b.vz * nz; if (w < 0) { b.vx -= nx * w * (1 + e); b.vz -= nz * w * (1 + e); if (w < -2.5) this.fx('spark', b.x, b.z); } };
    const K = []; if (b.y < 1.5) for (const p of this.P) { const dx = b.x - p.x, dz = b.z - p.z, d = hypot(dx, dz) || 0.01; if (d < R + 0.5) K.push([p, dx / d, dz / d, min(0.12, R + 0.5 - d)]); }
    // Von zwei Seiten eingeklemmt: Er flutscht zur Seite heraus
    const zange = K.length > 1 && K.some(([, x, z], n) => K.some(([, u, w], m) => m > n && x * u + z * w < -0.45)); if (zange && !(this.zg > 0)) { const [, x, z] = K[0], q = this.rnd() < 0.5 ? 1 : -1; b.vx = -z * q * 6.5; b.vz = x * q * 6.5; b.vy = 7.5; this.zg = 0.5; this.fx('spark', b.x, b.z); } this.zg = (this.zg || 0) - dt;
    for (const [p, nx, nz, t] of K) {
      // Der Schädel weicht aus. Steht er an der Wand, weicht die Figur
      const wand = (abs(b.z) > Z - R - 0.06 && nz * b.z > 0) || (abs(b.x) > X - R - 0.06 && abs(b.z) > G - R && nx * b.x > 0) ? 0.1 : zange ? 0 : 0.7; b.x += nx * t * wand / K.length; b.z += nz * t * wand / K.length; p.x -= nx * t * (1 - wand); p.z -= nz * t * (1 - wand);
      const w = (p.vx - b.vx) * nx + (p.vz - b.vz) * nz; if (w > 0 && !zange) { b.vx += nx * w * 1.08 / K.length; b.vz += nz * w * 1.08 / K.length; }
    }
    if (abs(b.z) > Z - R) { const s = Math.sign(b.z); ab(0, -s, abs(b.z) - Z + R); }
    const sx = Math.sign(b.x) || 1, ax = abs(b.x); if (ax > X - R) {
      const pf = Math.sign(b.z) * G, px = b.x - sx * X, pz = b.z - pf, pd = hypot(px, pz) || 0.01, r = R + 0.16;
      if (pd < r && ax < X + 0.3) ab(px / pd, pz / pd, r - pd, 0.6); // Pfosten
      else if (abs(b.z) >= G && ax <= X + 0.1) ab(-sx, 0, ax - X + R); // Wand neben dem Tor
      else if (ax > X) { if (abs(b.z) > G - R + 0.15) ab(0, -Math.sign(b.z), abs(b.z) - G + R - 0.15, 0.2); if (ax > X + 1.1) ab(-sx, 0, ax - X - 1.1, 0.15); } // Netz
    }
    if (ax > X + 0.45 && this.pa <= 0) { const s = b.x > 0 ? 0 : 1; this.sc[s]++; this.P.forEach((p) => (p.score = this.sc[p.sd])); this.pa = 1.9; this.fx('tor', b.x, b.z, { s, sc: [...this.sc] }); }
  }
  gemein = true; key(p) { return this.sc[p.sd]; }
  snap() { const o = super.snap(); o.l = max(0, Math.ceil(70 - this.t)); return o; }
  ext() { const b = this.b; return [r2(b.x), r2(b.y), r2(b.z), ...this.sc, this.pa > 0 ? 1 : 0]; } show(id) { return ein(this.sc[this.by(id).sd], 'Tor', 'Tore'); }
  think(p, B) {
    const b = this.b, s = p.sd ? -1 : 1, m = this.P.filter((q) => q.sd === p.sd), me = m.slice().sort((x, y) => hypot(x.x - b.x, x.z - b.z) - hypot(y.x - b.x, y.z - b.z)).indexOf(p), d = hypot(b.x - p.x, b.z - p.z); B.h ??= this.rnd();
    if (me === 0 || (me === 1 && m.length > 3)) {
      // Punkt hinter dem Schädel, auf der Linie zum gegnerischen Tor
      const gz = clamp(b.z * 0.4, -1.2, 1.2), a = atan2(s * (FB.X + 1) - b.x, gz - b.z), hx = b.x - sin(a) * 1.15, hz = b.z - cos(a) * 1.15, e = hypot(hx - p.x, hz - p.z), gut = abs(((atan2(b.x - p.x, b.z - p.z) - a + PI * 3) % TAU) - PI) < 0.5;
      if (gut && d < 2.2) return { x: b.x + sin(a) * 2, z: b.z + cos(a) * 2, hit: d < 1.7 && this.rnd() < 0.2 }; const vor = (p.x - hx) * s > 0.2 && abs(p.z - b.z) < 1.3; return vor ? { x: b.x - s * 1.4, z: b.z + (p.z > b.z ? 1.7 : -1.7) } : { x: hx, z: hz, hit: e < 0.2 && this.rnd() < 0.1 };
    }
    return me === m.length - 1 ? { x: -s * 7.6, z: clamp(b.z, -1.8, 1.8), hit: d < 1.7 } : { x: b.x - s * (3 + B.h * 2), z: b.z * 0.4 + (B.h - 0.5) * 7 };
  }
}
/** Seilziehen über dem Abgrund: im Takt drücken */
class Seil extends Sim {
  maxT() { return 45; } done() { return abs(this.pos) >= 1; }
  init() { this.T = [...new Set(this.P.map((p) => p.tm))].sort((a, b) => a - b); this.pos = 0; this.vel = 0; this.ph = 0; this.bt = 0; for (const s of [0, 1]) this.P.filter((p) => this.T.indexOf(p.tm) % 2 === s).forEach((p, i) => { p.sd = s; p.nr = i; p.z = (i % 2 ? 0.45 : -0.45); p.ox = (s ? 1 : -1) * (3.1 + i * 1.05); p.x = p.ox; p.f = s ? -PI / 2 : PI / 2; }); this.n = [0, 1].map((s) => this.P.filter((p) => p.sd === s).length); }
  per() { return max(0.62, 1.05 - this.t * 0.012); }
  update(dt, inp) {
    const o = this.ph; this.ph = (this.ph + dt / this.per()) % 1; if (this.ph < 0.5 && o >= 0.5) { this.bt++; this.fx('takt', 0, 0); }
    for (const p of this.P) { if (!input(inp, p).hit) continue; const b = this.ph < 0.5 ? this.bt : this.bt + 1; if (p.lb === b) continue; p.lb = b; const e = min(this.ph, 1 - this.ph), k = e < 0.09 ? 1 : e < 0.17 ? 0.55 : -0.45; this.vel += (p.sd ? 1 : -1) * k * 0.21 / this.n[p.sd]; if (k > 0) { p.act = 0.25; p.score++; } else p.stun = 0.35; this.fx(k > 0.9 ? 'gut' : k > 0 ? 'ok' : 'daneben', p.x, p.z, { p: p.i }); }
    this.vel *= 1 - 1.5 * dt; if (abs(this.pos) < 1) this.pos = clamp(this.pos + this.vel * dt, -1, 1); for (const p of this.P) { p.x = p.ox + this.pos * 2.6; if (this.pos >= 1 && !p.sd || this.pos <= -1 && p.sd) { p.vy = (p.vy || 0) - 20 * dt; p.x += (p.sd ? -1 : 1) * min(3.2, (p.fl = (p.fl || 0) + dt * 6)); p.y += p.vy * dt; } }
    if (abs(this.pos) >= 1 && !this.z) { this.z = 1; this.fx('riss', 0, 0, { s: this.pos > 0 ? 1 : 0 }); }
  }
  gemein = true; key(p) { return round((p.sd ? this.pos : -this.pos) * 100); }
  ext() { return [r2(this.pos), r2(this.ph), r2(this.per())]; } show(id) { const k = this.key(this.by(id)); return k >= 100 ? 'Gegner versenkt' : k <= -100 ? 'in der Lava' : k > 0 ? `${k} % Vorsprung` : k < 0 ? `${-k} % Rückstand` : 'unentschieden'; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return { x: 0, y: 0, a: 0, hit: 0 }; if (b.n !== this.bt) { b.n = this.bt; b.e = 0.9 + (this.rnd() + this.rnd() - 1) * 0.24 + 0.1; b.d = 0; } const q = this.ph < 0.4 ? this.ph + 1 : this.ph; if (!b.d && q >= b.e) { b.d = 1; return { x: 0, y: 0, a: 0, hit: 1 }; } return { x: 0, y: 0, a: 0, hit: 0 }; }
}

// ---------- Einer gegen alle ----------
class Boss extends Sim { done() { return !this.crew.some((p) => p.alive); } show(id) { const p = this.by(id); return p.boss ? 'Boss' : p.alive ? 'überlebt' : 'erwischt'; } }
/** Teufelsfaust: Der Boss lässt die Faust fallen, die anderen rennen */
class Faust extends Boss {
  spawnR() { return 4; } maxT() { return 38; }
  init() { this.h = { x: 0, z: 0, st: 0, tm: 0.8 }; const b = this.B0; b.x = 0; b.z = -11; b.f = 0; b.y = 0; this.R0 = 1.95 + min(0.6, this.crew.length * 0.05); this.R = this.R0; }
  update(dt, inp) {
    const h = this.h, b = this.B0, i = input(inp, b); h.tm -= dt; this.R = this.R0 + this.t * 0.014;
    if (h.st === 0) { h.x += i.x * 9 * dt; h.z += i.y * 9 * dt; const r = hypot(h.x, h.z); if (r > 8.4) { h.x *= 8.4 / r; h.z *= 8.4 / r; } if (i.hit && h.tm <= 0) { h.st = 1; h.tm = max(0.38, 0.5 - this.t * 0.003); b.act = 0.3; this.fx('droh', h.x, h.z); } }
    else if (h.st === 1) { if (h.tm <= 0) { h.st = 2; h.tm = 0.55; this.fx('faust', h.x, h.z); for (const p of this.crew) if (p.alive && hypot(p.x - h.x, p.z - h.z) < this.R) { this.kill(p, 'flach'); b.score++; } else if (p.alive) { const dx = p.x - h.x, dz = p.z - h.z, d = hypot(dx, dz); if (d < 4) { p.vx += dx / d * 9; p.vz += dz / d * 9; p.stun = 0.18; } } } }
    else if (h.tm <= 0) { h.st = 0; h.tm = max(0.12, 0.45 - this.t * 0.008); }
    for (const p of this.crew) if (p.alive) { this.move(p, input(inp, p), dt, { speed: 5.7, dash: 13 }); this.round(p, 8.5); }
    const L = this.P; this.P = this.crew; this.collide(0.5); this.P = L;
  }
  ext() { const h = this.h; return [r2(h.x), r2(h.z), h.st, r2(max(0, h.tm)), r2(this.R)]; }
  think(p, b) { const h = this.h; if (p.boss) { b.t = 0.06; let q = null, m = 99; for (const o of this.crew) if (o.alive) { const d = hypot(o.x - h.x, o.z - h.z); if (d < m) { m = d; q = o; } } if (!q) return {}; const tx = q.x + q.vx * 0.4, tz = q.z + q.vz * 0.4, d = hypot(tx - h.x, tz - h.z); return { x: p.x + (tx - h.x) * 3, z: p.z + (tz - h.z) * 3, hit: d < 1.2 && this.rnd() < 0.6 }; }
    const dx = p.x - h.x, dz = p.z - h.z, d = hypot(dx, dz) + 0.01, r = hypot(p.x, p.z); if (d < 4.6) return { x: p.x + dx / d * 3 - p.x * 0.3 + dz / d * 1.6, z: p.z + dz / d * 3 - p.z * 0.3 - dx / d * 1.6, hit: h.st === 1 && d < this.R + 0.4 && this.rnd() < 0.3 }; return { x: p.x + (this.rnd() - 0.5) * 5 - p.x * 0.1, z: p.z + (this.rnd() - 0.5) * 5 - p.z * 0.1 }; }
}
/** Kegelabend: Der Boss ist die Kugel */
class Kugel extends Boss {
  spawnR() { return 6; } maxT() { return 30; }
  init() { this.R = 8.8; const b = this.B0; b.x = b.z = 0; }
  ground(x, z) { return hypot(x, z) < this.R ? 0 : -50; }
  update(dt, inp) {
    this.R = max(6.8, 8.8 - max(0, this.t - 10) * 0.08); const b = this.B0, i = input(inp, b), v = hypot(b.vx, b.vz), ro = b.act > 0;
    if (!ro) { const g = 3.4 * dt; b.vx += (i.x * 6.2 - b.vx) * g; b.vz += (i.y * 6.2 - b.vz) * g; } if (hypot(i.x, i.y) > 0.2 && !ro) b.f = atan2(i.x, i.y); if (i.hit && b.cd <= 0) { b.cd = 2.2; b.act = 0.42; b.vx = sin(b.f) * 15; b.vz = cos(b.f) * 15; this.fx('roll', b.x, b.z, { p: b.i }); }
    b.x += b.vx * dt; b.z += b.vz * dt; const r = hypot(b.x, b.z); if (r > this.R - 1) { const nx = b.x / r, nz = b.z / r, d = b.vx * nx + b.vz * nz; b.x = nx * (this.R - 1); b.z = nz * (this.R - 1); if (d > 0) { b.vx -= nx * d * 1.6; b.vz -= nz * d * 1.6; b.act = 0; } }
    for (const p of this.crew) if (p.alive) { this.move(p, input(inp, p), dt, { speed: 5.9, dash: 12.5 }); if (p.y < -7) { this.kill(p, 'fall'); b.score++; continue; } const dx = p.x - b.x, dz = p.z - b.z, d = hypot(dx, dz) || 1; if (d < 1.7 && abs(p.y) < 2 && p.stun <= 0) { const f = 2.2 + v * 0.38; p.vx = dx / d * f + b.vx * 0.3; p.vz = dz / d * f + b.vz * 0.3; p.stun = 0.34; this.fx('strike', p.x, p.z, { p: p.i }); } }
    const L = this.P; this.P = this.crew; this.collide(0.5); this.P = L;
  }
  ext() { return r2(this.R); }
  think(p, b) { const B = this.B0; if (p.boss) { const [q, d] = this.near(p); if (!q) return {}; return { x: q.x + q.vx * 0.25, z: q.z + q.vz * 0.25, hit: d < 5 && abs(angd(p.f, atan2(q.x - p.x, q.z - p.z))) < 0.35 && this.rnd() < 0.4 }; } const dx = p.x - B.x, dz = p.z - B.z, d = hypot(dx, dz) + 0.01, r = hypot(p.x, p.z), e = r > this.R - 2.2 ? 1.5 : 0.35; if (d < 6) { const s = b.s ??= this.rnd() < 0.5 ? 1 : -1; return { x: p.x + dx / d * 1.6 - p.x * e + dz / d * 2.6 * s, z: p.z + dz / d * 1.6 - p.z * e - dx / d * 2.6 * s, hit: d < 3.2 && B.act > 0 && this.rnd() < 0.5 }; } return { x: p.x * 0.7, z: p.z * 0.7 }; }
}
/** Die Seuche: Wer berührt wird, wechselt die Seite */
export const PIL = [[-3.8, -2.6, 0.9], [3.8, 2.6, 0.9], [3.6, -3.2, 0.8], [-3.6, 3.2, 0.8]];
class Seuche extends Boss {
  spawnR() { return 6.6; } maxT() { return 26; } get healthy() { return this.crew.filter((p) => !p.hold); } done() { return !this.healthy.length; } bossWon() { return !this.healthy.length; }
  init() { const b = this.B0; b.x = b.z = 0; b.hold = 1; this.g = 1.2; }
  touch(p, q) { if (this.g > 0 || !p.hold === !q.hold) return; const v = p.hold ? q : p; v.hold = 1; v.stun = 0.5; v.im = 0.5; this.B0.score++; v.out = this.t; this.fx('ansteck', v.x, v.z, { p: v.i }); }
  update(dt, inp) { this.g -= dt; const n = this.P.length; for (const p of this.P) { this.move(p, input(inp, p), dt, { speed: p.boss ? 5.5 : p.hold ? 4.1 : 6.1, dash: p.hold ? 9.5 : 14 }); this.round(p, 8.5); for (const [x, z, r] of PIL) { const dx = p.x - x, dz = p.z - z, d = hypot(dx, dz), m = r + 0.5; if (d < m) { p.x = x + dx / (d || 1) * m; p.z = z + dz / (d || 1) * m; } } } this.collide(0.5); }
  rang() { const h = this.healthy.map((p) => p.id), i = this.crew.filter((p) => p.hold).map((p) => p.id), b = [this.B0.id]; return this.bossWon() ? [b, i] : i.length ? [h, i, b] : [h, b]; }
  show(id) { const p = this.by(id); return p.boss ? `${p.score} angesteckt` : p.hold ? 'angesteckt' : 'gesund'; }
  think(p, b) { if (p.hold) { let q = null, m = 99; for (const o of this.healthy) { const d = hypot(o.x - p.x, o.z - p.z); if (d < m) { m = d; q = o; } } return q ? { x: q.x + q.vx * 0.25, z: q.z + q.vz * 0.25, hit: m < 3 && this.rnd() < 0.3 } : {}; } let fx = -p.x * 0.09, fz = -p.z * 0.09, m = 99; for (const o of this.P) if (o.hold) { const dx = p.x - o.x, dz = p.z - o.z, d = hypot(dx, dz) + 0.01; m = min(m, d); if (d < 6) { fx += dx / d * (6 - d) / 3 + dz / d * 0.5; fz += dz / d * (6 - d) / 3 - dx / d * 0.5; } } return { x: p.x + fx * 4, z: p.z + fz * 4, hit: m < 2 && this.rnd() < 0.35 }; }
}
/** Labyrinth: Seelen einsammeln, bevor der Minotaurus zuschlägt */
export const LM = ['#############', '#...........#', '#.##.#.#.##.#', '#.#.......#.#', '#...#.#.#...#', '#.#.......#.#', '#...#.B.#...#', '#.#.......#.#', '#...#.#.#...#', '#.#.......#.#', '#.##.#.#.##.#', '#...........#', '#############'], LS = 1.5;
const wall = (a, b) => LM[b]?.[a] === undefined || LM[b][a] === '#', cel = (v) => floor(v / LS + 6.5), mid = (c) => (c - 6) * LS;
class Laby extends Boss {
  maxT() { return 60; } bossWon() { return this.S.length > 0; } done() { return !this.S.length || !this.crew.some((p) => p.alive); }
  init() { const F = []; LM.forEach((r, b) => [...r].forEach((c, a) => { if (c === '.') F.push([a, b]); })); const C = [[1, 1], [11, 11], [11, 1], [1, 11], [6, 1], [6, 11], [1, 6], [11, 6]]; this.crew.forEach((p, i) => { const [a, b] = C[i % 8]; p.x = mid(a) + (i > 7 ? 0.4 : 0); p.z = mid(b); }); const b = this.B0; b.x = b.z = 0; const n = min(50, 18 + this.crew.length * 6); this.S = F.sort(() => this.rnd() - 0.5).filter(([a, b]) => hypot(a - 6, b - 6) > 2).slice(0, n).map(([a, b], i) => [i, a, b]); this.n0 = this.S.length; }
  walls(p, r = 0.42) { const a = cel(p.x), b = cel(p.z); for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) if (wall(i, j)) { const x = clamp(p.x, mid(i) - LS / 2, mid(i) + LS / 2), z = clamp(p.z, mid(j) - LS / 2, mid(j) + LS / 2), dx = p.x - x, dz = p.z - z, d = hypot(dx, dz); if (d < r) { if (d < 0.001) { p.x += 0.1; continue; } p.x = x + dx / d * r; p.z = z + dz / d * r; } } }
  update(dt, inp) {
    const B = this.B0, I = input(inp, B); this.move(B, { ...I, hit: 0 }, dt, { speed: this.t < 1.2 ? 0.01 : 4.9 + min(0.8, this.t * 0.02) }); this.walls(B, 0.52); if (I.hit && B.cd <= 0) { B.cd = 6; B.act = 0.5; this.fx('bruell', B.x, B.z, { p: B.i }); for (const p of this.crew) if (p.alive && hypot(p.x - B.x, p.z - B.z) < 4.2) { p.stun = 0.85; p.vx = p.vz = 0; } }
    for (const p of this.crew) if (p.alive) { this.move(p, input(inp, p), dt, { speed: 5.2, dash: 10.5 }); p.cd = max(p.cd, p.act > 0.18 ? 2.2 : 0); this.walls(p); const n = this.S.length; this.S = this.S.filter(([, a, b]) => hypot(mid(a) - p.x, mid(b) - p.z) > 0.75); if (this.S.length < n) { p.score += n - this.S.length; this.fx('seele', p.x, p.z, { p: p.i, v: 1 }); } if (hypot(p.x - B.x, p.z - B.z) < 1.05) { this.kill(p, 'shot'); B.score++; } }
  }
  ext() { return this.S; } show(id) { const p = this.by(id); return p.boss ? `${p.score} erwischt` : `Team: ${this.n0 - this.S.length} von ${this.n0} Seelen`; }
  bfs(p, ok, avoid) { const s = [cel(p.x), cel(p.z)], q = [[...s, null]], seen = new Set([s.join()]); while (q.length) { const [a, b, f] = q.shift(); if (ok(a, b)) return f || [a, b]; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => this.rnd() - 0.5)) { const k = [a + x, b + y]; if (wall(...k) || seen.has(k.join()) || (avoid && avoid(...k))) continue; seen.add(k.join()); q.push([...k, f || k]); } } return null; }
  think(p, b) { b.t = 0.1; const B = this.B0; let g; if (p.boss) { const [q, d] = this.near(p); if (!q) return {}; g = this.bfs(p, (a, c) => a === cel(q.x) && c === cel(q.z)); if (d < 1.6) return { x: q.x, z: q.z }; return g ? { x: mid(g[0]), z: mid(g[1]), hit: d < 4 && this.rnd() < 0.1 } : { x: q.x, z: q.z }; } const d = hypot(p.x - B.x, p.z - B.z), av = (a, c) => hypot(mid(a) - B.x, mid(c) - B.z) < 2.6; if (d < 3.4) { let m = -1; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = cel(p.x) + x, c = cel(p.z) + y; if (wall(a, c)) continue; const e = hypot(mid(a) - B.x, mid(c) - B.z) + this.rnd(); if (e > m) { m = e; g = [a, c]; } } return g ? { x: mid(g[0]), z: mid(g[1]), hit: d < 2 && this.rnd() < 0.5 } : {}; } const S = new Set(this.S.map(([, a, c]) => a + ',' + c)); g = this.bfs(p, (a, c) => S.has(a + ',' + c), av) || this.bfs(p, (a, c) => S.has(a + ',' + c)); return g ? { x: mid(g[0]), z: mid(g[1]) } : {}; }
}
/** Drachenzahnarzt: Der Boss speit Feuer, die anderen werfen Weihwasser */
class Drache extends Boss {
  spawnR() { return 5; } maxT() { return 60; }
  init() { const b = this.B0; b.x = 0; b.z = -8.6; b.f = 0; this.a = 0; this.heat = 0; this.lock = 0; this.on = 0; this.hp = this.mx = min(44, 5 + Math.round(this.crew.length * 2.8)); this.W = []; this.n = 0; this.wt = 0.5; const m = this.crew.length; this.crew.forEach((p, i) => { p.x = (i - (m - 1) / 2) * min(2.4, 15 / m); p.z = 5.5; p.f = PI; p.hp = 3; p.inv = 0; }); }
  done() { return this.hp <= 0 || !this.crew.some((p) => p.alive); } bossWon() { return this.hp > 0; }
  update(dt, inp) {
    const B = this.B0, I = input(inp, B); this.a = clamp(this.a - I.x * (this.on ? 0.42 : 1.2) * dt, -1.15, 1.15); B.f = -this.a; this.lock = max(0, this.lock - dt); this.on = this.lock <= 0 && (I.a || I.hit) ? 1 : 0; this.heat = clamp(this.heat + (this.on ? 0.55 : -0.42) * dt, 0, 1); if (this.heat >= 1) { this.lock = 1.6; this.fx('heiss', B.x, B.z, { p: B.i }); } B.act = this.on ? 0.1 : 0;
    this.wt -= dt; if (this.wt <= 0 && this.W.length < 2 + this.crew.length) { this.wt = clamp(1.7 / this.crew.length, 0.3, 0.8); this.W.push([this.n++, r2((this.rnd() - 0.5) * 16), r2(-3 + this.rnd() * 10)]); }
    const dir = -this.a; for (const p of this.crew) if (p.alive) { p.inv = max(0, p.inv - dt); const i = input(inp, p); this.move(p, { ...i, hit: 0 }, dt, { speed: 5.6 }); p.x = clamp(p.x, -8.6, 8.6); p.z = clamp(p.z, -4.6, 7.6); if (!p.hold) { const w = this.W.find(([, x, z]) => hypot(x - p.x, z - p.z) < 0.85); if (w) { this.W = this.W.filter((x) => x !== w); p.hold = 1; this.fx('nimm', p.x, p.z, { p: p.i }); } } else if (i.hit && p.cd <= 0) { p.hold = 0; p.cd = 0.4; p.act = 0.25; p.score++; this.hp--; this.fx('wurf', p.x, p.z, { p: p.i }); if (this.hp <= 0) { this.fx('besiegt', B.x, B.z, { p: B.i }); B.alive = false; } } else if (i.hit && p.cd <= 0) { p.cd = 0.9; p.vx += sin(p.f) * 9; p.vz += cos(p.f) * 9; this.fx('dash', p.x, p.z, { p: p.i }); }
      if (this.on && p.inv <= 0) { const dx = p.x - B.x, dz = p.z - B.z - 1.2, d = hypot(dx, dz); if (d < 17 && abs(angd(dir, atan2(dx, dz))) < 0.12 + 0.4 / d) { p.hp--; p.inv = 2; B.score++; if (p.hp <= 0) this.kill(p, 'burn'); else { this.fx('brenn', p.x, p.z, { p: p.i }); p.vz += 6; } } } }
    const L = this.P; this.P = this.crew; this.collide(0.5); this.P = L;
  }
  ext() { return [r2(this.a), this.on, r2(this.heat), this.hp, this.mx, this.W, this.crew.map((p) => p.hp), this.lock > 0 ? 1 : 0]; }
  show(id) { const p = this.by(id); return p.boss ? ein(p.score, 'Treffer', 'Treffer') : this.hp <= 0 ? 'Boss besiegt' : `Team: Boss noch bei ${this.hp} von ${this.mx}`; }
  botInput(id, dt) { const p = this.by(id); if (!p.boss) return super.botInput(id, dt); const b = p.b; if (this.t < 0) return { x: 0, y: 0, a: 0, hit: 0 }; b.q = b.q && b.q.alive && this.rnd() > dt * 0.6 ? b.q : this.crew.filter((q) => q.alive).sort((x, y) => (y.hold - x.hold) || this.rnd() - 0.5)[0]; if (!b.q) return { x: 0, y: 0, a: 0, hit: 0 }; const d = angd(this.a, -atan2(b.q.x + b.q.vx * 0.2, b.q.z + 7.4)); if (this.heat > 0.93) b.c = 1; if (this.heat < 0.35) b.c = 0; return { x: abs(d) < 0.05 ? 0 : d > 0 ? -0.85 : 0.85, y: 0, a: abs(d) < 0.3 && !b.c ? 1 : 0, hit: 0 }; }
  think(p, b) { const B = this.B0, dir = -this.a, dx = p.x - B.x, dz = p.z - B.z - 1.2, e = angd(dir, atan2(dx, dz)); let x, z; if (p.hold) return { x: p.x, z: p.z, hit: this.rnd() < 0.5 }; let m = 99; for (const w of this.W) { const d = hypot(w[1] - p.x, w[2] - p.z) + (abs(angd(dir, atan2(w[1], w[2] + 7.4))) < 0.3 && this.on ? 4 : 0); if (d < m) { m = d; x = w[1]; z = w[2]; } } if (abs(e) < 0.42 && this.on && this.rnd() < 0.85) return { x: p.x + (e >= 0 ? 4 : -4) * (abs(p.x) > 8 ? -1 : 1), z: p.z + 0.5, hit: this.rnd() < 0.2 }; return x === undefined ? { x: p.x + (e > 0 ? 2 : -2), z: 4 } : { x, z }; }
}
export default { feuer: Feuer, farben: Farben, stuehle: Stuehle, turm: Turm, angeln: Angeln, malen: Malen, rennen: Rennen, flattern: Flattern, kick: Kick, seil: Seil, faust: Faust, kugel: Kugel, seuche: Seuche, laby: Laby, drache: Drache };
