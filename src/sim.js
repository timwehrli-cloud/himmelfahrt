// Minispiel-Simulationen. Reine Logik ohne Grafik; laufen nur beim Host.
export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100;
export const angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
/** Zahl mit Einheit in Ein- oder Mehrzahl, Zahl mit einer Stelle nach dem Komma, Zeit */
export const ein = (v, e, m) => `${v} ${String(v) === '1' ? e : m}`, dez = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ','), mal = (v) => dez(v).replace(',0', ''), sek = (t) => `${dez(t)} Sekunden`;
export const F = { ALIVE: 1, STUN: 2, ACT: 4, HOLD: 8, AIR: 16 };

/** Grundlage aller Minispiele. o.mode: ffa (alle gegen alle), duo (Zweierteams), seiten (zwei Hälften), boss (o.boss gegen alle) */
export class Sim {
  constructor(ids, rnd = Math.random, tm = null, o = {}) {
    this.mode = o.mode || 'ffa'; this.bi = this.mode === 'boss' ? o.boss : -1;
    this.rnd = rnd; this.t = -3.2; this.over = false; this.ev = []; this.limit = 60; this.endT = null;
    this.P = ids.map((id, i) => { const a = (i / ids.length) * TAU; return { id, i, boss: i === this.bi, tm: tm ? tm[i] : i, x: Math.sin(a) * this.spawnR(), y: 0, z: Math.cos(a) * this.spawnR(), vx: 0, vy: 0, vz: 0, f: a + Math.PI, alive: true, stun: 0, cd: 0, act: 0, hold: 0, score: 0, out: 0, air: false, b: { t: 0, x: 0, y: 0 } }; });
    this.init();
  }
  spawnR() { return 5; } init() {} ground() { return 0; } maxT() { return 60; }
  get live() { return this.P.filter((p) => p.alive); }
  fx(k, x, z, o = {}) { this.ev.push({ k, x: r2(x), z: r2(z), ...o }); }
  by(id) { return this.P.find((p) => p.id === id); }
  step(dt, inp) {
    this.t += dt;
    if (this.t < 0) return;
    this.P.forEach((p) => { p.cd = Math.max(0, p.cd - dt); p.stun = Math.max(0, p.stun - dt); p.act = Math.max(0, p.act - dt); });
    this.update(dt, inp);
    if (this.endT === null && (this.done() || this.t > this.maxT())) { this.schluss(); this.endT = this.t; this.fix = { rk: this.rang(), sc: this.P.map((p) => p.score), txt: Object.fromEntries(this.P.map((p) => [p.id, this.show(p.id)])), tt: Object.fromEntries(this.P.map((p) => [p.tm, this.tshow(p.tm)])), w: Object.fromEntries(this.P.map((p) => [p.tm, this.tkurz(p.tm)])) }; this.fx('end', 0, 0); }
    if (this.endT !== null && this.t > this.endT + 1.8) this.over = true;
  }
  done() { return new Set(this.live.map((p) => p.tm)).size <= 1; }
  kill(p, how) { if (!p.alive || this.endT !== null) return; p.alive = false; p.out = this.t; this.fx('die', p.x, p.z, { y: r2(p.y), p: p.i, how }); }
  move(p, i, dt, o = {}) {
    const { speed = 6, acc = 45, jump = 0, dash = 0, push = 0 } = o;
    if (p.stun <= 0) {
      const f = p.act > 0 && dash ? 0 : 1;
      if (f) { const k = Math.min(1, acc * dt / speed); p.vx += (i.x * speed - p.vx) * k; p.vz += (i.y * speed - p.vz) * k; }
      if (Math.hypot(i.x, i.y) > 0.15) p.f = Math.atan2(i.x, i.y);
      if (i.hit && p.cd <= 0) {
        if (jump && !p.air) { p.vy = jump; p.air = true; p.cd = 0.1; this.fx('jump', p.x, p.z, { p: p.i }); }
        if (dash) { p.vx = Math.sin(p.f) * dash; p.vz = Math.cos(p.f) * dash; p.act = 0.2; p.cd = 0.9; this.fx('dash', p.x, p.z, { p: p.i }); }
        if (push) { p.act = 0.25; p.cd = 0.65; this.fx('push', p.x, p.z, { p: p.i }); this.shove(p, push); }
      }
    } else { p.vx *= 1 - 2.2 * dt; p.vz *= 1 - 2.2 * dt; }
    p.x += p.vx * dt; p.z += p.vz * dt;
    const g = this.ground(p.x, p.z);
    if (p.air || g < p.y - 0.01) {
      p.air = true; p.vy -= 26 * dt; p.y += p.vy * dt;
      if (p.y <= g && p.y > g - 0.8 && p.vy <= 0) { p.y = g; p.vy = 0; p.air = false; }
    }
  }
  shove(p, pow) {
    for (const q of this.live) if (q !== p) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d < 1.9 && Math.abs(q.y - p.y) < 1.2 && Math.abs(angd(p.f, Math.atan2(dx, dz))) < 1.1) { q.vx = dx / (d || 1) * pow; q.vz = dz / (d || 1) * pow; q.stun = 0.35; this.fx('hit', q.x, q.z, { p: q.i }); this.shoved?.(q, p); } }
  }
  collide(rad = 0.55) {
    const L = this.live;
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      const p = L[a], q = L[b], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (d < rad * 2 && d > 0.001 && Math.abs(p.y - q.y) < 1.4) { const o = (rad * 2 - d) / 2; p.x -= dx / d * o; p.z -= dz / d * o; q.x += dx / d * o; q.z += dz / d * o; this.touch?.(p, q); }
    }
  }
  round(p, R) { const d = Math.hypot(p.x, p.z); if (d > R) { p.x *= R / d; p.z *= R / d; } }
  box(p, X, Z) { p.x = clamp(p.x, -X, X); p.z = clamp(p.z, -Z, Z); }
  snap() { return { t: r2(this.t), p: this.P.map((p) => [r2(p.x), r2(p.y), r2(p.z), r2(p.f), (p.alive ? 1 : 0) | (p.stun > 0 ? 2 : 0) | (p.act > 0 ? 4 : 0) | (p.hold ? 8 : 0) | (p.air ? 16 : 0), this.fix ? this.fix.sc[p.i] : p.score]), x: this.ext(), l: Math.max(0, Math.ceil(this.maxT() - this.t)), ...this.stand() }; }
  ext() { return 0; }
  // ---- Wertung ----
  // Grundregel: Die Zahl, die man sieht, entscheidet über den Rang. Gleiche Zahl heisst gleicher Platz.
  // pts: Punkte zählen, im Team die Summe (bei ungleich grossen Teams der Schnitt). gemein: Die Punkte gehören schon dem ganzen Team
  /** Letzte Zählung, bevor die Wertung feststeht */
  schluss() {}
  /** Die Zahl hinter dem Rang, grösser ist besser */
  key(p) { return this.pts ? p.score : p.alive ? 1e6 : Math.round(p.out * 10); }
  /** Punktzahl als Text */
  wort(v) { return ein(v, 'Punkt', 'Punkte'); }
  show(id) { const p = this.by(id); return this.pts ? this.wort(p.score) : p.alive ? 'überlebt' : sek(p.out); }
  /** Was für das ganze Team dasteht */
  tshow(t) {
    const M = this.P.filter((p) => p.tm === t); if (M.length === 1 || this.gemein) return this.show(M[0].id); if (this.pts) { const s = M.reduce((a, p) => a + p.score, 0); return this.gleich ? this.wort(s) : `Ø ${this.wort(mal(s / M.length))}`; }
    const n = M.filter((p) => this.key(p) >= 1e6).length; return n ? `${n} von ${M.length} überlebt` : this.show(M.reduce((a, p) => (this.key(p) > this.key(a) ? p : a)).id);
  }
  /** Text in der Rangliste für ein Team auf dem Brett, mem sind dessen Mitspielende. Im Zweierteam steht dabei, was man selbst beigetragen hat */
  stext(t, mem) {
    const T = this.fix?.txt || Object.fromEntries(this.P.map((p) => [p.id, this.show(p.id)])), A = this.P.filter((p) => p.tm === t); if (this.mode === 'boss') { if (mem.length < 2) return T[mem[0]]; const n = mem.filter((m) => this.by(m).alive).length; return `${n} von ${mem.length} überlebt`; }
    if (A.length < 2) return T[mem[0]]; const s = this.fix ? this.fix.tt[t] : this.tshow(t); return `Team: ${s}` + (this.pts && !this.gemein && mem.length === 1 ? `, selbst ${this.fix ? this.fix.sc[this.by(mem[0]).i] : this.by(mem[0]).score}` : '');
  }
  /** Kurzer Stand eines Teams für die Anzeige während des Spiels */
  tkurz(t) { const S = this.P.filter((p) => p.tm === t).map((p) => p.score); if (this.gemein) return S[0]; if (!this.pts) return Math.max(...S); const s = S.reduce((a, b) => a + b, 0); return this.gleich ? s : 'Ø ' + mal(s / S.length); }
  /** Zwischenstand für alle Geräte, auch bei Wettläufen (lauf). r: Platz pro Person, w: Stand pro Team */
  stand() { if (!this.pts && !this.gemein && !this.lauf || this.mode === 'boss') return {}; const z = this.platz(), o = { r: this.P.map((p) => z[p.id]) }; if (this.team) { o.w = this.fix ? this.fix.w : {}; if (!this.fix) for (const p of this.P) o.w[p.tm] ??= this.tkurz(p.tm); } return o; }
  /** Spielt hier jemand nicht allein? */
  get team() { return new Set(this.P.map((p) => p.tm)).size < this.P.length; }
  /** Platznummer pro Person: eins mehr als die Zahl der besseren Gegner. Ein Team zählt als ein Gegner */
  platz(rk = this.ranking()) { const o = {}; let z = 1; for (const g of rk) { g.forEach((id) => (o[id] = z)); z += new Set(g.map((id) => this.by(id).tm)).size; } return o; }
  /** Sind alle Teams gleich gross? */
  get gleich() { const n = {}; this.P.forEach((p) => (n[p.tm] = (n[p.tm] || 0) + 1)); return new Set(Object.values(n)).size === 1; }
  get crew() { return this.P.filter((p) => !p.boss); } get B0() { return this.P[this.bi]; }
  /** Hat der Boss gewonnen? */
  bossWon() { return !this.crew.some((p) => p.alive); }
  /** Wert eines Teams: bei Punktespielen die Summe oder der Schnitt, sonst wie viele noch leben, und lebt niemand mehr, zählt das beste Mitglied */
  tkey(t) { const M = this.P.filter((p) => p.tm === t), k = M.map((p) => this.key(p)), n = k.filter((v) => v >= 1e6).length; return this.gemein ? k[0] : this.pts ? (this.gleich ? k.reduce((a, b) => a + b, 0) : Math.round(k.reduce((a, b) => a + b, 0) / k.length * 10) / 10) : n ? 1e6 + n : Math.max(...k); }
  ranking() { return this.fix ? this.fix.rk : this.rang(); }
  rang() {
    if (this.mode === 'boss') { const b = [this.B0.id], c = this.crew.map((p) => p.id); return this.bossWon() ? [b, c] : [c, b]; }
    if (this.team) { const T = [...new Set(this.P.map((p) => p.tm))].map((t) => [this.tkey(t), this.P.filter((p) => p.tm === t).map((p) => p.id)]).sort((a, b) => b[0] - a[0]), o = []; let last = null; for (const [k, m] of T) { if (last !== null && Math.abs(last - k) < 0.02) o[o.length - 1].push(...m); else o.push([...m]); last = k; } return o; }
    const s = [...this.P].sort((a, b) => this.key(b) - this.key(a)), out = [];
    for (const p of s) { const l = out[out.length - 1]; if (l && Math.abs(this.key(this.by(l[0])) - this.key(p)) < 0.02) l.push(p.id); else out.push([p.id]); }
    return out;
  }
  // ---- Bots ----
  botInput(id, dt) {
    const p = this.by(id), b = p.b; b.t -= dt;
    if (this.t < 0 || !p.alive) return { x: 0, y: 0, a: 0, hit: 0 };
    const o = { x: b.x, y: b.y, a: 0, hit: 0 };
    if (b.t <= 0) { b.t = 0.12 + this.rnd() * 0.16; b.hit = 0; const g = this.think(p, b) || {}; const dx = (g.x ?? p.x) - p.x, dz = (g.z ?? p.z) - p.z, d = Math.hypot(dx, dz), k = d > 0.35 ? 1 / d : 0; b.x = o.x = dx * k; b.y = o.y = dz * k; o.hit = g.hit ? 1 : 0; }
    return o;
  }
  think() { return {}; }
  near(p, f = () => true) { let m = null, d = 1e9; for (const q of this.live) if (q !== p && q.tm !== p.tm && f(q)) { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; m = q; } } return [m, d]; }
}

// 1 --- Bröckelboden
export const HEX = (() => { const out = [], N = 5, s = 1.42; for (let q = -N; q <= N; q++) for (let r = Math.max(-N, -q - N); r <= Math.min(N, -q + N); r++) out.push([s * (q + r / 2), s * r * 0.866]); return out; })();
class Boden extends Sim {
  spawnR() { return 4.5; } maxT() { return 75; }
  init() { this.T = HEX.map(() => 0); this.H = HEX.map(() => 0); this.auto = 14; }
  tile(x, z) { let m = -1, d = 0.86; HEX.forEach(([a, b], i) => { const e = Math.hypot(a - x, b - z); if (e < d) { d = e; m = i; } }); return m; }
  ground(x, z) { const i = this.tile(x, z); return i >= 0 && this.T[i] < 2 ? 0 : -50; }
  crack(i) { if (this.T[i] === 0) { this.T[i] = 1; this.H[i] = Math.max(0.5, 1.25 - this.t * 0.014); } }
  update(dt, inp) {
    for (const p of this.live) { this.move(p, inp[p.id] || p.b, dt, { speed: 5.6, jump: 8.2 }); if (!p.air) { const i = this.tile(p.x, p.z); if (i >= 0) this.crack(i); } if (p.y < -7) this.kill(p, 'fall'); }
    this.collide();
    this.T.forEach((s, i) => { if (s === 1) { this.H[i] -= dt; if (this.H[i] <= 0) { this.T[i] = 2; this.fx('tile', HEX[i][0], HEX[i][1], { i }); } } });
    if (this.t > this.auto) { this.auto = this.t + 0.45; const l = this.T.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0); if (l.length) this.crack(l[Math.floor(this.rnd() * l.length)]); }
  }
  ext() { return this.T.join(''); }
  think(p) {
    let best = null, bs = -1e9;
    HEX.forEach(([x, z], i) => { if (this.T[i]) return; const d = Math.hypot(x - p.x, z - p.z); if (d > 4.5 || d < 0.7) return; let n = 0; HEX.forEach(([a, b], j) => { if (!this.T[j] && Math.hypot(a - x, b - z) < 1.6) n++; }); const s = n - d * 1.5 + this.rnd() * 1.5; if (s > bs) { bs = s; best = [x, z, d]; } });
    return best ? { x: best[0], z: best[1], hit: best[2] > 1.7 && this.rnd() < 0.8 } : { x: 0, z: 0, hit: 1 };
  }
}
// 2 --- Himmelssumo
class Sumo extends Sim {
  spawnR() { return 6; } maxT() { return 70; }
  init() { this.R = 9; }
  ground(x, z) { return Math.hypot(x, z) < this.R ? 0 : -50; }
  update(dt, inp) { this.R = Math.max(2.4, 9 - Math.max(0, this.t - 6) * 0.125); for (const p of this.live) { this.move(p, inp[p.id] || p.b, dt, { speed: 5.6, acc: 24, push: 13 }); if (p.y < -7) this.kill(p, 'fall'); } this.collide(0.6); }
  ext() { return r2(this.R); }
  think(p) { const d0 = Math.hypot(p.x, p.z); if (d0 > this.R - 1.7) return { x: 0, z: 0, hit: this.near(p)[1] < 1.6 }; const [q, d] = this.near(p); if (!q) return { x: 0, z: 0 }; return { x: q.x * 0.9, z: q.z * 0.9, hit: d < 1.7 && this.rnd() < 0.55 }; }
}
// 3 --- Sägewerk
class Saegen extends Sim {
  maxT() { return 60; }
  init() { this.S = []; this.nx = 0; this.add(-6, -6); this.add(6, 6); }
  add(x, z) { const a = this.rnd() * TAU, v = 5.2 + this.S.length * 0.35; this.S.push({ x, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, w: 1.1 }); }
  update(dt, inp) {
    this.nx += dt; if (this.nx > 4.5 && this.S.length < 13) { this.nx = 0; const e = this.rnd() * TAU; this.add(Math.cos(e) * 7.5, Math.sin(e) * 7.5); this.fx('saw', Math.cos(e) * 7.5, Math.sin(e) * 7.5); }
    for (const s of this.S) { s.w = Math.max(0, s.w - dt); if (s.w > 0) continue; s.x += s.vx * dt; s.z += s.vz * dt; if (Math.abs(s.x) > 8) { s.x = clamp(s.x, -8, 8); s.vx *= -1; this.fx('spark', s.x, s.z); } if (Math.abs(s.z) > 8) { s.z = clamp(s.z, -8, 8); s.vz *= -1; this.fx('spark', s.x, s.z); } }
    for (const p of this.live) { this.move(p, inp[p.id] || p.b, dt, { speed: 6, dash: 13 }); this.box(p, 8.3, 8.3); for (const s of this.S) if (s.w <= 0 && Math.hypot(s.x - p.x, s.z - p.z) < 1.15) this.kill(p, 'saw'); }
    this.collide();
  }
  ext() { return this.S.map((s) => [r2(s.x), r2(s.z), s.w > 0 ? 1 : 0]); }
  think(p, b) { if (!b.w || this.rnd() < 0.06) b.w = [(this.rnd() - 0.5) * 13, (this.rnd() - 0.5) * 13]; let fx = (b.w[0] - p.x) * 0.14, fz = (b.w[1] - p.z) * 0.14, m = 9; for (const q of this.live) if (q !== p) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) + 0.01; if (d < 1.8) { fx += dx / d * 0.5; fz += dz / d * 0.5; } } for (const s of this.S) { for (const k of [0, 0.35, 0.7]) { const dx = p.x - s.x - s.vx * k, dz = p.z - s.z - s.vz * k, d = Math.hypot(dx, dz) + 0.01; if (d < 4) { fx += dx / d * (4 - d); fz += dz / d * (4 - d); } if (!k) m = Math.min(m, d); } } if (this.rnd() < 0.05) return {}; return { x: p.x + fx * 3, z: p.z + fz * 3, hit: m < 2 && this.rnd() < 0.5 }; }
}
// 4 --- Klavierregen
class Klavier extends Sim {
  pts = true;
  maxT() { return 40; } done() { return false; }
  init() { this.C = []; this.K = []; this.n = 0; this.ct = 0; this.kt = 1.5; }
  update(dt, inp) {
    this.ct -= dt; this.kt -= dt;
    if (this.ct <= 0) { this.ct = 0.55 - Math.min(0.2, this.t * 0.005); if (this.C.length < 16) this.C.push({ i: this.n++, x: (this.rnd() - 0.5) * 15, z: (this.rnd() - 0.5) * 15, y: 9, v: this.rnd() < 0.14 ? 3 : 1 }); }
    if (this.kt <= 0) { this.kt = Math.max(0.42, 1.5 - this.t * 0.03); const q = this.P[Math.floor(this.rnd() * this.P.length)], aim = this.rnd() < 0.55; this.K.push({ i: this.n++, x: aim ? clamp(q.x + q.vx * 0.5, -7.5, 7.5) : (this.rnd() - 0.5) * 15, z: aim ? clamp(q.z + q.vz * 0.5, -7.5, 7.5) : (this.rnd() - 0.5) * 15, t: 1.25 }); }
    for (const c of this.C) c.y = Math.max(0, c.y - 11 * dt);
    for (const k of this.K) { k.t -= dt; if (k.t <= 0) { this.fx('piano', k.x, k.z, { i: k.i }); for (const p of this.P) if (Math.hypot(p.x - k.x, p.z - k.z) < 1.75) { const l = Math.ceil(p.score / 2); p.score -= l; p.stun = 2; p.vx = p.vz = 0; this.fx('squash', p.x, p.z, { p: p.i, l }); } } }
    this.K = this.K.filter((k) => k.t > 0);
    for (const p of this.P) { this.move(p, inp[p.id] || p.b, dt, { speed: 6.4, dash: 13 }); this.box(p, 8, 8); if (p.stun <= 0) this.C = this.C.filter((c) => { if (c.y < 1.6 && Math.hypot(c.x - p.x, c.z - p.z) < 1) { p.score += c.v; this.fx('coin', c.x, c.z, { p: p.i, v: c.v }); return false; } return true; }); }
    this.collide();
  }
  ext() { return { c: this.C.map((c) => [c.i, r2(c.x), r2(c.y), r2(c.z), c.v]), k: this.K.map((k) => [k.i, r2(k.x), r2(k.z), r2(k.t)]) }; }
  wort(v) { return ein(v, 'Münze', 'Münzen'); }
  think(p) { for (const k of this.K) { const d = Math.hypot(k.x - p.x, k.z - p.z); if (d < 2.3 && this.rnd() < 0.8) return { x: p.x + (p.x - k.x + 0.01) * 5, z: p.z + (p.z - k.z) * 5, hit: k.t < 0.4 }; } let b = null, m = 99; for (const c of this.C) { const d = Math.hypot(c.x - p.x, c.z - p.z) / c.v; if (d < m) { m = d; b = c; } } return b || { x: 0, z: 0 }; }
}
// 5 --- Sensenhüpfen
class Sense extends Sim {
  spawnR() { return 5.2; } maxT() { return 70; }
  init() { this.a = Math.PI / this.P.length; this.n = 1; this.dir = 1; this.flip = 14; }
  w() { return Math.min(1, this.t / 2.5) * 1.35 + this.t * 0.055; }
  update(dt, inp) {
    const d = this.w() * dt * this.dir; this.a += d;
    if (this.n === 1 && this.t > 18) { this.n = 2; this.fx('second', 0, 0); }
    if (this.t > this.flip) { this.flip = this.t + 9 + this.rnd() * 5; this.dir *= -1; this.fx('flip', 0, 0); }
    for (const p of this.live) {
      this.move(p, inp[p.id] || p.b, dt, { speed: 4, jump: 8.6 });
      this.round(p, 7.6); const r = Math.hypot(p.x, p.z); if (r < 2.2) { p.x *= 2.2 / (r || 1); p.z *= 2.2 / (r || 1); }
      const pa = Math.atan2(p.x, p.z);
      for (let k = 0; k < this.n; k++) if (Math.abs(angd(this.a + k * Math.PI, pa)) < Math.abs(d) / 2 + 0.05 && p.y < 0.62) this.kill(p, 'scythe');
    }
    this.collide(0.5);
  }
  ext() { return [r2(this.a), this.n, this.dir]; }
  think(p, b) { const pa = Math.atan2(p.x, p.z); let hit = 0; for (let k = 0; k < this.n; k++) { let g = angd(this.a + k * Math.PI, pa) * this.dir; if (g > 0) { const tt = g / this.w(); b.skill ??= 0.03 + this.rnd() * 0.05; if (tt < 0.27 && tt > 0.05 && this.rnd() > b.skill + this.t * 0.0035) hit = 1; } } b.t = 0.05; return { x: Math.sin(pa) * 5.5, z: Math.cos(pa) * 5.5, hit }; }
}
// 6 --- Tod am Berg
export const laneW = (n) => Math.min(1.9, 21 / n);
class Ochs extends Sim {
  lauf = true;
  maxT() { return 70; }
  init() { this.L = 26; const n = this.P.length; this.P.forEach((p, i) => { p.x = (i - (n - 1) / 2) * laneW(n); p.z = 0; p.f = Math.PI; p.lane = p.x; }); this.st = 0; this.tm = 2.5; }
  done() { const n = this.P.length, f = this.P.filter((p) => p.fin).length; return f >= n - 1 || (n > 5 && f >= Math.ceil(n * 0.6)); }
  update(dt, inp) {
    this.tm -= dt;
    if (this.tm <= 0) { this.st = (this.st + 1) % 3; this.tm = this.st === 0 ? 1 + this.rnd() * 2.6 : this.st === 1 ? 0.3 + this.rnd() * 0.3 : 1 + this.rnd() * 1; this.fx(['back', 'turn', 'look'][this.st], 0, 0); }
    for (const p of this.P) {
      if (p.fin) continue;
      const i = inp[p.id] || p.b, go = p.stun <= 0 && (i.y < -0.3 || i.a);
      const v = go ? 4.4 : 0; p.vz += (v - p.vz) * Math.min(1, 14 * dt); p.act = p.vz > 0.8 ? 0.1 : 0; p.x = p.lane; p.f = Math.PI;
      if (p.stun <= 0 && this.st === 2 && this.tm < 1.9 && p.vz > 1.4 && (p.seen = (p.seen || 0) + dt) > 0.1) { this.fx('zap', p.x, p.z, { p: p.i }); p.stun = 1.4; p.vz = 0; p.z = Math.min(0, p.z + 9); p.seen = 0; p.score = Math.round(-p.z); continue; }
      if (this.st !== 2) p.seen = 0;
      p.z -= p.vz * dt; p.score = Math.min(this.L, Math.round(-p.z));
      if (p.z <= -this.L) { p.fin = this.t; p.act = 0; this.fx('goal', p.x, p.z, { p: p.i }); }
    }
  }
  ext() { return [this.st, r2(this.tm)]; }
  key(p) { return p.fin ? 9000 - Math.round(p.fin * 10) : p.score; } show(id) { const p = this.by(id); return p.fin ? `im Ziel nach ${sek(p.fin)}` : `${p.score} von ${this.L} Metern`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return { x: 0, y: 0, a: 0, hit: 0 }; if (this.st !== b.s) { b.s = this.st; b.w = this.t + (this.st === 0 ? 0.15 + this.rnd() * 0.4 : this.rnd() * 0.45 + (this.rnd() < 0.14 ? 0.5 : 0)); b.go = !b.go2; } const want = this.st === 0; if (this.t > b.w) b.go2 = want; return { x: 0, y: b.go2 ? -1 : 0, a: 0, hit: 0 }; }
}
// 7 --- Heisse Bombe
class Bombe extends Sim {
  spawnR() { return 6; } maxT() { return 110; }
  init() { this.B = -1; this.tm = 0; this.imm = 0; this.give(); }
  give() { const l = this.live; const p = l[Math.floor(this.rnd() * l.length)]; this.P.forEach((q) => (q.hold = 0)); p.hold = 1; this.B = p.i; this.tm = this.P.length > 8 ? 4 + this.rnd() * 3 : 8 + this.rnd() * 4; this.imm = 0.6; }
  touch(p, q) { const h = p.hold ? p : q.hold ? q : null; if (!h || this.imm > 0) return; const o = h === p ? q : p; h.hold = 0; o.hold = 1; this.B = o.i; this.imm = 0.7; this.tm = Math.max(this.tm, 1.2); this.fx('pass', o.x, o.z, { p: o.i }); }
  update(dt, inp) {
    this.imm -= dt;
    for (const p of this.live) { this.move(p, inp[p.id] || p.b, dt, { speed: p.hold ? 6.9 : 6, dash: 13 }); this.round(p, 8.6); }
    this.collide(0.62); this.tm -= dt;
    if (this.tm <= 0) { const p = this.P[this.B]; if (p.alive) { this.fx('boom', p.x, p.z); this.kill(p, 'boom'); } if (this.live.length > 1) this.give(); else this.tm = 99; }
  }
  ext() { return [this.B, r2(this.tm)]; }
  think(p) { if (p.hold) { const [q, d] = this.near(p); return q ? { x: q.x + q.vx * 0.2, z: q.z + q.vz * 0.2, hit: d < 3.2 && this.rnd() < 0.5 } : {}; } const h = this.P[this.B], dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz) + 0.01; if (d > 6.5) return { x: p.x + (this.rnd() - 0.5) * 4, z: p.z + (this.rnd() - 0.5) * 4 }; return { x: p.x + dx / d * 3 - p.x * 0.35 + dz / d * 1.4, z: p.z + dz / d * 3 - p.z * 0.35 - dx / d * 1.4, hit: d < 2.2 && this.rnd() < 0.3 }; }
}
// 8 --- Nuggetfabrik
class Nugget extends Sim {
  pts = true;
  spawnR() { return 4; } maxT() { return 45; } done() { return false; }
  init() { this.H = []; this.n = 0; for (let i = 0; i < 9; i++) this.hen(); this.nt = 1; }
  hen() { const a = this.rnd() * TAU; this.H.push({ i: this.n++, x: Math.cos(a) * 7.8, z: Math.sin(a) * 7.8, a: this.rnd() * TAU, t: 0, g: this.rnd() < 0.15, by: null }); }
  shoved(q) { this.drop(q); }
  drop(q) { const h = this.H.find((h) => h.by === q.i); if (h) { h.by = null; q.hold = 0; h.t = 0.6; } }
  update(dt, inp) {
    this.nt -= dt; if (this.nt <= 0) { this.nt = 1; if (this.H.length < 13) this.hen(); }
    for (const p of this.P) {
      this.move(p, inp[p.id] || p.b, dt, { speed: p.hold ? 4.9 : 6.2, push: 10 }); this.round(p, 8.4);
      const r = Math.hypot(p.x, p.z);
      if (r < 1.75) { if (p.hold) { const h = this.H.find((h) => h.by === p.i); if (h) { const v = h.g ? 3 : 1; p.score += v; this.H = this.H.filter((x) => x !== h); this.fx('grind', p.x, p.z, { p: p.i, v }); } p.hold = 0; } p.x *= 1.75 / (r || 1); p.z *= 1.75 / (r || 1); }
      if (!p.hold && p.stun <= 0) for (const h of this.H) if (h.by === null && h.t <= 0 && Math.hypot(h.x - p.x, h.z - p.z) < 0.95) { h.by = p.i; p.hold = 1; this.fx('cluck', h.x, h.z, { p: p.i }); break; }
    }
    for (const h of this.H) {
      if (h.by !== null) { const p = this.P[h.by]; h.x = p.x; h.z = p.z; continue; }
      h.t -= dt; if (this.rnd() < dt * 1.5) h.a += (this.rnd() - 0.5) * 3;
      const [q, d] = this.near(h); let v = 1.6; if (q && d < 2.6) { h.a = Math.atan2(h.x - q.x, h.z - q.z) + (this.rnd() - 0.5); v = 3.9; }
      h.x += Math.sin(h.a) * v * dt; h.z += Math.cos(h.a) * v * dt; const r = Math.hypot(h.x, h.z); if (r > 8.2 || r < 2.3) { h.a = r > 8.2 ? Math.atan2(-h.x, -h.z) : Math.atan2(h.x, h.z); const k = clamp(r, 2.3, 8.2) / (r || 1); h.x *= k; h.z *= k; }
    }
    this.collide();
  }
  ext() { return this.H.map((h) => [h.i, r2(h.x), r2(h.z), r2(h.a % TAU), h.g ? 1 : 0, h.by === null ? -1 : h.by]); }
  wort(v) { return ein(v, 'Portion', 'Portionen'); }
  think(p) { if (p.hold) return { x: 0, z: 0 }; let b = null, m = 99; for (const h of this.H) if (h.by === null) { const d = Math.hypot(h.x - p.x, h.z - p.z) - (h.g ? 3 : 0); if (d < m) { m = d; b = h; } } const [q, d] = this.near(p, (q) => q.hold); if (q && d < 1.8 && this.rnd() < 0.35) return { x: q.x, z: q.z, hit: 1 }; return b ? { x: b.x, z: b.z } : { x: 4, z: 0 }; }
}
// 9 --- Gemetzel
export const ROCKS = [[-3.6, -3, 0.95], [3.6, 3, 0.95], [3.8, -3.4, 0.8], [-3.8, 3.4, 0.8], [0, 0, 1.15]];
class Arena extends Sim {
  pts = true;
  spawnR() { return 7; } maxT() { return 50; } done() { return false; }
  init() { this.B = []; this.n = 0; this.P.forEach((p) => { p.hp = 3; p.dead = 0; }); }
  update(dt, inp) {
    for (const p of this.P) {
      if (!p.alive) { p.dead -= dt; if (p.dead <= 0) { const a = this.rnd() * TAU; Object.assign(p, { alive: true, hp: 3, x: Math.cos(a) * 7.4, z: Math.sin(a) * 7.4, vx: 0, vz: 0, inv: 1.2 }); this.fx('spawn', p.x, p.z, { p: p.i }); } continue; }
      p.inv = Math.max(0, (p.inv || 0) - dt); const i = inp[p.id] || p.b;
      this.move(p, i, dt, { speed: 5.6 }); this.round(p, 8.6);
      for (const [x, z, r] of ROCKS) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = r + 0.5; if (d < m) { p.x = x + dx / (d || 1) * m; p.z = z + dz / (d || 1) * m; } }
      if ((i.hit || i.a) && p.cd <= 0) {
        p.cd = 0.42; p.act = 0.15; let f = p.f, best = 0.42; for (const q of this.live) if (q.tm !== p.tm) { const a = angd(f, Math.atan2(q.x - p.x, q.z - p.z)); if (Math.abs(a) < Math.abs(best) && Math.hypot(q.x - p.x, q.z - p.z) < 11) best = a; } if (Math.abs(best) < 0.42) f += best;
        p.f = f; this.B.push({ i: this.n++, o: p.i, x: p.x + Math.sin(f) * 0.8, z: p.z + Math.cos(f) * 0.8, vx: Math.sin(f) * 15, vz: Math.cos(f) * 15, l: 1 }); this.fx('shot', p.x, p.z, { p: p.i });
      }
    }
    this.collide();
    this.B = this.B.filter((b) => {
      b.x += b.vx * dt; b.z += b.vz * dt; b.l -= dt; if (b.l <= 0 || Math.hypot(b.x, b.z) > 9.4) return false;
      for (const [x, z, r] of ROCKS) if (Math.hypot(b.x - x, b.z - z) < r) { this.fx('spark', b.x, b.z); return false; }
      for (const p of this.live) if (p.tm !== this.P[b.o].tm && p.inv <= 0 && Math.hypot(b.x - p.x, b.z - p.z) < 0.68) { p.hp--; p.vx += b.vx * 0.3; p.vz += b.vz * 0.3; if (p.hp <= 0) { this.P[b.o].score++; p.alive = false; p.dead = 1.6; this.fx('die', p.x, p.z, { p: p.i, how: 'shot' }); } else this.fx('bleed', p.x, p.z, { p: p.i }); return false; }
      return true;
    });
  }
  ext() { return { b: this.B.map((b) => [b.i, r2(b.x), r2(b.z), r2(Math.atan2(b.vx, b.vz)), b.o]), h: this.P.map((p) => p.hp) }; }
  wort(v) { return ein(v, 'Abschuss', 'Abschüsse'); }
  think(p, b) { const [q, d] = this.near(p); if (!q) return { x: 0, z: 5 }; b.s = b.s || (this.rnd() < 0.5 ? 1 : -1); if (this.rnd() < 0.06) b.s *= -1; const dx = q.x - p.x, dz = q.z - p.z, shoot = d < 7 && p.cd <= 0 && this.rnd() < 0.4; if (shoot) return { x: q.x + (this.rnd() - 0.5) * d * 0.5, z: q.z + (this.rnd() - 0.5) * d * 0.5, hit: 1 }; return { x: p.x + (d > 5 ? dx : -dx * 0.3) + dz / d * 3 * b.s, z: p.z + (d > 5 ? dz : -dz * 0.3) - dx / d * 3 * b.s }; }
}
// 10 --- Fallbeil
/** Plätze der Fallbeile: ab 9 Personen in zwei Reihen */
export const fbPos = (i, n) => { const c = n > 8 ? Math.ceil(n / 2) : n, r = Math.floor(i / c); return [((i % c) - ((r ? n - c : c) - 1) / 2) * 2.1, r * 2.3, r * -4.4]; };
class Fallbeil extends Sim {
  pts = true; maxT() { return 90; }
  init() { const n = this.P.length; this.P.forEach((p, i) => { [p.x, p.y, p.z] = fbPos(i, n); p.f = 0; }); this.r = 0; this.next(); }
  next() { this.r++; this.ph = 0; this.tm = 0; this.T = 3 + this.rnd() * 6.5; this.fe = this.rnd() < 0.7 ? 1.4 + this.rnd() * (this.T - 2) : 99; this.P.forEach((p) => { p.hold = 1; p.at = null; p.alive = true; p.b.go = null; }); if (this.r > 1) this.fx('reset', 0, 0); }
  done() { return this.r === 3 && this.ph === 1 && this.tm > 2; }
  update(dt, inp) {
    this.tm += dt;
    if (this.ph === 0) {
      if (this.tm > this.fe) { this.fe = 99; this.fx('feint', 0, 0); }
      for (const p of this.P) if (p.hold && (inp[p.id] || p.b).hit) { p.hold = 0; p.at = this.tm; this.fx('out', p.x, p.z, { p: p.i }); }
      if (this.tm >= this.T) {
        this.ph = 1; this.tm = 0; this.fx('chop', 0, 0);
        for (const p of this.P) if (p.at !== null) p.score += this.P.length - this.P.filter((q) => q.at !== null && q.at > p.at).length;
        this.P.filter((p) => p.at === null).forEach((p) => { p.alive = false; this.fx('die', p.x, p.z + 0.6, { y: p.y, p: p.i, how: 'chop' }); });
      }
    } else if (this.tm > 2.8 && this.r < 3) this.next();
  }
  ext() { return [this.ph, r2(this.tm), this.r]; }
  botInput(id) { const p = this.by(id); if (this.t < 0 || !p.hold || this.ph) return { x: 0, y: 0, a: 0, hit: 0 }; if (p.b.go == null) p.b.go = 1.8 + this.rnd() * 6; return { x: 0, y: 0, a: 0, hit: this.tm > p.b.go || (Math.abs(this.tm - this.fe) < 0.02 && this.rnd() < 0.1) ? 1 : 0 }; }
}
export const SIMS = { boden: Boden, sumo: Sumo, saegen: Saegen, klavier: Klavier, sense: Sense, ochs: Ochs, bombe: Bombe, nugget: Nugget, arena: Arena, fallbeil: Fallbeil };
