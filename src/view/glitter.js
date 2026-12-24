// Glitzerspur: zeigt der Person am Zug den schnellsten Weg zum Stern
import * as THREE from 'three';
import { NODES, path } from '../board.js'; import { U } from './engine.js';
const MAX = 2600;
export class Glitter {
  constructor(scene) {
    const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); g.setDrawRange(0, 0);
    // q: Weg ab Start, Zufall, Grösse
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: U.time, hv: U.hv, a: { value: 0 }, h: { value: 900 } }, vertexShader: `attribute vec3 q;uniform float t,h;varying float b;varying vec3 c;
      void main(){float w=fract(q.x*.045-t*.42);float run=smoothstep(.6,1.,w);float tw=pow(.5+.5*sin(t*(3.+q.y*5.)+q.y*40.),3.);b=.55+tw*.9+run*1.4;vec3 p=position;p.y+=.12*sin(t*2.+q.y*20.)+run*.28;c=mix(vec3(1.,.66,.1),mix(vec3(1.,.9,.5),vec3(1.,.6,.85),step(.8,q.y)),fract(q.y*7.));vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=max(2.,q.z*(1.05+tw*.6+run*.9)*h/-v.z);}`, fragmentShader: `uniform float a,hv;varying float b;varying vec3 c;
      void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=length(p);float s=max(0.,1.-d);float ray=max(0.,1.-p.x*9.)*max(0.,1.-p.y)+max(0.,1.-p.y*9.)*max(0.,1.-p.x);float k=(s*s*s*1.1+ray*.9)*b*a;if(k<.01)discard;vec3 e=mix(c*1.55,vec3(1.15,.5,.02),hv*.85);gl_FragColor=vec4(e*min(k,mix(9.,1.,hv)),min(1.,k*(1.1+hv*.5)));}` })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scene.add(this.m); this.key = ''; this.on = false;
  }
  /** Von Feld a zu Feld b, null blendet die Spur aus */
  set(a, b) {
    this.on = a !== null && a !== b && b >= 0; const key = this.on ? a + '>' + b : ''; if (!this.on || key === this.key) return; this.key = key;
    const L = path(a, b), P = this.g.attributes.position, Q = this.g.attributes.q; let i = 0, s = 0; const total = Math.max(1, L.length - 1), per = Math.min(60, Math.floor(MAX / total));
    for (let k = 0; k < L.length - 1; k++) { const p = NODES[L[k]], r = NODES[L[k + 1]], l = Math.hypot(r.x - p.x, r.y - p.y, r.z - p.z), dx = (r.z - p.z) / l, dz = -(r.x - p.x) / l, n = Math.min(per, Math.ceil(l * 12)); for (let j = 0; j < n && i < MAX; j++) { const f = (j + Math.random()) / n, o = (Math.random() + Math.random() - 1) * 0.55, sag = Math.sin(f * Math.PI) * 0.2 * (p.bridge || r.bridge ? 1 : 0); P.setXYZ(i, p.x + (r.x - p.x) * f + dx * o, p.y + (r.y - p.y) * f - sag + 0.34 + Math.random() * 0.4, p.z + (r.z - p.z) * f + dz * o); Q.setXYZ(i, s + l * f, Math.random(), 0.2 + Math.random() ** 3 * 0.42); i++; } s += l; }
    P.needsUpdate = Q.needsUpdate = true; this.g.setDrawRange(0, i);
  }
  update(dt, h) { const u = this.m.material.uniforms; u.a.value += ((this.on ? 1 : 0) - u.a.value) * Math.min(1, dt * 5); u.h.value = h; this.m.visible = u.a.value > 0.01; if (!this.m.visible) this.key = ''; }
}
