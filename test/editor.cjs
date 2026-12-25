// Figuren-Editor auf Handy (hoch und quer), iPad und Computer: Alles erreichbar, nichts abgeschnitten, Blättern und Merken klappt
const { launch } = require('./shot.cjs'); const U = process.env.U || 'http://localhost:5173/';
(async () => {
  const b = await launch(), bad = [];
  for (const [n, W, H] of [['klein', 320, 568], ['safari', 390, 664], ['hoch', 412, 915], ['quer', 844, 390], ['quer klein', 667, 375], ['ipad', 820, 1180], ['pc', 1280, 720]]) {
    const pc = n === 'pc', c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: !pc, isMobile: !pc }), p = await c.newPage(); p.on('pageerror', (e) => bad.push(n + ' ' + e.stack.slice(0, 300))); await p.addInitScript(() => { window.__norender = true; });
    await p.goto(U + '?test&peer=localhost:9999'); await p.waitForSelector('body[data-ready]', { timeout: 90000 }); await p.fill('.nm', 'Tim'); await p.click('.new'); await p.waitForSelector('.edit'); const tap = (s) => (pc ? p.click(s) : p.tap(s)); await tap('.edit'); await p.waitForTimeout(400);
    const pruef = (wo) => p.evaluate(([wo, pc]) => {
      const F = [], R = (e) => e.getBoundingClientRect(), vis = (e) => e.offsetParent !== null && R(e).width > 0, W = innerWidth, H = innerHeight, $ = (s) => [...document.querySelectorAll('#edit ' + s)].filter(vis);
      const B = [...$('.ok'), ...$('.pf'), ...$('.mnav button'), ...$('.msub button'), ...$('.rail button'), ...$('.row .btn')]; for (const e of B) { const r = R(e); if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) F.push('ausserhalb: ' + e.textContent + e.className); if (!pc && Math.min(r.width, r.height) < 40) F.push('zu klein: ' + e.textContent + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (e.scrollWidth > e.clientWidth + 2) F.push('Text läuft über: ' + e.textContent); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t !== e && !e.contains(t)) F.push('verdeckt: ' + e.textContent + e.className); }
      const g = document.querySelector('#edit .grid'); if (g.scrollWidth > g.clientWidth + 1) F.push('Raster zu breit'); if (R(g).height < 130) F.push('Raster zu niedrig: ' + Math.round(R(g).height)); if (!pc) { const k = document.querySelector('#edit .kopf'), o = document.querySelector('#edit .ok'), f = document.querySelector('#edit .frei'); for (const q of k.children) if (vis(q)) { const d = document.createRange(); d.selectNodeContents(q); const r = d.getBoundingClientRect(); if (r.right > R(o).left - 2 && r.bottom > R(o).top && r.top < R(o).bottom) F.push('Name unter «Fertig»'); } if (R(f).height < 95) F.push('Figur zu klein: ' + Math.round(R(f).height)); }
      return F.map((x) => wo + ': ' + x);
    }, [wo, pc]);
    for (const t of ['v', 'c', 'z', 'e', 'm', 'x', 'h', 'o', 'w', 'g', 'r']) {
      const s = pc ? `.rail .subs [data-tab=${t}]` : null; if (pc) { if (!(await p.locator(s).isVisible())) await p.click(`.rail .gr[data-tab=${{ e: 'e', m: 'e', x: 'e', h: 'h', o: 'h', w: 'h', g: 'h', r: 'r' }[t] || 'v'}]`); await p.click(s); } else { await tap(`.mnav [data-tab=${'vcz'.includes(t) ? 'v' : 'emx'.includes(t) ? 'e' : t === 'r' ? 'r' : 'h'}]`); if (t !== 'r') await tap(`.msub [data-tab=${t}]`); }
      await p.waitForTimeout(60); bad.push(...(await pruef(n + ' ' + t)));
    }
    // Einmal ganz durchblättern, dann eine Kachel antippen und merken
    await tap(pc ? '.rail .gr[data-tab=v]' : '.mnav [data-tab=v]'); const vor = await p.evaluate(() => hf.ui.L.b); const N = []; for (let i = 0; i < 58; i++) { await p.evaluate(() => document.querySelector('.pf.r').click()); N.push(await p.evaluate(() => hf.ui.L.b)); } if (new Set(N).size !== 58 || N.at(-1) !== vor) bad.push(n + ' Blättern: ' + new Set(N).size);
    await p.waitForTimeout(700); const sicht = await p.evaluate(() => { const g = document.querySelector('.grid').getBoundingClientRect(), k = document.querySelector('.grid [aria-pressed=true]')?.getBoundingClientRect(); return !!k && k.bottom > g.top + 20 && k.top < g.bottom - 20; }); if (!sicht) bad.push(n + ' gewählte Figur nicht im Bild');
    if (!pc) { await tap('.mnav [data-tab=h]'); await p.waitForTimeout(100); await tap('.grid [data-v=krone]'); await tap('.pf.r'); const h = await p.evaluate(() => [hf.ui.L.h, document.querySelector('.was').textContent]); if (h[0] === 'krone' || h[0] === 'ohne' || !h[1].startsWith('Hut: ')) bad.push(n + ' Hut: ' + h); }
    const L = await p.evaluate(() => JSON.stringify(hf.ui.L)); await tap('#edit .ok'); await p.waitForTimeout(300); if ((await p.evaluate(() => JSON.stringify(hf.G.people[0].look))) !== L) bad.push(n + ' Figur nicht übernommen'); if (await p.$('#edit')) bad.push(n + ' Editor bleibt offen'); await c.close();
  }
  console.log(bad.length ? [...new Set(bad)].slice(0, 40).join('\n') : 'keine Fehler'); await b.close(); process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.log('ABBRUCH', e.message.slice(0, 600)); process.exit(1); });
