// Die vierte Ladung Minispiele: Rätsel, Abstimmungen, Lügen und verbotene Wörter. Reine Logik, läuft nur beim Host.
import { Sim } from './sim.js'; import { rowPos } from './sim2.js'; import { Runde, mix, hash } from './sim3.js';
import { ZENSUR, LUEGEN, HERDE, WER, HIERO, LEXIKON, REIHE, ORTE, BRETT, norm, nah } from './fragen2.js'; import { km, xy } from './welt.js'; import { BODIES } from './look.js'; import { ITEMS } from './data.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, { max, min, floor, round, exp } = Math, NIX = { x: 0, y: 0, a: 0, hit: 0 }, input = (inp, p) => inp[p.id] || p.b;
const platz = (P) => P.forEach((p, i) => { const [x, z] = rowPos(i, P.length); Object.assign(p, { x, z, f: 0 }); });

// ---------- Alle beantworten dieselbe Frage ----------
class Hiero extends Runde { get N() { return 7; } get D() { return 13; } get R() { return 2.8; } get L0() { return HIERO; } frage(n) { this.L ??= mix(this.L0.keys(), this.rnd); const o = mix([1, 2, 3, 4], this.rnd); return { q: this.L[n], o, r: o.indexOf(1) }; } }
class Lexikon extends Hiero { get N() { return 6; } get D() { return 15; } get R() { return 3.4; } get L0() { return LEXIKON; } }
/** Verpixelt: Das Bild wird langsam scharf. Figuren (f) und Items (i) */
class Pixel extends Runde {
  get N() { return 7; } get D() { return 11; } get R() { return 2.8; }
  frage(n) { this.L ??= mix([...Object.keys(BODIES).map((k) => 'f:' + k), ...Object.keys(ITEMS).map((k) => 'i:' + k), ...Object.keys(ITEMS).map((k) => 'i:' + k)], this.rnd).filter((k, i, a) => a.indexOf(k) === i); const q = this.L[n], a = q[0], near = mix(this.L.filter((k) => k !== q && k[0] === a), this.rnd).slice(0, 3), o = mix([q, ...near], this.rnd); return { q, o, r: o.indexOf(q) }; }
  rate() { return this.rnd() < 0.35 + 0.5 * (this.d - this.tm) / this.d ? this.f.r : floor(this.rnd() * 4); }
}
/** Herdentrieb: Punkte gibt es nur bei der Mehrheit */
class Herde extends Runde {
  get N() { return 7; } get D() { return 12; } get R() { return 4; } frage(n) { this.L ??= mix(HERDE.keys(), this.rnd); return { q: this.L[n], o: [1, 2, 3, 4], r: -1 }; }
  wertung() { const c = [0, 0, 0, 0]; this.P.forEach((p) => p.v !== null && c[p.v]++); const m = max(...c); this.f.r = m > 1 ? c.indexOf(m) : -1; this.f.c = c; for (const p of this.P) { const k = p.v === null ? 0 : c[p.v], ok = k === m && m > 1; this.gib(p, ok ? 10 : 0, ok); if (k === 1 && m > 1 && this.P.length > 2) this.fx('amboss', p.x, p.z, { p: p.i }); } }
  zeig() { this.go(1, this.R); this.wertung(); this.fx('aufl', 0, 0, { r: this.f.r }); }
  ext() { const x = super.ext(); if (this.s === 1) x.c = this.f.c; return x; }
  rate() { const w = [0, 1, 2, 3].map((i) => hash(this.f.q * 9 + i) + 0.15), s = w.reduce((a, b) => a + b); let r = this.rnd() * s; for (let i = 0; i < 4; i++) if ((r -= w[i]) <= 0) return i; return 0; }
}
/** Wer von uns: Die Runde stimmt über sich selbst ab */
class Wer extends Runde {
  get N() { return 6; } get D() { return 14; } get R() { return 4.6; } frage(n) { this.L ??= mix(WER.keys(), this.rnd); return { q: this.L[n], o: this.P.map((p) => p.i), r: -1 }; }
  wertung() { const c = this.P.map(() => 0); this.P.forEach((p) => p.v !== null && c[p.v]++); const m = max(...c), W = c.map((v, i) => (v === m && m > 0 ? i : -1)).filter((i) => i >= 0); this.f.w = W; this.f.r = W[0] ?? -1; for (const p of this.P) { const ok = p.v !== null && W.includes(p.v), g = (ok ? 8 : 0) + (W.includes(p.i) ? 4 : 0); this.gib(p, g, ok); } if (W.length <= 3) for (const i of W) this.fx('amboss', this.P[i].x, this.P[i].z, { p: i, gewaehlt: 1 }); }
  ext() { const x = super.ext(); if (this.s === 1) x.w = this.f.w; return x; }
  rate(p) { const n = this.P.length, l = floor(hash(this.f.q * 31 + 7) * n); return this.rnd() < 0.45 ? l : floor(this.rnd() * n); }
}
/** Ordnung muss sein: vier Dinge in die richtige Reihenfolge tippen */
class Reihe extends Runde {
  get N() { return 5; } get D() { return 20; } get R() { return 4.6; } frage(n) { this.L ??= mix(REIHE.keys(), this.rnd); let o = mix([1, 2, 3, 4], this.rnd); if (o.join('') === '1234') o = [3, 1, 4, 2]; return { q: this.L[n], o, r: [1, 2, 3, 4].map((k) => o.indexOf(k)).join('') }; }
  gilt(p, v) { return typeof v === 'string' && /^[0-3]{4}$/.test(v) && new Set(v).size === 4; }
  wertung() { for (const p of this.P) { const k = p.v === null ? 0 : [0, 1, 2, 3].filter((i) => p.v[i] === this.f.r[i]).length, ok = k === 4; this.gib(p, k * 2 + (ok ? 6 + round(6 * max(0, 1 - p.at / this.D)) : 0), ok); } }
  rate() { const r = [...this.f.r]; if (this.rnd() < 0.55) { const i = floor(this.rnd() * 3); [r[i], r[i + 1]] = [r[i + 1], r[i]]; } if (this.rnd() < 0.2) [r[0], r[3]] = [r[3], r[0]]; return r.join(''); }
}
/** Wo liegt der Hund begraben: Nadel auf die Weltkarte. v = X * 1000 + Y, beide in halben Kartenpunkten */
export const nadel = (v) => [floor(v / 1000) / 2, (v % 1000) / 2];
class Karte extends Runde {
  get N() { return 5; } get D() { return 11; } get R() { return 4.6; } get fest() { return false; } frage(n) { this.L ??= mix(ORTE.keys(), this.rnd); return { q: this.L[n], o: [], r: 0 }; }
  gilt(p, v) { return Number.isInteger(v) && v >= 0 && floor(v / 1000) < 2000 && v % 1000 < 800; }
  wertung() { const [, b, l] = ORTE[this.f.q], e = this.P.map((p) => { if (p.v === null) return 1e6; const [x, y] = nadel(p.v); return km(b, l, 84 - y * 0.36, x * 0.36 - 180); }), g = min(...e), s = max(...e); this.f.e = e; this.P.forEach((p, i) => { this.gib(p, e[i] > 2e4 ? 0 : round(15 * exp(-max(0, e[i] - 150) / 2200)) + (e[i] === g ? 5 : 0), e[i] < 1200); if (e[i] === s && s > g && s > 2500) this.fx('amboss', p.x, p.z, { p: p.i }); }); }
  ext() { const x = super.ext(); if (this.s === 1) { x.a = this.P.map((p) => p.v ?? -1); x.e = this.f.e; } return x; }
  rate() { const [, b, l] = ORTE[this.f.q], w = this.rnd() < 0.5 ? 14 : 60, [x, y] = xy(b, l), q = () => (this.rnd() + this.rnd() - 1) * w * 2.8; return clamp(round((x + q()) * 2), 0, 1999) * 1000 + clamp(round((y + q()) * 2), 0, 799); }
}
/** Einsame Seele: Die kleinste Zahl gewinnt, die sonst niemand hat */
class Einsam extends Runde {
  get N() { return 6; } get D() { return 9; } get R() { return 4; } frage() { const k = clamp(this.P.length + 1, 4, 12); return { q: 0, o: [...Array(k).keys()], r: -1 }; }
  wertung() { const c = this.f.o.map(() => 0); this.P.forEach((p) => p.v !== null && c[p.v]++); const E = this.P.filter((p) => p.v !== null && c[p.v] === 1).sort((a, b) => a.v - b.v); this.f.r = E[0]?.v ?? -1; for (const p of this.P) { const k = E.indexOf(p); this.gib(p, k === 0 ? 12 : k > 0 ? 3 : 0, k >= 0); if (p.v !== null && c[p.v] > 1 && c[p.v] === max(...c)) this.fx('flimmer', p.x, p.z, { p: p.i }); } }
  rate() { const k = this.f.o.length; return min(k - 1, floor(this.rnd() ** 1.35 * k)); }
}

// ---------- Jeder für sich auf dem eigenen Gerät. Gemeldet wird «richtig:falsch» ----------
/** Rechenaufgabe Nummer n: Text, vier Antworten, Stelle der richtigen */
export const aufgabe = (seed, n) => {
  const h = (k) => hash(seed + n * 53 + k * 11), z = (k, a, b) => a + floor(h(k) * (b - a + 1)), a4 = n < 4 ? 0 : n < 10 ? 1 : 2, t = floor(h(0) * (a4 ? 5 : 3)); let s, w;
  if (t === 0) { const a = z(1, 6, 20 + a4 * 25), b = z(2, 4, 15 + a4 * 25); s = `${a} + ${b}`; w = a + b; } else if (t === 1) { const a = z(1, 18, 40 + a4 * 40), b = z(2, 3, Math.min(a - 2, 16 + a4 * 12)); s = `${a} − ${b}`; w = a - b; } else if (t === 2) { const a = z(1, 3, 9), b = z(2, 3, 9 + a4 * 2); s = `${a} × ${b}`; w = a * b; } else if (t === 3) { const b = z(1, 3, 9), q = z(2, 3, 12); s = `${b * q} ÷ ${b}`; w = q; } else { const a = z(1, 3, 9), b = z(2, 3, 9), c = z(3, 2, 15); s = `${a} × ${b} + ${c}`; w = a * b + c; }
  const o = [w]; for (let k = 5; o.length < 4 && k < 40; k++) { const d = [1, 2, 10, 3, 5, 9][floor(h(k) * 6)] * (h(k + 50) < 0.5 ? -1 : 1), v = w + d; if (v > 0 && !o.includes(v)) o.push(v); } const r = floor(h(99) * 4); [o[0], o[r]] = [o[r], o[0]]; return { t: s, o, r };
};
export const TINTE = [['ROT', '#e2330f'], ['BLAU', '#3f8fd8'], ['GRÜN', '#4fae5a'], ['GELB', '#f2c21c'], ['LILA', '#a45ad8'], ['WEISS', '#ffffff']];
/** Farbenblind Nummer n: geschriebenes Wort, Tinte, gefragt (0 Tinte, 1 Wort) und vier Antworten */
export const tinte = (seed, n) => { const h = (k) => hash(seed + n * 37 + k * 13), c = floor(h(1) * 6); let w = floor(h(2) * 6); if (w === c && h(3) < 0.85) w = (w + 1 + floor(h(4) * 5)) % 6; const f = n > 7 && h(5) < 0.4 ? 1 : 0, rest = [0, 1, 2, 3, 4, 5].filter((i) => i !== c && i !== w).sort((a, b) => hash(seed + n * 7 + a) - hash(seed + n * 7 + b)), o = [...new Set([c, w, ...rest])].slice(0, 4).sort((a, b) => hash(seed + n * 19 + a * 5) - hash(seed + n * 19 + b * 5)); return { w, c, f, o, r: o.indexOf(f ? w : c) }; };
/** Kuckucksei Nummer n: Kantenlänge, Bild, Art des Unterschieds, Stelle */
export const nest = (seed, n, bilder) => { const h = (k) => hash(seed + n * 41 + k * 17), g = min(7, 3 + floor(n / 3)); return { g, i: floor(h(1) * bilder), a: floor(h(2) * 4), r: floor(h(3) * g * g) }; };
export class Zettel extends Sim {
  pts = true; maxT() { return 38; } done() { return false; } get plus() { return 2; } get tempo() { return [1.6, 3.2]; } get fehl() { return 0.14; } init() { platz(this.P); this.seed = floor(this.rnd() * 1e6); this.P.forEach((p) => Object.assign(p, { ok: 0, bad: 0 })); }
  update(dt, inp) { for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string') continue; const [o, b] = v.split(':').map(Number); if (!(o >= p.ok && b >= p.bad) || o + b > this.t * 5 + 3 || o > 400) continue; if (o > p.ok) { this.fx('gut', p.x, p.z, { p: p.i, n: o }); p.act = 0.25; } if (b > p.bad) { p.stun = 0.7; this.fx('patz', p.x, p.z, { p: p.i }); } p.ok = o; p.bad = b; p.score = max(0, o * this.plus - b); } }
  ext() { return { q: this.seed, c: this.P.map((p) => [p.ok, p.bad]) }; } key(p) { return p.score - p.bad * 0.001; } show(id) { return `${this.by(id).ok} richtig`; }
  botInput(id) { const p = this.by(id), b = p.b, [lo, hi] = this.tempo; if (this.t < 0) return NIX; b.k ??= 0.8 + this.rnd() * 0.5; b.nx ??= 1 + this.rnd() * 2; if (this.t < b.nx) return NIX; b.nx = this.t + (lo + this.rnd() * (hi - lo)) * b.k; return { ...NIX, v: this.rnd() < this.fehl ? `${p.ok}:${p.bad + 1}` : `${p.ok + 1}:${p.bad}` }; }
}
class Stroop extends Zettel { maxT() { return 32; } get tempo() { return [0.9, 1.9]; } get fehl() { return 0.17; } }
class Kuckuck extends Zettel { maxT() { return 35; } get tempo() { return [1.4, 3.4]; } get fehl() { return 0.08; } }
/** Gedächtnisverlust: acht Paare. Gemeldet wird «gefunden:Züge» */
export const PAARE = 8, karten = (seed) => { const a = [...Array(PAARE * 2)].map((_, i) => i >> 1); for (let i = a.length - 1; i > 0; i--) { const j = floor(hash(seed + i * 23) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
class Paare extends Sim {
  pts = true; maxT() { return 75; } done() { return this.P.every((p) => p.k >= PAARE) || (this.e && this.t > this.e); } init() { platz(this.P); this.seed = floor(this.rnd() * 1e6); this.e = 0; this.P.forEach((p) => Object.assign(p, { k: 0, z: 0, fe: 0 })); }
  update(dt, inp) { for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string' || p.k >= PAARE) continue; const [k, z] = v.split(':').map(Number); if (!(k >= p.k && k <= PAARE && z >= p.z && z >= k && z <= this.t * 2.5 + 2)) continue; if (k > p.k) { p.act = 0.25; this.fx('gut', p.x, p.z, { p: p.i, n: k }); } p.k = k; p.z = z; p.score = k * 3; if (k === PAARE) { p.fe = this.t; const r = this.P.filter((q) => q.k >= PAARE).length; p.score += max(1, 14 - r * 2); this.fx('fertig', p.x, p.z, { p: p.i, r }); if (!this.e) this.e = this.t + 14; } } }
  ext() { return { q: this.seed, c: this.P.map((p) => [p.k, p.z]), e: this.e ? r2(max(0, this.e - this.t)) : 0 }; } key(p) { return p.score + (p.fe ? 0 : -p.z * 0.001); } show(id) { const p = this.by(id); return p.k >= PAARE ? `${r2(p.fe).toFixed(1).replace('.', ',')} Sekunden` : p.k === 1 ? '1 Paar' : `${p.k} Paare`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0 || p.k >= PAARE) return NIX; b.k ??= 0.8 + this.rnd() * 0.6; b.nx ??= 2; if (this.t < b.nx) return NIX; b.nx = this.t + (1.5 + this.rnd()) * b.k; return { ...NIX, v: this.rnd() < 0.1 + p.z * 0.035 ? `${p.k + 1}:${p.z + 1}` : `${p.k}:${p.z + 1}` }; }
}
/** Auf dünnem Brett: Buchstaben raten. Jeder Fehler sägt ein Brett weg. Gemeldet wird «Rätsel:Punkte:Fehler» */
export const BR = 6, raetsel = (seed) => mix(BRETT.keys(), (() => { let k = 0; return () => hash(seed + ++k * 29); })());
class Brett extends Sim {
  pts = true; maxT() { return 80; } done() { return false; } init() { platz(this.P); this.seed = floor(this.rnd() * 1e6); this.P.forEach((p) => Object.assign(p, { w: 0, e: 0, ok: 0 })); }
  update(dt, inp) { for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string') continue; const [w, s, e] = v.split(':').map(Number); if (!(w >= p.w && w <= this.t / 2 + 1 && s >= p.score && s <= w * 10 && e >= 0 && e <= BR)) continue; if (s > p.score) { p.ok++; this.fx('geloest', p.x, p.z, { p: p.i, g: s - p.score }); } if (e > p.e && w === p.w) { p.stun = 0.3; this.fx(e >= BR ? 'platsch' : 'saegt', p.x, p.z, { p: p.i, e }); } p.w = w; p.score = s; p.e = e; } }
  ext() { return { q: this.seed, c: this.P.map((p) => [p.w, p.e, p.ok]) }; } key(p) { return p.score - p.e * 0.01; } show(id) { const o = this.by(id).ok; return `${o} gelöst`; }
  botInput(id) { const p = this.by(id), b = p.b; if (this.t < 0) return NIX; b.g ??= 0.65 + this.rnd() * 0.17; b.nx ??= 2 + this.rnd() * 2; b.h ??= 0; if (this.t < b.nx) return NIX; b.nx = this.t + 1.1 + this.rnd() * 1.7; if (p.e >= BR) { b.h = 0; return { ...NIX, v: `${p.w + 1}:${p.score}:0` }; } if (this.rnd() < b.g) { if (++b.h >= 8 + (id.length + p.w) % 4) { b.h = 0; return { ...NIX, v: `${p.w + 1}:${p.score + 10 - p.e}:0` }; } return NIX; } return { ...NIX, v: `${p.w}:${p.score}:${p.e + 1}` }; }
}

// ---------- Lügen haben kurze Beine ----------
/** s: 0 lügen, 4 wählen, 3 Zappelzeit, 1 Auflösung */
class Bluff extends Runde {
  get N() { return this.P.length > 6 ? 3 : 4; } get D() { return 32; } get W() { return 17; } get R() { return 8; }
  frage(n) { this.L ??= mix(LUEGEN.keys(), this.rnd); return { q: this.L[n], o: [], r: -1 }; } next() { super.next(); this.P.forEach((p) => { p.l = ''; p.b.at = null; }); }
  gilt(p, v) { return typeof v === 'string' && norm(v).length > 0; }
  misch() {
    const [, wahr, falsch] = LUEGEN[this.f.q], O = []; for (const p of mix(this.P, this.rnd)) { if (!p.l || nah(p.l, wahr)) continue; const g = O.find((o) => norm(o.t) === norm(p.l)); if (g) g.w.push(p.i); else O.push({ t: p.l, w: [p.i] }); }
    O.splice(7); for (const t of mix(falsch, this.rnd)) if (O.length < 3 && !O.some((o) => nah(o.t, t))) O.push({ t, w: [] }); O.push({ t: wahr, w: [-1] }); this.f.O = mix(O, this.rnd); this.f.o = this.f.O.map((o) => o.t); this.f.r = this.f.O.findIndex((o) => o.w[0] === -1);
  }
  update(dt, inp) {
    if (this.n >= this.N) return; this.tm -= dt;
    if (this.s === 0) { for (const p of this.P) { const v = input(inp, p).v; if (this.gilt(p, v)) { if (!p.l) this.fx('dabei', p.x, p.z, { p: p.i }); p.l = v.trim().slice(0, 40); p.v = 1; } } if (this.P.every((p) => p.l) && this.tm > 0.6) this.tm = 0.6; if (this.tm <= 0) { this.misch(); this.P.forEach((p) => { p.v = null; p.b.at = null; }); this.go(4, this.W); this.fx('neu', 0, 0); } }
    else if (this.s === 4) { for (const p of this.P) { const v = input(inp, p).v; if (p.v === null && Number.isInteger(v) && v >= 0 && v < this.f.o.length && !this.f.O[v].w.includes(p.i)) { p.v = v; this.fx('dabei', p.x, p.z, { p: p.i }); } } if (this.P.every((p) => p.v !== null) && this.tm > 0.5) this.tm = 0.5; if (this.tm <= 0) this.go(3, this.Z); }
    else if (this.tm <= 0) { if (this.s === 3) this.zeig(); else this.next(); }
  }
  wertung() { const g = this.P.map(() => 0); this.P.forEach((p) => { if (p.v === null) return; if (p.v === this.f.r) g[p.i] += 10; else for (const w of this.f.O[p.v].w) if (w >= 0) g[w] += 5; }); this.P.forEach((p) => this.gib(p, g[p.i], p.v === this.f.r)); }
  ext() { const f = this.f, s = this.s; return { n: min(this.n, this.N - 1), N: this.N, q: f.q, o: s ? f.o : 0, s, t: r2(max(0, this.tm)), d: this.d, a: this.P.map((p) => (s === 1 ? p.v ?? -1 : p.v === null ? 0 : 1)), g: s === 1 ? this.P.map((p) => p.g) : 0, r: s === 1 ? f.r : -1, w: s === 1 ? f.O.map((o) => o.w) : 0, m: s === 4 ? this.P.map((p) => f.O.findIndex((o) => o.w.includes(p.i))) : 0 }; }
  botInput(id) { const p = this.by(id), b = p.b, o = { ...NIX }; if (this.t < 0) return o; const e = this.d - this.tm; if (this.s === 0 && !p.l) { b.at ??= 4 + this.rnd() * 9; if (e > b.at) { const F = LUEGEN[this.f.q][2]; o.v = F[floor(this.rnd() * F.length)]; } } else if (this.s === 4 && p.v === null) { b.at ??= 2 + this.rnd() * 8; if (e > b.at) { o.v = this.rnd() < 0.3 ? this.f.r : floor(this.rnd() * this.f.o.length); } } return o; }
}

// ---------- Zensur: erklären, ohne die verbotenen Wörter zu sagen ----------
/** s: 2 Vorspiel, 0 erklären, 1 Zwischenstand. e erklärt, z zensiert, c ist die Karte. Texte laufen als Ereignisse */
export const verboten = (c, t) => { const W = t.split(/[^\p{L}]+/u).map(norm).filter(Boolean), [w, V] = ZENSUR[c]; return [w, ...V].find((x) => { const n = norm(x); return W.some((k) => (n.length < 3 ? k === n : k.startsWith(n) || k.indexOf(n) >= 4)); }) || ''; };
class Zensur extends Sim {
  pts = true; get N() { return clamp(this.P.length, 2, 4); } get D() { return this.P.length > 3 ? 42 : 50; } maxT() { return 400; } done() { return this.n >= this.N; }
  init() { platz(this.P); this.L = mix(ZENSUR.keys(), this.rnd); this.k = -1; this.O = mix(this.P, this.rnd).map((p) => p.i); this.n = -1; this.next(); }
  /** Der Host meldet, wer ein Bot ist: Menschen erklären und zensieren zuerst */
  bots(f) { this.BB = new Set(this.O.filter((i) => f(this.P[i].id))); this.O = [...this.O.filter((i) => !this.BB.has(i)), ...this.BB]; this.setz(); }
  darf(p) { return this.mode !== 'seiten' || p.tm === this.P[this.e].tm; }
  setz() { const n = this.O.length; let O = this.O, j = this.n; if (this.mode === 'seiten') { const T = [...new Set(this.P.map((p) => p.tm))]; O = O.filter((i) => this.P[i].tm === T[this.n % T.length]); j = floor(this.n / T.length); } this.e = O[j % O.length]; const R = this.O.filter((i) => i !== this.e && this.P[i].tm !== this.P[this.e].tm), H = R.filter((i) => !this.BB?.has(i)), W = H.length && (H.length > 1 || this.mode === 'seiten' || R.length === 1) ? H : R.filter((i) => this.BB?.has(i)); this.z = n > 2 ? W[(this.n + 1) % W.length] ?? -1 : -1; }
  next() { if (++this.n >= this.N) return; this.setz(); this.s = 2; this.tm = this.d = 5; this.w = 0; this.neu(); if (this.n) this.fx('neu', 0, 0); }
  neu() { this.k = (this.k + 1) % this.L.length; this.c = this.L[this.k]; this.ts = this.t; this.tp = 0; this.P.forEach((p) => { p.b.at = null; }); }
  punkt(p, g) { p.score = max(0, p.score + g); p.g = (p.g || 0) + g; this.fx(g > 0 ? 'plus' : 'minus', p.x, p.z, { p: p.i, g }); }
  treffer(p) { const E = this.P[this.e]; this.w++; this.fx('erraten', p.x, p.z, { p: p.i, w: ZENSUR[this.c][0] }); this.punkt(p, 6); this.punkt(E, 5); this.sperr = this.t + 0.7; this.neu(); }
  biep(wer, wort) { const E = this.P[this.e]; this.fx('biep', E.x, E.z, { p: this.e, z: wer, w: ZENSUR[this.c][0], v: wort || '' }); this.punkt(E, -3); if (wer >= 0) this.punkt(this.P[wer], 3); this.sperr = this.t + 1.6; this.neu(); }
  /** Eingaben: raten «=Text», Tipp «~Text», «#3» hat es erraten, «!» Zensur, «>» weiter */
  update(dt, inp) {
    if (this.n >= this.N) return; this.tm -= dt; if (this.s !== 0) { if (this.tm <= 0) { if (this.s === 2) { this.s = 0; this.tm = this.d = this.D; this.ts = this.t; this.tp = 0; this.P.forEach((p) => { p.b.at = null; }); } else this.next(); } return; }
    for (const p of this.P) { const v = input(inp, p).v; if (typeof v !== 'string' || this.t < (this.sperr || 0)) continue; const a = v[0], t = v.slice(1).trim().slice(0, 60);
      if (p.i === this.e) { if (a === '>') { this.fx('weiter', p.x, p.z, { p: p.i, w: ZENSUR[this.c][0] }); this.sperr = this.t + 0.8; this.neu(); } else if (a === '#') { const q = this.P[+t]; if (q && q.i !== this.e && q.i !== this.z && this.darf(q)) this.treffer(q); } else if (a === '~' && t) { const b = verboten(this.c, t); this.fx('tipp', p.x, p.z, { p: p.i, w: b ? '' : t }); if (b) this.biep(-1, b); } }
      else if (a === '!' && p.i === this.z) { if (this.t - this.ts > 1) this.biep(p.i); } else if (a === '=' && t && p.i !== this.z && this.darf(p)) { if (nah(t, ZENSUR[this.c][0])) this.treffer(p); else this.fx('raet', p.x, p.z, { p: p.i, w: t }); } }
    if (this.tm <= 0) { this.s = 1; this.tm = this.d = 3.6; this.fx('aus', 0, 0, { p: this.e, w: this.w }); }
  }
  ext() { return { n: min(this.n, this.N - 1), N: this.N, s: this.s, t: r2(max(0, this.tm)), d: this.d, e: this.e, z: this.z, c: this.c, w: this.w }; } key(p) { return p.score; } show(id) { return `${this.by(id).score} Punkte`; }
  botInput(id) { const p = this.by(id), b = p.b, o = { ...NIX }; if (this.t < 0 || this.s !== 0 || this.t < (this.sperr || 0)) return o; const u = this.t - this.ts;
    if (p.i === this.e) { const T = ZENSUR[this.c][2]; if (this.tp < T.length && u > 1.2 + this.tp * 6) o.v = '~' + T[this.tp++]; else if (u > 24) o.v = '>'; return o; } if (p.i === this.z || !this.darf(p)) return o;
    b.at ??= 7 + this.rnd() * 16; b.q ??= 3 + this.rnd() * 5; if (u > b.at) { b.at = u + 6; o.v = '=' + (this.rnd() < 0.55 ? ZENSUR[this.c][0] : ZENSUR[floor(this.rnd() * ZENSUR.length)][0]); } return o; }
}
export default { hiero: Hiero, lexikon: Lexikon, pixel: Pixel, herde: Herde, werwohl: Wer, reihe: Reihe, karte: Karte, einsam: Einsam, rechnen: Zettel, stroop: Stroop, kuckuck: Kuckuck, paare: Paare, planke: Brett, bluff: Bluff, zensur: Zensur };
