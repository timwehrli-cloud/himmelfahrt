// Wer hat was getan: kurze Sätze zu den Ereignissen auf dem Brett. Sie bleiben stehen, während das Spiel schon weiterläuft
import { ITEMS, WAFFEN } from './data.js'; import { el, esc } from './ui.js';
const ein = (n, a, b) => `${Math.abs(n)} ${Math.abs(n) === 1 ? a : b}`, WAFFE = Object.fromEntries(Object.values(WAFFEN).flatMap((x) => Object.values(x)).map((w) => [w.id, w.name]));
/** Aus einem Ereignis wird [Person, Text, Bild] oder nichts */
export function satz(e, s) {
  const N = (id) => s?.players.find((p) => p.id === id)?.name, p = N(e.p), q = N(e.q), it = ITEMS[e.item]?.name; if (!p) return null;
  switch (e.t) {
    case 'use': if (e.item === 'tanzsarg') return [e.p, `lässt ${q} ${ein(e.weg.length, 'Feld', 'Felder')} rückwärts tanzen`, e.item]; if (e.item === 'bewertung') return [e.p, `bewertet ${q} mit einem Stern`, e.item]; return [e.p, `setzt «${it}» ein${q ? ` gegen ${q}` : ''}`, e.item];
    case 'gain': return [e.p, `${e.buy ? 'kauft' : 'bekommt'} «${it}»`, e.item];
    case 'pick': return [e.p, `findet «${it}»`, e.item];
    case 'coins': return e.d ? [e.p, `${e.d > 0 ? 'bekommt' : 'verliert'} ${ein(e.d, 'Münze', 'Münzen')}${e.why ? `: ${e.why}` : ''}`, 'coin'] : null;
    case 'heal': return [e.p, `bekommt ${ein(e.d, 'Leben', 'Leben')}`, 'heart'];
    case 'hurt': return [e.p, `verliert ${ein(e.d, 'Leben', 'Leben')}`, 'heart'];
    case 'die': return [e.p, e.by && e.by !== e.p ? `stirbt. ${N(e.by)} war es` : 'stirbt', 'reaper'];
    case 'star': return [e.p, 'kauft einen Stern', 'star'];
    case 'bump': return [e.p, `schubst ${q}`, 'horn'];
    case 'greet': return [e.p, `grüsst ${q}`, 'halo'];
    case 'skip': return [e.p, 'setzt eine Runde aus', 'formular'];
    case 'travel': return [e.p, e.how === 'lift' ? 'fährt hinauf' : 'stürzt hinab', e.how === 'lift' ? 'halo' : 'horn'];
    case 'cannon': return [e.p, e.bird ? 'wird vom Geier verschleppt' : 'fliegt aus der Kanone', 'dynamit'];
    case 'gans': return e.how === 'hopp' ? [e.q, 'hat jetzt die Kampfgans', 'gans'] : e.how === 'satt' ? [e.p, 'ist die Kampfgans los', 'gans'] : [e.p, `wird von der Gans gebissen${e.c ? ` und verliert ${ein(e.c, 'Münze', 'Münzen')}` : ''}`, 'gans'];
    case 'alu': return [e.p, 'ist durch den Aluhut geschützt', 'aluhut'];
    case 'snap!': return [e.p, 'tappt in eine Falle', 'falle'];
    case 'waffe': return WAFFE[e.w] ? [e.p, `feuert: ${WAFFE[e.w]}${q ? ` auf ${q}` : ''}`, 'dynamit'] : null;
    case 'bettler': return e.how === 'ja' ? [e.p, 'schenkt dem Bettler einen Ewro', 'coin'] : e.how === 'nein' ? [e.p, 'gibt dem Bettler nichts', 'coin'] : null;
    case 'field': return e.k === 'besitz' ? (e.how === 'kauf' ? [e.p, 'kauft das Bauland', 'schild'] : e.how === 'miete' ? [e.p, `zahlt ${q} ${ein(e.c, 'Münze', 'Münzen')} Miete`, 'schild'] : null) : null;
    case 'wahl1': return [e.p, `wählt «${e.v}»`, ''];
  }
  return null;
}
/** Die letzten paar Sätze am Rand des Bildschirms */
export class Protokoll {
  constructor(ui) { this.ui = ui; this.alt = ''; }
  zeig(e, s) {
    const z = satz(e, s); if (!z) return; const ui = this.ui, p = s.players.find((q) => q.id === z[0]), k = z[0] + z[1]; if (k === this.alt && performance.now() - this.am < 1500) return; this.alt = k; this.am = performance.now(); ui.letzte = `${p.name} ${z[1]}`; if (ui.ctl) return;
    if (!this.el?.isConnected) { this.el = el('<div id="prot" aria-live="polite"></div>'); ui.game.append(this.el); }
    const d = el(`<div><span class="av" style="background:${p.col}">${ui.face(p)}</span><p><b>${esc(p.name)}</b> ${esc(z[1])}</p>${z[2] && ui.ic[z[2]] ? ui.img(z[2]) : ''}</div>`); this.el.prepend(d); while (this.el.childElementCount > (ui.tv ? 4 : 3)) this.el.lastChild.remove(); setTimeout(() => d.classList.add('alt2'), 6500); setTimeout(() => d.remove(), 7100);
  }
}
