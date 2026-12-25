// Renderer, Nachbearbeitung, Kamera, Himmel und Wolken
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { N8AOPass } from 'n8ao';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MAT, Build, sph, initMaterials, canvasTex } from './build.js';

export const U = { time: { value: 0 }, doom: { value: 0 }, hl: { value: 0 }, hv: { value: 0 } };
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
const HORIZON = 'mix(vec3(1.0,.52,.34),vec3(.62,.06,.05),doom)';

// Bildstimmung: Unschärfe oben und unten wie bei Miniaturfotos, Kontrast, Randabdunklung, feines Korn
const GRADE = { uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, t: { value: 0 }, tilt: { value: 1 }, mid: { value: 0.5 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 res;uniform float t,tilt,mid;
void main(){float k=smoothstep(.2,.62,abs(u.y-mid))*tilt;vec3 c=texture2D(tDiffuse,u).rgb;if(k>.02){float r=k*5.5*res.y/1080.;vec3 a=c;float w=1.;for(int i=0;i<18;i++){float an=float(i)*2.39996;float q=sqrt(float(i)+.6)/4.2;vec2 o=vec2(cos(an),sin(an))*q*r*1.35/res;a+=texture2D(tDiffuse,u+o).rgb;w+=1.;}c=a/w;}
c=mix(c,c*c*(3.-2.*c),.3);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.1);c*=mix(vec3(.96,.97,1.05),vec3(1.03,1.,.96),l);vec2 v=u-.5;c*=1.-dot(v,v)*.62;c+=(fract(sin(dot(u*res+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}` };
export class Engine {
  constructor(canvas) {
    const q = new URLSearchParams(location.search).get('grafik'), touch = q ? q === 'niedrig' : matchMedia('(pointer: coarse)').matches; this.low = touch; initMaterials(touch);
    this.r = new THREE.WebGLRenderer({ canvas, antialias: touch, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = touch ? 0.98 : 0.92; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.env = envMap(this.r);
    this.cam = new THREE.PerspectiveCamera(38, 1, 0.9, 700); this.maxPr = Math.min(devicePixelRatio || 1, touch ? 1.7 : 1.75); this.pr = this.maxPr; this.tier = 0;
    this.pos = new THREE.Vector3(0, 40, 70); this.look = new THREE.Vector3(); this.tp = this.pos.clone(); this.tl = this.look.clone(); this.k = 3; this.shakeA = 0; this.ft = []; this.scene = null; this.tilt = 1;
    if (!touch) {
      this.comp = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }));
      this.ao = new N8AOPass(new THREE.Scene(), this.cam, 4, 4); Object.assign(this.ao.configuration, { aoRadius: 1.5, distanceFalloff: 0.6, intensity: 3.2, halfRes: true, gammaCorrection: false }); this.ao.configuration.color = new THREE.Color('#1c0a26'); this.ao.setQualityMode('Medium');
      this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.32, 0.6, 1.3); this.smaa = new SMAAPass(); this.grade = new ShaderPass(GRADE); for (const x of [this.ao, this.bloom, new OutputPass(), this.smaa, this.grade]) this.comp.addPass(x);
    }
    addEventListener('resize', () => this.size()); this.size();
  }
  size() { const w = Math.max(16, innerWidth), h = Math.max(16, innerHeight); this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); if (this.comp) { this.comp.setPixelRatio(this.pr); this.comp.setSize(w, h); this.grade.uniforms.res.value.set(w * this.pr, h * this.pr); } this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.portrait = h > w; }
  /** Kamera weiter weg, wenn das Bild schmal ist */
  get zoom() { return this.portrait ? 1.5 : this.cam.aspect < 1.4 ? 1.12 : 1; }
  /** Shader im Voraus übersetzen, damit das erste Bild nicht ruckelt */
  async warm(scene) { const t = this.ao && this.tier < 3 ? this.ao.beautyRenderTarget : null; try { this.r.setRenderTarget(t); const p = this.r.compileAsync(scene, this.cam); this.r.setRenderTarget(null); await Promise.race([p, new Promise((r) => setTimeout(r, 7000))]); } catch { this.r.setRenderTarget(null); } this.ft = []; }
  aim(px, py, pz, lx, ly, lz, k = 3) { this.tp.set(px, py, pz); this.tl.set(lx, ly, lz); this.k = k; }
  snapCam() { this.pos.copy(this.tp); this.look.copy(this.tl); }
  shake(a) { this.shakeA = Math.min(1.2, this.shakeA + a); }
  render(scene, dt) {
    const e = 1 - Math.exp(-this.k * dt); this.pos.lerp(this.tp, e); this.look.lerp(this.tl, e); this.cam.position.copy(this.pos);
    if (this.shakeA > 0.005) { const s = this.shakeA * 0.7, t = U.time.value * 40; this.cam.position.x += Math.sin(t * 1.3) * s; this.cam.position.y += Math.sin(t * 1.7 + 1) * s; this.shakeA *= Math.exp(-5 * dt); } if (this.klebt) { this.cam.updateMatrixWorld(); this.klebt(); } // was an der Scheibe klebt, folgt der Kamera
    this.cam.lookAt(this.look); if (this.vy) this.cam.setViewOffset(innerWidth, innerHeight, 0, this.vy, innerWidth, innerHeight); else if (this.cam.view?.enabled) this.cam.clearViewOffset();
    if (scene.userData.sun) { const s = scene.userData.sun; s.target.position.copy(this.look); s.position.copy(this.look).addScaledVector(SUN, 60); }
    if (scene.userData.sky) scene.userData.sky.position.copy(this.cam.position);
    if (this.comp && this.tier < 3) { this.ao.scene = scene; this.grade.uniforms.t.value = U.time.value % 10; this.grade.uniforms.tilt.value = this.tilt; this.comp.render(dt); } else this.r.render(scene, this.cam);
  }
  /** Eine Grafikstufe einstellen: 0 ist die schönste */
  stufe(t, pr) {
    this.tier = t; this.pr = pr ?? (this.low ? Math.max(0.7, this.pr * 0.82) : Math.max(0.65, this.maxPr * [1, 0.72, 0.62, 0.62, 0.5][Math.min(4, t)]));
    this.ao?.setQualityMode(t >= 2 ? 'Performance' : 'Medium'); MAT.shell.visible = t < 2; console.info('Grafikstufe', t); this.size();
  }
  /** Passt die Grafik an, wenn das Gerät zu langsam ist. Bringen zwei Stufen nichts, bremst der Browser und nicht die Grafikkarte
      (Energiesparmodus, Fenster im Hintergrund): dann geht es zurück zur schöneren Stufe */
  adapt(dt) {
    this.ft.push(dt); if (this.ft.length < 80) return; const a = this.ft.sort((x, y) => x - y)[40]; this.ft = []; if (document.hidden) return; if (a < 1 / 40) { this.vor = null; this.ohne = 0; return; }
    if (this.halt && a < this.halt * 1.4) return; this.halt = 0;
    if (this.vor && a > this.vor.a * 0.9) { if (++this.ohne >= 2) { this.halt = a; this.ohne = 0; this.stufe(this.vor.t, this.vor.pr); this.vor = null; return; } } else { this.ohne = 0; this.vor = { a, t: this.tier, pr: this.pr }; }
    if (this.tier < 6) this.stufe(this.tier + 1);
  }
}
export const SUN = new THREE.Vector3(-0.55, 0.62, 0.56).normalize();

function skyMesh() {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: U.time, dm: U.doom, hl: U.hl, hv: U.hv, sd: { value: new THREE.Vector3(-0.5, 0.1, -0.85).normalize() } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float t,dm,hl,hv;uniform vec3 sd;${NOISE}
    void main(){float doom=max(dm,hl);vec3 n=normalize(d);float h=n.y;vec3 hz=mix(${HORIZON},vec3(1.,.84,.56),hv);vec3 md=mix(mix(vec3(.5,.3,.7),vec3(.3,.02,.1),doom),vec3(.72,.8,.95),hv);vec3 tp=mix(mix(vec3(.05,.17,.45),vec3(.03,.0,.05),doom),vec3(.24,.5,.9),hv);
    vec3 c=mix(hz,md,smoothstep(-.02,.24,h));c=mix(c,tp,smoothstep(.14,.72,h));float s=max(dot(n,sd),0.);c+=mix(vec3(1.,.75,.45),vec3(1.,.2,.1),doom)*(pow(s,18.)*.35);c+=mix(vec3(1.6,1.25,.8),vec3(1.5,.18,.1),doom)*smoothstep(.9945,.9955,s);
    vec2 uv=n.xz/(abs(h)+.18);float cl=smoothstep(.5,.85,fbm(uv*1.3+t*.006));c=mix(c,mix(vec3(1.,.86,.82),vec3(.4,.05,.08),doom),cl*.45*smoothstep(.02,.2,h));
    vec2 g=floor(n.xz/(h+.4)*90.);float st=step(.9965,hash(g))*smoothstep(.35,.8,h);c+=st*(.6+.4*sin(t*2.+hash(g+3.)*40.));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); return sky;
}
/** Spiegelungen kommen vom echten Himmel, plus zwei helle Flächen wie Fenster */
function envMap(r) { const s = new THREE.Scene(); s.add(skyMesh()); const m = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }); const a = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), m('#ffd9b0', 9)); a.position.set(-110, 90, 90); a.lookAt(0, 0, 0); const b = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), m('#bcd4ff', 3)); b.position.set(130, 60, 20); b.lookAt(0, 0, 0); const g = new THREE.Mesh(new THREE.CircleGeometry(300, 30).rotateX(-Math.PI / 2), m('#8a6a8c', 0.55)); g.position.y = -40; s.add(a, b, g); const g2 = new THREE.PMREMGenerator(r), t = g2.fromScene(s, 0.02, 0.1, 1000).texture; return t; }
export function makeScene(eng, shadow = 34, o = {}) {
  const s = new THREE.Scene(); s.environment = eng.env; s.environmentIntensity = 0.62; s.fog = new THREE.Fog('#d79bb0', ...(o.fog || [95, 330]));
  const sun = new THREE.DirectionalLight('#ffcf9a', 3.3); sun.castShadow = true; const q = eng.low ? 1024 : 4096; sun.shadow.mapSize.set(q, q); Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 140 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
  const hemi = new THREE.HemisphereLight('#a9cfff', '#7a4a78', 0.3); s.add(sun, sun.target, hemi); s.userData = { sun, hemi };
  const sky = skyMesh(); sky.frustumCulled = false; sky.renderOrder = -10; s.add(sky); s.userData.sky = sky;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: U.time, dm: U.doom, hl: U.hl, hv: U.hv }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t,dm,hl,hv;${NOISE}
    void main(){float hk=smoothstep(4.,60.,w.z)*smoothstep(150.,60.,abs(w.x));float doom=max(max(dm,hl),hk);vec2 p=w.xz*.022+vec2(t*.01,0.);float q=fbm(p+fbm(p*1.7)*.9);float e=.06;float l=q-fbm(p+vec2(-e,-e*.5)+fbm((p+vec2(-e,-e*.5))*1.7)*.9);vec3 a=mix(vec3(.36,.2,.5),vec3(.18,.02,.07),doom),b=mix(vec3(.93,.62,.62),vec3(.75,.12,.1),doom);vec3 c=mix(a,b,smoothstep(.3,.78,q));c+=mix(vec3(1.,.7,.45),vec3(.9,.15,.05),doom)*clamp(l*3.2,-.12,.5);float f=smoothstep(60.,300.,distance(w,cameraPosition));c=mix(c,mix(vec3(.16,.02,.02),vec3(.55,.09,.03),smoothstep(.3,.7,q)),hk*.8);c+=vec3(2.,.62,.08)*hk*pow(smoothstep(.52,.84,q),2.);float gk=smoothstep(-30.,-90.,w.z);c=mix(c,mix(vec3(.24,.47,.86),vec3(1.,.9,.86),smoothstep(.38,.72,q)),max(hv,gk)*.85);c=mix(c,mix(${HORIZON},vec3(1.,.84,.56),hv),f*(1.-hk*.7));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sea.position.y = o.sea ?? -26; s.add(sea);
  // Wolken: weiche, beleuchtete Bilder, die immer zur Kamera schauen
  const puffs = o.puffs || [], n = (eng.low ? 130 : 420) + puffs.length, g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), c = new Float32Array(n * 4), v = new Float32Array(n * 2); let i = 0;
  for (const [x, y, z, S] of puffs) { c.set([x, y, z, S], i * 4); v.set([Math.random() * 6.28, Math.floor(Math.random() * 4)], i * 2); i++; }
  while (i < n) { const a = Math.random() * 6.28, R = 42 + Math.random() * 150, x = Math.cos(a) * R, z = Math.sin(a) * R, S = 7 + Math.random() * 12, y = (o.sea ?? -26) + 2 + Math.random() * (R > 100 ? 36 : 5); if (o.skip?.(x, y, z, S)) continue; for (let k = 0; k < 8 && i < n; k++) { c.set([x + (Math.random() - 0.5) * S * 2.6, y + Math.random() * S * 0.35, z + (Math.random() - 0.5) * S * 1.5, S * (0.6 + Math.random() * 0.8)], i * 4); v.set([Math.random() * 6.28, Math.floor(Math.random() * 4)], i * 2); i++; } }
  g.setAttribute('c', new THREE.InstancedBufferAttribute(c, 4)); g.setAttribute('v', new THREE.InstancedBufferAttribute(v, 2)); g.instanceCount = n;
  const im = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: cloudTex() }, dm: U.doom, hl: U.hl, hv: U.hv }, vertexShader: 'attribute vec4 c;attribute vec2 v;varying vec2 u;varying vec2 K;varying vec2 q;varying float d;varying float Z;void main(){Z=c.z;float a=sin(v.x)*.5;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));q=uv;vec2 k=vec2(mod(v.y,2.),floor(v.y/2.));u=r*(uv-.5)*1.25+.5;K=k;vec4 p=modelViewMatrix*vec4(c.xyz,1.);d=-p.z;p.xy+=position.xy*c.w*vec2(1.5,1.);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec2 u;varying vec2 K;varying vec2 q;varying float d;uniform sampler2D map;uniform float dm,hl,hv;varying float Z;void main(){float doom=max(max(dm,hl),smoothstep(35.,80.,Z));float gd=max(hv,smoothstep(-42.,-80.,Z))*(1.-doom);vec4 m=texture2D(map,(clamp(u,.01,.99)+K)*.5);float a=m.a*smoothstep(3.,22.,d);if(a<.01)discard;float l=clamp(m.r*.75+q.y*.55-.2,0.,1.);vec3 c=mix(mix(vec3(.5,.33,.58),vec3(1.05,.8,.72),l),mix(vec3(.16,.02,.06),vec3(.78,.16,.1),l),doom);c+=mix(vec3(.5,.32,.16),vec3(.4,.06,.02),doom)*pow(l,4.);c=mix(c,mix(vec3(.93,.72,.62),vec3(1.12,1.02,.88),l),gd*.8);c=mix(c,mix(${HORIZON},vec3(1.,.84,.56),hv),smoothstep(120.,420.,d)*.6);gl_FragColor=vec4(c,a*.8);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); im.frustumCulled = false; im.renderOrder = -2; s.add(im); s.userData.clouds = im; return s;
}
let ctex = null; function cloudTex() { return (ctex ||= (() => { const W = 512, H = W / 2, rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (rnd(i, j) * (1 - a) + rnd(i + 1, j) * a) * (1 - b) + (rnd(i, j + 1) * (1 - a) + rnd(i + 1, j + 1) * a) * b; }, fbm = (x, y) => { let s = 0, a = 0.5; for (let i = 0; i < 6; i++) { s += a * vn(x, y); x = x * 2.03 + 5; y = y * 2.03 + 3; a *= 0.5; } return s; }; return canvasTex(W, W, (g) => { const d = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const k = (x >= H ? 1 : 0) + (y >= H ? 2 : 0), px = (x % H) / H - 0.5, py = (y % H) / H - 0.5, r = Math.hypot(px, py) * 2, n = fbm(px * 5 + k * 19, py * 5 + k * 7), e = fbm(px * 5 + k * 19 - 0.25, py * 5 + k * 7 - 0.3); const a = Math.max(0, Math.min(1, (n * 1.7 - r * 0.95 - 0.12) * 2.6)) * Math.max(0, Math.min(1, (1 - r) * 5)), i = (y * W + x) * 4, l = Math.max(0, Math.min(255, 150 + (n - e) * 900 + n * 60)); d.data[i] = d.data[i + 1] = d.data[i + 2] = l; d.data[i + 3] = a * 255; } g.putImageData(d, 0, 0); }); })()); }
const ZC = new THREE.Color(), mix3 = (a, b, k) => a.lerp(ZC.set(b), k);
/** Stimmung der Szene: Schlussphase, Hölle (hl) und Himmel (hv) verändern Licht und Nebel */
function applyMood(scene) { const v = U.doom.value, h = U.hl.value, g = U.hv.value, d = scene.userData, C = (a, b, c, e) => mix3(mix3(mix3(new THREE.Color(a), b, v), c, h), e, g); d.sun.color.copy(C('#ffd9ae', '#ff7a55', '#ffb38a', '#ffe2a8')); d.sun.intensity = 3.3 - h * 0.25 - g * 0.35; d.hemi.color.copy(C('#a9cfff', '#8a3a5a', '#ff9a6a', '#9cc8ff')); d.hemi.groundColor.copy(C('#7a4a78', '#5a2030', '#ff5a1a', '#f2b8a0')); d.hemi.intensity = 0.3 + h * 1.1 + g * 0.05; scene.fog.color.copy(C('#d79bb0', '#8c1a1c', '#5a0f10', '#ffe3b8')); scene.environmentIntensity = 0.62 - v * 0.2 * (1 - g) - h * 0.12 - g * 0.12; }
export function setDoom(scene, v) { U.doom.value = v; applyMood(scene); }
export function setMood(scene, hl, hv) { const k = scene.userData; if (k.hl !== undefined && Math.abs(k.hl - hl) + Math.abs(k.hv - hv) < 0.002 && U.hl.value === k.hl && U.hv.value === k.hv) return; U.hl.value = k.hl = hl; U.hv.value = k.hv = hv; applyMood(scene); }

/** Schwebende Insel: Oberseite mit Farbrauschen, darunter Fels, der spitz zuläuft */
function islandGeo(r, { top = '#6cc04a', top2 = '#3f9a4e', edge = '#d9b26a', rock = '#8a6a78', rock2 = '#5b4560', depth = 9, seed = 1, wob = 0.13, flat: fl = false } = {}) {
  const rnd = (a) => { const x = Math.sin(a * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const N = 84, rad = (a, k) => r * (1 + (fl ? 0 : wob) * (Math.sin(a * 3 + seed) * 0.45 + Math.sin(a * 5 + seed * 2.3) * 0.35 + Math.sin(a * 9 + seed) * 0.2)) * k;
  let pos = [], col = []; const rings = [], out = []; const C = (h) => new THREE.Color(h), T1 = C(top), T2 = C(top2), E = C(edge), R1 = C(rock), R2 = C(rock2), tmp = new THREE.Color();
  const lv = [[0, 0, 'g'], [0.25, 0, 'g'], [0.5, 0, 'g'], [0.72, 0, 'g'], [0.9, 0, 'g'], [1, -0.06, 'g'], [1.045, -0.3, 'g'], [1.0, -0.62, 'g'], [0.97, -0.75, 'e'], [0.95, -1.5, 'r'], [0.9, -0.2 * depth, 'r'], [0.8, -0.27 * depth, 'r'], [0.76, -0.36 * depth, 'r'], [0.6, -0.45 * depth, 'r'], [0.55, -0.55 * depth, 'r'], [0.4, -0.66 * depth, 'r'], [0.3, -0.78 * depth, 'r'], [0.17, -0.9 * depth, 'r'], [0, -depth, 'r']];
  lv.forEach(([k, y, m], j) => { const row = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, q = m === 'r' ? 1 + (rnd(Math.floor(i / 2) * 3.1 + j * 17) - 0.5) * 0.34 + (rnd(i * 5.3 + j) - 0.5) * 0.12 : 1, R = rad(a, k) * q; const x = Math.sin(a) * R, z = Math.cos(a) * R, yy = y + (m === 'r' && k > 0 ? (rnd(i + j * 31) - 0.5) * depth * 0.1 : 0) - (m === 'g' && j >= 6 ? rnd(i * 7.7) * 0.28 : 0); if (m === 'g') { const n = Math.sin(x * 0.9 + seed) * Math.cos(z * 0.8) * 0.5 + 0.5; tmp.copy(T1).lerp(T2, n * 0.7 + rnd(i * 9 + j) * 0.3); if (j >= 6) tmp.multiplyScalar(0.85); } else if (m === 'e') tmp.copy(E); else tmp.copy(R1).lerp(R2, Math.min(1, -y / depth + rnd(i * 5 + j * 3) * 0.45)); row.push([x, yy, z, tmp.r, tmp.g, tmp.b]); } rings.push(row); });
  const tri = (a, b, c) => { for (const v of [a, b, c]) { pos.push(v[0], v[1], v[2]); col.push(v[3], v[4], v[5]); } };
  const flush = (top) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('loc', new THREE.Float32BufferAttribute(pos.map((v, i) => v + seed * 7 * (i % 3 !== 1)), 3)); g.computeVertexNormals(); if (top) { const nr = g.attributes.normal; for (let i = 0; i < pos.length / 3; i++) if (pos[i * 3 + 1] > -0.05) nr.setXYZ(i, 0, 1, 0); } out.push(g); pos = []; col = []; };
  for (let j = 0; j < rings.length - 1; j++) { if (j === 8) flush(true); for (let i = 0; i < N; i++) { const a = rings[j][i], b = rings[j][(i + 1) % N], c = rings[j + 1][i], d = rings[j + 1][(i + 1) % N]; if (j) tri(a, c, b); tri(b, c, d); } }
  flush(false); return out;
}
export function island(b, r, o = {}, p = [0, 0, 0], m = 'ground') { const [t, k] = islandGeo(r, o); b.add(t, null, p, [0, 0, 0], 1, m); b.add(k, null, p, [0, 0, 0], 1, 'rock'); return b; }
export const islandMesh = (r, o, m) => island(new Build(), r, o, [0, 0, 0], m).mesh();
/** Kleine Bilder aus 3D-Modellen, für Icons und Porträts */
let TH = null;
export function thumb(obj, look, dist, size = 160) {
  if (!TH) { const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size, false); r.toneMapping = THREE.ACESFilmicToneMapping; const s = new THREE.Scene(); s.environment = envMap(r); s.environmentIntensity = 0.9; const l = new THREE.DirectionalLight('#fff0dc', 3.2); l.position.set(-3, 5, 6); s.add(l, new THREE.HemisphereLight('#cfe4ff', '#c08a9a', 0.6)); TH = { c, r, s, cam: new THREE.PerspectiveCamera(30, 1, 0.1, 50) }; }
  if (TH.size !== size) TH.r.setSize((TH.size = size), size, false);
  TH.s.add(obj); TH.cam.position.set(0, look + dist * 0.1, dist); TH.cam.lookAt(0, look, 0); TH.r.render(TH.s, TH.cam); TH.s.remove(obj); return TH.c.toDataURL('image/png');
}
