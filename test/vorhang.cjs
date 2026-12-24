// Blutvorhang im echten Ablauf: deckt er beim Wechsel, läuft er danach ganz ab, bleibt er beim Abbruch nicht hängen? Dazu die Tonregler
const { launch } = require('./shot.cjs'); const U = process.env.U || 'http://localhost:5173/';
(async () => {
  const b = await launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }), bad = []; p.on('pageerror', (e) => bad.push(e.stack.slice(0, 300)));
  await p.addInitScript(() => { window.__norender = true; }); await p.goto(U + '?test&peer=localhost:9999'); await p.waitForSelector('body[data-ready]', { timeout: 90000 });
  await p.fill('.nm', 'Tim'); await p.click('.new'); await p.evaluate(() => { for (let i = 0; i < 2; i++) hf.cb.bot(); const h = hf.host; h.G.phase = 'board'; h.units(); hf.ui.frame(false, true); hf.ui.hud(h.G); });
  const dicht = () => p.evaluate(() => { const B = hf.ui.blut, g = B.gl; B.bild((performance.now() - B.t0) / 1000, B.t1 ? (performance.now() - B.t1) / 1000 : -1); const W = B.cv.width, H = B.cv.height, a = new Uint8Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); let m = 255, s = 0; for (let i = 3; i < a.length; i += 4) { m = Math.min(m, a[i]); s += a[i]; } return [m, Math.round(s / (W * H))]; });
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => hf.ui.curtain(true)); const [m] = await dicht(); if (m < 253) bad.push('Vorhang deckt nicht ganz: ' + m); await p.evaluate(() => hf.ui.curtain(false)); await p.waitForTimeout(1500); const [, s] = await dicht(); if (s > 90) bad.push('läuft nicht ab: ' + s);
    await p.waitForFunction(() => !hf.ui.blut.on, null, { timeout: 8000 }); if (await p.evaluate(() => hf.ui.blut.cv.style.display !== 'none')) bad.push('Leinwand bleibt stehen');
  }
  p.evaluate(() => { hf.ui.curtain(true); }); await p.waitForTimeout(300); await p.evaluate(() => hf.cb.lobby()); await p.waitForFunction(() => !hf.ui.blut.on, null, { timeout: 8000 }).catch(() => bad.push('Vorhang hängt nach dem Abbruch'));
  // Ton: alte Einstellung übernehmen, Regler wirkt, bleibt nach dem Neuladen
  await p.evaluate(() => localStorage.setItem('hf-audio', JSON.stringify({ sfx: true, music: false, voice: false }))); await p.reload(); await p.waitForSelector('body[data-ready]', { timeout: 90000 }); await p.click('.tonb');
  const v = await p.evaluate(() => [...document.querySelectorAll('.tr')].map((r) => r.dataset.k + ':' + r.querySelector('output').textContent).join(' ')); if (v !== 'alles:80 musik:aus spiel:80 blut:80 emo:80 ui:80 tod:aus') bad.push('alte Einstellung falsch gelesen: ' + v);
  await p.click('.tr[data-k=musik] .tb'); await p.click('.tr[data-k=blut] .tb'); await p.click('.tr[data-k=alles] .tb'); if (!(await p.evaluate(() => document.querySelector('.tonb').classList.contains('aus')))) bad.push('Knopf zeigt stumm nicht an');
  await p.reload(); await p.waitForSelector('body[data-ready]', { timeout: 90000 }); await p.click('.tonb'); const w = await p.evaluate(() => [...document.querySelectorAll('.tr')].map((r) => r.dataset.k + ':' + r.querySelector('output').textContent).join(' ')); if (w !== 'alles:aus musik:80 spiel:80 blut:aus emo:80 ui:80 tod:aus') bad.push('nicht gespeichert: ' + w);
  await p.keyboard.press('Escape'); if (await p.$('#ton')) bad.push('Escape schliesst nicht'); console.log(bad.length ? bad.join('\n') : 'keine Fehler'); await b.close(); process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.log('ABBRUCH', e.message.slice(0, 500)); process.exit(1); });
