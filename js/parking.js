// Zaparkowane auta: stoją na ręcznym, ale mają masę. Uderzone jadą, obracają się, gną, sypią szkłem i popychają następne.
// Fizyka płaska (przesunięcie i obrót), a przechył, podskok i nachylenie terenu są dokładane do obrazu.
import * as THREE from 'three';
import {height,roadLat,roadW} from './world.js';
const R=Math.random,cl=(x,a,b)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+(b-a)*R(),hyp=Math.hypot;
const MAS={maly:980,hatch:1180,sedan:1380,taxi:1400,coupe:1400,kombi:1480,suv:1850,pickup:1950,van:2250};
// p: wpis do rysowania, o: bryła zderzeń; od teraz jedno wie o drugim
export function zaparkuj(Zn,p,o){const m=MAS[p.mdl]||1400;p.o=o;o.pa=p;o.vx=o.vz=o.ix=o.iz=0;o.mo={m,I:m*(o.hx*o.hx+o.hz*o.hz)/3,w:0,it:0,kr:0,J:0,px:0,pz:0,pf:0};p.th=Math.atan2(o.s,o.c);Zn.park.push(p);Zn.obs.push(o)}
export class Parking{
  constructor(rs,fx,snd,bu,low){Object.assign(this,{rs,fx,snd,bu,low});this.on=true;this.t=0;this.wstrzas=0;this.ile=0;this.L=[];this.m=new THREE.Matrix4;this.A=new THREE.Vector3;this.B=new THREE.Vector3;this.C=new THREE.Vector3;this.tarcie=()=>1}
  wipe(){this.L=[];this.al=null}
  // auta stojące na jezdni: ruch uliczny ma je omijać
  lezy(){return this.L}
  tick(dt,car){if(dt<=0)return;this.t+=dt;const X=car.o[0],Zc=car.o[2],W=[],S=[],C=[];
    for(const Z of this.rs.Z.values()){for(const p of Z.park)if(p.o&&Math.abs(p.o.z-Zc)<130&&Math.abs(p.o.x-X)<130)W.push(p)}
    const ak=W.filter(p=>p.akt||p.o.mo.J);if(ak.length)for(const o of this.rs.obs)if(!o.mo&&!o.gone&&Math.abs(o.z-Zc)<130&&Math.abs(o.x-X)<130)(o.t=='box'?S:o.t=='cyl'?C:[]).push(o);
    for(const p of ak){const o=p.o,M=o.mo;if(M.J){const dv=M.J/M.m;if(dv>.02){p.akt=1;p.cisza=0}if(dv>.30){const x=M.px/M.pf,z=M.pz/M.pf;this.wgniec(p,x,z,dv,car.vel)}M.J=M.px=M.pz=M.pf=0}
      // tarcie opon: zablokowane koła, w bok trudniej niż wzdłuż
      const f=this.tarcie(o.x,o.z)*9.81*dt,a=o.vx*o.s+o.vz*o.c,b=o.vx*o.c-o.vz*o.s,v=hyp(a,b),h=p.hy>.02?.1:1;let a2=0,b2=0;if(v>1e-3){const k=(.46*Math.abs(a)+.68*Math.abs(b))/v,d=Math.max(0,v-f*k*h)/v;a2=a*d;b2=b*d}o.vx=o.s*a2+o.c*b2;o.vz=o.c*a2-o.s*b2;const wt=f*.62*h/(.55*o.hz);M.w=Math.abs(M.w)<wt?0:M.w-Math.sign(M.w)*wt;M.w=cl(M.w,-7,7);
      const e=Math.max(0,dt-M.kr);M.kr=0;this.rusz(o,e);const V=hyp(o.vx,o.vz);p.roll+=a2*dt/.325*.15;p.cisza=V<.04&&Math.abs(M.w)<.03&&Math.abs(p.tr||0)+Math.abs(p.tp||0)<.004&&!(p.hy>.001)?(p.cisza||0)+dt:0;
      if(V>.05||Math.abs(M.w)>.05){for(const q of W)if(q!==p&&Math.abs(q.o.x-o.x)<7&&Math.abs(q.o.z-o.z)<7)this.para(p,q);for(const s of S)if(Math.abs(s.x-o.x)<s.hx+s.hz+4&&Math.abs(s.z-o.z)<s.hx+s.hz+4)this.para(p,{o:s});for(const s of C)if(hyp(s.x-o.x,s.z-o.z)<3.4)this.slup(p,s);if(V>3&&R()<dt*(this.low?10:26)){const s=R()<.5?-1:1;this.fx.emit(o.x+o.c*o.hx*s,o.y+.15,o.z-o.s*o.hx*s,o.vx*.3,.5,o.vz*.3,.9,.35,1.6,.09,.085,.08,.20)}}
      // zawieszenie: przechył i podskok
      const wzb=(k,v,off=0)=>{p[v]=(p[v]||0)+((off-(p[k]||0))*70-(p[v]||0)*7)*dt;p[k]=cl((p[k]||0)+p[v]*dt,-.30,.30)};wzb('tr','vr',p.usz>.5?.035*(p.us||1):0);wzb('tp','vp');if(p.hy>0||p.vy>0){p.vy=(p.vy||0)-9.81*dt;p.hy=Math.max(0,(p.hy||0)+p.vy*dt);if(!p.hy){if(p.vy<-1.2)this.snd.zn('ud',.25,{r:.7,d:.4});p.vy=p.vy<-1.2?-p.vy*.22:0}}
      this.mac(p);if(p.cisza>.8)p.akt=0}
    // rozbite chłodnice parują, alarm miga i wyje
    let al=null,ad=70;for(const p of W){if(p.para>0){p.para-=dt;if(R()<dt*(this.low?5:11)){const o=p.o,s=p.paz||1;this.fx.emit(o.x+o.s*(o.hz-.5)*s+rnd(-.3,.3),o.y+.85,o.z+o.c*(o.hz-.5)*s+rnd(-.3,.3),rnd(-.2,.2),rnd(.7,1.4),rnd(-.2,.2),2.4,.35,1.7,.26,.27,.28,.12)}}
      if(p.alarm>0){p.alarm-=dt;p.br=p.alarm>0&&p.alarm%.76<.38;const d=hyp(p.o.x-X,p.o.z-Zc);if(d<ad){ad=d;al=p}}}
    if(al&&this.t>(this.ta||0)){this.ta=this.t+.38;this.ton=!this.ton;this.snd.alarm?.(this.ton?1050:820,.34,.05*Math.pow(1-ad/70,1.6))}
    if(ak.length||this.L.length)this.L=W.filter(p=>p.ruszone).map(p=>{const l=roadLat(p.o.x,p.o.z);return{z:p.o.z,l,v:0,hx:1+Math.abs(p.o.s)*1.2,hz:1+Math.abs(p.o.c)*1.2,dir:1}}).filter(q=>Math.abs(q.l)<5.4+roadW(q.z))}
  rusz(o,dt){if(dt<=0)return;const M=o.mo;o.x+=o.vx*dt;o.z+=o.vz*dt;if(M.w){const t=Math.atan2(o.s,o.c)+M.w*dt;o.c=Math.cos(t);o.s=Math.sin(t)}}
  mac(p){const o=p.o,s=o.s,c=o.c,L=1.35,w=.78,hf=height(o.x+s*L,o.z+c*L),hb=height(o.x-s*L,o.z-c*L),hl=height(o.x+c*w,o.z-s*w),hr=height(o.x-c*w,o.z+s*w),y=(hf+hb+hl+hr)/4,{A,B,C}=this;o.y=y;p.z=o.z;p.ruszone=1;
    A.set(s*2*L,hf-hb+(p.tp||0)*2*L,c*2*L).normalize();B.set(c*2*w,hl-hr+(p.tr||0)*2*w,-s*2*w).normalize();C.crossVectors(A,B).normalize();B.crossVectors(C,A);p.M.makeBasis(B,C,A);p.M.setPosition(o.x,y+.03+(p.hy||0),o.z)}
  // ---- uszkodzenia: do czterech wgnieceń na auto, każde upakowane w jednej liczbie dla karty graficznej ----
  wgniec(p,wx,wz,dv,V){const o=p.o,lx=wx*o.c-wz*o.s,lz=wx*o.s+wz*o.c,hx=o.hx/.93,hz=o.hz,bok=Math.abs(lx)/hx>Math.abs(lz)/hz,S=bok?(lx>0?0:1):(lz>0?2:3),x=bok?Math.sign(lx)*hx:cl(lx,-hx,hx),z=bok?cl(lz,-hz,hz):Math.sign(lz)*hz,g=cl(dv*(bok?.050:.062),0,.34);
    const D=p.wg||(p.wg=[]);let w=D.find(q=>q.S==S&&hyp(q.x-x,q.z-z)<.75);if(!w){if(D.length>3){D.sort((a,b)=>b.d-a.d);D.length=3}D.push(w={S,x,z,d:0})}const d0=w.d;w.d=Math.min(bok?.42:.60,Math.sqrt(w.d*w.d+g*g+w.d*g*.8));p.iD=[0,1,2,3].map(i=>{const q=D[i];return q&&q.d>.02?Math.round((q.x+1.2)/2.4*63)+64*Math.round((q.z+3.2)/6.4*127)+8192*Math.round(q.d/.62*31)+262144*q.S:0});
    p.usz=(p.usz||0)+w.d-d0;p.us=lx>0?1:-1;const sl=bok?Math.sign(lx):0,sp=bok?0:Math.sign(lz);p.vr=(p.vr||0)+sl*Math.min(2.6,dv*.34);p.vp=(p.vp||0)-sp*Math.min(1.1,dv*.13);if(dv>3.2){p.vy=Math.max(p.vy||0,Math.min(2.6,dv*.24));p.hy=Math.max(p.hy||0,.001)}
    if(dv>1&&!(p.alarm!==undefined)){p.alarm=R()<.5?rnd(5,9):0}if(w.d>.30&&!bok&&p.para===undefined){p.para=rnd(8,16);p.paz=S==2?1:-1}
    // lakier, plastik i szkło
    const dr=this.bu.dr,L=this.low?.45:1,ile=Math.round(cl(dv*5,0,46)*L),ex=o.x+wx,ez=o.z+wz,vx=V?V[0]*.45:o.vx,vz=V?V[2]*.45:o.vz,add=(k,s,g,sz,y0,y1)=>dr.dodaj(ex+rnd(-.5,.5),o.y+rnd(y0,y1),ez+rnd(-.5,.5),vx*rnd(.2,1.2)+rnd(-2,2),rnd(.4,3.2),vz*rnd(.2,1.2)+rnd(-2,2),s*rnd(.7,1.7),g,s*rnd(.5,1.1),k,sz);
    if(dv>.8)for(let i=0;i<ile;i++){const r=R();r<.34?add(p.col,.05+.12*R()*R(),.006,0,.3,.9):r<.62?add([.022,.022,.024],.04+.11*R()*R(),.009,0,.2,.7):r<.74?add([.40,.41,.42],.05+.06*R(),.006,0,.3,.7):add(R()<.3?[.42,.03,.02]:[.46,.56,.55],.018+.04*R(),.005,1,.5,1.1)}
    if(dv>2.6)for(let i=0;i<2;i++)add(i?p.col:[.03,.03,.032],.42,.022,0,.3,.6);const szyba=w.d>.20&&d0<=.20;if(szyba){this.snd.shot('szk'+Math.floor(R()*3),cl(dv*.10,.2,.7),rnd(.9,1.15),0,this.snd.cr);for(let i=0;i<30*L;i++)add([.46,.56,.55],.014+.03*R(),.005,1,.9,1.35)}
    if(dv>1.5)for(let i=0;i<(this.low?5:14);i++)this.fx.emit(ex,o.y+.5,ez,vx*.5+rnd(-3,3),rnd(1,4),vz*.5+rnd(-3,3),rnd(.2,.5),-.03,-.01,7,3.8,1.2,1,9);
    this.ile++;this.wstrzas=Math.max(this.wstrzas,cl(dv*.05,0,.4))}
  // ---- zderzenie dwóch prostokątów, drugi może być ścianą ----
  para(p,q){const a=p.o,b=q.o,B=b.mo,dx=b.x-a.x,dz=b.z-a.z,ax=[[a.c,-a.s],[a.s,a.c],[b.c,-b.s],[b.s,b.c]];let g=1e9,n=null;for(const[x,z]of ax){const r=o=>o.hx*Math.abs(o.c*x-o.s*z)+o.hz*Math.abs(o.s*x+o.c*z),d=dx*x+dz*z,e=r(a)+r(b)-Math.abs(d);if(e<=0)return;if(e<g){g=e;n=d>0?[x,z]:[-x,-z]}}
    // punkt styku: średnia rogów jednego auta leżących w drugim
    let cx=0,cz=0,k=0;const rog=(o,w)=>{for(const i of[-1,1])for(const j of[-1,1]){const x=o.x+o.c*o.hx*i+o.s*o.hz*j,z=o.z-o.s*o.hx*i+o.c*o.hz*j,u=x-w.x,v=z-w.z;if(Math.abs(u*w.c-v*w.s)<w.hx+.06&&Math.abs(u*w.s+v*w.c)<w.hz+.06){cx+=x;cz+=z;k++}}};rog(a,b);rog(b,a);if(k){cx/=k;cz/=k}else{cx=a.x+n[0]*a.hx;cz=a.z+n[1]*a.hx}
    this.odbij(p,q,n,g,cx,cz)}
  slup(p,s){const o=p.o,x=s.x-o.x,z=s.z-o.z,u=x*o.c-z*o.s,v=x*o.s+z*o.c,a=o.hx+s.r-Math.abs(u),b=o.hz+s.r-Math.abs(v);if(a<=0||b<=0)return;const n=a<b?[o.c*Math.sign(u),-o.s*Math.sign(u)]:[o.s*Math.sign(v),o.c*Math.sign(v)];this.odbij(p,{o:s},n,Math.min(a,b),s.x-n[0]*s.r,s.z-n[1]*s.r)}
  odbij(p,q,n,g,cx,cz){const a=p.o,b=q.o,A=a.mo,B=b.mo,ra=[cx-a.x,cz-a.z],rb=[cx-b.x,cz-b.z],im=1/A.m,jm=B?1/B.m:0,s=im+jm;a.x-=n[0]*g*im/s*.9;a.z-=n[1]*g*im/s*.9;if(B){b.x+=n[0]*g*jm/s*.9;b.z+=n[1]*g*jm/s*.9;if(g>.01)q.akt=1}
    const vx=a.vx+A.w*ra[1]-(B?b.vx+B.w*rb[1]:0),vz=a.vz-A.w*ra[0]-(B?b.vz-B.w*rb[0]:0),vn=vx*n[0]+vz*n[1];if(vn<=0)return;const ta=ra[1]*n[0]-ra[0]*n[1],tb=B?rb[1]*n[0]-rb[0]*n[1]:0,J=1.12*vn/(s+ta*ta/A.I+(B?tb*tb/B.I:0));
    a.vx-=n[0]*J*im;a.vz-=n[1]*J*im;A.w-=ta*J/A.I;if(B){b.vx+=n[0]*J*jm;b.vz+=n[1]*J*jm;B.w+=tb*J/B.I;q.akt=1;q.cisza=0}
    if(J*im>.5){this.wgniec(p,ra[0],ra[1],J*im);if(B)this.wgniec(q,rb[0],rb[1],J*jm);if(this.t>(this.th||0)){this.th=this.t+.09;this.snd.hit(cl(J*im*.09,.1,.7),'blacha',0,0)}}}
}
