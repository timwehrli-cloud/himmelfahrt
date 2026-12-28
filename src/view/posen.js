// Bewegungen der Posen. Jede Funktion bekommt t in Sekunden und stellt über die Helfer die ganze Figur. Sie muss endlos laufen können und bleibt stumm
import * as THREE from 'three';
import { Build, sph, cap, tor, dome } from './build.js'; import { hash } from '../sim3.js'; import { BODIES } from '../look.js';
const { sin, cos, abs, min, max, PI, floor } = Math, S = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Welle, die zwischen a und b von 0 auf 1 geht und zwischen c und d zurück. p ist die Länge der Schleife */
const W = (t, p, a, b, c, d) => { const q = t % p; return S(a, b, q) * (1 - S(c, d, q)); };
// ---- Helfer, sie arbeiten auf der Figur, die gerade dran ist. k ist die Ein- und Ausblendung ----
let J, R, A, k;
const mix = (o, x, y, z) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; };
/** Arme: x negativ hebt nach vorn, z positiv hebt zur Seite, s streckt */
/* Die Arme des Kaktus zeigen von Haus aus nach oben */ const kak = (x, y, z) => (A.cid === 'kaktus' ? [-x * 0.4, y, (z - PI / 2) * 0.42] : [x, y, z]);
const aL = (x, z = 0.2, y = 0, s = 1) => { [x, y, z] = kak(x, y, z); mix(J.armL, x, -y, z); J.armL.scale.y = 1 + (s - 1) * k; }, aR = (x, z = 0.2, y = 0, s = 1) => { [x, y, z] = kak(x, y, z); mix(J.armR, x, y, -z); J.armR.scale.y = 1 + (s - 1) * k; }, beide = (x, z, y = 0, s = 1) => { aL(x, z, y, s); aR(x, z, y, s); };
const kopf = (x, y = 0, z = 0) => mix(J.head, x, y, z), dreh = (y, x = 0, z = 0) => { R.rotation.y += y * k; R.rotation.x += x * k; R.rotation.z += z * k; }, rueck = (y, x = 0, z = 0) => { R.position.y += y * k; R.position.x += x * k; R.position.z += z * k; };
const bL = (x, z = 0) => { J.legL.rotation.x += x * k; J.legL.rotation.z += z * k; }, bR = (x, z = 0) => { J.legR.rotation.x += x * k; J.legR.rotation.z -= z * k; }, breit = (z) => { bL(0, z); bR(0, z); };
const rumpf = (x, y = x, z = x) => { const b = A.bk || 1; J.body.scale.set((1 + (x - 1) * k) * b, (1 + (y - 1) * k) * b, (1 + (z - 1) * k) * b); }, schaedel = (x, y = x, z = x) => { J.head.scale.x *= 1 + (x - 1) * k; J.head.scale.y *= 1 + (y - 1) * k; J.head.scale.z *= 1 + (z - 1) * k; }, schieb = (y, z = 0, x = 0) => { J.head.position.x += x * k; J.head.position.y += y * k; J.head.position.z += z * k; };
const still = () => { R.rotation.set(0, 0, 0); R.position.y = 0; J.body.scale.set(1, 1, 1); };

// ---- Aufgesetzte Augen für Blicke, die das gemalte Gesicht nicht kann ----
// Wo die Farbe der Figur die Kleidung meint, steht hier die des Gesichts
const GES = { zwerg: '#e0a987', bagger: '#e0a987', gummi: '#e8d8c8', kwame: '#5e3826', noa: '#d9a283', engel: '#e8b896', kasten: '#efe6dc', oma: '#b9ad94', sensi: '#cfc6b0' };
const EB = new Map(), HAUT = (l) => new THREE.Color(GES[l.b] || l.c || BODIES[l.b].c), hex = (c) => '#' + c.getHexString(), fest = (m) => { m.traverse((o) => { if (o.geometry) o.geometry.userData.fest = true; }); return m; };
/** art: weit (aufgerissen), halb (gelangweilt), schmal (misstrauisch), irr (verschieden gross), leer (NPC) */
function augen(art) {
  if (A.pa?.art === art) return A.pa; if (A.pa) A.pa.g.removeFromParent(); const M = A.A, [x, y, z, r0] = M.eye, zy = A.look.e === 'zyklop', T = M.on ? J[M.on] : J.head, o = M.off || [0, 0, 0], l = A.look, key = [art, x, y, z, r0, l.e, l.c || l.b].join();
  if (!EB.has(key)) {
    const b = new Build(), pu = new Build(), P = [], F = HAUT(l), lid = hex(F.clone().multiplyScalar(0.78)), Z = { weit: 1.34, halb: 1.18, schmal: 1.22, irr: 1.4, leer: 1.16 }[art] * ({ gross: 1.27, irre: 1.24, schiel: 1.08 }[l.e] || 1);
    for (const s of zy ? [0] : [-1, 1]) {
      const r = r0 * Z * (zy ? 1.62 : art === 'irr' ? (s < 0 ? 1.18 : 0.86) : 1), X = s * max(x, r * 0.98), zz = z + r0 * 0.12; b.add(sph(1), '#fbf8f2', [X, y, zz], [0, 0, 0], [r, r * 1.08, r * 0.76], 'gloss');
      if (art === 'halb') b.add(dome(1, PI * 0.47, PI * 2), lid, [X, y, zz], [0.42, 0, 0], [r * 1.09, r * 1.17, r * 0.99], 'skin'); if (art === 'schmal') { b.add(dome(1, PI * 0.42, PI * 2), lid, [X, y, zz], [0.42, 0, s * -0.16], [r * 1.09, r * 1.17, r * 0.99], 'skin'); b.add(dome(1, PI * 0.36, PI * 2), lid, [X, y, zz], [PI - 0.42, 0, 0], [r * 1.09, r * 1.17, r * 0.99], 'skin'); }
      if (art === 'weit' || art === 'halb') b.add(cap(0.024, r * 1.2, 8), '#2a1b20', [X, y + r * (art === 'weit' ? 1.5 : s > 0 ? 1.62 : 1.18), zz + r * 0.42], [0.2, 0, PI / 2 + s * (art === 'weit' ? -0.24 : s > 0 ? -0.2 : 0.16)], [1, 1, 1], 'fur');
      P.push([X, y, zz + r * 0.62, r]);
    }
    if (art === 'halb' && M.mouth && !M.flat) for (const s of [-1, 1]) b.add(sph(1, 14, 10), hex(F.clone().multiplyScalar(0.7)), [s * M.mouth[2] * 1.75, M.mouth[0] + 0.02, M.mouth[1] - 0.045], [0, s * 0.7, s * 0.3], [0.04, 0.095, 0.02], 'skin'); /* eingezogene Wangen */
    const q = { weit: 0.3, halb: 0.46, schmal: 0.46, irr: 0.3, leer: 0.24 }[art]; pu.add(sph(1), '#0a070c', [0, 0, 0], [0, 0, 0], [q, q * 1.04, 0.2], 'gloss'); pu.add(sph(1), '#ffffff', [q * 0.34, q * 0.4, 0.17], [0, 0, 0], [q * 0.26, q * 0.28, 0.06], 'glow', 1.2);
    if (EB.size > 60) EB.delete(EB.keys().next().value); EB.set(key, [fest(b.mesh(false)), fest(pu.mesh(false)), P]);
  }
  const [b, pu, P] = EB.get(key), g = new THREE.Group(); g.position.set(...o); g.add(b.clone()); const L = P.map(([X, Y, Zz, r]) => { const m = pu.clone(); m.scale.setScalar(r); m.position.set(X, Y, Zz); m.userData.o = [X, Y, r]; g.add(m); return m; }); T.add(g); return (A.pa = { art, g, L });
}
/** Pupillen verschieben, −1 bis 1. v2 gilt für das zweite Auge */
const blick = (art, u, v, u2 = u, v2 = v) => { const a = augen(art); a.g.visible = k > 0.5; a.L.forEach((m, i) => { const [X, Y, r] = m.userData.o; m.position.x = X + (i ? u2 : u) * r * 0.44; m.position.y = Y + (i ? v2 : v) * r * 0.44; }); };

// ---- Kleine Requisiten, die an der Figur hängen ----
const RQ = {}, ding = (id, f, basic) => { if (!RQ[id]) { const b = new Build(); f(b); RQ[id] = fest(b.mesh(false)); if (basic) RQ[id].traverse((o) => { if (o.isMesh) o.material = basic; }); } return RQ[id].clone(); };
/** Requisite holen oder anhängen. Sie verschwindet, sobald die Pose endet */
const an = (id, ort, bau) => { const Q = (A.pq ||= {}); if (!Q[id]) { Q[id] = bau(); ort.add(Q[id]); } return Q[id]; };
const sechs = (b) => { b.add(tor(0.085, 0.03, PI * 2, 26), '#ffd23a', [0, 0, 0], [0, 0, 0], 1, 'glow', 1.1); b.add(tor(0.16, 0.03, PI * 0.5, 18), '#ffd23a', [0.075, 0, 0], [0, 0, PI * 0.5], 1, 'glow', 1.1); b.add(sph(0.03, 10, 8), '#ffd23a', [0.075, 0.16, 0], [0, 0, 0], 1, 'glow', 1.1); };
const sieben = (b) => { b.add(cap(0.03, 0.16, 10), '#ffd23a', [0, 0.14, 0], [0, 0, PI / 2], 1, 'glow', 1.1); b.add(cap(0.03, 0.24, 10), '#ffd23a', [0.03, 0.01, 0], [0, 0, -0.42], 1, 'glow', 1.1); };
let WIND = null; const wind = () => (WIND ||= new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }));
const strich = (b) => { for (const [y, z, l, s] of [[0.35, 0.62, 1.1, 1], [0.95, -0.55, 1.5, -1], [1.5, 0.5, 0.9, 1], [2.0, -0.2, 1.2, -1]]) { const P = [...Array(9)].map((_, i) => new THREE.Vector3((i / 8 - 0.5) * l * 1.5, y + sin(i * 0.8) * 0.06 * s, z)); if (y > 1.2) for (let i = 1; i < 6; i++) { const a = i / 5 * PI * 1.7; P.push(new THREE.Vector3(l * 0.75 + sin(a) * 0.13, y + sin(8 * 0.8) * 0.06 * s + 0.13 - cos(a) * 0.13, z)); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.012, 5), '#ffffff', [0, 0, 0]); } };
const blatt = (b) => { for (let i = 0; i < 5; i++) b.add(sph(1, 8, 6), ['#d9662a', '#e8a33a', '#b8402a'][i % 3], [sin(i * 2.4) * 0.8, 0.3 + i * 0.4, cos(i * 2.4) * 0.8], [i, i * 2, i * 3], [0.075, 0.012, 0.04], 'cloth'); };

const P = {
  // Beide Handflächen abwechselnd auf und ab, darüber schweben die Zahlen
  p67(t) { const a = sin(t * 6.4); aL(-1.3 + a * 0.42, 0.7, 0, 1.2); aR(-1.3 - a * 0.42, 0.7, 0, 1.2); kopf(0.02, a * 0.16, -a * 0.12); rueck(abs(cos(t * 6.4)) * 0.03); dreh(0, 0, a * 0.03); blick('halb', a * 0.3, 0); const l = an('6', R, () => ding('6', sechs)), r = an('7', R, () => ding('7', sieben)); l.position.set(-0.82, 1.36 + a * 0.2, 0.42); r.position.set(0.82, 1.36 - a * 0.2, 0.42); l.scale.setScalar(1.35 * k + 0.001); r.scale.setScalar(1.35 * k + 0.001); },
  // Arme weit zur Seite, Hände hoch, ergriffen
  cinema(t) { const a = S(0, 0.7, t), z = sin(t * 0.9) * 0.05; beide(-0.35, 1.5 + a * 0.5 + z, 0, 1.5); J.armL.rotation.z += sin(t * 17) * 0.012 * k; J.armR.rotation.z += sin(t * 19) * 0.012 * k; kopf(-0.14 + sin(t * 0.8) * 0.04, 0, 0); dreh(0, -0.08); rumpf(1.03, 1.03); blick('weit', sin(t * 0.7) * 0.15, 0.12); },
  // Kinn vor, Wangen eingezogen, langsames Nicken
  sigma(t) { const n = W(t, 4.6, 1.2, 1.7, 2.2, 2.9); kopf(-0.3 + n * 0.22, 0.28, 0.06); schieb(0.02, 0.1); schaedel(0.88, 1.07, 1.02); aL(0.55, 0.3); aR(-2.05 + n * 0.12, -0.42, 0, 1.12); dreh(-0.22, -0.08); breit(0.1); blick('halb', -0.35, -0.1); },
  // Erst «Psst», dann der Kieferlinie entlang
  mewing(t) { const q = t % 5, a = S(1.5, 1.9, q) * (1 - S(4.5, 4.9, q)), g = S(2, 3, q) - S(3.2, 4.2, q) * 0.7; aR(-2.2 + a * 0.02, -0.52 + a * (0.3 + g * 0.22), 0, 1.28); aL(0.3, 0.35); kopf(-0.05 - a * 0.22, a * (0.5 + g * 0.12), a * 0.12); dreh(-a * 0.25); blick('halb', -a * 0.5, 0); const f = an('finger', J.armR, () => { const c = hex(HAUT(A.look)); return ding('finger' + c, (b) => b.add(cap(0.034, 0.13, 10), c, [0, -0.46, 0.03], [0, 0, 0], 1, 'skin')); }); f.visible = k > 0.3; },
  // Immer dieselbe abgehackte Bewegung
  npc(t) { still(); const q = floor(t * 3.2) % 8, p = S(0, 0.16, (t * 3.2) % 1), K = [[0, 0, 0, 0], [0.7, 0, 0, 0], [0.7, -1.5, 0, 0], [0, -1.5, 0.12, 0], [-0.7, 0, 0.12, 0], [-0.7, 0, 0, -1.5], [0, 0, 0, -1.5], [0, 0, 0, 0]], a = K[(q + 7) % 8], b = K[q], v = (i) => a[i] + (b[i] - a[i]) * p; aL(v(1), 0.18); aR(v(3), 0.18); kopf(v(2), v(0), 0); R.rotation.y = v(0) * 0.25 * k; bL(q % 2 ? 0.14 * p : 0); blick('leer', 0, 0); },
  palm(t) { const a = 0.6 + 0.4 * S(0, 0.25, t % 6), n = sin(t * 3.1) * 0.2 * S(0.4, 0.9, t % 6); aR(-2.12 * a, -0.5, 0, 1.42); aL(0.1, 0.12); kopf(0.24, n, n * 0.25); dreh(0, 0.12); rueck(0, 0, -0.03); },
  // Von der Seite, und die Augen wandern
  sus(t) { const s = floor(t / 3.4) % 2 ? 1 : -1, a = S(0, 0.5, t % 3.4) * 2 - 1, z = s * a, v = W(t, 3.4, 1.2, 1.7, 2.3, 2.9); dreh(-z * 0.75, v * 0.1); kopf(0.1 + v * 0.06, z * 0.5, z * 0.08); schieb(0, v * 0.08); aL(-0.75, -0.4); aR(-0.75, -0.4); blick('schmal', z * 0.85, -0.05); },
  // Zwei völlig übertriebene Haltungen, dazwischen ein harter Wechsel
  jojo(t) { const q = t % 7, a = S(3.4, 3.56, q) * (1 - S(6.84, 7, q)), b = 1 - a, w = sin(t * 1.6) * 0.03; aL(-0.35 * b - 1.95 * a, 2.75 * b - 0.55 * a, 0, 1.6); aR(-1.9 * b + 0.2 * a, -0.5 * b + 1.95 * a, 0, 1.5); kopf(-0.12 * b + 0.2 * a, -0.75 * b + 0.8 * a, 0.42 * b - 0.35 * a); dreh(0.75 * b - 0.85 * a, -0.2 + w, -0.2 * b + 0.24 * a); rueck(0, 0.1 * b - 0.12 * a); bL(-0.15 * b - 0.75 * a, 0.5 * b + 0.05 * a); bR(-0.7 * b + 0.1 * a, 0.02 * b + 0.5 * a); rumpf(1 - 0.04 + w, 1.06); blick('schmal', 0.55 * b - 0.6 * a, 0); },
  tpose() { still(); beide(0, PI / 2, 0, 1.25); kopf(0); J.legL.rotation.set(0, 0, 0); J.legR.rotation.set(0, 0, 0); blick('leer', 0, 0); },
  // Verschränkte Arme, Wind, keine Eile
  aura(t) { aL(-1.66, -0.86, 0, 1.55); aR(-1.42, -0.86, 0, 1.55); kopf(-0.1 + sin(t * 0.7) * 0.03, 0.32, 0.05); dreh(-0.3, -0.07, sin(t * 0.9) * 0.02); breit(0.12); blick('halb', 0.3, 0.05); const g = an('wind', R, () => { const o = new THREE.Group(); o.add(ding('strich', strich, wind()), ding('strich', strich, wind()), ding('blatt', blatt)); return o; }); g.scale.setScalar(max(0.001, k)); g.rotation.y = -R.rotation.y; [0, 1].forEach((i) => { const u = (t * 0.55 + i * 0.5) % 1, m = g.children[i]; m.position.x = (u - 0.5) * 3.4; m.scale.set(sin(u * PI) + 0.001, 1, 1); m.rotation.y = i * 0.5; }); const b = g.children[2], u = (t * 0.3) % 1; b.position.x = (u - 0.5) * 3; b.rotation.set(t * 0.4, t * 1.5, 0); b.scale.setScalar(min(1, sin(u * PI) * 3) + 0.001); },
  // Hände zum Dreieck über dem Kopf
  peak(t) { const w = sin(t * 1.5) * 0.03; beide(-0.28, 3.5 + w, 0, 2.75); schieb(-0.06); schaedel(0.93); kopf(-0.1, sin(t * 0.8) * 0.12, 0); rueck(abs(sin(t * 1.5)) * 0.03); breit(0.12); blick('weit', 0, 0.35); },
  // Zucken und Augenrollen
  brainrot(t) { const h = (i) => hash(floor(t * 9) * 7 + i) - 0.5, p = S(0, 0.5, (t * 9) % 1), g = (i) => { const a = hash(floor(t * 9 - 1) * 7 + i) - 0.5; return a + (h(i) - a) * p; }; aL(-1.2 + g(1) * 3, 1 + g(2) * 2.4); aR(-1.2 + g(3) * 3, 1 + g(4) * 2.4); kopf(g(5) * 0.6, sin(t * 5) * 0.4, sin(t * 7) * 0.4); dreh(g(6) * 0.4, g(7) * 0.15, g(8) * 0.25); rueck(abs(sin(t * 13)) * 0.08); bL(g(9) * 0.8); bR(g(10) * 0.8); blick('irr', cos(t * 8), sin(t * 8), cos(-t * 11 + 2), sin(-t * 11 + 2)); },
};
// ---- Spezialposen, eine pro Figur ----
const E = {
  schwein(t) { const a = abs(sin(t * 2.2)); aR(-2.75, 0.32); aL(-1.0, -0.42 - a * 0.12); dreh(0.22, -0.1); rumpf(1.04 + a * 0.03, 1); kopf(-0.05, -0.2, 0.08); },
  hase(t) { const h = W(t, 2.4, 0, 0.12, 0.16, 0.34), z = sin(t * 15) * 0.05; beide(-1.35 + z, -0.12); rueck(h * 0.32); kopf(z, 0, sin(t * 1.4) * 0.18); breit(0.12); dreh(0, 0.06); },
  kaktus(t) { breit(0.4); rueck(-0.07); aL(0.1, 0.55 + sin(t * 17) * 0.05 * W(t, 4, 1, 1.2, 2.4, 2.6)); aR(0.1, 0.55 + sin(t * 19) * 0.07 * W(t, 4, 1, 1.2, 2.4, 2.6)); kopf(0.14, sin(t * 0.8) * 0.12, 0); },
  huhn(t) { const p = W(t, 1.1, 0, 0.16, 0.2, 0.42) + W(t + 0.75, 2.2, 0, 0.12, 0.16, 0.34) * 0.5; dreh(sin(t * 0.7) * 0.5, 0.25 + p * 0.75); beide(0.7, 0.5 + p * 0.3); rueck(0, 0, -0.05 - p * 0.12); },
  toast(t) { const p = W(t, 3, 0, 0.12, 0.18, 0.5); dreh(-0.25, 0, -0.17); rueck(p * 0.42, 0.05); aR(-0.2, 1.05); aL(0.3, 0.3); bR(-0.25, -0.35); kopf(-0.08, 0.3, 0.12); },
  oma(t) { dreh(0.25, 0.42); aL(0.85, 0.25); aR(-1.35 + sin(t * 9) * 0.13 * W(t, 3.4, 0.4, 0.7, 2, 2.3), 0.05); kopf(-0.35, sin(t * 1.1) * 0.25, 0); rueck(-0.03, 0, -0.08); },
  ente(t) { const a = sin(t * 9) * W(t, 2.6, 0.1, 0.3, 1.5, 1.8); dreh(PI * 0.78, 0.3, a * 0.16); beide(0.2, 1.05 + a * 0.12); kopf(-0.25, -0.95, 0); },
  schnee(t) { const a = 0.5 - cos(t * 0.8) * 0.5; R.scale.y *= 1 - 0.24 * a * k; R.scale.x *= 1 + 0.12 * a * k; R.scale.z *= 1 + 0.12 * a * k; beide(0, 0.95 - a * 0.7); kopf(0.1 + a * 0.18, 0, a * 0.22); },
  wurst(t) { const a = sin(t * 1.7); dreh(a * 0.12, -0.24, a * 0.1); rumpf(1.06 + a * 0.03, 0.98 - a * 0.02); beide(0.5, 0.55); kopf(0.1, 0, -a * 0.12); },
  klo(t) { bL(-1.42, 0.06); bR(-1.42, 0.06); rueck(-0.3); dreh(0.3, 0.2); aR(-2.0, -0.42, 0, 1.1); aL(-0.75, -0.15); kopf(0.28 + sin(t * 0.9) * 0.05, 0, 0.1); },
  auge(t) { const a = 0.5 - cos(t * 0.75) * 0.5; dreh(0, 0.12 + a * 0.22); rueck(0, 0, a * 0.12); beide(0.3, 0.3); schaedel(1 + a * 0.13); kopf(-0.1 - a * 0.12, 0, 0); },
  zwerg(t) { still(); const a = W(t, 6, 4, 4.08, 4.7, 4.78) - W(t, 6, 5, 5.08, 5.6, 5.68); aR(-2.0, -0.3); aL(-0.2, 0.75); kopf(0, a * 0.95, 0); dreh(0.12); },
  bagger(t) { aR(-0.95, 0.85); aL(0.75, 0.05 + abs(sin(t * 8)) * 0.14 * W(t, 4, 0.5, 0.8, 2.4, 2.8)); dreh(-0.35, 0, -0.16); bL(-0.4, -0.22); kopf(-0.05, 0.35, 0.16); },
  mikro(t) { aR(-1.62, 0.08, 0, 1.25); aL(-2.35, 0.25); dreh(0.28, 0.1); kopf(0.08 + sin(t * 6) * 0.07 * W(t, 3, 0.4, 0.6, 1.8, 2.1), -0.3, 0.12); },
  krake(t) { aR(-2.45, -0.18, 0, 1.12); aL(-1.15 + max(0, sin(t * 9)) * 0.2, 0.05); kopf(0.12, 0.2, -0.24); bL(-max(0, sin(t * 7)) * 0.34); dreh(-0.15, 0, 0.05); },
  wecker(t) { const q = t % 2, a = S(0, 0.2, q) - S(1, 1.2, q), z = a * 2 - 1; dreh(0, 0, z * 0.17); aL(0, floor(t) % 12 * PI / 6 + S(0, 0.15, t % 1) * PI / 6, 0, 1.3); aR(0, 2.6); kopf(0, 0, -z * 0.12); },
  wuerfel(t) { const a = sin(t * 2.3) * 0.06 + sin(t * 5.1) * 0.03; dreh(0.2, 0, 0.42 + a); rueck(0.1, 0.12); aL(0, 1.75 + a * 5); aR(0, 1.35 - a * 5); bR(0, 0.5); kopf(0, 0, -0.3); },
  grabstein(t) { const a = 0.5 - cos(t * 0.6) * 0.5; aL(-1.02, -1.0, 0, 1.1); aR(-0.86, -1.0, 0, 1.1); dreh(0, -0.07, 0.13); rueck(-0.05 - a * 0.14); kopf(0.2, 0, 0.08); },
  fondue(t) { const a = t * 2.2; aR(-1.7 + sin(a) * 0.28, 0.02 + cos(a) * 0.32, 0, 1.15); aL(0.3, 0.6); kopf(0.22, cos(a) * 0.15, 0.08); dreh(0, 0, cos(a) * 0.05); },
  taube(t) { const q = (t * 1.7) % 1, a = S(0, 0.12, q) * (1 - S(0.25, 1, q)); schieb(0, a * 0.17); kopf(0.05 - a * 0.1, sin(t * 0.8) * 0.55, 0); beide(0.55, 0.25); dreh(0, 0.1); bL(floor(t * 1.7) % 2 ? -a * 0.5 : 0); },
  avocado(t) { const a = sin(t * 1.3) * 0.045; beide(-0.25, 3.45, 0, 2.5); bR(-0.35, 0.95); dreh(0, 0, a); kopf(-0.04, 0, -a); rueck(0.02); },
  mumie(t) { beide(-1.55 + sin(t * 1.1) * 0.08, 0.02, 0, 1.15); kopf(0.36, 0, sin(t * 0.9) * 0.3); dreh(sin(t * 0.55) * 0.3, 0.06, sin(t * 1.1) * 0.09); bL(sin(t * 1.1) * 0.12); bR(-sin(t * 1.1) * 0.12); },
  schnecke(t) { const a = W(t, 3, 1.6, 1.8, 2.3, 2.5); dreh(0.35, 0.5 + a * 0.1); rueck(-0.05, 0, -0.1 - a * 0.1); beide(0.9, 0.35); bL(-0.55); bR(0.55); kopf(-0.45, 0, 0); R.position.x += sin(t * 60) * 0.012 * a * k; },
  hirn(t) { const a = sin(t * 4) * 0.02; aR(-2.35, -0.1, 0, 1.15); aL(-0.95, -0.5); dreh(-0.2 + sin(t * 0.7) * 0.2, 0.08); kopf(0.18, 0.2, 0.16); schaedel(1.05 + a); },
  zahn(t) { const a = W(t, 3.2, 0.6, 0.8, 1.9, 2.2); aL(0.15, 0.7, 0.6); aR(-0.9, 1.35 + a * 0.2); dreh(-0.35, -0.05, 0.08); kopf(-0.1 - a * 0.14, 0.42, -0.14); bR(-0.2, 0.18); },
  ratte(t) { const a = sin(t * 7); aL(-1.35 + a * 0.13, -0.5, 0, 1.1); aR(-1.35 - a * 0.13, -0.5, 0, 1.1); dreh(sin(t * 0.8) * 0.4, 0.3); kopf(-0.12, sin(t * 0.8 + 1) * 0.35, 0.1); rueck(-0.02, 0, -0.06); },
  disko(t) { const a = abs(sin(t * 3.6)); aR(-0.15, 2.45, 0, 1.45); aL(0.2, 0.6); dreh(0.25, 0, -0.14 - a * 0.06); rueck(0, 0.08 + a * 0.04); bL(0, 0.32); kopf(-0.12, -0.5, 0.18); },
  kuh(t) { const a = t * 4.2; kopf(0.05 + sin(a) * 0.05, 0.1, cos(a) * 0.13); schieb(abs(sin(a)) * 0.015); beide(0.05, 0.3); dreh(0.3, 0, 0.09); bR(-0.3, -0.3); },
  teufel(t) { const a = sin(t * 1.6) * 0.14; aL(-1.25 + a, 0.75, 0, 1.15); aR(-1.25 - a, 0.75, 0, 1.15); kopf(0.32, sin(t * 0.8) * 0.18, 0); dreh(0, -0.12); breit(0.22); rueck(abs(sin(t * 3.2)) * 0.02); },
  engel(t) { rueck(0.42 + sin(t * 1.5) * 0.09); beide(-1.75, -0.5, 0, 1.12); kopf(-0.28, 0, 0.14); bL(0.35); bR(0.85); dreh(sin(t * 0.6) * 0.2, 0.05); },
  doener(t) { R.rotation.y += t * 1.5 * k; beide(0, 0.16); kopf(0, 0, sin(t * 1.5) * 0.06); },
  banane(t) { const a = sin(t * 1.1) * 0.03; dreh(-0.3, 0, -0.32 + a); rueck(0.03, 0.12); aL(-0.3, 2.75, 0, 1.35); aR(0.25, 0.7); bL(-0.35, 0.22); kopf(-0.1, 0.35, 0.3); },
  pizza(t) { const a = W(t, 4, 2, 2.3, 3.2, 3.6); aR(-1.0, 1.55, 0, 1.2); aL(-0.4 - a * 1.35, 0.1 - a * 0.4); kopf(a * 0.4, a * 0.3, -0.08); dreh(0.12, -0.04); bL(-max(0, sin(t * 6)) * 0.2 * (1 - a)); },
  haufen(t) { const a = sin(t * 2); rumpf(1.06 + a * 0.06, 0.94 - a * 0.07); schaedel(1 - a * 0.03); schieb(-0.03 - a * 0.05); beide(0.4, 0.75); kopf(0, sin(t * 0.6) * 0.3, 0); },
  handy(t) { const q = floor(t / 1.4) % 4, Z = [[0.3, -0.18, 0.2], [-0.35, 0.2, -0.22], [0.1, -0.25, 0.32], [-0.15, 0.15, -0.1]][q]; aR(-2.2, 0.35, 0, 1.25); aL(q % 2 ? 0.2 : -0.6, q % 2 ? 0.75 : 1.9); kopf(-0.18, Z[0], Z[2]); dreh(Z[1], -0.06, Z[2] * 0.3); bR(q % 2 ? -0.45 : 0); },
  leber(t) { const a = t * 1.35; dreh(sin(t * 0.5) * 0.2, cos(a) * 0.13, sin(a) * 0.2); rueck(0, sin(a) * 0.09, cos(a) * 0.05); aR(-0.9, 0.35); aL(-0.1, 0.45 + sin(a) * 0.3); kopf(0.22, 0, -sin(a + 0.6) * 0.32); bL(max(0, sin(a)) * -0.3); },
  kugelfisch(t) { const q = t % 5, a = S(0, 2.8, q) * (1 - S(3.4, 3.7, q)); rumpf(1 + a * 0.28); schaedel(1 + a * 0.2); schieb(a * 0.14); beide(-0.1, 0.5 + a * 1.0); if (a > 0.95) dreh(0, 0, sin(t * 50) * 0.02); kopf(q > 3.4 && q < 4.4 ? 0.2 : -0.06, 0, 0); },
  socke(t) { const h = abs(sin(t * 3.1)); bR(-1.0); rueck(h * 0.16); dreh(sin(t * 0.8) * 0.4, 0, sin(t * 3.1) * 0.08); beide(0, 1.15 + sin(t * 6.2) * 0.25); kopf(0, 0, -sin(t * 3.1) * 0.12); },
  gummi(t) { const a = sin(t * 1.2); rueck(0.38 + a * 0.12); rumpf(1.16, 1.06); schaedel(1.05); schieb(0.05); beide(0, 0.95 + a * 0.12); bL(0.25 + a * 0.15, 0.1); bR(0.25 - a * 0.15, 0.1); dreh(sin(t * 0.7) * 0.35, 0, sin(t * 0.9) * 0.14); },
  sack(t) { const z = W(t, 4, 2.6, 2.65, 2.75, 2.95); rumpf(1.16, 0.82 + z * 0.1); schieb(-0.15 + z * 0.08); beide(-0.1, 0.12); kopf(0.42 - z * 0.3, sin(t * 0.6) * 0.1, 0.26 + sin(t * 0.9) * 0.06); dreh(0, 0.12, 0.05 + sin(t * 0.9) * 0.03); rueck(-0.02); },
  sarg(t) { aL(-1.05, -1.0, 0, 1.12); aR(-0.88, -1.0, 0, 1.12); dreh(0, -0.3 + sin(t * 0.7) * 0.03, sin(t * 0.45) * 0.03); rueck(0.03, 0, 0.12); kopf(-0.12, 0, W(t, 6, 4, 4.1, 4.4, 4.6) * 0.3); },
  hai(t) { beide(-0.35, 3.42, 0, 2.35); const a = t * 1.1; rueck(0, sin(a) * 0.14, cos(a) * 0.1); dreh(cos(a) * 0.6, 0.12, -sin(a) * 0.08); kopf(0.05, 0, 0); },
  ei(t) { const a = sin(t * 2.6) * 0.27; dreh(sin(t * 0.9) * 0.2, 0, a); rueck(abs(a) * 0.1, -a * 0.35); aL(0, 1.2 + a * 2); aR(0, 1.2 - a * 2); kopf(0, 0, a * 0.3); },
  nase(t) { const q = t % 4.6, a = S(0.4, 3.2, q) * (1 - S(3.5, 3.9, q)); kopf(-0.5 * a + 0.05, 0, 0); schieb(a * 0.04); aR(-2.05 * a, -0.42 * a + 0.2 * (1 - a), 0, 1.05); aL(0, 0.3 + a * 0.5); dreh(0, -0.16 * a); rueck(sin(t * 42) * 0.008 * a); },
  bombe(t) { const a = S(0, 3.4, t % 4.2) * (1 - S(3.7, 4.1, t % 4.2)); beide(-2.35, 0.28, 0, 1.2); R.position.x += sin(t * 57) * 0.02 * a * k; dreh(0, 0.08, sin(t * 49) * 0.03 * a); schaedel(1 + a * 0.07); kopf(0.12, 0, sin(t * 31) * 0.04 * a); breit(0.14); },
  voodoo(t) { const a = W(t, 3.6, 0, 0.3, 1.3, 1.6), b = W(t, 3.6, 1.8, 2.1, 3.1, 3.4); aL(-0.4, 0.15 + a * 2.1, 0, 1.15); aR(-0.4, 0.15 + b * 2.1, 0, 1.15); bL(-a * 0.7); bR(-b * 0.7); kopf(0.3, 0, (a - b) * 0.42); rueck(0.05 + (a + b) * 0.06); dreh(0, 0, (b - a) * 0.09); },
  fliege(t) { const a = sin(t * 24) * W(t, 2, 0, 0.1, 1.4, 1.5); aL(-1.5 + a * 0.16, -0.48, 0, 1.12); aR(-1.5 - a * 0.16, -0.48, 0, 1.12); const z = floor(t / 2) % 2; kopf(0.05, z ? 0.45 : -0.45, z ? 0.12 : -0.12); dreh(0, 0.22); },
  pumpe(t) { const q = (t * 1.15) % 1, a = S(0, 0.07, q) * (1 - S(0.08, 0.2, q)) + S(0.24, 0.31, q) * (1 - S(0.32, 0.5, q)) * 0.7; rumpf(1 + a * 0.13, 1 + a * 0.06); aR(-1.1, -0.72, 0, 1.1); aL(0, 0.35 + a * 0.2); kopf(-0.05, 0.12, 0.1); schaedel(1 + a * 0.03); },
  lama(t) { const a = t * 4.6; kopf(-0.36, 0.62 + sin(t * 0.5) * 0.1, cos(a) * 0.05); schieb(0.03 + sin(a) * 0.01); aL(0.2, 0.72); aR(0.45, 0.2); dreh(-0.35, -0.05, 0.05); bR(-0.2, 0.2); },
  mixer(t) { beide(-2.7, 0.18, 0, 1.45); R.rotation.y += sin(t * 46) * 0.05 * k; R.position.x += sin(t * 61) * 0.01 * k; rueck(abs(sin(t * 40)) * 0.012); kopf(0, sin(t * 53) * 0.04, 0); breit(0.18); },
  sackgesicht(t) { const a = W(t, 3.6, 0.8, 1.1, 2, 2.3); breit(0.36); rueck(-0.05); aL(0.25, 0.72); aR(-0.95 * a + 0.25 * (1 - a), -0.62 * a + 0.72 * (1 - a) + sin(t * 14) * 0.04 * a); kopf(-0.16, 0.2 - a * 0.2, sin(t * 0.9) * 0.08); dreh(0.1, -0.1); },
  gurke(t) { const s = floor(t / 2) % 2 ? 1 : -1, a = s * (S(0, 0.14, t % 2) * 2 - 1); aL(-0.98, -0.78, 0, 1.05); aR(-1.05, -0.78, 0, 1.05); kopf(0.2, a * 0.85, 0); dreh(-a * 0.15, 0.14); schieb(-0.05); schaedel(0.98); },
  pfirsich(t) { dreh(PI * 0.8, 0.06, 0.05 + sin(t * 1.4) * 0.04); kopf(-0.05, -1.15, 0.1); aL(0.1, 0.72); aR(-0.2, 0.5); bL(0, 0.14); bR(0.35, 0.02); },
  unterhose(t) { beide(0.12, 0.78, 0.7); breit(0.26); kopf(-0.24, 0.35 + sin(t * 0.5) * 0.1, 0); dreh(-0.2, -0.12); rumpf(1.07 + sin(t * 1.4) * 0.015, 1.03); },
  nacktmull(t) { const a = t * 9; aL(-1.35 + sin(a) * 0.55, -0.05); aR(-1.35 - sin(a) * 0.55, -0.05); dreh(0, 0.48); rueck(-0.03, 0, -0.12); kopf(-0.28 + sin(a) * 0.04, 0, sin(t * 1.3) * 0.12); },
  nuss(t) { const z = W(t, 3.4, 2.2, 2.3, 2.6, 2.9); beide(-0.42 - z * 0.12, -0.5, 0, 1.22); bL(0, -0.05 - z * 0.15); bR(0, -0.05 - z * 0.15); dreh(0, 0.1 + z * 0.22); rueck(-z * 0.05); kopf(-0.05 + z * 0.15, sin(t * 1.2) * 0.3 * (1 - z), 0); },
  kwame(t) { aR(-2.35, 0.12, 0.2, 1.3); aL(0, 0.1); kopf(-0.08, 0, 0); rueck(0.13 + sin(t * 1.2) * 0.07); dreh(0.12, -0.04, sin(t * 0.8) * 0.05); },
  noa(t) { const a = sin(t * 3.4), s = abs(a); aR(-0.7, 1.95 + s * 0.12, 0, 1.2); aL(-0.7, 0.9 + s * 0.35, 0, 1.1); dreh(a * 0.22, 0, a * 0.07); rueck(s * 0.05, a * 0.05); bL(max(0, a) * -0.3); bR(max(0, -a) * -0.3); kopf(-0.06, 0, -a * 0.16); },
  zecke(t) { const a = 0.5 - cos(t * 1.2) * 0.5; dreh(0, 0.36); beide(-1.35, -0.22, 0, 1.15); rumpf(1 + a * 0.16, 1 + a * 0.05); kopf(0.16 + sin(t * 9) * 0.03, 0, 0); rueck(0, 0, -0.05); bL(-0.2, 0.15); bR(-0.2, 0.15); },
  einhorn(t) { const a = sin(t * 7); dreh(0.3, -0.42); rueck(0.06, 0, 0.12); aL(-1.5 + a * 0.45, 0.05, 0, 1.1); aR(-1.5 - a * 0.45, 0.05, 0, 1.1); bL(0.25, 0.1); bR(0.1, 0.1); kopf(-0.05, 0, a * 0.05); },
  faultier(t) { const a = sin(t * 0.42) * 0.12; beide(-0.15, 2.85, 0, 1.9); dreh(sin(t * 0.3) * 0.15, 0, a); rueck(0.12 + sin(t * 0.36) * 0.05); bL(0.2, 0.08); bR(-0.1, 0.08); kopf(0.12, 0.2, 0.2 - a); },
  mops(t) { const s = floor(t / 2.1) % 2 ? 1 : -1, a = s * (S(0, 0.25, t % 2.1) * 2 - 1); bL(-1.35, 0.22); bR(-1.35, 0.22); rueck(-0.28); beide(-1.5 + sin(t * 5) * 0.08, 0.02); kopf(-0.08, 0, a * 0.42); rumpf(1 + sin(t * 13) * 0.012, 1); },
  grill(t) { const a = max(0, sin(t * 12)) * W(t, 2.6, 0, 0.05, 0.95, 1.05); aR(-1.5 - a * 0.14, 0.3 - a * 0.12, 0, 1.12); aL(-0.95, -0.42); dreh(0.2, -0.13); kopf(0.05, -0.2, 0.08); breit(0.14); },
  automat(t) { const z = hash(floor(t * 11)) > 0.86 ? 1 : 0; dreh(0, 0, -0.16); rueck(0.03, 0.05); beide(0.05, 0.12); kopf(0.2, z * 0.3, 0.12 - z * 0.3); R.position.x += z * 0.03 * k; },
  motorsaege(t) { const b = 1 + (hash(floor(t * 2.2)) > 0.6 ? 0.9 : 0); rueck(abs(sin(t * 33)) * 0.018 * b); R.rotation.z += sin(t * 47) * 0.014 * b * k; beide(-1.15, 0.12, 0, 1.08); dreh(0.2, 0.05); kopf(0.05, 0, sin(t * 39) * 0.03 * b); breit(0.18); },
  waschi(t) { const a = sin(t * 0.95), s = Math.sign(a) * min(1, abs(a) * 1.7); dreh(s * 0.42, 0, s * 0.05); aL(-0.15, 0.4 + s * 0.35); aR(-0.15, 0.4 - s * 0.35); kopf(0, -s * 0.3, s * 0.1); rumpf(1 + abs(cos(t * 1.9)) * 0.03, 1); },
  pflanze(t) { const a = sin(t * 1.1), z = W(t, 5, 3.4, 3.5, 3.6, 4.1); schieb(sin(t * 1.7) * 0.05, a * 0.08 + z * 0.3, sin(t * 0.8) * 0.12); kopf(0.1 - z * 0.2, sin(t * 0.8) * 0.4 * (1 - z), a * 0.16); beide(-0.35, 1.0 + a * 0.15); dreh(0, 0.05 + z * 0.15); },
  kartoffel(t) { R.rotation.z += -1.3 * k; rueck(0.44, -0.62); aR(-0.25, 2.3, 0, 1.25); aL(-0.2, 0.05); kopf(0, 0.1, 0.62); bL(-0.25 + sin(t * 1.6) * 0.18, 0.4 + sin(t * 1.6) * 0.1); rumpf(1 + sin(t * 1.8) * 0.02, 1); },
  zunge(t) { const a = sin(t * 13); dreh(sin(t * 0.7) * 0.2, 0.34); beide(-0.5, 0.05); kopf(-0.36 + a * 0.05, 0, sin(t * 1.3) * 0.16); rumpf(1 + a * 0.025, 1 - a * 0.015); rueck(0, 0, -0.07); },
  krug(t) { const a = sin(t * 1.9); aR(-2.35 + a * 0.08, 0.5, 0, 1.3); aL(0.15, 0.7, 0.5); dreh(-0.1, -0.08, a * 0.09); kopf(-0.14, 0.12, -a * 0.12); bL(0, 0.12); },
  urne(t) { const a = sin(t * 0.9); beide(-0.1, 2.95, 0, 2.1); kopf(0.05, a * 0.5, 0); dreh(a * 0.18, 0.05); schieb(W(t, 4.2, 2.8, 2.9, 3.0, 3.2) * 0.12); breit(0.08); },
  kasten(t) { const q = t % 4, a = S(0, 2.9, q) * (1 - S(3.2, 3.32, q)); schieb(-0.34 + a * 0.4); kopf(0, a * sin(t * 2.2) * 0.35, 0); beide(-0.35, 0.55 + a * 0.25); rueck(a > 0.9 ? abs(sin(t * 24)) * 0.02 : 0); },
  sensi(t) { aR(-0.7, 0.95, 0, 1.1); aL(0.5, 0.25); dreh(-0.28, 0, -0.2); rueck(0, 0.06); bL(-0.25 - max(0, sin(t * 6)) * 0.16, -0.32); kopf(0.05, 0.3, 0.2); },
  pokal(t) { const a = abs(sin(t * 1.6)); beide(-0.1, 2.4 + a * 0.1, 0, 1.35); R.rotation.y += sin(t * 0.8) * 0.5 * k; dreh(0, -0.1); kopf(-0.18, 0, 0); breit(0.22); rueck(a * 0.03); },
  jackpot(t) { const a = W(t, 3.4, 0.4, 0.62, 0.75, 1.3), z = W(t, 3.4, 0.7, 0.75, 1.9, 2); aR(-0.15 - a * 1.5, 1.4 - a * 0.9, 0, 1.2); aL(0.2, 0.6); dreh(0, a * 0.1, -a * 0.08); R.position.x += sin(t * 63) * 0.01 * z * k; kopf(0, 0, sin(t * 41) * 0.03 * z); },
  kakerlake(t) { const a = t * 11, z = 0.4 + 0.6 * W(t, 3.6, 0, 0.2, 2.2, 2.6); R.rotation.x += -1.52 * k; rueck(0.4, 0, 0.75); aL(-1.45 + sin(a) * 0.5 * z, 0.4); aR(-1.45 - sin(a) * 0.5 * z, 0.4); bL(-1.2 + sin(a + 1) * 0.5 * z, 0.15); bR(-1.2 - sin(a + 1) * 0.5 * z, 0.15); kopf(0.3, 0, sin(t * 2) * 0.2); R.rotation.z += sin(t * 2.4) * 0.14 * k; },
  popel(t) { const a = sin(t * 1.4); aR(-1.35 + a * 0.05, 0.3, 0, 1.25); aL(0.2, 0.72); kopf(-0.3, 0.4, 0.06); dreh(-0.25, -0.1); breit(0.1); rumpf(1.03, 1 + a * 0.01); },
};
/** Diese Posen liegen am Boden. Im Minispiel wären sie hinter Pulten nicht zu sehen */
const LIEGT = new Set(['kartoffel', 'kakerlake']);
export const EIGENE = E, ALLGEMEIN = P;
const raeum = (a) => { a.J.armL.scale.y = a.J.armR.scale.y = 1; if (a.pa) { a.pa.g.removeFromParent(); a.pa = null; } if (a.pq) { for (const q of Object.values(a.pq)) q.removeFromParent(); a.pq = null; } };
/** Wird in Actor.anim aufgerufen, nach der Grundhaltung und vor einem Emote. Beim Laufen, Hüpfen und Sterben blendet die Pose aus */
export function haltung(a, dt) {
  const id = a.stand, will = id && id !== 'normal' && !(a.knapp && id === 'eigen' && LIEGT.has(a.cid)), steht = will && a.mode === 'idle' && a.sp < 0.4 && !a.emo && a.actT <= 0 && a.hitT <= 0;
  if (steht && a.pn !== id) { if (a.pk > 0.02) a.pk = max(0, a.pk - dt * 9); else { raeum(a); a.pn = id; a.pt = 0; a.pk = 0.001; } } else a.pk = steht ? min(1, (a.pk || 0) + dt * 6) : max(0, (a.pk || 0) - dt * 9);
  if (!(a.pk > 0)) { if (a.pn) { raeum(a); a.pn = null; if (!a.emo) { a.J.head.scale.copy(a.hs); a.J.head.position.copy(a.hp); } } return; }
  const f = a.pn === 'eigen' ? E[a.cid] : P[a.pn]; if (!f) return; a.pt += dt; J = a.J; R = a.rig; A = a; k = a.pk * a.pk * (3 - 2 * a.pk); J.head.scale.copy(a.hs); J.head.position.copy(a.hp); if (!a.emo) R.position.x = R.position.z = 0; f(a.pt);
}
/** Für Vorschaubilder: die Pose in einem guten Moment */
const GUT = { mewing: 3, jojo: 1.5, npc: 0.75, cinema: 2, brainrot: 1.23, aura: 1.1, p67: 0.24, huhn: 0.2, toast: 0.16, hase: 0.15, kugelfisch: 3, nase: 3.2, schnee: 3.9, zahn: 1.4, wecker: 2.6, voodoo: 0.8, ei: 0.6, socke: 0.5, leber: 1.1, kasten: 2.9, pizza: 1, sackgesicht: 1.5, nuss: 1, pumpe: 0.07, taube: 0.07, sack: 1, bombe: 1 };
export function posieren(a, id, t) { a.stand = id; a.pn = id; a.pk = 1; a.pt = t ?? GUT[id === 'eigen' ? a.cid : id] ?? 0.9; a.mode = 'idle'; a.sp = 0; a.phase = 0; a.anim(0.0001); }
