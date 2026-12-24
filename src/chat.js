// Chat: Knopf, Verlauf, Eingabe und kurze Einblendungen. Liegt über allen Ansichten und überlebt jeden Wechsel
import { el, esc } from './ui.js';
import { snd } from './audio.js';
import { TEAMS, CHAT_MAX, cleanChat } from './data.js';

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12.500h5"/></svg>', X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export class Chat {
  constructor(ui, send) {
    this.ui = ui; this.send = send; this.log = []; this.un = 0; this.tm = false;
    this.el = el(`<div id="chat"><div class="tick" aria-live="polite"></div><button type="button" class="chb" aria-label="Chat öffnen (Taste T)" aria-expanded="false">${ICON}<span>Chat</span><i hidden></i></button><section class="chp" role="dialog" aria-label="Chat" hidden><header><h2>Chat</h2><button type="button" class="now" hidden>Du bist dran</button><button type="button" class="cx" aria-label="Chat schliessen">${X}</button></header><div class="to" hidden><button type="button" data-to="all">Alle</button><button type="button" data-to="team">Mein Team</button></div><ol class="msgs"></ol><form><input class="inp" maxlength="${CHAT_MAX}" aria-label="Nachricht" autocomplete="off" enterkeyhint="send"><button type="submit" class="btn red">Senden</button></form></section></div>`);
    const $ = (s) => this.el.querySelector(s); this.b = $('.chb'); this.p = $('.chp'); this.list = $('.msgs'); this.inp = $('.inp'); this.tick = $('.tick'); this.toEl = $('.to'); this.now = $('.now'); this.badge = $('.chb i');
    this.b.onclick = () => { snd('click'); this.toggle(); }; $('.cx').onclick = this.now.onclick = () => this.toggle(false);
    this.toEl.onclick = (e) => { const t = e.target.closest('button'); if (t) { this.tm = t.dataset.to === 'team'; this.sync(); this.inp.focus(); } };
    $('form').onsubmit = (e) => { e.preventDefault(); const t = cleanChat(this.inp.value); if (!t || Date.now() - (this.last || 0) < 650) return; this.last = Date.now(); this.send(t, this.tm && this.team()); this.inp.value = ''; this.inp.focus(); };
    this.inp.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.toggle(false); } };
    // Die Bildschirmtastatur verkleinert nur den sichtbaren Ausschnitt, das Fenster folgt ihm
    const vv = window.visualViewport, fit = () => { this.el.style.setProperty('--vh', `${vv.height}px`); this.el.style.setProperty('--vb', `${Math.max(0, innerHeight - vv.height - vv.offsetTop)}px`); this.end(); }; if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
    this.draw();
  }
  get open() { return !this.p.hidden; }
  usable() { const m = this.ui.root.dataset.m; return !['title', 'edit', 'ctlmini'].includes(m) && getComputedStyle(this.b).visibility !== 'hidden'; }
  team() { const s = this.ui.S; return !!(s?.teamsOn && this.ui.H(this.ui.me)); }
  toggle(on = !this.open) {
    if (on && !this.usable()) return; if (on) { this.ui.wheelClose(); this.ui.map?.toggle(false); this.ui.bag?.toggle(false); } this.p.hidden = !on; this.el.classList.toggle('open', on); this.b.setAttribute('aria-expanded', on);
    if (on) { this.un = 0; this.tick.replaceChildren(); this.sync(); this.end(); this.inp.focus(); } else { this.inp.blur(); if (this.el.contains(document.activeElement)) document.activeElement.blur(); } this.count();
  }
  count() { this.badge.hidden = !this.un; this.badge.textContent = this.un > 9 ? '9+' : this.un; }
  sync() { const t = this.team(); if (!t) this.tm = false; this.toEl.hidden = !t; this.toEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.to === 'team') === this.tm)); this.inp.placeholder = this.tm ? 'Nur an dein Team' : 'Nachricht an alle'; }
  turn(on) { this.now.hidden = !on; }
  end() { this.list.scrollTop = this.list.scrollHeight; }
  tag(m) { return m.tm === undefined ? '' : `<small>${esc(TEAMS[m.tm]?.name || 'Team')}</small>`; }
  line(m) { return `<li class="${m.p === this.ui.me ? 'me' : ''}"><b style="--pc:${esc(m.c)}">${esc(m.n)}${this.tag(m)}</b><span>${esc(m.x)}</span></li>`; }
  draw() { this.list.innerHTML = this.log.map((m) => this.line(m)).join('') || '<li class="none">Noch ist es totenstill. Schreib etwas.</li>'; this.end(); }
  /** Ganzer Verlauf, zum Beispiel nach dem Beitreten */
  set(log) { this.log = Array.isArray(log) ? log.slice(-60) : []; this.draw(); }
  reset() { this.toggle(false); this.un = 0; this.tm = false; this.inp.value = ''; this.count(); this.tick.replaceChildren(); this.set([]); this.turn(false); }
  add(m, quiet) {
    this.log.push(m); if (this.log.length > 60) this.log.shift(); const near = this.list.scrollHeight - this.list.scrollTop - this.list.clientHeight < 60; this.list.querySelector('.none')?.remove(); this.list.append(el(this.line(m))); while (this.list.children.length > 60) this.list.firstElementChild.remove(); if (near || m.p === this.ui.me) this.end();
    if (m.p === this.ui.me) return; snd('chat'); if (this.open) return; this.un++; this.count(); if (quiet) return;
    const t = el(`<div><b style="--pc:${esc(m.c)}">${esc(m.n)}${this.tag(m)}</b> ${esc(m.x)}</div>`); this.tick.append(t); while (this.tick.children.length > 3) this.tick.firstElementChild.remove(); setTimeout(() => t.remove(), 5000 + m.x.length * 40);
  }
}
