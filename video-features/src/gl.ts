/** Shader pictures: the iris, the globe and the water. Each call renders one frame from its time value. */
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const GLX = glc.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false })!;
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform float t,mode,zoom,style; uniform vec2 pan;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float fibre(vec2 p){float r=length(p),a=atan(p.y,p.x);a+=.10*(fb(vec3(p*3.,1.))-.5);vec3 q=vec3(cos(a),sin(a),0.);
 float s=n3(vec3(q.xy*26.,r*2.6+3.))*.55+n3(vec3(q.xy*58.,r*4.5+9.))*.45; float cr=smoothstep(.42,.75,fb(vec3(p*5.2,4.)));return s-cr*.32*smoothstep(.45,.75,r);}
vec3 iris(vec2 p){float r=length(p),a=atan(p.y,p.x);float pu=.31+.012*sin(t*9.)+.006*sin(a*9.);
 float e=.004;float f0=fibre(p),fx=fibre(p+vec2(e,0)),fy=fibre(p+vec2(0,e));vec3 nn=normalize(vec3((f0-fx)*.055/e,(f0-fy)*.055/e,1.));
 float li=max(dot(nn,normalize(vec3(-.5,.65,.75))),0.);float sp=pow(max(dot(nn,normalize(vec3(-.35,.5,1.))),0.),26.);
 float col=smoothstep(pu,.5,r)*(1.-smoothstep(.5,.78,r));
 vec3 c=mix(vec3(.012,.07,.24),vec3(.04,.36,.88),smoothstep(.2,.8,f0));c=mix(c,vec3(.52,.86,1.),smoothstep(.52,.86,f0)*(.35+.65*col));c+=vec3(.25,.55,.75)*col*.22;
 c*=.28+1.15*li;c+=sp*vec3(.6,.8,1.)*.55;c*=1.-smoothstep(.86,1.08,r)*.93;c*=smoothstep(pu-.004,pu+.06,r);
 float sc=smoothstep(1.06,1.2,r);c=mix(c,vec3(.55,.68,.86)*(.55+.45*fb(vec3(p*4.,2.))),sc*.75);return c;}
vec3 globe(vec2 p,out float cov){float R=.82;float d=length(p);vec3 c;cov=0.;
 vec3 sky=mix(vec3(.80,.90,.99),vec3(.10,.42,.86),smoothstep(-.9,1.1,p.y+.25*p.x));float cl=fb(vec3(p*vec2(1.3,3.2)+vec2(t*.25,0.),t*.05));sky=mix(sky,vec3(1.),smoothstep(.5,.78,cl)*.75);
 vec3 night=vec3(.004,.008,.02);c=mix(sky,night,style);
 float rim=exp(-abs(d-R)*mix(9.,20.,style));c+=mix(vec3(.45,.6,.75)*.4,vec3(.1,.5,1.)*1.0,style)*rim*step(R,d);
 if(d<R){vec3 n=vec3(p,sqrt(R*R-d*d))/R;float ti=.35;mat3 m=mat3(1,0,0,0,cos(ti),-sin(ti),0,sin(ti),cos(ti));vec3 q=m*n;float an=t*1.15;q.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xz;
  float lat=asin(clamp(q.y,-1.,1.))*180./3.14159,lon=atan(q.x,q.z)*180./3.14159;
  float ga=abs(fract(lat/15.-.5)-.5)/max(fwidth(lat/15.),1e-4),fl=fract(lon/15.-.5),dl=min(fwidth(lon/15.),fwidth(fract(lon/15.+.5)));float gb=abs(fl-.5)/max(dl,1e-4);
  float gr=1.-smoothstep(.6,2.2,min(ga,gb));float df=max(dot(n,normalize(vec3(-.5,.6,.7))),0.);float fr=pow(1.-n.z,3.);
  vec3 day=mix(vec3(.02,.16,.48),vec3(.07,.42,.95),df)+fr*vec3(.35,.6,.9)*.8+pow(max(dot(n,normalize(vec3(-.35,.5,.85))),0.),42.)*.75;day=mix(day,vec3(.85,.95,1.),gr*.6);
  float cd=smoothstep(.52,.72,fb(q*3.1+vec3(t*.1)));day=mix(day,vec3(.97,.99,1.),cd*.42);
  vec3 ne=vec3(.01,.04,.12)+fr*vec3(.12,.55,1.)*1.2+gr*vec3(.16,.62,1.)*(.35+.9*fr+.6*df);
  c=mix(day,ne,style);cov=1.;}
 return c;}
float wv(vec2 p){float r=length(p),k=t*1.05;float e=smoothstep(k+.04,k-.18,r)*exp(-r*1.1);float w=sin((r-k)*34.)*e*.55/(.35+r*1.5);
 w+=(fb(vec3(p*3.5,t*1.4))-.5)*.16;w+=exp(-r*r*46.)*(.9*sin(t*11.+.5));return w;}
vec3 water(vec2 p){p.y*=1.55;float e=.004,h=wv(p);vec3 n=normalize(vec3((h-wv(p+vec2(e,0)))/e*.055,(h-wv(p+vec2(0,e)))/e*.055,1.));vec3 v=normalize(vec3(-p*.25,1.6));vec3 r=reflect(-v,n);
 float s=fb(vec3(r.xy*2.4,1.));vec3 c=mix(vec3(.0,.035,.12),vec3(.02,.30,.78),smoothstep(-.35,.65,r.y+s*.5));c+=vec3(.45,.8,1.)*pow(max(dot(r,normalize(vec3(-.35,.62,.7))),0.),30.)*1.5;c+=vec3(.2,.5,.9)*pow(max(dot(r,normalize(vec3(.6,-.3,.7))),0.),12.)*.35;return c*(1.-.35*dot(p,p)*.35);}
void main(){vec2 p=(gl_FragCoord.xy-vec2(960.,540.))/540.;p=p/zoom+pan;vec3 c;float k;
 if(mode<.5)c=iris(p);else if(mode<1.5)c=globe(p,k);else c=water(p);o=vec4(pow(clamp(c,0.,1.),vec3(.9)),1.);}`;
const U: Record<string, WebGLUniformLocation | null> = {};
function initGL(): void {
  const mk = (type: number, src: string) => { const s = GLX.createShader(type)!; GLX.shaderSource(s, src); GLX.compileShader(s); if (!GLX.getShaderParameter(s, GLX.COMPILE_STATUS)) throw new Error(GLX.getShaderInfoLog(s) ?? 'shader'); return s; };
  const p = GLX.createProgram()!; GLX.attachShader(p, mk(GLX.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}')); GLX.attachShader(p, mk(GLX.FRAGMENT_SHADER, FRAG));
  GLX.linkProgram(p); GLX.useProgram(p); for (const n of ['t', 'mode', 'zoom', 'style', 'pan']) U[n] = GLX.getUniformLocation(p, n); GLX.viewport(0, 0, W, H);
}
type Shader = 'iris' | 'globe' | 'water';
function shade(m: Shader, t: number, zoom = 1, style = 0, px = 0, py = 0): HTMLCanvasElement {
  GLX.uniform1f(U.t, t); GLX.uniform1f(U.mode, { iris: 0, globe: 1, water: 2 }[m]); GLX.uniform1f(U.zoom, zoom); GLX.uniform1f(U.style, style); GLX.uniform2f(U.pan, px, py); GLX.drawArrays(GLX.TRIANGLES, 0, 3); return glc;
}
