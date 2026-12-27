// Übersicht im Modus «Nur Minispiele»: alle Spiele mit Bild und kurzem Satz, nach Art gruppiert. Wer an der Reihe ist, tippt eines an und wählt das Format.
// Alle anderen Bildschirme zeigen dasselbe und laufen mit, damit man mitreden kann
import { ARTEN, ART, KURZ, vorschau } from './arten.js'; import { MINIS, MODES } from './data.js'; import { snd } from './audio.js'; import { el, esc } from './ui.js';
export class Galerie {
  /** m ist die Frage des Hosts. Jede Antwort heisst «spiel:modus», n sagt, wie oft das Spiel heute schon dran war */
  constructor(ui, m, mine) {
    this.ui = ui; this.m = m; this.mine = mine; this.W = {}; this.n = {}; for (const o of m.opts) { const [id, mo] = o.id.split(':'); (this.W[id] ||= []).push(mo); this.n[id] = o.n || 0; }
    const p = ui.H(m.who[0]), G = Object.entries(ARTEN).map(([a, [n, t, L]]) => [a, n, t, Object.keys(L).filter((id) => this.W[id]).sort((x, y) => MINIS[x].name.localeCompare(MINIS[y].name, 'de'))]).filter((g) => g[3].length), T = mine ? 'button type="button"' : 'div', Z = mine ? 'button' : 'div';
    this.el = el(`<div id="gal" class="${mine ? 'mein' : 'zu'}" role="dialog" aria-label="Minispiel aussuchen"><header>${mine ? '' : `<span class="av" style="background:${p?.col}">${p ? ui.face(p) : ''}</span>`}<h2>${mine ? esc(m.title) : `${esc(p?.name)} sucht aus`}</h2></header><nav>${G.map(([a, n, , L]) => `<${T} data-a="${a}"><b>${n}</b><small>${L.length}</small></${Z}>`).join('')}</nav><div class="gs">${G.map(([a, n, t, L]) => `<section data-a="${a}"><h3>${n}<small>${t}</small></h3><div class="gk">${L.map((id) => `<${T} class="gc" data-g="${id}">${this.bild(id)}<b>${MINIS[id].name}</b><span>${KURZ[id]}</span>${this.n[id] ? `<em>${this.n[id] > 1 ? `${this.n[id]}× gespielt` : 'schon gespielt'}</em>` : ''}</${Z}>`).join('')}</div></section>`).join('')}</div><div id="ttl"><i></i></div></div>`);
    this.s = this.el.querySelector('.gs'); this.el.querySelector('#ttl i').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: m.ttl * 1000, fill: 'forwards' });
    this.el.addEventListener('error', (e) => e.target.matches?.('.gb>img:first-child') && e.target.remove(), true); this.nav(G[0]?.[0]);
    this.s.onscroll = () => { const o = this.s.getBoundingClientRect().top + 90, L = [...this.s.children], a = (this.s.scrollTop + this.s.clientHeight > this.s.scrollHeight - 4 && this.s.scrollTop > 4 ? L.at(-1) : L.filter((x) => x.getBoundingClientRect().top < o).at(-1) || L[0]).dataset.a; if (a !== this.a && !(this.ziel && performance.now() < this.ziel)) { this.nav(a); if (!this.g) this.sag('a:' + a); } };
    if (mine) this.el.onclick = (e) => { const b = e.target.closest('button'), d = b?.dataset; if (!b) { if (e.target.matches('.gd')) this.zurueck(); return; } if (this.el.dataset.done) return; snd('click'); if (d.v) { this.ui.take(this.m, d.v); return; } if (b.matches('.gz')) return this.zurueck(); if (d.a) { this.geh(d.a); this.sag('a:' + d.a); } if (d.g) { this.zeigSpiel(d.g); this.sag('g:' + d.g); } };
  }
  bild(id) { return `<i class="gb"><img src="${vorschau(id)}" alt="" loading="lazy" decoding="async">${this.ui.img(MINIS[id].ic)}</i>`; }
  /** Den anderen Bildschirmen sagen, was gerade angeschaut wird, höchstens viermal pro Sekunde. Rollt die Liste nach dem Antippen noch nach, bleibt das Spiel gross */
  sag(v) { if (!this.mine) return; this.vv = v; if (this.vt) return; this.vt = setTimeout(() => { this.vt = 0; if (this.el.isConnected) this.ui.cb.zeig?.(this.vv); }, 250); }
  nav(a) { this.a = a; const N = this.el.querySelector('nav'); N.querySelectorAll('[data-a]').forEach((b) => { const on = b.dataset.a === a; b.classList.toggle('on', on); if (on && N.scrollWidth > N.clientWidth + 4) N.scrollTo({ left: b.offsetLeft - (N.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }); }
  geh(a) { const x = this.s.querySelector(`section[data-a="${a}"]`); if (!x) return; this.nav(a); this.ziel = performance.now() + 700; this.s.scrollTo({ top: x.offsetTop, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
  /** Nachricht der Person, die aussucht: a:Art oder g:Spiel */
  zeig(v) { const [k, id] = String(v).split(':'); if (this.mine) return; if (k === 'a') { this.zurueck(); this.geh(id); } else if (this.W[id]) { this.geh(ART[id]); this.zeigSpiel(id); } }
  zurueck() { const g = this.g; this.det?.remove(); this.det = null; this.g = null; if (g) { this.sag('a:' + this.a); if (this.mine) this.s.querySelector(`[data-g="${g}"]`)?.focus({ preventScroll: true }); } }
  /** Ein Spiel gross: Bild, Erklärung und die Formate, die für diese Gruppe Sinn ergeben */
  zeigSpiel(id) {
    this.det?.remove(); this.g = id; const M = MINIS[id], L = this.W[id], nur = L.length < 2; this.det = el(`<div class="gd"><div class="gdk z-${M.zone}">${this.bild(id)}<div class="gt"><h3>${M.name}</h3><p>${esc(M.goal)}</p>${M.bgoal && L.includes('boss') ? `<p class="bo"><b>Boss:</b> ${esc(M.bgoal)}</p>` : ''}</div><div class="gm">${this.mine ? `${nur ? '' : '<h4>Wer gegen wen?</h4>'}${L.map((m) => `<button type="button" class="btn red" data-v="${id}:${m}"><b>${nur ? 'Los!' : MODES[m].name}</b>${nur ? `<small>${MODES[m].name}</small>` : ''}</button>`).join('')}<button type="button" class="btn dark gz">Zurück</button>` : L.map((m) => `<span>${MODES[m].name}</span>`).join('')}</div></div></div>`);
    this.el.append(this.det); if (this.mine) this.det.querySelector('.gm button').focus({ preventScroll: true });
  }
  taste(k) { if (k === 'Escape' && this.mine && this.det) { this.zurueck(); return true; } return false; }
}
