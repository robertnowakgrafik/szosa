// Obraz końcowy: scena HDR z głębią, cienie kontaktowe, odbicia ekranowe na mokrej drodze, promienie słońca, mgła dolinna, bloom, gradacja
import * as THREE from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COM=`uniform sampler2D tC,tZ,tA;uniform mat4 uIP,uP,uV,uIV;uniform vec2 uPx;uniform vec3 uCam;uniform float uFr;varying vec2 v;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 vp(vec2 u,float z){vec4 p=uIP*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}`;
export class Post{
  constructor(ren,q){this.ren=ren;this.q=q;const H=THREE.HalfFloatType;this.sc=new THREE.WebGLRenderTarget(4,4,{type:H,samples:q.msaa});this.sc.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);this.ha=new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});this.hb=new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});this.cm=new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});
    const u=this.u={tC:{value:this.sc.texture},tZ:{value:this.sc.depthTexture},tA:{value:null},uIP:{value:new THREE.Matrix4()},uP:{value:new THREE.Matrix4()},uV:{value:new THREE.Matrix4()},uIV:{value:new THREE.Matrix4()},uPx:{value:new THREE.Vector2()},uCam:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3()},uSunC:{value:new THREE.Color()},uSunV:{value:0},uFogC:{value:new THREE.Color()},uVal:{value:0},uBase:{value:0},uT:{value:0},uRain:{value:0},tR:{value:null},uRM:{value:new THREE.Matrix4()},uRk:{value:0},uRd:{value:75},uRO:{value:new THREE.Vector3()},uRN:{value:new THREE.Vector3(0,1,0)},uFr:{value:0},uSV:{value:new THREE.Vector3()},uCloud:{value:0},uCT:{value:0},tH:{value:null},uPVP:{value:new THREE.Matrix4()},uIVP:{value:new THREE.Matrix4()},uCI:{value:new THREE.Matrix4()},uCP:{value:new THREE.Matrix4()},uJ:{value:new THREE.Vector2()},uOut:{value:new THREE.Vector2()},uReset:{value:1},tE:{value:null},uKey:{value:.5},uShut:{value:.5},uWl:{value:-1e9},uWi:{value:-1e9},uIns:{value:0},uUn:{value:0}};
    const M=(f,d={})=>new FullScreenQuad(new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:COM+f,depthTest:false,depthWrite:false,defines:d}));
    this.ao=M(`uniform vec3 uSun,uSV;uniform float uSunV,uT;void main(){float cs=0.;float z=texture2D(tZ,v).r;float ao=1.;
      if(z<.99999){vec3 p=vp(v,z);vec2 e=uPx*2.;vec3 a=vp(v+vec2(e.x,0.),texture2D(tZ,v+vec2(e.x,0.)).r)-p,b=p-vp(v-vec2(e.x,0.),texture2D(tZ,v-vec2(e.x,0.)).r),c=vp(v+vec2(0.,e.y),texture2D(tZ,v+vec2(0.,e.y)).r)-p,d=p-vp(v-vec2(0.,e.y),texture2D(tZ,v-vec2(0.,e.y)).r);vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 n=normalize(cross(dx,dy));
        float dist=-p.z;if(dist<120.){float R=mix(.55,2.2,smoothstep(4.,50.,dist)),rs=clamp(R*uP[1][1]*.5/dist,.004,.16),s=0.,j=h(gl_FragCoord.xy+uFr*5.3)*6.283;for(int i=0;i<NS;i++){float f=(float(i)+.5)/float(NS),an=j+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*rs*sqrt(f)*vec2(uP[0][0]/uP[1][1],1.);vec2 q=v+o;if(q.y<.002||q.x<.001||q.x>.999)continue;vec3 g=vp(q,texture2D(tZ,q).r)-p;float l=dot(g,g);s+=max(0.,dot(g,n)-.012*dist*.12-.01)/(l+.02*R)*smoothstep(R*R*2.2,R*R*.4,l);}ao=clamp(1.-s*1.55*R/float(NS)*1.6,0.,1.);ao=mix(ao,1.,smoothstep(70.,120.,dist));
        if(dist<70.&&uSV.z!=0.&&dot(n,uSV)>.0){float st=(.05+dist*.010),t=st*(.3+h(gl_FragCoord.xy+uFr*3.1+9.));for(int i=0;i<CSN;i++){vec3 q=p+n*.015*(1.+dist*.12)+uSV*t;vec4 s4=uP*vec4(q,1.);vec2 u=s4.xy/s4.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d=-q.z+vp(u,texture2D(tZ,u).r).z;if(d>.012+dist*.002&&d<st*4.+.12){cs=1.;break;}t+=st;st*=1.25;}cs*=smoothstep(70.,45.,dist);}}}
      float sh=0.;if(uSunV>.01){vec2 d=(uSun.xy-v);float L=length(d*vec2(uP[1][1]/uP[0][0],1.));if(L<1.4){float j=h(gl_FragCoord.xy+7.);for(int i=0;i<14;i++){vec2 q=v+d*(float(i)+j)/14.*.92;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)sh+=step(.99999,texture2D(tZ,q).r);}sh=sh/14.*pow(max(0.,1.-L/1.4),2.2);}}
      gl_FragColor=vec4(ao,sh,z<.99999?-vp(v,z).z:9e3,cs);}`,{NS:q.ao||8,CSN:q.ao>9?9:6});
    this.bl=M(`uniform vec2 uD;void main(){vec4 c=texture2D(tA,v);float s=0.,w=0.,g=0.,k2=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec4 q=texture2D(tA,v+vec2(i,j)*uPx*2.);float k=exp(-abs(q.z-c.z)*6./(1.+c.z*.12));s+=q.x*k;w+=k;g+=q.y;k2+=q.w*k;}gl_FragColor=vec4(s/w,g/25.,c.z,k2/w);}`);
    this.co=M(`uniform sampler2D tR;uniform mat4 uRM;uniform float uRk,uRd;uniform vec3 uRO,uRN;uniform vec3 uSunC,uFogC;uniform float uWl,uWi,uIns,uUn;uniform float uSunV,uVal,uBase,uT,uRain,uCloud,uCT;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void woda(inout vec3 c,float t,float d,float m){if(t<=0.)return;vec3 w=(uFogC*.75+uSunC*.012)*mix(vec3(.055,.27,.235),vec3(.075,.155,.115),m)*exp(-max(d,0.)*.16);c*=exp(-t*mix(vec3(.50,.16,.21),vec3(.95,.62,.75),m));c=mix(w,c,exp(-t*mix(.30,.70,m)));}
      void main(){vec2 vw=v+uUn*.0035*vec2(sin(v.y*21.+uT*2.3),cos(v.x*17.-uT*1.9));vec4 c4=texture2D(tC,vw);vec3 c=c4.rgb;float z=texture2D(tZ,v).r;vec3 p=vp(v,z);float dist=length(p);vec3 wp=(uIV*vec4(p,1.)).xyz;
      float rf=clamp(-c4.a,0.,1.);
      #ifdef AO
      vec4 a=texture2D(tA,v);float ao=mix(1.,a.x,.88);c*=mix(vec3(1.),vec3(ao)*mix(vec3(1.),vec3(1.06,1.,.94),1.-ao),1.-rf*.7);c*=1.-a.w*.42*uCloud*(1.-rf*.6);
      #endif
      if(z<.99999&&uCloud>.01){vec2 q=wp.xz*.0021+vec2(uCT*.011,uCT*.006);float cl=vn(q)*.6+vn(q*2.3+4.)*.28+vn(q*5.1+9.)*.12;c*=mix(vec3(1.),vec3(.50,.55,.64),smoothstep(.50,.66,cl)*uCloud);}
      #ifdef SSR
      if(rf>.02){vec2 rp=wp.xz*vec2(1.6,1.6);vec3 nw=normalize(vec3((h(floor(rp*7.))-.5)*.006+sin(wp.x*2.1+uT*1.5)*.010*uRain,1.,(h(floor(rp*7.)+5.)-.5)*.006+sin(wp.z*2.7-uT*1.9)*.010*uRain));vec3 n=normalize((uV*vec4(nw,0.)).xyz),vd=normalize(p),r=reflect(vd,n);float fr=.03+.97*pow(1.-max(0.,-dot(vd,n)),5.);float st=.12+dist*.02,t=st*h(gl_FragCoord.xy+fract(uT)*31.);vec3 hit=vec3(0.);float ok=0.,pw=uRk*smoothstep(uRd,uRd*.37,dist)*smoothstep(.55,.18,abs(dot(wp-uRO,uRN)));
        if(pw<.98)for(int i=0;i<SSR;i++){vec3 q=p+r*t;vec4 s=uP*vec4(q,1.);vec2 u=s.xy/s.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.||s.w<0.)break;float zz=texture2D(tZ,u).r;float d=-vp(u,zz).z,e=-q.z-d;if(zz>.99999&&i==SSR-1){hit=texture2D(tC,u).rgb;ok=.8;}if(e>0.&&e<st*2.2+.25){vec3 m=vec3(0.);for(int k=-1;k<=1;k++)m+=texture2D(tC,u+vec2(float(k)*.0016,float(k)*.004)*(1.-rf*.7)*2.).rgb;hit=m/3.;vec2 g=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(1.),vec2(.92),u);ok=g.x*g.y;break;}t+=st;st*=1.17;}
        if(pw>.02){vec4 q=uRM*vec4(wp,1.);vec2 u=q.xy/q.w+nw.xz*vec2(.55,.9);float j=h(gl_FragCoord.xy+uFr*2.7),sp=mix(.17,.030,rf)*smoothstep(1.,14.,dist+3.);vec3 m=vec3(0.);float w=0.;for(int k=0;k<7;k++){float o=(float(k)+j)/7.-.35;vec2 a=u+vec2((h(vec2(float(k),j*91.))-.5)*sp*.10,o*sp);if(a.y<.001||a.y>.999||a.x<.001||a.x>.999)continue;float g=exp(-o*o*5.);m+=min(texture2D(tR,a).rgb,vec3(14.))*g;w+=g;}if(w>0.){hit=mix(hit,m/w,pw);ok=max(ok,pw);ok=mix(ok,1.,pw);}}
        c=mix(c,min(hit,vec3(14.)),ok*clamp(.035+fr*2.1,0.,1.)*rf);}
      #endif
      if(z<.99999&&uVal>0.){float y=wp.y-uBase,f=1.-exp(-uVal*dist*exp(-max(y,-6.)*.085));c=mix(c,uFogC+uSunC*.05*pow(max(0.,dot(normalize(wp-uCam),normalize(uCam*0.+uSunDirW()))),6.),clamp(f,0.,.85));}
      #ifdef AO
      c+=uSunC*a.y*uSunV*.11;
      #endif
      if(uWl>-1e8||uWi>-1e8){vec3 d=normalize(wp-uCam);float L=z<.99999?dist:4e3,wv=.011*sin(d.x*9.+uT*2.1)+.008*sin(d.z*13.-uT*2.7);
        if(uWl>-1e8){float s0=uIns>.5?1.45:.16,y0=uCam.y+d.y*s0-uWl-wv;if(y0<0.&&L>s0){float t=L-s0;if(d.y>0.)t=min(t,-y0/d.y);woda(c,t,-y0,0.);}if(L>s0)c+=(uFogC*.5+.002)*smoothstep(.022,.0,abs(y0));}
        if(uIns>.5&&uWi>-1e8){float l=min(L,1.45),a=uCam.y+d.y*.12-uWi-wv*.6,b=uCam.y+d.y*l-uWi-wv*.6,t=a<0.?(b<0.?l:l*a/(a-b)):(b<0.?l*b/(b-a):0.);woda(c,t,0.,1.);c+=(uFogC*.4+.002)*smoothstep(.012,.0,abs(a));}}
      gl_FragColor=vec4(c,1.);}`.replace('uSunDirW()','uSD').replace('uniform vec3 uSunC,uFogC;','uniform vec3 uSunC,uFogC,uSD;'),{...(q.ao?{AO:1}:{}),...(q.ssr?{SSR:q.ssr}:{})});u.uSD={value:new THREE.Vector3(0,1,0)};
    // wektory ruchu aut w ruchu: osobny, mały obraz z przesunięciem od poprzedniej klatki
    const WD=q.wek?{WEK:1}:{};u.tV={value:null};u.tW={value:null};u.uVPj={value:new THREE.Matrix4()};u.uVPu={value:new THREE.Matrix4()};u.uNr={value:.12};
    if(q.wek){this.vl=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}));this.vs=new THREE.Scene();this.vs.matrixWorldAutoUpdate=false;this.vp=[];
      this.vm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tZ:u.tZ,uVPj:u.uVPj,uVPu:u.uVPu,uPVP:u.uPVP,uNr:u.uNr},vertexShader:'attribute vec4 iP0,iP1,iP2;uniform mat4 uVPj,uVPu,uPVP;varying vec4 a,b;void main(){vec4 p=vec4(position,1.),w=instanceMatrix*p,o=vec4(dot(iP0,p),dot(iP1,p),dot(iP2,p),1.);a=uVPu*w;b=uPVP*o;gl_Position=uVPj*w;}',
        fragmentShader:'uniform sampler2D tZ;uniform float uNr;varying vec4 a,b;void main(){float w=1./gl_FragCoord.w;if(gl_FragCoord.z>texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r+(.25+w*.02)*uNr/(w*w))discard;gl_FragColor=vec4((a.xy/a.w-b.xy/b.w)*.5,1.,1.);}'})}
    const VEL=`uniform mat4 uPVP,uIVP,uCI,uCP;
#ifdef WEK
uniform sampler2D tV;
#endif
vec2 prevUv(vec2 u,float z){
#ifdef WEK
 vec4 mv=texture2D(tV,u);if(mv.z>.5)return u-mv.xy;
#endif
 vec4 w=uIVP*vec4(vec3(u,z)*2.-1.,1.);w/=w.w;vec4 l=uCI*w;vec4 pw=w;if(abs(l.x)<1.12&&l.y>.0&&l.y<1.7&&abs(l.z)<2.55)pw=uCP*l;vec4 p=uPVP*pw;return p.xy/p.w*.5+.5;}`;
    this.taa=M(VEL+`uniform sampler2D tH,tW;uniform vec2 uJ,uOut;uniform float uReset;
vec3 T(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 U(vec3 c){return c/max(1e-4,1.-max(c.r,max(c.g,c.b)));}
vec3 cat(vec2 u){vec2 s=u*uOut,t1=floor(s-.5)+.5,f=s-t1,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,o=w2/w12;vec2 a=(t1-1.)/uOut,b=(t1+2.)/uOut,m=(t1+o)/uOut;vec4 r=vec4(0.);
  r+=vec4(texture2D(tH,vec2(m.x,a.y)).rgb,1.)*w12.x*w0.y;r+=vec4(texture2D(tH,vec2(a.x,m.y)).rgb,1.)*w0.x*w12.y;r+=vec4(texture2D(tH,m).rgb,1.)*w12.x*w12.y;r+=vec4(texture2D(tH,vec2(b.x,m.y)).rgb,1.)*w3.x*w12.y;r+=vec4(texture2D(tH,vec2(m.x,b.y)).rgb,1.)*w12.x*w3.y;return max(r.rgb/r.a,0.);}
void main(){vec2 sz=1./uPx,pj=v+uJ*uPx,tx=pj*sz,ce=floor(tx)+.5;vec3 m1=vec3(0.),m2=vec3(0.),acc=vec3(0.);float wa=0.,zc=1.,best=0.;vec2 zu=pj;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 p=ce+vec2(i,j),u=p*uPx;vec3 c=T(max(texture2D(tC,u).rgb,0.));m1+=c;m2+=c*c;vec2 d=p-tx;float w=exp(-dot(d,d)*2.1);acc+=c*w;wa+=w;best=max(best,w);float z=texture2D(tZ,u).r;if(z<zc){zc=z;zu=u;}}
  vec3 cur=acc/wa,mu=m1/9.,sg=sqrt(max(m2/9.-mu*mu,0.));vec2 pu=prevUv(zu,zc)-zu+v+uJ*uPx-uJ*uPx;pu+=uJ*uPx*0.;
  vec2 vel=v-pu;float sp=length(vel*uOut);bool off=any(lessThan(pu,vec2(0.)))||any(greaterThan(pu,vec2(1.)));
  vec3 H=T(cat(pu));float g=mix(1.35,.85,clamp(sp*.05,0.,1.));vec3 lo=mu-sg*g,hi=mu+sg*g;vec3 cn=.5*(hi+lo),ex=.5*(hi-lo)+1e-4,dv=(H-cn);float mx=max(abs(dv.x/ex.x),max(abs(dv.y/ex.y),abs(dv.z/ex.z)));if(mx>1.)H=cn+dv/mx;
  float al=mix(.055,.13,clamp(sp*.03,0.,1.))*mix(1.,clamp(best*1.25,.25,1.),UPS);
#ifdef WEK
  if(!off&&abs(texture2D(tW,pu).z-texture2D(tV,zu).z)>.5)al=max(al,.92); // miejsce odsłonięte przez auto: stary obraz nie pasuje
#endif
  if(off||uReset>.5)al=1.;vec3 o=U(mix(H,cur,al));gl_FragColor=vec4(all(lessThan(abs(o),vec3(1e4)))?o:vec3(0.),1.);}`,{UPS:(q.rs||1)<1?'1.':'0.',...WD});
    // przednia szyba nigdy nie jest idealnie czysta: smugi po piórach rozciągają latarnie w krzyż, a tłusty film zbiera wokół nich poświatę
    this.sd=M(`uniform vec2 uOut;uniform float uKs;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int k=0;k<4;k++)s+=max(min(texture2D(tC,v+(vec2(i,k)-1.5)*1.5/uOut).rgb,vec3(26.))-uKs,0.);gl_FragColor=vec4(s/16.,1.);}`);this.sg=M(`uniform sampler2D tH;uniform vec2 uOut;vec3 b(vec2 u){return texture2D(tA,clamp(u,.002,.998)).rgb;}void main(){float as=uOut.x/uOut.y,j=0.;vec3 s=vec3(0.);for(int i=-SMN;i<=SMN;i++){float t=(float(i)+j)/float(SMN)*.30,w=exp(-abs(t)*8.5);s+=(b(v+vec2(-.17/as,1.)*t)+b(v+vec2(.40/as,1.)*t)*.8)*w;}gl_FragColor=vec4(min(s*.17/float(SMN)*10.,vec3(20.)),1.);gl_FragColor.rgb+=min(texture2D(tH,v).rgb,vec3(6.));}`,{SMN:q.ao>6?24:18});this.sl=M(`uniform vec2 uOut;void main(){vec3 g=vec3(0.);float w=0.;for(int i=-4;i<=4;i++)for(int k=-5;k<=5;k++){vec2 o=vec2(i,k);float q=exp(-length(o)*.62);g+=texture2D(tA,v+o*24./uOut).rgb*q;w+=q;}gl_FragColor=vec4(g/w*1.15,1.);}`);this.so=new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});u.uKs={value:1.1};this.sr=new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});this.sq=this.sr.clone();this.smu=0;
    this.cp=M('void main(){vec3 c=texture2D(tC,v).rgb;gl_FragColor=vec4(all(lessThan(abs(c),vec3(1e4)))?c:vec3(0.),1.);}');
    this.ex=M(`uniform sampler2D tH,tE;uniform float uReset,uKey;void main(){float s=0.,w=0.;for(int i=0;i<9;i++)for(int j=0;j<7;j++){vec2 u=(vec2(i,j)+.5)/vec2(9.,7.);float k=exp(-dot(u-vec2(.5,.55),u-vec2(.5,.55))*5.);s+=log(1e-4+dot(min(texture2D(tH,u).rgb,vec3(8.)),vec3(.25,.6,.15)))*k;w+=k;}float a=exp(s/w),p=texture2D(tE,vec2(.5)).r;gl_FragColor=vec4(uReset>.5?a:mix(p,a,uKey),0.,0.,1.);}`);
    const R1=()=>new THREE.WebGLRenderTarget(1,1,{type:H,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),RO=()=>new THREE.WebGLRenderTarget(4,4,{type:H,depthBuffer:false});this.h=[RO(),RO()];this.e=[R1(),R1()];this.fo=RO();this.fr=0;this.VEL=VEL;
    if(q.bloom)this.bloom=new UnrealBloomPass(new THREE.Vector2(64,64),.2,.55,2.2);
    this.fin=new FullScreenQuad(new THREE.ShaderMaterial({defines:WD,depthTest:false,depthWrite:false,uniforms:{tDiffuse:{value:this.fo.texture},uPx:{value:new THREE.Vector2()},tZ:u.tZ,tA:u.tA,tE:u.tE,uPVP:u.uPVP,uIVP:u.uIVP,uCI:u.uCI,uCP:u.uCP,tV:u.tV,uSun:u.uSun,uSunC:u.uSunC,uSunV:u.uSunV,uShut:u.uShut,uAuto:{value:1},uExp:{value:.8},uT:u.uT,uSp:{value:0},uWetL:{value:0},uAsp:{value:1},uSat:{value:1.05},uCold:{value:0},uWarm:{value:0},uFade:{value:0},uKam:{value:1},uDis:{value:0},uNoc:{value:0},uSzy:{value:0},uStary:{value:0},uZia:{value:0},uNas:{value:0},tSg:{value:this.sr.texture},uSmu:{value:0},uZk:{value:0},uSzk:{value:0},uNfs:{value:0}},vertexShader:VS,fragmentShader:`
uniform sampler2D tDiffuse,tZ,tA,tE,tSg;uniform float uSmu;uniform vec3 uSun,uSunC;uniform float uSunV,uShut,uAuto;uniform vec2 uPx;
`+VEL+`
uniform float uExp,uT,uSp,uWetL,uAsp,uSat,uCold,uWarm,uFade,uKam,uDis,uNoc,uSzy,uStary,uZia,uNas,uZk,uSzk,uNfs;varying vec2 v;
// próbka do rozmycia: nie bierze słupka ani deski na niebo, ani kropel na drogę
float wn(vec2 q,float s,vec4 t){if(uSzk<.5)return 1.;return step(.95,t.a)*(1.-abs(step(texture2D(tZ,q).r,uZk)-s));}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=A*max(c,1e-10);c=clamp((log2(c)+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return B*c;}
// szum i kompresja rejestratora
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=v,c=v-.5;float r=length(c*vec2(uAsp,1.));if(uDis>.0){float rm=.25*(uAsp*uAsp+1.);u=.5+c*(1.+uDis*r*r)/(1.+uDis*rm);}if(uStary>.5){float f=floor(uT*18.);u+=vec2(h(vec2(f,2.))-.5,(h(vec2(f,5.))-.5)*1.6)*.0022;}vec2 v0=u;
 if(uWetL>.01){for(int k=0;k<2;k++){float s=k==0?9.:17.;vec2 p=v*vec2(uAsp,1.)*s;p.y+=uT*(k==0?.10:.03)*(.4+h(vec2(floor(p.x),3.)));vec2 g=floor(p),f=fract(p)-.5;float n=h(g+float(k)*19.);float life=fract(uT*.22+n*7.);vec2 o=f-(vec2(h(g+3.),h(g+8.))-.5)*.55;float R=(.10+.22*n)*(1.-life*.6);float d=length(o*vec2(1.,.82));if(n>1.-uWetL*.34&&d<R){float z=1.-d/R;u-=o*z*z*(3.-2.*z)*.42/s;}}}
 vec2 ca=c*r*r*mix(.0012,.0004+uDis*.003,uKam);vec3 col=vec3(texture2D(tDiffuse,u+ca).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-ca).b);
 vec3 n1=texture2D(tDiffuse,u+vec2(uPx.x,0.)).rgb+texture2D(tDiffuse,u-vec2(uPx.x,0.)).rgb+texture2D(tDiffuse,u+vec2(0.,uPx.y)).rgb+texture2D(tDiffuse,u-vec2(0.,uPx.y)).rgb;vec3 lo=n1*.25;
 if(uKam<.5)col+=clamp((col-lo)*.62,-.18*lo-.004,.18*lo+.004);
 else{ // mała matryca: kolor w niższej rozdzielczości, zlany drobny szczegół, wyostrzone krawędzie
  vec2 k=uPx*1.9;vec3 w4=(texture2D(tDiffuse,u+vec2(k.x,k.y)).rgb+texture2D(tDiffuse,u+vec2(-k.x,k.y)).rgb+texture2D(tDiffuse,u+vec2(k.x,-k.y)).rgb+texture2D(tDiffuse,u-k).rgb)*.25;const vec3 Y=vec3(.25,.65,.10);float yc=dot(col,Y),yl=dot(lo,Y),yw=dot(w4,Y);
  float ct=abs(yc-yw)/(yw+.02),fl=smoothstep(.12,.02,ct)*.16;float y=mix(yc,yw,fl);y+=clamp((yc-mix(yl,yw,.5))*.30*(1.-fl),-.08*yl-.001,.08*yl+.001);vec3 ch=mix(w4,lo,.35);col=max(vec3(0.),ch*(max(y,0.)/max(dot(ch,Y),1e-4)));col=min(col,vec3(max(y,0.))*6.+.02);}
 float na=uSzk>.5?step(texture2D(tDiffuse,u).a,.95)*clamp(texture2D(tDiffuse,u).a*1.12,0.,1.):0.,wn0=uSzk>.5?step(texture2D(tZ,v0).r,uZk):0.;
 {vec2 ve=(1.-na)*(v0-prevUv(v0,texture2D(tZ,v0).r))*uShut;float L=length(ve);if(L>.0006){ve*=min(1.,.045/L);float j=h(gl_FragCoord.xy+uT*7.)-.5;vec3 a=col;float w=1.;for(int i=1;i<9;i++){vec2 q=u+ve*((float(i)+j)/8.-.5);vec4 t=texture2D(tDiffuse,q);float g=wn(q,wn0,t);a+=t.rgb*g;w+=g;}col=a/w;}}
 // smugi prędkości: rozmycie promieniowe na obrzeżach, środek ostry
 if(uSp>.01){vec2 d=v-vec2(.5,.52);float r2=dot(d*vec2(uAsp,1.),d*vec2(uAsp,1.)),k=smoothstep(.05,.42,r2)*uSp*.060;{vec4 P=uIVP*vec4(v*2.-1.,texture2D(tZ,v).r*2.-1.,1.);vec3 Q=(uCI*vec4(P.xyz/P.w,1.)).xyz;if(all(lessThan(abs(Q-vec3(0.,.65,.1)),vec3(1.25,.85,2.5))))k=0.;}k*=1.-na;float j=h(gl_FragCoord.xy+uT*11.);vec3 a=col;float w=1.;for(int i=1;i<9;i++){vec2 q=u-d*k*(float(i)+j)/8.;vec4 t=texture2D(tDiffuse,q);float g=wn(q,wn0,t);a+=t.rgb*g;w+=g;}col=mix(col,a/w,smoothstep(.02,.12,r2));}
 // flara obiektywu i aureola: widoczność słońca z przebiegu promieni
 if(uSunV>.01){vec2 sp=uSun.xy-.5,p=v-.5;vec2 as=vec2(uAsp,1.);float vis=texture2D(tA,clamp(uSun.xy,.01,.99)).y*smoothstep(1.1,.6,length(sp*2.));vis*=vis;vec3 F=vec3(0.);for(int i=0;i<5;i++){float k=i==0?-.35:i==1?-.75:i==2?.45:i==3?-1.25:.18,rr=i==0?.045:i==1?.10:i==2?.025:i==3?.16:.03;float d=length((p-sp*k)*as);F+=smoothstep(rr,rr*.82,d)*(.35+.65*smoothstep(rr*.4,rr,d))*(i==0?vec3(.5,.9,.5):i==1?vec3(.3,.5,1.):i==2?vec3(1.,.6,.3):i==3?vec3(.6,.35,.8):vec3(1.,.8,.5));}
  vec2 q=(p-sp)*as;float an=atan(q.y,q.x),d=length(q);float star=pow(abs(cos(an*3.+.4)),60.)*.5+pow(abs(cos(an*4.+1.1)),90.)*.3;F=F*.05+vec3(1.,.9,.75)*(star*exp(-d*9.)*1.2+exp(-d*5.)*.22);col+=mix(F,vec3(1.,.95,.88)*(exp(-d*3.2)*.34+.035)+F*.12,uKam)*uSunC*vis*uSunV*.30;}
 if(uSmu>.01){vec2 q=v0*vec2(uAsp,1.);float gr=.45+1.1*vn2(q*7.+3.)*(.55+.9*vn2(q*46.));col+=texture2D(tSg,v0).rgb*uSmu*gr*(1.-wn0);}
 float ea=texture2D(tE,vec2(.5)).r*uExp;col*=mix(1.,clamp(pow(.17/max(ea,.002),.42),.72,1.7),uAuto);

 if(uKam>.5){ // obraz prosto z kamery: krzywa wideo z przepalonym niebem, neutralna biel, bez filmowej barwy
  col=max(col,0.)*uExp*mix(1.,.64,uNoc)*mix(vec3(1.),vec3(1.05,1.,.93),uWarm);col*=mix(vec3(1.),vec3(.97,1.,1.03),uCold*.6);
  if(uSzy>.0){float g=smoothstep(.62,.0,v.y);float st=vn2(vec2(v.x*7.,v.y*2.6))*.6+vn2(vec2(v.x*23.+4.,v.y*5.))*.4;col+=uSunC*uSzy*g*(.0016+.0040*smoothstep(.45,.8,st));col+=uSunC*uSzy*.0011;float sm=vn2(v*vec2(uAsp,1.)*3.1+7.)*vn2(v*vec2(uAsp,1.)*11.);col=mix(col,vec3(dot(col,vec3(.33)))*1.06+.002,sm*.13);}
  col+=.0022*uSunV*uSunC*.25;col*=1.-.17*smoothstep(.4,1.15,r);
  vec3 x=col*1.12,y=1.-exp(-x*1.30);float ym=1.-exp(-dot(x,vec3(.25,.62,.13))*1.30);y=mix(y,vec3(ym),.10+.25*smoothstep(.65,1.,ym));y=min(y*1.055,1.);col=mix(12.92*y,1.055*pow(max(y,1e-5),vec3(1./2.4))-.055,step(.0031308,y));
  if(uStary>.5){ // taśma 16 mm z lat 50.: czerń i biel, ziarno, rysy, migotanie
   float f=floor(uT*18.),g=dot(col,vec3(.24,.60,.16));g=pow(g,1.06);g=mix(g,g*g*(3.-2.*g),.42);g*=.955+.07*h(vec2(f,11.));vec2 e=v/uPx/max(1.,1./(uPx.y*900.));g+=((vn2(e*.55+f*13.)+vn2(e*.27+f*7.)*.7)/1.7-.5)*(.05+.0024*uZia*100.)*(1.-.5*abs(g-.45));
   for(int i=0;i<2;i++){float sx=h(vec2(floor(uT*(.7+float(i)*.4)),float(i)*7.+3.)),on=step(.55,h(vec2(floor(uT*(.7+float(i)*.4)),float(i)+31.)));g+=on*smoothstep(uPx.x*1.1,0.,abs(v.x-sx-.002*sin(v.y*3.+uT)))*.20*(h(vec2(floor(v.y*40.),f))*.6+.4);}
   vec2 dc=v*vec2(uAsp,1.)*7.,di=floor(dc);float dn=h(di+f*3.7);if(dn>.988){vec2 o=fract(dc)-.5-(vec2(h(di+f),h(di+f+9.))-.5)*.7;g+=(dn>.994?.5:-.4)*smoothstep(.055*h(di+2.)+.02,.0,length(o*vec2(1.,1.+h(di)*2.)));}
   g*=1.-.55*smoothstep(.42,1.05,r);g=.035+g*.93;gl_FragColor=vec4(clamp(g*vec3(1.02,1.,.955),0.,1.)*(1.-uFade),1.);return;}
  col=mix(col,col*col*(3.-2.*col),.26);float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat*mix(.93,.80,uNoc));col=mix(vec3(.016,.017,.018),vec3(1.),col);
  col*=mix(vec3(.985,1.004,.992),vec3(1.),smoothstep(.2,.7,l));
  // kamera nasobna: mocniejszy kontrast, chłodniejsze cienie, lekko zmatowione światła
  if(uNas>.5){vec3 s=col*col*(3.-2.*col);col=mix(col,s,.30);float l2=dot(col,vec3(.3,.6,.1));col=mix(vec3(l2),col,.90);col*=mix(vec3(.93,1.,1.05),vec3(1.02,1.,.97),smoothstep(.05,.6,l2));col*=1.-.30*smoothstep(.45,1.1,r);}
  if(uZia>.001){vec2 px=v/uPx/max(1.,1./(uPx.y*1100.));float dk=1.-smoothstep(.05,.55,l),q=floor(uT*30.),n=(vn2(px*.62+q*17.3)+vn2(px*.31+q*9.1)-1.);col+=uZia*(n*mix(.05,.10,dk)*(1.+uNoc*.6)*(1.-.75*smoothstep(.6,1.,l)));}
  col+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*.004;
  gl_FragColor=vec4(clamp(col,0.,1.)*(1.-uFade),1.);return;}
 if(uNfs>.5){ // nocny film: poziome smugi świateł, granat w cieniach, bursztyn w światłach, mocny kontrast
  {vec3 s=vec3(0.);float j=h(gl_FragCoord.xy+uT*3.)-.5;for(int i=0;i<10;i++){float x=(float(i)-4.5+j)*.030,w=exp(-abs(x)*11.);vec3 t=texture2D(tDiffuse,vec2(clamp(v.x+x,.002,.998),v.y)).rgb;s+=max(min(t,vec3(9.))-1.7,0.)*w;}col+=s*vec3(.30,.55,1.)*.012*(.25+.75*uNoc);}
  col=max(col,0.)*uExp;col*=1.-.42*smoothstep(.38,1.12,r);vec3 a=agx(col*1.22);a=pow(max(a,0.),vec3(1.30));float l=dot(a,vec3(.2126,.7152,.0722));
  a*=mix(mix(vec3(.93,1.,1.06),vec3(.70,.96,1.30),uNoc),mix(vec3(1.03,1.,.95),vec3(1.07,1.,.92),uNoc),smoothstep(.04,.55,l));l=dot(a,vec3(.2126,.7152,.0722));a=mix(vec3(l),a,1.12);a=mix(a,a*a*(3.-2.*a),.50);a=max(a*1.05-.010,0.)+vec3(.004,.008,.014)*uNoc;
  float g=h(gl_FragCoord.xy+fract(uT)*61.)+h(gl_FragCoord.yx*1.3+fract(uT)*37.)-1.;a+=g*(.010+uZia*.09)*(1.-.6*l);gl_FragColor=vec4(clamp(a,0.,1.)*(1.-uFade),1.);return;}
 col=max(col,0.)*uExp*mix(vec3(1.),vec3(1.075,1.,.885),uWarm);col*=1.-.36*smoothstep(.35,1.1,r);
 col=pow(agx(col*1.12),vec3(1.24));{float l0=dot(col,vec3(.3,.6,.1));col*=mix(vec3(.955,1.,1.05),vec3(1.015,1.,.985),smoothstep(.08,.65,l0));}float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat*1.20);col=max(vec3(0.),(col-.022)*1.022);col=mix(col,col*col*(3.-2.*col),.46);col*=mix(vec3(1.),vec3(.95,.99,1.05),uCold);
 col+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*(.004+uZia*.09);gl_FragColor=vec4(col*(1.-uFade),1.);}`}))}
  size(w,h){const rs=this.q.rs||1,W=Math.max(8,Math.round(w*rs)),H=Math.max(8,Math.round(h*rs)),a=W>>1,b=H>>1;this.w=W;this.hh=H;this.sc.setSize(W,H);this.cm.setSize(W,H);this.vl?.forEach(t=>t.setSize(W,H));this.ha.setSize(a,b);this.hb.setSize(a,b);for(const t of[...this.h,this.fo])t.setSize(w,h);this.sr.setSize(Math.max(8,Math.round(w/3)),Math.max(8,Math.round(h/3)));this.sq.setSize(Math.max(8,Math.round(w/6)),Math.max(8,Math.round(h/6)));this.so.setSize(Math.max(8,Math.round(w/24)),Math.max(8,Math.round(h/24)));this.bloom?.setSize(w,h);this.u.uPx.value.set(1/W,1/H);this.u.uOut.value.set(w,h);this.fin.material.uniforms.uPx.value.set(1/w,1/h);this.fin.material.uniforms.uAsp.value=w/h;this.cut=true}
  wektory(vpU,cam){const r=this.ren,u=this.u,f=this.fr&1,A=this.vl[f];u.tV.value=null;u.tW.value=this.vl[1-f].texture;u.uVPu.value.copy(vpU);u.uVPj.value.multiplyMatrices(u.uP.value,u.uV.value);u.uNr.value=cam.near;
    if(this.auta&&!this.vp.length)for(const k of this.auta.K)for(const l of k){const m=new THREE.InstancedMesh(l.m.geometry,this.vm,0);m.instanceMatrix=l.m.instanceMatrix;m.frustumCulled=false;m.z=l.m;this.vs.add(m);this.vp.push(m)}
    for(const m of this.vp){m.count=m.z.count;m.visible=m.z.visible&&m.count>0}
    const c=r.getClearColor(new THREE.Color),al=r.getClearAlpha(),ac=r.autoClear;r.setRenderTarget(A);r.setClearColor(0,0);r.clear();r.autoClear=false;if(this.vp.some(m=>m.visible))r.render(this.vs,cam);r.autoClear=ac;r.setClearColor(c,al);u.tV.value=A.texture}
  render(scene,cam,over,carM,glass){const r=this.ren,u=this.u,f=this.fr++,hal=(i,b)=>{let x=0,q=1/b;while(i>0){x+=(i%b)*q;i=Math.floor(i/b);q/=b}return x-.5};
    const n=(this.q.rs||1)<1?18:8,jx=hal(f%n+1,2),jy=hal(f%n+1,3),pm=cam.projectionMatrix,o8=pm.elements[8],o9=pm.elements[9];cam.updateMatrixWorld();const vpU=new THREE.Matrix4().multiplyMatrices(pm,cam.matrixWorldInverse);
    pm.elements[8]-=2*jx/this.w;pm.elements[9]-=2*jy/this.hh;cam.projectionMatrixInverse.copy(pm).invert();u.uJ.value.set(jx,jy);
    r.setRenderTarget(this.sc);r.clear();r.render(scene,cam);u.uP.value.copy(pm);u.uIP.value.copy(cam.projectionMatrixInverse);u.uV.value.copy(cam.matrixWorldInverse);u.uIV.value.copy(cam.matrixWorld);u.uCam.value.copy(cam.position);u.uFr.value=f%64;
    pm.elements[8]=o8;pm.elements[9]=o9;cam.projectionMatrixInverse.copy(pm).invert();u.uIVP.value.copy(vpU).invert();
    if(!this.pvp){this.pvp=vpU.clone();this.pcm=carM.clone()}if(this.pp&&this.pp.distanceTo(cam.position)>12)this.cut=true;this.pp=cam.position.clone();if(this.cut){this.pvp.copy(vpU);this.pcm.copy(carM)}u.uPVP.value.copy(this.pvp);if(this.vl)this.wektory(vpU,cam);u.uCI.value.copy(carM).invert();u.uCP.value.copy(this.pcm);u.uReset.value=this.cut?1:0;
    const s=u.uSD.value.clone().multiplyScalar(500).add(cam.position).project(cam);u.uSun.value.set(s.x*.5+.5,s.y*.5+.5,s.z);this.sv=s.z<1&&u.uSD.value.dot(new THREE.Vector3(0,0,-1).transformDirection(cam.matrixWorld))>0?this.sunK||0:0;u.uSunV.value=this.sv;u.uSV.value.copy(u.uSD.value).transformDirection(cam.matrixWorldInverse);
    if(this.q.ao){u.tA.value=null;r.setRenderTarget(this.ha);this.ao.render(r);u.tA.value=this.ha.texture;r.setRenderTarget(this.hb);this.bl.render(r);u.tA.value=this.hb.texture}
    r.setRenderTarget(this.cm);this.co.render(r);const c0=u.tC.value,H=this.h[f&1],P=this.h[1-(f&1)];u.tC.value=this.cm.texture;u.tH.value=P.texture;r.setRenderTarget(H);this.taa.render(r);
    u.tC.value=H.texture;if(this.smu>.01){const a0=u.tA.value;r.setRenderTarget(this.sq);this.sd.render(r);const h0=u.tH.value;u.tA.value=this.sq.texture;r.setRenderTarget(this.so);this.sl.render(r);u.tH.value=this.so.texture;r.setRenderTarget(this.sr);this.sg.render(r);u.tA.value=a0;u.tH.value=h0}this.fin.material.uniforms.uSmu.value=this.smu;r.setRenderTarget(this.fo);this.cp.render(r);if(over){const ac=r.autoClear;r.autoClear=false;r.render(over,cam);r.autoClear=ac}u.tC.value=c0;
    const E=this.e[f&1],Q=this.e[1-(f&1)];u.tH.value=H.texture;u.tE.value=Q.texture;r.setRenderTarget(E);this.ex.render(r);u.tE.value=E.texture;
    if(this.bloom)this.bloom.render(r,null,this.fo,0,false);if(glass){u.tH.value=H.texture;r.setRenderTarget(this.fo);glass.render(r,cam)}{const n=cam.near,f=cam.far,k=glass?1.75:0;this.fin.material.uniforms.uZk.value=k?(f-n*f/k)/(f-n):0;this.fin.material.uniforms.uSzk.value=glass?1:0}r.setRenderTarget(null);this.fin.render(r);this.pvp.copy(vpU);this.pcm.copy(carM);this.cut=false}
}
