// Przednia szyba widziana z fotela: krople załamujące obraz, spływające strużki, śnieg i wycieraczki.
// Rysowana na gotowym obrazie w pełnej rozdzielczości, wszystko policzone wprost ze wzorów, bez tekstur.
import * as THREE from 'three';
const V4=THREE.Vector4;
// pióra: oś x, oś s (metry w górę szyby od podstawy), długość; obie osie jak w aucie z kierownicą po lewej
export const PIORA=[[.665,-.035,1.02],[-.02,-.050,.98]],KAT0=.045,KAT=1.62;
const FS=`precision highp float;
uniform sampler2D tH,tZ;uniform vec2 uRs,uNF;uniform float uT,uRain,uSn,uAc,uRun,uDir,uV,uNt;uniform vec4 uW,uBl[2],uPk;vec2 OF=vec2(0.);uniform vec3 uAmb,uPv,uLkS;varying vec3 vP;varying float vW;
float sceneZ(){float z=texture2D(tZ,gl_FragCoord.xy/uRs).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,1.)).x,h3(vec3(i+vec2(1,0),1.)).x,f.x),mix(h3(vec3(i+vec2(0,1),1.)).x,h3(vec3(i+vec2(1,1),1.)).x,f.x),f.y);}
// ile sekund temu przeszło tędy pióro
float lw(vec2 c){float m=99.;if(uW.x<.5)return m;for(int i=0;i<2;i++){vec2 q=c-uBl[i].xy;float r=length(q),a=atan(q.y,-q.x)-KAT0;if(r>uBl[i].z*.24&&r<uBl[i].z&&a>0.&&a<KAT){float t=acos(1.-2.*a/KAT)/6.2832;m=min(m,min(fract(uW.y-t),fract(uW.y+t))*uW.z);}}return m;}
// odległość w głąb pola wycieranego (ujemna: poza nim)
float pole(vec2 c){float m=-9.;for(int i=0;i<2;i++){vec2 q=c-uBl[i].xy;float r=length(q),a=atan(q.y,-q.x)-KAT0;m=max(m,min(min(uBl[i].z-r,r-uBl[i].z*.24),min(a,KAT-a)*r));}return m;}
float px;vec3 N;float M,B;
void kropla(vec2 W,float c,float P,float sd,float am,float ob){float cs=cos(ob),sn=sin(ob);vec2 X=mat2(cs,-sn,sn,cs)*W/c,g=floor(X),f=X-g;float a=h3(vec3(g,sd)).x,cy=uT/P+a*9.,k=floor(cy),age=fract(cy)*P;vec3 r=h3(vec3(g,sd+3.+mod(k,97.)));am*=smoothstep(.30,.10,px/c);if(r.z>am)return;
  vec2 ce=.5+(r.xy-.5)*.74;float R=min(mix(.10,.42,r.z/am*r.z/am),.49-max(abs(ce.x-.5),abs(ce.y-.5)));vec2 cw=(g+ce)*c;if(length(f-ce)>R*1.7)return;cw=mat2(cs,sn,-sn,cs)*cw-OF;{float l=lw(cw);if(age>l||l<90.&&r.z>am*.42)return;}
  R*=smoothstep(-.02,.06,age)*(1.-.18*exp(-age*2.))*smoothstep(P,P-.5,age);vec2 e=mat2(cs,sn,-sn,cs)*(f-ce);e.y/=1.+.35*uV;float t=atan(e.y,e.x);R*=.86+.09*sin(t*2.+r.x*6.3)+.05*sin(t*3.+r.y*6.3);
  float d=length(e)/max(R,1e-3),aa=px/(c*max(R,.02)),m=smoothstep(1.+aa,1.-aa-.10,d);if(m>M){M=m;N=vec3(e/max(R,1e-3),d);B=1.;}}
void struga(vec2 W,float c,float sd,float am){W.x+=.0050*sin(W.y*23.+sd)+.0024*sin(W.y*61.+sd*3.);float l=floor(W.x/c),a=h3(vec3(l,sd,7.)).x,H=.46,run=uRun*(.55+.9*a)+.022*sin(uT*(1.1+a)+a*40.),y=(W.y-run)/H+a*17.,k=floor(y);vec3 r=h3(vec3(l,mod(k,331.),sd));if(r.z>am)return;
  float x0=(l+.28+.44*r.x)*c,yh=.5+.32*uDir,u=(y-k-yh)*H*uDir,dx=W.x-x0;if(abs(dx)>.013)return;vec2 cw=vec2(x0,W.y-(y-k-yh)*H)-OF;float s=mix(.0024,.0042,r.y);
  if(lw(cw)>.75){vec2 e=vec2(dx/s,u/(s*(1.25+uV)));if(u<0.)e.x*=1.+.35*smoothstep(0.,-2.,e.y);float d=length(e),m=smoothstep(1.+px/s,.86-px/s,d);if(m>M){M=m;N=vec3(e.x,e.y*uDir,d);B=1.;}}
  if(u<0.&&u>-.34&&lw(W-OF)>.55){float w=s*.42*(1.+u/.34),g=floor(W.y/.0105),b=h3(vec3(l,g,sd+5.)).x,cy=(fract(W.y/.0105)-.5)*.0105,wet=smoothstep(-.11,0.,u);
    float d1=abs(dx)/max(w*.8,1e-4),m=wet*smoothstep(1.+px/w,.7,d1)*.8;vec2 e=vec2(dx+(b-.5)*w,cy)/(s*(.25+.40*b));float d2=length(e),m2=(1.-wet*.6)*step(.35,b)*smoothstep(1.+px/s*2.5,.8,d2);if(m>M){M=m;N=vec3(dx/max(w,1e-4),0.,d1);B=.6;}if(m2>M){M=m2;N=vec3(e,d2);B=1.;}}}
// płatek przyklejony do szkła: najpierw biały kłębek, po chwili kropla wody
float S,Sh;
void platek(vec2 W,float c,float P,float sd,float am,float ob){float cs=cos(ob),sn=sin(ob);vec2 X=mat2(cs,-sn,sn,cs)*W/c,g=floor(X),f=X-g;float a=h3(vec3(g,sd)).x,cy=uT/P+a*9.,k=floor(cy),age=fract(cy)*P;vec3 r=h3(vec3(g,sd+3.+mod(k,97.)));if(r.z>am)return;
  vec2 ce=.5+(r.xy-.5)*.6;float R=min(mix(.16,.40,r.x),.48-max(abs(ce.x-.5),abs(ce.y-.5)));if(length(f-ce)>R*1.5)return;vec2 cw=mat2(cs,sn,-sn,cs)*((g+ce)*c)-OF;{float l=lw(cw);if(age>l||l<90.&&r.z>am*.6)return;}
  float mt=smoothstep(P*.30,P*.62,age);vec2 e=f-ce;float t=atan(e.y,e.x)+r.y*6.,rg=.74+(vn(e*c*900.+r.xy*50.)-.5)*.85+(vn(e*c*2600.+r.xy*90.)-.5)*.45;float d=length(e)/max(R*mix(1.,.55,mt)*rg,1e-3),aa=px/(c*R);
  float m=smoothstep(1.+aa,.25-aa,d)*smoothstep(0.,.05,age)*.9;if(mt<1.&&m*(1.-mt)>S){S=m*(1.-mt);Sh=.72+.5*vn(e*c*1700.+3.);}float rw=R*.50*smoothstep(P,P-.5,age),dw=length(e)/max(rw,1e-3),mw=smoothstep(1.+aa*2.,.86-aa*2.,dw)*smoothstep(.2,.8,mt);if(mw>M){M=mw;N=vec3(e/max(rw,1e-3),dw);B=.7;}}
vec3 sm(vec2 u){return min(texture2D(tH,clamp(u,.004,.996)).rgb,vec3(24.));}
void main(){if(sceneZ()<vW+.22)discard;vec2 W=vec2(vP.x,(uPv.x-vP.z)*uPv.y),sc=gl_FragCoord.xy/uRs;float as=uRs.x/uRs.y;px=max(length(vec2(dFdx(W.x),dFdy(W.x))),length(vec2(dFdx(W.y),dFdy(W.y))))*.55;M=0.;S=0.;Sh=1.;N=vec3(0.);B=1.;float tw=lw(W);
  if(uRain>.01){float k=smoothstep(0.,.5,uRain);kropla(W,.0085,3.1,11.,.46*k,.31);kropla(W,.0150,4.3,23.,.52*k,.93);OF=vec2(.3);kropla(W+.3,.0250,6.1,37.,.42*uRain,.12);OF=vec2(0.);struga(W,.034,3.,.62*uRain);OF=vec2(.017);struga(W+.017,.061,9.,.50*uRain);OF=vec2(0.);}
  if(uSn>.01){platek(W,.013,2.6,51.,.50*uSn,.5);OF=vec2(.2);platek(W+.2,.024,3.4,67.,.42*uSn,1.1);OF=vec2(0.);struga(W,.075,5.,.20*uSn);
    float o=-pole(W);if(o>0.){float lf=vn(W*9.+3.),sz=.006+.026*lf*lf,br=exp(-pow((o-sz*.8)/sz,2.))*(.25+.95*smoothstep(.30,.75,vn(W*21.+7.)))*(1.-.55*smoothstep(.5,1.1,W.y)),ma=smoothstep(.02,.10,o)*(.30+.75*smoothstep(.30,.02,W.y)+.55*smoothstep(.55,.80,abs(W.x)))*(1.-.6*smoothstep(1.0,1.35,W.y)),n=vn(W*38.)*.5+vn(W*93.)*.3+vn(W*260.)*.2,v=max(br*smoothstep(.0,.35,uAc),ma*uAc)+(n-.5)*.95,gr=vn(W*430.),m=smoothstep(.34,.80,v+(gr-.5)*.30)*.95;if(m>S){S=m;Sh=.66+.34*smoothstep(.4,1.1,v)+.30*(gr-.5)+.22*(vn(W*120.)-.5);}}}
  vec3 c=vec3(0.);float A=0.;
  // cienki film wody tuż za piórem: łuki, które zaraz znikają
  if(uW.x>.5&&tw<.5){float fl=exp(-tw*9.)*max(uRain,uSn*.5);vec2 q=W-uBl[0].xy;float r=length(q),n=vn(vec2(r*230.,atan(q.y,-q.x)*5.))-.5;A=fl*.75;c=sm(sc+vec2(n*.020,n*.026)*fl);c*=1.-.10*fl;}
  // woda zbierana przez pióro: wałek przed gumą, który zostaje na skraju pola
  if(uW.x>.5&&uRain>.05){float th=KAT0+KAT*(.5-.5*cos(6.2832*uW.y)),kr=sin(6.2832*uW.y)>0.?1.:-1.;vec2 di=vec2(-cos(th),sin(th)),no=vec2(sin(th),cos(th))*kr;for(int i=0;i<2;i++){vec2 q=W-uBl[i].xy;float L=uBl[i].z,t=dot(q,di),s=dot(q,no),n=vn(vec2(t*46.,uT*3.+float(i)*9.)),n2=vn(vec2(t*150.,uT*5.)),w=(.006+.016*n*n+.006*n2)*min(1.,uRain*1.6);float m=smoothstep(L*.24,L*.30,t)*smoothstep(L+.01,L-.03,t)*smoothstep(-.004,.002,s)*smoothstep(w,w*.55,s)*abs(sin(6.2832*uW.y));if(m>M){M=m*.92;float u=clamp(s/w,0.,1.);N=vec3(no.x*(u-.4)*1.8+(n2-.5)*.8,-no.y*(u-.4)*1.8+(n-.5)*.8,.35+.55*u);B=1.;}}}
  if(M>0.){vec2 o=vec2(-N.x,N.y);float d=min(N.z,1.),q=.055+.155*d;vec2 u=sc-o*q*vec2(1./as,1.)*B,e=vec2(.0035/as,.0035);vec3 k=(sm(u+e)+sm(u-e)+sm(u+vec2(e.x,-e.y))+sm(u+vec2(-e.x,e.y)))*.25;
    k*=mix(1.05,mix(.46,.74,uSn),smoothstep(.55,1.02,d));k+=uAmb*1.3*smoothstep(.26,.05,length(o-vec2(-.30,.42)))*B+uAmb*.35*smoothstep(.55,.95,d)*smoothstep(.1,-.8,o.y);c=mix(c,k,M);A=max(A,M);A=mix(A,1.,M);}
  if(S>0.){float ya=dot(uAmb,vec3(.33));vec3 k=(mix(uAmb,vec3(ya)*vec3(.95,1.,1.07),.7)*1.75+uLkS)*Sh;c=mix(c,k,S);A=mix(A,1.,S*.96);}
  // pęknięta szyba klejona: pajęczyna z punktu uderzenia, zostaje na miejscu
  if(uPk.x>.01){vec2 q=W-uPk.yz;float r=length(q),an=atan(q.y,q.x),sk=an*5.73,n=floor(sk),j=.35*vn(vec2(r*9.,n*3.)),lp=px*1.3+.0004;float ra=abs(fract(sk+j)-.5)*r*.35,rn=abs(fract((r+.035*vn(vec2(an*4.,r*3.)))*8.)-.5)*.125,rm=.18+uPk.x*1.25,fa=smoothstep(rm,rm*.35,r);
    float ln=max(smoothstep(lp*2.2,lp*.4,ra),smoothstep(lp*1.8,lp*.3,rn)*step(.28,h3(vec3(n,floor(r*8.),4.)).x))*fa,ce=smoothstep(.02+.07*uPk.x,0.,r+.02*vn(q*90.));vec2 nz=(vec2(h3(vec3(n,floor(r*8.),1.)).x,h3(vec3(n,floor(r*8.),2.)).x)-.5)*.012*fa*uPk.x;vec3 bg=sm(sc+nz);float k=max(ln*.85,ce*(.55+.45*vn(W*420.)));
    float w=max(smoothstep(.0,.25,fa*uPk.x)*.85,k);if(w>.02){vec3 base=A>.01?c:bg;vec3 g=mix(base,uAmb*1.9+bg*.55+uLkS*.4,k);c=mix(base,g,1.);A=max(A,w);}}
  // wycieraczki: pióro z gumą i ramię, rozmyte ruchem
  if(uW.w>.5){float th=KAT0+KAT*(.5-.5*cos(6.2832*uW.y)),om=abs(KAT*.5*sin(6.2832*uW.y)*6.2832/uW.z);vec2 di=vec2(-cos(th),sin(th)),no=vec2(sin(th),cos(th));for(int i=0;i<2;i++){float L=uBl[i].z;vec2 q=W-uBl[i].xy;float t=dot(q,di),s=dot(q,no),b=om*max(t,0.)*.0055+px;
      float hw=.0062*smoothstep(L+.004,L-.03,t)+.0012,g=(1.-smoothstep(hw,hw+b*2.,abs(s)))*min(1.,hw*1.6/(hw+b*.55))*smoothstep(L*.24-.004,L*.24+.004,t)*smoothstep(L+.003,L-.003,t);
      float u=clamp(t/(L*.62),0.,1.),sa=s+.030*(1.-u)*step(0.,1.),ha=mix(.0115,.0062,u),ar=(1.-smoothstep(ha,ha+b*2.,abs(sa)))*min(1.,ha*1.6/(ha+b*.55))*smoothstep(L*.62+.02,L*.62+.012,t)*step(-.03,t);
      float cl=(1.-smoothstep(.011,.011+b*2.,abs(s+.004)))*smoothstep(.030,.026,abs(t-L*.62));float m=max(max(g,ar),cl);vec3 k=vec3(.0035)+uAmb*(.020+.055*smoothstep(.35,.9,sa/ha)*step(g,ar)+.05*uSn*vn(W*300.));if(uSn>.3){float z=smoothstep(.55,.95,vn(vec2(t*14.,i==0?3.:9.))+.3*vn(vec2(t*160.,s*200.)))*uSn;k=mix(k,uAmb*1.2,z*.35);}c=mix(c,k,m);A=mix(A,1.,m);}}
  if(A<.012)discard;gl_FragColor=vec4(c,min(A,1.)*.90);}`;
export class Szyba{
  constructor(kab,post,fx,U){this.k=kab;this.sc=new THREE.Scene();this.ac=0;this.run=0;this.dir=1;const u=this.u={tH:post.u.tH,tZ:fx.uR.tZ,uRs:fx.uR.uRs,uNF:fx.uR.uNF,uT:{value:0},uRain:{value:0},uSn:{value:0},uAc:{value:0},uRun:{value:0},uDir:{value:1},uV:{value:0},uNt:{value:0},uW:{value:new V4(0,0,1.5,1)},uPk:{value:new V4()},uBl:{value:PIORA.map(p=>new V4(...p,0))},uAmb:U.uAmb,uLkS:{value:new THREE.Color()},uPv:{value:new THREE.Vector3(kab.z1,kab.sk,0)}};
    // alfa w buforze: .9·maska tam, gdzie coś leży na szkle; końcowy przebieg nie rozmywa tych miejsc ruchem
    const m=this.m=new THREE.Mesh(kab.ws.geometry,new THREE.ShaderMaterial({uniforms:u,defines:{KAT0:KAT0.toFixed(4),KAT:KAT.toFixed(4)},transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.ZeroFactor,
      vertexShader:'varying vec3 vP;varying float vW;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);vW=gl_Position.w;}',fragmentShader:FS.replace(/float KAT0?;/g,'')}));m.frustumCulled=false;m.matrixAutoUpdate=false;this.sc.add(m)}
  update(dt,W,v,p,okres,lamp){const u=this.u,sn=W.snow>.05?W.snow:0;u.uT.value=(u.uT.value+dt)%3600;u.uRain.value=W.rain;u.uSn.value=sn;this.ac=Math.max(0,Math.min(1,this.ac+dt*(sn>.05?.030*sn:-.05)));u.uAc.value=this.ac;
    // pęd powietrza pcha wodę w górę szyby, na postoju spływa w dół
    const g=(v-9)/14,q=Math.max(-.07,Math.min(.75,g<0?g*.11:g*.30));if(Math.abs(q)>.012)this.dir=Math.sign(q);u.uDir.value+=(this.dir-u.uDir.value)*Math.min(1,dt*3);this.run+=q*dt;u.uRun.value=this.run;u.uV.value=Math.max(0,Math.min(1,(v-10)/30));const w=u.uW.value;w.x=W.rain>.05||sn>.05?1:0;w.y=p;w.z=okres;u.uLkS.value.setRGB(...lamp)}
  pek(s,c){this.u.uPk.value.set(s,c.x,Math.max(.12,(this.k.z1-c.z)*this.k.sk*.62),0)}
  render(r,cam){const w=this.k.ws;w.updateWorldMatrix(true,false);this.m.matrix.copy(w.matrixWorld);this.m.matrixWorldNeedsUpdate=true;const a=r.autoClear;r.autoClear=false;r.render(this.sc,cam);r.autoClear=a}
}
