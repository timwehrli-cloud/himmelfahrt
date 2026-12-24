// Baukasten: viele kleine Formen werden zu wenigen Meshes verschmolzen (schnell auch auf Handys).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const rim = (m, c = 0.22) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); outgoingLight += diffuseColor.rgb * vec3(1.0,0.82,0.72) * rimF * ${c.toFixed(2)};\n#include <opaque_fragment>`); }; return m; };
export const MAT = {
  std: rim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 })),
  gloss: rim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0 }), 0.3),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.9 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
export class Build {
  constructor() { this.g = {}; }
  /** geo, Farbe, Position, Rotation, Skalierung, Material, Leuchtstärke */
  add(geo, col, p = [0, 0, 0], r = [0, 0, 0], s = 1, mat = 'std', gain = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k);
    if (!g.attributes.color) { _c.set(col).multiplyScalar(gain); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([_c.r, _c.g, _c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const sc = typeof s === 'number' ? [s, s, s] : s;
    g.applyMatrix4(_m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...sc)));
    (this.g[mat] ||= []).push(g); return this;
  }
  mesh(shadow = true) {
    const o = new THREE.Group();
    for (const k in this.g) { const m = new THREE.Mesh(mergeGeometries(this.g[k]), MAT[k]); m.castShadow = shadow && k !== 'glow'; m.receiveShadow = k !== 'glow'; o.add(m); }
    return o;
  }
  geo() { return mergeGeometries(Object.values(this.g).flat()); }
}
const cache = {}; const memo = (k, f) => (cache[k] ||= f());
export const sph = (r = 1, w = 20, h = 14) => memo(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w, h));
export const cyl = (a, b, h, n = 18, open = false) => memo(`c${a},${b},${h},${n},${open}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, open));
export const cone = (r, h, n = 14) => memo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
export const cap = (r, l, n = 12) => memo(`p${r},${l},${n}`, () => new THREE.CapsuleGeometry(r, l, 6, n));
export const tor = (r, t, a = Math.PI * 2, n = 24) => memo(`t${r},${t},${a},${n}`, () => new THREE.TorusGeometry(r, t, 10, n, a));
export const rbox = (x, y, z, b = 0.05) => memo(`b${x},${y},${z},${b}`, () => { const s = new THREE.Shape(), w = x / 2 - b, h = y / 2 - b; s.moveTo(-w, -h - b); s.lineTo(w, -h - b); s.absarc(w, -h, b, -Math.PI / 2, 0); s.lineTo(w + b, h); s.absarc(w, h, b, 0, Math.PI / 2); s.lineTo(-w, h + b); s.absarc(-w, h, b, Math.PI / 2, Math.PI); s.lineTo(-w - b, -h); s.absarc(-w, -h, b, Math.PI, Math.PI * 1.5); const d = Math.max(0.01, z - b); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b * 0.5, bevelThickness: b * 0.5, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2); return g; });
export const dome = (r, th = Math.PI / 2, ph = Math.PI * 2, ps = 0, ts = 0) => memo(`d${r},${th},${ph},${ps},${ts}`, () => new THREE.SphereGeometry(r, 20, 12, ps, ph, ts, th));
export function starGeo(R = 1, r = 0.5, d = 0.35, n = 5) { return memo(`st${R},${r},${d},${n}`, () => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.12 * R, bevelThickness: 0.12 * R, bevelSegments: 4 }); g.translate(0, 0, -d / 2); return g; }); }
export function sawGeo(R = 1, n = 18, d = 0.08) { return memo(`saw${R},${n}`, () => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 0.75) / n) * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); s.lineTo(Math.cos(b) * R * 0.82, Math.sin(b) * R * 0.82); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, R * 0.14, 0, Math.PI * 2, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }); g.translate(0, 0, -d / 2); return g; }); }
export function flat(pts, d, bev = 0.04) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
