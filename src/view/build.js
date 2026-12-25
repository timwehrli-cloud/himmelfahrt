// Baukasten: viele kleine Formen werden zu wenigen Meshes verschmolzen (schnell auch auf Handys).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* Oberflächen: jede Art bekommt eigenes Rauschen für Farbe, Glanz und feine Unebenheiten.
   vLoc ist die Position im ursprünglichen Teil, dadurch folgt z. B. die Holzmaserung jedem Brett. */
export const Q = { low: false };
const GL = `varying vec3 vLoc;
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.17;}
float cell(vec3 p){vec3 i=floor(p),f=fract(p);float d=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 o=vec3(h3(i+g),h3(i+g+31.),h3(i+g+77.))*.8;d=min(d,length(g+o-f));}return d;}
`;
// H: Höhe, C: Farbe, R: Rauheit
const KIND = {
  std: { r: 0.72, b: 0.05, H: 'f3(p*14.)', C: 'diffuseColor.rgb*=.9+.2*f3(p*5.);', R: 'roughnessFactor*=.85+.3*n3(p*9.);' },
  skin: { r: 0.46, b: 0.0065, H: '(n3(p*60.)*.6+n3(p*22.)*.6)', C: 'float bl=f3(p*4.);diffuseColor.rgb*=mix(vec3(.93,.82,.84),vec3(1.05,1.03,1.),bl);', R: 'roughnessFactor*=.8+.4*n3(p*18.);', sss: 1 },
  cloth: { r: 0.92, b: 0.0065, H: '(abs(sin(p.x*140.+p.z*60.))*abs(sin(p.y*140.))+.35*f3(p*9.))', C: 'diffuseColor.rgb*=.84+.28*f3(p*7.);', R: '', sheen: 1 },
  wood: { r: 0.7, b: 0.028, H: 'f3(vec3(p.x*16.,p.y*1.5,p.z*16.))', C: 'float gr=f3(vec3(p.x*11.,p.y*1.1,p.z*11.)+h3(floor(p*.02))*9.);float rg=.5+.5*sin((gr*7.+p.x*5.)*5.);diffuseColor.rgb*=mix(vec3(.62,.55,.5),vec3(1.14,1.1,1.02),smoothstep(.15,.85,gr*.7+rg*.3));', R: 'roughnessFactor*=.8+.35*n3(p*12.);' },
  rock: { r: 0.94, b: 0.22, H: '(f3(p*1.6)+.35*abs(n3(p*vec3(1.1,4.,1.1))-.5)+.3*f3(p*7.))', C: 'float rk=f3(p*1.1);float st=n3(vec3(p.x*.35,p.y*2.6,p.z*.35));diffuseColor.rgb*=mix(vec3(.6,.58,.62),vec3(1.22,1.14,1.06),rk*.6+st*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.3,.1),smoothstep(.62,.8,f3(p*2.3+9.))*.4);', R: '' },
  stone: { r: 0.88, b: 0.017, H: '(f3(p*9.)+.5*n3(p*38.))', C: 'float so=f3(p*3.3);diffuseColor.rgb*=.76+.42*so;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.33,.17),smoothstep(.6,.78,f3(p*2.1+4.))*.45);', R: '' },
  slab: { r: 0.8, b: 0.02, H: '(f3(p*7.)+.5*n3(p*30.))', C: 'float so=f3(p*2.6);diffuseColor.rgb*=.68+.6*so;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.18,.78,.7),smoothstep(.55,.8,f3(p*1.3+4.))*.6);', R: 'roughnessFactor*=.65+.5*n3(p*8.);' },
  marble: { r: 0.34, b: 0.002, H: 'f3(p*10.)', C: 'float mv=f3(p*1.1+f3(p*2.3)*2.2);float mr=1.-smoothstep(.0,.07,abs(mv-.5));diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.78,.84),mr*.55)*(.95+.08*f3(p*4.));', R: 'roughnessFactor*=.8+.5*f3(p*5.);' },
  puff: { r: 1, b: 0.001, H: '0.', C: 'diffuseColor.rgb*=.96+.06*n3(p*2.);', R: '', soft: 1 },
  ground: { r: 0.97, b: 0.09, H: '(f3(p*3.)+.6*f3(p*13.))', C: 'float g1=f3(p*.55);float g2=f3(p*4.);diffuseColor.rgb*=mix(vec3(.55,.62,.45),vec3(1.12,1.08,.9),g1*.6+g2*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.17,.1)*(.7+g2),smoothstep(.6,.74,f3(p*.8+20.))*.65);', R: '' },
  bread: { r: 0.95, b: 0.05, H: '(smoothstep(.12,.5,cell(p*11.))+.4*f3(p*20.))', C: 'float br=smoothstep(.1,.42,cell(p*11.));diffuseColor.rgb*=mix(vec3(.62,.5,.38),vec3(1.05),br)*(.86+.26*f3(p*3.));', R: '' },
  snow: { r: 0.8, b: 0.03, H: '(f3(p*7.)+.5*f3(p*26.))', C: 'diffuseColor.rgb*=mix(vec3(.82,.9,1.),vec3(1.05),f3(p*4.));', R: 'roughnessFactor=mix(.85,.12,step(.93,n3(p*85.)));' },
  gloss: { r: 0.24, b: 0.004, H: 'f3(p*12.)', C: 'diffuseColor.rgb*=.95+.1*f3(p*4.);', R: 'roughnessFactor*=.75+.6*f3(p*6.);', coat: 1 },
  metal: { r: 0.3, m: 0.95, b: 0.0025, H: 'f3(vec3(p.x*6.,p.y*60.,p.z*6.))', C: 'diffuseColor.rgb*=.78+.35*f3(p*3.);', R: 'roughnessFactor*=.6+.95*f3(p*vec3(5.,16.,5.));' },
  gold: { r: 0.2, m: 0.55, b: 0.0012, H: 'f3(p*7.)', C: 'diffuseColor.rgb*=.92+.14*f3(p*3.);', R: 'roughnessFactor*=.8+.7*f3(p*5.);' },
  fur: { r: 0.9, b: 0.05, H: 'n3(p*42.)', C: 'diffuseColor.rgb*=.78+.4*f3(p*7.);', R: '', sheen: 1 },
  wet: { r: 0.08, b: 0.02, H: 'f3(p*9.)', C: '', R: '', coat: 1 },
};
export function surface(kind, extra = {}) {
  const k = KIND[kind], phys = !Q.low && (k.coat || k.sheen), T = phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new T({ vertexColors: true, roughness: k.r, metalness: k.m || 0, ...extra }); if (phys && k.coat) { m.clearcoat = 0.7; m.clearcoatRoughness = 0.12; } if (phys && k.sheen) { m.sheen = 0.55; m.sheenRoughness = 0.5; m.sheenColor = new THREE.Color('#ffe6d6'); }
  const useLoc = !extra.noLoc; m.onBeforeCompile = (s) => {
    s.vertexShader = (useLoc ? 'attribute vec3 loc;' : '') + 'varying vec3 vLoc;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvLoc=${useLoc ? 'loc' : 'position'};`);
    const bump = Q.low ? '' : `{vec3 p=vLoc;vec3 dx=dFdx(p),dy=dFdy(p);float fw=max(length(dx),length(dy));float fade=1.-smoothstep(.02,.16,fw);if(fade>.01){float h0;{h0=${k.H};}float hx;{vec3 q=p;p=q+dx;hx=${k.H};p=q+dy;}float hy=${k.H};vec3 sp=-vViewPosition;vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*(gl_FrontFacing?1.:-1.);vec3 g=sign(det)*((hx-h0)*R1+(hy-h0)*R2);normal=normalize(abs(det)*normal-g*${k.b.toFixed(3)}*fade);}}`;
    s.fragmentShader = GL + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 p=vLoc;${k.C}}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{vec3 p=vLoc;${k.R}roughnessFactor=clamp(roughnessFactor,.05,1.);}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${bump}`)
      .replace('#include <opaque_fragment>', `float rimF=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=diffuseColor.rgb*${k.sss ? 'vec3(1.1,.42,.36)*rimF*.42' : 'vec3(1.,.86,.78)*rimF*.12'};${k.soft ? 'outgoingLight+=diffuseColor.rgb*vec3(.3,.29,.33);' : ''}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => kind + (useLoc ? 1 : 0) + (Q.low ? 'l' : 'h'); return m;
}
// Fell: mehrere durchsichtige Schalen übereinander
const furShell = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec3 loc;varying vec3 vLoc;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', `float hh=(float(gl_InstanceID)+1.)/${(Q.low ? 6 : 14).toFixed(1)};vH=hh;vLoc=loc;vec3 transformed=position+normal*hh*.062+vec3(0.,-.02,0.)*hh*hh;`); s.fragmentShader = GL.replace('varying vec3 vLoc;', 'varying vec3 vLoc;varying float vH;') + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat fc=cell(vLoc*34.);float fl=.55+.45*n3(vLoc*9.);if(fc>.62*(1.-vH/fl))discard;diffuseColor.rgb*=(.5+.62*vH)*(.85+.3*n3(vLoc*7.));`); }; m.customProgramCacheKey = () => 'furshell' + (Q.low ? 'l' : 'h'); return m; };
export const MAT = {};
export function initMaterials(low) { Q.low = low; for (const k in KIND) MAT[k] = surface(k); MAT.glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); MAT.shell = furShell(); }
// Farben, die im Bühnenbild automatisch zu Holz oder Stein werden
const WOODS = new Set(['#8a5a36', '#a9713f', '#8f5b30', '#bf8650', '#6b4226', '#6b3f22', '#7b4a28', '#5b3a26', '#c97a45', '#c98f58', '#b97d48', '#d9a36b', '#a86d3c', '#8a4a58', '#7a3f50', '#96525f', '#b98b4e', '#4a3a46', '#99602f', '#6b4a30']);
const STONES = new Set(['#a8a2b4', '#8f8a9e', '#bdb6c4', '#b9adc4', '#e9dcc6', '#d8c7b4', '#f3e8d4', '#a99cb8', '#c8bdd2', '#9a8cab', '#a294b3', '#9a93a8', '#c9c2d2', '#9a8494', '#4d3745', '#5b5470', '#33202c', '#3a2433', '#7d6573', '#5b4a6c', '#e7d6c0', '#fff4e2']);
const CLOTHS = new Set(['#2b2140', '#1a1229', '#b3051d']);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
export class Build {
  constructor() { this.g = {}; }
  /** geo, Farbe, Position, Rotation, Skalierung, Material, Leuchtstärke */
  add(geo, col, p = [0, 0, 0], r = [0, 0, 0], s = 1, mat = 'std', gain = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mat === 'std' && typeof col === 'string') mat = WOODS.has(col) ? 'wood' : STONES.has(col) ? 'stone' : CLOTHS.has(col) ? 'cloth' : 'std';
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color' && k !== 'loc') g.deleteAttribute(k);
    if (!g.attributes.color) { _c.set(col).multiplyScalar(gain); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([_c.r, _c.g, _c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const sc = typeof s === 'number' ? [s, s, s] : s;
    if (!g.attributes.loc) { // Teil-Koordinaten, längste Achse zeigt nach y
      g.computeBoundingBox(); const B = g.boundingBox, P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), d = [(B.max.x - B.min.x) * sc[0], (B.max.y - B.min.y) * sc[1], (B.max.z - B.min.z) * sc[2]], sw = mat === 'wood' ? d.indexOf(Math.max(...d)) : 1, o = (this.seed = ((this.seed || 0) + 1.37) % 60);
      for (let i = 0; i < n; i++) { const v = [P.getX(i) * sc[0], P.getY(i) * sc[1], P.getZ(i) * sc[2]]; [v[1], v[sw]] = [v[sw], v[1]]; a[i * 3] = v[0] + o; a[i * 3 + 1] = v[1] + o; a[i * 3 + 2] = v[2]; } g.setAttribute('loc', new THREE.BufferAttribute(a, 3)); }
    g.applyMatrix4(_m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...sc)));
    (this.g[mat] ||= []).push(g); return this;
  }
  mesh(shadow = true) {
    const o = new THREE.Group();
    for (const k in this.g) { const m = new THREE.Mesh(mergeGeometries(this.g[k]), MAT[k]); m.castShadow = shadow && k !== 'glow'; m.receiveShadow = k !== 'glow'; o.add(m); if (k === 'fur') { const n = Q.low ? 6 : 14, f = new THREE.InstancedMesh(m.geometry, MAT.shell, n), I = new THREE.Matrix4(); for (let i = 0; i < n; i++) f.setMatrixAt(i, I); f.receiveShadow = true; f.frustumCulled = false; o.add(f); } }
    return o;
  }
  /** Alles in eine Geometrie mit nur einem Material */
  geo() { return mergeGeometries(Object.values(this.g).flat()); }
}
const cache = {}; const memo = (k, f) => (cache[k] ||= f());
export const sph = (r = 1, w = 28, h = 20) => memo(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w, h));
export const cyl = (a, b, h, n = 24, open = false) => memo(`c${a},${b},${h},${n},${open}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, open));
export const cone = (r, h, n = 14) => memo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
export const cap = (r, l, n = 16) => memo(`p${r},${l},${n}`, () => new THREE.CapsuleGeometry(r, l, 8, n));
export const tor = (r, t, a = Math.PI * 2, n = 24) => memo(`t${r},${t},${a},${n}`, () => new THREE.TorusGeometry(r, t, 10, n, a));
export const rbox = (x, y, z, b = 0.05) => memo(`b${x},${y},${z},${b}`, () => { const s = new THREE.Shape(), w = x / 2 - b, h = y / 2 - b; s.moveTo(-w, -h - b); s.lineTo(w, -h - b); s.absarc(w, -h, b, -Math.PI / 2, 0); s.lineTo(w + b, h); s.absarc(w, h, b, 0, Math.PI / 2); s.lineTo(-w, h + b); s.absarc(-w, h, b, Math.PI / 2, Math.PI); s.lineTo(-w - b, -h); s.absarc(-w, -h, b, Math.PI, Math.PI * 1.5); const d = Math.max(0.01, z - b); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b * 0.5, bevelThickness: b * 0.5, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2); return g; });
export const dome = (r, th = Math.PI / 2, ph = Math.PI * 2, ps = 0, ts = 0) => memo(`d${r},${th},${ph},${ps},${ts}`, () => new THREE.SphereGeometry(r, 20, 12, ps, ph, ts, th));
export function starGeo(R = 1, r = 0.5, d = 0.35, n = 5) { return memo(`st${R},${r},${d},${n}`, () => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.12 * R, bevelThickness: 0.12 * R, bevelSegments: 4 }); g.translate(0, 0, -d / 2); return g; }); }
export function sawGeo(R = 1, n = 18, d = 0.08) { return memo(`saw${R},${n}`, () => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 0.75) / n) * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); s.lineTo(Math.cos(b) * R * 0.82, Math.sin(b) * R * 0.82); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, R * 0.14, 0, Math.PI * 2, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }); g.translate(0, 0, -d / 2); return g; }); }
export function flat(pts, d, bev = 0.04) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
