// Einstellungen: Grafik wählen, dazu ein Regler für alles, einer für die Musik und je einer für jede Art von Geräusch
import { el, esc } from './ui.js'; import { snd, audio, GRUPPEN, NORM, regeln, sichern, speak, stimme, pegel } from './audio.js';
const IC = { regler: '<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.800"/><circle cx="9" cy="17" r="2.800"/>', alles: '<path d="M4 9v6h4l5 4V5L8 9z"/><path class="an" d="M17 9a4 4 0 0 1 0 6M19.500 6a8 8 0 0 1 0 12"/>', musik: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>', spiel: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9v.1M15 15v.1M15 9v.1M9 15v.1"/>', blut: '<path d="M12 3c4 5 6 8 6 11.500a6 6 0 0 1-12 0C6 11 8 8 12 3zM9.500 15a2.500 2.500 0 0 0 2.500 2.500"/>', emo: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.500 3 4 3s3-1 4-3M8.500 9.500v.1M15.500 9.500v.1"/>', ui: '<path d="M4 5h16v11H11l-5 4v-4H4zM8.500 10.500v.1M12 10.500v.1M15.500 10.500v.1"/>', tod: '<path d="M12 3a8 8 0 0 0-5 14v4h10v-4a8 8 0 0 0-5-14zM10.500 21v-2.500M13.500 21v-2.500"/><circle cx="9" cy="11.500" r="1.400"/><circle cx="15" cy="11.500" r="1.400"/>' };
const GRAFIK = [['auto', 'Automatisch'], ['schoen', 'Schön'], ['mittel', 'Mittel'], ['sparsam', 'Sparsam']], GTXT = { auto: 'Passt sich an, wenn das Gerät ins Schwitzen kommt.', schoen: 'Alles an. Für Geräte mit guter Grafikkarte.', mittel: 'Etwas weniger Gras, Fell und Schärfe. Kaum zu sehen.', sparsam: 'Läuft auch auf schwachen Geräten und schont den Akku.' };
const ALT = {}, REIHEN = [['alles', 'Alles'], ...GRUPPEN];
export class Ton {
  constructor(ui) {
    this.ui = ui; this.el = null; this.kn = el(`<button type="button" class="ib tonb" aria-label="Ton und Grafik einstellen"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.regler}</svg></button>`);
    /* auf dem Handy-Controller führt derselbe Knopf zur Fernbedienung, dort gibt es keinen eigenen Ton */ this.kn.onclick = () => (this.ui.ctl ? this.ui.fb.toggle() : this.toggle()); ui.root.append(this.kn); this.zeig(); addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.el) { e.stopPropagation(); this.toggle(false); } }, true);
  }
  get open() { return !!this.el; }
  /** Durchgestrichener Lautsprecher, wenn man gar nichts mehr hört */
  zeig() { const aus = audio.stumm || !audio.vol.alles || GRUPPEN.every(([k]) => !audio.vol[k]); document.querySelectorAll('.tonb,[data-a=ton]').forEach((b) => b.classList.toggle('aus', aus)); }
  toggle(on = !this.open) {
    if (on === this.open) return; snd('click'); if (!on) { clearInterval(this.iv); this.el.remove(); this.el = null; return; }
    const ui = this.ui; ui.wheelClose(); ui.chat?.toggle(false); ui.map?.toggle(false); ui.bag?.toggle(false);
    this.el = el(`<div id="ton" class="fenster" role="dialog" aria-label="Ton und Grafik einstellen"><section class="panel"><header><h2>Ton und Grafik</h2><button type="button" class="cx" aria-label="Schliessen">×</button></header><div class="scr"><div class="lab">Grafik</div><div class="seg gra">${GRAFIK.map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join('')}</div><p class="hint grh"></p><div class="lab">Ton</div>${REIHEN.map(([k, n]) => `<div class="tr${k === 'alles' ? ' gross' : ''}" data-k="${k}"><button type="button" class="tb" aria-label="${n} stumm schalten"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button><label><span>${n}</span><input type="range" min="0" max="100" step="1" aria-label="Lautstärke ${n}"></label><output></output></div>`).join('')}<div class="jetzt"><span></span><button type="button" class="btn nx">Anderes Stück</button></div><p class="hint">Gilt nur für dieses Gerät und bleibt gespeichert.</p><button type="button" class="btn dark std">Alles zurücksetzen</button></div></section></div>`);
    this.el.onclick = (e) => this.click(e); this.el.oninput = (e) => { const k = e.target.closest('.tr').dataset.k; this.setz(k, +e.target.value); }; this.el.onchange = (e) => { sichern(); this.probe(e.target.closest('.tr').dataset.k); };
    ui.root.append(this.el); this.mal(); this.gra(); this.iv = setInterval(() => this.stueck(), 500); this.stueck(); this.el.querySelector('input').focus({ preventScroll: true });
  }
  setz(k, v) { if (v) audio.stumm = false; audio.vol[k] = v; regeln(); this.mal(); }
  /** Beim Loslassen ein Beispiel spielen, damit man hört, was man eingestellt hat */
  probe(k) { if (!audio.vol[k]) return; if (k === 'tod') speak('So laut klinge ich, wenn du stirbst.'); else if (k === 'alles') { if (!pegel('musik')) snd('coin'); } else { const p = GRUPPEN.find((g) => g[0] === k)[2]; if (p) snd(p); } }
  click(e) {
    if (e.target === this.el) return this.toggle(false); const b = e.target.closest('button'); if (!b) return; if (b.matches('.cx')) return this.toggle(false);
    if (b.dataset.g) { this.ui.cb.grafik(b.dataset.g); snd('click'); this.gra(); }
    if (b.matches('.tb')) { const k = b.closest('.tr').dataset.k; if (k === 'alles') { if (audio.stumm || !audio.vol.alles) { audio.stumm = false; audio.vol.alles ||= NORM; } else audio.stumm = true; regeln(); this.mal(); } else if (audio.vol[k]) { ALT[k] = audio.vol[k]; this.setz(k, 0); } else this.setz(k, ALT[k] || NORM); sichern(); this.probe(k); }
    if (b.matches('.std')) { audio.stumm = false; for (const k in audio.vol) audio.vol[k] = NORM; regeln(); this.mal(); sichern(); snd('ding'); }
    if (b.matches('.nx')) { audio.box?.weiter(); this.stueck(); }
  }
  gra() { const w = this.ui.eng.wahl || 'auto'; this.el.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === w)); this.el.querySelector('.grh').textContent = GTXT[w]; }
  mal() { for (const r of this.el.querySelectorAll('.tr')) { const k = r.dataset.k, aus = k === 'alles' && audio.stumm, v = aus ? 0 : audio.vol[k], i = r.querySelector('input'); if (+i.value !== v) i.value = v; i.style.setProperty('--v', v + '%'); r.querySelector('output').textContent = v ? v : 'aus'; r.classList.toggle('aus', !v); r.querySelector('.tb').setAttribute('aria-pressed', !v); } this.el.classList.toggle('stumm', audio.stumm || !audio.vol.alles); this.zeig(); }
  stueck() { if (!this.el) return; const b = audio.box, t = b?.titel || '', w = !!b?.wahl && audio.music; this.el.querySelector('.jetzt span').innerHTML = !audio.music ? 'Die Musik ist aus.' : t ? `Es läuft «${esc(t)}».` : 'Gerade läuft keine Musik.'; this.el.querySelector('.nx').hidden = !w; const n = this.el.querySelector('[data-k=tod] label span'), s = audio.box && !stimme().length ? 'Stimme des Todes (fehlt auf diesem Gerät)' : 'Stimme des Todes'; if (n.textContent !== s) n.textContent = s; }
}
