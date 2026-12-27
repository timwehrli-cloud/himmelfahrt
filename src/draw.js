// Der Schicksalsautomat: zieht vor jedem Minispiel Spiel, Modus und Teams. Dazu die Aufstellung im Erklärfenster
import { MINIS, MODES } from './data.js'; import { snd } from './audio.js'; import { colors } from './view/arena.js';
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }, esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Gruppen für die Anzeige: [{ name, col, ids, boss }] */
export function groups(ui, ids, mm) {
  const C = colors(ids, mm, ui.S.people), by = (t) => ids.filter((_, i) => mm.tm[i] === t), T = [...new Set(mm.tm)].sort((a, b) => a - b);
  if (mm.mode === 'boss') return [{ name: 'Boss', col: '#e2330f', ids: [ids[mm.boss]], boss: 1 }, { name: 'Alle anderen', col: '#e9b949', ids: ids.filter((_, i) => i !== mm.boss) }];
  if (mm.mode === 'seiten') return T.map((t, i) => ({ name: i ? 'Hölle' : 'Himmel', col: i ? '#e8283f' : '#ffd35a', ids: by(t) })); if (mm.mode === 'duo') return T.map((t) => ({ name: '', col: C[ids.indexOf(by(t)[0])], ids: by(t) })); return [];
}
export function lineup(ui, ids, mm) { const G = groups(ui, ids, mm); if (!G.length) return ''; const f = (id) => { const p = ui.H(id); return p ? `<span class="av ${id === ui.me ? 'me' : ''}" title="${esc(p.name)}">${ui.face(p)}</span>` : ''; }; return `<div class="lu lu-${mm.mode}">${G.map((g, i) => `${i && mm.mode !== 'duo' ? '<em>gegen</em>' : ''}<div class="lg ${g.boss ? 'bo' : ''}" style="--pc:${g.col}"><div>${g.ids.map(f).join('')}</div>${g.name ? `<b>${g.boss ? esc(ui.H(g.ids[0])?.name) : g.name}</b>` : ''}</div>`).join('')}</div>`; }
/** Ein Satz dazu, was die Auslosung für mich bedeutet */
export function role(ui, ids, mm) {
  const i = ids.indexOf(ui.me), nm = (id) => ui.H(id)?.name || ''; if (mm.mode === 'boss') return i === mm.boss ? 'Du bist der Boss' : i < 0 ? `${nm(ids[mm.boss])} ist der Boss. Dein Team schaut zu` : `${nm(ids[mm.boss])} ist der Boss`; if (i < 0) return MODES[mm.mode].name; const m = ids.filter((id, k) => k !== i && mm.tm[k] === mm.tm[i]).map(nm);
  if (mm.mode === 'duo') return m.length ? `Du spielst mit ${m.join(' und ')}` : 'Du spielst allein'; if (mm.mode === 'seiten') return groups(ui, ids, mm)[0].ids.includes(ui.me) ? 'Du kämpfst für den Himmel' : 'Du kämpfst für die Hölle'; return MODES.ffa.name;
}
export async function wahl(ui, e, wait) {
  const mm = { mode: e.mode, tm: e.tm, boss: e.boss }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ui.ctl) { const m = ui.cEl?.querySelector('.mid'); if (!m) return; m.innerHTML = `<b>${e.fest ? 'Gleich geht es los' : 'Auslosung'}</b>Schau auf den Fernseher.`; setTimeout(() => { if (ui.S?.mini !== e.id || !m.isConnected) return; m.innerHTML = `<b>${esc(role(ui, e.ids, mm))}</b>${MINIS[e.id].name}`; navigator.vibrate?.(e.ids[e.boss] === ui.me ? [120, 60, 120, 60, 300] : 90); }, e.fest ? 2200 : 4000); return; }
  ui.chat?.toggle(false); ui.map?.toggle(false); ui.bag?.toggle(false); ui.wheelClose?.(); const list = [...e.reel.slice(0, e.fest ? 3 : 99), e.id], K = list.length - 1, cell = (id) => `<div class="wc">${ui.img(MINIS[id].ic)}<b>${MINIS[id].name}</b></div>`;
  const w = el(`<div id="wahl"><div class="wm"><div class="wk" aria-hidden="true">${ui.img('halo')}${ui.img('horn')}</div><h2>${e.fest ? 'Ihr habt es so gewollt' : 'Das Schicksal zieht'}</h2><div class="wf"><div class="wr">${list.map(cell).join('')}${cell(e.reel[0])}</div><i></i></div><div class="wo">${Object.entries(MODES).map(([k, m]) => `<span data-k="${k}">${m.name}</span>`).join('')}</div><div class="ww"></div></div><div class="wa" aria-hidden="true"><u></u></div></div>`);
  ui.game.append(w); ui.hudEl?.classList.add('hide'); ui.closeWahl = () => { w.remove(); ui.closeWahl = null; }; const q = (s) => w.querySelector(s), r = q('.wr'); await wait(320); w.classList.add('go'); snd('grab');
  // Walze: läuft schnell an, wird langsamer und rastet mit einem kleinen Überschwung ein
  const D = calm ? 300 : e.fest ? 700 : 2500, h = (y) => `translateY(calc(var(--c) * ${-y}))`; let last = 0; const f = (t) => { const k = 1 - (1 - t) ** 3.2; return k * K + Math.sin(Math.min(1, Math.max(0, (t - 0.86) / 0.14)) * Math.PI) * 0.16; }; const t0 = performance.now();
  await new Promise((ok) => { let done = false; const fin = () => { if (!done) { done = true; r.style.transform = h(K); ok(); } }; const st = () => { if (done || !w.isConnected) return fin(); const t = Math.min(1, (performance.now() - t0) / D), y = f(t); r.style.transform = h(y); if (Math.floor(y + 0.5) !== last) { last = Math.floor(y + 0.5); snd('tick'); } if (t < 1) requestAnimationFrame(st); else fin(); }; requestAnimationFrame(st); setTimeout(fin, D + 250); });
  w.classList.add('z-' + MINIS[e.id].zone, 'hit'); r.children[K].classList.add('on'); snd(MINIS[e.id].zone === 'himmel' ? 'choir' : 'evil'); await wait(260);
  // Modus: das Licht springt herum und bleibt stehen
  const M = [...w.querySelectorAll('.wo span')], g = M.findIndex((x) => x.dataset.k === e.mode), n = calm ? 1 : 5 + g; for (let i = 0; i < n; i++) { const j = (g - n + 1 + i + M.length * 4) % M.length; M.forEach((x, k) => x.classList.toggle('on', k === j)); snd('tick'); await wait(55 + i * 16); } M[g].classList.add('fix'); snd('stamp'); await wait(240);
  const box = q('.ww');
  if (e.mode === 'boss' && !calm) { const A = e.ids.map((id) => ui.H(id)).filter(Boolean); box.innerHTML = `<div class="wh">${A.map((p) => `<span class="av" style="--pc:${p.col}">${ui.face(p)}</span>`).join('')}</div>`; const S = [...box.querySelectorAll('.av')], b = e.boss, m = Math.max(7, Math.min(14, S.length * 2)); for (let i = 0; i < m; i++) { const j = i === m - 1 ? b : (b + 1 + ((i * 5 + 3) % Math.max(1, S.length - 1))) % S.length; S.forEach((x, k) => x.classList.toggle('on', k === j)); snd('tick'); await wait(45 + i * i * 1.5); } S[b].classList.add('fix'); snd('doom'); await wait(500); }
  box.innerHTML = lineup(ui, e.ids, mm) + `<p class="wt">${esc(role(ui, e.ids, mm))}</p>`; if (e.mode !== 'boss') snd('ding'); await wait(e.mode === 'ffa' ? 750 : 1500);
}
