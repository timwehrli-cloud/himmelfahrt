// Die fünfte Ladung Minispiele: Putschautos, Schafspelz, Urnen, Kuhfladen, Freier Fall, Fondue, Luzifer, Zielwasser, Zeichnen, Rohre. Reine Logik, läuft nur beim Host.
import { Sim, TAU, angd } from './sim.js'; import { rowPos } from './sim2.js'; import { mix, hash } from './sim3.js'; import { Zettel } from './sim4.js'; import { MALEN, norm, nah } from './fragen2.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, { sin, cos, abs, hypot, atan2, PI, min, max, floor, round, sqrt, exp } = Math;
const input = (inp, p) => inp[p.id] || p.b, NIX = { x: 0, y: 0, a: 0, hit: 0 }, platz = (P) => P.forEach((p, i) => { const [x, z] = rowPos(i, P.length); Object.assign(p, { x, z, f: 0 }); });

// ---------- Putschautos: rammen gibt Punkte, gerammt werden gibt Kopfweh ----------
export const PX = 9.6, PZ = 6.4;
class Putsch extends Sim {
  pts = true; maxT() { return 45; } done() { return false; }
  init() { const n = this.P.length; this.P.forEach((p, i) => { const a = i / n * TAU; Object.assign(p, { x: sin(a) * 7.2, z: cos(a) * 4.7, w: 0, im: 0 }); p.f = atan2(-p.x, -p.z); }); }
  update(dt, inp) {
    for (const p of this.P) {
      const i = input(inp, p), l = hypot(i.x, i.y); p.im = max(0, p.im - dt); let a = 0;
      if (p.stun <= 0) { if (l > 0.2) { const d = angd(p.f, atan2(i.x, i.y)), k = 3.6 * dt; p.f += clamp(d, -k, k); a = 11.5; } if (i.hit && p.cd <= 0) { p.cd = 2.6; p.act = 0.55; this.fx('turbo', p.x, p.z, { p: p.i }); } if (p.act > 0) a = 25; } else p.f += p.w * dt;
      const s = sin(p.f), c = cos(p.f); p.vx += s * a * dt; p.vz += c * a * dt; const fw = (p.vx * s + p.vz * c) * (1 - (p.act > 0 ? 0.7 : 1.6) * dt), sd = (p.vx * c - p.vz * s) * max(0, 1 - (p.stun > 0 ? 1.4 : 5) * dt); p.vx = fw * s + sd * c; p.vz = fw * c - sd * s; p.x += p.vx * dt; p.z += p.vz * dt;
      for (const [k, v, m] of [['x', 'vx', PX - 0.8], ['z', 'vz', PZ - 0.8]]) if (abs(p[k]) > m) { p[k] = clamp(p[k], -m, m); if (p[v] * p[k] > 0) { if (abs(p[v]) > 3) this.fx('bande', p.x, p.z, { p: p.i }); p[v] *= -0.55; } }
    }
    const L = this.P; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      const p = L[a], q = L[b]; let nx = q.x - p.x, nz = q.z - p.z; const d = hypot(nx, nz) || 0.01; if (d > 1.62) continue; nx /= d; nz /= d; const o = (1.62 - d) / 2; p.x -= nx * o; p.z -= nz * o; q.x += nx * o; q.z += nz * o;
      const A = p.vx * nx + p.vz * nz, B = -(q.vx * nx + q.vz * nz), rel = A + B; if (rel <= 0) continue; const j = rel * 0.9; p.vx -= nx * j; p.vz -= nz * j; q.vx += nx * j; q.vz += nz * j; if (rel < 2.6) continue;
      const w = A > B + 0.8 ? p : B > A + 0.8 ? q : null, v = w === p ? q : p; if (!w || v.im > 0 || w.tm === v.tm) { this.fx('rumms', (p.x + q.x) / 2, (p.z + q.z) / 2, { s: min(3, 1 + floor(rel / 5)) }); continue; }
      const g = rel > 11.5 ? 3 : rel > 7 ? 2 : 1; w.score += g; v.im = 0.8; v.stun = 0.3 + g * 0.18; v.w = (this.rnd() < 0.5 ? -1 : 1) * (5 + g * 3); this.fx('rumms', (p.x + q.x) / 2, (p.z + q.z) / 2, { p: w.i, q: v.i, g, s: g });
    }
  }
  key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  think(p, b) { b.t = 0.1; b.ru = max(0, (b.ru || 0) - 0.1); if (b.ru > 0) return { x: b.rx, z: b.rz }; const [q, d] = this.near(p, (o) => o.im <= 0); if (!q) return {}; if (d < 1.9) { b.ru = 0.6 + this.rnd() * 0.5; b.rx = clamp(p.x + (p.x - q.x) * 3 + (this.rnd() - 0.5) * 5, -8, 8); b.rz = clamp(p.z + (p.z - q.z) * 3 + (this.rnd() - 0.5) * 5, -5, 5); return { x: b.rx, z: b.rz }; } const x = q.x + q.vx * 0.25 + (this.rnd() - 0.5), z = q.z + q.vz * 0.25 + (this.rnd() - 0.5); return { x, z, hit: d < 5.5 && abs(angd(p.f, atan2(x - p.x, z - p.z))) < 0.3 && this.rnd() < 0.35 }; }
}

// ---------- Schafspelz: echte Schafe und solche, die nur so tun ----------
export const HX = 9.6, HZ = 5.6, HV = 1.75;
class Schafe extends Sim {
  spawnR() { return 4; } maxT() { return 55; }
  init() {
    const n = this.crew.length; this.B0.x = 0; this.B0.z = -2; this.K = 5 + n * 2; this.k = 0; this.S = this.s = 3 + n * 2; this.tb = 1; this.H = [...Array(20 + n)].map(() => ({ x: (this.rnd() - 0.5) * 2 * (HX - 0.6), z: (this.rnd() - 0.5) * 2 * (HZ - 0.6), f: this.rnd() * TAU, t: this.rnd() * 2, g: 0, e: 0 }));
    this.crew.forEach((p) => Object.assign(p, { x: (this.rnd() - 0.5) * 2 * (HX - 1.5), z: (this.rnd() - 0.5) * 2 * (HZ - 1.2), f: this.rnd() * TAU, e: 0 })); this.B = [...Array(6 + floor(n / 2))].map(() => this.blume());
  }
  blume() { return { x: (this.rnd() - 0.5) * 2 * (HX - 1.2), z: (this.rnd() - 0.5) * 2 * (HZ - 1), t: 0 }; }
  done() { return !this.crew.some((p) => p.alive) || this.s <= 0 || this.k >= this.K; } bossWon() { return !this.crew.some((p) => p.alive); }
  geh(o, f, dt) { o.f = f; o.x = clamp(o.x + sin(f) * HV * dt, -HX + 0.5, HX - 0.5); o.z = clamp(o.z + cos(f) * HV * dt, -HZ + 0.5, HZ - 0.5); }
  /** Wer frisst, senkt kurz den Kopf. Echte Schafe fressen auch */
  friss(o, echt) { const b = this.B.find((q) => q.t <= 0 && hypot(q.x - o.x, q.z - o.z) < 0.95); o.e = 0.7; if (!b) return; this.fx('fress', b.x, b.z); Object.assign(b, this.blume(), { t: 1.5 + this.rnd() * 1.5 }); if (echt) this.k++; }
  update(dt, inp) {
    this.B.forEach((b) => (b.t -= dt));
    for (const h of this.H) { h.e = max(0, h.e - dt); h.t -= dt; if (h.t <= 0) { h.g = h.g ? 0 : 1; h.t = h.g ? 0.6 + this.rnd() * 2.4 : 0.35 + this.rnd() * 1.6; if (h.g) { const b = this.rnd() < 0.3 && this.B[floor(this.rnd() * this.B.length)]; h.f = b ? atan2(b.x - h.x, b.z - h.z) : this.rnd() * TAU; } else if (this.rnd() < 0.55) this.friss(h); } if (h.g && h.e <= 0) { const x = h.x, z = h.z; this.geh(h, h.f, dt); if (abs(h.x - x) + abs(h.z - z) < HV * dt * 0.6) h.f += 2.2; } }
    for (const p of this.crew) if (p.alive) { const i = input(inp, p); p.e = max(0, p.e - dt); if (p.e > 0) continue; if (i.hit) this.friss(p, 1); else if (hypot(i.x, i.y) > 0.3) this.geh(p, atan2(i.x, i.y), dt); }
    const b = this.B0, i = input(inp, b); this.move(b, { ...i, hit: 0 }, dt, { speed: 8.5, acc: 60 }); this.box(b, HX, HZ); this.tb = max(0, this.tb - dt);
    if (i.hit && this.tb <= 0 && this.s > 0) { this.tb = 1.15; this.s--; let m = 0.95, z = null; for (const o of [...this.H, ...this.crew.filter((p) => p.alive)]) { const d = hypot(o.x - b.x, o.z - b.z); if (d < m) { m = d; z = o; } } if (z?.id) { b.score++; this.fx('echt', z.x, z.z, { p: z.i }); this.kill(z, 'boom'); this.s = min(this.S, this.s + 1); } else if (z) { this.fx('schaf', z.x, z.z, { h: this.H.indexOf(z) }); Object.assign(z, { x: (this.rnd() < 0.5 ? -1 : 1) * (HX - 0.6), z: (this.rnd() - 0.5) * 2 * (HZ - 0.6), t: 0 }); } else this.fx('leer', b.x, b.z); }
  }
  ext() { const q = (o) => [r2(o.x), r2(o.z), r2(((o.f % TAU) + TAU) % TAU), o.e > 0 ? 1 : 0]; return { h: this.H.map(q), c: this.P.map((p) => (p.boss ? 0 : p.e > 0 ? 1 : 0)), b: this.B.map((b) => (b.t > 0 ? 0 : [r2(b.x), r2(b.z)])), s: this.s, S: this.S, k: min(this.k, this.K), K: this.K }; }
  key(p) { return p.alive ? 1e6 : p.out; } show(id) { const p = this.by(id); return p.boss ? `${p.score} erwischt` : p.alive ? 'überlebt' : 'geschlachtet'; }
  think(p, b) {
    if (!p.boss) { b.w = (b.w || 0) - 0.2; if (b.w <= 0) { b.g = !b.g; b.w = b.g ? 0.7 + this.rnd() * 2.2 : 0.3 + this.rnd() * 1.4; const F = this.B.filter((q) => q.t <= 0).sort((u, v) => hypot(u.x - p.x, u.z - p.z) - hypot(v.x - p.x, v.z - p.z))[0]; b.z = this.rnd() < 0.62 && F ? F : { x: p.x + (this.rnd() - 0.5) * 7, z: p.z + (this.rnd() - 0.5) * 6 }; } const F = this.B.find((q) => q.t <= 0 && hypot(q.x - p.x, q.z - p.z) < 0.6); if (F && this.rnd() < 0.5) return { hit: 1 }; return b.g ? b.z : {}; }
    b.t = 0.08; if (!b.o || (b.o.id && !b.o.alive)) { const C = this.crew.filter((q) => q.alive); b.o = this.rnd() < 0.3 && C.length ? C[floor(this.rnd() * C.length)] : this.H[floor(this.rnd() * this.H.length)]; b.r = 0.5 + this.rnd() * 1.6; } const d = hypot(b.o.x - p.x, b.o.z - p.z); if (d < 0.5) { b.r -= 0.08; if (b.r <= 0 && this.tb <= 0) { b.o = null; return { hit: 1 }; } } return { x: b.o.x, z: b.o.z };
  }
}

// ---------- Urnencurling: Wer näher ans Herz rutscht, erbt ----------
export const UR = 9, UZ = [0.95, 2.25, 3.7], UPT = [10, 6, 3], upow = (ph) => 0.5 - 0.5 * cos(ph);
class Urnen extends Sim {
  pts = true; get N() { return 4; } maxT() { return 120; } done() { return this.n >= this.N; }
  init() { const n = this.P.length; this.P.forEach((p, i) => { const a = i / n * TAU; Object.assign(p, { a0: a, x: sin(a) * (UR + 1), z: cos(a) * (UR + 1), f: a + PI, y: 0 }); }); this.n = -1; this.next(); }
  next() { if (++this.n >= this.N) return; this.s = 0; this.d = this.tm = 7; this.P.forEach((p) => Object.assign(p, { u: null, k: 0, ph: this.rnd() * 2, g: 0 })); this.P.forEach((p) => { p.b.at = null; }); if (this.n) this.fx('neu', 0, 0); }
  wirf(p) { const v = 3 + upow(p.ph) * 7.6; p.f = p.a0 + PI + p.k; p.u = { x: sin(p.a0) * (UR - 0.55), z: cos(p.a0) * (UR - 0.55), vx: sin(p.f) * v, vz: cos(p.f) * v, on: 1 }; p.act = 0.3; this.fx('schieb', p.x, p.z, { p: p.i }); }
  update(dt, inp) {
    if (this.n >= this.N) return; this.tm -= dt;
    if (this.s === 0) { for (const p of this.P) if (!p.u) { const i = input(inp, p), l = hypot(i.x, i.y); p.ph += dt * 2.9; if (l > 0.3) { const d = angd(p.f, atan2(i.x, i.y)); p.k = clamp(p.k + clamp(d, -1, 1) * dt * 1.1, -0.62, 0.62); } p.f = p.a0 + PI + p.k; if (i.hit && this.d - this.tm > 0.3) this.wirf(p); } if (this.tm <= 0) this.P.forEach((p) => p.u || this.wirf(p)); if (this.P.every((p) => p.u)) { this.s = 1; this.d = this.tm = 9; } }
    if (this.s < 2) this.rutsch(dt);
    if (this.s === 1 && (this.tm <= 0 || this.P.every((p) => !p.u.on || hypot(p.u.vx, p.u.vz) < 0.05))) { this.s = 2; this.d = this.tm = 3; const D = this.P.map((p) => (p.u.on ? hypot(p.u.x, p.u.z) : 99)), m = min(...D); this.P.forEach((p, i) => { const r = UZ.findIndex((z) => D[i] <= z); p.g = (r < 0 ? 0 : UPT[r]) + (D[i] === m && m < 90 ? 4 : 0); p.score += p.g; this.fx('punkte', p.u.x, p.u.z, { p: p.i, g: p.g, m: D[i] === m && m < 90 ? 1 : 0 }); }); }
    else if (this.s === 2 && this.tm <= 0) this.next();
  }
  rutsch(dt) {
    const U = this.P.filter((p) => p.u?.on); for (let k = 0; k < 2; k++) { const h = dt / 2; for (const { u, i } of U) { if (!u.on) continue; const v = hypot(u.vx, u.vz), w = max(0, v - 2.6 * h); if (v > 0) { u.vx *= w / v; u.vz *= w / v; } u.x += u.vx * h; u.z += u.vz * h; if (hypot(u.x, u.z) > UR + 0.1) { u.on = 0; this.fx('bruch', u.x, u.z, { p: i }); } }
      for (let a = 0; a < U.length; a++) for (let b = a + 1; b < U.length; b++) { const p = U[a].u, q = U[b].u; if (!p.on || !q.on) continue; let x = q.x - p.x, z = q.z - p.z; const d = hypot(x, z) || 0.01; if (d > 1.04) continue; x /= d; z /= d; const o = (1.04 - d) / 2; p.x -= x * o; p.z -= z * o; q.x += x * o; q.z += z * o; const r = (p.vx - q.vx) * x + (p.vz - q.vz) * z; if (r <= 0) continue; const j = r * 0.94; p.vx -= x * j; p.vz -= z * j; q.vx += x * j; q.vz += z * j; if (r > 0.8) this.fx('klack', (p.x + q.x) / 2, (p.z + q.z) / 2, { s: r2(min(1, r / 6)) }); } }
  }
  ext() { return { n: min(this.n, this.N - 1), N: this.N, s: this.s, t: r2(max(0, this.tm)), d: this.d, u: this.P.map((p) => (p.u ? [r2(p.u.x), r2(p.u.z), p.u.on] : 0)), k: this.P.map((p) => (p.u ? 0 : r2(upow(p.ph)))) }; }
  key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || this.s !== 0 || p.u) return NIX; if (b.at == null) { b.at = 0.8 + this.rnd() * 4; b.e = 0.45 + (this.rnd() + this.rnd() - 1) * 0.12; b.kk = (this.rnd() - 0.5) * 0.16; } const e = b.kk - p.k, o = { ...NIX }; if (abs(e) > 0.03) { const f = p.f + Math.sign(e) * 0.9; o.x = sin(f) * 0.6; o.y = cos(f) * 0.6; } if (this.d - this.tm > b.at && abs(upow(p.ph) - b.e) < 0.035) o.hit = 1; return o; }
}

// ---------- Kuhfladen-Bingo ----------
export const FX2 = 6.8, FZ2 = 4.6;
/** Aufteilung der Wiese: Spalten und Reihen */
export const wiese = (n) => (n <= 6 ? [4, 3] : n <= 8 ? [4, 4] : n <= 10 ? [5, 4] : n <= 12 ? [6, 4] : [8, 4]);
class Fladen extends Sim {
  pts = true; maxT() { return 75; } done() { return this.c >= 10; }
  init() { const n = this.P.length, [a, b] = (this.w = wiese(n)), T = a * b, L = []; for (let k = 0; k < floor(T / n); k++) for (let i = 0; i < n; i++) L.push(i); while (L.length < T) L.push(-1); this.o = mix(L, this.rnd); this.P.forEach((p, i) => { const q = i / n * TAU; p.x = sin(q) * 5.4; p.z = cos(q) * 3.6; p.im = 0; }); this.c = 0; this.k = { x: 0, z: 0, f: this.rnd() * TAU, vx: 0, vz: 0, w: 0, t: 5 }; this.F = []; this.g = 0; }
  feld(x, z) { const [a, b] = this.w; return clamp(floor((x + FX2) / (2 * FX2) * a), 0, a - 1) + a * clamp(floor((z + FZ2) / (2 * FZ2) * b), 0, b - 1); }
  hinten() { const k = this.k; return [clamp(k.x - sin(k.f) * 0.95, -FX2 + 0.1, FX2 - 0.1), clamp(k.z - cos(k.f) * 0.95, -FZ2 + 0.1, FZ2 - 0.1)]; }
  update(dt, inp) {
    const k = this.k; for (const p of this.P) { p.im = max(0, p.im - dt); const i = input(inp, p); this.move(p, { ...i, hit: 0 }, dt, { speed: 5.6 }); this.box(p, FX2 + 0.9, FZ2 + 0.9);
      if (i.hit && p.cd <= 0 && p.stun <= 0) { p.cd = 1.9; p.act = 0.3; this.fx('muh', p.x, p.z, { p: p.i }); const x = k.x - p.x, z = k.z - p.z, d = hypot(x, z) || 1; if (d < 5.2) { const v = 7.5 * (1 - d / 7); k.vx += x / d * v; k.vz += z / d * v; k.w = 0.5; k.f = atan2(x, z); } }
      const x = p.x - k.x, z = p.z - k.z, d = hypot(x, z) || 0.01; if (d < 1.55) { const o = 1.55 - d; p.x += x / d * o * 0.62; p.z += z / d * o * 0.62; k.x -= x / d * o * 0.38; k.z -= z / d * o * 0.38; }
      if (p.im <= 0 && p.stun <= 0) for (const [u, v] of this.F) if (hypot(u - p.x, v - p.z) < 0.6 && hypot(p.vx, p.vz) > 2) { p.stun = 0.8; p.im = 2.6; p.vx *= 1.3; p.vz *= 1.3; this.fx('rutsch', p.x, p.z, { p: p.i }); break; } }
    this.collide(0.45); k.w -= dt; if (k.w <= 0) { k.w = 0.8 + this.rnd() * 1.8; k.z0 = this.rnd() < 0.28 ? 0 : 1; k.zf = abs(k.x) > FX2 - 1.4 || abs(k.z) > FZ2 - 1.2 ? atan2(-k.x, -k.z) + (this.rnd() - 0.5) : k.f + (this.rnd() - 0.5) * 2.4; }
    if (k.zf !== undefined) k.f += clamp(angd(k.f, k.zf), -1.6 * dt, 1.6 * dt); const g = k.t < 1.5 ? 0.35 : 1.15, r = 1 - 2.6 * dt; k.vx *= r; k.vz *= r; k.x += (k.vx + (k.z0 ? sin(k.f) * g : 0)) * dt; k.z += (k.vz + (k.z0 ? cos(k.f) * g : 0)) * dt; k.x = clamp(k.x, -FX2 + 0.5, FX2 - 0.5); k.z = clamp(k.z, -FZ2 + 0.5, FZ2 - 0.5);
    const v = k.t; k.t -= dt; if (v >= 1.5 && k.t < 1.5) this.fx('druck', k.x, k.z); if (k.t <= 0) { const [x, z] = this.hinten(), i = this.feld(x, z), o = this.o[i], w = this.g ? 3 : 1; this.F.push([r2(x), r2(z), this.g]); this.c++; if (o >= 0) this.P[o].score += w; this.fx('fladen', x, z, { i, g: this.g, ...(o >= 0 ? { p: o, v: w } : {}) }); k.t = 4 + this.rnd() * 2.6; this.g = this.c % 4 === 3 ? 1 : 0; }
  }
  ext() { const k = this.k; return [r2(k.x), r2(k.z), r2(((k.f % TAU) + TAU) % TAU), k.t < 1.5 ? 1 : 0, this.g, this.c, this.o, this.F]; }
  key(p) { return p.score; } show(id) { const s = this.by(id).score; return s === 1 ? '1 Fladen' : `${s} Fladen`; }
  think(p) { const k = this.k, [a, b] = this.w; let m = 99, X = 0, Z = 0; this.o.forEach((o, i) => { if (o < 0 || this.P[o].tm !== p.tm) return; const x = -FX2 + (i % a + 0.5) * 2 * FX2 / a, z = -FZ2 + (floor(i / a) + 0.5) * 2 * FZ2 / b, d = hypot(x - k.x, z - k.z); if (d < m) { m = d; X = x; Z = z; } }); if (m < 0.8) return { x: k.x + (p.x > k.x ? 2.4 : -2.4), z: k.z }; const dx = (k.x - X) / (m || 1), dz = (k.z - Z) / (m || 1), tx = k.x + dx * 1.5, tz = k.z + dz * 1.5, e = hypot(tx - p.x, tz - p.z), go = e < 0.7; return { x: go ? X : tx, z: go ? Z : tz, hit: e < 1.6 && m > 1.6 && this.rnd() < 0.2 }; }
}

// ---------- Freier Fall ----------
/** Höhe in Metern. H0 am Anfang, HS ist die letzte sichere Höhe für den Schirm */
export const FT = 42, H0 = 4000, HS = 220, hoehe = (t) => max(0, H0 * (1 - max(0, t) / FT)), FW = -24.5;
class Fall extends Sim {
  pts = true; spawnR() { return 4.4; } maxT() { return FT + 4; } done() { return this.P.every((p) => p.o); } init() { this.O = []; this.id = 0; this.nx = 0.4; this.P.forEach((p) => Object.assign(p, { o: 0, q: 0, h: 0 })); }
  update(dt, inp) {
    const h = hoehe(this.t), n = this.P.length; this.nx -= dt; if (this.nx <= 0 && h > 420) { this.nx = 0.5 / (0.75 + n * 0.07); const r = this.rnd(), a = this.rnd() * TAU, q = sqrt(this.rnd()) * 6.6, k = r < 0.52 ? 0 : r < 0.62 ? 1 : 2 + floor(this.rnd() * 4); this.O.push([++this.id, k, r2(sin(a) * q), r2(cos(a) * q), r2(10 + this.rnd() * 5), r2(this.t)]); }
    for (const p of this.P) { if (p.o) { if (p.o === 1) p.y = min(9, p.y + dt * 6.5); continue; } const i = input(inp, p); this.move(p, { ...i, hit: 0 }, dt, { speed: 7.4, acc: 24 }); this.round(p, 7.2); p.air = true; p.y = 0; p.vy = 0;
      if (i.hit && this.t > 1) { p.h = round(h); if (h < HS) { p.o = 2; p.q -= 4; p.score = max(0, p.q); this.fx('knick', p.x, p.z, { p: p.i, h: p.h }); this.kill(p, 'boom'); } else { p.o = 1; const g = round(20 * exp(-(h - HS) / 430)); p.q += g; p.score = max(0, p.q); this.fx('schirm', p.x, p.z, { p: p.i, h: p.h, g }); } } else if (h <= 0) { p.o = 2; p.q -= 6; p.score = max(0, p.q); this.fx('platt', p.x, p.z, { p: p.i }); this.kill(p, 'boom'); } }
    const P = this.P; this.P = P.filter((p) => !p.o); this.collide(0.5); this.P = P;
    this.O = this.O.filter((o) => { const y = FW + (this.t - o[5]) * o[4]; if (y > 14) return false; if (abs(y) > 0.75) return true; for (const p of P) { if (p.o) continue; const g = o[1] < 2, d = hypot(p.x - o[2], p.z - o[3]); if (d < (g ? 1.25 : 1.15) && (g || p.stun <= 0)) { if (g) { const v = o[1] ? 3 : 1; p.q += v; this.fx('fang', p.x, p.z, { p: p.i, v }); } else { p.q = max(0, p.q - 2); p.stun = 0.9; p.vx = (p.x - o[2]) / (d || 1) * 8; p.vz = (p.z - o[3]) / (d || 1) * 8; this.fx('rums', p.x, p.z, { p: p.i, a: o[1] }); } p.score = max(0, p.q); return !g; } } return true; });
  }
  ext() { return { h: round(hoehe(this.t)), o: this.O, s: this.P.map((p) => p.o) }; } key(p) { return p.q; } show(id) { const p = this.by(id); return p.o === 2 ? 'aufgeschlagen' : `Schirm auf ${p.h} m`; }
  think(p, b) { if (p.o) return {}; b.h ??= HS + 40 + this.rnd() * this.rnd() * 900 - (this.rnd() < 0.1 ? 120 : 0); if (hoehe(this.t) < b.h) return { hit: 1 }; let m = 99, z = null, ax = 0, az = 0; for (const o of this.O) { const y = FW + (this.t - o[5]) * o[4], e = -y / o[4], d = hypot(o[2] - p.x, o[3] - p.z); if (y > 0) continue; if (o[1] < 2) { if (d / 6 < e + 0.25 && e < 1.6) { const s = e + d * 0.1 - o[1]; if (s < m) { m = s; z = o; } } } else if (d < 1.9 && e < 0.9) { ax += (p.x - o[2]) / (d || 1) * 3; az += (p.z - o[3]) / (d || 1) * 3; } } if (ax || az) return { x: p.x + ax, z: p.z + az }; return z ? { x: z[2], z: z[3] } : { x: p.x * 0.8, z: p.z * 0.8 }; }
}

// ---------- Fondue rühren: im Kreis, nicht zu schnell und nicht zu langsam ----------
class Ruehr extends Sim {
  pts = true; maxT() { return 44; } done() { return false; } init() { platz(this.P); this.z = 0.8; this.nz = 7; this.g = 1.5; this.P.forEach((p) => Object.assign(p, { w: 0, a: null, q: 0, lo: 0, hi: 0 })); }
  update(dt, inp) {
    this.nz -= dt; this.g = max(0, this.g - dt); if (this.nz <= 0) { const o = this.z; this.nz = 4.5 + this.rnd() * 2.5; const d = this.rnd() < 0.42 ? -Math.sign(o) : Math.sign(o); do this.z = r2(d * (0.55 + this.rnd() * 0.85)); while (abs(abs(this.z) - abs(o)) < 0.2 && d === Math.sign(o)); this.g = d === Math.sign(o) ? 0.9 : 1.5; this.fx(d === Math.sign(o) ? 'tempo' : 'um', 0, 0, { z: this.z, s: abs(this.z) > abs(o) ? 1 : 0 }); }
    for (const p of this.P) { const i = input(inp, p), l = hypot(i.x, i.y); let v = 0; if (l > 0.4) { const a = atan2(i.x, -i.y); if (p.a !== null) { const d = angd(p.a, a); if (abs(d) < 2.4) v = d / TAU / dt; } p.a = a; } p.w += (v - p.w) * min(1, dt * 2.6); const r = p.w / this.z; p.hold = r > 0.66 && r < 1.42 ? 1 : 0; if (p.hold) { p.q += dt; p.lo = p.hi = 0; p.score = floor(p.q * 3) - (p.m || 0); p.score = max(0, p.score); } else if (this.g <= 0) { if (r <= 0.66) { p.lo += dt; if (p.lo > 1.7) { p.lo = 0; p.m = (p.m || 0) + 1; p.score = max(0, p.score - 1); this.fx('brand', p.x, p.z, { p: p.i }); } } else { p.hi += dt; if (p.hi > 1.3) { p.hi = 0; p.m = (p.m || 0) + 1; p.score = max(0, p.score - 1); this.fx('spritz', p.x, p.z, { p: p.i }); } } } }
  }
  ext() { return { z: this.z, w: this.P.map((p) => r2(p.w)), g: this.g > 0 ? 1 : 0 }; } key(p) { return p.q * 3 - (p.m || 0); } show(id) { return `${round(this.by(id).q)} Sekunden sämig`; }
  botInput(id, dt) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; b.k ??= 0.82 + this.rnd() * 0.36; b.p ??= 0; b.v ??= 0; if (b.z !== this.z) { b.z = this.z; b.re = this.t + 0.4 + this.rnd() * 0.9; b.k = 0.6 + this.rnd() * 0.95; } if (this.t > (b.re || 0)) b.v += (this.z * b.k - b.v) * min(1, dt * 4); b.p += b.v * dt * TAU; return { x: sin(b.p), y: -cos(b.p), a: 0, hit: 0 }; }
}

// ---------- Luzifer sagt ----------
export const TAT = [['links', 'Links!'], ['rechts', 'Rechts!'], ['hoch', 'Hoch!'], ['runter', 'Runter!'], ['druecken', 'Drücken!']], WERS = ['Luzifer sagt', 'Luzia sagt', 'Der Luzerner sagt', 'Lutz sagt', 'Lucy sagt', 'Der Lucky Luzi sagt', 'Deine Mutter sagt', 'Luzifers Anwalt sagt'];
const GEGEN = [1, 0, 3, 2, 4]; export const soll = ([w, a, m]) => (w !== 0 ? -1 : m === 1 ? -1 : m === 2 ? GEGEN[a] : a);
class Luzi extends Sim {
  pts = true; get N() { return 20; } maxT() { return 120; } done() { return this.n >= this.N; } init() { platz(this.P); this.n = -1; this.P.forEach((p) => { p.neu = true; }); this.next(); }
  next() { if (++this.n >= this.N) return; const n = this.n, r = this.rnd(); let w = 0, m = 0; if (n > 1 && r < 0.4) w = n > 5 && this.rnd() < 0.7 ? 1 + floor(this.rnd() * (WERS.length - 1)) : -1; else if (n > 6 && r < 0.54) m = 1; else if (n > 9 && r < 0.72) m = 2; let a = floor(this.rnd() * (m === 2 ? 4 : 5)); if (this.q && this.q[1] === a) a = (a + 1) % (m === 2 ? 4 : 5); this.q = [w, a, m]; this.s = 0; this.d = this.tm = max(1.25, 2.7 - n * 0.075) + (m === 2 ? 0.5 : 0); this.P.forEach((p) => { p.v = null; p.at = 0; p.g = 0; p.b.e = null; }); this.fx('ruf', 0, 0, { w }); }
  tat(p, i) { const l = hypot(i.x, i.y); if (l < 0.35) p.neu = true; if (i.hit) return 4; if (l > 0.6 && p.neu) { p.neu = false; return abs(i.x) > abs(i.y) ? (i.x < 0 ? 0 : 1) : i.y < 0 ? 2 : 3; } return null; }
  update(dt, inp) {
    if (this.n >= this.N) return; this.tm -= dt; for (const p of this.P) { const a = this.tat(p, input(inp, p)); if (this.s === 0 && a !== null && p.v === null) { p.v = a; p.at = this.d - this.tm; this.fx('tat', p.x, p.z, { p: p.i, a }); } }
    const S = soll(this.q); if (this.s === 0) { if (S >= 0 && this.P.every((p) => p.v !== null)) this.tm = min(this.tm, 0.12); if (this.tm > 0) return; this.s = 1; this.tm = this.d = 1.05; for (const p of this.P) { const ok = (p.v ?? -1) === S; p.g = ok ? (S < 0 ? 2 : 3 + (p.at < 0.85 ? 1 : 0)) : -2; p.score = max(0, p.score + p.g); this.fx(ok ? 'brav' : 'suende', p.x, p.z, { p: p.i, g: p.g }); } } else if (this.tm <= 0) this.next();
  }
  ext() { return { n: min(this.n, this.N - 1), N: this.N, s: this.s, t: r2(max(0, this.tm)), d: this.d, q: this.q, v: this.s ? this.P.map((p) => p.v ?? -1) : 0 }; } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || this.s !== 0) return NIX; if (b.e == null) { const S = soll(this.q); b.e = this.rnd() < 0.8 - this.q[2] * 0.08 ? S : this.q[1]; b.at = this.d * (0.3 + this.rnd() * 0.5); } if (b.e < 0 || this.d - this.tm < b.at) return NIX; const [x, y, hit] = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, 1]][b.e]; return { x, y, a: 0, hit }; }
}

// ---------- Zielwasser: Triff die Fliege im Pissoir ----------
class Zielen extends Sim {
  pts = true; maxT() { return 42; } done() { return false; } init() { platz(this.P); this.P.forEach((p) => Object.assign(p, { u: 0, v: -0.5, du: 0, dv: 0, q: 0, da: 0, m: 0 })); this.P.forEach((p) => this.fliege(p)); }
  fliege(p) { p.go = this.rnd() < 0.16 ? 1 : 0; p.l = 1; const a = this.rnd() * TAU; p.fx = cos(a) * 1.5; p.fy = sin(a) * 1.5; this.flug(p); }
  flug(p) { const a = this.rnd() * TAU, r = sqrt(this.rnd()) * 0.72; p.tx = cos(a) * r; p.ty = sin(a) * r; p.ft = 0.7 + this.rnd() * 1.5; }
  update(dt, inp) {
    const t = this.t; for (const p of this.P) { const i = input(inp, p), n = p.i * 7.3, st = p.stun > 0 ? 0.25 : 1; p.du += (i.x * 7.2 * st - p.du * 3.1 + sin(t * 2.3 + n) * 1.2 + sin(t * 5.1 + n * 2) * 0.7) * dt; p.dv += (-i.y * 7.2 * st - p.dv * 3.1 + cos(t * 2.9 + n) * 1.1) * dt; p.u += p.du * dt; p.v += p.dv * dt; const R = hypot(p.u, p.v); if (R > 1.4) { p.u *= 1.4 / R; p.v *= 1.4 / R; p.du *= 0.5; p.dv *= 0.5; }
      p.ft -= dt; if (p.ft <= 0) this.flug(p); const dx = p.tx - p.fx, dy = p.ty - p.fy, d = hypot(dx, dy), s = (p.go ? 1.5 : 1.05) * dt; if (d > s) { p.fx += dx / d * s; p.fy += dy / d * s; } const on = hypot(p.fx - p.u, p.fy - p.v) < 0.27; p.hold = on ? 1 : 0; if (on) { p.q += dt * 4; p.l -= dt / 1.25; if (p.l <= 0) { const g = p.go ? 7 : 3; p.q += g; this.fx('ersoffen', p.x, p.z, { p: p.i, g }); this.fliege(p); } }
      if (hypot(p.u, p.v) > 1.06) { p.da += dt; if (p.da > 0.75) { p.da = 0; p.m++; this.fx('daneben', p.x, p.z, { p: p.i }); } } p.score = max(0, floor(p.q) - p.m);
      if (i.hit && p.cd <= 0 && p.stun <= 0) { p.cd = 4.5; p.act = 0.3; const O = this.P.filter((q) => q !== p && q.tm !== p.tm && q.z === p.z && abs(q.x - p.x) < 2.6); this.fx('rempel', p.x, p.z, { p: p.i, o: O.map((q) => q.i) }); for (const q of O) { q.du += Math.sign(q.x - p.x) * 4.6; q.dv += (this.rnd() - 0.3) * 3; q.stun = 0.45; } } }
  }
  ext() { return this.P.map((p) => [r2(p.u), r2(p.v), r2(p.fx), r2(p.fy), p.go]); } key(p) { return p.q - p.m; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id, dt) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; b.k ??= 0.42 + this.rnd() * 0.4; b.t -= dt; if (b.t <= 0) { b.t = 0.14 + this.rnd() * 0.14; const x = (p.fx - p.u) * 2.6 - p.du * 0.3 + (this.rnd() - 0.5) * 2, y = (p.fy - p.v) * 2.6 - p.dv * 0.3 + (this.rnd() - 0.5) * 2, l = max(1, hypot(x, y)); b.x = x / l * b.k; b.y = -y / l * b.k; } return { x: b.x || 0, y: b.y || 0, a: 0, hit: this.rnd() < dt * 0.14 ? 1 : 0 }; }
}

// ---------- Künstlerpech: eine Person zeichnet, der Rest rät ----------
/** Punkte als Text: je Punkt drei Zeichen für x und y von 0 bis 511 */
const Z64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; export const zu3 = (x, y) => { const n = clamp(round(x), 0, 511) * 512 + clamp(round(y), 0, 511); return Z64[n >> 12] + Z64[(n >> 6) & 63] + Z64[n & 63]; };
export const von3 = (s) => { const o = []; for (let i = 0; i + 2 < s.length; i += 3) { const n = Z64.indexOf(s[i]) * 4096 + Z64.indexOf(s[i + 1]) * 64 + Z64.indexOf(s[i + 2]); o.push([n >> 9, n & 511]); } return o; };
const K = (x, y, r, a = 0, b = TAU, q = r) => [...Array(17)].map((_, i) => { const w = a + (b - a) * i / 16; return [x + cos(w) * r, y + sin(w) * q]; });
/** Was Bots zeichnen können */
export const KRITZEL = {
  Haus: [[[130, 430], [130, 240], [380, 240], [380, 430], [130, 430]], [[105, 245], [255, 110], [405, 245]], [[225, 430], [225, 330], [285, 330], [285, 430]]], Sonne: [K(256, 256, 85), ...[...Array(8)].map((_, i) => { const a = i * TAU / 8; return [[256 + cos(a) * 110, 256 + sin(a) * 110], [256 + cos(a) * 180, 256 + sin(a) * 180]]; })],
  Fisch: [K(235, 256, 130, 0, TAU, 75), [[360, 256], [450, 190], [450, 325], [360, 256]], K(160, 235, 10)], Herz: [[[256, 410], [120, 270], [115, 190], [170, 140], [230, 155], [256, 205], [285, 155], [345, 140], [398, 190], [392, 270], [256, 410]]], Katze: [K(256, 280, 110), [[165, 215], [160, 110], [225, 172]], [[290, 172], [352, 110], [348, 215]], K(215, 265, 10), K(300, 265, 10), [[256, 300], [235, 325]], [[256, 300], [280, 325]], [[200, 310], [110, 295]], [[312, 310], [402, 295]]],
  Grabstein: [[[150, 420], [150, 210], [180, 140], [256, 112], [335, 140], [362, 210], [362, 420], [150, 420]], [[256, 180], [256, 300]], [[212, 218], [300, 218]], [[90, 422], [430, 422]]], Schneemann: [K(256, 370, 85), K(256, 235, 60), K(256, 140, 42), [[200, 100], [312, 100]], [[225, 100], [225, 50], [288, 50], [288, 100]], [[256, 142], [310, 152], [256, 152]]], Bombe: [K(245, 300, 120), [[330, 215], [365, 175], [400, 180], [420, 140]], [[420, 140], [445, 115]], [[420, 140], [455, 145]], [[420, 140], [410, 105]]],
  Gespenst: [[[150, 420], [150, 230], [180, 140], [256, 105], [335, 140], [362, 230], [362, 420], [320, 375], [285, 420], [256, 375], [225, 420], [190, 375], [150, 420]], K(220, 225, 14), K(294, 225, 14), K(256, 290, 18)], Kaktus: [[[215, 440], [215, 150], [235, 110], [280, 110], [298, 150], [298, 440]], [[215, 310], [140, 310], [140, 220]], [[298, 270], [375, 270], [375, 180]], [[160, 440], [355, 440]]], Kerze: [[[210, 430], [210, 230], [305, 230], [305, 430], [210, 430]], [[256, 230], [256, 195]], [[256, 195], [228, 150], [256, 85], [285, 150], [256, 195]]], Pizza: [[[256, 440], [110, 140], [400, 140], [256, 440]], K(256, 140, 146, PI, TAU, 40), K(225, 210, 22), K(300, 235, 20), K(256, 310, 18)],
};
class Maler extends Sim {
  pts = true; get N() { return clamp(this.O.length, 2, this.P.length > 4 ? 4 : 3); } get D() { return 55; } maxT() { return 420; } done() { return this.n >= this.N; }
  init() { platz(this.P); this.L = mix(MALEN.keys(), this.rnd); this.O = mix(this.P, this.rnd).map((p) => p.i); this.B = new Set(); this.k = 0; this.n = -1; this.next(); }
  /** Der Host meldet, wer ein Bot ist: Menschen zeichnen zuerst */
  bots(f) { this.B = new Set(this.O.filter((i) => f(this.P[i].id))); this.O = [...this.O.filter((i) => !this.B.has(i)), ...this.B]; this.wer(); }
  wer() { this.e = this.O[this.n % this.O.length]; this.w = this.B.has(this.e) ? Object.keys(KRITZEL).filter((w) => !(this.W0 ||= []).includes(w)).map((w) => [this.rnd(), w]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((w) => w[1]).map((w) => MALEN.findIndex((m) => m === w)) : [0, 1, 2].map((j) => this.L[(this.k + j) % this.L.length]); }
  next() { if (++this.n >= this.N) return; this.k += 3; this.wer(); this.c = -1; this.s = 2; this.tm = this.d = 8; this.S = []; this.G = []; this.P.forEach((p) => { p.b.at = null; p.b.S = null; p.ok = 0; }); this.fx('blatt', 0, 0, { e: this.e }); }
  los(j) { this.c = this.w[j] ?? this.w[0]; (this.W0 ||= []).push(MALEN[this.c]); this.s = 0; this.tm = this.d = this.D; this.rf = 0; this.fx('los', 0, 0); }
  /** Eingaben: «?1» Wort wählen, «s» Strichnummer, Farbe, Dicke, Beginn (zwei Stellen), dann Punkte, «x» leeren, «u» zurück, «=Text» raten */
  strich(v) { const m = /^s([A-Za-z0-9_-])([0-7])([0-2])([A-Za-z0-9_-]{2})((?:[A-Za-z0-9_-]{3})+)$/.exec(v); if (!m) return; const i = Z64.indexOf(m[1]), a = Z64.indexOf(m[4][0]) * 64 + Z64.indexOf(m[4][1]); let o = this.S[i]; if (i > 60 || a > 700) return; if (!o) { if (i > this.S.length + 2) return; while (this.S.length <= i) this.S.push({ f: +m[2], w: +m[3], p: '' }); o = this.S[i]; } o.f = +m[2]; o.w = +m[3]; const have = o.p.length / 3; if (a > have) o.p = o.p.padEnd(a * 3, m[5].slice(0, 3)); o.p = o.p.slice(0, a * 3) + m[5]; this.fx('strich', 0, 0, { i, f: o.f, w: o.w, a, v: m[5] }); }
  hilf() { const w = MALEN[this.c], q = 1 - this.tm / this.d, z = q > 0.8 ? 2 : q > 0.55 ? 1 : 0, L = mix([...w].map((_, i) => i).slice(1), (() => { let k = this.c; return () => hash(++k * 31); })()); const on = new Set(z ? [0, ...(z > 1 && w.length > 4 ? L.slice(0, 1) : [])] : []); return [...w].map((c, i) => (on.has(i) ? c : c === '-' || c === ' ' ? c : '_')).join(''); }
  update(dt, inp) {
    if (this.n >= this.N) return; this.tm -= dt; const E = this.P[this.e];
    if (this.s === 2) { const v = input(inp, E).v; if (typeof v === 'string' && /^\?[0-2]$/.test(v)) this.los(+v[1]); else if (this.tm <= 0) this.los(floor(this.rnd() * 3)); return; } if (this.s === 1) { if (this.tm <= 0) this.next(); return; }
    for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string') continue; if (p === E) { if (v[0] === 's') this.strich(v); else if (v === 'x') { this.S = []; this.fx('leer', 0, 0); } else if (v === 'u' && this.S.length) { this.S.pop(); this.fx('zurueck', 0, 0, { i: this.S.length }); } continue; }
      if (v[0] !== '=' || p.ok) continue; const t = v.slice(1).trim().slice(0, 30); if (!t) continue; if (nah(t, MALEN[this.c])) { const r = this.G.length, g = max(4, 10 - r * 2) + (this.tm > this.d * 0.6 ? 2 : 0); p.ok = 1; this.G.push(p.i); p.score += g; const h = max(2, 5 - r); E.score += h; this.fx('erkannt', p.x, p.z, { p: p.i, g }); this.fx('plus', E.x, E.z, { p: E.i, g: h }); } else this.fx('raet', p.x, p.z, { p: p.i, w: t }); }
    // Striche regelmässig wiederholen, damit auch Nachzügler das ganze Bild sehen
    this.rf -= dt; if (this.rf <= 0 && this.S.length) { this.rf = 0.7; this.ri = ((this.ri || 0) + 1) % this.S.length; const o = this.S[this.ri]; if (o.p) this.fx('strich', 0, 0, { i: this.ri, f: o.f, w: o.w, a: 0, v: o.p, ganz: 1 }); }
    if (this.G.length >= this.P.length - 1) this.tm = min(this.tm, 0.4); if (this.tm <= 0) { this.s = 1; this.tm = this.d = 5; this.fx('aus', 0, 0, { p: this.e, w: MALEN[this.c], n: this.G.length }); }
  }
  ext() { return { n: min(this.n, this.N - 1), N: this.N, s: this.s, t: r2(max(0, this.tm)), d: this.d, e: this.e, w: this.w, c: this.c, h: this.s === 0 ? this.hilf() : 0, a: this.P.map((p) => (p.ok ? 1 : 0)) }; }
  key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b, o = { ...NIX }; if (this.t < 0) return o; if (p.i === this.e) { if (this.s === 2) { if (this.tm < this.d - 1.5) o.v = '?0'; return o; } if (this.s !== 0) return o; if (!b.S) { const L = KRITZEL[MALEN[this.c]] || [K(256, 256, 120), K(215, 225, 12), K(297, 225, 12), K(256, 280, 55, 0.3, PI - 0.3)]; b.S = L.map((s) => { const q = []; for (let i = 0; i < s.length - 1; i++) { const [x, y] = s[i], [u, v] = s[i + 1], n = max(1, round(hypot(u - x, v - y) / 22)); for (let j = 0; j < n; j++) q.push([x + (u - x) * j / n + (this.rnd() - 0.5) * 9, y + (v - y) * j / n + (this.rnd() - 0.5) * 9]); } q.push(s.at(-1)); return q; }); b.i = 0; b.j = 0; b.nx = this.t + 0.8; } if (b.i >= b.S.length || this.t < b.nx) return o; b.nx = this.t + 0.16; const s = b.S[b.i], a = b.j, P = s.slice(a, a + 5); o.v = 's' + Z64[b.i] + '0' + '1' + Z64[a >> 6] + Z64[a & 63] + P.map(([x, y]) => zu3(x, y)).join(''); b.j += 4; if (b.j >= s.length - 1) { b.i++; b.j = 0; b.nx = this.t + 0.45; } return o; }
    if (this.s !== 0 || p.ok) return o; b.at ??= 9 + this.rnd() * 26; b.q ??= 0; const u = this.d - this.tm; if (u > b.at) { b.at = u + 6 + this.rnd() * 6; o.v = '=' + MALEN[this.rnd() < 0.5 ? this.c : floor(this.rnd() * MALEN.length)]; } return o; }
}

// ---------- Rohrbruch: Rohre drehen, bis die Brühe im WC landet ----------
/** Öffnungen als Zahl: 1 oben, 2 rechts, 4 unten, 8 links. dreh dreht im Uhrzeigersinn */
export const dreh = (m, k = 1) => { k &= 3; return ((m << k) | (m >> (4 - k))) & 15; };
const DXY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** Rohrnetz Nummer n: Kantenlänge, Reihe der Leitung links, Reihe des WCs rechts, Teile im Anfangszustand */
export const rohre = (seed, n) => {
  const g = n < 2 ? 3 : n < 5 ? 4 : 5; let z = 0; const h = () => hash(seed + n * 97 + ++z * 13), von = floor(h() * g), bis = floor(h() * g), T = Array(g * g).fill(0), W = [[0, von]], da = new Set([von * g]);
  const geh = () => { const [x, y] = W.at(-1); if (x === g - 1 && y === bis) return true; if (W.length > g * g * 0.8) return false; const R = mix([0, 1, 1, 2, 3], h).filter((d, i, a) => a.indexOf(d) === i); for (const d of R) { const u = x + DXY[d][0], v = y + DXY[d][1], k = v * g + u; if (u < 0 || v < 0 || u >= g || v >= g || da.has(k)) continue; W.push([u, v]); da.add(k); if (geh()) return true; W.pop(); } return false; };
  if (!geh()) { W.length = 1; let [x, y] = W[0]; while (x < g - 1) W.push([++x, y]); while (y !== bis) W.push([x, (y += Math.sign(bis - y))]); }
  W.forEach(([x, y], i) => { let m = 0; const p = W[i - 1], q = W[i + 1]; if (!p) m |= 8; if (!q) m |= 2; for (const o of [p, q]) if (o) m |= 1 << DXY.findIndex(([a, b]) => a === o[0] - x && b === o[1] - y); T[y * g + x] = m; });
  for (let i = 0; i < T.length; i++) { if (!T[i]) T[i] = [5, 3, 3, 7, 5][floor(h() * 5)]; T[i] = dreh(T[i], floor(h() * 4)); } if (fluss(T, g, von, bis).ok) T[von * g] = dreh(T[von * g]); return { g, von, bis, T };
};
/** Welche Teile sind nass, und kommt es im WC an? */
export const fluss = (T, g, von, bis) => { const N = new Set(); if (!(T[von * g] & 8)) return { N, ok: false }; const Q = [von * g]; N.add(von * g); while (Q.length) { const k = Q.pop(), x = k % g, y = floor(k / g); for (let d = 0; d < 4; d++) { if (!(T[k] & (1 << d))) continue; const u = x + DXY[d][0], v = y + DXY[d][1], j = v * g + u; if (u < 0 || v < 0 || u >= g || v >= g || N.has(j) || !(T[j] & (1 << ((d + 2) & 3)))) continue; N.add(j); Q.push(j); } } const z = bis * g + g - 1; return { N, ok: N.has(z) && !!(T[z] & 2) }; };
class Rohr extends Zettel { init() { super.init(); this.P.forEach((p) => { p.b.nx = 4 + this.rnd() * 5; }); } maxT() { return 75; } get plus() { return 3; } get tempo() { return [7, 17]; } get fehl() { return 0; } show(id) { const o = this.by(id).ok; return o === 1 ? '1 Leitung' : `${o} Leitungen`; } }
export { norm };
export default { putsch: Putsch, schafe: Schafe, urnen: Urnen, fladen: Fladen, freifall: Fall, ruehr: Ruehr, luzi: Luzi, zielen: Zielen, maler: Maler, rohr: Rohr };
