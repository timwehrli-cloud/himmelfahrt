// Wettbüro für Verstorbene: Wer im Minispiel ausgeschieden ist, setzt Münzen auf die Verbliebenen
import { RULES as Q } from './data.js'; import { el, esc } from './ui.js'; import { snd } from './audio.js';
const $ = (s, r) => r.querySelector(s), munz = (n) => `${n} ${n === 1 ? 'Münze' : 'Münzen'}`, zieh = (a) => a[Math.floor(Math.random() * a.length)];
const KOPF = ['Tot, aber nicht pleite', 'Wettbüro Jenseits', 'Letzte Einsätze, bitte', 'Dein letztes Hemd hat Taschen'], LEER = ['Deine Taschen sind leer. Schau den anderen beim Sterben zu.', 'Ohne Münzen kein Wettschein. Das Jenseits gibt keinen Kredit.'];
export class Wettbuero {
  constructor(ui, ids, mm, spielt) { Object.assign(this, { ui, ids, mm, i: spielt ? ids.indexOf(ui.me) : -1, e: Q.einsatz[0], W: new Map(), k: '', zu: false, tot: false }); this.namen = (I) => I.map((id) => ui.H(id)?.name || '?'); }
  /** Bei jedem Schnappschuss: Bin ich raus, und wer lebt noch? */
  daten(d) {
    if (this.fertig || !d || d.t <= 0) return; const lebt = (i) => d.p[i] && d.p[i][4] & 1, M = new Map(); this.ids.forEach((id, i) => { if (lebt(i)) M.set(this.mm.tm[i], [...(M.get(this.mm.tm[i]) || []), id]); }); this.S = [...M];
    if (this.i < 0) return; if (!this.tot) { if (lebt(this.i)) { this.war = true; return; } if (!this.war) return; this.tot = true; this.ab = performance.now() + 900; } if (performance.now() < this.ab) return; const k = this.S.map(([t, I]) => t + ':' + I.length).join() + '|' + this.W.has(this.ui.me) + this.e + this.zu; if (k === this.k) return; this.k = k; this.male();
  }
  /** Name und Gesichter einer Seite */
  seite(tm, I) { const b = this.mm.mode === 'boss', n = b ? (this.ids[this.mm.boss] === I[0] && tm === this.mm.tm[this.mm.boss] ? `Boss ${this.namen(I)[0]}` : 'Die Meute') : this.mm.mode === 'seiten' ? (tm % 2 ? 'Hölle' : 'Himmel') : I.length > 2 ? this.ui.S?.players.find((u) => u.team && u.members.includes(I[0]))?.name || 'Das Team' : this.namen(I).join(' und '); return [n, I.slice(0, 4).map((id) => `<span class="av">${this.ui.face(this.ui.H(id))}</span>`).join('') + (I.length > 4 ? `<em>+${I.length - 4}</em>` : '')]; }
  male() {
    const mein = this.W.get(this.ui.me), S = this.S; this.ui.noTouch(); if (!this.el) { this.el = el('<section id="wett" aria-label="Wettbüro"></section>'); this.ui.game.append(this.el); this.kopf = zieh(KOPF); this.leer = zieh(LEER); this.el.onclick = (e) => this.klick(e); snd('klapper'); if (this.ui.ctl) navigator.vibrate?.(60); }
    if (mein) { const lebt = mein.ids.filter((id) => S.some(([, I]) => I.includes(id))), n = this.seite(mein.tm, mein.ids); if (!lebt.length && !this.futsch) { this.futsch = true; snd('lose'); } this.el.className = `schein ${lebt.length ? '' : 'futsch'}`; this.el.innerHTML = `<div class="ws1">${n[1]}</div><p>${lebt.length ? `<b>${munz(mein.e)} auf ${esc(n[0])}</b><span>Bei Sieg bekommst du ${mein.e * mein.q} zurück</span>` : `<b>${esc(n[0])} ist auch tot</b><span>Deine ${munz(mein.e)} ${mein.e === 1 ? 'ist' : 'sind'} weg</span>`}</p>`; return; }
    const c = this.ui.mine()?.coins ?? 0; if (this.zu || S.length < 2) { this.el.className = 'weg'; this.el.innerHTML = ''; return; }
    if (c < Q.einsatz[0]) { this.el.className = 'schein'; this.el.innerHTML = `<p><b>${esc(this.kopf)}</b><span>${this.leer}</span></p>`; if (!this.to) this.to = setTimeout(() => { this.zu = true; }, 5200); return; }
    if (this.e > c) this.e = Q.einsatz.filter((e) => e <= c).at(-1); const q = Math.min(Q.quoteMax, S.length); this.el.className = '';
    this.el.innerHTML = `<header><h3>${esc(this.kopf)}</h3><button type="button" class="zu" aria-label="Nicht wetten">Nein danke</button></header><div class="we"><span>Einsatz</span>${Q.einsatz.map((e) => `<button type="button" data-e="${e}" aria-pressed="${e === this.e}" ${e > c ? 'disabled' : ''}>${e}${this.ui.img('coin')}</button>`).join('')}<i>Gewinn mal ${q}</i></div><div class="wz">${S.map(([tm, I]) => { const [n, f] = this.seite(tm, I); return `<button type="button" data-tm="${tm}"><span class="wg">${f}</span><b>${esc(n)}</b></button>`; }).join('')}</div>`;
  }
  klick(ev) { const b = ev.target.closest('button'); if (!b || b.disabled) return; snd('click'); if (b.matches('.zu')) this.zu = true; if (b.dataset.e) this.e = +b.dataset.e; if (b.dataset.tm !== undefined) { this.ui.cb.wett(+b.dataset.tm, this.e); snd('coin'); this.el.querySelectorAll('button').forEach((x) => (x.disabled = true)); } this.k = ''; if (b.dataset.e || this.zu) this.male(); }
  /** Jemand hat gesetzt: allen kurz zeigen */
  neu(w) {
    if (this.fertig) return; this.W.set(w.p, w); this.k = ''; const p = this.ui.H(w.p); if (this.ui.ctl || !p || w.p === this.ui.me) return; if (!this.li?.isConnected) { this.li = el('<div id="wettl" aria-live="polite"></div>'); this.ui.game.append(this.li); } while (this.li.childElementCount > 2) this.li.firstChild.remove();
    const e = el(`<div><span class="av">${this.ui.face(p)}</span><p><b>${esc(p.name)}</b> setzt ${munz(w.e)} auf <b>${esc(this.seite(w.tm, w.ids)[0])}</b></p></div>`); this.li.append(e); snd('coin'); setTimeout(() => e.remove(), 3600);
  }
  weg() { this.fertig = true; clearTimeout(this.to); this.el?.remove(); this.li?.remove(); }
}
/** Was die Wetten einer Person oder eines Teams gebracht haben, als kleiner Zettel hinter dem Namen */
export function wettzettel(p, L) { const M = (L || []).filter((w) => p.members.includes(w.p)); if (!M.length) return ''; const g = M.reduce((a, w) => a + w.g, 0); return ` <small class="wt ${g > 0 ? 'plus' : g < 0 ? 'minus' : ''}">Wette ${g > 0 ? '+' : g < 0 ? '−' : '±'}${Math.abs(g)}</small>`; }
