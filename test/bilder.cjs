// Rechnet die Vorschaubilder und das Feuer der Oberfläche im Voraus, damit das Handy sie nur noch laden muss.
// Nach Änderungen an Figuren, Items oder Heiligenscheinen: npm run build && npm run bilder && npm run build
const { launch } = require('./shot.cjs'); const http = require('http'), fs = require('fs'), path = require('path');
const W = path.join(__dirname, '..'), Z = path.join(W, 'src/bilder'), typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const nur = process.argv[2]; // feuer: nur das Feuer
const webp = (u) => Buffer.from(u.split(',')[1], 'base64');
const FEUER = (N, W, H) => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }), p = gl.createProgram(), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); };
  sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}');
  // Jede Stelle mischt zwei Ausschnitte, damit der Streifen seitlich und in der Zeit nahtlos ist
  sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform float k,T,L;
    float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}
    vec2 feld(float x,float t){vec2 q=vec2(x*1.5,u.y*1.6);float w=fb(q*1.2+vec2(0.,-t*.5));return vec2(fb(vec2(q.x*1.9+w*.9,q.y*1.35-t*1.15)),fb(vec2(q.x*.9+4.,t*.28)));}
    vec2 mi(vec2 a,vec2 b,float s){return .47+(mix(a,b,s)-.47)/sqrt(s*s+(1.-s)*(1.-s));}
    vec2 zeit(float x){float s=smoothstep(.45,1.,k);return mi(feld(x,20.+k*T),feld(x,20.+k*T-T),s);}
    float funke(float x,float t){vec2 g=vec2(x*16.,u.y*9.-t*1.5),gi=floor(g);float r=h(gi);vec2 gf=fract(g)-.5-vec2(sin(t*2.+r*40.)*.28,(r-.5)*.5);return step(.93,r)*smoothstep(.13,.0,length(gf))*(1.-u.y);}
    void main(){float x=u.x*L;vec2 f=mi(zeit(x),zeit(x-L),smoothstep(.72,1.,u.x));float y=u.y,d=f.x*1.25+(.3+.55*f.y)*.55-y*1.55,a=smoothstep(.3,.72,d);
    vec3 c=mix(vec3(.42,.02,.02),vec3(.93,.16,.03),smoothstep(.34,.58,d));c=mix(c,vec3(1.,.5,.08),smoothstep(.52,.78,d));c=mix(c,vec3(1.,.86,.42),smoothstep(.78,1.08,d));
    float sp=max(funke(x,k*T)*(1.-smoothstep(.8,1.,k)),funke(x,k*T-T)*smoothstep(0.,.2,1.-k)*smoothstep(.6,.8,k))*smoothstep(0.,.04,u.x)*smoothstep(1.,.96,u.x);c+=vec3(1.,.55,.15)*sp*2.;a=max(a*(1.-smoothstep(.62,1.,y)),sp);gl_FragColor=vec4(c*a,a);}`);
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(p, n), s = document.createElement('canvas'), g = s.getContext('2d'); s.width = W; s.height = H * N; gl.uniform1f(U('L'), (W / H) * 0.42); gl.uniform1f(U('T'), N / 14); gl.viewport(0, 0, W, H);
  for (let i = 0; i < N; i++) { gl.uniform1f(U('k'), i / N); gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(c, 0, i * H); } return s.toDataURL('image/webp', 0.82);
};
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(W, 'dist', decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0); await new Promise((r) => srv.on('listening', r));
  const b = await launch(), p = await b.newPage({ viewport: { width: 600, height: 400 } }); p.on('pageerror', (e) => console.log('FEHLER', e.stack.slice(0, 400))); await p.addInitScript(() => { window.__norender = true; }); fs.mkdirSync(path.join(Z, 'figuren'), { recursive: true });
  await p.goto(`http://127.0.0.1:${srv.address().port}/?test&live&stufe=0&grafik=hoch&peer=localhost:9999`); await p.waitForSelector('body[data-ready]', { timeout: 200000 });
  const F = webp(await p.evaluate(`(${FEUER})(20,512,128)`)); fs.writeFileSync(path.join(Z, 'feuer.webp'), F); console.log('Feuer', (F.length / 1024).toFixed(0), 'KB');
  if (nur !== 'feuer') {
    await p.waitForFunction(() => window.hf.zeichenBild.size >= 18, null, { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(500);
    const um = async (L) => p.evaluate(async (L) => { const o = {}; for (const [k, u] of Object.entries(L)) { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); o[k] = c.toDataURL('image/webp', 0.8); } return o; }, L);
    const ic = await um(await p.evaluate(() => window.hf.ui.ic)), z = await p.evaluate(() => Object.fromEntries(window.hf.zeichenBild)), zu = await um(Object.fromEntries(Object.entries(z).map(([k, v]) => [k, v.u]))); for (const k in z) z[k].u = zu[k];
    fs.writeFileSync(path.join(Z, 'klein.json'), JSON.stringify({ ic, z })); console.log('Symbole', Object.keys(ic).length, 'Zeichen', Object.keys(z).length, (fs.statSync(path.join(Z, 'klein.json')).size / 1024).toFixed(0), 'KB');
    for (const f of fs.readdirSync(path.join(Z, 'figuren'))) fs.unlinkSync(path.join(Z, 'figuren', f)); const fig = await um(await p.evaluate(() => Object.fromEntries(window.hf.presets.map((q) => [q[2].b, window.hf.cb.face(window.hf.look(q[2]), 'v')])))); let s = 0;
    for (const k in fig) { const d = webp(fig[k]); s += d.length; fs.writeFileSync(path.join(Z, 'figuren', k + '.webp'), d); } console.log('Figuren', Object.keys(fig).length, (s / 1024).toFixed(0), 'KB');
  }
  await b.close(); srv.close();
})().catch((e) => { console.log('ABBRUCH', e.message.slice(0, 900)); process.exit(1); });
