// Tafel der Zeitmaschine: Zählwerk, Regler, Hebel. Wird in Tafel (panel.js) eingehängt
import { EREIGNISSE } from './ereignisse.js'; import { akte, BLOCK } from './sim7.js'; import { BERUFE, TODE, WEISUNGEN } from './amt.js'; import { hash } from './sim3.js'; import { snd, speak } from './audio.js';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), $ = (s, p) => p.querySelector(s), vib = (v) => navigator.vibrate?.(v), jetzt = () => performance.now(), Z = '0123456789?';
export const KART4 = { zeit: 'zeit', amt: 'solo' };
/** Jahr zum Lesen, zum Beispiel 1814 oder 218 v. Chr. */
export const jahr = (v) => (v > 0 ? String(v) : `${1 - v} v. Chr.`);
const weg = (v, r) => (v === r ? 'Volltreffer' : `${Math.abs(v - r)} ${Math.abs(v - r) === 1 ? 'Jahr' : 'Jahre'} zu ${v < r ? 'früh' : 'spät'}`);
export const tafel4 = {
  /** Zählwerk stellen. null zeigt Fragezeichen */
  zeiger(v) { if (v === this.zv) return; this.zv = v; const t = v === null ? '????' : String(v > 0 ? v : 1 - v).padStart(4, '0'); this.W.forEach((w, i) => w.style.setProperty('--z', Z.indexOf(t[i]))); this.vc.classList.toggle('vor', v !== null && v <= 0); },
  up_zeit(x, n) {
    const E = EREIGNISSE[x.q], [lo, hi] = x.o, k = x.n + '|' + x.s, ich = this.me >= 0, ctl = this.ui.ctl; if (!E) return;
    if (k !== this.key0) {
      const neu = !this.key0.startsWith(x.n + '|'); this.key0 = k;
      if (neu) {
        this.v = this.roll = null; this.zu = false; this.zv = undefined; this.lauf(0);
        this.body.innerHTML = this.kopf(x, esc(E[0])) + `<div class="zm"><div class="zw"><span class="zr">${('<i><u>' + [...Z].map((c) => `<b>${c}</b>`).join('') + '</u></i>').repeat(4)}</span><em>v. Chr.</em></div><div class="zd"><div class="rs"><button type="button" class="m" aria-label="Früher">−</button><input type="range" aria-label="Jahr" min="${lo}" max="${hi}" step="1" value="${Math.round((lo + hi) / 2)}" ${ich ? '' : 'disabled'}><button type="button" class="p" aria-label="Später">+</button></div><div class="lh"><span>${jahr(lo)}</span><span>${jahr(hi)}</span></div>${ich ? '<button type="button" class="btn red zl">Abreisen</button>' : ''}</div><div class="zf"></div></div>`;
        this.W = [...this.body.querySelectorAll('.zw u')]; this.vc = $('.zw em', this.body); this.r = $('input', this.body); this.zeiger(null); this.r.oninput = () => this.jahrStell(+this.r.value);
        for (const [c, s] of [['.m', -1], ['.p', 1]]) { const b = $(c, this.body); b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* egal */ } this.lauf(s); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => this.lauf(0); } const L = $('.zl', this.body); if (L) L.onclick = () => this.reise();
      }
      this.el.classList.toggle('wart', x.s === 2); if (x.s === 2 && !ctl) speak(E[0]); if (x.s !== 0) { this.r.disabled = true; this.lauf(0); } else if (ich && !this.zu) this.r.disabled = false;
      if (x.s === 1) { this.roll = { a: lo, z: x.r, t: jetzt() }; this.fk = ''; if (x.g) this.roll.t -= 9e3; }
    }
    // Knopf gedrückt halten: erst ein Jahr, dann immer schneller
    if (this.hz && x.s === 0) { const d = n - this.hz.t; if (d > 380 && n - this.hz.l > 55) { this.hz.l = n; this.jahrStell(+this.r.value + this.hz.s * (1 + Math.floor((d - 380) / 450) ** 2)); } }
    if (x.s === 0 && ich && !this.zu) { const K = this.ui.cb.keys || {}, d = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0); if (d !== (this.kd || 0)) { this.kd = d; this.lauf(d); } }
    if (x.s === 3) { if (n - (this.zt || 0) > 70) { this.zt = n; this.zeiger(1000 + Math.floor(Math.random() * 9000)); } this.vc.classList.toggle('vor', false); }
    if (x.s === 1 && this.roll) { const u = Math.min(1, (jetzt() - this.roll.t) / 1500), q = 1 - (1 - u) ** 3; this.zeiger(Math.round(this.roll.a + (this.roll.z - this.roll.a) * q)); if (u < 1 && !ctl && n - (this.tk || 0) > 90) { this.tk = n; snd('tick'); } if (u === 1) { this.roll = null; this.ziel(x, E); } }
    if (x.s === 0 || x.s === 3) { const f = x.a.join(''); if (f !== this.fk) { this.fk = f; if (!ctl) $('.zf', this.body).innerHTML = this.ids.map((_, i) => `<span class="${x.a[i] === 2 ? 'ab' : ''}">${this.face(i)}</span>`).join(''); } }
  },
  lauf(s) { if (!s) { this.hz = null; return; } if (this.zu || this.x?.s !== 0) return; this.jahrStell(+this.r.value + s); this.hz = { s, t: performance.now(), l: 0 }; },
  jahrStell(v) { if (this.me < 0 || this.zu || this.x?.s !== 0) return; this.r.value = v; v = +this.r.value; if (v === this.v) return; this.v = v; this.zeiger(v); this.send(v); },
  reise() { if (this.me < 0 || this.zu || this.x?.s !== 0) return; const v = +this.r.value; this.v = v; this.zeiger(v); this.zu = true; this.lauf(0); this.r.disabled = true; this.send(v + 0.5); snd('stamp'); vib([30, 40, 90]); const L = $('.zl', this.body); L.textContent = 'Unterwegs'; L.disabled = true; this.el.classList.add('fort'); },
  /** Angekommen: Wer war wie weit weg, und was steckt dahinter */
  ziel(x, E) {
    this.el.classList.remove('fort'); const r = x.r, ab = (v) => (v === null ? 1e9 : Math.abs(v - r)), L = x.a.map((v, i) => [v, i]).sort((a, b) => ab(a[0]) - ab(b[0])), m = L.find((q) => q[1] === this.me); let T = L.slice(0, 5); if (this.ui.ctl) T = m ? [m] : []; else if (m && !T.includes(m)) T[4] = m; if (!this.ui.ctl) snd('gong');
    $('.zd', this.body).innerHTML = `<p class="zn">${esc(E[2])}</p>`;
    $('.zf', this.body).innerHTML = `<ol>${T.map(([v, i]) => { const pl = L.findIndex((q) => ab(q[0]) === ab(v)) + 1; return `<li class="${pl === 1 && v !== null ? 'eins' : ''}"><b>${pl}.</b>${this.face(i)}<span><strong>${v === null ? 'verschlafen' : jahr(v)}</strong>${v === null ? 'gar nicht abgereist' : weg(v, r)}</span></li>`; }).join('')}</ol>`; if (m && this.ui.ctl) vib(m === L[0] && m[0] !== null ? [40, 50, 40, 50, 160] : 60);
  },
  key6(e) { if (this.k === 'zeit' && e.key === 'Enter') { this.reise(); return true; } if (this.id === 'amt' && /^(Arrow(Left|Right)|[ad])$/i.test(e.key)) { if (!e.repeat) this.loes(/left|^a$/i.test(e.key) ? 0 : 1); return true; } return false; },
  // ---------- Bürokratie der Unterwelt: eine Akte nach der andern ----------
  akteS(n) {
    const A = akte(this.q, n), w = A.m === 'w' ? 1 : 0, W = A.w < 0 ? null : WEISUNGEN[A.w], neu = W && n % BLOCK === 0, c = ['#dff0ff', '#ffe9c8', '#e8dcff', '#d8f4dc'][n % 4]; this.rr = A.r; if (neu) { snd('stamp'); vib([40, 40, 40]); }
    return `<p class="wei ${neu ? 'neu' : ''}"><b>${W ? `Weisung ${7 + Math.floor(hash(this.q + A.w) * 80)}${'abc'[A.w % 3]}` : 'Dienstvorschrift'}</b>${esc(W ? W.t : 'Gutes in den Himmel, Böses in die Hölle.')}</p><div class="ak"><svg viewBox="0 0 60 70" aria-hidden="true"><path d="M8 66V30C8 14 18 6 30 6s22 8 22 24v36l-7-6-7 6-8-6-8 6-7-6z" fill="${c}" stroke="#2a1216" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="28" r="3.500" fill="#2a1216"/><circle cx="38" cy="28" r="3.500" fill="#2a1216"/><path d="M24 40c4-4 8-4 12 0" fill="none" stroke="#2a1216" stroke-width="3" stroke-linecap="round"/></svg><div><h4>${esc(A.name)}, ${A.alter}</h4><dl><dt>Beruf</dt><dd>${esc(BERUFE[A.beruf][w])}</dd><dt>Gestorben an</dt><dd>${esc(TODE[A.tod])}</dd></dl></div><p>${esc(A.tat)}</p></div><div class="ur"><button type="button" data-i="0">Himmel</button><button type="button" data-i="1">Hölle</button></div>`;
  },
};
