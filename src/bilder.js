// Vorgerechnete Bilder (npm run bilder): Symbole, Hörner und Heiligenscheine, die Figuren im Editor und das Feuer am unteren Rand.
// Fehlt eines, rechnet das Spiel es selbst
import klein from './bilder/klein.json?url'; import blatt from './bilder/feuer.webp'; import { PRESETS, cleanLook } from './look.js';
const FIG = import.meta.glob('./bilder/figuren/*.webp', { eager: true, query: '?url', import: 'default' }), live = new URLSearchParams(location.search).has('live');
export const holeKlein = () => (live ? Promise.resolve({}) : fetch(klein).then((r) => r.json()).catch(() => ({})));
/** Bild einer Figur im Originalzustand, passend zum Schlüssel in main.js */
export const FERTIG = new Map(live ? [] : PRESETS.map((p) => [JSON.stringify(cleanLook(p[2])) + 'v', FIG[`./bilder/figuren/${p[2].b}.webp`]]).filter((x) => x[1]));
const N = 20; // so viele Bilder stehen im Feuerstreifen untereinander
/** Die Hölle am unteren Bildrand: kopiert rund vierzehnmal pro Sekunde ein kleines Bild, statt jeden Punkt neu zu rechnen */
export class Feuer {
  constructor(cv) {
    this.cv = cv; this.g = cv.getContext('2d'); this.im = new Image(); this.im.src = blatt; document.documentElement.style.setProperty('--flames', `url("${new URL(blatt, location.href).href}")`); this.w = this.h = this.n = this.t = 0; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    new ResizeObserver(([e]) => { this.w = e.contentRect.width; this.h = e.contentRect.height; if (this.still) this.t = -1e9; }).observe(cv);
  }
  tick(t) {
    if (t - this.t < (this.still ? 1e9 : 68) || this.h < 8 || !this.im.naturalWidth) return; this.t = t; const { cv, g, im } = this, W = Math.round(this.w / 2), H = Math.round(this.h / 2), b = im.naturalWidth, h = im.naturalHeight / N, B = Math.max(40, Math.round((H * b) / h)), i = this.n++ % N, j = (i + 9) % N;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } else g.clearRect(0, 0, W, H); for (let x = -B * 0.37; x < W; x += B * 1.32) g.drawImage(im, 0, j * h, b, h, x, H * 0.12, B * 1.32, H * 0.88); for (let x = 0; x < W; x += B) g.drawImage(im, 0, i * h, b, h, x, 0, B, H);
  }
}
