// Bühnenbild der Zeitmaschine: Zifferblatt mit Strudel, Zahnräder, und ein Fuss aus der Kreidezeit
import * as THREE from 'three';
import { Build, sph, cyl, cone, cap, tor, rbox, canvasTex, starGeo } from './build.js'; import { studio, two } from './arena3.js'; import { GOLD, BONE, TAU, skull } from './kit.js';
const { sin, cos, max, min, PI, exp } = Math, now = () => performance.now() / 1000, KUPFER = '#b8683a', bau = (f) => { const b = new Build(); f(b); return b.mesh(); };
const rad = (r, n, c) => bau((b) => { b.add(tor(r, r * 0.13, TAU, 40), c, [0, 0, 0], [0, 0, 0], 1, 'metal'); b.add(cyl(r * 0.26, r * 0.26, r * 0.34, 22), GOLD, [0, 0, 0], [PI / 2, 0, 0], 1, 'metal'); for (let i = 0; i < n; i++) { const a = i / n * TAU; b.add(rbox(r * 0.2, r * 0.26, r * 0.26, 0.02), c, [cos(a) * r * 1.16, sin(a) * r * 1.16, 0], [0, 0, a - PI / 2], 1, 'metal'); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.add(rbox(r * 0.86, r * 0.13, r * 0.14, 0.02), c, [cos(a) * r * 0.55, sin(a) * r * 0.55, 0], [0, 0, a], 1, 'metal'); } });
const strudel = () => canvasTex(512, 512, (g) => { g.fillStyle = '#12060f'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); for (let a = 0; a < 9; a++) { g.rotate(TAU / 9); const c = ['#ff7a1a', '#ffe27a', '#8a4ad8', '#3fc8e8'][a % 4]; for (let i = 0; i < 90; i++) { const u = i / 90, w = u * 5.4, r = 250 * (1 - u) ** 1.15; g.globalAlpha = 0.16 * (1 - u * 0.5); g.fillStyle = c; g.beginPath(); g.arc(cos(w) * r, sin(w) * r, 26 * (1 - u) + 2, 0, 7); g.fill(); } } g.globalAlpha = 1; const m = g.createRadialGradient(0, 0, 0, 0, 0, 70); m.addColorStop(0, '#fffbe8'); m.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = m; g.fillRect(-90, -90, 180, 180); });
/** Hinterbein eines grossen Pflanzenfressers mit schlechter Laune */
const fuss = () => bau((b) => { const H = '#5f8a3c', D = '#466a2a'; b.add(cyl(0.62, 0.78, 9, 22), H, [0, 5.4, 0], [0, 0, 0], 1, 'skin'); b.add(sph(1, 26, 18), H, [0, 0.52, 0.12], [0, 0, 0], [0.98, 0.56, 1.1], 'skin'); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1.3 + i * 0.32; b.add(sph(1, 9, 7), D, [sin(a) * 0.69, y, cos(a) * 0.69], [0, a, 0], [0.17, 0.12, 0.06], 'skin'); } for (const s of [-1, 0, 1]) { b.add(sph(1, 16, 12), H, [s * 0.56, 0.3, 0.92 - Math.abs(s) * 0.16], [0, s * 0.35, 0], [0.32, 0.3, 0.42], 'skin'); b.add(cone(0.17, 0.52, 12), BONE, [s * 0.66, 0.2, 1.36 - Math.abs(s) * 0.2], [PI / 2, 0, -s * 0.3], 1, 'gloss'); } });
export const more6 = () => ({
  zeit: studio('hoelle', {
    extra(c, W, T) {
      const r = 4.7, y = 3.9, z = T + 1.1, g = (this.tor = new THREE.Group()); g.position.set(0, y, z); c.g.add(g);
      g.add(bau((b) => { b.add(tor(r, 0.42, TAU, 72), KUPFER, [0, 0, 0], [0, 0, 0], 1, 'metal'); b.add(tor(r - 0.46, 0.1, TAU, 72), GOLD, [0, 0, 0.22], [0, 0, 0], 1, 'metal'); b.add(tor(r + 0.44, 0.12, TAU, 72), GOLD, [0, 0, 0.1], [0, 0, 0], 1, 'metal'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = r - 0.04; b.add(rbox(i % 3 ? 0.16 : 0.28, i % 3 ? 0.44 : 0.72, 0.2, 0.03), '#fff3cf', [sin(a) * q, cos(a) * q, 0.4], [0, 0, -a], 1, 'glow', 1.1); } for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU; b.add(sph(0.1), GOLD, [sin(a) * (r + 0.02), cos(a) * (r + 0.02), 0.42], [0, 0, 0], 1, 'metal'); } for (const s of [-1, 1]) { b.add(cyl(0.34, 0.5, 5.6, 16), '#4a2c32', [s * (r + 0.5), -y + 1.6, 0], [0, 0, 0], 1, 'rock'); skull(b, s * (r + 0.5), -y + 4.7, 0.3, 1.25, 0); } }));
      this.st = new THREE.Mesh(new THREE.CircleGeometry(r - 0.3, 56), new THREE.MeshBasicMaterial({ map: strudel(), toneMapped: false })); this.st.position.z = -0.12; g.add(this.st);
      this.ze = [[2.6, 0.17], [3.7, 0.11]].map(([l, d], i) => { const m = bau((b) => { b.add(rbox(d * 2, l, 0.12, 0.03), '#1c0c0e', [0, l / 2 - 0.4, 0], [0, 0, 0], 1, 'gloss'); b.add(cone(d * 2.4, 0.6, 4), '#1c0c0e', [0, l - 0.2, 0], [0, 0, 0], [1, 1, 0.3], 'gloss'); }); m.position.z = 0.5 + i * 0.14; g.add(m); return m; }); g.add(bau((b) => b.add(sph(0.34), GOLD, [0, 0, 0.72], [0, 0, 0], 1, 'metal')));
      this.ra = [[-r - 1.9, 0.2, 1.5, 12, KUPFER], [-r - 3.6, 2.6, 1.15, 10, GOLD], [r + 1.9, 0.2, 1.5, 12, GOLD], [r + 3.6, 2.6, 1.15, 10, KUPFER]].map(([X, Y, R, n, f], i) => { const m = rad(R, n, f); m.position.set(X, y + Y, z + 0.2); c.g.add(m); return { m, d: (i % 2 ? -1 : 1) * 1.5 / R }; });
      this.v = 0.5; this.w = 0; this.fu = []; this.f = 0;
    },
    mehr(c, a, b, k, dt) {
      // Während des Sprungs dreht alles durch, danach bleibt die Zeit kurz stehen
      const x = c.last?.x, s = x?.s, ziel = s === 3 ? 16 : this.nach > 0 ? 9 : s === 1 ? 0.15 : 0.6; this.nach = max(0, (this.nach || 0) - dt); this.v += (ziel - this.v) * (1 - exp(-(ziel > this.v ? 7 : 3) * dt)); this.w += this.v * dt;
      this.st.rotation.z = this.w * 0.8; const p = 1 + sin(now() * 3) * 0.03 + min(0.5, this.v * 0.03); this.st.material.color.setScalar(p); this.ze[0].rotation.z = -this.w * 0.9; this.ze[1].rotation.z = -this.w * 3.1; this.ra.forEach((q) => (q.m.rotation.z = this.w * q.d));
      this.f = s === 3 || this.nach > 0.2 ? this.f + this.v * dt * 0.9 : this.f % TAU > 0.3 ? this.f + 9 * dt : 0;
      this.fu = this.fu.filter((q) => {
        const A = c.act[q.p], B = A.position.y + 0.05; q.t += dt; if (!q.d) { q.v += 46 * dt; q.y -= q.v * dt; if (q.y <= B) { q.y = B; q.d = 1; q.t = 0; c.snd('thud'); c.snd('splat'); c.snd('thunder'); c.eng.shake(0.7); c.fx.bleed(A.position.x, A.position.y + 0.4, A.position.z, 1.8); c.fx.puff(A.position.x, A.position.y + 0.3, A.position.z, 9, ['#8a6a5a', '#5a4038'], 1); this.mood(q.p, 'flat', 2.6); } }
        else if (q.t > 0.9) { q.v = q.d++ === 1 ? 0 : q.v + 26 * dt; q.y += q.v * dt; if (q.y > 17) { c.g.remove(q.o); return false; } } else q.o.rotation.y = sin(q.t * 9) * 0.12 * (q.t < 0.7 ? 1 : 0); q.o.position.set(A.position.x, q.y, A.position.z); return true;
      });
    },
    ev2(c, e) {
      const p = e.p !== undefined ? c.act[e.p]?.position : null; if (e.k === 'aufl') { this.nach = 1.5; c.eng.shake(0.35); }
      if (e.k === 'ab') { c.snd('ding'); c.act[e.p].squash = 0.5; c.fx.spawn('spark', 12, p.x, p.y + 1, p.z + 0.6, { v: 2.5, up: 4, life: 0.5 }); }
      if (e.k === 'na' && e.g) c.pop(e.p, `+${e.g}`); if (e.k === 'fuss') { const o = fuss(); o.position.set(p.x, 15, p.z); c.g.add(o); this.fu.push({ o, p: e.p, y: 15, v: 4, t: 0, d: 0 }); c.snd('fall'); }
    } }),
});
