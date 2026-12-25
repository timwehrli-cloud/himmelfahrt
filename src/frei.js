// Figuren, die man sich über die ewige Rangliste freispielt. Einmal frei, für immer frei, zumindest auf diesem Gerät
import { schluessel } from '../server/src/buch.js';
const S = (k) => (p) => p.s[k] || 0;
/** b: Figur, z: Ziel, w: Zahl aus dem Buch, ab: so viel braucht es, tun: Aufforderung im Editor */
export const FREI = [
  { b: 'krug', z: 'Zwei Partien überstanden', tun: 'Spiel zwei Partien fertig.', w: (p) => p.sp, ab: 2 }, { b: 'urne', z: 'Zehnmal gestorben', tun: 'Stirb zehnmal.', w: S('tode'), ab: 10 }, { b: 'kasten', z: 'Zweimal Letzter geworden', tun: 'Werde zweimal Letzter.', w: (p) => p.le, ab: 2 }, { b: 'jackpot', z: 'Vier Wetten gewonnen', tun: 'Gewinne vier Wetten, während du tot bist.', w: S('wettsieg'), ab: 4 },
  { b: 'sensi', z: 'Acht Opfer auf dem Gewissen', tun: 'Bring acht Leute um.', w: S('opfer'), ab: 8 }, { b: 'pokal', z: 'Zwei Partien gewonnen', tun: 'Gewinne zwei Partien.', w: (p) => p.si, ab: 2 }, { b: 'kakerlake', z: 'Eine ganze Partie überlebt', tun: 'Überleb eine Partie ab 16 Runden ohne einen einzigen Tod.', w: (p) => p.ohne, ab: 1 }, { b: 'popel', z: 'Fünf Partien gewonnen', tun: 'Gewinne fünf Partien.', w: (p) => p.si, ab: 5 },
];
export const freiVon = (p) => (p ? FREI.filter((f) => f.w(p) >= f.ab).map((f) => f.b) : []);
const TEST = new URLSearchParams(location.search).has('test'), KEY = TEST ? 'hf-frei-t' : 'hf-frei', da = new Set(); try { for (const b of JSON.parse(localStorage.getItem(KEY)) || []) if (FREI.some((f) => f.b === b)) da.add(b); } catch { /* egal */ }
export const frei = {
  hat: (b) => da.has(b) || !FREI.some((f) => f.b === b), get zahl() { return da.size; },
  /** Aus dem Buch übernehmen, was diese Person schon geschafft hat. Liefert die neu freigespielten */
  merke(b, name) { const neu = freiVon(b?.p?.[schluessel(name)]).filter((x) => !da.has(x)); if (neu.length) { neu.forEach((x) => da.add(x)); try { localStorage.setItem(KEY, JSON.stringify([...da])); } catch { /* egal */ } } return neu; },
};
