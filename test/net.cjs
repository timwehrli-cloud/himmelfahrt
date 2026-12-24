// Mehrspieler-Test: 1 Host und 2 Handys. Braucht `npx peerjs --host 127.0.0.1 --port 9000 --path /` und `npm run dev`.
const { launch } = require('./shot.cjs'); const mode = process.argv[2] || 'online', out = process.argv[3] || '/tmp';
(async () => {
  const b = await launch(), U = 'http://localhost:5173/?test&peer=127.0.0.1:9000', bad = [];
  const open = async (n, o, hash = '') => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', (e) => bad.push(n + ': ' + e.stack.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && bad.push(n + ' C: ' + m.text().slice(0, 200))); await p.addInitScript(() => { window.__norender = true; }); await p.goto(U + hash); await p.waitForSelector('body[data-ready]', { timeout: 90000 }); return p; };
  const shot = async (p, n) => { await p.evaluate(() => { if (hf.scene === 'arena' || hf.board.camMode !== 'free') hf.eng.snapCam(); hf.frame(performance.now(), true); }); await p.screenshot({ path: `${out}/s_${n}.png` }); };
  const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, H = await open('Host', { viewport: { width: 1280, height: 720 } });
  await H.fill('.nm', 'Tim'); await H.click('.new'); await H.waitForSelector('.code-big', { timeout: 15000 }); const code = await H.textContent('.code-big'); console.log('Raum', code);
  if (mode === 'stage') { await H.click('[data-k=mode] [data-v=stage]'); }
  const A = await open('A', phone, '#' + code), B = await open('B', phone, '#' + code);
  for (const [p, n] of [[A, 'Anna'], [B, 'Beat']]) { await p.fill('.nm', n); if (n === 'Anna') await shot(p, mode + '_titel'); await p.click('.join .btn'); await p.waitForSelector('#lobby', { timeout: 20000 }); }
  await A.waitForTimeout(400); await A.click('.edit'); await A.waitForTimeout(1500); await shot(A, mode + '_editor'); await A.click('.grid [data-k=v][data-v="4"]'); await A.click('.mnav [data-tab=h]'); await A.click('.grid [data-v=pylon]'); await A.waitForTimeout(300); await A.click('.ok'); console.log('Annas Figur beim Host:', await H.evaluate(() => { const l = hf.G.people.find((p) => p.name === 'Anna').look; return l.b + ' ' + l.h; })); await H.click('[data-k=rounds] [data-v="5"]'); for (let i = 0; i < (+process.argv[4] || 1); i++) await H.click('.bot'); await H.waitForTimeout(600); await shot(H, mode + '_lobby'); await shot(A, mode + '_alobby');
  await H.click('.go'); const t0 = Date.now(), done = {};
  while (Date.now() - t0 < 330000 && !(done.mini && done.res && done.re)) {
    for (const [p, n] of [[A, 'a'], [B, 'b'], [H, 'h']]) {
      const s = await p.evaluate(() => ({ ask: !!document.querySelector('#ask .opt'), rdy: !!document.querySelector('.rdy:not(:disabled)'), mini: !!document.querySelector('#pad') || !!document.querySelector('#mh'), res: !!document.querySelector('.rk') && !document.querySelector('#mi') }));
      if (s.ask) { if (n === 'a' && !done.ask) { await p.waitForTimeout(500); await shot(p, mode + '_frage'); done.ask = 1; } await p.click('#ask .opt:not(:disabled)', { timeout: 1500 }).catch(() => {}); }
      if (s.rdy) { if (n === 'a' && !done.rdy) { await p.waitForTimeout(900); await shot(p, mode + '_bereit'); done.rdy = 1; } await p.click('.rdy', { timeout: 1500 }).catch(() => {}); }
      if (n === 'a' && s.mini && !done.mini) { await p.waitForTimeout(4600); const box = await p.locator('#act').boundingBox({ timeout: 600 }).catch(() => null); if (box) await p.touchscreen.tap(box.x + 50, box.y + 50); await shot(p, mode + '_mini'); await shot(H, mode + '_hmini'); done.mini = 1; console.log('Minispiel', await H.evaluate(() => hf.G.mini), 'Eingabe', await H.evaluate(() => JSON.stringify(Object.entries(hf.host.inputs).map(([k, v]) => [k.slice(0, 4), v.n])))); }
      if (n === 'a' && done.mini && s.res && !done.res) { await p.waitForTimeout(800); await shot(p, mode + '_res'); done.res = 1; }
    }
    if (done.res && !done.re) { await H.waitForTimeout(6000); await A.reload(); await A.waitForSelector('body[data-ready]', { timeout: 60000 }); console.log('A weg:', await H.evaluate(() => hf.G.people.filter((p) => !p.npc).map((p) => p.name + (p.on ? '' : ' offline') + (p.bot ? ' Bot' : '')).join(', '))); await A.fill('.nm', 'Anna'); await A.click('.join .btn'); await A.waitForFunction(() => document.querySelector('#hud,#ctl'), { timeout: 20000 }); await A.waitForTimeout(2500); await shot(A, mode + '_zurueck'); console.log('A zurück:', await H.evaluate(() => hf.G.people.filter((p) => !p.npc).map((p) => p.name + (p.on ? '' : ' offline') + (p.bot ? ' Bot' : '')).join(', '))); done.re = 1; }
    await H.waitForTimeout(120);
  }
  const st = await Promise.all([H, A, B].map((p) => p.evaluate(() => JSON.stringify(hf.G.players.map((x) => [x.name, x.coins, x.hp, x.pos]))))); console.log(st.join('\n')); console.log(JSON.stringify(done), bad.length ? [...new Set(bad)].slice(0, 6).join('\n') : 'keine Fehler'); await b.close();
})().catch((e) => { console.log('ABBRUCH', e.message); process.exit(1); });
