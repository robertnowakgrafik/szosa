// Fizyka: nadwozie z punktów o masie połączonych belkami (sprężyna + tłumik + plastyczność + pękanie), krok 0,5 ms.
import {clamp,lerp,smooth,height,roadDist,gravel,HALF} from './world.js';
export let DT=.0005; export const G=9.81;
export function setRate(car,fast){ // fast: 2000 Hz; oszczędnie: 1000 Hz na bardziej miękkich belkach
  DT=fast?.0005:.001;const q=fast?1:.5;for(let e=0;e<car.nb;e++){car.K[e]=car.K0[e]*q;car.C[e]=car.C0[e]*(fast?1:.55)}}
export const ZK=[-2.25,-1.9,-1.5,-1.05,-.6,-.15,.3,.75,1.15,1.5,1.9,2.25];
const tab=(a,z)=>{if(z<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(z<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i];return q+(s-q)*(z-p)/(r-p)}return a[a.length-1][1]};
const Tp=[[-2.3,.90],[-2.2,.965],[-1.62,1.02],[-1.52,1.05],[-.95,1.385],[-.6,1.43],[-.1,1.435],[.22,1.39],[1,.985],[1.4,.945],[1.9,.855],[2.15,.775],[2.3,.68]];
// typy nadwozia: coupé i trzydrzwiowy hatchback (obie bryły własnego projektu)
export const BODY={hatch:false,rear:-2.27};let Bp=[[-2.3,.86],[-1.6,.935],[0,.935],[1,.905],[1.9,.79],[2.3,.61]];
// niskie auto sportowe z silnikiem z tyłu: siatka dopasowana do modelu z auto.json
function setGT(){BODY.gt=true;BODY.rear=-2.08;L0Y=.15;L1Y=.52;WR=.372;R0=2;R1=7;[-2.06,-1.78,-1.45,-1.05,-.6,-.15,.3,.78,1.15,1.5,1.9,2.25].forEach((z,i)=>ZK[i]=z);
  Tp.splice(0,Tp.length,[-2.1,.92],[-1.8,1.0],[-1.6,1.04],[-1.2,1.09],[-.8,1.13],[-.4,1.15],[0,1.14],[.4,1.08],[.8,1.0],[1.2,.91],[1.6,.85],[1.8,.82],[2,.75],[2.2,.65],[2.3,.60]);Bp=[[-2.1,.80],[-1.8,.92],[-1.4,.96],[0,.95],[.6,.94],[1.2,.87],[1.6,.83],[1.9,.72],[2.3,.52]];
  HW=[[-2.1,.90],[-1.9,1.0],[-1.7,1.03],[1.6,1.02],[1.8,1.0],[2,.90],[2.2,.74],[2.3,.62]];WHEELS.forEach((w,i)=>{w[0]=(i%2?-1:1)*.895;w[1]=i<2?1.345:-1.45})}
// zwykłe kombi z silnikiem z przodu: profil zmierzony na modelu z auto.json
function setKombi(){BODY.gt=false;BODY.kombi=true;BODY.rear=-2.30;L0Y=.20;L1Y=.54;WR=.32;R0=1;R1=7;[-2.24,-1.92,-1.5,-1.05,-.6,-.15,.3,.75,1.15,1.52,1.9,2.25].forEach((z,i)=>ZK[i]=z);
  Tp.splice(0,Tp.length,[-2.35,1.04],[-2.24,1.12],[-2.1,1.40],[-1.9,1.46],[-1.3,1.50],[-.5,1.50],[-.1,1.48],[.3,1.42],[.5,1.35],[.75,1.21],[1.0,1.06],[1.15,1.01],[1.5,.95],[1.9,.88],[2.1,.82],[2.3,.72]);
  Bp=[[-2.35,.90],[-2.1,1.0],[-1.8,1.02],[-1.0,1.0],[0,.965],[.8,.94],[1.2,.90],[1.6,.85],[1.9,.76],[2.3,.60]];
  HW=[[-2.4,.74],[-2.2,.81],[-2.0,.86],[-1.7,.90],[1.4,.90],[1.7,.88],[1.9,.85],[2.1,.78],[2.3,.62]];WHEELS.forEach((w,i)=>{w[0]=(i%2?-1:1)*.767;w[1]=i<2?1.356:-1.34})}
export function setBody(h){if(h=='kombi')return setKombi();if(h=='gt')return setGT();BODY.hatch=h;if(!h)return;BODY.rear=-2.03;
  [-2.0,-1.72,-1.40,-1.02,-.6,-.15,.3,.78,1.15,1.5,1.9,2.25].forEach((z,i)=>ZK[i]=z);R0=1;
  Tp.splice(0,Tp.length,[-2.06,.83],[-1.99,.90],[-1.93,.985],[-1.58,1.36],[-1.48,1.41],[-1.0,1.455],[-.4,1.475],[0,1.468],[.27,1.42],[1.06,.985],[1.45,.935],[1.9,.855],[2.15,.775],[2.3,.68]);
  Bp=[[-2.06,.80],[-1.95,.90],[-1.6,.965],[0,.94],[1,.905],[1.9,.79],[2.3,.61]]}
// położenie w tylnej części przeliczone na układ projektowy detali tyłu
export const mapZ=z=>BODY.hatch&&z<-1.70?-1.70+(z+1.70)*1.727:z;
export const topY=z=>{let s=0;for(let i=-3;i<=3;i++)s+=tab(Tp,z+i*.022);return s/7};
export const beltY=z=>tab(Bp,z);
let HW=[[-2.3,.75],[-2.18,.81],[-1.9,.85],[-1.3,.875],[0,.88],[1.3,.875],[1.9,.835],[2.1,.78],[2.22,.70],[2.3,.62]];export const halfW=z=>tab(HW,mapZ(z));
const LX=(j,z)=>halfW(z)*[.93,1,.95,.70][j];let L0Y=.24,L1Y=.56;
const LY=(j,z)=>j==0?L0Y:j==1?L1Y:j==2?beltY(z):Math.max(topY(z),beltY(z)+.12);
let R0=2,R1=7; // stacje z węzłami dachu
export const WHEELS=[[.745,1.32],[-.745,1.32],[.745,-1.28],[-.745,-1.28]];export let WR=.325;
export class Car{
  constructor(){
    this.id={};const X=[],M=[];this.nk=[];
    for(let k=0;k<12;k++)for(let j=0;j<4;j++){if(j==3&&(k<R0||k>R1))continue;for(let i=0;i<5;i++){
      this.id[i+','+j+','+k]=X.length/3;X.push((i/2-1)*LX(j,ZK[k]),LY(j,ZK[k]),ZK[k]);
      let m=[7.6,4.8,3,2.2][j];if(BODY.gt){if(k>=1&&k<=3&&i>0&&i<4&&j<2)m+=10.5;if(k>=8&&k<=10&&i>0&&i<4&&j<2)m+=7.5}else{if(k>=8&&k<=10&&i>0&&i<4&&j<2)m+=15;if(k>0&&k<3&&j<2)m+=4}if(k>2&&k<7&&j==0)m+=3;M.push(m);this.nk.push([i,j,k]);}}
    const n=this.n=M.length;this.rest=new Float64Array(X);this.p=new Float64Array(n*3);this.v=new Float64Array(n*3);this.f=new Float64Array(n*3);this.im=new Float64Array(M.map(m=>1/m));this.m=new Float64Array(M);this.mass=M.reduce((a,b)=>a+b);
    this.dmg=new Float32Array(n);this.scr=new Float32Array(n);this.gy=new Float64Array(n);this.gn=new Float64Array(n*3);
    // belki: wszystkie pary w każdej komórce siatki
    const seen=new Set(),B=[];
    for(let k=0;k<11;k++)for(let j=0;j<3;j++){if(j==2&&(k<R0||k>=R1))continue;for(let i=0;i<4;i++){
      const c=[];for(let a=0;a<8;a++)c.push(this.id[(i+(a&1))+','+(j+(a>>1&1))+','+(k+(a>>2))]);
      for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){const p=Math.min(c[a],c[b]),q=Math.max(c[a],c[b]),h=p*1000+q;if(!seen.has(h)){seen.add(h);B.push([p,q])}}}}
    const nb=this.nb=B.length;this.a=new Int32Array(nb);this.b=new Int32Array(nb);this.L0=new Float64Array(nb);this.Lr=new Float64Array(nb);this.K=new Float64Array(nb);this.C=new Float64Array(nb);this.Fy=new Float64Array(nb);this.Fy0=new Float64Array(nb);this.ok=new Uint8Array(nb);
    B.forEach(([p,q],e)=>{const x=this.rest,l=Math.hypot(x[p*3]-x[q*3],x[p*3+1]-x[q*3+1],x[p*3+2]-x[q*3+2]);this.a[e]=p;this.b[e]=q;this.Lr[e]=l;
      const k=(this.nk[p][2]+this.nk[q][2])/2,j=(this.nk[p][1]+this.nk[q][1])/2,roof=j>2;
      this.K[e]=roof?3.2e5:6e5;this.C[e]=roof?110:270;
      this.Fy0[e]=(roof?8500:19000)*(k>=10?.42:k>=8?.66:k<=2?.62:k>=3&&k<=6.6?2.1:1.3);});
    this.K0=this.K.slice();this.C0=this.C.slice();
    // powierzchnia zewnętrzna: krawędzie do zderzeń z drzewami i głazami
    const ext=([i,j,k])=>i==0||i==4||k==0||k==11||j==0||j==3||(j==2&&(k<=R0||k>=R1));
    this.surf=B.map((_,e)=>e).filter(e=>{const s=this.nk[this.a[e]],t=this.nk[this.b[e]];if(!ext(s)||!ext(t))return false;let same=0;for(let q=0;q<3;q++)if(s[q]==t[q])same++;return same>=1});
    this.w=WHEELS.map(([x,z],i)=>({x,z,i,front:z>0,wa:this.bind(x,WR,z),wc:this.bind(x,0.15,z),wf:this.bind(x,WR,z+.25),wb:this.bind(x,WR,z-.25),om:0,ang:0,comp:.1,fz:0,s:0,sl:0,on:false,off:false,mu:1,surf:0,fw:[0,0,1],lt:[1,0,0],P:[0,0,0],n:[0,1,0],gy:0,hub:0}));
    this.cab=[];for(let k=3;k<=6;k++)for(const i of[0,1,2,3,4])for(const j of[0,1])this.cab.push([this.id[i+','+j+','+k],k-4.5,i-2,j-.5]);
    this.o=[0,0,0];this.fw=[0,0,1];this.up=[0,1,0];this.lt=[1,0,0];this.vel=[0,0,0];
    this.in={thr:0,brk:0,steer:0,hand:0};this.steer=0;this.gear=1;this.rpm=900;this.shift=0;this.assist=true;this.engine=1;this.broken=0;this.impact=0;this.maxImpact=0;this.events=[];
    this.wl=-1e9;this.reset(0,0,0,0);
  }
  // wagi trójliniowe punktu w siatce (FFD): ten sam przepis dla kół i blachy
  bind(x,y,z){
    let k=0;while(k<10&&z>ZK[k+1])k++;const tz=(z-ZK[k])/(ZK[k+1]-ZK[k]),a=[],r=(f,j)=>lerp(f(j,ZK[k]),f(j,ZK[k+1]),tz);
    let j=y<r(LY,1)?0:1;if(j==1&&y>r(LY,2)&&k>=R0&&k<R1)j=2;
    const ty=(y-r(LY,j))/(r(LY,j+1)-r(LY,j)),hw=lerp(r(LX,j),r(LX,j+1),ty);let u=(x/hw+1)*2,i=clamp(Math.floor(u),0,3);const tx=u-i;
    for(let c=0;c<8;c++){const w=(c&1?tx:1-tx)*(c&2?ty:1-ty)*(c&4?tz:1-tz);a.push(this.id[(i+(c&1))+','+(j+(c>>1&1))+','+(k+(c>>2))],w)}
    return a;
  }
  // ten sam podział co w bind, ale jako komórka i współrzędne w niej (dla karty graficznej)
  cell(x,y,z){let k=0;while(k<10&&z>ZK[k+1])k++;const tz=(z-ZK[k])/(ZK[k+1]-ZK[k]),r=(f,j)=>lerp(f(j,ZK[k]),f(j,ZK[k+1]),tz);let j=y<r(LY,1)?0:1;if(j==1&&y>r(LY,2)&&k>=R0&&k<R1)j=2;const ty=(y-r(LY,j))/(r(LY,j+1)-r(LY,j)),hw=lerp(r(LX,j),r(LX,j+1),ty),u=(x/hw+1)*2,i=clamp(Math.floor(u),0,3);return[u-i,ty,tz,i+4*(j+3*k)]}
  at(w,arr,o){let x=0,y=0,z=0;for(let i=0;i<16;i+=2){const q=w[i]*3,s=w[i+1];x+=arr[q]*s;y+=arr[q+1]*s;z+=arr[q+2]*s}o[0]=x;o[1]=y;o[2]=z;return o}
  push(w,x,y,z){const f=this.f;for(let i=0;i<16;i+=2){const q=w[i]*3,s=w[i+1];f[q]+=x*s;f[q+1]+=y*s;f[q+2]+=z*s}}
  reset(x,z,yaw,v=0,repair=true){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    if(repair){this.ok.fill(1);this.L0.set(this.Lr);this.Fy.set(this.Fy0);this.dmg.fill(0);this.scr.fill(0);this.engine=1;this.broken=0;this.w.forEach(w=>{w.off=false;w.flat=0});this.local0=new Float64Array(this.rest)}
    // nachylenie podłoża
    const e=1.3,hf=height(x+s*e,z+c*e),hb=height(x-s*e,z-c*e),hl=height(x+c*.7,z-s*.7),hr=height(x-c*.7,z+s*.7);
    let F=[s*2*e,hf-hb,c*2*e],l=Math.hypot(...F);F=F.map(q=>q/l);let Lf=[c*1.4,hl-hr,-s*1.4];l=Math.hypot(...Lf);Lf=Lf.map(q=>q/l);
    let U=[F[1]*Lf[2]-F[2]*Lf[1],F[2]*Lf[0]-F[0]*Lf[2],F[0]*Lf[1]-F[1]*Lf[0]];Lf=[U[1]*F[2]-U[2]*F[1],U[2]*F[0]-U[0]*F[2],U[0]*F[1]-U[1]*F[0]];
    const y=(hf+hb+hl+hr)/4+.01,src=repair?this.rest:this.localNow();
    for(let i=0;i<this.n;i++){const a=src[i*3],b=src[i*3+1],d=src[i*3+2];for(let q=0;q<3;q++){this.p[i*3+q]=[x,y,z][q]+Lf[q]*a+U[q]*b+F[q]*d;this.v[i*3+q]=F[q]*v}}
    this.stf=0;this.ab=null;this.fill=this.drown=this.wet=0;this.pU=this.pF=this.pL=this.aU=null;this.w.forEach(w=>{w.om=v/WR;w.comp=.1});this.gear=1;this.steer=0;this.frame();this.ground();
  }
  localNow(){const r=new Float64Array(this.n*3),{o,lt,up,fw,p}=this;for(let i=0;i<this.n;i++){const x=p[i*3]-o[0],y=p[i*3+1]-o[1],z=p[i*3+2]-o[2];r[i*3]=x*lt[0]+y*lt[1]+z*lt[2];r[i*3+1]=x*up[0]+y*up[1]+z*up[2];r[i*3+2]=x*fw[0]+y*fw[1]+z*fw[2]}return r}
  frame(){ // układ auta z węzłów kabiny
    const p=this.p,v=this.v;let F=[0,0,0],L=[0,0,0],o=[0,0,0],ve=[0,0,0],rc=[0,0,0];const n=this.cab.length;
    for(const[i,a,b]of this.cab)for(let q=0;q<3;q++){const x=p[i*3+q];F[q]+=x*a;L[q]+=x*b;o[q]+=x/n;ve[q]+=v[i*3+q]/n;rc[q]+=this.rest[i*3+q]/n}
    let l=Math.hypot(...F);F=F.map(x=>x/l);const d=L[0]*F[0]+L[1]*F[1]+L[2]*F[2];L=L.map((x,q)=>x-d*F[q]);l=Math.hypot(...L);L=L.map(x=>x/l);
    const U=[F[1]*L[2]-F[2]*L[1],F[2]*L[0]-F[0]*L[2],F[0]*L[1]-F[1]*L[0]];
    this.fw=F;this.lt=L;this.up=U;this.vel=ve;for(let q=0;q<3;q++)this.o[q]=o[q]-L[q]*rc[0]-U[q]*rc[1]-F[q]*rc[2];
    this.speed=ve[0]*F[0]+ve[1]*F[1]+ve[2]*F[2];this.side=ve[0]*L[0]+ve[1]*L[1]+ve[2]*L[2];
  }
  ground(){ // płaszczyzny podłoża pod kołami i węzłami, 200 Hz
    const e=.35;
    for(const w of this.w){if(w.off)continue;this.at(w.wa,this.p,w.P);const x=w.P[0],z=w.P[2],h=height(x,z),a=height(x+e,z),b=height(x,z+e);let nx=(h-a)/e,nz=(h-b)/e,l=1/Math.sqrt(1+nx*nx+nz*nz);
      const dd=roadDist(x,z);w.d=dd;const tw=w.tw=this.wew?2:this.twarde?this.twarde(x,z,dd):0,gr=tw?0:gravel(z),off=tw?0:smooth(HALF,HALF+.9,Math.abs(dd));w.gr=gr;w.offr=off;const g=this.gripAt(x,z,dd,gr,off,Math.abs(this.speed),tw);w.mu=g.mu*(this.old?lerp(1.12,.86,smooth(.45,.8,g.mu)):(this.arc?1.28:1.10)+.28*smooth(18,60,Math.abs(this.speed))*(off>.5?0:1));w.loose=g.loose;if(w.flat)w.mu*=.62;if(this.roll&&off>.5&&g.mu>.45){/* koło sunące bokiem ryje się w pobocze i podcina auto */const o=this.vel||[0,0,0],lat=Math.abs(o[0]*this.lt[0]+o[1]*this.lt[1]+o[2]*this.lt[2]);w.mu*=1+(BODY.gt?1.6:1.1)*smooth(5,11,lat)}
      const rough=(off*.03+gr*(1-off)*.012)*(Math.sin(x*3.1)+Math.sin(z*4.3+x*1.7))*.5+(1-off)*(.0045*Math.sin(z*1.31+x*.7)*Math.sin(z*.083)+.0030*Math.sin(z*3.3-x*1.9)*(.5+.5*Math.sin(z*.21+1)));w.gy=h+rough;w.gx=x;w.gz=z;w.n[0]=nx*l;w.n[1]=l;w.n[2]=nz*l;
      const A=this.at(w.wf,this.p,[0,0,0]),Bk=this.at(w.wb,this.p,[0,0,0]);let F=[A[0]-Bk[0],A[1]-Bk[1],A[2]-Bk[2]];
      if(w.front){const c=Math.cos(this.steer),s=Math.sin(this.steer),L=this.lt;l=Math.hypot(...F);F=F.map((q,i)=>q/l*c+L[i]*s)}
      const d=F[0]*w.n[0]+F[1]*w.n[1]+F[2]*w.n[2];F=F.map((q,i)=>q-d*w.n[i]);l=Math.hypot(...F)||1;w.fw=F.map(q=>q/l);const f=w.fw,m=w.n;w.lt=[m[1]*f[2]-m[2]*f[1],m[2]*f[0]-m[0]*f[2],m[0]*f[1]-m[1]*f[0]];
      // zerwanie koła
      const o=this.o,q=w.P,lx=(q[0]-o[0])*this.lt[0]+(q[1]-o[1])*this.lt[1]+(q[2]-o[2])*this.lt[2]-w.x,lz=(q[0]-o[0])*this.fw[0]+(q[1]-o[1])*this.fw[1]+(q[2]-o[2])*this.fw[2]-w.z;w.dx=lx;w.dz=lz;
      if(Math.hypot(lx,lz)>.33){w.off=true;w.on=false;this.events.push({t:'wheel',i:w.i})}}
    for(let i=0;i<this.n;i++){const x=this.p[i*3],y=this.p[i*3+1],z=this.p[i*3+2];const h=height(x,z);this.gy[i]=h;if(y<h+.5){const a=height(x+e,z),b=height(x,z+e);const nx=(h-a)/e,nz=(h-b)/e,l=1/Math.sqrt(1+nx*nx+nz*nz);this.gn[i*3]=nx*l;this.gn[i*3+1]=l;this.gn[i*3+2]=nz*l}else this.gn[i*3+1]=1}
  }
  // woda: wypór rozłożony na zanurzone węzły, opór rosnący z prędkością, kabina powoli nabiera wody
  water(){const{n,p,v,f,m,wl}=this,B=this.mass*G*(2.35-1.8*this.fill)/n;let s=0;
    for(let i=0;i<n;i++){const q=i*3,d=wl-p[q+1];if(d<=0)continue;const k=d<.3?d/.3:1;s+=k;const M=m[i]*k,x=v[q],y=v[q+1],z=v[q+2],c=Math.min(9,1.0+.10*Math.sqrt(x*x+y*y+z*z));f[q]-=x*M*c;f[q+1]+=B*k-y*M*(c+1.8);f[q+2]-=z*M*c}
    this.wet=s/n}
  soak(dt){if(this.wl<-1e8)this.wet=0;const d=this.wl-this.o[1];this.fill=clamp(this.fill+dt*(this.wet>.3?(this.wet>.9?.24:.13)+Math.min(.1,this.broken*.05):-.2),0,1);
    if(this.drown<1)this.drown=clamp(this.drown+dt*(d>.8&&this.wet>.25?.8:-.6),0,1)}
  upright(dt){if(this.wet>.45){this.aU=this.pU=this.pF=this.pL=null;return} // auto zawsze wraca na koła: moment proporcjonalny do przechyłu ponad ok. 9 stopni, z tłumieniem
    let nx=0,ny=0,nz=0;for(const w of this.w){if(w.off){ny+=1;continue}nx+=w.n[0];ny+=w.n[1];nz+=w.n[2]}const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
    const U=this.up,F=this.fw,P=this.pU||U,Q=this.pF||F;let wx=0,wy=0,wz=0;const cr=(a,b)=>{wx+=a[1]*b[2]-a[2]*b[1];wy+=a[2]*b[0]-a[0]*b[2];wz+=a[0]*b[1]-a[1]*b[0]};cr(P,U);cr(Q,F);cr(this.pL||this.lt,this.lt);wx*=.5/dt;wy*=.5/dt;wz*=.5/dt;this.pU=U;this.pF=F;this.pL=this.lt;
    if(this.roll&&!(this.arc&&Math.abs(this.speed)>8&&U[0]*nx+U[1]*ny+U[2]*nz>.62)){ // dachowanie dozwolone; hamowane jest tylko stawanie dęba na masce lub bagażniku
      this.tilt=0;const s=F[0]*nx+F[1]*ny+F[2]*nz,a=Math.abs(s);if(a<.30){this.aU=null;return}let X=F[1]*nz-F[2]*ny,Y=F[2]*nx-F[0]*nz,Z=F[0]*ny-F[1]*nx;const l=Math.hypot(X,Y,Z)||1,g=-Math.sign(s);X*=g/l;Y*=g/l;Z*=g/l;const w=wx*X+wy*Y+wz*Z,t=clamp((a-.30)*150-w*13*smooth(.30,.42,a),-90,90);this.aU=[X*t,Y*t,Z*t];return}
    const c=clamp(U[0]*nx+U[1]*ny+U[2]*nz,-1,1),th=Math.acos(c);this.tilt=th;let ex=U[1]*nz-U[2]*ny,ey=U[2]*nx-U[0]*nz,ez=U[0]*ny-U[1]*nx,el=Math.hypot(ex,ey,ez);if(el<.05&&c<0){ex=F[0];ey=F[1];ez=F[2];el=1}
    const air=this.w.every(w=>!w.on),lim=air?.10:.16;if(th<lim){this.aU=null;return}
    const k=(th-lim)*(th>.5?150:95),wn=wx*nx+wy*ny+wz*nz,d=smooth(lim,lim+.12,th)*17;el=el||1;this.aU=[ex/el*k-(wx-wn*nx)*d,ey/el*k-(wy-wn*ny)*d,ez/el*k-(wz-wn*nz)*d];const m=Math.hypot(...this.aU);if(m>110)this.aU=this.aU.map(q=>q*110/m)}
  // węzeł nie może odejść od nadwozia dalej niż pozwala blacha: na zewnątrz ok. 20 cm, do środka tyle, ile daje strefa zgniotu.
  // pęd zabrany węzłowi wraca do całego auta, więc zderzenie nadal hamuje
  trzymaj(M0=.10){const{n,p,v,m,rest,o,lt,up,fw,vel}=this;let gx=0,gy=0,gz=0,ile=0;
    for(let i=0;i<n;i++){const q=i*3,x=p[q]-o[0],y=p[q+1]-o[1],z=p[q+2]-o[2],a=rest[q],b=rest[q+1],c=rest[q+2],sa=a<0?-1:1,sc=c<0?-1:1;
      const A=x*lt[0]+y*lt[1]+z*lt[2],B=x*up[0]+y*up[1]+z*up[2],C=x*fw[0]+y*fw[1]+z*fw[2],da=(A-a)*sa,db=B-b,dc=(C-c)*sc,wz=c>0?1.15:.95;
      const na=da>.20?.20:da<-.62?-.62:da,nb=db>.22?.22:db<-.55?-.55:db,nc=dc>.16?.16:dc<-wz?-wz:dc;if(na===da&&nb===db&&nc===dc)continue;
      const ea=(na-da)*sa,eb=nb-db,ec=(nc-dc)*sc,X=lt[0]*ea+up[0]*eb+fw[0]*ec,Y=lt[1]*ea+up[1]*eb+fw[1]*ec,Z=lt[2]*ea+up[2]*eb+fw[2]*ec,l=Math.hypot(X,Y,Z)||1e-9,k=Math.min(1,M0/l);/* najwyżej 10 cm na krok, żeby nic nie przeskakiwało */
      p[q]+=X*k;p[q+1]+=Y*k;p[q+2]+=Z*k;const N0=X/l,N1=Y/l,N2=Z/l,vn=(v[q]-vel[0])*N0+(v[q+1]-vel[1])*N1+(v[q+2]-vel[2])*N2;if(vn<0){v[q]-=vn*N0;v[q+1]-=vn*N1;v[q+2]-=vn*N2;gx+=vn*N0*m[i];gy+=vn*N1*m[i];gz+=vn*N2*m[i]}ile++}
    if(ile){const M=1/this.mass;gx*=M;gy*=M;gz*=M;for(let i=0;i<n;i++){v[i*3]+=gx;v[i*3+1]+=gy;v[i*3+2]+=gz}}}
  // kierowca chce jechać, auto dotyka przeszkody i stoi: po chwili tarcie i ścisk słabną, a auto dostaje lekkie pchnięcie w stronę jazdy
  uwolnij(dt){const I=this.in,ch=I.thr>.25&&!(I.brk>.3),stoi=Math.hypot(this.vel[0],this.vel[2])<1.4,dot=this.impact>40;
    this.klin=ch&&stoi&&dot?(this.klin||0)+dt:Math.max(0,(this.klin||0)-dt*(stoi?.4:1.2));const l=smooth(.45,1.5,this.klin);this.luz=l;}
  gripAt(){return{mu:1,loose:0}} // podmieniane przez pogodę
  // przeszkody w pobliżu: {t:'cyl',x,z,r,top,ref} | {t:'sph',x,y,z,r} | {t:'box',x,y,z,c,s,hx,hy,hz}
  step(dt,obs){this.obN||(this.obN=[]);
    const N=Math.min(80,Math.round(dt/DT));this.impact=0;
    for(let q=0;q<N;q+=10){this.control(DT*10);this.frame();this.ground();this.trzymaj();this.upright(DT*10);const ob=obs?this.near(obs):null;for(let r=0;r<10&&q+r<N;r++)this.sub(ob);if(ob)for(const o of ob)if(o.mo)this.popchnij(o,DT*Math.min(10,N-q))}
    this.soak(dt);this.uwolnij(dt);this.frame();this.trzymaj(1);this.maxImpact=Math.max(this.maxImpact*.96,this.impact);
    const x=this.p[0]+this.v[5];if(!(x===x)||Math.abs(this.vel[1])>400){this.reset(this.lastX||0,this.lastZ||0,0)}else{this.lastX=this.o[0];this.lastZ=this.o[2]}
  }
  control(dt){
    const I=this.in,v=Math.abs(this.speed);
    const arc=this.arc,lim=clamp(Math.atan(2.6*(this.old?9.2:arc?15:11)/Math.max(v*v,1))+(this.old?.095:arc?.105:.062)*(1+this.w[0].loose*.9),0,.62);let tgt=I.steer*lim;
    if(this.assist&&v>6&&this.speed>0){const be=Math.atan2(this.side,this.speed);if(Math.abs(be)>.06)tgt+=clamp(be*(this.old?.92:.75),-.42,.42)}
    const back=Math.abs(tgt)<Math.abs(this.steer)||tgt*this.steer<0,rt=dt*(arc?(I.analog?9:6)/(1+v/(I.analog?90:55)):(I.analog?5:3.2)/(1+v/(I.analog?45:22)))*(back?1.7:1);this.steer+=clamp(tgt-this.steer,-rt,rt);
    // skrzynia
    const R=[-3.5,0,3.6,2.25,1.55,1.18,.95,.78],fin=3.7*WR/.325,W=this.w,dr=(W[0].off?0:W[0].om)*.2+(W[1].off?0:W[1].om)*.2+(W[2].off?0:W[2].om)*.3+(W[3].off?0:W[3].om)*.3;
    const ratio=R[this.gear+1]*fin;let rpm=Math.abs(dr*ratio)*9.549;this.shift=Math.max(0,this.shift-dt);
    const want=I.thr;let thr=want,rev=I.rev;
    if(rev&&this.speed<1.2)this.gear=-1;else if(!rev&&this.gear<1&&this.speed>-1.2)this.gear=1;
    // punkt zmiany zależy od gazu i przyczepności; gdy koła buksują, liczy się prędkość auta, a nie obroty kół
    this.hold=Math.max(0,(this.hold||0)-dt);if(this.gear>0&&this.shift<=0){const sl=smooth(.55,.30,Math.min(W[0].mu||1,W[2].mu||1)),hi=lerp(3300,6500,clamp(want*1.15,0,1))*(1-sl*.30),k9=Math.abs(this.speed/WR)*fin*9.549,rv=k9*R[this.gear+1],lo=(want>.8?3300:1900)*(1-sl*.55),up=this.gear<6?k9*R[this.gear+2]:0;
      this.spin=rpm>rv*1.2&&sl>.2?(this.spin||0)+dt:0;if(this.gear<6&&this.hold<=0&&up>lo*1.06&&(Math.min(rpm,rv*1.15)>hi||this.spin>.35||rpm>6600)||rpm>6900&&this.gear<6&&up>1500){this.gear++;this.shift=.13;this.hold=.7;this.spin=0}else if(this.gear>1&&this.hold<=0&&rv<lo){this.gear--;this.shift=.16;this.hold=.5}}
    rpm=Math.max(rpm,900+want*1900*(1-smooth(2,9,v)));this.rpm+=(Math.min(rpm,7200)-this.rpm)*Math.min(1,dt*14);
    const tq=(rpm<1000?.6:rpm<4300?lerp(.72,1,(rpm-1000)/3300):rpm<6400?lerp(1,.86,(rpm-4300)/2100):lerp(.86,0,(rpm-6400)/800))*((arc?520:560)+(this.nos?(arc?640:420):0))*this.engine;
    let T=this.shift>0?0:(thr>.02?tq*thr:-42*(rpm/4000))*ratio*(thr>.02?1:Math.sign(dr*ratio)||0);if(this.engine<.05)T=0;
    const sl9=smooth(.75,.45,Math.min(W[0].mu||1,W[2].mu||1)),gF=this.old?lerp(.06,.21,sl9):.19,gT=[gF,gF,.5-gF,.5-gF];for(const w of W){w.T=T*gT[w.i];const s0=.14+.14*w.loose;if(this.assist&&Math.abs(w.sl)>s0&&T*w.sl>0)w.T*=clamp(1-(Math.abs(w.sl)-s0)*5,.12,1);w.br=I.brk*(w.front?3300:2100);if(this.assist&&w.sl<-.14&&v>3)w.br*=arc?.42:.25;if(I.hand&&!w.front)w.br=3600;if(!I.thr&&v<.6)w.br=Math.max(w.br,1500)}
    // mechanizm o ograniczonym poślizgu
    for(const[a,b]of[[W[0],W[1]],[W[2],W[3]]]){const d=clamp((a.om-b.om)*(a.front?14:45),-500,500);a.T-=d;b.T+=d}
    // jazda zręcznościowa: dodatkowe siły na całe nadwozie, więc hamulec i skręt działają od razu, a auto się nie wywraca
    this.ab=null;if(arc&&this.speed>1.2&&!(this.wet>.3)&&this.up[1]>.5){const on=W.reduce((s,w)=>s+(w.on&&!w.off?.25:0),0),mu=clamp((W[0].mu+W[1].mu+W[2].mu+W[3].mu)/4,.2,1.25),be=Math.atan2(this.side,this.speed),sl=smooth(.22,.50,Math.abs(be)),B=I.brk*5.4*mu*on*smooth(1.2,5,v),S=clamp(-this.side*(I.hand?.5:3.4),-7*mu,7*mu)*on*(1-.55*sl),gz=I.thr*1.6*mu*sl*on+(this.bst>0?8.5*on:0),F=this.fw,L=this.lt;
      this.ab=[0,1,2].map(q=>F[q]*(gz-B)+L[q]*S);
      // moment obrotowy: ile chcesz skręcać, tyle auto się obraca; powyżej dużego kąta poślizgu sam odpuszcza
      const p=this.p,ve=this.v,i=this.id['2,0,10']*3,k=this.id['2,0,1']*3,yr=((ve[i]-ve[k])*this.lt[0]+(ve[i+1]-ve[k+1])*this.lt[1]+(ve[i+2]-ve[k+2])*this.lt[2])/3.8;
      this.stf=(this.stf||0)+clamp(I.steer-(this.stf||0),-dt*7,dt*7);let ref=this.stf*Math.min(1.55,v*.16,(13.2*mu+1.2)/Math.max(v,6))*(I.hand?1.55:1+.16*I.brk);if(ref*be<0)ref*=1-smooth(.34,.70,Math.abs(be));else ref*=1+.5*sl;
      this.esp=on>.4?clamp(-(yr-ref)*6400,-8200,8200)*Math.max(.45,mu)*on*smooth(1.5,6,v):0}else if(arc)this.esp=0;
    // stabilizacja toru: lekki moment obrotowy przeciw nadmiernemu odchylaniu
    if(!arc)this.esp=0;if(!arc&&this.assist&&v>8&&!I.hand){const p=this.p,ve=this.v,i=this.id['2,0,10']*3,k=this.id['2,0,1']*3;const yr=((ve[i]-ve[k])*this.lt[0]+(ve[i+1]-ve[k+1])*this.lt[1]+(ve[i+2]-ve[k+2])*this.lt[2])/3.8;const ref=clamp(this.speed*Math.tan(this.steer)/2.6/(1+v*v/900),-9/v,9/v);const er=yr-ref;this.esp=clamp(-er*1500-(Math.abs(er)>.10?(er-Math.sign(er)*.10)*5200:0),-2900,2900)*this.w[2].mu*(this.old?.85:1)}
  }
  // tylko przeszkody, które mogą dotknąć auta w najbliższych 10 krokach
  // ruchoma przeszkoda (zaparkowane auto): przejmuje pęd uderzenia w trakcie kroku, więc nie zachowuje się jak ściana
  popchnij(o,dt){const M=o.mo;if(o.ix||o.iz){o.vx+=o.ix/M.m;o.vz+=o.iz/M.m;M.w+=M.it/M.I;M.J+=Math.hypot(o.ix,o.iz);o.ix=o.iz=M.it=0}if(!o.vx&&!o.vz&&!M.w)return;M.kr+=dt;o.x+=o.vx*dt;o.z+=o.vz*dt;if(M.w){const t=Math.atan2(o.s,o.c)+M.w*dt;o.c=Math.cos(t);o.s=Math.sin(t)}}
  near(obs){const p=this.p,M=1/0;let a=M,b=-M,c=M,d=-M;for(let i=0;i<this.n;i++){const x=p[i*3],z=p[i*3+2];if(x<a)a=x;if(x>b)b=x;if(z<c)c=z;if(z>d)d=z}const R=this.obN;R.length=0;
    for(const o of obs){const r=(o.t=='box'?o.hx+o.hz:o.r)+1;if(o.x>a-r&&o.x<b+r&&o.z>c-r&&o.z<d+r)R.push(o)}return R}
  beams(){ // osobno od reszty, żeby kompilator przeglądarki nie przerabiał całości przy pierwszym zgnieceniu
    const{n,nb,p,v,f,m,a,b,L0,Lr,K,C,Fy,ok}=this;
    for(let i=0;i<n;i++){f[i*3]=0;f[i*3+1]=-G*m[i];f[i*3+2]=0}
    for(let e=0;e<nb;e++){if(!ok[e])continue;const i=a[e]*3,j=b[e]*3;let x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2];const l=Math.sqrt(x*x+y*y+z*z)||1e-6;x/=l;y/=l;z/=l;
      const s=l-L0[e];let F=s*K[e],y0=Fy[e];
      if(F>y0||F<-y0){const g=F>0?1:-1,over=(F*g-y0)/K[e];
        if(g<0&&L0[e]<Lr[e]*.22){F*=1}else{L0[e]+=g*over;Fy[e]=y0*(1+over*.9/Lr[e]);F=g*y0;const d=over/Lr[e];this.dmg[a[e]]+=d*.16;this.dmg[b[e]]+=d*.16;this.broken+=over;
          if(l>Lr[e]*1.75){ok[e]=0}}}
      F+=C[e]*((v[j]-v[i])*x+(v[j+1]-v[i+1])*y+(v[j+2]-v[i+2])*z);x*=F;y*=F;z*=F;
      f[i]+=x;f[i+1]+=y;f[i+2]+=z;f[j]-=x;f[j+1]-=y;f[j+2]-=z}
  }
  sub(obs){
    const{n,p,v,f,im,m}=this;this.beams();
    // koła
    const V=[0,0,0],Q=[0,0,0];
    for(const w of this.w){if(w.off)continue;const N=w.n;this.at(w.wa,p,Q);this.at(w.wa,v,V);const un=Math.max(.35,this.up[0]*N[0]+this.up[1]*N[1]+this.up[2]*N[2]);
      const s=((Q[0]-w.gx)*N[0]+(Q[1]-w.gy)*N[1]+(Q[2]-w.gz)*N[2])/un,comp=WR-s+.115+(this.old?.1156:0);w.hub=clamp(WR-s,-.1,.13);
      if(comp<=0||this.up[1]*N[1]<-.1&&un<=.35){w.on=false;w.fz=0;w.om+=(w.T-Math.sign(w.om)*Math.min(w.br,Math.abs(w.om)*1.3/DT))*DT/1.3;w.om*=.9998;w.ang+=w.om*DT;w.sl=0;w.sy=0;continue}
      w.on=true;const vn=-(V[0]*N[0]+V[1]*N[1]+V[2]*N[2])/un;const op=this.w[w.i^1];
      const old=this.old,bs=old?.34:.20;let Fz=(old?14000:27000)*comp+(old?(vn>0?1350:2250):(vn>0?2300:3500))*vn+(op.off?0:(old?(w.front?-2300:-3300):8500)*(comp-op.comp));w.comp=comp;if(comp>bs)Fz+=2.6e5*(comp-bs);Fz=clamp(Fz,0,60000);w.fz=Fz;
      this.at(w.wc,v,V);const vx=V[0]*w.fw[0]+V[1]*w.fw[1]+V[2]*w.fw[2],vy=V[0]*w.lt[0]+V[1]*w.lt[1]+V[2]*w.lt[2];
      const den=Math.max(Math.abs(vx),4),sx=(w.om*WR-vx)/den,sy=-vy/den;w.sl=sx;w.sy=sy;
      const px=lerp(old?.135:.1,.3,w.loose),py=lerp(old?.205:.135,.32,w.loose),nx=sx/px,ny=sy/py,k=Math.sqrt(nx*nx+ny*ny);
      const mu=w.mu*(1-.05*(Fz/3300-1)*(Fz<9000?1:0)),g=k<1e-5?0:Math.sin((old?1.36:1.45)*Math.atan(1.9*k))/ (k),D=mu*Fz*g; // kształt krzywej Pacejki
      const fx=D*nx,fy=D*ny;
      // opór toczenia: koła wygięte po wypadku trą
      const rr=(.014+w.loose*.035)*Fz*clamp(vx,-1,1)+(Math.hypot(w.dx,w.dz)>.12?.25*Fz*clamp(vx,-1,1):0);
      const X=fx-rr;this.push(w.wc,N[0]*Fz+w.fw[0]*X+w.lt[0]*fy,N[1]*Fz+w.fw[1]*X+w.lt[1]*fy,N[2]*Fz+w.fw[2]*X+w.lt[2]*fy);
      w.k=k;w.om+=(w.T-fx*WR)*DT/1.3;const bm=w.br*DT/1.3;w.om=Math.abs(w.om)<bm?0:w.om-Math.sign(w.om)*bm;w.ang+=w.om*DT}
    // opór powietrza + docisk + ESP
    const sp=this.speed,dg=.36*(1-(this.draft||0)*.35)*Math.abs(sp)/this.mass;for(let i=0;i<n;i++){const q=i*3,M=m[i]*dg;f[q]-=v[q]*M;f[q+1]-=v[q+1]*M+(this.old?.03:.25)*sp*sp*m[i]/this.mass;f[q+2]-=v[q+2]*M}
    if(this.wl>-1e8)this.water();
    if(this.ab){const[a,b,c]=this.ab;for(let i=0;i<n;i++){const q=i*3,M=m[i];f[q]+=a*M;f[q+1]+=b*M;f[q+2]+=c*M}}
    if(this.luz>0&&this.in.thr>.2){const g=(this.in.rev?-1:1)*3.2*this.luz*this.in.thr,F=this.fw;for(let i=0;i<n;i++){const q=i*3,M=m[i]*g;f[q]+=F[0]*M;f[q+1]+=.35*Math.abs(M);f[q+2]+=F[2]*M}}
    if(this.esp){const s=this.esp/8,L=this.lt;for(const[k,g]of[[10,1],[9,1],[1,-1],[2,-1]])for(const i of[1,3]){const q=this.id[i+',0,'+k]*3;f[q]+=L[0]*s*g;f[q+1]+=L[1]*s*g;f[q+2]+=L[2]*s*g}}
    if(this.aU){const[A,B2,C2]=this.aU,o=this.o;const cx=o[0]+this.up[0]*.5,cy=o[1]+this.up[1]*.5,cz=o[2]+this.up[2]*.5;for(let i=0;i<n;i++){const q=i*3,x=p[q]-cx,y=p[q+1]-cy,z=p[q+2]-cz,M=m[i];f[q]+=(B2*z-C2*y)*M;f[q+1]+=(C2*x-A*z)*M;f[q+2]+=(A*y-B2*x)*M}}
    // nadwozie o ziemię
    let imp=0;
    for(let i=0;i<n;i++){const q=i*3,d=(this.gy[i]-p[q+1])*this.gn[q+1];if(d>0){const N0=this.gn[q],N1=this.gn[q+1],N2=this.gn[q+2],vn=v[q]*N0+v[q+1]*N1+v[q+2]*N2;let F=Math.max(0,d*2.2e5-vn*900)*(vn>.1?.35:1);if(F>30000)F=30000;imp=Math.max(imp,F*.2);this.tang(q,N0,N1,N2,vn,F,.55)}}
    if(obs&&obs.length)imp=this.hit(obs,imp);
    this.ox=this.oz=0;if(imp>this.impact)this.impact=imp;
    for(let i=0;i<n;i++){const q=i*3,k=im[i]*DT;v[q]+=f[q]*k;v[q+1]+=f[q+1]*k;v[q+2]+=f[q+2]*k;p[q]+=v[q]*DT;p[q+1]+=v[q+1]*DT;p[q+2]+=v[q+2]*DT}
  }
  // przebita przeszkoda oddaje autu część prędkości
  pusc(d){if(d)for(let i=0;i<this.n;i++){this.v[i*3]+=d[0];this.v[i*3+2]+=d[1]}}
  hit(obs,imp){
    const{n,p,v,f,a,b}=this;for(const o of obs){const ov=o.vx!==undefined;this.ox=ov?o.vx:0;this.oz=ov?o.vz:0;
      if(o.t=='cyl'){if(o.gone)continue;let tot=0;
        // punkt osi podłużnej auta najbliższy słupowi: krawędź po złej stronie słupa jest cofana ku autu, więc słup nie zostaje w środku nadwozia
        const O=this.o,A=this.fw,al=clamp((o.x-O[0])*A[0]+(o.z-O[2])*A[2],-.9,.6);let cx=O[0]+A[0]*al-o.x,cz=O[2]+A[2]*al-o.z;const cl=Math.hypot(cx,cz);if(cl>1e-3){cx/=cl;cz/=cl}const lu=this.luz||0;for(const e of this.surf){const i=a[e]*3,j=b[e]*3,ax=p[i],az=p[i+2];let bx=p[j]-ax,bz=p[j+2]-az;const ll=bx*bx+bz*bz;let t=ll>1e-9?((o.x-ax)*bx+(o.z-az)*bz)/ll:0;t=t<0?0:t>1?1:t;const dx=ax+bx*t-o.x,dz=az+bz*t-o.z,d2=dx*dx+dz*dz;if(d2>=o.r*o.r)continue;const y=p[i+1]+(p[j+1]-p[i+1])*t;if(y>o.top)continue;
          let d=Math.sqrt(d2)||1e-4,X=dx/d,Z=dz/d;const zg=X*cx+Z*cz;if(cl>.25&&zg<.2){/* zła strona */X=cx;Z=cz;d*=Math.min(0,zg)}const vn=(v[i]*(1-t)+v[j]*t)*X+(v[i+2]*(1-t)+v[j+2]*t)*Z;let F=Math.max(0,(o.r-d)*4e5-vn*350)*(vn>.1?.25:1);F=Math.min(F,o.soft?2500:42000);if(lu)F*=1-.75*lu*(1-Math.max(0,zg));tot+=F;const fr=.35*F*(1-lu),tx=-Z,tv=(v[i]*(1-t)+v[j]*t)*tx+(v[i+2]*(1-t)+v[j+2]*t)*X,T=-clamp(tv*600,-fr,fr);
          if(Math.abs(tv)>1.2){const h=Math.min(F,9000)*Math.abs(tv)*DT*3.2e-5;this.scr[a[e]]=Math.min(1.5,this.scr[a[e]]+h*(1-t));this.scr[b[e]]=Math.min(1.5,this.scr[b[e]]+h*t)}const gx=X*F+tx*T,gz=Z*F+X*T;f[i]+=gx*(1-t);f[i+2]+=gz*(1-t);f[j]+=gx*t;f[j+2]+=gz*t}
        if(tot>0){imp=Math.max(imp,tot);if(this.napor&&!o.soft&&!o.nl)this.pusc(this.napor(o,tot*DT,this.mass));if(o.soft){o.e=(o.e||0)+tot*DT*Math.hypot(this.vel[0],this.vel[2]);if(o.e>1500){o.gone=true;this.events.push({t:'tree',o})}}}}
      else if(o.t=='sph'){let tot=0;for(let i=0;i<n;i++){const q=i*3,x=p[q]-o.x,y=p[q+1]-o.y,z=p[q+2]-o.z,d2=x*x+y*y+z*z;if(d2<o.r*o.r){const d=Math.sqrt(d2)||1e-4,N0=x/d,N1=y/d,N2=z/d,vn=(v[q]-this.ox)*N0+v[q+1]*N1+(v[q+2]-this.oz)*N2;const F=Math.min(o.cap||40000,Math.max(0,(o.r-d)*3.5e5-vn*600))*(vn>.1?.25:1);tot+=F;this.tang(q,N0,N1,N2,vn,F,.5)}}imp=Math.max(imp,tot)}
      else if(o.t=='box'){if(o.gone)continue;let tot=0;const DZ=this.wew&&o.dw||o.dz;/* auto w budynku: cały środek jest wolny */const ex=this.o[0]-o.x,ez=this.o[2]-o.z,ol=ex*o.c-ez*o.s,oz=ex*o.s+ez*o.c,zx=Math.abs(ol)>o.hx?Math.sign(ol):0,zz=Math.abs(oz)>o.hz?Math.sign(oz):0,mu=(o.mu||.5)*(1-(this.luz||0));for(let i=0;i<n;i++){const q=i*3,x=p[q]-o.x,y=p[q+1]-o.y,z=p[q+2]-o.z,lx=x*o.c-z*o.s,lz=x*o.s+z*o.c,py=o.hy-y;let px=o.hx-Math.abs(lx),pz=o.hz-Math.abs(lz);if(px<=0||pz<=0||py<=0||y<-1)continue;let sx=Math.sign(lx),sz=Math.sign(lz),dz=null;if(DZ){/* wyłom: w środku pusto, a jego brzeg trzyma auto w otworze */let e=1e9;for(const h of DZ){const u=lx<h[0]?h[0]-lx:lx>h[1]?h[1]-lx:0,w=lz<h[2]?h[2]-lz:lz>h[3]?h[3]-lz:0,l=Math.hypot(u,w);if(l<e){e=l;dz=[u,w,l]}}if(!e)continue;if(!(zx||zz)||e<Math.min(px,pz)){if(e>2.5)continue;dz[0]/=e;dz[1]/=e}else dz=null}if(zx||zz){if(zx){sx=zx;px=o.hx-lx*zx}else px=1e9;if(zz){sz=zz;pz=o.hz-lz*zz}else pz=1e9}let N0=0,N1=0,N2=0,d;
          if(dz){d=Math.min(dz[2],.5);N0=o.c*dz[0]+o.s*dz[1];N2=-o.s*dz[0]+o.c*dz[1]}else if(pz<=px&&pz<=py*1.5){d=pz;const s=sz;N0=o.s*s;N2=o.c*s}else if(px<py*1.5){d=px;const s=sx;N0=o.c*s;N2=-o.s*s}else{d=py;N1=1}
          const mo=o.mo;if(mo){this.ox=o.vx+mo.w*z;this.oz=o.vz-mo.w*x}const vn=(v[q]-this.ox)*N0+v[q+1]*N1+(v[q+2]-this.oz)*N2,F=Math.min(o.cap||60000,Math.max(0,d*(o.k||5e5)-vn*700))*(vn>.1?.25:1);tot+=F;if(ov){o.ix-=N0*F*DT;o.iz-=N2*F*DT;if(mo){mo.it-=(z*N0-x*N2)*F*DT;mo.px+=x*F;mo.pz+=z*F;mo.pf+=F}}this.tang(q,N0,N1,N2,vn,F,mu)}imp=Math.max(imp,tot*(ov?.55:1));if(tot>0&&o.dom&&this.napor)this.pusc(this.napor(o,tot*DT,this.mass))}
    }
    return imp
  }
  tang(q,N0,N1,N2,vn,F,mu){const v=this.v,f=this.f,x=v[q]-(this.ox||0)-vn*N0,y=v[q+1]-vn*N1,z=v[q+2]-(this.oz||0)-vn*N2,s=Math.sqrt(x*x+y*y+z*z)+1e-6,T=Math.min(mu*F,s*500)/s;if(s>1.2&&F>250){const i=q/3;this.scr[i]=Math.min(1.5,this.scr[i]+Math.min(F,9000)*s*DT*3.2e-5)}f[q]+=N0*F-x*T;f[q+1]+=N1*F-y*T;f[q+2]+=N2*F-z*T}
}
