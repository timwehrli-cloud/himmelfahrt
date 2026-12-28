// Inventar: eigene Items ansehen und einsetzen, Moral, Zustand und die Taschen der anderen
import { el, esc } from './ui.js'; import { snd } from './audio.js';
import { RULES, STATUS, ITEMS, SPACES } from './data.js'; import { NODES, LEVELS } from './board.js';
import { stufe, moralName, moralSpruch, stufenName, vz } from './moral.js';
/** Was fehlt bis zur nächsten Stufe, nach oben und nach unten */
const weiter = (m, r) => { for (let x = m + r; Math.abs(x) <= RULES.moralMax; x += r) if (stufe(x) !== stufe(m)) return [Math.abs(x - m), moralName(x)]; return null; };
export class Bag {
  constructor(ui) { this.ui = ui; this.el = null; }
  get open() { return !!this.el; }
  toggle(on = !this.open) { if (on === this.open) return; if (on && (!this.ui.mine() || !['game', 'ctl'].includes(this.ui.root.dataset.m))) return; snd('click'); if (!on) { this.el.remove(); this.el = null; return; } this.ui.wheelClose(); this.ui.chat?.toggle(false); this.ui.map?.toggle(false); this.el = el('<div id="bag" role="dialog" aria-label="Inventar"></div>'); this.el.onclick = (e) => this.click(e); this.ui.root.append(this.el); this.draw(); }
  click(e) { if (e.target === this.el) return this.toggle(false); const b = e.target.closest('button'); if (!b) return; if (b.matches('.cx')) return this.toggle(false); if (b.dataset.u) { const m = this.ui.myAsk; if (m?.kind === 'main') { snd('click'); this.toggle(false); this.ui.take(m, b.dataset.u); } } }
  draw() {
    if (!this.el) return; const ui = this.ui, s = ui.S, p = ui.mine(), m = ui.myAsk?.kind === 'main' ? ui.myAsk : null; if (!p) return this.toggle(false);
    const st = STATUS.filter(([, f]) => f(p)).map(([k, , t]) => [k, k === 'voodoo' ? `Voodoo auf ${ui.P(p.voodoo)?.name || ''}` : t(p)]), sc = this.el.querySelector('.scr')?.scrollTop || 0;
    this.el.innerHTML = `<section class="panel"><header><h2>Inventar</h2><span>${p.items.length} von ${RULES.maxItems}</span><button type="button" class="cx" aria-label="Inventar schliessen">×</button></header><div class="scr">
      <div class="mor"><div class="lei">${[...Array(13)].map((_, i) => { const k = i - 6, on = k === stufe(p.moral); return `<i class="${on ? 'on' : ''} ${k < 0 ? 'u' : k > 0 ? 'o' : ''}" style="--k:${Math.abs(k)}" title="${stufenName(k)}">${on ? `<span class="av" style="--pc:${p.col}">${ui.face(ui.H(ui.me) || p)}</span>${ui.mz(p.moral)}` : ''}</i>`; }).join('')}</div><div class="ends"><span>Hölle</span><b>${moralName(p.moral)} (${vz(p.moral)})</b><span>Himmel</span></div><p><em>${moralSpruch(p.moral)}</em></p><p class="weit">${[-1, 1].map((r) => { const w = weiter(p.moral, r); return w ? `<span class="${r < 0 ? 'u' : 'o'}">${r < 0 ? '−' : '+'}${w[0]} bis «${w[1]}»</span>` : ''; }).join('')}</p><p>Stirbst du jetzt, stehst du ${p.moral >= 0 ? 'im Himmel' : 'in der Hölle'} wieder auf.</p></div>
      ${st.length ? `<div class="sts">${st.map(([i, t]) => `<span>${ui.img(i)}${esc(t)}</span>`).join('')}</div>` : ''}
      <ul class="slots5">${[...Array(RULES.maxItems)].map((_, i) => { const it = p.items[i]; if (!it) return '<li class="leer"><span>Leer</span></li>'; const o = m?.opts.find((x) => x.id === 'i' + i); return `<li>${ui.img(it)}<div><b>${ITEMS[it].name}</b><p>${ITEMS[it].txt}</p></div><button type="button" class="btn ${o && !o.dis ? 'red' : 'dark'}" data-u="i${i}" ${o && !o.dis ? '' : 'disabled'}>Einsetzen</button></li>`; }).join('')}</ul>
      <p class="hint">${m ? (m.opts.length > 1 ? 'Ein Item wirkt sofort, wenn du es einsetzt.' : p.items.length ? `Höchstens ${RULES.itemsPerTurn} Items pro Zug.` : 'Items gibt es in Läden, auf Feldern und offen auf dem Brett.') : 'Einsetzen kannst du Items, wenn du am Zug bist.'}</p>
      <h3>Die anderen</h3><ul class="oth">${s.players.filter((q) => q !== p).map((q) => `<li style="--pc:${q.col}"><span class="av">${ui.face(q)}</span><div><b>${esc(q.name)}</b><small>${LEVELS[NODES[q.pos].lv]}, ${SPACES[NODES[q.pos].type].name}. ${moralName(q.moral)} (${vz(q.moral)})</small></div><span class="its">${q.items.map((i) => `<img src="${ui.ic[i]}" alt="${ITEMS[i].name}" data-tip="i:${i}">`).join('') || '<small>keine Items</small>'}</span></li>`).join('')}</ul></div></section>`; this.el.querySelector('.scr').scrollTop = sc;
  }
}
