// Die acht Figuren. Jede besteht aus Gelenken: body, head, armL, armR, legL, legR.
import * as THREE from 'three';
import { Build, sph, cyl, cone, cap, tor, rbox, dome, flat } from './build.js';
const RED = '#b3051d', BONE = '#f3ead2', STEEL = '#cfd6e0', INK = '#1d1420';

const eye = (b, x, y, z, r = 0.1, o = {}) => { const { w = '#ffffff', p = INK, look = [0, 0] } = o; b.add(sph(1), w, [x, y, z], [0, 0, 0], [r, r * 1.15, r * 0.6], 'gloss'); b.add(sph(1), p, [x + look[0], y + look[1], z + r * 0.42], [0, 0, 0], [r * 0.5, r * 0.62, r * 0.3], 'gloss'); b.add(sph(1), '#fff', [x + look[0] + r * 0.18, y + look[1] + r * 0.25, z + r * 0.68], [0, 0, 0], r * 0.16, 'glow'); };
const brow = (b, x, y, z, a, c = INK, w = 0.16) => b.add(cap(0.025, w, 6), c, [x, y, z], [0, 0, Math.PI / 2 + a]);
const legs = (J, c, foot = c, sp = 0.2) => { for (const s of [-1, 1]) { const b = J[s < 0 ? 'legR' : 'legL']; b.add(cyl(0.11, 0.1, 0.32), c, [0, -0.14, 0]); b.add(sph(1), foot, [0, -0.31, 0.07], [0, 0, 0], [0.15, 0.1, 0.22]); b.at = [s * sp, 0.4, 0]; } };
const arm = (J, k, c, hand = c, len = 0.3, at = [0.5, 0.98, 0]) => { const b = J[k], s = k === 'armL' ? 1 : -1; b.add(cap(0.1, len), c, [0, -len / 2 - 0.02, 0]); b.add(sph(0.135), hand, [0, -len - 0.1, 0]); b.at = [s * at[0], at[1], at[2]]; b.rest = s * 0.45; b.hand = -len - 0.1; };
const blood = (b, list) => list.forEach(([x, y, z, r, sy = 1]) => b.add(sph(1, 10, 8), RED, [x, y, z], [0, 0, 0], [r, r * sy, r * 0.35], 'gloss'));
const knife = (b, y, s = 1, c = '#5b3a26') => { b.add(cyl(0.035, 0.04, 0.2 * s), c, [0, y, 0.1], [Math.PI / 2, 0, 0]); b.add(flat([[0, -0.06], [0.42, -0.06], [0.5, 0], [0.42, 0.07], [0, 0.07]], 0.015, 0.008), STEEL, [0, y, 0.18], [0, -Math.PI / 2, 0], s, 'metal'); b.add(sph(1, 8, 6), RED, [0.012, y, 0.18 + 0.38 * s], [0, 0, 0], [0.012, 0.05, 0.1], 'gloss'); };

const DEF = {
  schwein(J) {
    const c = '#f7a3b6', d = '#e77f98';
    J.body.add(sph(1), c, [0, 0.78, 0], [0, 0, 0], [0.52, 0.5, 0.46]);
    J.body.add(dome(1, 1.5, 2.3, 0.42, 0.75), '#fffdf6', [0, 0.77, 0.02], [0, 0, 0], [0.545, 0.53, 0.485]);
    J.body.add(tor(0.33, 0.022), '#fffdf6', [0, 1.17, 0.02], [Math.PI / 2 - 0.15, 0, 0]);
    blood(J.body, [[0.12, 0.85, 0.47, 0.11], [0.2, 0.7, 0.45, 0.06, 1.8], [-0.17, 0.66, 0.46, 0.08], [0.02, 0.6, 0.49, 0.05, 1.5]]);
    J.body.add(tor(0.07, 0.025, 5), d, [0, 0.8, -0.48], [0, 0.6, 0]);
    const h = J.head; h.add(sph(1), c, [0, 0.3, 0], [0, 0, 0], [0.43, 0.39, 0.38]);
    h.add(cyl(0.16, 0.175, 0.14), d, [0, 0.24, 0.4], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { h.add(sph(0.04), '#8f3550', [s * 0.06, 0.24, 0.47], [0, 0, 0], [0.8, 1.2, 0.5]); h.add(cone(0.14, 0.24, 10), d, [s * 0.29, 0.62, 0.02], [0.35, 0, -s * 0.5], [1, 1, 0.45]); eye(h, s * 0.16, 0.38, 0.32, 0.085); brow(h, s * 0.17, 0.51, 0.34, s * 0.35, '#8f3550'); }
    h.add(cyl(0.2, 0.17, 0.16), '#fffdf6', [0, 0.72, -0.02]); h.add(sph(1), '#fffdf6', [0, 0.86, -0.02], [0, 0, 0], [0.27, 0.15, 0.27]);
    arm(J, 'armL', c, d); arm(J, 'armR', c, d); legs(J, c, '#7a3b4c');
    const r = J.armR; r.add(cyl(0.035, 0.035, 0.26), '#5b3a26', [0, -0.42, 0.12], [Math.PI / 2, 0, 0]); r.add(rbox(0.3, 0.3, 0.03, 0.03), STEEL, [0, -0.34, 0.4], [0, Math.PI / 2, 0], 1, 'metal'); r.add(sph(1, 8, 6), RED, [0.02, -0.25, 0.44], [0, 0, 0], [0.015, 0.09, 0.1], 'gloss');
  },
  hase(J) {
    const f = '#d9cfe0', w = '#f8fbff';
    J.body.add(cyl(0.3, 0.46, 0.66), w, [0, 0.72, 0]); J.body.add(sph(1), w, [0, 1.03, 0], [0, 0, 0], [0.31, 0.16, 0.29]);
    J.body.add(rbox(0.02, 0.6, 0.02, 0.005), '#b9c3d4', [0, 0.72, 0.385], [-0.24, 0, 0]);
    J.body.add(tor(0.2, 0.025, Math.PI), '#2b3340', [0, 1.06, 0.2], [Math.PI + 0.35, 0, 0]); J.body.add(cyl(0.06, 0.06, 0.03), STEEL, [0.02, 0.83, 0.37], [Math.PI / 2 - 0.2, 0, 0], 1, 'metal');
    blood(J.body, [[-0.15, 0.72, 0.4, 0.1, 1.3], [0.16, 0.55, 0.42, 0.13], [0.24, 0.8, 0.31, 0.05], [-0.22, 0.5, 0.4, 0.05, 2]]);
    const h = J.head; h.add(sph(1), f, [0, 0.27, 0], [0, 0, 0], [0.37, 0.35, 0.34]);
    h.add(cap(0.085, 0.42), f, [0.14, 0.8, -0.03], [0, 0, -0.12]); h.add(cap(0.05, 0.38), '#f2a7bd', [0.145, 0.8, 0.035], [0, 0, -0.12], [1, 1, 0.5]);
    h.add(cap(0.085, 0.2), f, [-0.15, 0.68, -0.03], [0, 0, 0.15]); h.add(cap(0.08, 0.2), f, [-0.29, 0.77, 0.02], [0, 0, 1.75]);
    for (const s of [-1, 1]) { eye(h, s * 0.15, 0.33, 0.28, 0.1, { p: '#c0122e', w: '#fff3f3' }); h.add(sph(1), '#fff', [s * 0.08, 0.15, 0.3], [0, 0, 0], [0.11, 0.085, 0.09]); h.add(rbox(0.065, 0.12, 0.03, 0.012), '#fff', [s * 0.036, 0.055, 0.34], [0, 0, 0], 1, 'gloss'); }
    h.add(sph(0.05), '#e2607f', [0, 0.215, 0.375]); h.add(tor(0.36, 0.022), '#2b3340', [0, 0.45, 0], [Math.PI / 2 - 0.15, 0, 0]); h.add(cyl(0.11, 0.11, 0.025), STEEL, [0, 0.53, 0.33], [Math.PI / 2 - 0.4, 0, 0], 1, 'metal');
    arm(J, 'armL', w, '#d42a45', 0.3, [0.36, 1.0, 0]); arm(J, 'armR', w, '#d42a45', 0.3, [0.36, 1.0, 0]); legs(J, f, f, 0.18);
    const r = J.armR; r.add(rbox(0.09, 0.16, 0.05, 0.02), '#e0962b', [0, -0.42, 0.12], [0, Math.PI / 2, 0]); const t = [[0, 0.06]]; for (let i = 0; i <= 8; i++) { t.push([i * 0.06, -0.05], [i * 0.06 + 0.03, -0.09]); } t.push([0.52, 0.06]); r.add(flat(t.reverse(), 0.012, 0.004), STEEL, [0, -0.4, 0.17], [0, -Math.PI / 2, 0], 1, 'metal'); r.add(sph(1, 8, 6), RED, [0.012, -0.45, 0.45], [0, 0, 0], [0.012, 0.05, 0.18], 'gloss');
  },
  kaktus(J) {
    const c = '#4bab57', d = '#2f8443';
    J.body.add(cyl(0.42, 0.32, 0.36), '#c9673d', [0, 0.56, 0]); J.body.add(cyl(0.47, 0.47, 0.1), '#dd7a4c', [0, 0.74, 0]);
    J.body.add(cap(0.34, 0.56, 16), c, [0, 1.12, 0]); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; J.body.add(cap(0.045, 0.72, 6), d, [Math.sin(a) * 0.315, 1.12, Math.cos(a) * 0.315]); for (let k = 0; k < 4; k++) { const e = a + 0.31, y = 0.88 + k * 0.17; if (Math.cos(e) > 0.6 && y > 1.05 && y < 1.5) continue; J.body.add(cone(0.014, 0.13, 5), '#fdf3cf', [Math.sin(e) * 0.38, y, Math.cos(e) * 0.38], [Math.PI / 2, e, 0, 'YXZ']); } }
    const h = J.head; for (const s of [-1, 1]) { eye(h, s * 0.13, 0.17, 0.32, 0.12, { look: [0, 0.02] }); brow(h, s * 0.14, 0.35, 0.3, -s * 0.35, '#1f5a30'); h.add(sph(1), '#ff9db0', [s * 0.24, 0.03, 0.27], [0, 0, 0], [0.06, 0.035, 0.03]); }
    h.add(tor(0.09, 0.02, Math.PI), INK, [0, 0.04, 0.345], [Math.PI, 0, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; h.add(sph(1), '#ff5fa0', [Math.cos(a) * 0.1, 0.52, Math.sin(a) * 0.1], [0, 0, 0], [0.085, 0.045, 0.085]); } h.add(sph(0.06), '#ffd84f', [0, 0.54, 0]);
    for (const k of ['armL', 'armR']) { const b = J[k], s = k === 'armL' ? 1 : -1; b.add(cap(0.115, 0.24), c, [s * 0.16, 0, 0], [0, 0, Math.PI / 2]); b.add(cap(0.115, 0.24), c, [s * 0.32, 0.17, 0]); for (let i = 0; i < 5; i++) b.add(cone(0.013, 0.12, 5), '#fdf3cf', [s * (0.44 - (i % 2) * 0.1), 0.05 + i * 0.07, 0.06], [0.5, 0, -s * 1.4]); blood(b, [[s * 0.33, 0.3, 0.1, 0.06, 1.2]]); b.at = [s * 0.3, 1.1, 0]; b.rest = 0; b.hand = 0.3; }
    legs(J, '#c9673d', '#7e3d24', 0.17); J.head.at = [0, 1.05, 0];
  },
  huhn(J) {
    const c = '#fff6e6', d = '#ecdcc0';
    J.body.add(sph(1), c, [0, 0.8, 0], [0.15, 0, 0], [0.45, 0.46, 0.53]); for (let i = 0; i < 5; i++) J.body.add(cap(0.07, 0.3), i % 2 ? d : c, [(i - 2) * 0.09, 1.03, -0.5], [-0.75, 0, -(i - 2) * 0.22]);
    J.body.add(cap(0.17, 0.2), c, [0, 1.2, 0.17], [0.15, 0, 0]);
    const h = J.head; h.add(cyl(0.165, 0.175, 0.1), RED, [0, 0.23, 0.16], [0.15, 0, 0], 1, 'gloss'); h.add(cyl(0.055, 0.055, 0.16), BONE, [0, 0.31, 0.17], [0.15, 0, 0]); for (let i = 0; i < 6; i++) { const a = i * 1.05; h.add(cap(0.03, 0.07 + (i % 3) * 0.05, 6), RED, [Math.sin(a) * 0.17, 0.17 - (i % 3) * 0.03, 0.15 + Math.cos(a) * 0.165], [0, 0, 0], 1, 'gloss'); }
    blood(J.body, [[0.1, 1.02, 0.45, 0.09, 1.7], [-0.13, 0.92, 0.49, 0.06, 1.4]]);
    for (const k of ['armL', 'armR']) { const b = J[k], s = k === 'armL' ? 1 : -1; b.add(sph(1), d, [s * 0.05, -0.2, 0], [0, 0, 0], [0.09, 0.28, 0.24]); b.at = [s * 0.42, 1.0, 0]; b.rest = s * 0.25; b.hand = -0.3; }
    const L = J.armL; L.add(sph(1), c, [0.14, -0.3, 0.28], [0, 0, 0], [0.2, 0.22, 0.2]); L.add(cone(0.08, 0.2, 10), '#f7a21c', [0.14, -0.32, 0.53], [Math.PI / 2, 0, 0]); L.add(sph(0.06), '#e0203c', [0.14, -0.45, 0.45], [0, 0, 0], [0.8, 1.3, 0.8]); for (let i = 0; i < 3; i++) L.add(sph(0.075), '#e0203c', [0.14, -0.06 + (i === 1 ? 0.03 : 0), 0.2 + i * 0.09]); eye(L, 0.05, -0.25, 0.43, 0.07, { look: [-0.01, 0.02] }); eye(L, 0.23, -0.25, 0.43, 0.085, { look: [0.02, -0.02] }); L.add(cyl(0.11, 0.1, 0.05), RED, [0.14, -0.52, 0.25], [0, 0, 0], 1, 'gloss');
    for (const s of [-1, 1]) { const b = J[s < 0 ? 'legR' : 'legL']; b.add(cyl(0.04, 0.035, 0.32), '#f7a21c', [0, -0.16, 0]); for (const a of [-0.5, 0, 0.5]) b.add(cap(0.032, 0.15, 6), '#f7a21c', [Math.sin(a) * 0.09, -0.35, 0.07 + Math.cos(a) * 0.05], [Math.PI / 2, 0, -a]); b.at = [s * 0.17, 0.42, 0]; }
    J.head.at = [0, 1.2, 0];
  },
  toast(J) {
    const sh = (k) => { const s = new THREE.Shape(); s.moveTo(-0.42 * k, -0.46 * k); s.lineTo(0.42 * k, -0.46 * k); s.lineTo(0.42 * k, 0.2 * k); s.bezierCurveTo(0.66 * k, 0.3 * k, 0.55 * k, 0.62 * k, 0.28 * k, 0.6 * k); s.bezierCurveTo(0.1 * k, 0.64 * k, -0.1 * k, 0.64 * k, -0.28 * k, 0.6 * k); s.bezierCurveTo(-0.55 * k, 0.62 * k, -0.66 * k, 0.3 * k, -0.42 * k, 0.2 * k); return s; };
    const ex = (k, d) => { const g = new THREE.ExtrudeGeometry(sh(k), { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
    J.body.add(ex(1, 0.2), '#a8622c', [0, 0.92, 0]); J.body.add(ex(0.88, 0.24), '#f0c98c', [0, 0.92, 0]);
    J.body.add(sph(1), '#4a2712', [-0.36, 1.42, 0], [0, 0, 0.5], [0.23, 0.13, 0.175]); J.body.add(sph(1), '#6d3d1c', [0.3, 0.55, 0.1], [0, 0, 0], [0.14, 0.09, 0.09]);
    J.body.add(rbox(0.26, 0.2, 0.08, 0.05), '#ffe267', [0.18, 1.4, 0.2], [0, 0, 0.2], 1, 'gloss'); J.body.add(cap(0.045, 0.14), '#ffe267', [0.24, 1.25, 0.2], [0, 0, 0], 1, 'gloss');
    const h = J.head; for (const s of [-1, 1]) eye(h, s * 0.17, 0.08, 0.17, 0.12, { look: [0, s * 0.02] }); h.add(sph(1), INK, [0, -0.14, 0.17], [0, 0, 0], [0.13, 0.08, 0.03]); h.add(sph(1), '#e0506a', [0, -0.17, 0.185], [0, 0, 0], [0.08, 0.04, 0.03]); h.add(cap(0.035, 0.04, 6), '#8fd3ff', [0.33, 0.2, 0.17], [0, 0, 0.4], 1, 'gloss');
    blood(J.body, [[-0.25, 0.62, 0.17, 0.09], [-0.18, 0.55, 0.17, 0.05, 1.6]]);
    arm(J, 'armL', '#4a2712', '#fff', 0.3, [0.5, 0.95, 0]); arm(J, 'armR', '#4a2712', '#fff', 0.3, [0.5, 0.95, 0]); legs(J, '#4a2712', '#e0304a'); J.head.at = [0, 1.02, 0];
    J.armR.add(cyl(0.03, 0.03, 0.3), STEEL, [0, -0.42, 0.14], [Math.PI / 2, 0, 0], 1, 'metal'); J.armR.add(rbox(0.16, 0.03, 0.03, 0.01), STEEL, [0, -0.42, 0.3], [0, 0, 0], 1, 'metal'); for (const x of [-0.065, 0, 0.065]) J.armR.add(cone(0.018, 0.2, 6), STEEL, [x, -0.42, 0.41], [Math.PI / 2, 0, 0], 1, 'metal');
  },
  oma(J) {
    const c = '#8d62c9';
    J.body.add(cyl(0.22, 0.5, 0.72), c, [0, 0.66, 0]); J.body.add(cyl(0.505, 0.52, 0.07), '#f4e6ff', [0, 0.31, 0]); J.body.add(sph(1), c, [0, 1.0, 0], [0, 0, 0], [0.27, 0.15, 0.22]); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; J.body.add(sph(0.045), '#ffd9ec', [Math.sin(a) * 0.4, 0.5 + (i % 3) * 0.12, Math.cos(a) * 0.4]); }
    for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35; J.body.add(sph(0.042), '#fffaf0', [Math.sin(a) * 0.21, 1.05 - Math.cos(a) * 0.09, Math.cos(a) * 0.2 + 0.03], [0, 0, 0], 1, 'gloss'); } J.body.add(cyl(0.06, 0.06, 0.2), BONE, [0, 1.13, 0]);
    const h = J.head; h.add(sph(1), BONE, [0, 0.34, 0], [0, 0, 0], [0.36, 0.34, 0.34]); h.add(rbox(0.36, 0.17, 0.28, 0.06), BONE, [0, 0.09, 0.08]); for (let i = 0; i < 5; i++) h.add(rbox(0.012, 0.09, 0.02, 0.004), '#5e5347', [(i - 2) * 0.06, 0.08, 0.235]); h.add(cone(0.045, 0.08, 3), INK, [0, 0.23, 0.32]);
    for (const s of [-1, 1]) { h.add(sph(1), INK, [s * 0.14, 0.34, 0.26], [0, 0, 0], [0.105, 0.11, 0.08]); h.add(sph(0.032), '#ffb13d', [s * 0.14, 0.34, 0.345], [0, 0, 0], 1, 'glow', 2); h.add(tor(0.125, 0.016), '#d64f8b', [s * 0.145, 0.34, 0.36], [0, s * 0.2, 0]); h.add(sph(1), '#d9d3e6', [s * 0.27, 0.5, -0.02], [0, 0, 0], [0.16, 0.17, 0.26]); }
    h.add(sph(1), '#d9d3e6', [0, 0.6, -0.05], [0, 0, 0], [0.32, 0.14, 0.31]); h.add(sph(0.17), '#e6e1f0', [0, 0.76, -0.1]); h.add(cap(0.018, 0.5, 6), '#ff6fa3', [0, 0.77, -0.1], [0, 0, 1.2]);
    for (const k of ['armL', 'armR']) { const b = J[k], s = k === 'armL' ? 1 : -1; b.add(sph(0.12), c, [0, -0.02, 0]); b.add(cap(0.045, 0.28, 8), BONE, [0, -0.2, 0]); b.add(sph(0.075), BONE, [0, -0.38, 0]); b.at = [s * 0.29, 1.0, 0]; b.rest = s * 0.4; b.hand = -0.38; }
    J.armR.add(cyl(0.03, 0.03, 0.62), '#6b3f22', [0, -0.52, 0.12]); J.armR.add(tor(0.08, 0.03, Math.PI), '#6b3f22', [0, -0.21, 0.04], [0, Math.PI / 2, 0]);
    J.armL.add(rbox(0.26, 0.2, 0.12, 0.04), '#d64f8b', [0, -0.62, 0], [0, 1.57, 0]); J.armL.add(tor(0.09, 0.015, Math.PI), '#ffd84f', [0, -0.52, 0], [0, 1.57, 0]);
    for (const s of [-1, 1]) { const b = J[s < 0 ? 'legR' : 'legL']; b.add(cyl(0.045, 0.045, 0.3), BONE, [0, -0.15, 0]); b.add(sph(1), '#ff9ecf', [0, -0.32, 0.06], [0, 0, 0], [0.12, 0.08, 0.2]); b.at = [s * 0.16, 0.4, 0]; } J.head.at = [0, 1.2, 0];
  },
  ente(J) {
    const c = '#ffd034', d = '#f0b41c', o = '#ff8420';
    J.body.add(sph(1), c, [0, 0.76, -0.02], [0.1, 0, 0], [0.46, 0.44, 0.52]); J.body.add(cone(0.2, 0.36, 10), c, [0, 0.98, -0.52], [-0.95, 0, 0], [1.2, 1, 0.6]); J.body.add(sph(1), '#ffe48a', [0, 0.72, 0.16], [0, 0, 0], [0.34, 0.35, 0.36]);
    J.body.add(cone(0.1, 0.14, 4), '#c9122f', [0.11, 1.13, 0.36], [0, 0, 1.57]); J.body.add(cone(0.1, 0.14, 4), '#c9122f', [-0.11, 1.13, 0.36], [0, 0, -1.57]); J.body.add(sph(0.05), '#8f0b20', [0, 1.13, 0.38]);
    const h = J.head; h.add(sph(1), c, [0, 0.27, 0], [0, 0, 0], [0.37, 0.36, 0.35]); h.add(sph(1), o, [0, 0.19, 0.4], [0.1, 0, 0], [0.2, 0.06, 0.2]); h.add(sph(1), '#e26a10', [0, 0.13, 0.36], [0.2, 0, 0], [0.16, 0.045, 0.15]);
    for (const s of [-1, 1]) { eye(h, s * 0.15, 0.36, 0.28, 0.1, { look: [-s * 0.02, -0.01] }); h.add(rbox(0.25, 0.06, 0.06, 0.025), '#7a4a00', [s * 0.16, 0.5, 0.31], [0, 0, s * 0.42]); } for (let i = 0; i < 3; i++) h.add(cap(0.03, 0.14, 6), d, [(i - 1) * 0.07, 0.66, -0.04], [-0.3, 0, -(i - 1) * 0.5]);
    for (const k of ['armL', 'armR']) { const b = J[k], s = k === 'armL' ? 1 : -1; b.add(sph(1), d, [0, -0.2, 0], [0, 0, 0], [0.1, 0.27, 0.19]); b.at = [s * 0.42, 0.98, 0]; b.rest = s * 0.4; b.hand = -0.4; } knife(J.armR, -0.4, 1.15); blood(J.body, [[0.2, 0.75, 0.47, 0.07, 1.4]]);
    for (const s of [-1, 1]) { const b = J[s < 0 ? 'legR' : 'legL']; b.add(cyl(0.05, 0.045, 0.28), o, [0, -0.15, 0]); b.add(sph(1), o, [0, -0.33, 0.1], [0, 0, 0], [0.15, 0.045, 0.22]); b.at = [s * 0.18, 0.4, 0]; } J.head.at = [0, 1.12, 0.05];
  },
  schnee(J) {
    const c = '#f4fbff', sh = '#cfe8f7';
    J.body.add(sph(1), c, [0, 0.72, 0], [0, 0, 0], [0.5, 0.46, 0.5]); for (const y of [0.62, 0.78, 0.94]) J.body.add(sph(0.045), INK, [0, y, 0.49 - Math.abs(y - 0.74) * 0.35]);
    J.body.add(tor(0.3, 0.085), '#d7263d', [0, 1.13, 0], [Math.PI / 2, 0, 0]); J.body.add(rbox(0.16, 0.42, 0.07, 0.03), '#d7263d', [0.18, 0.93, 0.42], [-0.25, 0, 0.12]); J.body.add(rbox(0.165, 0.05, 0.075, 0.01), '#fff', [0.165, 0.83, 0.45], [-0.25, 0, 0.12]);
    for (let i = 0; i < 6; i++) J.body.add(cap(0.035, 0.06 + (i % 3) * 0.04, 6), sh, [Math.sin(i * 1.05) * 0.45, 0.4 - (i % 3) * 0.02, Math.cos(i * 1.05) * 0.45], [0, 0, 0], 1, 'gloss');
    const h = J.head; h.add(sph(1), c, [0, 0.25, 0], [0, 0, 0], [0.36, 0.34, 0.35]); h.add(cone(0.075, 0.42, 10), '#ff7a1a', [0, 0.23, 0.5], [Math.PI / 2 + 0.12, 0, 0]); for (const s of [-1, 1]) { h.add(sph(0.065), INK, [s * 0.14, 0.34, 0.31], [0, 0, 0], 1, 'gloss'); h.add(sph(0.016), '#fff', [s * 0.14 + 0.02, 0.365, 0.37], [0, 0, 0], 1, 'glow'); brow(h, s * 0.15, 0.46, 0.29, -s * 0.4, '#5b4030'); } for (let i = 0; i < 5; i++) h.add(sph(0.026), INK, [(i - 2) * 0.065, 0.09 - Math.abs(i - 2) * -0.018, 0.325]);
    h.add(cyl(0.4, 0.4, 0.045), '#2a2338', [0, 0.53, 0], [0.05, 0, 0.12]); h.add(cyl(0.25, 0.27, 0.36), '#2a2338', [-0.02, 0.72, 0], [0.05, 0, 0.12]); h.add(cyl(0.276, 0.28, 0.08), '#d7263d', [0, 0.59, 0], [0.05, 0, 0.12]);
    for (const k of ['armL', 'armR']) { const b = J[k], s = k === 'armL' ? 1 : -1; b.add(cyl(0.03, 0.04, 0.5, 8), '#6b4a30', [0, -0.24, 0]); for (const a of [-0.6, 0, 0.6]) b.add(cyl(0.015, 0.022, 0.16, 6), '#6b4a30', [Math.sin(a) * 0.05, -0.54, 0], [0, 0, a]); b.at = [s * 0.42, 1.0, 0]; b.rest = s * 0.6; b.hand = -0.5; }
    const r = J.armR; r.add(cyl(0.1, 0.12, 0.26), '#ff5fa0', [0, -0.45, 0.16], [Math.PI / 2, 0, 0]); r.add(sph(0.12), '#ff5fa0', [0, -0.45, 0.04]); r.add(cyl(0.075, 0.075, 0.02), '#ff9a3d', [0, -0.45, 0.295], [Math.PI / 2, 0, 0], 1, 'glow', 1.6); r.add(cap(0.045, 0.15), '#d63f80', [0, -0.6, 0.03]);
    for (const s of [-1, 1]) { const b = J[s < 0 ? 'legR' : 'legL']; b.add(sph(1), c, [0, -0.24, 0.06], [0, 0, 0], [0.19, 0.17, 0.23]); b.at = [s * 0.2, 0.4, 0]; } J.head.at = [0, 1.16, 0];
  },
};
const KEYS = ['body', 'head', 'armL', 'armR', 'legL', 'legR'], proto = {};
function getProto(id) {
  if (proto[id]) return proto[id];
  const J = Object.fromEntries(KEYS.map((k) => [k, new Build()])); DEF[id](J); if (!J.head.at) J.head.at = [0, 1.12, 0];
  return (proto[id] = Object.fromEntries(KEYS.map((k) => [k, { g: J[k].mesh(), at: J[k].at || [0, 0, 0], rest: J[k].rest || 0 }])));
}
/** Spielfigur mit Bewegungsanimation */
export class Actor extends THREE.Group {
  constructor(id) {
    super(); this.cid = id; this.J = {}; this.rig = new THREE.Group(); this.add(this.rig); const p = getProto(id);
    for (const k of KEYS) { const g = p[k].g.clone(); g.position.set(...p[k].at); this.J[k] = g; this.rig.add(g); }
    this.rest = { L: p.armL.rest, R: p.armR.rest }; this.phase = Math.random() * 9; this.sp = 0; this.mode = 'idle'; this.t = 0; this.squash = 0; this.hitT = 0; this.actT = 0;
  }
  /** Teile für die Bluteffekte */
  parts() { return KEYS.map((k) => this.J[k]); }
  anim(dt) {
    this.t += dt; const J = this.J, t = this.t + this.phase, run = Math.min(1, this.sp / 4); this.phase += dt * this.sp * 1.6;
    const w = Math.sin(this.phase * 1.55 + t * 0.0), R = this.rig; this.hitT = Math.max(0, this.hitT - dt); this.actT = Math.max(0, this.actT - dt);
    J.legL.rotation.x = w * 1.0 * run; J.legR.rotation.x = -w * 1.0 * run;
    J.armL.rotation.set(-w * 0.9 * run, 0, this.rest.L * (1 + 0.15 * Math.sin(t * 2.2))); J.armR.rotation.set(w * 0.9 * run, 0, this.rest.R * (1 + 0.15 * Math.sin(t * 2.2 + 1)));
    R.position.y = Math.abs(Math.cos(this.phase * 1.55)) * 0.09 * run + 0.015 * Math.sin(t * 2.4); R.rotation.set(run * 0.13, 0, w * 0.05 * run);
    J.head.rotation.set(-run * 0.08 + Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.7) * 0.18 * (1 - run), Math.sin(t * 1.9) * 0.04);
    if (this.mode === 'air') { J.armL.rotation.z = 2.3; J.armR.rotation.z = -2.3; J.legL.rotation.x = 0.7; J.legR.rotation.x = -0.4; }
    if (this.mode === 'cheer') { const b = Math.abs(Math.sin(t * 7)); R.position.y = b * 0.35; J.armL.rotation.z = 2.5 + b * 0.3; J.armR.rotation.z = -2.5 - b * 0.3; }
    if (this.mode === 'sad') { R.rotation.x = 0.25; J.head.rotation.x = 0.4; J.armL.rotation.z = 0.1; J.armR.rotation.z = -0.1; }
    if (this.mode === 'stun') { R.rotation.z = Math.sin(t * 16) * 0.16; J.head.rotation.z = Math.sin(t * 11) * 0.35; J.armL.rotation.z = 1.4; J.armR.rotation.z = -1.4; }
    if (this.mode === 'flat') { R.scale.y = 0.18; } else if (R.scale.y < 0.5) this.squash = 0.4;
    if (this.mode === 'carry') { J.armL.rotation.set(-2.6, 0, 0.2); J.armR.rotation.set(-2.6, 0, -0.2); }
    if (this.actT > 0) { const k = Math.sin(Math.min(1, this.actT / 0.25) * Math.PI); J.armL.rotation.x = -1.5 * k; J.armR.rotation.x = -1.7 * k; R.rotation.x += 0.35 * k; }
    if (this.hitT > 0) R.rotation.x -= 0.5 * Math.sin(this.hitT * 8);
    if (this.mode !== 'flat') { this.squash *= Math.exp(-dt * 7); const s = this.squash * Math.cos(this.t * 22); R.scale.set(1 + s * 0.6, 1 - s, 1 + s * 0.6); }
  }
}
