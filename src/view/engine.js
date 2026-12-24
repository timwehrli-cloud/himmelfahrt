// Renderer, Nachbearbeitung, Kamera, Himmel und Wolken
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MAT, Build, sph } from './build.js';

export const U = { time: { value: 0 }, doom: { value: 0 } };
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
const HORIZON = 'mix(vec3(1.0,.52,.34),vec3(.62,.06,.05),doom)';

export class Engine {
  constructor(canvas) {
    const touch = matchMedia('(pointer: coarse)').matches; this.low = touch;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: touch, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.02; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.env = new THREE.PMREMGenerator(this.r).fromScene(new RoomEnvironment(), 0.04).texture;
    this.cam = new THREE.PerspectiveCamera(38, 1, 0.9, 700); this.pr = Math.min(devicePixelRatio || 1, touch ? 1.6 : 2);
    this.pos = new THREE.Vector3(0, 40, 70); this.look = new THREE.Vector3(); this.tp = this.pos.clone(); this.tl = this.look.clone(); this.k = 3; this.shakeA = 0; this.slow = 1; this.ft = []; this.scene = null;
    if (!touch) {
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      this.comp = new EffectComposer(this.r, rt); this.rp = new RenderPass(new THREE.Scene(), this.cam); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.3, 0.5, 1.5); this.comp.addPass(this.rp); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    }
    addEventListener('resize', () => this.size()); this.size();
  }
  size() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); if (this.comp) { this.comp.setPixelRatio(this.pr); this.comp.setSize(w, h); } this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.portrait = h > w; }
  /** Kamera weiter weg, wenn das Bild schmal ist */
  get zoom() { return this.portrait ? 1.5 : this.cam.aspect < 1.4 ? 1.12 : 1; }
  aim(px, py, pz, lx, ly, lz, k = 3) { this.tp.set(px, py, pz); this.tl.set(lx, ly, lz); this.k = k; }
  snapCam() { this.pos.copy(this.tp); this.look.copy(this.tl); }
  shake(a) { this.shakeA = Math.min(1.2, this.shakeA + a); }
  render(scene, dt) {
    const e = 1 - Math.exp(-this.k * dt); this.pos.lerp(this.tp, e); this.look.lerp(this.tl, e); this.cam.position.copy(this.pos);
    if (this.shakeA > 0.005) { const s = this.shakeA * 0.7, t = U.time.value * 40; this.cam.position.x += Math.sin(t * 1.3) * s; this.cam.position.y += Math.sin(t * 1.7 + 1) * s; this.shakeA *= Math.exp(-5 * dt); }
    this.cam.lookAt(this.look);
    if (scene.userData.sun) { const s = scene.userData.sun; s.target.position.copy(this.look); s.position.copy(this.look).addScaledVector(SUN, 60); }
    if (scene.userData.sky) scene.userData.sky.position.copy(this.cam.position);
    if (this.comp) { this.rp.scene = scene; this.comp.render(dt); } else this.r.render(scene, this.cam);
  }
  /** Passt die Auflösung an, wenn das Gerät zu langsam ist */
  adapt(dt) { this.ft.push(dt); if (this.ft.length < 90) return; const a = this.ft.sort((x, y) => x - y)[45]; this.ft = []; if (document.hidden) return; if (a > 1 / 38 && this.pr > 0.7) { this.pr *= 0.82; if (this.pr < 1 && this.bloom) this.bloom.enabled = false; this.size(); } }
}
export const SUN = new THREE.Vector3(-0.55, 0.62, 0.56).normalize();

export function makeScene(eng, shadow = 34) {
  const s = new THREE.Scene(); s.environment = eng.env; s.environmentIntensity = 0.34; s.fog = new THREE.Fog('#d79bb0', 95, 330);
  const sun = new THREE.DirectionalLight('#ffd2a0', 2.35); sun.castShadow = true; const q = eng.low ? 1024 : 2048; sun.shadow.mapSize.set(q, q); Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 140 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
  const hemi = new THREE.HemisphereLight('#a9cfff', '#a05a86', 0.72); s.add(sun, sun.target, hemi); s.userData = { sun, hemi };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: U.time, doom: U.doom, sd: { value: new THREE.Vector3(-0.5, 0.1, -0.85).normalize() } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float t,doom;uniform vec3 sd;${NOISE}
    void main(){vec3 n=normalize(d);float h=n.y;vec3 hz=${HORIZON};vec3 md=mix(vec3(.5,.3,.7),vec3(.3,.02,.1),doom);vec3 tp=mix(vec3(.05,.17,.45),vec3(.03,.0,.05),doom);
    vec3 c=mix(hz,md,smoothstep(-.02,.24,h));c=mix(c,tp,smoothstep(.14,.72,h));float s=max(dot(n,sd),0.);c+=mix(vec3(1.,.75,.45),vec3(1.,.2,.1),doom)*(pow(s,18.)*.35);c+=mix(vec3(1.6,1.25,.8),vec3(1.5,.18,.1),doom)*smoothstep(.9945,.9955,s);
    vec2 uv=n.xz/(abs(h)+.18);float cl=smoothstep(.5,.85,fbm(uv*1.3+t*.006));c=mix(c,mix(vec3(1.,.86,.82),vec3(.4,.05,.08),doom),cl*.45*smoothstep(.02,.2,h));
    vec2 g=floor(n.xz/(h+.4)*90.);float st=step(.9965,hash(g))*smoothstep(.35,.8,h);c+=st*(.6+.4*sin(t*2.+hash(g+3.)*40.));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sky.frustumCulled = false; sky.renderOrder = -10; s.add(sky); s.userData.sky = sky;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: U.time, doom: U.doom }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t,doom;${NOISE}
    void main(){vec2 p=w.xz*.022+vec2(t*.01,0.);float q=fbm(p+fbm(p*1.7)*.9);float e=.06;float l=q-fbm(p+vec2(-e,-e*.5)+fbm((p+vec2(-e,-e*.5))*1.7)*.9);vec3 a=mix(vec3(.36,.2,.5),vec3(.18,.02,.07),doom),b=mix(vec3(.93,.62,.62),vec3(.75,.12,.1),doom);vec3 c=mix(a,b,smoothstep(.3,.78,q));c+=mix(vec3(1.,.7,.45),vec3(.9,.15,.05),doom)*clamp(l*3.2,-.12,.5);float f=smoothstep(60.,300.,distance(w,cameraPosition));c=mix(c,${HORIZON},f);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sea.position.y = -26; s.add(sea);
  // Wolkenballen
  const cm = new THREE.MeshStandardMaterial({ color: '#fff2ee', roughness: 1, emissive: '#e8a0a8', emissiveIntensity: 0.16 }); s.userData.cm = cm;
  const n = eng.low ? 150 : 330, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), cm, n), o = new THREE.Object3D(); let i = 0;
  while (i < n) { const a = Math.random() * 6.28, R = 40 + Math.random() * 130, x = Math.cos(a) * R, z = Math.sin(a) * R, y = -25 + Math.random() * (R > 95 ? 30 : 5), S = 2.5 + Math.random() * 5; for (let k = 0; k < 7 && i < n; k++) { o.position.set(x + (Math.random() - 0.5) * S * 3.4, y + Math.random() * S * 0.5, z + (Math.random() - 0.5) * S * 1.8); o.scale.set(S * (0.5 + Math.random() * 0.6), S * (0.35 + Math.random() * 0.4), S * (0.5 + Math.random() * 0.5)); o.updateMatrix(); im.setMatrixAt(i++, o.matrix); } }
  s.add(im); s.userData.clouds = im; return s;
}
export function setDoom(scene, v) { U.doom.value = v; const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), v); const d = scene.userData; d.sun.color.copy(c('#ffd9ae', '#ff7a55')); d.hemi.color.copy(c('#a9cfff', '#8a3a5a')); d.cm.color.copy(c('#fff2ee', '#c46a68')); d.cm.emissive.copy(c('#e8a0a8', '#7a1020')); scene.fog.color.copy(c('#d79bb0', '#8c1a1c')); scene.environmentIntensity = 0.34 - v * 0.14; }

/** Schwebende Insel: Oberseite mit Farbrauschen, darunter Fels, der spitz zuläuft */
export function island(r, { top = '#6cc04a', top2 = '#3f9a4e', edge = '#d9b26a', rock = '#8a6a78', rock2 = '#5b4560', depth = 9, seed = 1, wob = 0.13, flat: fl = false } = {}) {
  const rnd = (a) => { const x = Math.sin(a * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const N = 56, rad = (a, k) => r * (1 + (fl ? 0 : wob) * (Math.sin(a * 3 + seed) * 0.45 + Math.sin(a * 5 + seed * 2.3) * 0.35 + Math.sin(a * 9 + seed) * 0.2)) * k;
  const pos = [], col = [], rings = []; const C = (h) => new THREE.Color(h), T1 = C(top), T2 = C(top2), E = C(edge), R1 = C(rock), R2 = C(rock2), tmp = new THREE.Color();
  const lv = [[0, 0, 'g'], [0.25, 0, 'g'], [0.5, 0, 'g'], [0.72, 0, 'g'], [0.9, 0, 'g'], [1, -0.06, 'g'], [1.045, -0.3, 'g'], [1.0, -0.62, 'g'], [0.97, -0.75, 'e'], [0.95, -1.5, 'r'], [0.82, -0.27 * depth, 'r'], [0.62, -0.45 * depth, 'r'], [0.42, -0.66 * depth, 'r'], [0.2, -0.88 * depth, 'r'], [0, -depth, 'r']];
  lv.forEach(([k, y, m], j) => { const row = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, q = m === 'r' ? 1 + (rnd(i * 3.1 + j * 17) - 0.5) * 0.3 : 1, R = rad(a, k) * q; const x = Math.sin(a) * R, z = Math.cos(a) * R, yy = y + (m === 'r' && k > 0 ? (rnd(i + j * 31) - 0.5) * depth * 0.1 : 0) - (m === 'g' && j >= 6 ? rnd(i * 7.7) * 0.28 : 0); if (m === 'g') { const n = Math.sin(x * 0.9 + seed) * Math.cos(z * 0.8) * 0.5 + 0.5; tmp.copy(T1).lerp(T2, n * 0.7 + rnd(i * 9 + j) * 0.3); if (j >= 6) tmp.multiplyScalar(0.85); } else if (m === 'e') tmp.copy(E); else tmp.copy(R1).lerp(R2, Math.min(1, -y / depth + rnd(i * 5 + j * 3) * 0.45)); row.push([x, yy, z, tmp.r, tmp.g, tmp.b]); } rings.push(row); });
  const tri = (a, b, c) => { for (const v of [a, b, c]) { pos.push(v[0], v[1], v[2]); col.push(v[3], v[4], v[5]); } };
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) { const a = rings[j][i], b = rings[j][(i + 1) % N], c = rings[j + 1][i], d = rings[j + 1][(i + 1) % N]; if (j) tri(a, c, b); tri(b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const nr = g.attributes.normal; for (let i = 0; i < pos.length / 3; i++) if (pos[i * 3 + 1] > -0.05) nr.setXYZ(i, 0, 1, 0);
  return g;
}
/** Kleine Bilder aus 3D-Modellen, für Icons und Porträts */
export function thumbs(eng, list, size = 128) {
  const c = document.createElement('canvas'); const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size, false); r.toneMapping = THREE.NeutralToneMapping;
  const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture, out = {};
  for (const [k, obj, look, dist] of list) { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.5; const l = new THREE.DirectionalLight('#fff0dc', 2.6); l.position.set(3, 5, 6); s.add(l, new THREE.HemisphereLight('#cfe4ff', '#c08a9a', 1), obj); const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, look + dist * 0.12, dist); cam.lookAt(0, look, 0); r.render(s, cam); out[k] = c.toDataURL('image/png'); }
  r.dispose(); r.forceContextLoss(); return out;
}
