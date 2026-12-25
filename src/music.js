// Die Musikkapelle: spielt die Stücke aus songs.js live mit selbst gebauten Instrumenten. Es gibt keine Tondateien.
import { SONGS, LISTS, OWN } from './songs.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12), PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pc = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12, mod = (a, n) => ((a % n) + n) % n;
const Q = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], j: [0, 4, 7, 11], m6: [0, 3, 7, 9], m7b5: [0, 3, 6, 10] };
const SC = { dur: [0, 2, 4, 5, 7, 9, 11], moll: [0, 2, 3, 5, 7, 8, 10], harmonisch: [0, 2, 3, 5, 7, 8, 11], dorisch: [0, 2, 3, 5, 7, 9, 10], phrygisch: [0, 1, 3, 5, 7, 8, 10], freygisch: [0, 1, 4, 5, 7, 8, 10], blues: [0, 3, 5, 6, 7, 10] };
const chords = {}; export const chord = (s) => (chords[s] ||= (() => { const m = /^([A-G][#b]?)(.*)$/.exec(s); if (!m || !Q[m[2]]) throw Error('Akkord ' + s); const r = pc(m[1]); return { r, q: Q[m[2]], p: Q[m[2]].map((x) => (r + x) % 12) }; })());

/** Instrumente und Mischpult für einen AudioContext */
export class Band {
  constructor(c, dst) {
    this.c = c; const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = n;
    this.out = c.createGain(); this.out.connect(dst); // kurzer Hall, einmal für alle
    const L = Math.floor(c.sampleRate * 1.1), ir = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const x = ir.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; x[i] = lp * Math.exp(-i / L * 6); } } const cv = c.createConvolver(), hg = c.createGain(); cv.buffer = ir; hg.gain.value = 0.55; cv.connect(hg).connect(this.out); this.hall = cv;
    const pw = (a) => c.createPeriodicWave(new Float32Array(a.length), new Float32Array(a)); this.W = { orgel: pw([0, 1, 0.75, 0.5, 0.55, 0, 0.3, 0, 0.3]), ah: pw([0, 1, 0.5, 0.42, 0.5, 0.16, 0.12, 0.05, 0.03]), rohr: pw([0, 1, 0.08, 0.62, 0.06, 0.34, 0.04, 0.16, 0.03, 0.08]), puls: pw([0, ...Array.from({ length: 24 }, (_, i) => Math.sin((i + 1) * Math.PI * 0.22) * 2 / (i + 1) / Math.PI * 1.4)]), zunge: pw([0, 1, 0.85, 0.5, 0.42, 0.3, 0.2, 0.17, 0.1, 0.07]) };
  }
  /** Verzerrer erst bauen, wenn ihn ein Stück braucht */
  get amp() { if (this._a) return this._a; const c = this.c, w = c.createWaveShaper(), l = c.createBiquadFilter(), h = c.createBiquadFilter(), g = c.createGain(), i = c.createGain(), k = new Float32Array(1024); for (let j = 0; j < 1024; j++) { const x = j / 512 - 1; k[j] = Math.tanh(x * 7) * 0.8; } w.curve = k; i.gain.value = 1; h.type = 'highpass'; h.frequency.value = 95; l.type = 'lowpass'; l.frequency.value = 3300; g.gain.value = 0.2; i.connect(h).connect(w).connect(l).connect(g); return (this._a = { i, g, to: null }); }
  track(vol) { const g = this.c.createGain(); g.gain.value = vol; g.connect(this.out); const w = this.c.createGain(); w.gain.value = 0.3; g.connect(w).connect(this.hall); return g; }
  o(T, type, f, t, d, v, { a = 0.006, r = 0.05, det = 0, vib = 0, to = 0, dec = 0, lp = 0, lpt = 0, q = 0.7, von = 0 } = {}) {
    const c = this.c, x = c.createOscillator(), g = c.createGain(); typeof type === 'string' ? (x.type = type) : x.setPeriodicWave(type); x.frequency.setValueAtTime(f, t); if (von) { x.frequency.setValueAtTime(von, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.06); } if (to) x.frequency.exponentialRampToValueAtTime(to, t + (dec || d)); if (det) x.detune.value = det;
    if (vib) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = 5.6; m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(vib, t + Math.min(0.35, d)); l.connect(m).connect(x.detune); l.start(t); l.stop(t + d + r + 0.05); }
    const G = g.gain; G.setValueAtTime(0.0001, t); G.linearRampToValueAtTime(v, t + a); if (dec) G.exponentialRampToValueAtTime(0.0001, t + a + dec); else { G.setValueAtTime(v, t + Math.max(a, d)); G.linearRampToValueAtTime(0.0001, t + Math.max(a, d) + r); }
    let e = x; if (lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = q; b.frequency.setValueAtTime(lp, t); if (lpt) b.frequency.exponentialRampToValueAtTime(lpt, t + Math.min(d, 0.22)); x.connect(b); e = b; } e.connect(g).connect(T); x.start(t); x.stop(t + (dec ? a + dec : Math.max(a, d) + r) + 0.03);
  }
  z(T, t, d, v, f, type = 'highpass', q = 0.7, to = 0) { const c = this.c, x = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); x.buffer = this.nb; x.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); x.connect(b).connect(g).connect(T); x.start(t, Math.random() * 0.5); x.stop(t + d + 0.02); }
  play(k, T, t, m, d, v) {
    const f = hz(m), W = this.W; switch (k) {
      case 'klavier': this.o(T, 'triangle', f, t, d, v * 0.5, { dec: 0.7, det: 5 }); this.o(T, 'triangle', f, t, d, v * 0.35, { dec: 0.6, det: -7 }); this.o(T, 'square', f * 2, t, d, v * 0.05, { dec: 0.18 }); break;
      case 'epiano': this.o(T, 'sine', f, t, d, v * 0.6, { dec: Math.max(0.5, d) }); this.o(T, 'sine', f * 4, t, d, v * 0.09, { dec: 0.25 }); break;
      case 'harfe': this.o(T, 'triangle', f, t, d, v * 0.5, { dec: 1 }); this.o(T, 'sine', f * 2, t, d, v * 0.14, { dec: 0.45 }); break;
      case 'banjo': this.o(T, 'sawtooth', f, t, d, v * 0.34, { dec: 0.24, lp: 3800, lpt: 900 }); this.o(T, 'triangle', f, t, d, v * 0.3, { dec: 0.3 }); break;
      case 'glocke': this.o(T, 'sine', f, t, d, v * 0.5, { dec: 1.3 }); this.o(T, 'sine', f * 2.76, t, d, v * 0.16, { dec: 0.5 }); this.o(T, 'sine', f * 5.4, t, d, v * 0.07, { dec: 0.2 }); break;
      case 'vibra': this.o(T, 'sine', f, t, d, v * 0.6, { dec: 1.1, vib: 9 }); this.o(T, 'sine', f * 4, t, d, v * 0.1, { dec: 0.25 }); break;
      case 'marimba': this.o(T, 'sine', f, t, d, v * 0.8, { dec: 0.32 }); this.o(T, 'sine', f * 3.9, t, d, v * 0.2, { dec: 0.08 }); break;
      case 'akkordeon': this.o(T, W.zunge, f, t, d, v * 0.3, { a: 0.025, r: 0.07, det: 8 }); this.o(T, W.zunge, f, t, d, v * 0.24, { a: 0.03, r: 0.07, det: -9 }); break;
      case 'harp': this.o(T, W.zunge, f, t, d, v * 0.42, { a: 0.03, r: 0.08, vib: 28, lp: 2200 }); break;
      case 'fagott': this.o(T, W.rohr, f, t, d, v * 0.62, { a: 0.018, r: 0.05, vib: d > 0.4 ? 9 : 0, lp: 1500 }); this.o(T, 'sawtooth', f, t, d, v * 0.12, { a: 0.02, r: 0.05, lp: 700 }); break;
      case 'kazoo': this.o(T, W.zunge, f, t, d, v * 0.3, { a: 0.02, r: 0.05, vib: 34, von: f * 0.95, lp: 3000, q: 4 }); this.o(T, 'square', f, t, d, v * 0.1, { a: 0.02, r: 0.05, vib: 34, det: 14, lp: 1900, q: 5 }); break;
      case 'celesta': this.o(T, 'sine', f, t, d, v * 0.5, { dec: 0.9 }); this.o(T, 'sine', f * 3.01, t, d, v * 0.12, { dec: 0.3 }); this.o(T, 'sine', f * 2, t, d, v * 0.12, { dec: 0.6, det: 12 }); break;
      case 'spinett': this.o(T, 'sawtooth', f, t, d, v * 0.26, { a: 0.002, dec: 0.42, lp: 5200, lpt: 1800 }); this.o(T, 'square', f * 2, t, d, v * 0.07, { a: 0.002, dec: 0.26 }); this.z(T, t, 0.012, v * 0.12, 4200); break;
      case 'pizz': this.o(T, 'triangle', f, t, d, v * 0.62, { a: 0.002, dec: 0.16 }); this.o(T, 'sawtooth', f, t, d, v * 0.16, { a: 0.002, dec: 0.09, lp: 1900, lpt: 500 }); break;
      case 'klarinette': this.o(T, W.rohr, f, t, d, v * 0.52, { a: 0.02, r: 0.06, vib: 11 }); break;
      case 'orgel': this.o(T, W.orgel, f, t, d, v * 0.38, { a: 0.01, r: 0.05, vib: 6 }); break;
      case 'blech': this.o(T, 'sawtooth', f, t, d, v * 0.34, { a: 0.02, r: 0.06, lp: 900, lpt: 3000, vib: d > 0.35 ? 9 : 0 }); this.o(T, 'sawtooth', f, t, d, v * 0.16, { a: 0.03, r: 0.06, det: 8, lp: 1800 }); break;
      case 'streicher': this.o(T, 'sawtooth', f, t, d, v * 0.22, { a: Math.min(0.09, d * 0.4), r: 0.14, det: 7, vib: 10, lp: 2600 }); this.o(T, 'sawtooth', f, t, d, v * 0.18, { a: Math.min(0.11, d * 0.4), r: 0.14, det: -8, lp: 2200 }); break;
      case 'streichst': this.o(T, 'sawtooth', f, t, d, v * 0.3, { a: 0.012, dec: 0.17, lp: 2100, lpt: 700 }); break;
      case 'chor': this.o(T, W.ah, f, t, d, v * 0.3, { a: Math.min(0.12, d * 0.4), r: 0.2, det: 9, vib: 14 }); this.o(T, W.ah, f, t, d, v * 0.26, { a: Math.min(0.14, d * 0.4), r: 0.2, det: -10 }); break;
      case 'floete': this.o(T, 'sine', f, t, d, v * 0.55, { a: 0.03, r: 0.08, vib: 15 }); this.o(T, 'triangle', f * 2, t, d, v * 0.08, { a: 0.03, r: 0.05 }); break;
      case 'pfeifen': this.o(T, 'sine', f, t, d, v * 0.55, { a: 0.02, r: 0.07, vib: 24, von: f * 0.93 }); break;
      case 'theremin': { const p = this.th && t - this.th.t < 0.25 ? this.th.f : f * 0.94; const c = this.c, x = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), q = c.createGain(); x.frequency.setValueAtTime(p, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.11); l.frequency.value = 6; q.gain.value = 26; l.connect(q).connect(x.detune); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.5, t + 0.07); g.gain.setValueAtTime(v * 0.5, t + Math.max(0.07, d)); g.gain.linearRampToValueAtTime(0.0001, t + Math.max(0.07, d) + 0.15); x.connect(g).connect(T); x.start(t); l.start(t); x.stop(t + d + 0.3); l.stop(t + d + 0.3); this.th = { f, t: t + d }; break; }
      case 'synth': this.o(T, 'sawtooth', f, t, d, v * 0.26, { r: 0.08, det: 9, lp: 3600, lpt: 900, q: 3 }); this.o(T, 'sawtooth', f, t, d, v * 0.22, { r: 0.08, det: -9, lp: 3200, lpt: 900 }); break;
      case 'chip': this.o(T, 'square', f, t, d * 0.85, v * 0.2, { a: 0.002, r: 0.015 }); break; case 'chipleise': this.o(T, 'square', f, t, d * 0.6, v * 0.1, { a: 0.002, r: 0.01 }); break;
      case 'puls': this.o(T, W.puls, f, t, d * 0.9, v * 0.34, { a: 0.003, r: 0.02, vib: d > 0.3 ? 14 : 0 }); break;
      case 'twang': this.o(T, 'sawtooth', f, t, d, v * 0.36, { a: 0.003, dec: Math.max(0.2, Math.min(0.9, d * 1.6)), lp: 3000, lpt: 1100, vib: d > 0.3 ? 16 : 0 }); this.o(T, 'triangle', f, t, d, v * 0.25, { dec: 0.3 }); break;
      case 'gitarre2': this.o(T, 'sawtooth', f, t, d, v * 0.26, { a: 0.002, dec: 0.1, lp: 2600 }); break;
      case 'gitarre': { const A = this.amp; if (A.to !== T) { A.g.disconnect(); A.g.connect(T); A.to = T; } this.o(A.i, 'sawtooth', f, t, d, v * 0.42, { a: 0.003, r: 0.03 }); break; }
      case 'gitlead': { const A = this.amp; if (A.to !== T) { A.g.disconnect(); A.g.connect(T); A.to = T; } this.o(T, 'sawtooth', f, t, d, v * 0.2, { a: 0.008, r: 0.05, vib: d > 0.25 ? 20 : 0, lp: 3400 }); this.o(T, 'square', f, t, d, v * 0.13, { a: 0.008, r: 0.05, det: 7, vib: d > 0.25 ? 20 : 0, lp: 2600 }); break; }
      case 'tuba': this.o(T, 'triangle', f, t, d, v * 0.85, { a: 0.012, dec: Math.max(0.28, d * 1.3) }); this.o(T, 'sawtooth', f, t, d, v * 0.2, { a: 0.02, dec: 0.22, lp: 500 }); break;
      case 'bass': this.o(T, 'triangle', f, t, d, v * 0.8, { dec: Math.max(0.3, d * 1.5) }); this.o(T, 'sawtooth', f, t, d, v * 0.22, { dec: 0.16, lp: 1200, lpt: 300 }); break;
      case 'sub': this.o(T, 'sine', f, t, d, v * 0.8, { a: 0.02, r: 0.12 }); this.o(T, 'triangle', f * 2, t, d, v * 0.14, { dec: 0.4 }); break;
      case 'saegebass': this.o(T, 'sawtooth', f, t, d * 0.85, v * 0.45, { r: 0.03, lp: 1100, lpt: 380 }); this.o(T, 'square', f, t, d * 0.85, v * 0.28, { r: 0.03, lp: 600 }); break;
      case 'chipbass': this.o(T, 'triangle', f, t, d * 0.85, v * 0.8, { a: 0.002, r: 0.02 }); break;
      case 'acid': this.o(T, 'sawtooth', f, t, d * 0.8, v * 0.5, { r: 0.03, lp: 500 + Math.random() * 1700, lpt: 190, q: 9 }); this.o(T, 'sine', f, t, d * 0.8, v * 0.35, { r: 0.03 }); break;
      default: throw Error('Instrument ' + k);
    }
  }
  drum(k, T, t, v) {
    switch (k) {
      case 'k': this.o(T, 'sine', 145, t, 0.1, v * 1.0, { a: 0.002, dec: 0.17, to: 44 }); break; case 's': this.z(T, t, 0.13, v * 0.42, 1500, 'bandpass', 0.6); this.o(T, 'triangle', 210, t, 0.05, v * 0.3, { a: 0.002, dec: 0.08, to: 130 }); break;
      case 'h': this.z(T, t, 0.035, v * 0.2, 7500); break; case 'H': this.z(T, t, 0.2, v * 0.16, 6500); break; case 'r': this.z(T, t, 0.16, v * 0.13, 8500); this.o(T, 'square', 5200, t, 0.05, v * 0.012, { a: 0.001, dec: 0.12 }); break;
      case 'c': for (const q of [0, 0.012, 0.026]) this.z(T, t + q, 0.07, v * 0.3, 1200, 'bandpass', 1.2); break; case 't': this.o(T, 'sine', 128, t, 0.1, v * 0.75, { a: 0.002, dec: 0.2, to: 74 }); break;
      case 'w': this.o(T, 'sine', 980, t, 0.03, v * 0.26, { a: 0.001, dec: 0.05 }); break; case 'b': this.o(T, 'triangle', [1318, 1568, 1174, 1760][Math.floor(Math.random() * 4)], t, 0.03, v * 0.2, { a: 0.001, dec: 0.055 }); this.o(T, 'sine', 620, t, 0.02, v * 0.16, { a: 0.001, dec: 0.03 }); break;
      case 'g': for (const [q, a, l] of [[98, 0.4, 2.6], [196, 0.26, 1.9], [233, 0.2, 1.5], [294, 0.14, 1.1], [418, 0.1, 0.7]]) this.o(T, 'sine', q, t, 0.1, v * a, { a: 0.003, dec: l }); break;
      case 'q': for (const [q, w] of [[0, 1], [0.13, 0.7]]) this.o(T, 'sawtooth', 520, t + q, 0.09, v * 0.34 * w, { a: 0.008, dec: 0.1, to: 330, lp: 1500, q: 7 }); break;
      case 'f': this.o(T, 'sawtooth', 92, t, 0.2, v * 0.5, { a: 0.01, dec: 0.26, to: 58, lp: 620, q: 3 }); this.z(T, t, 0.22, v * 0.2, 260, 'bandpass', 1.4, 140); break;
      case 'e': for (const [q, l] of [[0, 0.16], [0.26, 0.42]]) this.o(T, 'sine', 392, t + q, l, v * 0.42, { a: 0.05, r: 0.12, vib: 12, to: 349, dec: 0 }); break;
      case 'z': this.z(T, t, 1.1, v * 0.24, 5200); this.z(T, t, 0.3, v * 0.2, 3000, 'bandpass'); break; case 'm': this.z(T, t, 0.06, v * 0.17, 8800); this.o(T, 'square', 6400, t, 0.02, v * 0.01, { a: 0.001, dec: 0.05 }); break;
    }
  }
}
const cyc = (a, i) => a[i % a.length], bars = (s) => s.split('|');
/** Spielt ein Stück Takt für Takt */
export class Tune {
  constructor(band, id, pass = Math.floor(Math.random() * 3)) { this.b = band; this.id = id; this.S = SONGS[id]; this.pass = pass; this.p0 = pass; this.sec = 0; this.bar = 0; this.n = 0; this.T = band.track((this.S.vol || 1)); this.D = band.c.createGain(); this.D.connect(band.out); this.D.gain.value = this.S.vol || 1; this.key = pc(this.S.key); this.intro = this.S.noIntro ? 0 : 2; this.fast = 1; }
  tones(ch, lo, tr) { const o = []; for (let m = lo; m < lo + 34; m++) if (ch.p.includes(mod(m - tr, 12))) o.push(m); return o; }
  step(m, dir, ch, tr) { const sc = SC[this.S.sc], inKey = (q) => sc.includes(mod(q - this.key, 12)), odd = ch.p.filter((p) => !inKey(p)); for (let k = 1; k < 6; k++) { const x = m + dir * k, q = mod(x - tr, 12); if (ch.p.includes(q) || (inKey(q) && !odd.some((p) => mod(p - q, 12) === 1 || mod(q - p, 12) === 1))) return x; } return m + dir; }
  line(str, inst, lo, chAt, tr, t0, st, v, sw) {
    let i = 0, last = null; while (i < str.length) { const x = str[i]; if (x === '.' || x === '-') { i++; continue; } let l = 1; while (str[i + l] === '-') l++; const ch = chAt(i), T = this.tones(ch, lo, tr); let m; if (x === 'u' || x === 'd') m = this.step(last ?? T[2], x === 'u' ? 1 : -1, ch, tr); else if (x === 'h' || x === 'l') m = (last ?? T[2]) + (x === 'h' ? 1 : -1); else m = T[Math.min(T.length - 1, +x)];
      const acc = i % (this.S.N % 3 ? 4 : 3) === 0 ? 1 : 0.86; this.b.play(inst, this.T, t0 + (i + (i % 2 ? sw : 0)) * st, m, l * st * (l === 1 ? 0.8 : 0.92), v * acc); last = m; i += l; }
  }
  /** Plant den nächsten Takt ab t0 und gibt seine Dauer zurück */
  next(t0) {
    const S = this.S, b = this.b, F = S.form, L = F[this.sec % F.length], A = S[L], N = S.N, st = 1 / (S.s * this.fast), sw = S.sw || 0, p = this.pass, tr = mod(cyc(S.tr, p) + 5, 12) - 5, CH = A.ch.split(' '), i = this.bar % CH.length, two = CH[i].split(','), chAt = (s) => chord(two[Math.min(two.length - 1, Math.floor(s / N * two.length))]), nx = chord((CH[(i + 1) % CH.length]).split(',')[0]), intro = this.intro > 0, k = this.n, lead = cyc(S.lead, p + (L === 'B' && S.lead.length > 2 ? 1 : 0)), drop = L === 'C', end = i === CH.length - 1, full = p > this.p0 || this.sec > 0;
    const root = (c) => { let m = 36 + c.r + tr; while (m > 45) m -= 12; while (m < 33) m += 12; return m; };
    // Bass
    { const s = cyc(S.bass, k); let j = 0; while (j < N) { const x = s[j]; if (x === '.' || x === '-') { j++; continue; } let l = 1; while (s[j + l] === '-') l++; const c = chAt(j), r = root(c), m = x === 'a' ? root(nx) - 1 : x === '5' ? r + c.q[2] - (r + 7 > 47 ? 12 : 0) : x === '3' ? r + c.q[1] : x === '6' ? r + 9 : x === '8' ? r + 12 : r; b.play(S.bi, this.T, t0 + (j + (j % 2 ? sw : 0)) * st, m, l * st * 0.95, 0.42); j += l; } }
    // Begleitung
    { const s = cyc(S.comp, k), g = S.ci === 'gitarre'; for (let j = 0; j < N; j++) { const x = s[j]; if (x === '.' || x === '-') continue; const c = chAt(j), v = x === 'X' ? 0.3 : 0.2, t = t0 + (j + (j % 2 ? sw : 0)) * st; if (g) { const r = root(c) + 12; for (const q of [0, 7]) b.play('gitarre', this.T, t, r + q, st * (x === 'X' ? 1.6 : 0.7), v * 1.5); } else for (const m of this.tones(c, 57, tr).slice(0, 3)) b.play(S.ci, this.T, t, m, x === 'o' ? st * 4 : st * 1.2, v); } }
    if (S.arp) this.line(cyc(S.arp, k), S.ai, S.al, chAt, tr, t0, st, 0.24, sw);
    // Melodie, Gegenstimme
    if (!intro) { if (A.midi) { const M = A.midi[i], q = N / M.length; M.forEach((m, j) => m && b.play(lead, this.T, t0 + j * q * st, m + tr, st * q * 0.92 * (M[j + 1] === 0 ? 2 : 1), 0.42)); } else this.line(cyc(A.mel, i), lead, S.lo, chAt, tr, t0, st, 0.42, sw); if (A.cnt && S.cnt) this.line(cyc(A.cnt, i), S.cnt, S.lo - 8, chAt, tr, t0, st, full ? 0.3 : 0.18, sw); else if (S.cnt && p > this.p0 && !drop && !A.midi) { const c = chAt(0), T = this.tones(c, S.lo - 8, tr); b.play(S.cnt, this.T, t0, T[1 + (i % 2)], N * st * 0.9, 0.16); } }
    // Schlagzeug: baut sich auf, am Ende eines Teils kommt ein Wirbel
    const fill = end && !intro && N > 6; for (const d in S.dr) { if (intro && this.intro === 2 && !'khwbm'.includes(d)) continue; const B = bars(S.dr[d]), s = B[k % B.length]; for (let j = 0; j < N; j++) { if (s[j] !== 'x' || (fill && j >= N * 0.75 && 'sthcr'.includes(d))) continue; b.drum(d, this.D, t0 + (j + (j % 2 ? sw : 0)) * st, (full || 'kmwb'.includes(d) ? 0.5 : 0.38) * (0.88 + Math.random() * 0.16)); } } if (fill) for (let j = Math.ceil(N * 0.75), q = 0; j < N; j++, q++) b.drum(q % 3 === 2 ? 't' : 's', this.D, t0 + j * st, 0.28 + q * 0.06);
    this.n++; if (intro) this.intro--; else { this.bar++; if (this.bar >= CH.length) { this.bar = 0; this.sec++; if (this.sec % F.length === 0) this.pass++; } } return N * st;
  }
  stop(t, d = 0.3) { for (const g of [this.T, this.D]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + d); } setTimeout(() => { this.T.disconnect(); this.D.disconnect(); }, (d + 2) * 1000); }
}
/** Wählt passend zu Ort und Spiel aus und wechselt die Stücke */
export class Jukebox {
  constructor(ctx, dst, st) { this.c = ctx; this.st = st; this.band = new Band(ctx, dst); this.cur = null; this.nx = 0; this.last = []; this.k = ''; setInterval(() => this.tick(), 90); }
  list() { const a = this.st, m = a.mood; if (m === 'off') return ['', null]; if (m === 'mini') { const own = OWN[a.mini]; return ['mini' + a.mini, own || LISTS[a.boss ? 'boss' : a.zone2 === 'himmel' ? 'mhimmel' : 'mhoelle']]; } if (m === 'board') return ['b' + a.zone, LISTS[a.zone] || LISTS.erde]; return [m, LISTS[m] || LISTS.title]; }
  pick(L) { let C = L.filter((x) => !this.last.slice(-Math.max(1, Math.min(L.length - 1, 5))).includes(x)); if (!C.length) C = L.filter((x) => x !== this.last.at(-1)); if (!C.length) C = L; const id = C[Math.floor(Math.random() * C.length)]; if (!['trommel', 'rangliste'].includes(id)) { this.last.push(id); if (this.last.length > 12) this.last.shift(); } return id; }
  start(id) { this.cur?.stop(this.c.currentTime, 0.35); this.cur = new Tune(this.band, id); if (this.wasHold) this.cur.intro = 0; this.nx = this.c.currentTime + 0.12; this.t0 = this.nx; this.wasHold = false; if (this.cur.S.name) this.st.onTrack?.(this.cur.S.name); }
  /** Sofort ein anderes Stück aus derselben Stimmung */
  weiter() { const [k, L] = this.list(); if (this.st.music && !this.st.hold && L?.length > 1 && this.c.state === 'running') { this.k = k; this.start(this.pick(L)); } }
  get wahl() { return (this.list()[1]?.length || 0) > 1; }
  get titel() { return this.cur?.S.name || ''; }
  tick() {
    const c = this.c, a = this.st; if (c.state !== 'running') return; const on = a.music && !a.hold, [k, L] = this.list(); if (!on || !L) { if (this.cur) { this.cur.stop(c.currentTime, a.hold ? 0.04 : 0.4); this.cur = null; } this.wasHold = a.hold; this.k = on ? k : a.hold ? this.k : ''; return; }
    if (k !== this.k || !this.cur) { const zone = this.k[0] === 'b' && k[0] === 'b'; if (!this.cur || !zone || c.currentTime - this.t0 > 14) { this.k = k; this.start(this.pick(L)); } }
    if (this.nx < c.currentTime) this.nx = c.currentTime + 0.05; this.cur.fast = a.hot ? 1.14 : 1;
    while (this.nx < c.currentTime + 0.4) { if (this.cur.pass - this.cur.p0 >= 2 && !this.cur.bar && c.currentTime - this.t0 > 50 && L.length > 1) { const id = this.pick(L), n = this.nx; this.cur.stop(n, 0.5); this.start(id); this.nx = Math.max(n, c.currentTime + 0.05); } this.nx += this.cur.next(this.nx); }
  }
}
