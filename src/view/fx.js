// Blut, Fetzen, Funken, Konfetti, Rauch und Flecken am Boden
import * as THREE from 'three';
import { Build, sph, cyl, cap, tor, cone, canvasTex, MAT } from './build.js'; import { lampe } from './engine.js';
const O = new THREE.Object3D(), C = new THREE.Color();
const shapes = {
  blood: () => new THREE.IcosahedronGeometry(0.056, 1), tear: () => new THREE.IcosahedronGeometry(0.045, 1), spark: () => new THREE.BoxGeometry(0.05, 0.05, 0.26), confetti: () => new THREE.BoxGeometry(0.16, 0.02, 0.1), smoke: () => new THREE.SphereGeometry(0.5, 12, 9),
  bone: () => { const b = new Build(); b.add(cyl(0.035, 0.035, 0.3), '#f3ead2'); for (const y of [-0.16, 0.16]) for (const x of [-0.045, 0.045]) b.add(sph(0.06, 8, 6), '#f3ead2', [x, y, 0]); return b.geo(); },
  meat: () => { const b = new Build(); b.add(sph(1, 10, 8), '#8c1020', [0, 0, 0], [0, 0, 0], [0.17, 0.11, 0.14], 'wet'); b.add(sph(1, 8, 6), '#e0a49c', [0.03, 0.06, 0.02], [0, 0, 0], [0.11, 0.07, 0.1], 'wet'); b.add(cyl(0.035, 0.035, 0.06), '#f3ead2', [0.02, 0.12, 0.02]); return b.geo(); },
  gut: () => { const b = new Build(); for (let i = 0; i < 3; i++) b.add(tor(0.1, 0.045, 4.2, 12), '#c4606c', [i * 0.09, (i % 2) * 0.05, 0], [i, i * 2, 0]); return b.geo(); },
  ball: () => { const b = new Build(); b.add(sph(0.1, 12, 8), '#fff'); b.add(sph(0.055, 10, 8), '#2f7fc4', [0, 0, 0.062]); b.add(sph(0.03, 8, 6), '#111', [0, 0, 0.095]); b.add(cap(0.02, 0.12, 5), '#c22', [0, 0, -0.14], [1.57, 0, 0]); return b.geo(); },
  feather: () => { const b = new Build(); b.add(sph(1, 8, 6), '#fff8ec', [0, 0, 0], [0, 0, 0], [0.05, 0.015, 0.16]); return b.geo(); },
  coin: () => { const b = new Build(); b.add(cyl(0.2, 0.2, 0.05, 18), '#ffbe2b'); b.add(cyl(0.14, 0.14, 0.065, 18), '#ffdf80'); return b.geo(); },
  rock: () => { const b = new Build(); b.add(new THREE.DodecahedronGeometry(0.16), '#7d6573'); return b.geo(); },
};
const CAP = { blood: 700, tear: 260, spark: 90, confetti: 220, smoke: 80, bone: 40, meat: 60, gut: 24, ball: 16, feather: 60, coin: 60, rock: 70 };
/** Macht aus dem Fleckenbild eine Wölbung, damit Blutlachen am Rand glänzen */
const bumpTex = (img) => { const W = 256, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(5px)'; g.drawImage(img, 0, 0); const a = g.getImageData(0, 0, W, W).data, d = g.createImageData(W, W), h = (x, y) => a[(((y + W) % W) * W + ((x + W) % W)) * 4 + 3] / 255; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, nx = (h(x - 1, y) - h(x + 1, y)) * 4, ny = (h(x, y + 1) - h(x, y - 1)) * 4, l = Math.hypot(nx, ny, 1); d.data[i] = (nx / l * 0.5 + 0.5) * 255; d.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; d.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; d.data[i + 3] = 255; } g.filter = 'none'; g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); return t; };
export class FX {
  constructor(scene, ground, eng) {
    this.scene = scene; this.ground = ground; this.eng = eng; this.level = 2; this.P = {}; this.lim = []; this.tw = []; this.zeit = 1;
    // Lichter bleiben immer in der Szene, sonst müssten alle Materialien neu berechnet werden
    this.light = lampe(scene, '#ff9a4a', 0, 24);
    for (const k in shapes) {
      const mat = k === 'tear' ? new THREE.MeshStandardMaterial({ color: '#8fd4f5', roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.8 }) : k === 'blood' ? new THREE.MeshStandardMaterial({ color: '#96061a', roughness: 0.1, metalness: 0.05 }) : k === 'spark' ? new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.7, 0.5), toneMapped: false }) : k === 'confetti' ? new THREE.MeshStandardMaterial({ roughness: 0.5 }) : k === 'smoke' ? new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, transparent: true, opacity: 0.88 }) : k === 'coin' ? MAT.metal : k === 'meat' || k === 'gut' ? MAT.wet : k === 'bone' || k === 'rock' ? MAT.stone : MAT.gloss;
      const m = new THREE.InstancedMesh(shapes[k](), mat, CAP[k]); m.frustumCulled = false; m.castShadow = k !== 'spark' && k !== 'smoke' && k !== 'tear'; m.count = 0; if (k === 'confetti' || k === 'smoke') m.setColorAt(0, C.set('#fff')); scene.add(m); this.P[k] = { m, a: [] };
    }
    const tex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; const blob = (x, y, r) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, q = r * (1 + Math.sin(a * 5 + x) * 0.12 + Math.sin(a * 9 + y) * 0.07); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }; blob(w / 2, w / 2, 52); for (let i = 0; i < 22; i++) { const a = i * 2.4, d = 50 + (i * 37 % 66), r = 3 + (i * 13 % 14); blob(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, r); if (i % 3 === 0) { g.lineWidth = r * 0.9; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); g.stroke(); } } });
    this.dn = 260; this.di = 0; this.dec = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, normalMap: bumpTex(tex.image), transparent: true, color: '#8e0517', roughness: 0.2, normalScale: new THREE.Vector2(1.4, 1.4), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), this.dn); this.dec.frustumCulled = false; this.dec.receiveShadow = true; this.dec.count = 0; this.dec.renderOrder = 2; scene.add(this.dec);
  }
  spawn(k, n, x, y, z, o = {}) {
    const { v = 4, up = 5, s = 1, life = 2.5, col = null, spread = 0.2, grav = 16, dir = null } = o; const P = this.P[k];
    for (let i = 0; i < n; i++) { if (P.a.length >= CAP[k]) P.a.shift(); const a = Math.random() * 6.283, q = v * (0.3 + Math.random() * 0.9); P.a.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, z: z + (Math.random() - 0.5) * spread, vx: Math.cos(a) * q + (dir ? dir[0] : 0), vy: up * (0.35 + Math.random() * 0.8), vz: Math.sin(a) * q + (dir ? dir[1] : 0), rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 16, wy: (Math.random() - 0.5) * 16, s: s * (0.55 + Math.random() * 0.9), l: life * (0.7 + Math.random() * 0.5), L: life, g: grav, c: Array.isArray(col) ? col[Math.floor(Math.random() * col.length)] : col }); }
  }
  decal(x, z, s, y = null) { if (!this.level) return; const g = y ?? this.ground(x, z); if (g < -20) return; O.position.set(x, g + 0.025 + Math.random() * 0.02, z); O.rotation.set(0, Math.random() * 6.28, 0); O.scale.set(s, 1, s); O.updateMatrix(); this.dec.setMatrixAt(this.di, O.matrix); this.di = (this.di + 1) % this.dn; this.dec.count = Math.max(this.dec.count, this.di || this.dn); this.dec.instanceMatrix.needsUpdate = true; }
  wipe() { this.dec.count = 0; this.di = 0; for (const k in this.P) this.P[k].a = []; this.lim.forEach((l) => this.scene.remove(l.o)); this.lim = []; }
  /** Bluten: k = Stärke */
  bleed(x, y, z, k = 1) {
    if (!this.level) return this.confetti(x, y, z, Math.round(10 * k)); const q = this.level === 2 ? 1.6 : 0.7;
    this.spawn('blood', Math.round(28 * k * q), x, y, z, { v: 2.6 + k, up: 4.5 + k, s: 1 + k * 0.15 }); this.decal(x + (Math.random() - 0.5), z + (Math.random() - 0.5), (1 + k * 0.5) * Math.min(1.3, q));
  }
  /** Komplett zerlegen. actor fliegt in Einzelteilen davon */
  gore(actor, how = 'boom') {
    const p = actor.getWorldPosition(new THREE.Vector3()), y = p.y + 0.8;
    if (!this.level) { this.confetti(p.x, y, p.z, 70); this.puff(p.x, y, p.z, 8, '#fff'); return; }
    const q = this.level === 2 ? 1 : 0.5, f = how === 'boom' ? 1.6 : 1;
    this.spawn('blood', 190 * q, p.x, y, p.z, { v: 4.5 * f, up: 8, s: 1.35, spread: 0.6 }); for (let i = 0; i < 6 * q; i++) this.decal(p.x + (Math.random() - 0.5) * 2.6, p.z + (Math.random() - 0.5) * 2.6, 1.2 + Math.random() * 1.7);
    this.spawn('meat', 10 * q, p.x, y, p.z, { v: 3.6 * f, up: 7, life: 5 }); this.spawn('bone', 6 * q, p.x, y, p.z, { v: 3.4 * f, up: 7.5, life: 5 }); this.spawn('gut', 4 * q, p.x, y, p.z, { v: 2.4 * f, up: 6, life: 5 }); this.spawn('ball', 2, p.x, y + 0.5, p.z, { v: 2.6, up: 8, life: 5, s: 1.1 });
    if (actor.cid === 'huhn') this.spawn('feather', 40, p.x, y, p.z, { v: 3, up: 4, grav: 2.5, life: 4 }); this.limbs(actor, f);
  }
  limbs(actor, f = 1) { actor.updateWorldMatrix(true, true); actor.parts().forEach((j, i) => { if (!j.visible) return; const o = j.clone(); j.getWorldPosition(o.position); j.getWorldQuaternion(o.quaternion); j.getWorldScale(o.scale); this.scene.add(o); const a = Math.random() * 6.28, v = (1.5 + Math.random() * 2.5) * f; this.lim.push({ o, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: (i % 6 === 1 ? 10 : 5.5) + Math.random() * 3, wx: (Math.random() - 0.5) * 11, wz: (Math.random() - 0.5) * 11, l: 4.2, b: 0 }); }); }
  confetti(x, y, z, n = 60) { this.spawn('confetti', n, x, y, z, { v: 4, up: 8, grav: 7, life: 3.2, s: 1.3, col: ['#ff4d5e', '#35a7ff', '#ffc02e', '#4fd06b', '#b36bff', '#fff'] }); }
  puff(x, y, z, n = 6, col = '#fff', s = 1) { this.spawn('smoke', n, x, y, z, { v: 2.2 * s, up: 1.6, grav: -0.6, life: 0.7, s, col }); }
  boom(x, y, z, s = 1) { this.spawn('smoke', 14, x, y, z, { v: 4.5 * s, up: 4, grav: -0.5, life: 0.9, s: 1.6 * s, col: ['#ffb347', '#ff7a2e', '#5b4560', '#3a2a3f'] }); this.spawn('spark', 34, x, y, z, { v: 8 * s, up: 9, life: 0.9 }); this.spawn('rock', 14, x, y, z, { v: 5, up: 8, life: 2 }); this.eng.shake(0.6 * s); const l = this.light; l.position.set(x, y + 1, z); this.tw.push({ t: 0, d: 0.35, f: (k) => { l.intensity = 160 * s * (1 - k); } }); }
  tween(d, f, e) { return new Promise((ok) => this.tw.push({ t: 0, d, f, e: () => { e?.(); ok(); } })); }
  update(dt) {
    dt *= this.zeit; // Zeitlupe bei grossen Toden
    for (const t of [...this.tw]) { t.t += dt; const k = Math.min(1, t.t / t.d); t.f(k); if (k >= 1) { this.tw.splice(this.tw.indexOf(t), 1); t.e?.(); } }
    for (const k in this.P) {
      const { m, a } = this.P[k]; if (!a.length) { m.count = 0; m.visible = false; continue; } m.visible = true; const drag = k === 'feather' || k === 'confetti' ? 1.6 : k === 'smoke' ? 3 : 0.2;
      for (let i = a.length - 1; i >= 0; i--) {
        const p = a[i]; p.l -= dt; if (p.l <= 0) { a.splice(i, 1); continue; } p.vy -= p.g * dt; const d = 1 - drag * dt; p.vx *= d; p.vz *= d; if (drag > 1) p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.ry += p.wy * dt;
        if (k !== 'smoke' && p.vy < 0) { const g = this.ground(p.x, p.z) + 0.06; if (p.y < g && p.y > g - 1.2) { if (k === 'blood') { if (Math.random() < 0.18) this.decal(p.x, p.z, 0.3 + Math.random() * 0.6, g - 0.06); p.l = 0; } else if (k === 'tear') p.l = 0; else { p.y = g; p.vy = Math.abs(p.vy) > 2 ? -p.vy * 0.4 : 0; p.vx *= 0.55; p.vz *= 0.55; p.wx *= 0.4; p.wy *= 0.4; if (k === 'meat' && p.vy > 1) this.decal(p.x, p.z, 0.5, g - 0.06); } } }
      }
      m.count = a.length; a.forEach((p, i) => { O.position.set(p.x, p.y, p.z); if (k === 'spark' || k === 'blood' || k === 'tear') { O.rotation.set(-Math.atan2(p.vy, Math.hypot(p.vx, p.vz)), Math.atan2(p.vx, p.vz), 0, 'YXZ'); } else O.rotation.set(p.rx, p.ry, 0, 'XYZ'); const e = k === 'smoke' ? p.s * Math.sin(Math.min(1, p.l / p.L) * 2.6) : p.s * Math.min(1, p.l * 3); { const q = Math.max(0.001, e); if (k === 'blood' || k === 'tear') { const v = Math.min(2.4, Math.hypot(p.vx, p.vy, p.vz) * 0.16); O.scale.set(q / (1 + v * 0.22), q / (1 + v * 0.22), q * (1 + v)); } else O.scale.setScalar(q); } O.updateMatrix(); m.setMatrixAt(i, O.matrix); if (p.c) m.setColorAt(i, C.set(p.c)); });
      const hoch = (A) => { A.clearUpdateRanges(); A.addUpdateRange(0, a.length * A.itemSize); A.needsUpdate = true; }; hoch(m.instanceMatrix); if (m.instanceColor) hoch(m.instanceColor);
    }
    for (const l of [...this.lim]) { l.l -= dt; l.vy -= 18 * dt; const o = l.o; o.position.x += l.vx * dt; o.position.y += l.vy * dt; o.position.z += l.vz * dt; o.rotation.x += l.wx * dt; o.rotation.z += l.wz * dt; const g = this.ground(o.position.x, o.position.z) + 0.2; if (o.position.y < g && o.position.y > g - 1.5 && l.vy < 0) { o.position.y = g; l.vy = Math.abs(l.vy) > 2.5 ? -l.vy * 0.35 : 0; l.vx *= 0.5; l.vz *= 0.5; l.wx *= 0.35; l.wz *= 0.35; if (l.b++ < 2) this.decal(o.position.x, o.position.z, 0.8 + Math.random() * 0.5); } else if (Math.random() < dt * 22 && this.level) this.spawn('blood', 1, o.position.x, o.position.y, o.position.z, { v: 0.5, up: 1 }); if (l.l < 0.5) o.scale.multiplyScalar(Math.exp(-6 * dt)); if (l.l <= 0) { this.scene.remove(o); this.lim.splice(this.lim.indexOf(l), 1); } }
  }
}
