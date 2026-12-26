// Baukasten: viele kleine Formen werden zu ganz wenigen Netzen verschmolzen (schnell auch auf Handys).
import * as THREE from 'three';

/* Oberflächen: Alle Arten (Haut, Stoff, Holz …) stecken in einem einzigen Shader. Welche gilt, steht im vierten Wert von «loc».
   So wird eine Figur in einem Zug gezeichnet, und der Browser muss nur wenige Programme übersetzen.
   Das Rauschen kommt aus einer kleinen 3D-Textur, die sich alle 16 Einheiten wiederholt: R Wolken, G weich, B Zellen.
   vLoc ist die Position im ursprünglichen Teil, dadurch folgt z. B. die Holzmaserung jedem Brett. */
export const Q = { low: false, tol: 1, fell: 11, gras: 1, wolken: 1 };
const ARTEN = ['std', 'skin', 'cloth', 'wood', 'rock', 'stone', 'slab', 'marble', 'puff', 'ground', 'bread', 'snow', 'gloss', 'metal', 'gold', 'fur', 'wet', 'glow'], NR = Object.fromEntries(ARTEN.map((k, i) => [k, i]));
let NOISE = null;
export function rauschen() {
  if (NOISE) return NOISE; const S = 64, D = new Uint8Array(S * S * S * 4), gitter = (n, seed) => { const a = new Float32Array(n * n * n); let x = seed; for (let i = 0; i < a.length; i++) { x = (x * 16807) % 2147483647; a[i] = x / 2147483647; } return a; };
  /** Weiches Wertrauschen mit n Zellen Kantenlänge, an den Rändern nahtlos */
  const lage = (n, seed) => { const g = gitter(n, seed), o = new Float32Array(S * S * S), m = S / n; if (m === 1) return g; const A = [], B = [], W = []; for (let i = 0; i < S; i++) { const q = (i + 0.5) / m, f = q - Math.floor(q); A[i] = Math.floor(q) % n; B[i] = (A[i] + 1) % n; W[i] = f * f * (3 - 2 * f); } let k = 0;
    for (let z = 0; z < S; z++) { const a = A[z] * n * n, b = B[z] * n * n, w = W[z]; for (let y = 0; y < S; y++) { const c = A[y] * n, d = B[y] * n, v = W[y], ac = (1 - w) * (1 - v), ad = (1 - w) * v, bc = w * (1 - v), bd = w * v; for (let x = 0; x < S; x++) { const e = A[x], f = B[x], u = W[x]; o[k++] = (g[a + c + e] * ac + g[a + d + e] * ad + g[b + c + e] * bc + g[b + d + e] * bd) * (1 - u) + (g[a + c + f] * ac + g[a + d + f] * ad + g[b + c + f] * bc + g[b + d + f] * bd) * u; } } } return o; };
  const a = lage(16, 7), b = lage(32, 91), c = lage(64, 317), w = lage(16, 4711), Z = 8, H = S / 2, px = gitter(Z, 13), py = gitter(Z, 57), pz = gitter(Z, 101), zell = new Uint8Array(H * H * H);
  for (let z = 0, k = 0; z < H; z++) for (let y = 0; y < H; y++) for (let x = 0; x < H; x++, k++) { const X = (x + 0.5) / 4, Y = (y + 0.5) / 4, V = (z + 0.5) / 4, i = Math.floor(X), j = Math.floor(Y), l = Math.floor(V); let d = 1; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let q = -1; q < 2; q++) { const n = ((l + q + Z) % Z) * Z * Z + ((j + v + Z) % Z) * Z + ((i + u + Z) % Z), e = i + u + px[n] * 0.8 - X, f = j + v + py[n] * 0.8 - Y, g = l + q + pz[n] * 0.8 - V; d = Math.min(d, e * e + f * f + g * g); } zell[k] = Math.sqrt(d) * 255; }
  for (let z = 0, k = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, k++) { D[k * 4] = (a[k] * 0.55 + b[k] * 0.28 + c[k] * 0.17) * 255; D[k * 4 + 1] = w[k] * 255; D[k * 4 + 2] = zell[((z % H) * H + (y % H)) * H + (x % H)]; D[k * 4 + 3] = 255; }
  NOISE = new THREE.Data3DTexture(D, S, S, S); NOISE.wrapS = NOISE.wrapT = NOISE.wrapR = THREE.RepeatWrapping; NOISE.magFilter = THREE.LinearFilter; NOISE.minFilter = THREE.LinearMipmapLinearFilter; NOISE.generateMipmaps = true; NOISE.unpackAlignment = 1; NOISE.needsUpdate = true; return NOISE;
}
/** fein: 1 zeigt Unebenheiten und Lack, 0 spart sie. Gilt sofort, ohne neu zu übersetzen */
export const FEIN = { value: 1 };
const GL = `precision highp sampler3D;
uniform sampler3D uN;uniform int uArt;uniform float uFein;varying vec3 vLoc;flat varying float vArt;float gL;
#define NF(s,o) textureLod(uN,(p*float(s)+float(o))*.0625,gL+log2(float(s))).r
#define NG(s,o) textureLod(uN,(p*float(s)+float(o))*.0625,gL+log2(float(s))).g
#define NZ(s) textureLod(uN,p*float(s)*.0625,gL+log2(float(s))).b
#define VF(v,m) textureLod(uN,(p*(v))*.0625,gL+log2(float(m))).r
float hoehe(int a,vec3 p){switch(a){
case 0:return NF(14,0);case 1:return NG(60,0)*.6+NG(22,3)*.6;case 2:return abs(sin(p.x*140.+p.z*60.))*abs(sin(p.y*140.))+.35*NF(9,0);case 3:return VF(vec3(16.,1.5,16.),16);
case 4:return NF(1.6,0)+.35*abs(textureLod(uN,p*vec3(1.1,4.,1.1)*.0625,gL+2.).g-.5)+.3*NF(7,2);case 5:return NF(9,0)+.5*NG(38,0);case 6:return NF(7,0)+.5*NG(30,0);case 7:return NF(10,0);
case 9:return NF(3,0)+.6*NF(13,5);case 10:return smoothstep(.12,.5,NZ(11))+.4*NF(20,0);case 11:return NF(7,0)+.5*NF(26,3);case 12:return NF(12,0);case 13:return VF(vec3(6.,60.,6.),60);case 14:return NF(7,0);case 15:return NG(42,0);case 16:return NF(9,0);}return 0.;}
const float HB[17]=float[17](.05,.0065,.0065,.028,.22,.017,.02,.002,.001,.09,.05,.03,.004,.0025,.0012,.05,.02);
const float HS[17]=float[17](14.,60.,60.,16.,7.,38.,30.,10.,1.,13.,20.,26.,12.,60.,7.,42.,9.);
`;
const FARBE = `
int art=uArt<0?int(vArt+.5):uArt;vec3 pX=dFdx(vLoc),pY=dFdy(vLoc);float gFw=max(length(pX),length(pY));gL=log2(max(gFw*4.,1e-5));float aR=.72,aM=0.,aC=0.,aS=0.;
{vec3 p=vLoc;vec3 D=diffuseColor.rgb;switch(art){
case 0:D*=.9+.2*NF(5,0);aR=.72*(.85+.3*NG(9,0));break;
case 1:D*=mix(vec3(.93,.82,.84),vec3(1.05,1.03,1.),NF(4,0));aR=.46*(.8+.4*NG(18,0));break;
case 2:D*=.84+.28*NF(7,0);aR=.92;aS=1.;break;
case 3:{float gr=VF(vec3(11.,1.1,11.),11);float rg=.5+.5*sin((gr*7.+p.x*5.)*5.);D*=mix(vec3(.62,.55,.5),vec3(1.14,1.1,1.02),smoothstep(.15,.85,gr*.7+rg*.3));aR=.7*(.8+.35*NG(12,0));break;}
case 4:{float rk=NF(1.1,0);float st=textureLod(uN,p*vec3(.35,2.6,.35)*.0625,gL+1.4).g;D*=mix(vec3(.6,.58,.62),vec3(1.22,1.14,1.06),rk*.6+st*.4);D=mix(D,vec3(.2,.3,.1),smoothstep(.62,.8,NF(2.3,9))*.4);aR=.94;break;}
case 5:D*=.76+.42*NF(3.3,0);D=mix(D,vec3(.25,.33,.17),smoothstep(.6,.78,NF(2.1,4))*.45);aR=.88;break;
case 6:D*=.68+.6*NF(2.6,0);D=mix(D,D*vec3(1.18,.78,.7),smoothstep(.55,.8,NF(1.3,4))*.6);aR=.8*(.65+.5*NG(8,0));break;
case 7:{float mv=textureLod(uN,(p*1.1+NF(2.3,0)*2.2)*.0625,gL+1.5).r;float mr=1.-smoothstep(.0,.07,abs(mv-.5));D*=mix(vec3(1.),vec3(.8,.78,.84),mr*.55)*(.95+.08*NF(4,0));aR=.34*(.8+.5*NF(5,0));break;}
case 8:D*=.96+.06*NG(2,0);aR=1.;break;
case 9:{float g2=NF(4,0);D*=mix(vec3(.55,.62,.45),vec3(1.12,1.08,.9),NF(.55,0)*.6+g2*.5);D=mix(D,vec3(.27,.17,.1)*(.7+g2),smoothstep(.6,.74,NF(.8,20))*.65);aR=.97;break;}
case 10:D*=mix(vec3(.62,.5,.38),vec3(1.05),smoothstep(.1,.42,NZ(11)))*(.86+.26*NF(3,0));aR=.95;break;
case 11:D*=mix(vec3(.82,.9,1.),vec3(1.05),NF(4,0));aR=mix(.85,.12,smoothstep(.9,.95,NG(85,0)));break;
case 12:D*=.95+.1*NF(4,0);aR=.24*(.75+.6*NF(6,0));aC=.7;break;
case 13:D*=.78+.35*NF(3,0);aR=.3*(.6+.95*VF(vec3(5.,16.,5.),16));aM=.95;break;
case 14:D*=.92+.14*NF(3,0);aR=.2*(.8+.7*NF(5,0));aM=.55;break;
case 15:D*=.78+.4*NF(7,0);aR=.9;aS=1.;break;
case 16:aR=.08;aC=.7;break;}
diffuseColor.rgb=D;}`;
const RELIEF = `
if(uFein>.5&&art<17){float fade=1.-smoothstep(.02,.16,gFw);if(fade>.01){vec3 p=vLoc;float k=max(1.,.25/(HS[art]*max(gFw,1e-6)));float h0=hoehe(art,p),hx=(hoehe(art,p+pX*k)-h0)/k,hy=(hoehe(art,p+pY*k)-h0)/k;vec3 sp=-vViewPosition;vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*(gl_FrontFacing?1.:-1.);vec3 g=sign(det)*(hx*R1+hy*R2);normal=normalize(abs(det)*normal-g*HB[art]*fade);}}`;
// Lack (Klarlack über Glanz und Nässe) und Flaum auf Stoff und Fell, mit wenig Rechenarbeit
const LACK = `
vec3 xL=vec3(0.);float xA=0.;if(uFein>.5&&(aC>0.||aS>0.)){float nv=saturate(dot(geometryNormal,geometryViewDir));vec3 hv=normalize(directLight.direction+geometryViewDir);float nh=saturate(dot(geometryNormal,hv)),nl=saturate(dot(geometryNormal,directLight.direction));
if(aC>0.){xA=aC*(.04+.96*pow(1.-nv,5.));xL=getIBLRadiance(geometryViewDir,geometryNormal,.12)*xA;float vh=saturate(dot(geometryViewDir,hv)),q=nh*nh*(.000207-1.)+1.;xL+=directLight.color*nl*aC*(.04+.96*pow(1.-vh,5.))*min(.000207/(3.1416*q*q),220.)*.25/max(.1,nl*nv);}
else xL=vec3(1.,.79,.67)*.55*(directLight.color*nl*.955*pow(max(1.-nh*nh,0.),2.)/(4.*(nl+nv-nl*nv)+.001)+getIBLIrradiance(geometryNormal)*.08*pow(1.-nv,2.));}`;
function flaeche(nr) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }), u = { value: nr }; m.onBeforeCompile = (s) => {
    s.uniforms.uN = { value: rauschen() }; s.uniforms.uArt = u; s.uniforms.uFein = FEIN;
    s.vertexShader = 'attribute vec4 loc;varying vec3 vLoc;flat varying float vArt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc=loc.xyz*32.;vArt=loc.w*32767.;');
    s.fragmentShader = GL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + FARBE).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(aR,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=aM;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + RELIEF).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + LACK)
      .replace('#include <opaque_fragment>', 'float rimF=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight=outgoingLight*(1.-xA)+xL;outgoingLight+=diffuseColor.rgb*(art==1?vec3(1.1,.42,.36)*rimF*.42:vec3(1.,.86,.78)*rimF*.12);if(art==8)outgoingLight+=diffuseColor.rgb*vec3(.3,.29,.33);\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'art'; return m;
}
// Fell: mehrere durchsichtige Schalen übereinander
const SCHALEN = 11, FELL = { value: 11 };
/** Fellschichten: Wie viele gezeichnet werden, richtet sich nach der Grafikstufe. Alle teilen sich dieselben Lagematrizen */
class Fell extends THREE.InstancedMesh {
  constructor(g, m) { super(g, m, 0); this.fell = true; this.instanceMatrix = EINS; this.count = SCHALEN; this.receiveShadow = true; }
  copy(o, r) { super.copy(o, r); this.instanceMatrix = EINS; return this; }
  /** Weit weg genügen zwei Schichten. Der Wechsel gilt ab dem nächsten Bild, weil dieses das Material schon gewählt hat */
  onBeforeRender(r, s, cam) { const fern = this.material === MAT.shell2; this.count = fern ? Math.min(2, Q.fell) : (FELL.value = Q.fell); const a = this.matrixWorld.elements, b = cam.matrixWorld.elements; this.material = (a[12] - b[12]) ** 2 + (a[13] - b[13]) ** 2 + (a[14] - b[14]) ** 2 > (Q.low ? 500 : 1500) ? MAT.shell2 : MAT.shell; }
  computeBoundingSphere() { this.geometry.boundingSphere || this.geometry.computeBoundingSphere(); this.boundingSphere = this.geometry.boundingSphere.clone(); }
}
const EINS = (() => { const a = new Float32Array(SCHALEN * 16); for (let i = 0; i < a.length; i += 16) a[i] = a[i + 5] = a[i + 10] = a[i + 15] = 1; return new THREE.InstancedBufferAttribute(a, 16); })();
const furShell = (zahl) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); m.onBeforeCompile = (s) => { s.uniforms.uN = { value: rauschen() }; s.uniforms.uFell = zahl; s.vertexShader = 'uniform float uFell;attribute vec4 loc;varying vec3 vLoc;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', `float hh=(float(gl_InstanceID)+1.)/uFell;vH=hh;vLoc=loc.xyz*32.;vec3 transformed=position+normal*hh*.062+vec3(0.,-.02,0.)*hh*hh;`); s.fragmentShader = 'precision highp sampler3D;uniform sampler3D uN;varying vec3 vLoc;varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat fL=clamp(log2(max(length(dFdx(vLoc)),length(dFdy(vLoc)))*4.),-20.,20.);float fc=textureLod(uN,vLoc*34.*.0625,min(fL+5.1,1.2)).b;float fl=.55+.45*textureLod(uN,vLoc*9.*.0625,fL+3.2).g;if(fc>.62*(1.-vH/fl))discard;diffuseColor.rgb*=(.5+.62*vH)*(.85+.3*textureLod(uN,vLoc*7.*.0625+.3,fL+2.8).g);`); }; m.customProgramCacheKey = () => 'furshell'; return m; };
export const MAT = {};
export function initMaterials(low) { Q.low = low; Q.tol = low ? 1.5 : 1; MAT.alle = flaeche(-1); ARTEN.forEach((k, i) => { if (k !== 'glow') MAT[k] = flaeche(i); }); MAT.glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); MAT.shell = furShell(FELL); MAT.shell2 = furShell({ value: 2 }); }
// Farben, die im Bühnenbild automatisch zu Holz oder Stein werden
const WOODS = new Set(['#8a5a36', '#a9713f', '#8f5b30', '#bf8650', '#6b4226', '#6b3f22', '#7b4a28', '#5b3a26', '#c97a45', '#c98f58', '#b97d48', '#d9a36b', '#a86d3c', '#8a4a58', '#7a3f50', '#96525f', '#b98b4e', '#4a3a46', '#99602f', '#6b4a30']);
const STONES = new Set(['#a8a2b4', '#8f8a9e', '#bdb6c4', '#b9adc4', '#e9dcc6', '#d8c7b4', '#f3e8d4', '#a99cb8', '#c8bdd2', '#9a8cab', '#a294b3', '#9a93a8', '#c9c2d2', '#9a8494', '#4d3745', '#5b5470', '#33202c', '#3a2433', '#7d6573', '#5b4a6c', '#e7d6c0', '#fff4e2']);
const CLOTHS = new Set(['#2b2140', '#1a1229', '#b3051d']);
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), U16 = (v) => (v <= 0 ? 0 : v >= 1 ? 65535 : v * 65535 + 0.5), LOC = 32767 / 32, L16 = (v) => Math.max(-32767, Math.min(32767, Math.round(v * LOC)));
/** Aus einer Geometrie das Nötigste: Punkte, Normalen, Dreiecke. Doppelte Punkte werden verschmolzen */
const KERN = new WeakMap();
function kern(geo) {
  let k = KERN.get(geo); if (k) return k; const A = geo.attributes, p = A.position, n = p.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = A.color ? new Float32Array(n * 3) : null, L = A.loc ? new Float32Array(n * 3) : null; if (!A.normal) geo.computeVertexNormals(); const q = geo.attributes.normal, ls = A.loc?.normalized ? 32 : 1;
  for (let i = 0; i < n; i++) { P[i * 3] = p.getX(i); P[i * 3 + 1] = p.getY(i); P[i * 3 + 2] = p.getZ(i); N[i * 3] = q.getX(i); N[i * 3 + 1] = q.getY(i); N[i * 3 + 2] = q.getZ(i); if (C) { C[i * 3] = A.color.getX(i); C[i * 3 + 1] = A.color.getY(i); C[i * 3 + 2] = A.color.getZ(i); } if (L) { L[i * 3] = A.loc.getX(i) * ls; L[i * 3 + 1] = A.loc.getY(i) * ls; L[i * 3 + 2] = A.loc.getZ(i) * ls; } }
  const dr = geo.drawRange, von = dr.start || 0; if (geo.index) { const I = geo.index.array, e = Math.min(I.length, von + dr.count); k = { n, P, N, C, L, I: von || e < I.length ? I.slice(von, e) : I }; } else k = schweiss({ n, P, N, C, L });
  let a = 1 / 0, b = a, c = a, x = -a, y = -a, z = -a; for (let i = 0; i < k.n * 3; i += 3) { const u = k.P[i], v = k.P[i + 1], w = k.P[i + 2]; if (u < a) a = u; if (u > x) x = u; if (v < b) b = v; if (v > y) y = v; if (w < c) c = w; if (w > z) z = w; } k.d = [x - a, y - b, z - c]; KERN.set(geo, k); return k;
}
/** Gleiche Ecken zusammenlegen (für Formen, die jede Ecke mehrfach führen) */
function schweiss(k) {
  const { n, P, N, C, L } = k; let M = 16; while (M < n * 2) M *= 2; const T = new Int32Array(M).fill(-1), I = n > 65535 ? new Uint32Array(n) : new Uint16Array(n), S = new Uint32Array(n); let m = 0; const f = (a, i, s) => Math.round(a[i] * s), gleich = (i, j) => { for (let q = 0; q < 3; q++) { if (f(P, i * 3 + q, 8192) !== f(P, j * 3 + q, 8192) || f(N, i * 3 + q, 200) !== f(N, j * 3 + q, 200)) return false; if (C && f(C, i * 3 + q, 1024) !== f(C, j * 3 + q, 1024)) return false; if (L && f(L, i * 3 + q, 1024) !== f(L, j * 3 + q, 1024)) return false; } return true; };
  for (let i = 0; i < n; i++) { let h = 17; for (let q = 0; q < 3; q++) h = Math.imul(Math.imul(h, 31) + f(P, i * 3 + q, 8192), 0x01000193) ^ f(N, i * 3 + q, 200); h = (h ^ (h >>> 15)) & (M - 1); for (;;) { const j = T[h]; if (j < 0) { T[h] = m; S[m] = i; I[i] = m++; break; } if (gleich(i, S[j])) { I[i] = j; break; } h = (h + 1) & (M - 1); } }
  const r = (a) => { if (!a) return null; const o = new Float32Array(m * 3); for (let i = 0; i < m; i++) { const s = S[i] * 3; o[i * 3] = a[s]; o[i * 3 + 1] = a[s + 1]; o[i * 3 + 2] = a[s + 2]; } return o; }; return { n: m, P: r(P), N: r(N), C: r(C), L: r(L), I };
}
/** Wie viele Ecken braucht ein Kreis mit Radius r, damit man die Kanten nicht sieht? */
const ecken = (r, tol, min = 5) => (r <= tol * 1.2 ? min : Math.max(min, 2 * Math.ceil(Math.PI / Math.acos(1 - tol / r) / 2)));
/** Punkte einer Linie weglassen, solange sie höchstens um tol abweicht */
function duenn(n, at, tol) { const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const S = [[0, n - 1]]; while (S.length) { const [a, b] = S.pop(); if (b - a < 2) continue; const A = at(a), B = at(b), d = B.map((v, i) => v - A[i]), l = d.reduce((s, v) => s + v * v, 0); let w = 0, k = -1; for (let i = a + 1; i < b; i++) { const X = at(i), e = X.map((v, q) => v - A[q]), t = l ? Math.max(0, Math.min(1, e.reduce((s, v, q) => s + v * d[q], 0) / l)) : 0, m = Math.sqrt(e.reduce((s, v, q) => s + (v - d[q] * t) ** 2, 0)); if (m > w) { w = m; k = i; } } if (w > tol) { keep[k] = 1; S.push([a, k], [k, b]); } } const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(i); return o; }
/** Schläuche und Drehkörper sind Gitter: Reihen und Spalten weglassen, die man nicht sieht */
function gitter(geo, k, s, tol) {
  const p = geo.parameters; if (!p || k.r === 0) return k; const P = k.P, pt = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; let R, C, zeilen, spalten; const gleichm = (n, m) => { if (m >= n) return [...Array(n + 1).keys()]; const o = []; for (let i = 0; i <= m; i++) o.push(Math.round(i * n / m)); return o; };
  if (geo.type === 'TubeGeometry') {
    R = p.tubularSegments; C = p.radialSegments; if (k.n !== (R + 1) * (C + 1)) return k; const W = C + 1, mitte = (i) => { let x = 0, y = 0, z = 0; for (let j = 0; j < C; j++) { const q = (i * W + j) * 3; x += P[q]; y += P[q + 1]; z += P[q + 2]; } return [x / C, y / C, z / C]; }, M = []; for (let i = 0; i <= R; i++) M.push(mitte(i));
    for (const i of [0, R >> 1, R]) { const a = pt(i * W), m = M[i]; if (Math.abs(Math.hypot(a[0] - m[0], a[1] - m[1], a[2] - m[2]) - p.radius) > p.radius * 0.05) { k.r = 0; return k; } } zeilen = duenn(R + 1, (i) => M[i], (tol * 0.8) / s); spalten = gleichm(C, Math.min(C, ecken(p.radius * s, tol, p.radius * s < 0.012 ? 4 : 5)));
  } else if (geo.type === 'LatheGeometry') {
    R = p.segments; const n = p.points.length; C = n - 1; if (k.n !== (R + 1) * n) return k; const pr = (i, j) => { const q = (i * n + j) * 3; return [Math.hypot(P[q], P[q + 2]), P[q + 1]]; }; let rm = 0; for (let j = 0; j < n; j++) rm = Math.max(rm, pr(0, j)[0]); for (const i of [R / 3 | 0, (R * 0.61) | 0]) for (const j of [n / 4 | 0, n >> 1, (n * 0.8) | 0]) { const a = pr(0, j), b = pr(i, j); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 0.002) { k.r = 0; return k; } }
    zeilen = gleichm(R, Math.min(R, Math.max(6, Math.ceil(ecken(rm * s, tol) * (p.phiLength ?? Math.PI * 2) / (Math.PI * 2))))); spalten = duenn(n, (j) => pr(0, j), (tol * 0.7) / s);
  } else return k;
  if (zeilen.length > R && spalten.length > C) return k; const W = C + 1, zn = zeilen.length, sn = spalten.length, n = zn * sn, o = { n, P: new Float32Array(n * 3), N: new Float32Array(n * 3), C: null, L: null, d: k.d, I: new Uint16Array((zn - 1) * (sn - 1) * 6) }; let v = 0; for (const i of zeilen) for (const j of spalten) { const q = (i * W + j) * 3; for (let e = 0; e < 3; e++) { o.P[v] = P[q + e]; o.N[v++] = k.N[q + e]; } }
  let x = 0; const tube = geo.type === 'TubeGeometry'; for (let i = 0; i < zn - 1; i++) for (let j = 0; j < sn - 1; j++) { const a = i * sn + j, b = a + sn, c = b + 1, d = a + 1; for (const q of tube ? [a, b, d, b, c, d] : [a, b, d, c, d, b]) o.I[x++] = q; } return o;
}
/** Teile zu einer einzigen, kompakten Geometrie zusammensetzen */
function fuege(T, hell = false) {
  let n = 0, m = 0; for (const t of T) { n += t.k.n; m += t.k.I.length; } const P = new Float32Array(n * 3), N = new Int16Array(n * 4), C = hell ? new Float32Array(n * 3) : new Uint16Array(n * 4), G = hell ? null : new Int16Array(n * 4), I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let v = 0, x = 0, a0 = 1 / 0, b0 = a0, c0 = a0, a1 = -a0, b1 = -a0, c1 = -a0;
  for (const t of T) {
    const k = t.k, [sx, sy, sz] = t.s, E = t.R, [px, py, pz] = t.p, w = NR[t.m], c = hell ? t.c : t.c?.map(U16), kc = k.C, g = t.gain, wood = t.m === 'wood' ? k.d.map((q, i) => q * Math.abs(t.s[i])) : null, sw = wood ? wood.indexOf(Math.max(...wood)) : 1, [ox, oy, oz] = t.o, isx = 1 / (sx || 1e-6), isy = 1 / (sy || 1e-6), isz = 1 / (sz || 1e-6), v0 = v;
    for (let i = 0; i < k.n; i++, v++) {
      const q = i * 3, X = k.P[q] * sx, Y = k.P[q + 1] * sy, Z = k.P[q + 2] * sz, x1 = E[0] * X + E[3] * Y + E[6] * Z + px, y1 = E[1] * X + E[4] * Y + E[7] * Z + py, z1 = E[2] * X + E[5] * Y + E[8] * Z + pz; P[v * 3] = x1; P[v * 3 + 1] = y1; P[v * 3 + 2] = z1; if (x1 < a0) a0 = x1; if (x1 > a1) a1 = x1; if (y1 < b0) b0 = y1; if (y1 > b1) b1 = y1; if (z1 < c0) c0 = z1; if (z1 > c1) c1 = z1;
      const e = k.N[q] * isx, f = k.N[q + 1] * isy, h = k.N[q + 2] * isz, nx = E[0] * e + E[3] * f + E[6] * h, ny = E[1] * e + E[4] * f + E[7] * h, nz = E[2] * e + E[5] * f + E[8] * h, l = 32767 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), u = v * 4; N[u] = nx * l; N[u + 1] = ny * l; N[u + 2] = nz * l;
      if (hell) { for (let i = 0; i < 3; i++) C[v * 3 + i] = kc ? kc[q + i] * g : c[i]; continue; } if (kc) { C[u] = U16(kc[q] * g); C[u + 1] = U16(kc[q + 1] * g); C[u + 2] = U16(kc[q + 2] * g); } else { C[u] = c[0]; C[u + 1] = c[1]; C[u + 2] = c[2]; } C[u + 3] = 65535;
      let r0, r1, r2; if (k.L) { r0 = k.L[q]; r1 = k.L[q + 1]; r2 = k.L[q + 2]; } else { r0 = X; r1 = Y; r2 = Z; if (sw === 0) { r0 = Y; r1 = X; } else if (sw === 2) { r1 = Z; r2 = Y; } r0 += ox; r1 += oy; r2 += oz; } G[u] = L16(r0); G[u + 1] = L16(r1); G[u + 2] = L16(r2); G[u + 3] = w;
    }
    const J = k.I; for (let i = 0; i < J.length; i++) I[x++] = J[i] + v0;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, hell ? 3 : 4, !hell)); if (G) g.setAttribute('loc', new THREE.BufferAttribute(G, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
  g.boundingBox = new THREE.Box3(new THREE.Vector3(a0, b0, c0), new THREE.Vector3(a1, b1, c1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
}
export class Build {
  /** tol: So weit darf eine Rundung vom Ideal abweichen. Figuren brauchen es feiner als die Landschaft */
  constructor(tol = 0.0045) { this.g = {}; this.tol = tol; }
  /** geo, Farbe, Position, Rotation, Skalierung, Material, Leuchtstärke */
  add(geo, col, p = [0, 0, 0], r = [0, 0, 0], s = 1, mat = 'std', gain = 1) {
    if (mat === 'std' && typeof col === 'string') mat = WOODS.has(col) ? 'wood' : STONES.has(col) ? 'stone' : CLOTHS.has(col) ? 'cloth' : 'std'; const sc = typeof s === 'number' ? [s, s, s] : s, S = Math.max(Math.abs(sc[0]), Math.abs(sc[1]), Math.abs(sc[2])), tol = this.tol * Q.tol, f = FORM.get(geo);
    if (f) geo = f(S, tol); let k = kern(geo); if (!f && (geo.type === 'TubeGeometry' || geo.type === 'LatheGeometry')) k = gitter(geo, k, S || 1, tol);
    let c = null; if (!k.C) { _c.set(col); c = [_c.r * gain, _c.g * gain, _c.b * gain]; } _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] || 'XYZ')); const { x, y, z, w } = _q, o = (this.seed = ((this.seed || 0) + 0.618034) % 1);
    (this.g[mat] ||= []).push({ k, m: mat, c, gain: k.C ? 1 : gain, s: sc, p, R: [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)], o: [o * 4 - 2, ((o * 7.3) % 1) * 4 - 2, ((o * 3.7) % 1) * 4 - 2] }); return this;
  }
  /** Alle Teile eines anderen Bausatzes übernehmen: gedreht, gleichmässig vergrössert, verschoben */
  dazu(u, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] || 'XYZ')); const M = new THREE.Matrix4().makeRotationFromQuaternion(_q), m = M.elements, A = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]], mal = (a, x, y, z) => [a[0] * x + a[3] * y + a[6] * z, a[1] * x + a[4] * y + a[7] * z, a[2] * x + a[5] * y + a[8] * z];
    for (const k in u.g) for (const t of u.g[k]) { const q = mal(A, t.p[0] * s, t.p[1] * s, t.p[2] * s); (this.g[k] ||= []).push({ ...t, s: t.s.map((v) => v * s), p: [q[0] + p[0], q[1] + p[1], q[2] + p[2]], R: [0, 3, 6].flatMap((i) => mal(A, t.R[i], t.R[i + 1], t.R[i + 2])) }); } return this;
  }
  /** Ein Netz für alles Feste, eines für Leuchtendes, dazu das Fell. feld: in Stücke dieser Grösse teilen, damit Unsichtbares wegfallen kann */
  mesh(shadow = true, feld = 0) {
    const o = new THREE.Group(), { glow, fur = [], ...rest } = this.g, fest = Object.values(rest).flat(), teile = (L) => { if (!feld) return L.length ? [L] : []; const M = {}; for (const t of L) (M[Math.floor(t.p[0] / feld) + '|' + Math.floor(t.p[2] / feld)] ||= []).push(t); return Object.values(M); }, netz = (L, mat, s) => { const m = new THREE.Mesh(fuege(L, !s), mat); m.castShadow = m.receiveShadow = s; m.castShadow &&= shadow; o.add(m); return m; };
    if (fur.length) { const m = netz([...fest, ...fur], MAT.alle, true), I = m.geometry.index, w = fur.reduce((s, t) => s + t.k.I.length, 0), g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'loc']) g.setAttribute(k, m.geometry.attributes[k]); g.setIndex(I); g.setDrawRange(I.count - w, w); g.boundingSphere = m.geometry.boundingSphere; g.boundingBox = m.geometry.boundingBox; o.add(new Fell(g, MAT.shell)); } else for (const L of teile(fest)) netz(L, MAT.alle, true);
    if (glow) for (const L of teile(glow)) netz(L, MAT.glow, false); return o;
  }
  /** Alles in eine Geometrie mit nur einem Material */
  geo() { return fuege(Object.values(this.g).flat(), !!this.g.glow); }
}
/* Grundformen werden gemerkt. FORM kennt zu jeder eine Fassung mit gerade so vielen Ecken, wie man in dieser Grösse sieht */
let cache = new Map(); const FORM = new WeakMap(), memo = (k, f, fein) => { let g = cache.get(k); if (!g) { if (cache.size > 900) cache = new Map(); g = f(); cache.set(k, g); if (fein) FORM.set(g, fein); } return g; };
export const sph = (r = 1, w = 28, h = 20) => memo(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w, h), (s, t) => { const n = Math.min(w, ecken(r * s, t)); return sph(r, n, n === w ? h : Math.max(4, Math.round((h * n) / w))); });
export const cyl = (a, b, h, n = 24, open = false) => memo(`c${a},${b},${h},${n},${open}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, open), (s, t) => cyl(a, b, h, n < 9 ? n : Math.min(n, ecken(Math.max(a, b) * s, t, 6)), open));
export const cone = (r, h, n = 14) => memo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n), (s, t) => cone(r, h, n < 9 ? n : Math.min(n, ecken(r * s, t, 6))));
export const cap = (r, l, n = 16, e = 8) => memo(`p${r},${l},${n},${e}`, () => new THREE.CapsuleGeometry(r, l, e, n), (s, t) => { const m = Math.min(n, ecken(r * s, t)); return cap(r, l, m, Math.min(e, Math.max(2, Math.ceil(m / 4)))); });
export const tor = (r, t, a = Math.PI * 2, n = 24, e = 10) => memo(`t${r},${t},${a},${n},${e}`, () => new THREE.TorusGeometry(r, t, e, n, a), (s, q) => tor(r, t, a, Math.min(n, Math.max(4, Math.ceil((ecken((r + t) * s, q, 8) * a) / (Math.PI * 2)))), Math.min(e, ecken(t * s, q, 4))));
export const rbox = (x, y, z, b = 0.05, e = 4) => memo(`b${x},${y},${z},${b},${e}`, () => { if (!e) return new THREE.BoxGeometry(x + b, y + b, Math.max(z, b + 0.01)); const s = new THREE.Shape(), w = x / 2 - b, h = y / 2 - b; s.moveTo(-w, -h - b); s.lineTo(w, -h - b); s.absarc(w, -h, b, -Math.PI / 2, 0); s.lineTo(w + b, h); s.absarc(w, h, b, 0, Math.PI / 2); s.lineTo(-w, h + b); s.absarc(-w, h, b, Math.PI / 2, Math.PI); s.lineTo(-w - b, -h); s.absarc(-w, -h, b, Math.PI, Math.PI * 1.5); const d = Math.max(0.01, z - b); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b * 0.5, bevelThickness: b * 0.5, bevelSegments: e > 2 ? 2 : 1, curveSegments: e }); g.translate(0, 0, -d / 2); return g; }, (s, t) => rbox(x, y, z, b, b * s < t * 2.2 ? 0 : b * s < t * 14 ? Math.min(e, 2) : e));
export const dome = (r, th = Math.PI / 2, ph = Math.PI * 2, ps = 0, ts = 0, n = 20) => memo(`d${r},${th},${ph},${ps},${ts},${n}`, () => new THREE.SphereGeometry(r, n, Math.max(4, Math.round(n * 0.6)), ps, ph, ts, th), (s, t) => dome(r, th, ph, ps, ts, Math.min(n, ecken(r * s, t, 8))));
export function starGeo(R = 1, r = 0.5, d = 0.35, n = 5) { return memo(`st${R},${r},${d},${n}`, () => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.12 * R, bevelThickness: 0.12 * R, bevelSegments: 4 }); g.translate(0, 0, -d / 2); return g; }); }
export function sawGeo(R = 1, n = 18, d = 0.08) { return memo(`saw${R},${n}`, () => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 0.75) / n) * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); s.lineTo(Math.cos(b) * R * 0.82, Math.sin(b) * R * 0.82); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, R * 0.14, 0, Math.PI * 2, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }); g.translate(0, 0, -d / 2); return g; }); }
export function flat(pts, d, bev = 0.04) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
