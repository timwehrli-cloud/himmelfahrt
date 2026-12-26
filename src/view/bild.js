// Vom 3D-Bild zum fertigen Bild: Umgebungsschatten, Leuchten und zum Schluss alles Übrige in einem einzigen Durchgang.
// Früher waren das elf Durchgänge mit sieben Bildern in voller Grösse, jetzt ist es ein grosses und ein paar kleine.
import * as THREE from 'three'; import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', V2 = () => ({ value: new THREE.Vector2() }), T = () => ({ value: null }), Z = (v = 0) => ({ value: v });
export const ACES = `vec3 aces(vec3 c,float e){const mat3 I=mat3(vec3(.59719,.076,.0284),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c=I*(c*e/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(O*c,0.,1.);}
vec3 srgb(vec3 c){return mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}`;
const mat = (uniforms, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...o });
const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
const N = 5; // Stufen des Leuchtens
export class Bild {
  constructor(r) {
    this.r = r; this.q = new FullScreenQuad(); this.a = rt({ depthBuffer: true }); this.a.depthTexture = new THREE.DepthTexture(4, 4); this.ao1 = rt({ type: THREE.UnsignedByteType, format: THREE.RedFormat }); this.ao2 = this.ao1.clone(); this.bl = [...Array(N)].map(() => rt());
    // Umgebungsschatten in halber Grösse: Wie stark ist ein Punkt von Nachbarn umstellt? Die Tiefe wird punktgenau gelesen, sonst gibt es Streifen
    this.mAO = mat({ d: T(), P: { value: new THREE.Vector4() }, K: V2(), px: V2(), as: Z(1) }, `varying vec2 u;uniform sampler2D d;uniform vec4 P;uniform vec2 K,px;uniform float as;
      vec3 ort(ivec2 c){c=clamp(c,ivec2(0),textureSize(d,0)-1);float z=texelFetch(d,c,0).r;z=P.z*P.w/(P.w-(P.w-P.z)*z);return vec3((((vec2(c)+.5)*px*2.-1.)+K)/P.xy*z,-z);}
      void main(){ivec2 m=clamp(ivec2(gl_FragCoord.xy)*2,ivec2(1),textureSize(d,0)-2);const ivec2 X=ivec2(1,0),Y=ivec2(0,1);vec3 p=ort(m);float z=-p.z;if(z>140.){gl_FragColor=vec4(1.);return;}vec3 r=ort(m+X)-p,l=p-ort(m-X),o=ort(m+Y)-p,w=p-ort(m-Y);vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(o.z)<abs(w.z)?o:w));
      const float R=1.5;float rs=min(.5*R*P.y/z,.16),a0=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;for(int i=0;i<11;i++){float k=(float(i)+.6)/11.;float a=a0+float(i)*2.39996;vec2 q=u+vec2(cos(a)*as,sin(a))*rs*k;if(q!=clamp(q,px,1.-px))continue;vec3 v=ort(ivec2(q/px))-p;float dd=dot(v,v),dn=dot(v,n)-.012*z*.12;float f=max(0.,1.-dd/(R*R));s+=max(0.,dn/(sqrt(dd)+.04)-.06)*f;}
      gl_FragColor=vec4(pow(clamp(1.-s*2.6/11.,0.,1.),1.5));}`);
    this.mAB = mat({ t: T(), d: T(), px: V2(), P: { value: new THREE.Vector4() } }, `varying vec2 u;uniform sampler2D t,d;uniform vec2 px;uniform vec4 P;float tief(vec2 q){float z=texture2D(d,q).r;return P.z*P.w/(P.w-(P.w-P.z)*z);}
      void main(){float z=tief(u),s=texture2D(t,u).r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=u+px*float(i);float k=max(0.,1.-abs(tief(q)-z)*2.2/(1.+z*.03));s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(s/w);}`);
    // Leuchten: Helles herausholen, schrittweise verkleinern, weich wieder vergrössern
    this.mB1 = mat({ t: T(), px: V2(), hell: Z(1) }, `varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float hell;vec4 g(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(24.));float l=dot(c,vec3(.2126,.7152,.0722));if(hell>.5)c*=smoothstep(1.22,1.5,l);float w=hell>.5?1./(1.+l*.25):1.;return vec4(c*w,w);}void main(){vec4 s=g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.));gl_FragColor=vec4(s.rgb/s.a,1.);}`);
    this.mB2 = mat({ t: T(), px: V2(), k: Z(1) }, `varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);s+=texture2D(t,u+o*px).rgb*2.;o=i==0?vec2(1.):i==1?vec2(-1.,1.):i==2?vec2(1.,-1.):vec2(-1.);s+=texture2D(t,u+o*px).rgb;}gl_FragColor=vec4(s/16.*k,1.);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
    // Alles in einem: Treppenkanten glätten, Unschärfe oben und unten wie bei Miniaturfotos, Schatten, Leuchten, Farbstimmung, Randabdunklung, feines Korn
    this.mE = mat({ t: T(), ao: T(), bl: T(), px: V2(), tm: Z(), tilt: Z(1), mitte: Z(0.5), kAO: Z(1), kB: Z(1), E: Z(0.92) }, `varying vec2 u;uniform sampler2D t,ao,bl;uniform vec2 px;uniform float tm,tilt,mitte,kAO,kB,E;${ACES}
      float L(vec3 c){float l=dot(c,vec3(.299,.587,.114));return sqrt(l/(l+.6));}vec4 W(vec2 q){vec3 c=texture2D(t,q).rgb;float w=1./(1.+max(c.r,max(c.g,c.b)));return vec4(c*w,w);}
      void main(){float k=smoothstep(.2,.62,abs(u.y-mitte))*tilt;vec3 c;
      if(k>.03){float r=k*7.4/1080./px.y,a0=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=W(u);for(int i=0;i<12;i++){float a=float(i)*2.39996+a0*.35,q=sqrt((float(i)+.7)/12.);s+=W(u+vec2(cos(a),sin(a))*q*r*px);}c=s.rgb/s.w;}
      else{vec3 m=texture2D(t,u).rgb;float M=L(m),A=L(texture2D(t,u+vec2(-1.,-1.)*px).rgb),B=L(texture2D(t,u+vec2(1.,-1.)*px).rgb),C=L(texture2D(t,u+vec2(-1.,1.)*px).rgb),D=L(texture2D(t,u+vec2(1.,1.)*px).rgb);float lo=min(M,min(min(A,B),min(C,D))),hi=max(M,max(max(A,B),max(C,D)));
        if(hi-lo<max(.035,hi*.11))c=m;else{vec2 d=vec2(-((A+B)-(C+D)),(A+C)-(B+D));float q=max((A+B+C+D)*.03,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+q),-7.,7.)*px;vec4 x=W(u+d*(1./3.-.5))+W(u+d*(2./3.-.5)),y=x+W(u-d*.5)+W(u+d*.5);vec3 a=x.rgb/x.w,b=y.rgb/y.w;float l=L(b);c=l<lo||l>hi?a:b;}}
      if(kAO>.5)c*=mix(vec3(.0116,.003,.0194),vec3(1.),texture2D(ao,u).r);if(kB>0.)c+=texture2D(bl,u).rgb*kB;
      c=srgb(aces(c,E));c=mix(c,c*c*(3.-2.*c),.3);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.1);c*=mix(vec3(.96,.97,1.05),vec3(1.03,1.,.96),l);vec2 v=u-.5;c*=1.-dot(v,v)*.62;c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
  }
  size(w, h) { this.w = w = Math.max(8, Math.round(w)); this.h = h = Math.max(8, Math.round(h)); this.a.setSize(w, h); const H = [Math.ceil(w / 2), Math.ceil(h / 2)]; this.ao1.setSize(...H); this.ao2.setSize(...H); this.bl.forEach((b, i) => b.setSize(Math.max(2, Math.round(w / 2 ** (i + 1))), Math.max(2, Math.round(h / 2 ** (i + 1))))); }
  zieh(m, ziel, klar = false) { this.q.material = m; this.r.setRenderTarget(ziel); const a = this.r.autoClear; this.r.autoClear = klar; this.q.render(this.r); this.r.autoClear = a; }
  render(szene, cam, o) {
    const r = this.r, { w, h, a } = this; r.setRenderTarget(a); r.render(szene, cam);
    if (o.ao) { const p = cam.projectionMatrix.elements, U = this.mAO.uniforms; U.d.value = this.mAB.uniforms.d.value = a.depthTexture; U.P.value.set(p[0], p[5], cam.near, cam.far); this.mAB.uniforms.P.value.copy(U.P.value); U.K.value.set(p[8], p[9]); U.px.value.set(1 / w, 1 / h); U.as.value = h / w; this.zieh(this.mAO, this.ao1); this.mAB.uniforms.t.value = this.ao1.texture; this.mAB.uniforms.px.value.set(2 / w, 0); this.zieh(this.mAB, this.ao2); this.mAB.uniforms.t.value = this.ao2.texture; this.mAB.uniforms.px.value.set(0, 2 / h); this.zieh(this.mAB, this.ao1); }
    if (o.leuchten) { const U = this.mB1.uniforms; let q = a; for (let i = 0; i < N; i++) { U.t.value = q.texture; U.hell.value = i ? 0 : 1; U.px.value.set(1 / q.width, 1 / q.height); this.zieh(this.mB1, this.bl[i]); q = this.bl[i]; } const X = this.mB2.uniforms; for (let i = N - 1; i > 0; i--) { X.t.value = this.bl[i].texture; X.px.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); X.k.value = 0.9; this.zieh(this.mB2, this.bl[i - 1]); } }
    const E = this.mE.uniforms; E.t.value = a.texture; E.ao.value = this.ao1.texture; E.bl.value = this.bl[0].texture; E.px.value.set(1 / w, 1 / h); E.tm.value = o.zeit; E.tilt.value = o.tilt; E.kAO.value = o.ao ? 1 : 0; E.kB.value = o.leuchten ? 0.1 : 0; this.zieh(this.mE, null);
  }
}
