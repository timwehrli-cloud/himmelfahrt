// Alle Minispiele unter ihrem Kürzel, dazu die Wahl von Spiel, Modus und Teams
import { SIMS as A } from './sim.js'; import B from './sim2.js'; import C from './sim3.js'; import D from './sim4.js'; import E from './sim5.js'; import F from './sim6.js'; import G from './sim7.js'; import { MINIS } from './data.js';
export const SIMS = { ...A, ...B, ...C, ...D, ...E, ...F, ...G };
/** Welche Paarungen aus Spiel und Modus mit n Personen gehen. units: Anzahl 4er-Teams auf dem Brett, 0 ohne Teams */
export function choices(n, units = 0) { const o = []; for (const id in MINIS) for (const m of MINIS[id].modes) { if (m === 'duo' && (units || n < 4)) continue; if (m === 'seiten' && (units ? units % 2 : n < (id === 'zensur' ? 4 : 2))) continue; if (m === 'boss' && n < 3) continue; if (id === 'maler' && n < 3) continue; if (id === 'zensur' && m === 'ffa' && n > 6) continue; /* sonst kommen nicht alle zum Erklären */ o.push([id, m]); } return o; }
/** Teams für einen Modus auslosen: pro Person die Teamnummer */
export function lots(mode, n, rnd, boss, unit) {
  if (mode === 'boss') return [...Array(n)].map((_, i) => (i === boss ? 0 : 1)); if (mode === 'ffa') return unit || [...Array(n).keys()];
  if (unit) return mode === 'seiten' ? unit.map((u) => u % 2) : unit; const l = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  const t = Array(n), k = mode === 'seiten' ? 2 : Math.floor(n / 2); l.forEach((p, i) => (t[p] = i % k)); return t;
}
