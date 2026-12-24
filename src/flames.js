// Die Hölle am unteren Bildrand: ein kleiner Feuer-Shader hinter der Oberfläche
export function flames(cv, once) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!once }); if (!gl) return { set() {} };
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 u;uniform float t,asp;
    float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}
    void main(){vec2 q=vec2(u.x*asp*1.5,u.y*1.6);float w=fb(q*1.2+vec2(0.,-t*.5));float f=fb(vec2(q.x*1.9+w*.9,q.y*1.35-t*1.15));float y=u.y;float tong=.3+.55*fb(vec2(q.x*.9+4.,t*.28));float d=f*1.25+tong*.55-y*1.55;float a=smoothstep(.3,.72,d);
    vec3 c=mix(vec3(.42,.02,.02),vec3(.93,.16,.03),smoothstep(.34,.58,d));c=mix(c,vec3(1.,.5,.08),smoothstep(.52,.78,d));c=mix(c,vec3(1.,.86,.42),smoothstep(.78,1.08,d));
    vec2 g=vec2(u.x*asp*16.,u.y*9.-t*1.5);vec2 gi=floor(g);float r=h(gi);vec2 gf=fract(g)-.5-vec2(sin(t*2.+r*40.)*.28,(r-.5)*.5);float sp=step(.93,r)*smoothstep(.11,.0,length(gf))*(1.-y);c+=vec3(1.,.55,.15)*sp*2.;a=max(a*(1.-smoothstep(.62,1.,y)),sp);gl_FragColor=vec4(c*a,a);}`));
  gl.linkProgram(p); gl.useProgram(p); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(gl.getAttribLocation(p, 'a'));
  const T = gl.getUniformLocation(p, 't'), A = gl.getUniformLocation(p, 'asp'); let on = true, last = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = (now) => { const w = cv.clientWidth, H = cv.clientHeight; if (!w || H < 8) return; const W = Math.max(60, Math.round(w / 2.6)), h = Math.max(20, Math.round(H / 2.6)); if (cv.width !== W || cv.height !== h) { cv.width = W; cv.height = h; } gl.viewport(0, 0, W, h); gl.uniform1f(T, (calm ? 7 : now / 1000) % 600); gl.uniform1f(A, w / H * 0.42); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const loop = (now) => { requestAnimationFrame(loop); if (!on || now - last < 32) return; last = now; if (!calm || last < 5000) draw(now); }; if (!once) requestAnimationFrame(loop);
  return { set(v) { on = v; }, draw, end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
/** Dasselbe Feuer als Bilderstreifen für die Spielerkarten: einmal gerechnet, danach nur noch verschoben */
export function flameSheet(N = 14, W = 240, H = 88) {
  try { const c = document.createElement('canvas'); Object.defineProperty(c, 'clientWidth', { value: W * 2.6 }); Object.defineProperty(c, 'clientHeight', { value: H * 2.6 }); const f = flames(c, true); if (!f.draw) return; const s = document.createElement('canvas'); s.width = W; s.height = H * N; const g = s.getContext('2d'); for (let i = 0; i < N; i++) { f.draw(3000 + i * 62); g.drawImage(c, 0, i * H, W, H); } f.end(); s.toBlob((b) => b && document.documentElement.style.setProperty('--flames', `url(${URL.createObjectURL(b)})`)); } catch { /* dann eben ohne Flammen */ }
}
