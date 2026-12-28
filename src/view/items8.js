// Modelle der Kampfgans und ihrer vier Kolleginnen: Sargtanz, Bewertung, Aluhut, Chemtrails
import { Build, sph, cyl, cone, cap, tor, rbox, flat, dome, starGeo } from './build.js';
const PI = Math.PI, INK = '#1d1420', RED = '#c30d28', GOLD = '#ffc53a', WEISS = '#fdfdfb', SCHNABEL = '#ff9a1e', ALU = '#d3dae4', KNOCHEN = '#f3ead2';
const dazu = (b, f, p, r = [0, 0, 0], s = 1) => { const u = new Build(); f(u); b.dazu(u, p, r, s); };
/** Die Gans in Einzelteilen, damit sie auch laufen und zubeissen kann. Sie schaut nach vorne (+z) und ist etwa 1.15 hoch */
export const GANS = {
  hals0: [0, 0.5, 0.2], kiefer0: [0, 0.44, 0.2],
  rumpf: (b) => { b.add(sph(1, 26, 18), WEISS, [0, 0.42, 0], [-0.12, 0, 0], [0.25, 0.23, 0.38], 'cloth'); b.add(sph(1, 18, 12), WEISS, [0, 0.46, 0.2], [0, 0, 0], [0.18, 0.2, 0.18], 'cloth'); for (let i = -1; i < 2; i++) b.add(cone(0.09, 0.3, 8), i ? '#e6ebf0' : WEISS, [i * 0.07, 0.54, -0.4], [-1.15, 0, i * 0.35], [1, 1, 0.45], 'cloth'); },
  hals: (b) => {
    b.add(cap(0.082, 0.16, 14), WEISS, [0, 0.08, 0.02], [0.25, 0, 0], 1, 'cloth'); b.add(cap(0.072, 0.2, 14), WEISS, [0, 0.27, 0.045], [-0.05, 0, 0], 1, 'cloth'); b.add(sph(1, 20, 14), WEISS, [0, 0.46, 0.08], [0, 0, 0], [0.125, 0.118, 0.155], 'cloth');
    b.add(cone(0.075, 0.26, 14), SCHNABEL, [0, 0.475, 0.31], [PI / 2 - 0.08, 0, 0], [1.05, 1, 0.62], 'gloss'); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) b.add(cone(0.011, 0.04, 5), '#fff', [q * (0.05 - i * 0.009), 0.435, 0.24 + i * 0.043], [PI, 0, 0], 1, 'gloss');
    for (const q of [-1, 1]) { b.add(sph(0.043, 12, 9), '#fff', [q * 0.092, 0.5, 0.15], [0, 0, 0], 1, 'gloss'); b.add(sph(0.021, 9, 7), INK, [q * 0.108, 0.497, 0.186], [0, 0, 0], 1, 'gloss'); b.add(rbox(0.1, 0.026, 0.03, 0.008), INK, [q * 0.09, 0.553, 0.178], [0, q * 0.3, q * 0.55]); }
    b.add(tor(0.118, 0.026, PI * 2, 24), RED, [0, 0.525, 0.06], [PI / 2 - 0.35, 0, 0], [1, 1.15, 1.5], 'cloth'); for (const q of [-1, 1]) b.add(rbox(0.05, 0.2, 0.016, 0.006), RED, [q * 0.035, 0.47, -0.13], [0.6, 0, q * 0.3], 1, 'cloth');
  },
  kiefer: (b) => { b.add(cone(0.058, 0.21, 12), '#e2720f', [0, 0, 0.09], [PI / 2, 0, 0], [1, 1, 0.45], 'gloss'); b.add(sph(1, 10, 7), '#d2324a', [0, 0.014, 0.08], [0, 0, 0], [0.026, 0.01, 0.07], 'gloss'); },
  fluegel: (b, q) => { b.add(sph(1, 18, 12), WEISS, [q * 0.04, -0.06, -0.08], [0.1, 0, q * 0.18], [0.05, 0.16, 0.29], 'cloth'); for (let i = 0; i < 3; i++) b.add(sph(1, 12, 8), i ? '#dfe5eb' : '#eef1f4', [q * 0.05, -0.1 - i * 0.03, -0.26 - i * 0.06], [0.25 + i * 0.12, 0, q * 0.15], [0.03, 0.06, 0.17], 'cloth'); },
  bein: (b) => { b.add(cyl(0.022, 0.022, 0.22, 8), SCHNABEL, [0, -0.11, 0]); for (let i = -1; i < 2; i++) b.add(rbox(0.045, 0.02, 0.15, 0.008), SCHNABEL, [i * 0.035, -0.215, 0.055], [0, i * 0.42, 0], 1, 'gloss'); },
};
const gans = (b) => { GANS.rumpf(b); dazu(b, GANS.hals, GANS.hals0); dazu(b, GANS.kiefer, [0, 0.5 + 0.42, 0.2 + 0.18], [0.35, 0, 0]); for (const q of [-1, 1]) { dazu(b, (u) => GANS.fluegel(u, q), [q * 0.22, 0.54, 0.05], [0, 0, q * 0.9]); dazu(b, GANS.bein, [q * 0.1, 0.23, 0.02], [q * 0.3, 0, 0]); } };
/** Kleines Sprühflugzeug, fliegt nach vorne (+z). Der Propeller ist ein eigenes Teil */
export const FLIEGER = {
  rumpf: (b) => {
    b.add(cap(0.36, 1.25, 20), '#f4c21d', [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1.05], 'gloss'); b.add(cone(0.34, 0.9, 18), '#f4c21d', [0, 0.05, -1.2], [-PI / 2, 0, 0], 1, 'gloss'); b.add(cyl(0.37, 0.35, 0.26, 22), INK, [0, 0, 0.86], [PI / 2, 0, 0], 1, 'gloss');
    b.add(rbox(3.3, 0.09, 0.62, 0.04), '#f4c21d', [0, -0.12, 0.2], [0, 0, 0], 1, 'gloss'); for (const q of [-1, 1]) { b.add(rbox(0.36, 0.1, 0.63, 0.04), INK, [q * 1.25, -0.118, 0.2], [0, 0, 0], 1, 'gloss'); b.add(cyl(0.035, 0.035, 0.34, 8), ALU, [q * 0.75, -0.3, 0.05], [0, 0, 0], 1, 'metal'); for (let i = 0; i < 4; i++) b.add(cone(0.05, 0.12, 8), '#6dff5a', [q * (0.45 + i * 0.32), -0.52, 0.02], [0, 0, 0], 1, 'glow', 1.1); b.add(cyl(0.02, 0.02, 0.5, 6), INK, [q * 0.32, -0.42, 0.55], [0, 0, q * 0.4]); b.add(tor(0.11, 0.055, PI * 2, 16), INK, [q * 0.42, -0.66, 0.55], [0, PI / 2, 0], 1, 'gloss'); }
    b.add(cyl(0.035, 0.035, 2.9, 10), ALU, [0, -0.46, 0.02], [0, 0, PI / 2], 1, 'metal'); b.add(rbox(1.15, 0.07, 0.36, 0.03), '#f4c21d', [0, 0.1, -1.45], [0, 0, 0], 1, 'gloss'); b.add(rbox(0.07, 0.6, 0.42, 0.03), RED, [0, 0.38, -1.45], [-0.25, 0, 0], 1, 'gloss');
    b.add(sph(1, 20, 14), KNOCHEN, [0, 0.55, -0.02], [0, 0, 0], [0.23, 0.22, 0.22]); b.add(rbox(0.2, 0.13, 0.16, 0.04), KNOCHEN, [0, 0.38, 0.07]); b.add(dome(0.245, PI / 2), '#7a4a22', [0, 0.57, -0.04], [-0.35, 0, 0], 1, 'gloss'); for (const q of [-1, 1]) { b.add(cyl(0.085, 0.085, 0.06, 16), ALU, [q * 0.09, 0.55, 0.19], [PI / 2, 0, 0], 1, 'metal'); b.add(cyl(0.065, 0.065, 0.065, 16), '#6dff5a', [q * 0.09, 0.55, 0.195], [PI / 2, 0, 0], 1, 'glow', 0.7); } b.add(rbox(0.12, 0.1, 0.62, 0.03), RED, [0.12, 0.36, -0.42], [0.25, 0.25, 0], 1, 'cloth');
  },
  propeller: (b) => { b.add(sph(0.12, 14, 10), RED, [0, 0, 0.04], [0, 0, 0], 1, 'gloss'); for (const q of [0, 1]) b.add(rbox(1.35, 0.13, 0.03, 0.012), '#7a4a22', [0, 0, 0], [0, 0, q * PI / 2 + 0.4], 1, 'gloss'); },
};
const wolken = (b, L) => L.forEach(([x, y, z, r, c]) => b.add(sph(r, 16, 12), c, [x, y, z], [0, 0, 0], [1, 0.85, 1], 'cloth'));
/** Liegender Sarg ohne Deckel, der Deckel ist ein eigenes Teil. Länge entlang z */
const SP = [[-0.26, -0.88], [0.26, -0.88], [0.4, 0.42], [0.24, 0.84], [-0.24, 0.84], [-0.4, 0.42]];
export const SARG = {
  kiste: (b) => { b.add(flat(SP, 0.4, 0.04), '#5a2f18', [0, 0, 0], [-PI / 2, 0, 0], 1, 'gloss'); b.add(flat(SP.map(([x, y]) => [x * 0.84, y * 0.9]), 0.06, 0.01), '#c30d28', [0, 0.24, 0], [-PI / 2, 0, 0], 1, 'cloth'); for (const q of [-1, 1]) for (const z of [-0.5, 0.05]) b.add(tor(0.09, 0.02, PI * 2, 16), GOLD, [q * 0.42, 0, z], [0, PI / 2, 0], 1, 'metal'); },
  deckel: (b) => { b.add(flat(SP, 0.12, 0.05), '#7b4a28', [0, 0, 0], [-PI / 2, 0, 0], 1, 'gloss'); b.add(flat(SP.map(([x, y]) => [x * 0.7, y * 0.78]), 0.1, 0.03), '#99602f', [0, 0.08, 0], [-PI / 2, 0, 0], 1, 'gloss'); b.add(sph(1, 14, 10), GOLD, [0, 0.17, -0.3], [0, 0, 0], [0.14, 0.05, 0.13], 'metal'); b.add(rbox(0.13, 0.05, 0.1, 0.02), GOLD, [0, 0.16, -0.16], [0, 0, 0], 1, 'metal'); for (const q of [-1, 1]) b.add(sph(0.035, 8, 6), INK, [q * 0.055, 0.205, -0.28]); },
  hut: (b) => { b.add(cyl(0.29, 0.29, 0.03, 26), INK, [0, 0, 0], [0, 0, 0], 1, 'gloss'); b.add(cyl(0.2, 0.18, 0.32, 24), INK, [0, 0.17, 0], [0, 0, 0], 1, 'gloss'); b.add(cyl(0.187, 0.185, 0.07, 24), RED, [0, 0.05, 0], [0, 0, 0], 1, 'cloth'); },
  brille: (b) => { for (const q of [-1, 1]) b.add(rbox(0.13, 0.09, 0.03, 0.02), INK, [q * 0.08, 0, 0], [0, q * 0.12, 0], 1, 'gloss'); b.add(rbox(0.3, 0.025, 0.03, 0.008), INK, [0, 0.03, -0.005], [0, 0, 0], 1, 'gloss'); },
};
/** Der Hut, wie er auf dem Kopf sitzt */
export const ALUHUT = (b) => {
    b.add(cone(0.72, 1.35, 8), ALU, [0, 0.22, 0], [0, 0.2, 0.05], 1, 'metal'); b.add(cone(0.66, 1.2, 7), '#eef2f7', [0.03, 0.2, 0.02], [0.05, 0.75, 0.02], [1.04, 1, 1.04], 'metal'); b.add(cyl(0.74, 0.82, 0.2, 11), ALU, [0, -0.46, 0], [0.04, 0, 0.03], 1, 'metal'); b.add(cyl(0.78, 0.72, 0.1, 9), '#f4f7fb', [0, -0.37, 0], [-0.05, 0.3, 0.04], 1, 'metal');
    for (let i = 0; i < 9; i++) { const a = i * 0.7; b.add(rbox(0.05, 0.42, 0.04, 0.01), i % 2 ? '#aeb8c6' : '#f4f7fb', [Math.sin(a) * 0.5, -0.05 + (i % 3) * 0.08, Math.cos(a) * 0.5], [Math.cos(a) * -0.48, a, Math.sin(a) * 0.5], 1, 'metal'); }
    b.add(cyl(0.02, 0.02, 0.36, 6), '#8f98a8', [0.06, 1.0, 0], [0, 0, -0.2], 1, 'metal'); b.add(sph(0.075, 12, 9), RED, [0.1, 1.2, 0], [0, 0, 0], 1, 'glow', 1.5);
  };
export const NEUE = {
  gans: (b) => dazu(b, gans, [-0.12, -0.92, 0], [0.08, 0.62, 0], 1.68),
  tanzsarg: (b) => dazu(b, (u) => {
    dazu(u, SARG.kiste, [0, 0.32, -0.1], [0.1, 0, 0.13]); dazu(u, SARG.deckel, [-0.05, 0.62, -0.1], [0.1, 0, 0.13]);
    for (const q of [-1, 1]) { const x = q * 0.62, y = q * 0.09; u.add(sph(1, 20, 14), KNOCHEN, [x, 0.02 + y, 0.55], [0, 0, 0], [0.24, 0.23, 0.22]); u.add(rbox(0.2, 0.14, 0.17, 0.04), KNOCHEN, [x, -0.17 + y, 0.61]); dazu(u, SARG.brille, [x, 0.04 + y, 0.77]); dazu(u, SARG.hut, [x, 0.2 + y, 0.52], [-0.1, 0, q * -0.15], 1.05); for (let i = 0; i < 3; i++) u.add(rbox(0.02, 0.07, 0.03, 0.005), INK, [x + (i - 1) * 0.05, -0.19 + y, 0.7]); u.add(cyl(0.05, 0.05, 0.3, 8), KNOCHEN, [x, -0.38 + y, 0.52]); u.add(cap(0.045, 0.62, 8), KNOCHEN, [x, -0.42 + y, 0.52], [0, 0, PI / 2]); for (const s of [-1, 1]) u.add(cone(0.08, 0.14, 8), RED, [x + s * 0.07, -0.36 + y, 0.6], [0, 0, s * PI / 2], 1, 'cloth'); }
  }, [0.1, 0.04, 0], [0.18, -0.35, 0], 0.93),
  bewertung: (b) => dazu(b, (u) => {
    u.add(rbox(0.98, 1.75, 0.14, 0.12), INK, [0, 0, 0], [0, 0, 0], 1, 'gloss'); u.add(rbox(0.84, 1.5, 0.05, 0.07), '#fffaf0', [0, 0, 0.07]); u.add(sph(1, 18, 12), '#ffd9b8', [0, 0.38, 0.1], [0, 0, 0], [0.26, 0.26, 0.05], 'gloss'); for (const s of [-1, 1]) { u.add(sph(0.032, 9, 7), INK, [s * 0.09, 0.42, 0.155]); u.add(rbox(0.1, 0.022, 0.02, 0.006), INK, [s * 0.09, 0.485, 0.15], [0, 0, s * 0.4]); } u.add(tor(0.085, 0.017, PI, 12), INK, [0, 0.25, 0.15]);
    for (let i = 0; i < 5; i++) u.add(starGeo(0.095, 0.045, 0.03), i ? '#c9c4cc' : '#ffb400', [(i - 2) * 0.165, -0.08, 0.12], [0, 0, 0], 1, i ? 'cloth' : 'gloss'); for (let i = 0; i < 3; i++) u.add(rbox(0.62 - i * 0.12, 0.045, 0.02, 0.01), '#6b6070', [-i * 0.06, -0.3 - i * 0.12, 0.1]); u.add(starGeo(0.4, 0.19, 0.14), '#ffb400', [0.48, 0.78, 0.18], [0, 0, 0.25], 1, 'gloss');
  }, [-0.08, -0.12, 0], [0.05, -0.35, 0.12], 0.93),
  aluhut: (b) => dazu(b, ALUHUT, [-0.02, -0.2, 0], [0, 0, 0], 0.86),
  chemtrails: (b) => dazu(b, (u) => { dazu(u, FLIEGER.rumpf, [0, 0.1, 0.35], [0, 0, 0], 0.62); dazu(u, FLIEGER.propeller, [0, 0.1, 1.0], [0, 0, 0], 0.62); wolken(u, [[-0.7, -0.25, -0.3, 0.2, '#8fe04a'], [-0.78, -0.3, -0.65, 0.28, '#a4ee5a'], [-0.72, -0.28, -1.1, 0.36, '#8fe04a'], [0.7, -0.25, -0.3, 0.2, '#b26cf0'], [0.78, -0.3, -0.65, 0.28, '#c58aff'], [0.72, -0.28, -1.1, 0.36, '#b26cf0']]); }, [0.05, 0, 0.1], [0.5, 0.75, 0.12], 0.86),
};
