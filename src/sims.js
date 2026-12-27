// Alle Minispiele unter ihrem Kürzel, dazu die Wahl von Spiel, Modus und Teams
import { SIMS as A } from './sim.js'; import B from './sim2.js'; import C from './sim3.js'; import D from './sim4.js'; import E from './sim5.js'; import F from './sim6.js'; import G from './sim7.js'; import { MINIS } from './data.js';
export const SIMS = { ...A, ...B, ...C, ...D, ...E, ...F, ...G };
/** Welche Paarungen aus Spiel und Modus mit n Personen gehen. units: Anzahl 4er-Teams auf dem Brett, 0 ohne Teams */
/** Darunter ergibt ein Spiel keinen Sinn: Eine Mehrheit braucht drei, und wer zeichnet, braucht jemanden, der rät */
const MIND = { herde: 3, einsam: 3, werwohl: 3, bluff: 3, zensur: 3, maler: 3 };
/** Passt der Modus m zum Spiel id bei n Personen? units ist die Zahl der 4er-Teams auf dem Brett, sonst 0 */
export function passt(id, m, n, units = 0) {
  if (n < (MIND[id] || 2)) return false;
  if (m === 'duo') return !units && n >= 4 && n % 2 === 0; /* sonst bleibt jemand übrig */
  if (m === 'boss') return n >= 3;
  if (m === 'seiten') return units ? units % 2 === 0 : id === 'zensur' ? n >= 4 : id === 'kick' ? n !== 3 : !(id === 'abwurf' && n % 2); /* zwei gegen eins ist kein Fussball, und beim Völkerball zählen die Leben beider Seiten */
  if (id === 'zensur' && n > 6) return false; /* sonst kommen nicht alle zum Erklären */
  return !(units && (id === 'herde' || id === 'bluff')); /* im Team abgesprochen ist beides witzlos */
}
/** Alle Paare aus Spiel und Modus, die für diese Gruppe Sinn ergeben */
export function choices(n, units = 0) { return Object.keys(MINIS).flatMap((id) => MINIS[id].modes.filter((m) => passt(id, m, n, units)).map((m) => [id, m])); }
/** Teams für einen Modus auslosen: pro Person die Teamnummer */
export function lots(mode, n, rnd, boss, unit) {
  if (mode === 'boss') return [...Array(n)].map((_, i) => (i === boss ? 0 : 1)); if (mode === 'ffa') return unit || [...Array(n).keys()];
  if (unit) return mode === 'seiten' ? unit.map((u) => u % 2) : unit; const l = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  const t = Array(n), k = mode === 'seiten' ? 2 : Math.floor(n / 2); l.forEach((p, i) => (t[p] = i % k)); return t;
}
