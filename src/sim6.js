// Zeitmaschine: Ein Ereignis wird genannt, alle stellen am Regler das Jahr ein. Reine Logik, läuft nur beim Host.
import { Runde, mix } from './sim3.js'; import { EREIGNISSE } from './ereignisse.js';
const { abs, floor, round, min, max } = Math, HEUTE = max(2026, new Date().getFullYear());
/** Intern wird durchgezählt, denn ein Jahr null gab es nie: 1 v. Chr. ist 0, 2 v. Chr. ist −1 */
export const intern = (j) => (j < 0 ? j + 1 : j);
/** So weit reicht der Regler. Die Spanne verrät höchstens die Epoche, nie das Jahr */
export const spanne = (j, weit) => (j < 1000 ? [intern(-600), 1000] : weit ? [1000, HEUTE] : j < 1800 ? [1000, 1800] : [1800, HEUTE]);
/** Was heute Abend schon dran war, kommt erst wieder, wenn alles durch ist */
const dran = new Set();
export class Zeit extends Runde {
  get N() { return 5; } get D() { return 18; } get V() { return 4.5; } get R() { return 9; } get fest() { return false; } /** So lange rollt das Zählwerk, bevor abgerechnet wird */ get W() { return 1.7; }
  setup() {
    const T = [[], [], []]; for (const i of mix(EREIGNISSE.keys(), this.rnd)) { const j = EREIGNISSE[i][1]; T[j < 1000 ? 0 : j < 1800 ? 1 : 2].push(i); }
    const nimm = (k) => { let i = T[k].find((q) => !dran.has(q)); if (i === undefined) { T[k].forEach((q) => dran.delete(q)); i = T[k][0]; } dran.add(i); return i; };
    this.L = mix([2, 2, 2, 1, this.rnd() < 0.5 ? 0 : 1].map(nimm), this.rnd);
  }
  frage(n) { const q = this.L[n], j = EREIGNISSE[q][1]; this.P.forEach((p) => (p.zu = 0)); return { q, o: spanne(j, this.rnd() < 0.2), r: intern(j) }; }
  /** Ein halbes Jahr dazu heisst: abgereist, dabei bleibt es */
  gilt(p, v) { return !p.zu && Number.isFinite(v) && v >= this.f.o[0] && v <= this.f.o[1] + 0.5; }
  extra(p) { if (p.v === null || p.zu || Number.isInteger(p.v)) return; p.v = floor(p.v); p.zu = 1; this.fx('ab', p.x, p.z, { p: p.i }); }
  update(dt, inp) { super.update(dt, inp); if (this.s === 0 && this.tm > 0.5 && this.P.every((p) => p.zu)) this.tm = 0.5; if (this.s === 1 && this.wd > 0 && (this.wd -= dt) <= 0) this.wertung(); }
  zeig() { this.go(1, this.R); this.wd = this.W; this.fx('aufl', 0, 0, { r: this.f.r }); }
  /** Wer am nächsten dran ist, bekommt 10, wer am weitesten weg ist, 0. Das genaue Jahr gibt 5 dazu */
  wertung() {
    const e = this.P.map((p) => (p.v === null ? Infinity : abs(p.v - this.f.r))), n = e.length, a = min(...e), z = max(...e);
    this.P.forEach((p, i) => { const k = e.filter((x) => x < e[i]).length, g = p.v === null ? 0 : round(10 * (n - 1 - k) / max(1, n - 1)) + (e[i] === 0 ? 5 : 0); p.g = g; p.score += g; if (e[i] === a && p.v !== null) this.fx('richtig', p.x, p.z, { p: p.i, g }); else if (e[i] < z) this.fx('na', p.x, p.z, { p: p.i, g }); else this.fx('fuss', p.x, p.z, { p: p.i }); });
  }
  ext() { const x = super.ext(); x.a = this.P.map((p) => (this.s === 1 ? p.v : p.zu ? 2 : p.v === null ? 0 : 1)); if (this.s === 1 && this.wd > 0) x.g = 0; return x; }
  rate() { const [lo, hi] = this.f.o, w = hi - lo, u = (this.rnd() + this.rnd() + this.rnd() - 1.5) / 1.5; const r = this.f.r, v = r + u * w * 0.42; return round(v > hi ? hi - this.rnd() * (hi - r) : v < lo ? lo + this.rnd() * (r - lo) : v) + 0.5; }
}
export default { zeit: Zeit };
