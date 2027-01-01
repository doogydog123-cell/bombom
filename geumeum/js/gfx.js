// 그믐아이 그리기 엔진 (WebGL2). 입체 바닥 위에 2D 부품을 세우고, 같은 종류를 한 번에 묶어 그린다.
const cv = document.getElementById('cv'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) { const e = document.createElement('div'); e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-content:center;gap:.6em;padding:2em;text-align:center;background:#150e2c;color:#fff6e2;font:700 20px/1.6 "Malgun Gothic",sans-serif'; e.innerHTML = '<b style="font-size:1.5em;color:#ffdf8a">이 브라우저에서는 그믐아이를 열 수 없어요</b><span>크롬이나 엣지를 새 판으로 올린 다음 다시 열어 주세요.</span><small style="opacity:.7">그림을 그리는 기능(WebGL2)이 꺼져 있거나 없습니다.</small>'; document.body.append(e); throw Error('WebGL2를 쓸 수 없습니다'); }
function prog(vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const c = {}; return new Proxy(c, { get: (o, k) => k === 'p' ? p : (k in o ? o[k] : o[k] = gl.getUniformLocation(p, k)) }); }
const CAM = `uniform vec3 uEye;uniform vec2 uPitch;uniform vec2 uF;
vec4 proj(vec3 w){vec3 d=w-uEye;float y=d.y*uPitch.y-d.z*uPitch.x,z=-d.y*uPitch.x-d.z*uPitch.y;return vec4(d.x*uF.x,y*uF.y,z*.98-.2,z);}`;
const NOI = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`;
const LIT = `uniform vec4 uL[14];uniform vec3 uLc[14];uniform vec3 uAmb;
vec3 light(vec2 p){vec3 c=uAmb;for(int i=0;i<14;i++){vec2 d=p-uL[i].xy;float a=max(0.,1.-dot(d,d)/(uL[i].z*uL[i].z));c+=uLc[i]*a*a*uL[i].w*.95;}return c;}`;
// 귀로 보기(6편): uDk 만큼 깜깜해지고, 소리 원(uSd: x, z, 반지름, 세기) 안만 하얀 선으로 드러난다. uDc 는 원 안에 남는 제 빛깔
const DRK = `uniform float uDk,uDc;uniform vec4 uSd[12];
float heard(vec2 p){float s=0.;for(int i=0;i<12;i++){vec4 q=uSd[i];if(q.w<=0.)continue;float d=length((p-q.xy)*vec2(1.,1.1)),i_=1.-smoothstep(q.z-1.3,q.z,d),e=smoothstep(q.z-1.5,q.z-.12,d)*(1.-smoothstep(q.z,q.z+.22,d));s=max(s,(i_*.8+e*.35)*q.w);}return min(s,1.);}`;
// 그림 한 장: 가로축·세로축을 직접 받아 회전·찌그러짐·휨을 모두 표현
const SP = prog(`layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c;layout(location=4)in vec4 e;layout(location=5)in vec4 f;layout(location=6)in vec4 g;
${CAM}${LIT}out vec3 uv;out vec4 col;out vec4 fa;out vec4 fb;out vec3 fk;
void main(){vec2 p=vec2(q.x,q.y-.5);float k=g.w<0.?1.-q.y:q.y;p.x+=g.x*k*k;vec2 l=e.xy+b.xy*p.x+b.zw*p.y;
 vec3 w=a.xyz;fk=vec3(a.xz,step(.1,fract(e.z)));if(e.z>.5)w+=vec3(l.x,0.,-l.y);else w+=vec3(l.x,l.y*uPitch.y,-l.y*uPitch.x);
 gl_Position=proj(w);uv=vec3(q.x+.5,1.-q.y,a.w);col=c;if(f.y>.5)col.rgb*=min(light(a.xz),vec3(1.5));fa=vec4(e.w,f.x,f.z,f.w);fb=vec4(g.yz,abs(g.w),0.);}`,
 `precision highp sampler2DArray;uniform sampler2DArray T;in vec3 uv;in vec4 col;in vec4 fa;in vec4 fb;in vec3 fk;out vec4 o;${NOI}${DRK}
 void main(){vec4 t=texture(T,uv);float l0=dot(t.rgb,vec3(.4,.4,.2)),ew=fwidth(l0)+fwidth(t.a)*.5;if(t.a<.004)discard;float ink=uDk>0.?max((1.-smoothstep(.16,.34,max(t.r,max(t.g,t.b))/t.a))*t.a,smoothstep(.07,.26,ew)*t.a):0.;
 if(fb.x!=0.){float c=cos(fb.x),s=sin(fb.x);const vec3 k=vec3(.57735);t.rgb=t.rgb*c+cross(k,t.rgb)*s+k*dot(k,t.rgb)*(1.-c);t.rgb=max(t.rgb,0.);}
 float lu=max(t.r,max(t.g,t.b));t.rgb=t.rgb*col.rgb;if(fa.w>0.)t.rgb=mix(t.rgb,vec3(t.a),smoothstep(.62,1.,lu)*fa.w);
 t.rgb=mix(t.rgb,vec3(t.a),fa.y);
 if(fb.y!=0.)t*=.35+1.1*vn(vec2(uv.x*7.-fb.y,uv.y*4.+fb.z));
 if(fa.z>0.){float n=vn(uv.xy*7.+fb.z*13.)*.68+vn(uv.xy*19.+fb.z*7.)*.32,d=fa.z*1.15-.08;float k=smoothstep(d-.01,d+.05,n);vec3 ed=mix(vec3(1.,.72,.3),vec3(1.),.35)*max(col.rgb,vec3(.4));t.rgb=mix(ed*1.4*t.a,t.rgb,smoothstep(d+.04,d+.17,n));t*=k;}
 if(uDk>0.&&fk.z<.5){float s=heard(fk.xy);if(fa.x>.5)t.rgb*=1.-uDk*(.62-.4*s);else t.rgb=mix(t.rgb,vec3(.022,.026,.055)*t.a+vec3(.86,.93,1.)*ink*s+t.rgb*s*uDc,uDk);}
 t*=col.a;o=vec4(t.rgb,t.a*(1.-fa.x));}`);
// 경고 표시: 원, 고리, 부채꼴, 직선, 퍼지는 고리, 안전지대
const TP = prog(`in vec2 q;${CAM}uniform vec4 uP,uD,uS;out vec2 w;void main(){float R=uS.x>4.5?42.:max(uP.z,uD.z)+uD.w+.6;w=uP.xy+vec2(q.x,q.y-.5)*2.*R;gl_Position=proj(vec3(w.x,.04,w.y));}`,
 `in vec2 w;out vec4 o;uniform vec4 uP,uD,uS;uniform vec4 uH[4];uniform vec3 uCol;uniform float uT,uOver;${NOI}
 void main(){vec2 p=w-uP.xy,d=vec2(cos(uD.x),sin(uD.x));float L=length(p),al=dot(p,d),ac=dot(p,vec2(-d.y,d.x)),an=abs(atan(ac,al)),r=uP.z,r2=uP.w,sd,pr;int k=int(uS.x+.5);
 if(k==0){sd=L-r;pr=L/r;}else if(k==1){sd=max(L-r,r2-L);pr=(L-r2)/max(.01,r-r2);}
 else if(k==2){sd=max(L-r,(an-uD.y)*max(L,.2));pr=L/r;}else if(k==3){sd=max(abs(ac)-uD.w,max(-al,al-uD.z));pr=al/uD.z;}
 else if(k==4){sd=max(abs(L-r)-uD.w,uD.y>0.?(uD.y-an)*L:-9.);pr=0.;}
 else{sd=-9.;for(int i=0;i<4;i++)if(uH[i].z>0.)sd=max(sd,uH[i].z-length(w-uH[i].xy));pr=1.2-uS.y*0.;}
 float aa=max(fwidth(sd),.002);if(sd>.5)discard;
 float in_=1.-smoothstep(-aa,aa,sd),bd=in_*smoothstep(-.13-aa,-.13,sd),ha=.5+.5*sin((w.x+w.y)*5.-uT*5.);
 float g=uS.y,now=smoothstep(.86,1.,g),fill=k==4?1.:step(pr,g),lead=k==4||k==5?0.:smoothstep(.09,0.,abs(pr-g))*in_;
 vec3 c=uCol*(.55+.12*ha);float a=in_*(k==5?.24+.3*g:.34);c=mix(c,uCol*1.05,fill*(k==5?0.:1.));a+=in_*fill*(k==5?0.:.3);
 c=mix(c,vec3(1.,.78,.72),lead*.8);a=max(a,lead*.8);float pu=.72+.28*sin(uT*(g>.6?26.:11.));
 c=mix(c,vec3(1.),bd*pu);a=max(a,bd*.95);c=mix(c,vec3(1.,.8,.7),now*in_*.3);a=max(a,now*in_*.7);
 float gl=k==5?0.:(1.-smoothstep(0.,.5,sd))*(1.-in_)*.35;c=mix(c,uCol,step(.001,gl));a=max(a,gl);
 if(uOver>.5)a=max(max(bd*.85,lead*.3),a*.3);a*=uS.z;if(k==5)a*=1.-smoothstep(26.,40.,L);o=vec4(c*a,a);}`);
const GP = prog(`in vec2 q;${CAM}uniform vec2 uC;out vec2 w;void main(){w=uC+(vec2(q.x,q.y-.5))*vec2(90.,70.);gl_Position=proj(vec3(w.x,0.,w.y));}`,
 `in vec2 w;out vec4 o;uniform float uK,uT;uniform vec2 uO,uSh;${LIT}${DRK}
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
 float st(float a,float x){float f=fwidth(x)*1.2;return smoothstep(a-f,a+f,x);}
 // 2장 연못: 얕고 깊은 물, 일렁이는 빛 그물, 잠긴 조약돌, 떠가는 꽃잎
 vec3 pond(vec2 w){vec2 p=w-uO*.8;float a=fb(w*.15+3.),b=fb(p*.34+uT*.03);
  vec3 c=mix(vec3(.17,.36,.43),vec3(.25,.51,.54),smoothstep(.34,.66,a));c=mix(c,vec3(.36,.62,.58),smoothstep(.56,.8,a)*.75);c=mix(c,c*.82,smoothstep(.45,.75,b));
  vec2 g=w*.62;g+=.22*vec2(n(w*1.3),n(w*1.3+9.));vec2 i=floor(g),f=fract(g)-.5-.26*(vec2(h(i),h(i+5.))-.5);float s=length(f*vec2(1.,1.18)),q=(1.-st(.24+.13*h(i+2.),s))*step(.42,h(i+8.));c=mix(c,mix(vec3(.30,.46,.50),vec3(.40,.57,.57),h(i+3.)),q*.62);
  vec2 u=p*.85;float r1=1.-abs(2.*n(u+vec2(uT*.16,-uT*.1)+.6*n(u*1.7))-1.),r2=1.-abs(2.*n(u*1.25+17.+vec2(-uT*.13,uT*.12))-1.);float k=smoothstep(.84,1.,r1)*.6+smoothstep(.88,1.,r2)*.5;c+=vec3(.12,.22,.20)*k;
  vec2 lg=p*1.1,li=floor(lg);vec2 lo=fract(lg)-.5-.4*(vec2(h(li),h(li+5.))-.5);float la=h(li+2.)*6.3+uT*.2;lo=vec2(lo.x*cos(la)-lo.y*sin(la),lo.x*sin(la)+lo.y*cos(la));
  return mix(c,vec3(.98,.76,.82),(1.-st(.085,length(lo*vec2(1.,1.9))))*step(.93,h(li+11.)));}
 // 떡고개: 색종이를 오려 겹친 언덕과 그 사이로 난 흙길
 void sheet(inout vec3 c,float q,float s,float t,vec3 k){float a=st(t,q),d=smoothstep(t-.002,t+.03,s)*(1.-a);c*=1.-.34*d;c=mix(c,k,a);c+=.17*a*(1.-smoothstep(t,t+.011,q));}
 vec3 pass(vec2 w){vec2 l=vec2(-.3,-.36);float q=fb(w*.125+11.),s=fb((w+l)*.125+11.);
  vec3 c=vec3(.68,.62,.40);sheet(c,q,s,.38,vec3(.57,.60,.40));sheet(c,q,s,.50,vec3(.44,.56,.43));sheet(c,q,s,.63,vec3(.36,.50,.45));
  float pv=w.y*.62+w.x*.2+sin(w.x*.16)*2.6,pa=abs(pv-floor(pv/15.)*15.-7.5),wd=1.75+.5*n(w*.8),ps=((w.y+l.y)*.62+(w.x+l.x)*.2+sin((w.x+l.x)*.16)*2.6);ps=abs(ps-floor(ps/15.)*15.-7.5);
  float on=1.-st(wd,pa);c*=1.-.2*(1.-on)*(1.-smoothstep(wd-.02,wd+.05,ps));vec3 rd=mix(vec3(.80,.66,.48),vec3(.74,.59,.43),smoothstep(.45,.6,fb(w*.5+4.)));rd=mix(rd,vec3(.88,.76,.58),smoothstep(wd-.16,wd-.1,pa));c=mix(c,rd,on);
  vec2 g=w*1.1,i=floor(g),f=fract(g)-.5-.5*(vec2(h(i),h(i+5.))-.5);c=mix(c,vec3(.70,.58,.46),(1.-st(.1+.08*h(i+2.),length(f*vec2(1.,1.3))))*step(.7,h(i+8.))*on);
  vec2 lg=w*1.7,li=floor(lg);vec2 lo=fract(lg)-.5-.4*(vec2(h(li),h(li+5.))-.5);float la=h(li+2.)*6.3;lo=vec2(lo.x*cos(la)-lo.y*sin(la),lo.x*sin(la)+lo.y*cos(la));c=mix(c,mix(vec3(.86,.48,.26),vec3(.90,.70,.30),h(li+3.)),(1.-st(.12,length(lo*vec2(1.,2.1))))*step(.9,h(li+11.)));
  return c*(.965+.07*n(w*vec2(3.,26.)));}
 vec3 snowy(vec2 w){vec3 c=pass(w);float l=dot(c,vec3(.34,.5,.16));return mix(vec3(l),c,.16)*vec3(.62,.66,.74)+vec3(.40,.43,.49);}
 vec3 shore(vec2 w){float k=.9*sin(w.x*.23+1.)+.8*(n(w*vec2(.6,.8))-.5),e=w.y+k-uSh.x,f=w.y+k-uSh.y,f2=w.y-.3+.9*sin((w.x-.3)*.23+1.)+.8*(n((w-.3)*vec2(.6,.8))-.5)-uSh.y;vec3 P=pond(w),L=pass(w);
  vec3 sand=mix(vec3(.82,.72,.52),vec3(.74,.63,.45),n(w*vec2(2.,7.)));float se=e+.35*sin(w.x*.9);L=mix(L,sand,1.-st(1.5,se));L*=1.-.2*(1.-smoothstep(1.5,1.72,se))*step(1.5,se);
  vec3 S=mix(L*vec3(.42,.62,.70),P,.5),W=mix(S,P,1.-smoothstep(-2.,1.6,e));W+=vec3(.10,.16,.15)*(1.-smoothstep(.0,.5,abs(f+1.2+.25*sin(w.x*1.3+uT*.9)))*1.)*.35;
  W=mix(W,vec3(.86,.95,.95),(1.-st(.075,abs(f+.62+.12*sin(uT*1.1+w.x*.6))))*.55);W*=1.-.3*smoothstep(-.02,.0,f2)*step(f,0.);L=mix(L*.78,L,smoothstep(0.,.55,f));
  vec3 c=mix(W,L,st(0.,f));return mix(c,vec3(.95,.98,.96),1.-st(.055,abs(f+.05)));}
 // 다락방 마루: 넓은 널빤지와 낡은 깔개
 vec3 attic(vec2 w){float r=floor(w.y/1.25),x=w.x+h(vec2(r,3.))*7.,b=floor(x/5.2);float t=h(vec2(r,b));vec3 c=mix(vec3(.50,.34,.27),vec3(.60,.42,.31),t);c*=.92+.12*n(vec2(w.x*1.1+t*9.,w.y*9.));c*=.96+.06*sin(w.y*16.+6.*n(vec2(w.x*.5,r)));float e=min(abs(fract(w.y/1.25)-.5),.5),ex=abs(fract(x/5.2)-.5);c*=1.-.5*smoothstep(.465,.49,e);c*=1.-.45*smoothstep(.492,.497,ex);vec2 p=w-vec2(-1.1,.35);p.x+=p.y*.42;vec2 q=abs(p)-vec2(2.3,1.55);float m=(1.-smoothstep(-.12,.1,max(q.x,q.y)))*smoothstep(.05,.1,abs(p.x))*smoothstep(.05,.1,abs(p.y));return c*(vec3(1.)+m*vec3(.34,.5,.95));}
 // 구름 위: 푸른 하늘에 겹겹이 깔린 종이 구름. 가장자리가 몽글몽글하다
 vec3 cloudy(vec2 w){vec2 l=vec2(-.3,-.36),p=w*vec2(1.,1.3);float m=.028*(abs(sin(w.x*1.25+2.*n(w*.4)))+abs(sin(w.y*1.6+2.*n(w*.4+7.))));float q=fb(p*.115+21.)+m,s=fb((p+l)*.115+21.)+m;
  vec3 c=mix(vec3(.30,.40,.70),vec3(.40,.50,.78),fb(w*.05));vec2 g=w*.8,i=floor(g);vec2 f=fract(g)-.5-.5*(vec2(h(i),h(i+5.))-.5);c=mix(c,vec3(1.,.90,.62),(1.-st(.05,length(f)))*step(.86,h(i+8.)));
  sheet(c,q,s,.36,vec3(.50,.58,.83));sheet(c,q,s,.46,vec3(.60,.67,.88));sheet(c,q,s,.57,vec3(.70,.75,.92));sheet(c,q,s,.69,vec3(.80,.81,.93));
  return c*(.97+.06*n(w*vec2(3.,24.)));}
 // 6편의 땅. 언 개천, 배 위, 바다 밑, 고래 등, 궁궐 마당
 vec3 sea(vec2 w){float r=floor(w.y/1.5),k=r;vec3 c=vec3(.13,.22,.42);for(int i=0;i<2;i++){float y=(k+float(i))*1.5,sg=mod(k+float(i),2.)<1.?1.:-1.,cr=y+.26*sin(w.x*.9*(1.+.1*sg)+uT*.8*sg+(k+float(i))*2.1)+.12*sin(w.x*2.1-uT*1.1*sg+(k+float(i))*4.);float a=st(cr,w.y);vec3 t=mod(k+float(i),3.)<1.?vec3(.16,.28,.52):mod(k+float(i),3.)<2.?vec3(.20,.35,.60):vec3(.13,.24,.46);c=mix(c,t,a);c=mix(c,vec3(.66,.82,.95),a*(1.-st(cr+.09,w.y))*.75);}return c;}
 vec3 ice(vec2 w){vec2 l=vec2(-.3,-.36);float q=fb(w*.115+31.),s=fb((w+l)*.115+31.);vec3 c=mix(vec3(.50,.68,.80),vec3(.66,.82,.90),smoothstep(.3,.7,fb(w*.3)));c=mix(c,vec3(.34,.52,.66),smoothstep(.6,.8,fb(w*.21+60.))*.6);
  float a=abs(n(w*.42+3.)-.5),b=abs(n(w*vec2(.7,.55)+40.)-.5);c=mix(c,vec3(.94,.99,1.),(1.-st(.011,a))*.9);c=mix(c,vec3(.90,.97,1.),(1.-st(.009,b))*.6);c+=vec3(.07,.09,.10)*smoothstep(.45,.5,abs(fract((w.x+w.y*.6)*.11)-.5));
  sheet(c,q,s,.52,vec3(.80,.86,.93));sheet(c,q,s,.61,vec3(.90,.94,.98));return c*(.97+.05*n(w*vec2(3.,24.)));}
 vec3 deck(vec2 w){float t=w.y-uSh.x,b=uSh.y-w.y,e=min(t,b);if(e<-.42)return sea(w)*(1.-.35*smoothstep(-2.2,-.42,e));if(e<0.)return mix(vec3(.36,.24,.20),vec3(.50,.35,.27),smoothstep(-.42,-.3,e))*(.92+.1*n(w*vec2(1.2,8.)));
  float r=floor(w.y/1.05),x=w.x+h(vec2(r,3.))*9.,p=floor(x/6.4),k=h(vec2(r,p));vec3 c=mix(vec3(.60,.44,.32),vec3(.72,.54,.39),k);c*=.93+.1*n(vec2(w.x*1.1+k*9.,w.y*9.));float g=abs(fract(w.y/1.05)-.5),j=abs(fract(x/6.4)-.5);c*=1.-.5*smoothstep(.455,.485,g);c*=1.-.45*smoothstep(.493,.497,j);vec2 nl=vec2(abs(j-.482)*6.4,(g-.3)*1.05);c=mix(c,vec3(.32,.24,.24),1.-st(.05,length(nl)));c=mix(c,vec3(.50,.52,.60),smoothstep(.62,.72,fb(w*.33+uT*.02))*.35);return c*(1.-.4*(1.-smoothstep(0.,.5,t)));}
 vec3 deep(vec2 w){vec2 l=vec2(-.3,-.36);float q=fb(w*.12+51.),s=fb((w+l)*.12+51.);vec3 c=mix(vec3(.34,.56,.68),vec3(.42,.66,.74),fb(w*.3));sheet(c,q,s,.42,vec3(.50,.73,.77));sheet(c,q,s,.54,vec3(.63,.80,.79));sheet(c,q,s,.65,vec3(.78,.86,.80));
  vec2 u=w*.7;float r1=1.-abs(2.*n(u+vec2(uT*.15,-uT*.1)+.6*n(u*1.7))-1.),r2=1.-abs(2.*n(u*1.2+17.+vec2(-uT*.12,uT*.11))-1.);c+=vec3(.12,.17,.15)*(smoothstep(.86,1.,r1)*.6+smoothstep(.9,1.,r2)*.5);vec2 g=w*.9,i=floor(g);vec2 f=fract(g)-.5-.5*(vec2(h(i),h(i+5.))-.5);c=mix(c,mix(vec3(.98,.78,.74),vec3(.98,.92,.80),h(i+3.)),(1.-st(.09,length(f*vec2(1.,1.4))))*step(.86,h(i+8.)));return c;}
 vec3 back(vec2 w){vec2 l=vec2(-.3,-.36);float q=fb(w*vec2(.07,.13)+71.),s=fb((w+l)*vec2(.07,.13)+71.);vec3 c=mix(vec3(.30,.42,.58),vec3(.36,.50,.66),fb(w*.24));sheet(c,q,s,.46,vec3(.40,.54,.70));sheet(c,q,s,.60,vec3(.50,.64,.78));
  float a=abs(fract(w.y*.16+.05*sin(w.x*.18)+.06*n(w*.3))-.5);c*=1.-.16*(1.-st(.018,a));vec2 g=w*.42,i=floor(g);vec2 f=fract(g)-.5-.4*(vec2(h(i),h(i+5.))-.5);float r=length(f*vec2(1.,1.2)),z=.08+.12*h(i+2.);c=mix(c,vec3(.68,.79,.88),(1.-st(z,r))*step(.62,h(i+8.))*.7);c=mix(c,vec3(.36,.50,.66),(1.-st(z*.6,r))*step(.62,h(i+8.))*.5);return c*(.97+.05*n(w*vec2(3.,20.)));}
 vec3 yard(vec2 w){float r=floor(w.y/1.7);vec2 g=vec2(w.x/2.5+h(vec2(r,7.))*3.,w.y/1.7);g.x+=.1*n(w*1.3);vec2 i=vec2(floor(g.x),r),f=abs(fract(g)-.5);float e=max(f.x*1.02,f.y);vec3 c=mix(vec3(.55,.56,.64),vec3(.66,.66,.72),h(i+3.));c*=.94+.1*n(w*2.2);c*=1.-.4*st(.458,e);float x=abs(w.x-floor(w.x/30.+.5)*30.),on=1.-st(3.1,x);c=mix(c,mix(vec3(.74,.73,.76),vec3(.80,.79,.81),h(i+9.))*(1.-.35*st(.462,e)),on);c*=1.-.4*(1.-st(.09,abs(x-1.25)))*on;c*=1.-.35*(1.-st(.07,abs(x-3.1)));
  if(uSh.y>.01){float k=uSh.x+.5*sin(w.x*.42+uT*.9)+.32*sin(w.x*.95-uT*1.3)+.4*(n(w*vec2(.5,.7))-.5),d=k-w.y,a=st(0.,d);vec3 S=sea(w*vec2(1.,1.)+vec2(0.,uT*.3))*1.25+.05;S=mix(c*vec3(.55,.75,.95),S,smoothstep(0.,3.2,d)*.75+.2);c*=1.-.25*uSh.y*(1.-smoothstep(-.5,0.,d-.0))*0.;c=mix(c,S,a*uSh.y);float w1=1.-st(.11,abs(d-.05)),w2=1.-st(.05,abs(d-.62-.18*sin(uT*1.4+w.x*.7)));c=mix(c,vec3(.95,.98,1.),max(w1,w2*.7)*uSh.y);}
  return c;}
 void main(){if(uK>5.5){vec3 q=light(w);q=q/(1.+max(vec3(0.),q-1.)*.8);vec3 b0=uK>9.5?yard(w):uK>8.5?back(w):uK>7.5?deep(w):uK>6.5?deck(w):ice(w);float lm=dot(b0,vec3(.3,.5,.2)),ed=smoothstep(.028,.1,fwidth(lm));vec3 g=b0*q;vec3 v=max(vec3(0.),g-.68);g=min(g,vec3(.68))+.2*(1.-exp(-v*3.));if(uDk>0.){float s=heard(w);g=mix(g,vec3(.022,.026,.055)+vec3(.50,.60,.76)*ed*s+vec3(.05,.07,.12)*s+g*s*uDc,uDk);}o=vec4(g,1.);return;}
 if(uK>.5){vec3 q=light(w);q=q/(1.+max(vec3(0.),q-1.)*.8);vec3 g=(uK>4.5?snowy(w):uK>3.5?cloudy(w):uK>2.5?attic(w):uK>1.5?pass(w):uSh.x>900.?pond(w):shore(w))*q;if(uK>3.5){vec3 v=max(vec3(0.),g-.62);g=min(g,vec3(.62))+.2*(1.-exp(-v*3.));}o=vec4(g,1.);return;}
  float a=fb(w*.22),b=fb(w*.5+20.);
  vec3 c=mix(vec3(.47,.40,.47),vec3(.51,.43,.49),smoothstep(.42,.58,b));c=mix(c,vec3(.42,.36,.45),smoothstep(.5,.7,fb(w*.35+50.)));
  vec2 g=w*vec2(.62,.8);g.x+=.5*mod(floor(g.y),2.);g+=.14*vec2(n(w*1.7),n(w*1.7+9.));vec2 id=floor(g),f=abs(fract(g)-.5);
  vec2 ic=(id+vec2(.5-.5*mod(id.y,2.),.5))/vec2(.62,.8);float pv=ic.y*.55+ic.x*.25+sin(ic.x*.18)*2.2,path=abs(pv-floor(pv/9.)*9.-4.5);float sd=max(f.x,f.y),stone=(1.-st(.43,sd))*step(path,1.7+h(id+3.)*.9)*step(.16,h(id));
  vec3 sc=mix(vec3(.55,.49,.56),vec3(.63,.56,.61),h(id+8.));sc*=mix(1.,.88,st(.36,sd));c=mix(c,sc,stone);
  float m=st(.56,a+.1*n(w*3.));c=mix(c,mix(vec3(.35,.42,.44),vec3(.38,.46,.46),st(.55,fb(w*1.3))),m*(1.-stone*.8)*.8);
  vec2 lg=w*2.2,li=floor(lg);vec2 lo=fract(lg)-.5-.3*(vec2(h(li),h(li+5.))-.5);float la=h(li+2.)*6.3;lo=vec2(lo.x*cos(la)-lo.y*sin(la),lo.x*sin(la)+lo.y*cos(la));
  c=mix(c,vec3(.78,.46,.32),(1.-st(.13,length(lo*vec2(1.,2.2))))*step(.94,h(li+11.)));
  vec3 q3=light(w);q3=q3/(1.+max(vec3(0.),q3-1.)*.8);o=vec4(c*q3,1.);}`);
const QV = `in vec2 q;out vec2 uv;void main(){uv=vec2(q.x+.5,q.y);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const BP = prog(QV, `uniform sampler2D S;uniform vec2 d;uniform float th;in vec2 uv;out vec4 o;void main(){vec3 c=vec3(0);float w[5]=float[5](.227,.194,.121,.054,.016);for(int i=-4;i<=4;i++){vec3 s=texture(S,uv+d*float(i)).rgb;if(th>0.)s*=smoothstep(th,1.,max(s.r,max(s.g,s.b)));c+=s*w[abs(i)];}o=vec4(c,1.);}`);
const FP = prog(QV, `uniform sampler2D S,B;uniform float bl,ch,hurt,asp,rl;uniform vec4 uW[4];uniform vec4 fl;in vec2 uv;out vec4 o;
void main(){vec2 u0=uv;if(rl!=0.){vec2 r=(uv-.5)*vec2(asp,1.);float c=cos(rl),s=sin(rl);r=vec2(c*r.x-s*r.y,s*r.x+c*r.y)/(1.+abs(rl)*1.9);u0=r/vec2(asp,1.)+.5;}vec2 p=u0;for(int i=0;i<4;i++){vec2 d=(uv-uW[i].xy)*vec2(asp,1.);float r=length(d)+1e-4,w=smoothstep(.075,0.,abs(r-uW[i].z));p-=d/r/vec2(asp,1.)*w*uW[i].w;}
 vec2 q=(uv-.5)*ch;vec3 c=vec3(texture(S,p+q).r,texture(S,p).g,texture(S,p-q).b)+texture(B,p).rgb*bl;vec2 e=uv-.5;float v=dot(e,e);c*=1.-v*.7;c*=vec3(1.07,1.,.95);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);c=mix(c,c*vec3(.86,.84,1.08),smoothstep(.1,.5,v));
 c=mix(c,vec3(.75,.05,.16),smoothstep(.1,.42,v)*hurt);c=mix(c,fl.rgb,fl.a);c=c/(1.+max(vec3(0.),c-.85)*.7);o=vec4(c,1.);}`);

const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, 0, .5, 0, -.5, 1, .5, 1]), gl.STATIC_DRAW);
const MAXI = 14000, NF = 24, data = new Float32Array(MAXI * NF), ibuf = gl.createBuffer();
const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); for (let i = 1; i < 7; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
const qvao = gl.createVertexArray(); gl.bindVertexArray(qvao); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

// 그림 창고. 자리가 다 차면 가장 오래 쓰지 않은 그림이 비켜 주고, 다시 쓸 때 새로 그려 넣는다(사용자가 넣은 원화는 비켜 주지 않는다)
const LAYER = {}, THUMB = {}, MAXL = 248, tex = gl.createTexture(), SLOTN = [], SLOTU = new Float64Array(MAXL), MIPC = [], NOART = {}; let layerN = 0, FRM = 1;
gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, 512, 512, MAXL); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.CLAMP_TO_EDGE);
const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
const thumbArt = (name, canvas, box) => { THUMB[name] = thumbOf0(canvas, box); }, thumbOf0 = (canvas, box) => { const t = document.createElement('canvas'), W = Math.abs(box[2]), H = Math.abs(box[3]), s = 72 / Math.max(W, H); t.width = t.height = 72; t.getContext('2d', CPU2D).drawImage(canvas, 36 - W * s / 2, 36 - H * s / 2, W * s, H * s); return t; };
// 한 자리에 그림을 넣는다. 멀리서 볼 때 쓰는 작은 그림도 그 자리 것만 새로 만든다
function fillSlot(l, canvas) { /* 크기 아홉 가지를 캔버스 한 장(MIPC)에 모아 그린 뒤 점으로 읽어 한 덩어리로 올린다. 캔버스째 아홉 번 올리면 싸우는 중에 한 장에 25ms씩 걸려 멈칫한다(이러면 7ms) */
  let c = MIPC[0]; if (!c) { c = MIPC[0] = document.createElement('canvas'); c.width = 768; c.height = 512; MIPC[1] = new Uint8Array(768 * 512 * 4); } const g = c.getContext('2d', CPU2D), at = [[0, 0, 512]], B = MIPC[1]; g.globalCompositeOperation = 'copy'; g.drawImage(canvas, 0, 0, 512, 512); g.globalCompositeOperation = 'source-over';
  for (let m = 1, y = 0; m < 9; m++) { const [x0, y0, s0] = at[m - 1], s = s0 >> 1; g.drawImage(c, x0, y0, s0, s0, 512, y, s, s); at.push([512, y, s]); y += s; }
  const d = g.getImageData(0, 0, 768, 512).data; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a === 255) { B[i] = d[i]; B[i + 1] = d[i + 1]; B[i + 2] = d[i + 2]; B[i + 3] = 255; } else if (a) { const k = a / 255; B[i] = d[i] * k + .5; B[i + 1] = d[i + 1] * k + .5; B[i + 2] = d[i + 2] * k + .5; B[i + 3] = a; } else B[i] = B[i + 1] = B[i + 2] = B[i + 3] = 0; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 768); at.forEach(([x, y, s], m) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, m, 0, 0, l, s, s, 1, gl.RGBA, gl.UNSIGNED_BYTE, B, (y * 768 + x) * 4)); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
}
const PIN = new Set(); // 싸우는 내내 쓰는 그림(주인공, 종이 이펙트, 숫자). 자리가 모자라도 이것들은 맨 나중에 비켜 준다
function spareSlot() { let b = -1, v = FRM, b1 = -1, v1 = FRM; for (let l = 0; l < layerN; l++) { const n = SLOTN[l]; if (SLOTU[l] >= v && SLOTU[l] >= v1 || !ARTF[n] || typeof PICS === 'object' && PICS[n]) continue; if (PIN.has(n)) { if (SLOTU[l] < v1) { v1 = SLOTU[l]; b1 = l; } } else if (SLOTU[l] < v) { v = SLOTU[l]; b = l; } } if (b < 0) b = b1; if (b >= 0) delete LAYER[SLOTN[b]]; return b; }
function setArt(name, canvas, box, bulk) {
  if (!(name in LAYER)) { const l = layerN < MAXL ? layerN++ : spareSlot(); if (l < 0) return false; LAYER[name] = l; SLOTN[l] = name; SLOTU[l] = FRM; } BOX[name] = box; if (bulk === 'bulk') { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, LAYER[name], 512, 512, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas); } else fillSlot(LAYER[name], canvas); thumbArt(name, canvas, box); return true;
}
// 창고에 없는 그림을 찾으면 그 자리에서 그려 넣는다. warm은 싸우기 전에 미리 넣어 두는 것
const DRESS = {}, DRESSB = {}; // 옷 갈아입기(book.js)가 바꿔 둔 그리는 법
function fetchArt(name) { const q = ARTF[name]; if (!q || NOART[name] > FRM) return; /* 자리가 없던 그림은 반 초쯤 뒤에 다시 넣어 본다 */ const c = document.createElement('canvas'), g = (c.width = c.height = 512, c.getContext('2d', CPU2D)), b = DRESSB[name] || q[0]; g.lineJoin = g.lineCap = 'round'; g.scale(512 / b[2], 512 / b[3]); g.translate(-b[0], -b[1]); (DRESS[name] || q[1])(g); if (!setArt(name, c, b)) NOART[name] = FRM + 30; return LAYER[name]; }
const warm = L => { let full = 0; for (const n of L) { if (LAYER[n] === undefined && !full) { fetchArt(n); if (LAYER[n] === undefined && ARTF[n]) { NOART[n] = 0; full = 1; } } /* 자리가 다 차면 그만 올린다. 넘친 그림은 쓰일 때 바로 올라간다 */ if (LAYER[n] !== undefined) SLOTU[LAYER[n]] = FRM; } };
// 판을 시작할 때 늘 쓰는 그림을 먼저 올리고 붙박아 둔다. 다음에 나올 적의 그림은 warmQ 에 넣어 두면 장마다 한 장씩 조용히 올라간다
const WARM0 = () => Object.keys(ARTF).filter(n => /^(ch_(?!fx)|d\d$|jm\d$|P_)/.test(n)).concat('f_hurt glow wave ring disc puff spark star streak slash swirl beam bolt rune shard2 shadow petal feather leaf drop coin bit gem scrap smoke flame fire bubble splash chest mag cracker cake jar grass reeds cloud sigil cut comet crack'.split(' ')).filter(n => ARTF[n]), warm0 = () => { const L = WARM0(); PIN.clear(); for (const n of L) PIN.add(n); warm(L); };
const warmQ = [], warmStep = k => { while (k > 0 && warmQ.length) { const n = warmQ.shift(); if (LAYER[n] === undefined && ARTF[n]) { fetchArt(n); k--; } else if (LAYER[n] !== undefined) SLOTU[LAYER[n]] = FRM; } };
for (const n in ART) { if (layerN < MAXL) setArt(n, ART[n], BOX[n], 'bulk'); else { const F = ARTF[n], b = BOX[n]; onUse(THUMB, n, () => { const c = document.createElement('canvas'), g = c.getContext('2d', CPU2D); c.width = c.height = 512; g.lineJoin = g.lineCap = 'round'; g.scale(512 / b[2], 512 / b[3]); g.translate(-b[0], -b[1]); F[1](g); return thumbOf0(c, b); }); } delete ART[n]; } gl.generateMipmap(gl.TEXTURE_2D_ARRAY);

let PKT = null, RT = [], GW = 0, GH = 0, CW = 1, CH = 1;
function target(w, h) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function resize() { CW = cv.clientWidth || 1; CH = cv.clientHeight || 1; const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(8, Math.round(CW * r)), h = Math.max(8, Math.round(CH * r)); if (w === GW && h === GH) return; GW = cv.width = w; GH = cv.height = h; RT.forEach(r => { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); }); RT = [target(w, h), target(w >> 2, h >> 2), target(w >> 2, h >> 2)]; }

// 그릴 것 모으기: 바닥(under) → 경고 → 서 있는 것(stand) → 빛(over) → 경고 테두리 → 맨 위(top)
const LS = { under: [], stand: [], over: [], top: [] }, ORD = ['under', 'stand', 'over', 'top']; let pool = [], pn = 0; const TELE = [], lights = [], WAVES = [];
const VIEW = { x: 0, z: 0, pitch: .93, dist: 36, fov: .56, shx: 0, shy: 0, chroma: 0, hurt: 0, amb: [.80, .69, .80], flash: [1, 1, 1, 0], bloom: .5, over: 1 };
function raw(list, name, x, y, z) { let l = LAYER[name]; if (l === undefined && (l = fetchArt(name)) === undefined) return null; SLOTU[l] = FRM; const i = pool[pn] || (pool[pn] = {}); pn++; i.l = l; i.x = x; i.y = y; i.z = z; i.k = z; i.r = i.g = i.b = i.a = 1; i.ox = i.oy = 0; i.m = i.add = i.fl = i.lit = i.dis = i.hot = i.bend = i.hue = i.flow = 0; i.seed = 1; i.kp = KEEPD || list === 'top' ? 1 : 0; LS[list].push(i); return i; }
// 간단히 놓기: m 0=발밑 기준 세움, 1=바닥에 눕힘, 2=가운데 기준 세움
let PP = 0, papered = null, KEEPD = 0; // KEEPD: 깜깜할 때도 제 빛깔로 보일 것(소녀)
function put(list, name, x, y, z, w, h, o) { if (papered && o && o.add && (PP || name === 'star')) { const q = papered(name, o); name = q[0]; o = q[1]; w *= q[2]; h *= q[2]; if (list === 'over' && o.m === 1) list = 'under'; } const i = raw(list, name, x, y, z); if (!i) return; o = o || 0; const r = o.rot || 0, c = Math.cos(r), s = Math.sin(r); i.ux = w * c; i.uy = w * s; i.vx = -h * s; i.vy = h * c; if (!o.m) { i.ox = i.vx * .5; i.oy = i.vy * .5; } i.m = o.m === 1 ? 1 : 0; const q = o.c; if (q) { i.r = q[0]; i.g = q[1]; i.b = q[2]; } if (o.a !== undefined) i.a = o.a; i.add = o.add || 0; i.fl = o.fl || 0; i.lit = o.lit || 0; i.dis = o.dis || 0; i.hot = o.hot || 0; i.bend = o.lean || 0; i.hue = o.hue || 0; i.flow = o.flow || 0; i.seed = o.seed || 1; if (o.k !== undefined) i.k = o.k; if (o.kp) i.kp = 1; return i; }
const tele = o => TELE.push(o);
function camPos() { const s = Math.sin(VIEW.pitch), c = Math.cos(VIEW.pitch), f = 1 / Math.tan(VIEW.fov / 2); return { s, c, f, ex: VIEW.x + VIEW.shx, ey: VIEW.dist * s, ez: VIEW.z + VIEW.dist * c + VIEW.shy }; }
function toScreen(x, y, z) { const k = camPos(), dx = x - k.ex, dy = y - k.ey, dz = z - k.ez, w = -dy * k.s - dz * k.c; let X = (dx * k.f * CH / CW / w * .5 + .5) * CW, Y = (.5 - (dy * k.c - dz * k.s) * k.f / w * .5) * CH; const r = VIEW.roll; if (r) { const c = Math.cos(r), s = Math.sin(r), q = 1 + Math.abs(r) * 1.9, a = X - CW / 2, b = CH / 2 - Y; X = CW / 2 + (c * a + s * b) * q; Y = CH / 2 - (c * b - s * a) * q; } return [X, Y, k.f * CH * .5 / w]; }
function toGround(px, py) { const k = camPos(), nx = (px / CW * 2 - 1) * CW / CH / k.f, ny = (1 - py / CH * 2) / k.f, dy = ny * k.c - k.s, dz = -ny * k.s - k.c, t = -k.ey / dy; return [k.ex + nx * t, k.ez + dz * t]; }
let TT = 0;
function render(dt) {
  resize(); TT += dt || 0; let k = camPos(), asp = GH / GW; const la = new Float32Array(56), lc = new Float32Array(42), lamp = () => { la.fill(0); lc.fill(0); lights.sort((a, b) => Math.hypot(a.x - VIEW.x, a.z - VIEW.z) - Math.hypot(b.x - VIEW.x, b.z - VIEW.z)); lights.slice(0, 14).forEach((l, i) => { la.set([l.x, l.z, l.r, l.p], i * 4); lc.set(l.c, i * 3); }); }; lamp();
  const DK = VIEW.dark, sd = new Float32Array(48); if (DK && DK.k > 0) DK.S.slice(-12).forEach((o, i) => sd.set([o.x, o.z, o.r, o.w], i * 4)); const dark = p => { gl.uniform1f(p.uDk, DK ? DK.k : 0); if (DK && DK.k > 0) { gl.uniform1f(p.uDc, DK.c || 0); gl.uniform4fv(p.uSd, sd); } };
  const cam = p => { gl.useProgram(p.p); gl.uniform3f(p.uEye, k.ex, k.ey, k.ez); gl.uniform2f(p.uPitch, k.s, k.c); gl.uniform2f(p.uF, k.f * asp, k.f); }, lit = p => { gl.uniform4fv(p.uL, la); gl.uniform3fv(p.uLc, lc); const q = VIEW.dim || 1; gl.uniform3f(p.uAmb, VIEW.amb[0] * q, VIEW.amb[1] * q, VIEW.amb[2] * q); };
  const ground = r => { gl.bindFramebuffer(gl.FRAMEBUFFER, r.f); gl.viewport(0, 0, r.w, r.h); gl.disable(gl.BLEND); cam(GP); lit(GP); dark(GP); gl.uniform2f(GP.uC, VIEW.x, VIEW.z - 4); gl.uniform1f(GP.uK, VIEW.land || 0); { const q = VIEW.sh; gl.uniform2f(GP.uSh, q ? q[0] : 999, q ? q[1] : 999); } gl.uniform1f(GP.uT, TT % 1000); gl.uniform2f(GP.uO, VIEW.ox || 0, VIEW.oz || 0); gl.bindVertexArray(qvao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
  LS.stand.sort((a, b) => a.k - b.k); let n = 0; const st = {}; for (const q of ORD) { st[q] = n; for (const i of LS[q]) { if (n >= MAXI) break; const j = n++ * NF; data[j] = i.x; data[j + 1] = i.y; data[j + 2] = i.z; data[j + 3] = i.l; data[j + 4] = i.ux; data[j + 5] = i.uy; data[j + 6] = i.vx; data[j + 7] = i.vy; data[j + 8] = i.r; data[j + 9] = i.g; data[j + 10] = i.b; data[j + 11] = i.a; data[j + 12] = i.ox; data[j + 13] = i.oy; data[j + 14] = i.m + (i.kp ? .25 : 0); data[j + 15] = i.add; data[j + 16] = i.fl; data[j + 17] = i.lit; data[j + 18] = i.dis; data[j + 19] = i.hot; data[j + 20] = i.bend; data[j + 21] = i.hue; data[j + 22] = i.flow; data[j + 23] = i.seed; } } st.end = n;
  gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * NF));
  const draw = (a, b) => { if (b <= a) return; cam(SP); lit(SP); dark(SP); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); for (let i = 0; i < 6; i++) gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, NF * 4, a * NF * 4 + i * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b - a); };
  const warn = over => { if (!TELE.length) return; cam(TP); gl.bindVertexArray(qvao); gl.uniform1f(TP.uT, TT); gl.uniform1f(TP.uOver, over); for (const t of TELE) { if (over && t.sh === 5) continue; gl.uniform4f(TP.uP, t.x, t.z, t.r || 0, t.r2 || 0); gl.uniform4f(TP.uD, t.dir || 0, t.arc || 0, t.len || 0, t.hw || 0); gl.uniform4f(TP.uS, t.sh, t.p || 0, t.a === undefined ? 1 : t.a, 0); gl.uniform3fv(TP.uCol, t.c || [.93, .08, .2]); const h = new Float32Array(16); (t.holes || []).forEach((o, i) => h.set([o.x, o.z, o.r, 0], i * 4)); gl.uniform4fv(TP.uH, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
  const scene = r => { ground(r); draw(0, st.stand); warn(0); draw(st.stand, st.top); warn(1); draw(st.top, n); }, V = VIEW.peek;
  if (V) { if (!PKT || PKT.w !== V.rect[2] || PKT.h !== V.rect[3]) { if (PKT) { gl.deleteTexture(PKT.t); gl.deleteFramebuffer(PKT.f); } PKT = target(V.rect[2], V.rect[3]); } const s = { x: VIEW.x, z: VIEW.z, dist: VIEW.dist, shx: VIEW.shx, shy: VIEW.shy }; Object.assign(VIEW, { x: V.x, z: V.z, dist: V.dist, shx: 0, shy: 0 }); k = camPos(); asp = PKT.h / PKT.w; lamp(); scene(PKT); Object.assign(VIEW, s); k = camPos(); asp = GH / GW; lamp(); }
  scene(RT[0]);
  gl.disable(gl.BLEND); gl.bindVertexArray(qvao); gl.useProgram(BP.p); gl.viewport(0, 0, RT[1].w, RT[1].h);
  const blur = (a, b, x, y, th) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(BP.d, x / RT[1].w, y / RT[1].h); gl.uniform1f(BP.th, th); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  blur(RT[0], RT[1], 1, 0, .8); blur(RT[1], RT[2], 0, 1, 0); blur(RT[2], RT[1], 2.2, 0, 0); blur(RT[1], RT[2], 0, 2.2, 0);
  const wv = new Float32Array(16); WAVES.slice(-4).forEach((w, i) => { const p = toScreen(w.x, w.y || 0, w.z); wv.set([p[0] / CW, 1 - p[1] / CH, w.r * p[2] / CH, w.s], i * 4); });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, GW, GH); gl.useProgram(FP.p); gl.uniform1i(FP.S, 0); gl.uniform1i(FP.B, 1); gl.uniform1f(FP.bl, VIEW.bloom); gl.uniform1f(FP.ch, VIEW.chroma); gl.uniform1f(FP.hurt, VIEW.hurt); gl.uniform1f(FP.asp, GW / GH); gl.uniform1f(FP.rl, VIEW.roll || 0); gl.uniform4fv(FP.uW, wv); gl.uniform4fv(FP.fl, VIEW.flash);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, RT[2].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT[0].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (V) { gl.uniform1f(FP.bl, 0); gl.uniform1f(FP.ch, 0); gl.uniform1f(FP.hurt, 0); gl.uniform4fv(FP.uW, new Float32Array(16)); gl.uniform4fv(FP.fl, [1, 1, 1, 0]); gl.viewport(V.rect[0], GH - V.rect[1] - V.rect[3], V.rect[2], V.rect[3]); gl.bindTexture(gl.TEXTURE_2D, PKT.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  FRM++; for (const q in LS) LS[q].length = 0; pn = 0; TELE.length = 0; lights.length = 0; return n;
}
