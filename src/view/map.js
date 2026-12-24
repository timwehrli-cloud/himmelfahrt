// Karte: das Spielfeld frei anschauen, Reichweite sehen und eine Route planen
import * as THREE from 'three';
import { canvasTex, Build, sph } from './build.js';
import { FONT } from './props.js'; import { ringMesh } from './boardview.js';
import { NODES, ISLES, LEVELS, dist, path, reach, isleOf } from '../board.js'; import { SPACES, ITEMS } from '../data.js';
import { el, esc } from '../ui.js'; import { snd } from '../audio.js';
const tex = {}; const label = (t, hot) => (tex[t + hot] ||= canvasTex(160, 96, (g) => { g.font = `900 58px ${FONT}`; const w = Math.min(150, Math.max(70, g.measureText(t).width + 34)); g.fillStyle = hot ? '#e2330f' : '#fff6dc'; g.strokeStyle = hot ? '#ffd87a' : '#9c6a17'; g.lineWidth = 6; g.beginPath(); g.roundRect(80 - w / 2, 12, w, 72, 34); g.fill(); g.stroke(); g.fillStyle = hot ? '#fff' : '#3a2208'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 80, 52, 136); }));
const VIEW = { 1: [0, -78, 62], 0: [0, 2, 78], '-1': [0, 77, 62] };
export class MapView {
  constructor(board, ui, eng) {
    this.b = board; this.ui = ui; this.eng = eng; this.on = false; this.plan = null; this.sel = null; this.g = new THREE.Group(); this.g.visible = false; board.scene.add(this.g); this.marks = []; this.v = new THREE.Vector3();
    const d = new Build(); d.add(sph(0.13, 10, 8), '#ffffff', [0, 0, 0], [0, 0, 0], 1, 'glow', 1.4); this.dots = new THREE.InstancedMesh(d.geo(), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.35), toneMapped: false }), 420); this.dots.count = 0; this.dots.frustumCulled = false; board.scene.add(this.dots); this.pin = ringMesh('#ffd24a', 1.15); this.pin.visible = false; board.scene.add(this.pin); this.t = 0; this.pts = [];
  }
  me() { return this.ui.mine(); }
  toggle(on = !this.on) {
    if (on === this.on) return; if (on && (!this.b.S?.players?.length || !['game', 'ctl'].includes(this.ui.root.dataset.m))) return; this.on = on; snd('click'); this.ui.root.classList.toggle('mapon', on); this.g.visible = on;
    if (!on) { this.el.remove(); this.el = null; this.sel = null; this.route(); const c = this.b.S?.players.find((p) => p.id === this.b.S.turn); if (c) this.b.focus(NODES[c.pos], 1, 5); return; }
    this.ui.wheelClose(); this.ui.chat?.toggle(false); this.ui.bag?.toggle(false); const p = this.me(), n = NODES[p ? p.pos : this.b.S.star]; this.go(n.x, n.z, this.eng.portrait ? 46 : 32, true); this.build(); this.refresh();
  }
  go(x, z, d, snap) { this.tx = x; this.tz = z; this.td = d; if (snap) { this.x = x; this.z = z; this.d = d; } }
  build() {
    const lv = (k) => `<button type="button" data-lv="${k}">${LEVELS[k]}</button>`; this.el = el(`<div id="map"><header><div class="lv">${lv(1)}${lv(0)}${lv(-1)}</div><div class="jump">${this.me() ? '<button type="button" data-j="me">Meine Figur</button>' : ''}<button type="button" data-j="star">Stern</button></div><button type="button" class="btn red shut">Schliessen</button></header><button type="button" class="now" hidden>Du bist dran</button><section class="mi" aria-live="polite"></section></div>`); this.ui.root.append(this.el); this.info();
    const pt = new Map(); let moved = 0, pinch = 0; const P = () => [...pt.values()];
    this.el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; snd('click'); if (b.dataset.lv) { const [x, z, d] = VIEW[b.dataset.lv]; this.go(x, z, d * (this.eng.portrait ? 1.35 : 1)); } if (b.dataset.j) { const n = NODES[b.dataset.j === 'me' ? this.me().pos : this.b.S.star]; this.go(n.x, n.z, this.eng.portrait ? 38 : 26); } if (b.matches('.shut,.now')) this.toggle(false); if (b.matches('.pl')) { this.plan = this.plan === this.sel ? null : this.sel; this.info(); this.route(); } };
    this.el.onpointerdown = (e) => { if (e.target !== this.el) return; pt.set(e.pointerId, [e.clientX, e.clientY]); moved = pt.size > 1 ? 99 : 0; pinch = 0; this.el.setPointerCapture(e.pointerId); };
    this.el.onpointermove = (e) => { const o = pt.get(e.pointerId); if (!o) return; const k = this.d * 1.0 / innerHeight; if (pt.size === 1) { this.tx -= (e.clientX - o[0]) * k; this.tz -= (e.clientY - o[1]) * k * 1.35; this.x -= (e.clientX - o[0]) * k; this.z -= (e.clientY - o[1]) * k * 1.35; moved += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]); } pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, b] = P(), l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.td = this.d = Math.max(11, Math.min(150, this.d * pinch / l)); pinch = l; } this.clamp(); };
    this.el.onpointerup = this.el.onpointercancel = (e) => { if (!pt.delete(e.pointerId)) return; pinch = 0; if (moved < 9 && e.type === 'pointerup') this.tap(e.clientX, e.clientY); };
    this.el.onwheel = (e) => { e.preventDefault(); this.td = Math.max(11, Math.min(150, this.td * Math.exp(Math.sign(e.deltaY) * Math.min(0.25, Math.abs(e.deltaY) * 0.0016)))); };
  }
  clamp() { this.tx = Math.max(-42, Math.min(42, this.tx)); this.tz = Math.max(-104, Math.min(104, this.tz)); this.x = Math.max(-42, Math.min(42, this.x)); this.z = Math.max(-104, Math.min(104, this.z)); }
  key(k) { const s = this.td * 0.16, m = { ArrowLeft: [-s, 0], a: [-s, 0], ArrowRight: [s, 0], d: [s, 0], ArrowUp: [0, -s], w: [0, -s], ArrowDown: [0, s], s: [0, s] }[k]; if (m) { this.tx += m[0]; this.tz += m[1]; this.clamp(); } if (k === '+') this.td = Math.max(11, this.td * 0.8); if (k === '-') this.td = Math.min(150, this.td * 1.25); return !!m; }
  scr(n) { this.v.set(n.x, n.y + 0.3, n.z).project(this.eng.cam); return this.v.z > 1 ? [-999, -999] : [(this.v.x + 1) / 2 * innerWidth, (1 - this.v.y) / 2 * innerHeight]; }
  tap(x, y) { let b = null, d = 60; NODES.forEach((n) => { const [a, c] = this.scr(n), l = Math.hypot(a - x, c - y); if (l < d) { d = l; b = n.i; } }); this.sel = b; if (b !== null) snd('step'); this.info(); this.route(); }
  /** Karte zum angetippten Feld */
  info() {
    const E = this.el?.querySelector('.mi'); if (!E) return; const S = this.b.S, p = this.me(); if (this.sel === null) { E.innerHTML = `<p>${p ? 'Die Zahlen zeigen, mit welchem Wurf du ein Feld erreichst. ' : ''}Tippe auf ein Feld, um mehr zu erfahren.</p>`; return; }
    const n = NODES[this.sel], F = SPACES[n.type], d = p ? dist(p.pos, n.i) : 99, r = p ? reach(p.pos, 10).get(n.i) : null, dr = S.drops.find((x) => x.n === n.i), who = S.players.filter((q) => q.pos === n.i).map((q) => q.name), tr = S.traps.some((t) => t.n === n.i), w = p && n.i === p.pos ? 'Hier stehst du.' : r ? `Genau <b>${r.join(' oder ')}</b> würfeln.` : d < 99 ? `<b>${d}</b> Schritte entfernt.` : '';
    const ow = S.own?.[n.i], op = ow && S.players.find((q) => q.id === ow), bes = n.type === 'besitz' ? (op ? ` Gehört ${esc(op.name)}.` : ' Noch zu haben.') : ''; E.innerHTML = `<h3><i style="background:${F.col}"></i>${F.name}<small>${isleOf(n.i).name}, ${LEVELS[n.lv]}</small></h3><p>${n.i === S.star ? 'Hier steht der Stern. ' : ''}${F.txt}${bes}</p>${dr ? `<p class="dr">${this.ui.img(dr.it)}Hier liegt: ${ITEMS[dr.it].name}</p>` : ''}${tr ? '<p class="dr">Achtung, Bärenfalle!</p>' : ''}${who.length ? `<p>Hier: ${esc(who.join(', '))}</p>` : ''}<div class="go"><span>${w}</span>${p && n.i !== p.pos ? `<button type="button" class="btn gold pl">${this.plan === n.i ? 'Ziel löschen' : 'Als Ziel merken'}</button>` : ''}</div>`;
  }
  /** Zahlen auf den erreichbaren Feldern */
  refresh() { this.g.clear(); this.marks = []; const p = this.me(); if (this.on && p) for (const [i, s] of reach(p.pos, 10)) { const n = NODES[i], m = new THREE.Sprite(new THREE.SpriteMaterial({ map: label(s.slice(0, 3).join('·'), i === this.b.S.star), depthTest: false, transparent: true, toneMapped: false })); m.position.set(n.x, n.y + 1.9, n.z); m.renderOrder = 30; this.g.add(m); this.marks.push(m); } this.info(); this.route(); }
  route() {
    const p = this.me(), to = this.on && this.sel !== null ? this.sel : this.plan; if (p && this.plan === p.pos) this.plan = null; this.pin.visible = to !== null && !!p; this.pts = []; if (!p || to === null || to === p.pos) { this.dots.count = 0; this.pin.visible = to !== null && this.on; if (to !== null) this.pin.position.set(NODES[to].x, NODES[to].y + 0.27, NODES[to].z); return; }
    const L = path(p.pos, to), n = NODES[to]; this.pin.position.set(n.x, n.y + 0.27, n.z); for (let i = 0; i < L.length - 1; i++) { const a = NODES[L[i]], b = NODES[L[i + 1]], l = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), k = Math.ceil(l / 0.75); for (let j = 0; j < k; j++) this.pts.push([a.x + (b.x - a.x) * j / k, a.y + (b.y - a.y) * j / k + 0.42, a.z + (b.z - a.z) * j / k]); } this.dots.count = Math.min(420, this.pts.length);
  }
  /** Führt dieses Feld zum gemerkten Ziel? */
  leads(from, node) { return this.plan !== null && path(from, this.plan)[1] === node; }
  tick(dt) {
    this.t += dt; if (this.dots.count) { const O = (this.O ||= new THREE.Object3D()); for (let i = 0; i < this.dots.count; i++) { const q = this.pts[i]; O.position.set(...q); O.scale.setScalar(0.7 + Math.max(0, Math.sin(i * 0.5 - this.t * 6)) * 0.8); O.updateMatrix(); this.dots.setMatrixAt(i, O.matrix); } this.dots.instanceMatrix.needsUpdate = true; } if (this.pin.visible) this.pin.scale.setScalar(1 + Math.sin(this.t * 4) * 0.08);
    if (!this.on) return; const e = 1 - Math.exp(-7 * dt); this.x += (this.tx - this.x) * e; this.z += (this.tz - this.z) * e; this.d += (this.td - this.d) * e;
    let w = 0, y = 0; for (const I of ISLES) { const q = 1 / (1 + (Math.hypot(this.x - I.x, this.z - I.z) / 9) ** 4); w += q; y += I.y * q; } y /= w || 1; const z = this.d; this.eng.aim(this.x, y + z * 0.82, this.z + z * 0.62, this.x, y, this.z - z * 0.04, 30); this.marks.forEach((m) => m.scale.set(0.052 * z + 0.45, 0.031 * z + 0.27, 1)); this.g.visible = this.d < 90;
    const now = this.el.querySelector('.now'); if (now.hidden === !!this.ui.myAsk) now.hidden = !this.ui.myAsk;
  }
}
