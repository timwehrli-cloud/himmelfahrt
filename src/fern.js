// Fernbedienung auf dem Handy: Eine Person hat die Leitung und stellt vom Sofa aus alles ein, was sonst nur am Fernseher ginge
import { el, esc } from './ui.js'; import { snd, GRUPPEN } from './audio.js'; import { LAENGEN, ANZAHLEN, SORTEN, WAHLEN } from './data.js'; import { KARTEN_IDS } from './maps.js';
const $ = (s, r) => r.querySelector(s);
/** Was die Leitung in der Lobby einstellen darf, und welche Werte gültig sind */
export const ERLAUBT = { teams: (v) => typeof v === 'boolean', bonus: (v) => typeof v === 'boolean', map: (v) => v === 'zufall' || KARTEN_IDS.includes(v), spiel: (v) => ['brett', 'mini'].includes(v), anzahl: (v) => ANZAHLEN.some(([r]) => r === v), sorte: (v) => Object.hasOwn(SORTEN, v), wahl: (v) => Object.hasOwn(WAHLEN, v), rounds: (v) => LAENGEN.some(([r]) => r === v), blood: (v) => [0, 1, 2].includes(v), tempo: (v) => ['ruhig', 'normal', 'flott'].includes(v) };
/** Vibrieren lässt sich abschalten. Alle Aufrufe im Spiel laufen durch diese eine Stelle */
export const vib = { geht: typeof navigator.vibrate === 'function', an: true };
{ let a = null; try { a = localStorage.getItem('hf-vib'); } catch { /* egal */ } vib.an = a !== 'aus'; if (vib.geht) { const echt = navigator.vibrate.bind(navigator); try { navigator.vibrate = (x) => (vib.an ? echt(x) : false); } catch { /* egal */ } } }
export class Fernbedienung {
  constructor(ui) { this.ui = ui; this.el = null; }
  get open() { return !!this.el; }
  toggle(on = !this.open) {
    if (on === this.open) return; snd('click'); if (!on) { this.el.remove(); this.el = null; return; }
    const ui = this.ui; ui.wheelClose(); ui.chat?.toggle(false); ui.map?.toggle(false); ui.bag?.toggle(false); this.vol = null; this.el = el('<div id="fern" class="fenster" role="dialog" aria-label="Fernbedienung"><section class="panel"><header><h2></h2><button type="button" class="cx" aria-label="Schliessen">×</button></header><div class="scr"></div></section></div>');
    this.el.onclick = (e) => this.klick(e); this.el.oninput = (e) => { const r = e.target.closest('.tr'); if (r) this.regle(r.dataset.k, +e.target.value); }; ui.root.append(this.el); this.male(); if (ui.chef) ui.cb.fern({ was: 'ton' });
  }
  male() {
    if (!this.el) return; const ui = this.ui, S = ui.S, c = ui.chef, L = ui.H(S?.chef), andere = S?.people.filter((p) => !p.npc && p.on && p.id !== ui.me && p.id !== 'host') || [], sc = $('.scr', this.el).scrollTop;
    $('h2', this.el).textContent = c ? 'Fernbedienung' : 'Menü';
    $('.scr', this.el).innerHTML = c ? `<p class="hint">Du hast die Leitung. Was du hier drückst, passiert auf dem Fernseher.</p>${S.phase === 'end' ? '<button type="button" class="btn red lob">Zurück in die Lobby</button>' : '<button type="button" class="btn gold wei">Nicht länger warten</button><p class="hint">Schläft jemand am Handy ein, entscheidet das Schicksal für diese Person.</p>'}<div class="lab">Ton am Fernseher</div>${this.vol ? [['alles', 'Alles'], ...GRUPPEN].map(([k, n]) => `<div class="tr" data-k="${k}"><label><span>${n}</span><input type="range" min="0" max="100" step="5" value="${this.vol[k]}" style="--v:${this.vol[k]}%" aria-label="Lautstärke ${n}"></label><output>${this.vol[k] || 'aus'}</output></div>`).join('') + '<button type="button" class="btn dark nx">Anderes Stück spielen</button>' : '<p class="hint">Einen Moment …</p>'}${andere.length ? `<div class="lab">Leitung weitergeben</div><div class="lw">${andere.map((p) => `<button type="button" data-an="${esc(p.id)}"><span class="av" style="background:${p.col}">${ui.face(p)}</span>${esc(p.name)}</button>`).join('')}</div>` : ''}${this.selbst()}${S.phase === 'end' ? '' : '<div class="lab">Partie</div><button type="button" class="btn dark ab">Spiel abbrechen</button><p class="hint">Alle kommen zurück in die Lobby.</p>'}` : `<p class="hint">${L ? `Die Leitung hat ${esc(L.name)}. Ton, Einstellungen und Abbruch laufen über dieses Handy.` : 'Eingestellt wird direkt am Fernseher.'}</p>${this.selbst()}`;
    $('.scr', this.el).scrollTop = sc;
  }
  selbst() { return `<div class="lab">Dieses Handy</div>${vib.geht ? `<div class="seg"><button type="button" data-vib="1" aria-pressed="${vib.an}">Vibriert</button><button type="button" data-vib="0" aria-pressed="${!vib.an}">Vibriert nicht</button></div>` : ''}<button type="button" class="btn dark weg">Raum verlassen</button>`; }
  /** Der Fernseher meldet seine Lautstärken */
  ton(v) { this.vol = v; this.male(); }
  regle(k, v) { this.vol[k] = v; const r = $(`.tr[data-k="${k}"]`, this.el); $('output', r).textContent = v || 'aus'; $('input', r).style.setProperty('--v', v + '%'); clearTimeout(this.rt); this.rt = setTimeout(() => this.ui.cb.fern({ was: 'laut', k, v }), 90); }
  /** Zweimal drücken, damit niemand aus Versehen alles beendet */
  sicher(b, f) { if (b.dataset.sure) return f(); const t = b.textContent; b.dataset.sure = 1; b.textContent = 'Wirklich? Nochmals drücken'; b.classList.add('red'); setTimeout(() => { if (!b.isConnected) return; delete b.dataset.sure; b.textContent = t; b.classList.remove('red'); }, 2800); }
  klick(e) {
    if (e.target === this.el) return this.toggle(false); const b = e.target.closest('button'), cb = this.ui.cb; if (!b) return; if (b.matches('.cx')) return this.toggle(false); snd('click');
    if (b.matches('.wei')) { cb.fern({ was: 'weiter' }); this.toggle(false); } if (b.matches('.lob')) { cb.lobby(); this.toggle(false); } if (b.matches('.nx')) cb.fern({ was: 'stueck' }); if (b.dataset.an) { cb.fern({ was: 'leitung', id: b.dataset.an }); this.toggle(false); }
    if (b.dataset.vib) { vib.an = b.dataset.vib === '1'; try { localStorage.setItem('hf-vib', vib.an ? 'an' : 'aus'); } catch { /* egal */ } if (vib.an) navigator.vibrate?.(60); this.male(); }
    if (b.matches('.ab')) this.sicher(b, () => { this.toggle(false); cb.lobby(); }); if (b.matches('.weg')) this.sicher(b, () => { this.toggle(false); cb.gehen(); });
  }
}
