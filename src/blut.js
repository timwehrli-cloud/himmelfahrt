// Der Blutvorhang beim Szenenwechsel. Ein kleiner Shader rechnet die Dicke des Blutes an jeder Stelle:
// erst klatscht es an die Scheibe, dann läuft es in Bahnen herunter, bis alles zu ist, und fliesst am Ende wieder ab.
const VS = 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 u;uniform float asp,c,d,sd,px,sirup,hi;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h1(i+sd),h1(i+1.+sd),f);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k,m=max(a,b);return m+h*h*k*.25*smoothstep(0.,.35,m);}
float kap(vec2 q,float r){return sqrt(max(0.,1.-dot(q,q)/(r*r)));}
// Wie weit das Blut in dieser Spalte schon gelaufen ist (0 oben, 1 unten)
float weit(float x){float t=max(0.,c-.08-.2*n1(x*1.7+3.));return -.1+t*t*(1.25+.85*n1(x*2.9))+t*.42;}
// Ein Lauf: Bahn, die sich hinter dem dicken Tropfen verjüngt
float lauf(vec2 p,float w,float off,float vor){float i=floor(p.x/w+off),r=h1(i*7.3+off*31.+sd*3.),xc=(i+.5-off+(r-.5)*.5)*w;
  float kopf=weit(xc)+vor*pow(h1(i*3.1+off*17.+sd),1.6)*smoothstep(.12,.8,c),dy=kopf-p.y,b=w*(.17+.19*h1(i*5.7+sd));
  float dx=p.x-xc-sin(p.y*7.+i*2.3)*w*.06,hals=b*(.5+.5*exp(-max(dy,0.)*max(dy,0.)*160.)+.45*smoothstep(.1,.42,dy));
  return sqrt(max(0.,max((1.-dx*dx/(hals*hals))*step(0.,dy)*.75,1.-(dx*dx+dy*dy*(dy>0.?.25:1.))/(b*b))))*.95;}
// Spritzer an der Scheibe: ein runder Fleck mit Zungen, Nebentropfen und einem Lauf nach unten
float klecks(vec2 p){float m=0.;for(int k=0;k<6;k++){float f=float(k),t=c-f*.05;if(t<0.)continue;vec2 z=vec2((f+.15+.7*h1(f*3.7+sd*5.))/6.*asp,.1+.72*h1(f*9.1+sd*2.));float r=(.04+.075*h1(f*5.3+sd))*(1.-exp(-t*24.));vec2 q=p-z;q.y-=max(0.,t-.12)*.05;if(dot(q,q)>.2&&abs(q.x)>.06)continue;
  float w=atan(q.y,q.x),l=length(q),o=f*2.1+sd,z1=r*(.8+.09*sin(w*2.+o)+.07*sin(w*3.-o*1.7)+.05*sin(w*7.+o*2.)+.34*pow(.5+.5*sin(w*5.+o*3.+sin(w*2.+o)*1.6),9.));l/=z1;l*=l;m=max(m,sqrt(max(0.,1.-l*l))*.8);
  for(int j=0;j<5;j++){float g=float(j),aa=g*1.257+h1(f*4.+g*9.+sd)*1.1,ab=r*(1.25+1.25*h1(f*8.+g*3.+sd));vec2 e=vec2(cos(aa),sin(aa)),v=q-e*ab;v=vec2(dot(v,e)*.6,dot(v,vec2(-e.y,e.x)));m=max(m,kap(v,r*(.09+.16*h1(f*6.+g*5.+sd)))*.6);}
  float nas=.008+.011*h1(f*2.2+sd),len=max(0.,t-.1)*(.16+.5*h1(f*6.1+sd)),dx=q.x-(h1(f*8.8)-.5)*r*.6,dy=len-q.y;m=smx(m,sqrt(max(0.,max((1.-dx*dx/(nas*nas*.5))*step(0.,dy)*step(0.,q.y)*.6,1.-(dx*dx+dy*dy*(dy>0.?.3:1.))/(nas*nas*1.5))))*.75*step(.001,len),.12);}return m;}
// Strömung auf der Fläche: Wellen, die übereinander nach unten rollen
float strom(vec2 p,float z){vec2 q=vec2(p.x*3.4,p.y*1.5-z*1.35);q.x+=.75*n2(vec2(p.x*2.2,p.y*2.-z*.8)+sd)+.25*sin(p.y*4.-z*2.+sd);float a=n2(q),b=n2(vec2(q.x*2.7+3.,p.y*3.4-z*2.7)),e=n2(vec2(q.x*6.1,p.y*6.5-z*3.6+9.));return a*.62+b*.27+e*.11;}
float dicke(vec2 p){
  float fr=weit(p.x)-p.y,H=sqrt(1.-exp(-max(fr,0.)*13.))*(.74+.5*exp(-max(fr,0.)*5.));
  if(c<1.5){float ff=max(fr,0.),f=exp(-ff*ff*60.);H=smx(H,lauf(p,.127,0.,.46)*f,.18);H=smx(H,lauf(p,.073,.37,.25)*f,.12);if(c<1.2)H=smx(H,klecks(p)*(.35+.65*f),.1);}
  float z=c+max(d,0.)*.9,s=strom(p,z);H*=.55+s*.95;
  if(d>=0.){
    // Abfliessen: oben reisst der Film auf, es bleiben Rinnsale, unten staut es sich kurz und läuft dann ab
    float sp=n1(p.x*2.3+11.)*.6+n1(p.x*7.1+5.)*.4,tt=max(0.,d-.02-.2*sp),kante=tt*tt*(1.25+.8*sp)+tt*.22-.14,ho=max(0.,p.y-kante),ab=sqrt(1.-exp(-ho*7.))*(1.+.25*exp(-ho*ho*30.));
    float wo=p.x+.012*sin(p.y*6.+sd)+.006*sin(p.y*17.-d*1.5),strang=n1(wo*11.+20.)*.62+n1(wo*29.+40.)*.38,brei=.44+.33*smoothstep(.2,2.,d)-.1*p.y;
    float rest=smoothstep(brei,brei+.24,strang)*(1.-smoothstep(1.25,2.1,d+(.6-p.y)*.55+.35*n1(p.x*5.+70.)));rest*=.62+.55*n2(vec2(p.x*7.,p.y*3.6-z*3.4));
    H=smx(H*ab,rest*.9,.16);
    // letzte Tropfen, jeder zieht seine eigene Spur
    for(int k=0;k<2;k++){float f=float(k),w=.1+.05*f,i=floor(p.x/w+f*.4),r=h1(i*4.7+f*21.+sd),r3=h1(i*9.3+f*7.+sd*2.);if(r<.38)continue;float t=max(0.,d-.2-r3*.6),y=-.06+r3*.55+t*t*(.3+.6*r)+t*.1+.022*sin(t*8.+r*30.),x=(i+.5-f*.4+(r3-.5)*.5)*w+.004*sin(p.y*9.+i*3.),b=.0075+.0095*r,dy=y-p.y,dx=p.x-x;
      float bb=b*b*(.2+.3*exp(-max(dy,0.)*30.)),spur=(1.-dx*dx/bb)*step(0.,dy)*smoothstep(.42,.05,dy)*.45,trop=1.-(dx*dx+dy*dy*(dy>0.?.28:1.))/(b*b);H=smx(H,sqrt(max(0.,max(spur,trop)))*.85*smoothstep(.2,.42,d),.06);}
    float see=.16*smoothstep(.1,.7,d)*(1.-smoothstep(.9,2.,d))+(.013*sin(p.x*7.+d*6.)+.006*sin(p.x*19.-d*10.))*smoothstep(.2,.6,d);see*=1.-smoothstep(1.7,2.1,d);H=smx(H,sqrt(1.-exp(-max(p.y-1.+see,0.)*14.))*(.75+s*.6),.22);
  }
  // Benetzung: unter einer Mindestdicke zieht sich das Blut zusammen und bekommt einen runden Rand
  return H<.1?0.:sqrt((H-.1)*(H+.35));}
void main(){
  vec2 p=vec2(u.x*asp,u.y);float e=px*1.5,H=dicke(p);float Hx=dicke(p+vec2(e,0.)),Hy=dicke(p+vec2(0.,e));
  vec2 g=vec2(Hx-H,Hy-H)/e;float gl=length(g);g*=.17/(1.+gl*.075);vec3 N=normalize(vec3(-g,1.));
  float a=clamp(H*7.,0.,1.);a=a*(2.-a);
  // Dünn ist es hellrot und durchscheinend, dick dunkel
  float k=1.-exp(-H*1.5);vec3 duenn=mix(vec3(.86,.035,.02),vec3(1.,.5,.68),sirup),dick=mix(vec3(.27,.0,.01),vec3(.82,.16,.42),sirup),col=mix(duenn,dick,k);
  vec3 L=normalize(vec3(-.4,-.6,.7)),R=reflect(vec3(0.,0.,-1.),N);float rl=max(dot(R,L),0.);col*=.5+.68*max(dot(N,L),0.);
  col+=duenn*.38*pow(max(dot(N,normalize(vec3(.35,.85,.35))),0.),2.);
  // Spiegelungen: eine Lampe, ihr Schein und ein weiches Fenster
  float fen=smoothstep(.2,.42,-R.y)*smoothstep(.86,.6,-R.y)*smoothstep(.42,.16,abs(R.x-.14));
  col+=vec3(1.,.92,.88)*((pow(rl,90.)*1.1/(1.+gl*.03)+pow(rl,14.)*.16+fen*.1)*smoothstep(.03,.25,H))+vec3(.42,.05,.04)*pow(1.-N.z,3.)*.7;
  float sch=0.,rot=0.;if(hi>.5){sch=clamp(dicke(p-vec2(.006,.012))*5.,0.,1.)*.4*(1.-a);}
  // Schlieren, wo gerade noch Blut war
  if(d>=0.){float kk=n1(p.x*23.+9.)*.6+n1(p.x*61.)*.4;rot=(.12+.3*smoothstep(.35,.8,kk))*smoothstep(0.,.25,d)*(1.-smoothstep(.7,1.9,d+.5*(1.-p.y)*.8))*(1.-a);}
  gl_FragColor=vec4(col*a+duenn*.6*rot,min(1.,a+max(sch,rot)*(1.-a)+rot*.0));}`;
export const ZU = 1250, AUF = 2300;
export class Blut {
  constructor(cv) {
    this.cv = cv; this.t0 = 0; this.on = false; this.sirup = 0; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (this.calm) return;
    try {
      const gl = (this.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })); if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) { this.gl = null; return; }
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('Blut:', gl.getProgramInfoLog(p)); this.gl = null; return; }
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.U = Object.fromEntries(['asp', 'c', 'd', 'sd', 'px', 'sirup', 'hi'].map((n) => [n, gl.getUniformLocation(p, n)])); this.sc = 0.62;
      cv.addEventListener('webglcontextlost', () => { this.gl = null; this.on = false; });
    } catch { this.gl = null; }
  }
  get geht() { return !!this.gl; }
  /** Ein Bild: c Sekunden seit dem Klatscher, d Sekunden seit Beginn des Abfliessens (negativ: noch zu) */
  bild(c, d) {
    const { gl, cv, U } = this, w = cv.clientWidth, h = cv.clientHeight; if (!gl || !w || !h) return; const s = Math.min(1, this.sc * Math.min(1.25, devicePixelRatio || 1), Math.sqrt(720000 / (w * h))), W = Math.round(w * s), H = Math.round(h * s);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform1f(U.asp, w / h); gl.uniform1f(U.c, c); gl.uniform1f(U.d, d); gl.uniform1f(U.sd, this.sd); gl.uniform1f(U.px, 1 / Math.max(H, 380)); gl.uniform1f(U.sirup, this.sirup); gl.uniform1f(U.hi, this.sc > 0.5 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  zu(sirup) { this.sirup = sirup ? 1 : 0; this.sd = Math.floor(Math.random() * 97) + 1; this.t0 = performance.now(); this.t1 = 0; this.cv.style.display = 'block'; if (!this.on) { this.on = true; this.last = 0; requestAnimationFrame((t) => this.lauf(t)); } }
  auf() { if (this.on && !this.t1) this.t1 = performance.now(); }
  weg() { this.on = false; this.cv.style.display = 'none'; }
  lauf() {
    if (!this.on) return; const n = performance.now(), d = this.t1 ? (n - this.t1) / 1000 : -1; if (d > AUF / 1000) return this.weg();
    // Kommt das Gerät nicht mit, wird das Bild etwas gröber gerechnet
    if (this.last && n - this.last > 40 && n - this.last < 400) { if (++this.lahm > 5 && this.sc > 0.32) { this.sc *= 0.8; this.lahm = 0; } } else this.lahm = 0; this.last = n;
    this.bild((n - this.t0) / 1000, d); requestAnimationFrame(() => this.lauf());
  }
}
