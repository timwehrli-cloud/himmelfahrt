// Die dritte Ladung Minispiele: Quiz, Wörter, Operation und noch mehr Unfug. Reine Logik, läuft nur beim Host.
import { Sim, TAU, angd } from './sim.js'; import { rowPos } from './sim2.js';
import { QUIZ, SCHAETZ, WAHR, WOERTER, ZWILLINGE } from './fragen.js'; import { LAENDER } from './laender.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, { sin, cos, abs, hypot, atan2, PI, min, max, floor, round, sqrt } = Math;
const input = (inp, p) => inp[p.id] || p.b, NIX = { x: 0, y: 0, a: 0, hit: 0 };
export const mix = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Zufall aus einer Zahl, auf allen Geräten gleich */
export const hash = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };

// ---------- Rundenspiele: fragen, antworten, auflösen ----------
/** Phasen: 2 Vorspiel, 0 Antworten, 1 Auflösung. Eingaben kommen als i.v */
export class Runde extends Sim {
  pts = true; get N() { return 6; } get D() { return 9; } get R() { return 3.2; } get V() { return 0; } /** Zappelzeit zwischen letzter Antwort und Auflösung */ get Z() { return 1.2; } maxT() { return 400; } done() { return this.n >= this.N; }
  init() { this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, v: null, g: 0 }); }); this.n = -1; this.setup?.(); this.next(); }
  next() { if (++this.n >= this.N) return; this.f = this.frage(this.n); this.P.forEach((p) => { p.v = null; p.g = 0; p.at = 0; p.b.at = null; }); this.go(this.V ? 2 : 0, this.V || this.D); if (this.n) this.fx('neu', 0, 0); }
  go(s, d) { this.s = s; this.tm = this.d = d; }
  gilt(p, v) { return Number.isInteger(v) && v >= 0 && v < this.f.o.length; } get fest() { return true; }
  update(dt, inp) {
    if (this.n >= this.N) return; this.tm -= dt;
    if (this.s === 0) { for (const p of this.P) { const i = input(inp, p); if (i.v !== undefined && i.v !== null && (p.v === null || !this.fest) && this.gilt(p, i.v)) { if (p.v === null) this.fx('dabei', p.x, p.z, { p: p.i }); p.v = i.v; p.at = this.d - this.tm; } this.extra?.(p, i); } if (this.tm <= 0 || (this.fest && this.P.every((p) => p.v !== null) && this.tm > 0.5)) { if (this.tm > 0.5) this.tm = 0.5; if (this.tm <= 0) this.Z ? this.go(3, this.Z) : this.zeig(); } }
    else if (this.tm <= 0) { if (this.s === 2) this.go(0, this.D); else if (this.s === 3) this.zeig(); else this.next(); }
  }
  zeig() { this.go(1, this.R); this.wertung(); this.fx('aufl', 0, 0, { r: this.f.r }); }
  gib(p, g, gut) { p.g = g; p.score = max(0, p.score + g); this.fx(gut ? 'richtig' : 'falsch', p.x, p.z, { p: p.i, g }); }
  wertung() { for (const p of this.P) { const ok = p.v === this.f.r; this.gib(p, ok ? 10 + round(10 * max(0, 1 - p.at / this.D)) : 0, ok); } }
  ext() { const f = this.f; return { n: min(this.n, this.N - 1), N: this.N, q: f.q, o: f.o, s: this.s, t: r2(max(0, this.tm)), d: this.d, a: this.P.map((p) => (this.s === 1 ? p.v ?? -1 : p.v === null ? 0 : 1)), g: this.s === 1 ? this.P.map((p) => p.g) : 0, r: this.s === 1 ? f.r : -1 }; }
  key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b, o = { ...NIX }; if (this.t < 0 || this.s !== 0 || p.v !== null) return o; b.at ??= this.D * (0.12 + this.rnd() * 0.6); if (this.d - this.tm > b.at) o.v = this.rate(p); return o; }
  rate() { return this.rnd() < 0.5 ? this.f.r : floor(this.rnd() * this.f.o.length); }
}
export class Quiz extends Runde { get N() { return 7; } get D() { return 13; } frage(n) { this.L ??= mix(QUIZ.keys(), this.rnd); const o = mix([1, 2, 3, 4], this.rnd); return { q: this.L[n], o, r: o.indexOf(1) }; } }
const paar = new Map(); ZWILLINGE.forEach((z) => { const l = z.split(' '); l.forEach((c) => paar.set(c, new Set([...(paar.get(c) || []), ...l]))); });
const LEICHT = new Set('ch de at fr it es pt gb ie nl be dk no se fi is pl cz hu gr hr ua ru tr cn in jp kr th vn il sa eg ma za ng ke gh ar br ca cl co cu mx pe us uy au nz al ro bg rs jm qa sg my ph id ir iq pk lk et tn dz sn cm gb li mc mt cy lu'.split(' '));
class Flagge extends Runde {
  get N() { return 10; } get D() { return 8; } get R() { return 2.6; } get feld() { return 'f'; }
  frage(n) { const L = LAENDER.map((_, i) => i).filter((i) => LAENDER[i][this.feld]); this.L ??= mix(L.filter((i) => LEICHT.has(LAENDER[i].c)), this.rnd).slice(0, 7).concat(mix(L.filter((i) => !LEICHT.has(LAENDER[i].c)), this.rnd)).slice(0, this.N); const q = this.L[n], c = LAENDER[q], tw = paar.get(c.c) || new Set(), near = mix(L.filter((i) => i !== q && LAENDER[i].k === c.k && !tw.has(LAENDER[i].c)), this.rnd), o = mix([q, ...near.slice(0, 3)], this.rnd); for (const i of mix(L, this.rnd)) if (o.length < 4 && !o.includes(i)) o.push(i); return { q, o, r: o.indexOf(q) }; }
}
class Umriss extends Flagge { get N() { return 8; } get D() { return 10; } get feld() { return 'p'; } }
/** Schätzen: Der Regler zählt, bis die Zeit um ist */
class Schaetz extends Runde {
  get N() { return 5; } get D() { return 14; } get R() { return 4.4; } get fest() { return false; } gilt(p, v) { return Number.isFinite(v) && v >= this.f.o[0] && v <= this.f.o[1]; }
  frage(n) { this.L ??= mix(SCHAETZ.keys(), this.rnd); const q = this.L[n], s = SCHAETZ[q]; return { q, o: [s[2], s[3]], r: s[1] }; }
  wertung() { const f = this.f, w = f.o[1] - f.o[0], e = this.P.map((p) => (p.v === null ? 9 : abs(p.v - f.r) / w)), b = min(...e), m = max(...e); this.P.forEach((p, i) => { const g = e[i] > 1 ? 0 : max(0, round(15 * (1 - e[i] * 3))) + (e[i] === b ? 5 : 0); this.gib(p, g, e[i] === b); if (e[i] === m && m > b) this.fx('amboss', p.x, p.z, { p: p.i }); }); }
  ext() { const x = super.ext(); if (this.s === 1) x.a = this.P.map((p) => (p.v === null ? null : r2(p.v))); return x; }
  rate(p) { const f = this.f, w = f.o[1] - f.o[0]; return clamp(round(f.r + (this.rnd() + this.rnd() - 1) * w * 0.45), f.o[0], f.o[1]); }
}
/** Seelen zählen: erst zieht der Zug vorbei, dann raten alle */
class Zaehlen extends Schaetz { get N() { return 4; } get D() { return 7; } get R() { return 3.4; } get V() { return 6; } frage(n) { const c = 9 + n * 7 + floor(this.rnd() * 12); return { q: [c, floor(this.rnd() * 9999)], o: [0, 60], r: c }; } rate() { return clamp(round(this.f.r * (0.72 + this.rnd() * 0.56)), 0, 60); } }
/** Sense schlägt Tuch, Tuch schlägt Stein, Stein schlägt Sense */
class Schere extends Runde {
  get N() { return 7; } get D() { return 4.5; } get R() { return 2.8; } frage() { return { q: 0, o: [0, 1, 2], r: -1 }; } rate() { return floor(this.rnd() * 3); }
  wertung() { for (const p of this.P) { let w = 0, l = 0, n = 0; for (const q of this.P) if (q.tm !== p.tm) { n++; if (p.v === null) l++; else if (q.v === null || (p.v + 1) % 3 === q.v) w++; else if ((q.v + 1) % 3 === p.v) l++; } this.gib(p, round(10 * w / n), w > l || (w === l && w > 0)); if (l === n && n > 0) this.fx('amboss', p.x, p.z, { p: p.i }); } }
}
/** Herzstillstand: nach Gefühl bei der genannten Zeit drücken */
class Stopp extends Runde { get Z() { return 0; }
  get D() { return this.z + 3; }
  get N() { return 4; } get R() { return 3.4; } frage(n) { const z = [4, 7, 5, 9][n] + floor(this.rnd() * 10) / 10; this.z = z; return { q: z, o: [], r: z }; } gilt() { return false; }
  extra(p, i) { const e = this.d - this.tm; if (i.hit && p.v === null && e > 0.6) { p.v = r2(e); this.fx('dabei', p.x, p.z, { p: p.i }); } }
  wertung() { const e = this.P.map((p) => (p.v === null ? 9 : abs(p.v - this.f.r))), b = min(...e); this.P.forEach((p, i) => { this.gib(p, max(0, round(20 - e[i] * 16)) + (e[i] === b && b < 3 ? 5 : 0), e[i] < 0.5); if (e[i] > 1.4) this.fx('flimmer', p.x, p.z, { p: p.i }); }); }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || this.s !== 0 || p.v !== null) return NIX; b.at ??= this.f.r + (this.rnd() + this.rnd() - 1) * 1.6; return { ...NIX, hit: this.d - this.tm > b.at ? 1 : 0 }; }
}
/** Orgel des Grauens: Tonfolge nachspielen. Wer sich verspielt, brennt */
class Orgel extends Sim {
  maxT() { return 120; } init() { this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, k: 0 }); }); this.L = [0, 1, 2].map(() => floor(this.rnd() * 4)); this.s = 2; this.i = 0; this.tm = 0.7; }
  spiel() { this.s = 2; this.i = 0; this.tm = 0.8; this.L.push(floor(this.rnd() * 4)); }
  update(dt, inp) {
    this.tm -= dt; const n = this.L.length, st = max(0.26, 0.56 - n * 0.025);
    if (this.s === 2) { if (this.tm <= 0) { if (this.i < n) { this.fx('ton', 0, 0, { i: this.L[this.i++] }); this.tm = st; } else { this.s = 0; this.tm = this.d = 2.5 + n * 0.85; this.live.forEach((p) => { p.k = 0; p.b.nx = this.t + 0.5 + this.rnd() * 0.5; }); } } return; }
    if (this.s === 1) { if (this.tm <= 0) this.spiel(); return; }
    for (const p of this.live) { const v = input(inp, p).v; if (p.k >= n || !Number.isInteger(v) || v < 0 || v > 3) continue; if (v === this.L[p.k]) { p.k++; p.score = max(p.score, p.k); this.fx('taste', p.x, p.z, { p: p.i, i: v }); if (p.k === n) this.fx('fertig', p.x, p.z, { p: p.i }); } else { this.fx('miss', p.x, p.z, { p: p.i, i: v }); this.kill(p, 'burn'); } }
    if (this.tm <= 0) this.live.forEach((p) => p.k < n && this.kill(p, 'burn')); if (this.live.every((p) => p.k >= n)) { this.s = 1; this.tm = 0.9; }
  }
  ext() { return { s: this.s, n: this.L.length, i: this.i, t: r2(max(0, this.tm)), d: this.d || 1, k: this.P.map((p) => p.k) }; } show(id) { return `${this.by(id).score} Töne`; }
  botInput(id) { const p = this.by(id), b = p.b, n = this.L.length; if (this.t < 0 || !p.alive || this.s !== 0 || p.k >= n || this.t < b.nx) return NIX; b.nx = this.t + 0.3 + this.rnd() * 0.35; return { ...NIX, v: this.rnd() < 0.002 * n * n ? (this.L[p.k] + 1) % 4 : this.L[p.k] }; }
}
/** Letzte Worte: fünf Buchstaben, sechs Versuche. Alle bekommen dieselben Wörter */
export const pruefe = (w, z) => { const m = Array(5).fill(0), r = [...z]; for (let i = 0; i < 5; i++) if (w[i] === z[i]) { m[i] = 2; r[i] = 0; } for (let i = 0; i < 5; i++) if (!m[i]) { const j = r.indexOf(w[i]); if (j >= 0) { m[i] = 1; r[j] = 0; } } return m.join(''); };
class Wort extends Sim {
  pts = true; maxT() { return 110; } done() { return false; }
  init() { this.W = mix(WOERTER, this.rnd); this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, w: 0, n: 0, ok: 0 }); }); }
  update(dt, inp) {
    for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string' || p.cd > 0 || !/^[A-Z]{5}$/.test(v)) continue; p.cd = 0.4; const z = this.W[p.w], m = pruefe(v, z); p.n++; this.fx('wort', p.x, p.z, { p: p.i, w: v, m, n: p.n, i: p.w });
      if (m === '22222') { const g = 12 - p.n; p.score += g; p.ok++; this.fx('geloest', p.x, p.z, { p: p.i, g, w: z }); p.w++; p.n = 0; } else if (p.n >= 6) { this.fx('verloren', p.x, p.z, { p: p.i, w: z }); p.w++; p.n = 0; } }
  }
  ext() { return this.P.map((p) => [p.w, p.n, p.ok]); } key(p) { return p.score + p.n * 0.001; } show(id) { const o = this.by(id).ok; return o === 1 ? '1 Wort' : `${o} Wörter`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; b.nx ??= 4 + this.rnd() * 5; if (this.t < b.nx) return NIX; b.nx = this.t + 5 + this.rnd() * 6; return { ...NIX, v: this.rnd() < [0, 0.02, 0.12, 0.3, 0.4, 0.4][p.n] ? this.W[p.w] : this.W[(p.w + 17 + floor(this.rnd() * 200)) % this.W.length] }; }
}
/** Dr. med. Pfusch: Das Gerät jeder Person meldet den Stand als «entfernt:Stromschläge» */
class Op extends Sim {
  pts = true; maxT() { return 60; } done() { return false; } init() { this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, o: 0, z0: 0 }); }); }
  update(dt, inp) { for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string') continue; const [o, z] = v.split(':').map(Number); if (!(o >= 0 && z >= 0)) continue; if (o > p.o && o - p.o <= 3 && o < this.t * 1.6 + 1) { p.o = o; this.fx('raus', p.x, p.z, { p: p.i, n: o }); } if (z > p.z0 && z < 999) { p.z0 = z; p.stun = 0.5; this.fx('zapp', p.x, p.z, { p: p.i }); } p.score = max(0, p.o * 5 - p.z0 * 2); } }
  key(p) { return p.score; } show(id) { const p = this.by(id); return `${p.o} ${p.o === 1 ? 'Organ' : 'Organe'}`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; b.nx ??= 3 + this.rnd() * 3; if (this.t < b.nx) return NIX; b.nx = this.t + 2.4 + this.rnd() * 3.4; return { ...NIX, v: this.rnd() < 0.3 ? `${p.o}:${p.z0 + 1}` : `${p.o + 1}:${p.z0}` }; }
}
/** Höllendisco: Pfeile im Takt. Die Noten entstehen aus einer Zahl, gewertet wird auf dem eigenen Gerät */
export const noten = (seed) => { const L = []; let t = 2, k = 0, l = -1; while (t < 42) { const h = hash(seed + k * 7); let s = floor(hash(seed + k * 13 + 5) * 4); if (s === l && h < 0.6) s = (s + 1) % 4; L.push([r2(t), s]); l = s; k++; t += t < 10 ? 0.75 : t < 24 ? (h < 0.35 ? 0.375 : 0.75) : h < 0.6 ? 0.375 : 0.5; } return L; };
class Takt extends Sim {
  pts = true; maxT() { return 44; } done() { return false; } init() { this.seed = floor(this.rnd() * 1e6); this.max = noten(this.seed).length * 3; this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, c: 0 }); }); }
  update(dt, inp) { for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string') continue; const [s, c] = v.split(':').map(Number); if (!(s >= 0 && s <= this.max && s <= this.t * 9)) continue; if (s > p.score) p.act = 0.35; else if (c === 0) this.fx('patzer', p.x, p.z, { p: p.i }); p.score = max(p.score, s); p.c = c | 0; if (p.c && p.c % 10 === 0) this.fx('serie', p.x, p.z, { p: p.i, c: p.c }); } }
  ext() { return { q: this.seed, c: this.P.map((p) => p.c) }; } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; b.L ??= noten(this.seed); b.k ??= 0; b.g ??= 0.5 + this.rnd() * 0.4; if (b.k >= b.L.length || this.t < b.L[b.k][0]) return NIX; b.k++; const g = this.rnd() < b.g ? 3 : this.rnd() < 0.6 ? 2 : 0; b.c = g ? (b.c || 0) + 1 : 0; b.s = (b.s || 0) + g; return { ...NIX, v: `${b.s}:${b.c}` }; }
}
/** Henkersmahlzeit: nur essen, was geniessbar ist */
class Mahl extends Sim {
  pts = true; maxT() { return 42; } done() { return false; } init() { this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0, g: -1 }); }); this.n = 0; this.k = -1; this.tm = 0.8; }
  update(dt, inp) {
    this.tm -= dt; if (this.tm <= 0) { if (this.k >= 0) { this.k = -1; this.tm = 0.3 + this.rnd() * 0.75; } else { this.n++; const r = this.rnd(); this.k = r < 0.4 ? 2 : r < 0.52 ? 1 : 0; this.v = floor(this.rnd() * 3); this.d = this.tm = max(0.62, 1.35 - this.t * 0.018); this.fx('deckel', 0, 0, { i: this.k }); } }
    for (const p of this.P) { if (!input(inp, p).hit || p.stun > 0 || p.g === this.n + (this.k < 0 ? 0.5 : 0)) continue; if (this.k < 0) { p.g = this.n + 0.5; p.stun = 0.35; this.fx('leer', p.x, p.z, { p: p.i }); continue; } p.g = this.n; p.act = 0.3; if (this.k === 2) { p.score = max(0, p.score - 3); p.stun = 1.5; this.fx('kotz', p.x, p.z, { p: p.i }); } else { const g = (this.k ? 4 : 2) + (this.d - this.tm < 0.42 ? 1 : 0); p.score += g; this.fx('mampf', p.x, p.z, { p: p.i, g }); } }
  }
  ext() { return [this.k, this.n, this.v || 0, r2(max(0, this.tm))]; } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; if (b.n !== this.n) { b.n = this.n; b.r = this.t + 0.28 + this.rnd() * 0.5; b.ja = this.k === 2 ? this.rnd() < 0.14 : this.rnd() < 0.92; } if (this.k >= 0 && b.ja && this.t > b.r) { b.ja = 0; return { ...NIX, hit: 1 }; } return NIX; }
}

// ---------- Rennen, hauen, fallen ----------
/** Himmel oder Hölle: links wahr, rechts falsch. Unter der falschen Hälfte geht die Klappe auf */
export const WX = 9, WZ = 5.4;
class Wahr extends Sim {
  pts = true; maxT() { return 200; } done() { return this.n >= 7; }
  init() { this.L = mix(WAHR.keys(), this.rnd); this.n = -1; this.next(); }
  next() { if (++this.n >= 7) return; this.s = 0; this.d = this.tm = this.n ? 7 : 8; this.P.forEach((p, i) => { p.g = 0; if (!p.alive || !this.n) { p.alive = true; const a = i / this.P.length * TAU; Object.assign(p, { x: sin(a) * 1.4, z: cos(a) * 3, y: 0, vx: 0, vz: 0, stun: 0 }); } }); if (this.n) this.fx('neu', 0, 0); }
  update(dt, inp) {
    if (this.n >= 7) return; this.tm -= dt; for (const p of this.live) { this.move(p, input(inp, p), dt, { speed: 6.6, push: 11 }); this.box(p, WX - 0.5, WZ - 0.5); } this.collide(0.5);
    if (this.tm > 0) return; if (this.s === 1) return this.next(); this.s = 1; this.tm = 3.8; const w = WAHR[this.L[this.n]][1]; this.fx('klappe', 0, 0, { s: w ? 1 : -1 });
    for (const p of this.live) if ((p.x < 0) === !!w) { p.score++; p.g = 1; this.fx('coin', p.x, p.z, { p: p.i, v: 1 }); } else { p.alive = false; this.fx('die', p.x, p.z, { y: 0, p: p.i, how: 'fall' }); }
  }
  ext() { return { n: min(this.n, 6), N: 7, q: this.L[min(this.n, 6)], s: this.s, t: r2(max(0, this.tm)), d: this.d, w: [this.live.filter((p) => p.x < 0).length, this.live.filter((p) => p.x >= 0).length] }; }
  key(p) { return p.score; } show(id) { return `${this.by(id).score} von 7`; }
  think(p, b) { if (this.s) return {}; if (b.q !== this.n) { b.q = this.n; const w = WAHR[this.L[this.n]][1]; b.w = (this.rnd() < 0.62 ? w : 1 - w) ? -1 : 1; b.at = this.rnd() * 3; b.z = (this.rnd() - 0.5) * 8; b.xx = 2 + this.rnd() * 5; } if (this.d - this.tm < b.at) return { x: p.x + (this.rnd() - 0.5) * 3, z: p.z + (this.rnd() - 0.5) * 3 }; return { x: b.w * b.xx, z: b.z, hit: this.near(p)[1] < 1.4 && this.rnd() < 0.15 }; }
}
/** Darmverschluss: Jede Figur zieht ihren Darm hinter sich her. Nicht berühren */
export const DR = 9.6, darm = (t) => 3 + max(0, t) * 0.34;
class Schlange extends Sim {
  spawnR() { return 6.6; } maxT() { return 75; } init() { this.P.forEach((p) => { p.f = atan2(p.x, p.z) + PI / 2; p.T = []; p.e = 1; }); }
  frei(p, x, z) { const L = darm(this.t); let m = 9; m = min(m, DR - hypot(x, z)); for (const q of this.P) { if (!q.alive || (q !== p && q.tm === p.tm)) continue; const T = q.T; let d = 0; for (let i = T.length - 1; i > 0 && d < L; i--) { d += hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]); if (q === p && d < 1.7) continue; m = min(m, hypot(T[i][0] - x, T[i][1] - z)); } if (q !== p) m = min(m, hypot(q.x - x, q.z - z) - 0.2); } return m; }
  update(dt, inp) {
    const L = darm(this.t) + 1, v0 = 4 + min(1.4, this.t * 0.025);
    for (const p of this.live) { const i = input(inp, p), l = hypot(i.x, i.y); if (l > 0.25) { const d = angd(p.f, atan2(i.x, i.y)), k = 4.2 * dt; p.f += clamp(d, -k, k); } if (i.hit && p.cd <= 0) { p.cd = 2.6; p.act = 0.5; this.fx('dash', p.x, p.z, { p: p.i }); } const v = v0 * (p.act > 0 ? 1.9 : 1); p.x += sin(p.f) * v * dt; p.z += cos(p.f) * v * dt; const e = p.T.at(-1); if (!e || hypot(e[0] - p.x, e[1] - p.z) > 0.24) { p.T.push([p.x, p.z]); let d = 0; for (let j = p.T.length - 1; j > 0; j--) { d += hypot(p.T[j][0] - p.T[j - 1][0], p.T[j][1] - p.T[j - 1][1]); if (d > L) { p.T.splice(0, j - 1); break; } } } }
    const D = this.live.filter((p) => this.frei(p, p.x + sin(p.f) * 0.2, p.z + cos(p.f) * 0.2) < 0.42); D.forEach((p) => this.kill(p, 'boom'));
  }
  show(id) { const p = this.by(id); return p.alive ? 'überlebt' : `${floor(p.out)} Sekunden`; }
  botInput(id, dt) { const p = this.by(id), b = p.b; b.t -= dt; if (this.t < 0 || !p.alive) return NIX; if (b.t > 0) return { x: b.x, y: b.y, a: 0, hit: 0 }; b.t = 0.09 + this.rnd() * 0.08; let w = -1, bf = p.f; for (let k = -4; k <= 4; k++) { const f = p.f + k * 0.42; let s = 0; for (const r of [0.7, 1.5, 2.6]) { const m = this.frei(p, p.x + sin(f) * r, p.z + cos(f) * r); s += min(m, 1.5); if (m < 0.55) { s -= 3 / r; break; } } s += -abs(k) * 0.05 + this.rnd() * 0.25; if (s > w || w === -1) { w = s; bf = f; } } b.x = sin(bf); b.y = cos(bf); return { x: b.x, y: b.y, a: 0, hit: 0 }; }
}
/** Völkerball mit Schädeln. Drei Leben, der Boss hat mehr */
class Abwurf extends Sim {
  spawnR() { return this.mode === 'boss' ? 5.5 : 6.8; } maxT() { return 70; }
  init() {
    const n = this.P.length; this.P.forEach((p) => { p.hp = 3; p.hand = 0; }); if (this.mode === 'boss') { const b = this.B0; b.x = b.z = 0; b.hp = this.H = 5 + round((n - 1) * 3); }
    if (this.mode === 'seiten') { const T = [...new Set(this.P.map((p) => p.tm))].sort((a, b) => a - b); this.P.forEach((p) => (p.sd = T.indexOf(p.tm) % 2)); for (const s of [0, 1]) this.P.filter((p) => p.sd === s).forEach((p, i, m) => { p.x = (s ? 1 : -1) * (4 + (i % 2) * 2); p.z = (i - (m.length - 1) / 2) * min(2, 10 / m.length); p.f = s ? -PI / 2 : PI / 2; }); }
    const m = clamp(round(n * 0.8), 3, 11); this.S = [...Array(m)].map((_, i) => { const a = i / m * TAU + 0.3, r = this.mode === 'boss' ? 7 : 3; return { x: sin(a) * r, y: 0.35, z: cos(a) * r, vx: 0, vy: 0, vz: 0, s: 0, by: null }; });
  }
  done() { if (this.mode === 'boss') return !this.B0.alive || !this.crew.some((p) => p.alive); return super.done(); } bossWon() { return this.B0.alive; }
  update(dt, inp) {
    for (const p of this.live) { const i = input(inp, p), big = p.boss; this.move(p, { ...i, hit: 0 }, dt, { speed: big ? 6.1 : 5.7 }); this.round(p, 8.8); if (this.mode === 'seiten') p.x = p.sd ? max(0.5, p.x) : min(-0.5, p.x);
      if (i.hit && p.cd <= 0 && p.stun <= 0) { p.cd = 0.35; const s = this.S.find((q) => q.s === 2 && q.by === p.i); if (s) { let f = p.f, m = 0.6; for (const q of this.live) if (q.tm !== p.tm) { const d = angd(p.f, atan2(q.x - p.x, q.z - p.z)); if (abs(d) < m) { m = abs(d); f = p.f + d; } } p.f = f; Object.assign(s, { s: 1, x: p.x + sin(f) * 0.8, z: p.z + cos(f) * 0.8, y: big ? 1.6 : 1.1, vx: sin(f) * 15, vz: cos(f) * 15, vy: big ? 0.6 : 1.4 }); p.act = 0.25; this.fx('wurf', p.x, p.z, { p: p.i }); } } p.hold = this.S.some((q) => q.s === 2 && q.by === p.i); }
    if (this.mode === 'boss') { const P = this.P; this.P = this.crew; this.collide(0.5); this.P = P; } else this.collide(0.5);
    for (const s of this.S) {
      if (s.s === 2) { const p = this.P[s.by]; if (!p.alive) { s.s = 0; s.y = 0.35; continue; } s.x = p.x; s.z = p.z; s.y = p.boss ? 3.2 : 2; continue; }
      s.vy -= (s.s === 1 ? 5 : 22) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < 0.35) { s.y = 0.35; s.vy = abs(s.vy) > 2 ? -s.vy * 0.4 : 0; if (s.s === 1) s.s = 0; s.vx *= 1 - 2.4 * dt; s.vz *= 1 - 2.4 * dt; } const r = hypot(s.x, s.z); if (r > 9) { const nx = s.x / r, nz = s.z / r, v = s.vx * nx + s.vz * nz; if (v > 0) { s.vx -= 1.6 * v * nx; s.vz -= 1.6 * v * nz; } s.x = nx * 9; s.z = nz * 9; s.s = 0; }
      for (const p of this.live) { const R = p.boss ? 1.35 : 0.85, d = hypot(p.x - s.x, p.z - s.z); if (d > R || s.y > (p.boss ? 3 : 1.9)) continue; if (s.s === 1) { const by = this.P[s.by]; if (by.tm === p.tm || p.inv > this.t) continue; p.hp--; p.inv = this.t + 0.7; p.stun = p.boss ? 0.12 : 0.4; p.vx = s.vx * 0.35; p.vz = s.vz * 0.35; s.s = 0; s.vx *= -0.25; s.vz *= -0.25; s.vy = 4; by.score++; this.fx('bleed', p.x, p.z, { p: p.i }); if (p.hp <= 0) this.kill(p, 'boom'); break; } if (s.s === 0 && !p.hold && p.stun <= 0 && abs(s.vx) + abs(s.vz) < 7) { s.s = 2; s.by = p.i; p.hold = 1; this.fx('heb', p.x, p.z, { p: p.i }); break; } }
    }
  }
  key(p) { return p.alive ? 1e6 + p.hp : p.out; } ext() { return { s: this.S.map((s) => [r2(s.x), r2(s.y), r2(s.z)]), hp: this.P.map((p) => max(0, p.hp)), H: this.H || 0 }; } show(id) { const p = this.by(id); return p.boss ? 'Boss' : p.alive ? 'überlebt' : `${p.score} Treffer`; }
  think(p, b) { const [q, d] = this.near(p); let ax = 0, az = 0; for (const s of this.S) if (s.s === 1 && this.P[s.by].tm !== p.tm) { const dx = p.x - s.x, dz = p.z - s.z, e = hypot(dx, dz); if (e < 6 && s.vx * dx + s.vz * dz > 0) { const c = s.vx * dz - s.vz * dx > 0 ? 1 : -1; ax = -s.vz / 5 * c; az = s.vx / 5 * c; } } if ((ax || az) && this.rnd() < (p.boss ? 0.45 : 0.6)) return { x: p.x + ax, z: p.z + az }; if (p.hold && q) { b.ang = angd(p.f, atan2(q.x - p.x, q.z - p.z)); return { x: p.x + (q.x - p.x) * (d > 5 ? 1 : 0.2) + (this.rnd() - 0.5), z: p.z + (q.z - p.z) * (d > 5 ? 1 : 0.2) + (this.rnd() - 0.5), hit: abs(b.ang) < 0.5 && d < 7.5 && this.rnd() < (p.boss ? 0.5 : 0.2) }; } let m = 99, g = null; for (const s of this.S) if (s.s === 0 && (this.mode !== 'seiten' || (s.x > 0) === !!p.sd)) { const e = hypot(s.x - p.x, s.z - p.z); if (e < m) { m = e; g = s; } } return g ? { x: g.x, z: g.z } : { x: p.x * 0.6 + (this.rnd() - 0.5) * 6, z: p.z * 0.6 + (this.rnd() - 0.5) * 6 }; }
}
/** Autobahn zur Hölle: Leichenwagen auf sechs Spuren, die Fahrzeuge ergeben sich allein aus der Zeit */
export const SPUR = [-4.5, -1.5, 1.5, 4.5].map((z, i) => ({ z, v: [5.4, -6.8, 4.6, -5.6][i], g: [8.4, 10.5, 7.6, 9][i], o: i * 2.7 })), SX = 10;
export const autos = (l, t) => { const o = [], v = l.v * (1 + max(0, t) * 0.006), n = Math.ceil(28 / l.g), W = n * l.g; for (let i = 0; i < n; i++) { let x = (l.o + i * l.g + v * t) % W; if (x < 0) x += W; o.push(x - W / 2); } return o; };
class Strasse extends Sim {
  pts = true; maxT() { return 50; } done() { return false; } init() { const n = this.P.length; this.P.forEach((p, i) => Object.assign(p, { x: (i - (n - 1) / 2) * min(1.6, 16 / n), z: 7.4, f: PI, s: 1, weg: 0 })); }
  update(dt, inp) {
    for (const p of this.P) { if (p.weg > 0) { p.weg -= dt; if (p.weg <= 0) { p.z = p.s * 7.4; p.vx = p.vz = 0; } else continue; } this.move(p, input(inp, p), dt, { speed: 5.4, dash: 13 }); this.box(p, SX - 0.6, 7.9); if (p.z * p.s < -6.7) { p.s *= -1; p.score++; this.fx('coin', p.x, p.z, { p: p.i, v: 1 }); }
      for (const l of SPUR) if (abs(p.z - l.z) < 0.85) for (const x of autos(l, this.t)) if (abs(p.x - x) < 1.55) { this.fx('platt', p.x, p.z, { p: p.i, d: Math.sign(l.v) }); p.weg = 1.5; break; } }
    const L = this.P; this.P = L.filter((p) => p.weg <= 0); this.collide(0.45); this.P = L;
  }
  ext() { return this.P.map((p) => (p.weg > 0 ? 1 : 0)); } key(p) { return p.score; } show(id) { return `${this.by(id).score}-mal drüben`; }
  think(p, b) { b.t = 0.035; const d = -p.s, l = SPUR.filter((s) => (s.z - p.z) * d > 0.75).sort((a, c) => (a.z - c.z) * d)[0], go = { x: p.x, z: p.z + d * 3 }; if (!l) return go; const e = (l.z - p.z) * d; if (e > 1.7) return go; b.t = 0.03; const bad = [0.06, 0.18, 0.3, 0.42, 0.54].some((q) => autos(l, this.t + q).some((x) => abs(x - p.x) < 1.85)); return bad && this.rnd() > 0.006 ? { x: p.x, z: p.z } : { ...go, hit: this.rnd() < 0.1 }; }
}
/** Menschliche Kanonenkugel: erst Winkel, dann Kraft. Drei Schüsse, der weiteste zählt */
export const KM = 0.17, KX = -9, kw = (p) => 0.2 + (0.5 + 0.5 * sin(p)) * 1.15, kk = (p) => 0.5 + 0.5 * sin(p);
class Kanone extends Sim {
  maxT() { return 45; } done() { return this.P.every((p) => p.n >= 3); } init() { const n = this.P.length; this.wind = round((this.rnd() - 0.5) * 12); this.P.forEach((p, i) => Object.assign(p, { x: KX, z: (i - (n - 1) / 2) * min(2, 11 / n), f: PI / 2, st: 0, ph: this.rnd() * TAU, n: 0, d: 0, w: 0, k: 0, z0: 0 })); }
  update(dt, inp) {
    for (const p of this.P) { if (p.n >= 3) continue; if (p.st < 2) { p.ph += dt * (p.st ? 4.6 : 3); if (input(inp, p).hit && p.cd <= 0) { p.cd = 0.25; if (p.st === 0) { p.w = kw(p.ph); p.st = 1; p.ph = -PI / 2; this.fx('klick', p.x, p.z, { p: p.i }); } else { p.k = kk(p.ph); p.st = 2; const v = 9 + p.k * 23; p.X = 0; p.Y = 1.5; p.u = v * cos(p.w); p.w2 = v * sin(p.w); this.fx('schuss', p.x, p.z, { p: p.i }); } } }
      else if (p.st === 2) { p.u += this.wind * 0.12 * dt; p.w2 -= 9.8 * dt; const q = dt * 1.6; p.X += p.u * q; p.Y += p.w2 * q; p.w2 -= 9.8 * dt * 0.6; p.x = KX + p.X * KM; p.y = max(0, p.Y * KM * 1.1); p.air = true; if (p.Y <= 0) { p.st = 3; p.air = false; p.y = 0; p.rt = 1.4; const m = max(0, round(p.X)); p.d = m; p.score = max(p.score, m); this.fx('klatsch', p.x, p.z, { p: p.i, m }); } }
      else { p.rt -= dt; if (p.rt <= 0) { p.n++; p.st = 0; p.x = KX; p.ph = this.rnd() * TAU; p.cd = 0.3; } } }
  }
  ext() { return { w: this.wind, k: this.P.map((p) => [p.st, r2(p.st === 0 ? kw(p.ph) : p.w), r2(p.st === 1 ? kk(p.ph) : p.k), p.n]) }; } key(p) { return p.score; } pts = true; show(id) { return `${this.by(id).score} m`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || p.st > 1 || p.n > 2 || p.cd > 0) return NIX; if (b.q !== p.st + p.n * 2) { b.q = p.st + p.n * 2; b.e = p.st ? 0.72 + this.rnd() * 0.24 : 0.78 + (this.rnd() + this.rnd() - 1) * 0.35; b.w = this.t + 0.3 + this.rnd(); } const v = p.st ? kk(p.ph) : kw(p.ph); return { ...NIX, hit: this.t > b.w && abs(v - b.e) < 0.07 ? 1 : 0 }; }
}
/** Blähungen: aufblasen, solange man sich traut. Der Knall kommt für alle gleich */
class Ballon extends Sim {
  pts = true; maxT() { return 90; } done() { return this.n >= 5; } init() { this.P.forEach((p, i) => { const [x, z] = rowPos(i, this.P.length); Object.assign(p, { x, z, f: 0 }); }); this.n = -1; this.next(); }
  next() { if (++this.n >= 5) return; this.s = 0; this.tm = 6.2; this.g = 0; this.k = 0.22 + this.rnd() * 0.78; this.P.forEach((p) => { p.alive = true; p.sz = 0; p.fr = 0; p.b.z = null; }); }
  update(dt, inp) {
    if (this.n >= 5) return; this.tm -= dt; if (this.s === 1) { if (this.tm <= 0) this.next(); return; } if (this.tm > 5.4) return; this.g = min(1, this.g + dt * 0.21);
    for (const p of this.P) if (p.alive && !p.fr) { const a = input(inp, p).a; if (a) { p.sz = this.g; p.los = 1; if (this.g >= this.k) { p.alive = false; this.fx('die', p.x, p.z, { y: 0, p: p.i, how: 'boom' }); } } else if (p.sz > 0 || this.g > 0.14) { p.fr = 1; const g = round(p.sz * 20); p.score += g; this.fx('furz', p.x, p.z, { p: p.i, g }); } }
    if (this.P.every((p) => !p.alive || p.fr) || this.g >= 1) { this.P.forEach((p) => { if (p.alive && !p.fr) { p.fr = 1; p.score += 20; this.fx('furz', p.x, p.z, { p: p.i, g: 20 }); } }); this.s = 1; this.tm = 1.8; }
  }
  ext() { return { n: min(4, this.n), g: r2(this.g), z: this.P.map((p) => (p.fr ? 0 : r2(p.sz))), s: this.s, k: this.s ? r2(this.k) : 0 }; } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || this.s) return NIX; b.z ??= 0.25 + this.rnd() * 0.5; return { ...NIX, a: this.g < b.z ? 1 : 0 }; }
}
/** Grabräuber: buddeln. Gold glitzert ab und zu durch die Erde */
export const GX = 9, GZ = 6, GD = 1.95, gpos = (i) => [(i % GX - (GX - 1) / 2) * GD, (floor(i / GX) - (GZ - 1) / 2) * GD * 0.95];
class Grab extends Sim {
  pts = true; maxT() { return 48; } done() { return this.F.every((f) => f.o); }
  init() { const L = mix([...Array(6).fill(5), ...Array(15).fill(2), ...Array(17).fill(1), ...Array(9).fill(9), ...Array(7).fill(0)], this.rnd); this.F = L.map((k) => ({ k, o: 0, d: 0 })); const n = this.P.length; this.P.forEach((p, i) => { p.x = (i - (n - 1) / 2) * min(2, 17 / n); p.z = 6.1; p.f = PI; }); this.gl = 0.2; this.need = 4 + round(n / 3); }
  update(dt, inp) {
    this.gl -= dt; if (this.gl <= 0) { this.gl = 8; const L = this.F.map((f, i) => (f.k === 5 && !f.o ? i : -1)).filter((i) => i >= 0); this.fx('glanz', 0, 0, { L: mix(L, this.rnd).slice(0, 3) }); }
    for (const p of this.P) { const i = input(inp, p); this.move(p, { ...i, hit: 0 }, dt, { speed: 6 }); this.box(p, 9.2, 6.6); if (!i.hit || p.cd > 0 || p.stun > 0) continue; p.cd = 0.16; p.act = 0.2; let m = 1.15, g = -1; this.F.forEach((f, j) => { const [x, z] = gpos(j), d = hypot(p.x - x, p.z - z); if (d < m) { m = d; g = j; } }); if (g < 0) continue; const f = this.F[g], [x, z] = gpos(g); if (f.o) { this.fx('leer', p.x, p.z, { p: p.i }); continue; } f.d++; this.fx('grab', x, z, { p: p.i, n: f.d }); if (f.d < this.need) continue; f.o = 1; if (f.k === 9) { p.stun = 1.6; p.score = max(0, p.score - 1); this.fx('zombie', x, z, { p: p.i, i: g }); } else { p.score += f.k; this.fx('fund', x, z, { p: p.i, i: g, v: f.k }); } }
    this.collide(0.45);
  }
  ext() { return this.F.map((f) => (f.o ? f.k : f.d ? 'abc'[min(2, floor(f.d / this.need * 3))] : '.')).join(''); } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  think(p, b) { if (b.g === undefined || this.F[b.g].o || this.rnd() < 0.01) { let m = 1e9; b.g = 0; this.F.forEach((f, i) => { if (f.o) return; const [x, z] = gpos(i), d = hypot(p.x - x, p.z - z) - (f.k === 5 ? 1.6 : 0) + this.rnd() * 3; if (d < m) { m = d; b.g = i; } }); } const [x, z] = gpos(b.g), d = hypot(p.x - x, p.z - z); return d < 0.8 ? { hit: this.rnd() < 0.75 } : { x, z: z }; }
}
/** Zerbrechlich: Glasplatten über dem Abgrund, nur manche halten */
/** Zwischen den Reihen liegt ein sicherer Steg */
export const steg = (x) => { const f = x / GW + GN / 2; return f - Math.floor(f) < 0.4; };
export const GN = 11, GW = 1.6, GC = 2.1, gx = (r) => (r - (GN - 1) / 2) * GW;
class Glas extends Sim {
  maxT() { return 60; } done() { return this.P.every((p) => p.fin) || (this.P.some((p) => p.fin) && this.t > this.f1 + 14); }
  init() { this.G = [...Array(GN)].map((_, r) => { const o = mix([0, 1, 2], this.rnd), k = r % 3 === 1 ? 2 : 1; return [0, 1, 2].map((c) => (o.indexOf(c) < k ? 1 : 0)); }); this.B = this.G.map(() => [0, 0, 0]); this.P.forEach((p, i) => { this.start(p, i); p.best = 0; }); this.fn = 0; }
  start(p, i = p.i) { Object.assign(p, { x: -10.4 - (i % 3) * 0.75, z: (i % 6 - 2.5) * 1.0, y: 0, vx: 0, vy: 0, vz: 0, f: PI / 2, air: false }); }
  ground(x, z) { if (x < -GN * GW / 2 || x > GN * GW / 2) return abs(z) < 3.6 && abs(x) < 13 ? 0 : -60; if (abs(z) > GC * 1.5 + 0.1) return -60; const r = clamp(floor(x / GW + GN / 2), 0, GN - 1), c = clamp(floor(z / GC + 1.5), 0, 2); return this.B[r][c] > 0 && !steg(x) ? -60 : 0; }
  update(dt, inp) {
    this.B.forEach((b) => b.forEach((v, c) => (b[c] = max(0, v - dt))));
    for (const p of this.P) { if (p.weg > 0) { p.weg -= dt; if (p.weg <= 0) { p.alive = true; this.start(p); } continue; } this.move(p, input(inp, p), dt, { speed: p.fin ? 3 : 5.2, push: 10 }); if (p.y < -5) { p.alive = false; p.weg = 1; this.fx('die', p.x, p.z, { y: r2(p.y), p: p.i, how: 'fall' }); continue; } p.x = clamp(p.x, p.fin ? 9.6 : -12.6, 12.4); if (p.x > 9.2 && !p.fin && !p.air) { p.fin = 1; p.out = this.t; p.score = ++this.fn; this.f1 ??= this.t; this.fx('ziel', p.x, p.z, { p: p.i, n: p.score }); } if (p.fin) p.z = clamp(p.z, -3.2, 3.2);
      if (!p.air && !p.fin && abs(p.x) < GN * GW / 2) { const r = clamp(floor(p.x / GW + GN / 2), 0, GN - 1), c = clamp(floor(p.z / GC + 1.5), 0, 2); p.best = max(p.best, r); if (!steg(p.x) && !this.G[r][c] && this.B[r][c] <= 0) { this.B[r][c] = 5; this.fx('klirr', gx(r), (c - 1) * GC, { p: p.i, r, c }); } } }
    this.collide(0.42);
  }
  key(p) { return p.fin ? 1e4 - p.out : p.best; } ext() { return this.B.map((b) => b.map((v) => (v > 0 ? 1 : 0)).join('')).join(''); } show(id) { const p = this.by(id); return p.fin ? `${floor(p.out)} Sekunden` : `${p.best + 1}. Reihe`; }
  think(p, b) { if (p.fin) return {}; const f = p.x / GW + GN / 2, r = floor(f); if (f >= GN) return { x: 11, z: p.z }; if (f < 0) return { x: -8.55, z: p.z * 0.7 }; if (b.r !== r || (this.B[r][b.c] > 0 && steg(p.x))) { b.r = r; const know = this.rnd() < 0.5, L = [0, 1, 2].filter((c) => this.B[r][c] <= 0 && (!know || this.G[r][c])); b.c = L.length ? L[floor(this.rnd() * L.length)] : 1; b.w = this.t + this.rnd() * 0.8; } const z = (b.c - 1) * GC, x0 = gx(r) - GW * 0.32; if (steg(p.x) && (abs(p.z - z) > 0.6 || this.t < b.w)) return { x: x0, z: abs(p.z - z) > 0.5 ? z : p.z }; return { x: p.x + 2, z: p.z, hit: this.near(p)[1] < 1.5 && this.rnd() < 0.05 }; }
}
/** Sauritt: Hindernisse kommen entgegen, hinten wartet der Fleischwolf */
export const RW = 9, RZ = 7.4;
class Rodeln extends Sim {
  maxT() { return 65; } init() { const n = this.P.length; this.P.forEach((p, i) => Object.assign(p, { x: (i - (n - 1) / 2) * min(2, 16 / n), z: -0.5 + (i % 2) * 1.4, f: PI })); this.O = []; this.nt = 0.5; this.id = 0; this.v = 9; }
  update(dt, inp) {
    this.v = 9 + min(9, this.t * 0.17); this.nt -= dt; if (this.nt <= 0) { const h = min(1, this.t / 40), r = this.rnd(), z = -34; if (r < 0.34) { const w = 3.4 + h * 3; this.O.push({ i: this.id++, k: 0, x: (this.rnd() - 0.5) * (2 * RW - w), z, w: w / 2 }); if (h > 0.4) this.O.push({ i: this.id++, k: 1, x: (this.rnd() - 0.5) * 2 * RW, z: z - 3, w: 0.95 }); } else if (r < 0.48) this.O.push({ i: this.id++, k: 0, x: 0, z, w: RW }); else { const m = 2 + floor(this.rnd() * (2 + h * 3)); for (let j = 0; j < m; j++) this.O.push({ i: this.id++, k: 1, x: (this.rnd() - 0.5) * 2 * RW, z: z - this.rnd() * 3, w: 0.95 }); } this.nt = 1.15 - h * 0.45; }
    for (const o of this.O) o.z += this.v * dt; this.O = this.O.filter((o) => o.z < 12);
    for (const p of this.live) { const i = input(inp, p); this.move(p, { x: i.x, y: 0, hit: i.hit }, dt, { speed: 7, jump: 9.2 }); p.f = PI - i.x * 0.45; p.vz = 0; p.x = clamp(p.x, -RW + 0.4, RW - 0.4); if (p.inv > this.t) { p.z += 6.4 * dt; } else p.z = max(-1.5, p.z - 0.42 * dt); for (const o of this.O) if (!(p.inv > this.t) && abs(o.z - p.z) < 0.75 && abs(o.x - p.x) < o.w + 0.35 && p.y < (o.k ? 1.5 : 0.75)) { p.inv = this.t + 0.5; p.stun = 0.4; this.fx('rumms', p.x, p.z, { p: p.i, k: o.k }); } if (p.z > RZ) this.kill(p, 'mix'); }
    this.collide(0.5); for (const p of this.live) p.z = clamp(p.z, -1.6, RZ + 0.3);
  }
  ext() { return [r2(this.v), this.O.map((o) => [o.i, o.k, r2(o.x), r2(o.z), r2(o.w)])]; } show(id) { const p = this.by(id); return p.alive ? 'überlebt' : `${floor(p.out)} Sekunden`; }
  think(p, b) { b.t = 0.07; const L = this.O.filter((o) => o.z < p.z && p.z - o.z < this.v * 0.95 && abs(o.x - p.x) < o.w + 0.6).sort((a, c) => c.z - a.z), o = L[0]; if (!o) return { x: p.x + (abs(p.x) > 6 ? -p.x * 0.1 : 0), z: p.z }; const T = (p.z - o.z) / this.v; if (o.k === 0 && o.w > 2) return { x: p.x, z: p.z, hit: T < 0.3 && T > 0.1 && this.rnd() < 0.8 }; return { x: p.x + (p.x > o.x ? 3 : -3), z: p.z, hit: T < 0.2 && this.rnd() < 0.2 }; }
}
/** Teufelsjagd: Fadenkreuz lenken, Teufel treffen, Engel schonen. p.z ist hier die Höhe */
export const JX = 9.4, JY = 8.6;
class Jagd extends Sim {
  pts = true; maxT() { return 45; } done() { return false; } init() { const n = this.P.length; this.P.forEach((p, i) => { p.x = (i - (n - 1) / 2) * min(2, 16 / n); p.z = 4 + (i % 2); }); this.Z = []; this.nt = 0; this.id = 0; }
  update(dt, inp) {
    this.nt -= dt; const m = 5 + min(9, this.P.length); if (this.nt <= 0 && this.Z.length < m) { this.nt = max(0.16, 0.75 - this.P.length * 0.05); const r = this.rnd(), k = r < 0.1 ? 3 : r < 0.32 ? -2 : 1, d = this.rnd() < 0.5 ? 1 : -1; this.Z.push({ i: this.id++, k, x: -d * (JX + 1.4), y: 1.6 + this.rnd() * 6, v: d * (k === 3 ? 7 : 2.4 + this.rnd() * 2.6), a: 0.3 + this.rnd() * 1.1, f: 1 + this.rnd() * 2, t: this.rnd() * 6 }); }
    for (const z of this.Z) { z.x += z.v * dt; z.t += dt; z.Y = clamp(z.y + sin(z.t * z.f) * z.a, 0.8, JY); } this.Z = this.Z.filter((z) => abs(z.x) < JX + 1.6);
    for (const p of this.P) { const i = input(inp, p); if (p.stun <= 0) { p.vx += (i.x * 9.5 - p.vx) * min(1, dt * 14); p.vz += (-i.y * 9.5 - p.vz) * min(1, dt * 14); p.x = clamp(p.x + p.vx * dt, -JX, JX); p.z = clamp(p.z + p.vz * dt, 0.4, JY + 0.4); } if (!i.hit || p.cd > 0 || p.stun > 0) continue; p.cd = 0.32; p.act = 0.15; let g = null, d = 0.95; for (const z of this.Z) { const e = hypot(z.x - p.x, z.Y - p.z); if (e < d) { d = e; g = z; } } if (!g) { this.fx('peng', p.x, p.z, { p: p.i }); continue; } this.Z = this.Z.filter((z) => z !== g); p.score = max(0, p.score + g.k); if (g.k < 0) p.stun = 0.9; this.fx('treff', g.x, g.Y, { p: p.i, v: g.k }); }
  }
  ext() { return this.Z.map((z) => [z.i, z.k, r2(z.x), r2(z.Y ?? z.y), z.v > 0 ? 1 : -1]); } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id, dt) { const p = this.by(id), b = p.b; b.t -= dt; if (this.t < 0) return NIX; if (b.t > 0) return { x: b.x, y: b.y, a: 0, hit: 0 }; b.t = 0.1 + this.rnd() * 0.12; let g = null, m = 99; for (const z of this.Z) if (z.k > 0) { const d = hypot(z.x + z.v * 0.3 - p.x, z.Y - p.z) - z.k; if (d < m) { m = d; g = z; } } if (!g) { b.x = b.y = 0; return NIX; } const dx = g.x + g.v * 0.15 - p.x, dy = g.Y - p.z, d = hypot(dx, dy); b.x = dx / max(1, d); b.y = -dy / max(1, d); return { x: b.x, y: b.y, a: 0, hit: d < 0.8 && this.rnd() < 0.55 ? 1 : 0 }; }
}
/** Seiltanz: links und rechts ausgleichen, Böen treffen alle */
class Seiltanz extends Sim {
  maxT() { return 70; } init() { const n = this.P.length; this.P.forEach((p, i) => { p.x = (i - (n - 1) / 2) * min(2.1, 17 / n); p.z = 0; p.f = 0; p.th = (this.rnd() - 0.5) * 0.1; p.om = 0; }); this.w = 0; this.wt = 3; this.W = 0; }
  update(dt, inp) { const h = this.t / 40; this.wt -= dt; if (this.wt <= 0) { if (this.W) { this.W = 0; this.wt = max(0.9, 2.6 - h * 1.6) + this.rnd(); } else { this.W = (this.rnd() < 0.5 ? -1 : 1) * (1.1 + h * 1.7); this.wt = 0.7 + this.rnd() * 0.5; this.fx('boe', 0, 0, { d: Math.sign(this.W) }); } } this.w += (this.W - this.w) * min(1, dt * 6);
    for (const p of this.live) { const i = input(inp, p); p.om += (p.th * (3 + h * 2.4) + this.w + (hash(floor(this.t * 3) * 31 + p.i * 7) - 0.5) * (1.4 + h * 1.6) - i.x * -6.2) * dt; p.om *= 1 - 0.7 * dt; p.th += p.om * dt; if (abs(p.th) > 0.95) { p.x += Math.sign(p.th) * 0.5; this.kill(p, 'fall'); } } }
  ext() { return { th: this.P.map((p) => r2(p.th)), w: r2(this.w) }; } show(id) { const p = this.by(id); return p.alive ? 'steht noch' : `${floor(p.out)} Sekunden`; }
  botInput(id, dt) { const p = this.by(id), b = p.b; b.t -= dt; if (this.t < 0 || !p.alive) return NIX; if (b.t <= 0) { b.g ??= 0.13 + this.rnd() * 0.1; b.t = b.g + this.rnd() * b.g; const e = p.th + p.om * 0.42 + (this.rnd() - 0.5) * 0.14; b.x = abs(e) < 0.05 ? 0 : clamp(-e * 5, -1, 1); } return { x: b.x, y: 0, a: 0, hit: 0 }; }
}
/** Fresssack: Häppchen fressen, wachsen, die Kleinen fressen */
export const FP = (n) => [(hash(n * 3 + 1) - 0.5) * 18.4, (hash(n * 3 + 2) - 0.5) * 12.8, hash(n * 3 + 3) < 0.12 ? 3 : 1], FX = 9.6, FZ = 6.8, fr = (m) => 0.62 * sqrt(m / 10);
class Fress extends Sim {
  pts = true; maxT() { return 50; } done() { return false; } init() { this.id = 40; this.F = [...Array(40).keys()]; const n = this.P.length; this.P.forEach((p, i) => { const a = i / n * TAU; p.x = sin(a) * 8; p.z = cos(a) * 5.4; p.m = 10; p.score = 10; p.weg = 0; }); }
  update(dt, inp) {
    for (const p of this.P) { if (p.weg > 0) { p.weg -= dt; if (p.weg <= 0) { p.alive = true; p.m = 10; p.inv = this.t + 1.5; [p.x, p.z] = FP(++this.id * 7); p.vx = p.vz = 0; } continue; } const i = input(inp, p), s = sqrt(p.m / 10); this.move(p, i, dt, { speed: 6.4 / s ** 0.75, dash: p.m > 12 ? 14 / s ** 0.5 : 0 }); if (p.act >= 0.2 && i.hit) p.m = max(10, p.m * 0.92); this.box(p, FX - 0.3, FZ - 0.3); const R = fr(p.m) + 0.25; this.F.forEach((f, j) => { const [x, z, k] = FP(f); if (hypot(x - p.x, z - p.z) < R) { p.m = min(160, p.m + k * 0.7); this.F[j] = ++this.id; this.fx('happ', x, z, { p: p.i }); } }); p.m = max(10, p.m * (1 - 0.009 * dt * s)); }
    const L = this.live.sort((a, b) => b.m - a.m); for (const p of L) for (const q of L) if (p !== q && p.alive && q.alive && q.tm !== p.tm && p.m > q.m * 1.22 && !(q.inv > this.t) && hypot(p.x - q.x, p.z - q.z) < fr(p.m) * 0.95) { p.m = min(160, p.m + q.m * 0.45); q.alive = false; q.weg = 1.6; q.m = 0; this.fx('schluck', q.x, q.z, { p: p.i, q: q.i }); this.fx('die', q.x, q.z, { y: 0, p: q.i, how: 'schluck' }); }
    for (const p of this.P) p.score = round(p.m);
  }
  ext() { return this.F; } key(p) { return p.m; } show(id) { return `${this.by(id).score} kg`; }
  think(p) { let ax = 0, az = 0; for (const q of this.live) if (q !== p && q.tm !== p.tm) { const dx = p.x - q.x, dz = p.z - q.z, d = hypot(dx, dz) + 0.01; if (q.m > p.m * 1.2 && d < fr(q.m) + 3) { ax += dx / d * 4; az += dz / d * 4; } else if (p.m > q.m * 1.3 && d < 4.5) return { x: q.x, z: q.z, hit: d < 2.4 && this.rnd() < 0.2 }; } if (ax || az) return { x: p.x + ax - p.x * 0.25, z: p.z + az - p.z * 0.3 }; let m = 99, g = [0, 0]; for (const f of this.F) { const [x, z, k] = FP(f), d = hypot(x - p.x, z - p.z) - k; if (d < m) { m = d; g = [x, z]; } } return { x: g[0], z: g[1] }; }
}
/** Dornenkrone: Wer sie trägt, sammelt Punkte. Wer geschubst wird, verliert sie */
class Krone extends Sim {
  pts = true; spawnR() { return 6.5; } maxT() { return 48; } done() { return false; } init() { this.c = -1; this.k = { x: 0, z: 0, y: 0.4, vx: 0, vz: 0, t: 0 }; this.P.forEach((p) => (p.q = 0)); }
  shoved(q) { if (this.c === q.i) { this.c = -1; const a = this.rnd() * TAU; Object.assign(this.k, { x: q.x, z: q.z, vx: sin(a) * 6 + q.vx * 0.3, vz: cos(a) * 6 + q.vz * 0.3, t: 0.55 }); this.fx('verlor', q.x, q.z, { p: q.i }); this.fx('bleed', q.x, q.z, { p: q.i }); } }
  update(dt, inp) {
    const k = this.k; for (const p of this.P) { const c = this.c === p.i; this.move(p, input(inp, p), dt, c ? { speed: 4.9, dash: 9.5 } : { speed: 6.2, push: 12 }); this.round(p, 8.6); p.hold = c ? 1 : 0; if (c) { p.q += dt; const s = floor(p.q * 2); if (s > p.score) { p.score = s; } } } this.collide(0.5);
    if (this.c < 0) { k.t -= dt; k.x += k.vx * dt; k.z += k.vz * dt; k.vx *= 1 - 3 * dt; k.vz *= 1 - 3 * dt; const r = hypot(k.x, k.z); if (r > 8) { k.x *= 8 / r; k.z *= 8 / r; } if (k.t <= 0) { let m = 1.1, g = null; for (const p of this.P) if (p.stun <= 0) { const d = hypot(p.x - k.x, p.z - k.z); if (d < m) { m = d; g = p; } } if (g) { this.c = g.i; this.fx('krone', g.x, g.z, { p: g.i }); } } }
  }
  ext() { return [this.c, r2(this.k.x), r2(this.k.z)]; } key(p) { return p.q; } show(id) { return `${this.by(id).score} Punkte`; }
  think(p) { if (this.c === p.i) { const [q, d] = this.near(p); const x = q ? p.x - q.x : 0, z = q ? p.z - q.z : 0; return { x: p.x + x / (d || 1) * 4 - p.x * 0.45 + z * 0.4, z: p.z + z / (d || 1) * 4 - p.z * 0.45 - x * 0.4, hit: d < 1.9 && this.rnd() < 0.35 }; } const c = this.c >= 0 ? this.P[this.c] : null; if (c && c.tm === p.tm) { const [q] = this.near(p); return q ? { x: q.x, z: q.z, hit: this.rnd() < 0.3 } : {}; } const x = c ? c.x + c.vx * 0.2 : this.k.x, z = c ? c.z + c.vz * 0.2 : this.k.z; return { x, z, hit: hypot(x - p.x, z - p.z) < 1.8 && !!c && this.rnd() < 0.5 }; }
}
export default { quiz: Quiz, flagge: Flagge, umriss: Umriss, schaetz: Schaetz, wahr: Wahr, wort: Wort, op: Op, zaehlen: Zaehlen, schere: Schere, stopp: Stopp, orgel: Orgel, takt: Takt, mahl: Mahl, schlange: Schlange, abwurf: Abwurf, strasse: Strasse, kanone: Kanone, ballon: Ballon, grab: Grab, glas: Glas, rodeln: Rodeln, jagd: Jagd, seiltanz: Seiltanz, fress: Fress, krone: Krone };
