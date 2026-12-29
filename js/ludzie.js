// Przechodnie: sześć osób z generatora MPFB, szkielet z 16 kości i ruch liczony z pomiarów ludzkiego chodu.
// Macierze kości dla wszystkich klatek leżą w jednej teksturze, więc setka ludzi to najwyżej kilkanaście rysowań.
import * as THREE from 'three';
import {patch} from './scene.js';
const FR=32,B=16,KL=4; // klatki w cyklu, kości, klipy: 0 chód, 1 bieg, 2 stanie, 3 chód z parasolem
const RO=[-1,0,1,2,2,2,4,5,0,0,8,9,10,11,6,7]; // rodzic każdej kości
// kąty w stopniach w kolejnych częściach cyklu (0 = pięta dotyka ziemi)
const K=(a,t)=>{t=(t%1+1)%1;const n=a.length,x=t*n,i=Math.floor(x),f=x-i,p=k=>a[(i+k+n*2)%n],[A,Bb,C,D]=[p(-1),p(0),p(1),p(2)];return Bb+.5*f*(C-A+f*(2*A-5*Bb+4*C-D+f*(3*(Bb-C)+D-A)))};
const CH={b:[29,27,20,11,2,-6,-10,-7,5,18,27,31],k:[4,14,18,13,7,5,9,24,45,60,48,17],s:[-1,-6,2,6,9,11,6,-13,-15,-5,1,2],r:.44,l:[10,14],pr:.10,mi:4,po:3};
const BI={b:[38,30,16,2,-10,-18,-12,8,30,48,54,48],k:[18,36,40,28,18,22,48,82,102,96,66,32],s:[4,14,22,16,-4,-20,-16,-6,0,4,6,6],r:.85,l:[82,92],pr:.24,mi:9,po:9};
const X=(M,a,h)=>{const c=Math.cos(a),s=Math.sin(a);return M.multiply(new THREE.Matrix4().makeTranslation(h[0],h[1],h[2])).multiply(new THREE.Matrix4().set(1,0,0,0,0,c,-s,0,0,s,c,0,0,0,0,1)).multiply(new THREE.Matrix4().makeTranslation(-h[0],-h[1],-h[2]))};
const dek=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
export class Ludzie{
  static async load(){const[j,t]=await Promise.all([fetch('assets/ludzie.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync('assets/ludzie.webp')]);return{j,t}}
  constructor(scene,D,low){this.low=low;const O=D.j.o,tx=D.t;tx.colorSpace=THREE.SRGBColorSpace;tx.flipY=false;tx.anisotropy=4;
    // tekstura ruchu: wiersz = osoba × klip × klatka, 3 piksele na kość
    const W=B*3,H=O.length*KL*FR,d=new Float32Array(W*H*4);this.krok=[];
    O.forEach((o,oi)=>{const ko=D.j.ko.map(n=>o.ko[n]),rot=[];for(let c=0;c<KL;c++)for(let f=0;f<FR;f++){const M=this.poza(ko,o.pal,c,f/FR);const y=(oi*KL+c)*FR+f;M.forEach((m,b)=>{const e=m.elements;for(let r=0;r<3;r++){const q=(y*W+b*3+r)*4;d[q]=e[r];d[q+1]=e[4+r];d[q+2]=e[8+r];d[q+3]=e[12+r]}})}
      const nog=ko[8][1]-ko[12][1]+.07;this.krok.push([nog*1.52,nog*2.75])});
    const T=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.FloatType);T.needsUpdate=true;T.minFilter=T.magFilter=THREE.NearestFilter;
    const RU=`uniform highp sampler2D uRu;uniform float uOs;attribute vec4 aBi,aBw,iA;attribute vec3 iB;
      mat4 kosc(float b,float c,float f){float y=((uOs*${KL}.+c)*${FR}.),f0=floor(f),k=f-f0;ivec2 p=ivec2(int(b+.5)*3,int(y+mod(f0,${FR}.)+.5)),q=ivec2(p.x,int(y+mod(f0+1.,${FR}.)+.5));vec4 A=mix(texelFetch(uRu,p,0),texelFetch(uRu,q,0),k),B=mix(texelFetch(uRu,p+ivec2(1,0),0),texelFetch(uRu,q+ivec2(1,0),0),k),C=mix(texelFetch(uRu,p+ivec2(2,0),0),texelFetch(uRu,q+ivec2(2,0),0),k);return mat4(A.x,B.x,C.x,0.,A.y,B.y,C.y,0.,A.z,B.z,C.z,0.,A.w,B.w,C.w,1.);}
      mat4 szkielet(){float f=fract(iA.x)*${FR}.,c=iA.y;mat4 M=kosc(aBi.x,c,f)*aBw.x;if(aBw.y>.004)M+=kosc(aBi.y,c,f)*aBw.y;if(aBw.z>.004)M+=kosc(aBi.z,c,f)*aBw.z;return M/(aBw.x+(aBw.y>.004?aBw.y:0.)+(aBw.z>.004?aBw.z:0.));}`;
    this.M=[];O.forEach((o,oi)=>[0,1].forEach(L=>{const q=o.l[L],g=new THREE.BufferGeometry(),A=(n,a,k,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,z)),P=dek(q.p,Uint16Array),p=new Float32Array(P.length);for(let i=0;i<P.length;i++)p[i]=P[i]*q.s[i%3]+q.mn[i%3];
      A('position',p,3);A('normal',dek(q.q,Int8Array),3,true);A('uv',dek(q.u,Uint16Array),2,true);A('aBi',dek(q.b,Uint8Array),4);A('aBw',dek(q.w,Uint8Array),4,true);g.setIndex(new THREE.BufferAttribute(dek(q.i,Uint16Array),1));
      const N=L?26:10,a=(n,k)=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(N*k),k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b},iA=a('iA',4),iB=a('iB',3),u={uRu:{value:T},uOs:{value:oi},uAt:{value:tx}};
      const m=patch(Object.assign(new THREE.MeshStandardMaterial({metalness:0}),{userData:{u}}),{vHead:RU+'varying vec3 vK;varying vec3 vU;',vNorm:'mat4 SK=szkielet();vec3 objectNormal=mat3(SK)*normal;vWN=normalize(mat3(modelMatrix*instanceMatrix)*objectNormal);vK=iB;vU=vec3(uv,iA.z);',vBegin:'vec3 transformed=(SK*vec4(position,1.)).xyz;',fHead:'varying vec3 vK;varying vec3 vU;uniform sampler2D uAt;',
        fMap:'vec4 at=texture2D(uAt,vU.xy);vec2 kf=fract(vU.xy*vec2(3.,2.));vec3 c=at.a<.75?at.rgb*vK*3.2:at.rgb*(max(kf.x,kf.y)<.5?.86:vU.z);diffuseColor.rgb=c*mix(1.,.72,uWet*step(at.a,.75));gR=mix(.82,.55,uWet);gN=normalize(vWN);'});
      m.customProgramCacheKey=()=>'ludzie';const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.vertexShader=s.vertexShader.replace('vWP=(modelMatrix*vec4(transformed,1.)).xyz;','vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')};
      const im=new THREE.InstancedMesh(g,m,N);im.count=0;im.frustumCulled=false;im.receiveShadow=true;im.castShadow=!low&&!L;im.onBeforeShadow=(r,o,c,sc)=>{im.userData.n=im.count;if(sc.isOrthographicCamera&&sc.right>150)im.count=0};im.onAfterShadow=()=>{im.count=im.userData.n};im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.customProgramCacheKey=()=>'ludzieC';dm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+RU).replace('#include <begin_vertex>','vec3 transformed=(szkielet()*vec4(position,1.)).xyz;')};im.customDepthMaterial=dm;scene.add(im);this.M.push({im,iA,iB,N,n:0,L,oi})}));
    // parasole: czasza z ośmiu klinów, druty, laska z rączką
    const pc=[],pn=[],cz=8,R=.56,Hh=.24,q=(i,r)=>{const a=i/cz*6.2832;return[Math.cos(a)*r*R,Hh*(1-r*r*.96)-(r>.9?.012:0),Math.sin(a)*r*R]};for(let i=0;i<cz;i++)for(let r=0;r<4;r++){const a=q(i,r/4),b=q(i+1,r/4),c=q(i+1,(r+1)/4),e=q(i,(r+1)/4);for(const v of[a,c,b,a,e,c])pc.push(...v)}
    const lz=(x,y,z,w,h)=>{const g=new THREE.CylinderGeometry(w,w,h,5).translate(x,y,z).toNonIndexed();pc.push(...g.attributes.position.array)};const n0=pc.length/3;lz(0,-.32,0,.007,1.1);lz(0,-.86,0,.014,.12);const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pc,3));pg.computeVertexNormals();pg.setAttribute('aL',new THREE.Float32BufferAttribute(new Float32Array(pc.length/3).map((_,i)=>i<n0?1:0),1));
    this.pK=new THREE.InstancedBufferAttribute(new Float32Array(24*3),3);pg.setAttribute('iB',this.pK);const pm=patch(new THREE.MeshStandardMaterial({metalness:0,side:THREE.DoubleSide}),{vHead:'attribute float aL;attribute vec3 iB;varying vec3 vK;',vNorm:'vec3 objectNormal=normal;vWN=normalize(mat3(modelMatrix*instanceMatrix)*normal);vK=aL>.5?iB:vec3(.03);',fHead:'varying vec3 vK;',fMap:'diffuseColor.rgb=vK;gR=mix(.6,.32,uWet);gN=normalize(vWN)*(gl_FrontFacing?1.:-1.);'});const o2=pm.onBeforeCompile;pm.onBeforeCompile=s=>{o2(s);s.vertexShader=s.vertexShader.replace('vWP=(modelMatrix*vec4(transformed,1.)).xyz;','vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')};
    this.par=new THREE.InstancedMesh(pg,pm,24);this.par.count=0;this.par.frustumCulled=false;this.par.castShadow=!low;scene.add(this.par);this.dl=O.map(o=>o.ko.upperarm_l)}
  // macierze kości: obroty w stawach wokół osi poprzecznej, potem miednica schodzi tak, by niższa stopa dotykała ziemi
  poza(k,pal,c,t){const R=Math.PI/180,P=c==1?BI:CH,st=c==2,am=c==2?0:1,M=[];const no=s=>t+(s?.5:0);const osc=Math.sin(t*6.2832);
    const bi=s=>st?(s?-2:3):K(P.b,no(s)),kn=s=>st?(s?3:7):K(P.k,no(s)),sk=s=>st?0:K(P.s,no(s)),ra=s=>st?(s?4:-3):(c==1?38:21)*Math.cos((no(s)+.02)*6.2832)-(c==1?6:2),lo=s=>st?16:P.l[0]+(P.l[1]-P.l[0])*(.5-.5*Math.cos((no(s)+.02)*6.2832));
    const I=()=>new THREE.Matrix4(),Yr=(m,a,h)=>m.multiply(I().makeTranslation(h[0],h[1],h[2])).multiply(I().makeRotationY(a)).multiply(I().makeTranslation(-h[0],-h[1],-h[2])),Zr=(m,a,h)=>m.multiply(I().makeTranslation(h[0],h[1],h[2])).multiply(I().makeRotationZ(a)).multiply(I().makeTranslation(-h[0],-h[1],-h[2]));
    // 0 miednica: obrót i opadanie biodra; lewa noga z przodu przy t=0
    M[0]=Zr(Yr(I(),-am*P.mi*R*Math.cos(t*6.2832),k[0]),am*P.po*R*Math.sin(t*6.2832+.5)*.6+(st?.03:0),k[0]);
    M[1]=X(M[0].clone(),(c==1?10:st?0:3)*R,k[1]);M[2]=Yr(X(M[1].clone(),(c==1?5:1)*R,k[2]),am*P.mi*1.9*R*Math.cos(t*6.2832),k[2]);Zr(M[2],-am*P.po*.8*R*Math.sin(t*6.2832+.5),k[2]);
    M[3]=Yr(X(M[2].clone(),(c==1?-12:-2)*R,k[3]),-am*P.mi*.9*R*Math.cos(t*6.2832),k[3]);
    for(const s of[0,1]){let a=ra(s),l=lo(s);const pa=c==3&&s==0;if(pa){a=-38;l=104}
      M[4+s]=X(M[2].clone(),a*R,k[4+s]);if(!pa)Zr(M[4+s],(s?-1:1)*(c==1?5:1.5)*R,k[4+s]);M[6+s]=X(M[4+s].clone(),-l*R,k[6+s]);M[14+s]=X(M[6+s].clone(),pa?28*R:-6*R,k[14+s]);
      M[8+s]=X(M[0].clone(),-bi(s)*R,k[8+s]);M[10+s]=X(M[8+s].clone(),kn(s)*R,k[10+s]);M[12+s]=X(M[10+s].clone(),-sk(s)*R,k[12+s])}
    // najniższy punkt podeszwy
    let mn=9;const v=new THREE.Vector3;for(const s of[0,1]){const st2=k[12+s],p=pal[s];for(const q of[[st2[0],.0,st2[2]-.055],[p[0],.0,p[2]],[p[0],.0,(p[2]*.6+st2[2]*.4)]]){v.set(...q).applyMatrix4(M[12+s]);mn=Math.min(mn,v.y)}}
    const lot=c==1?Math.max(0,Math.sin(t*12.566-1.2))*.05:0,D=I().makeTranslation(0,-mn+lot,0);return M.map(m=>D.clone().multiply(m))}
  start(){for(const m of this.M)m.n=0;this.np=0}
  // osoba: M macierz ustawienia, faza 0-1, klip, kolor bluzy, blisko: pełny model
  dodaj(oi,blisko,Mx,faza,klip,kol,jas=.8){let q=this.M[oi*2+(blisko?0:1)];if(q.n>=q.N)q=this.M[oi*2+1];if(q.n>=q.N)return;const i=q.n++;q.im.setMatrixAt(i,Mx);q.iA.setXYZW(i,faza,klip,jas,0);q.iB.setXYZ(i,...kol)}
  parasol(Mx,kol,oi){if(this.np>=24)return;const a=this.dl[oi],m=Mx.clone().multiply(new THREE.Matrix4().makeRotationX(-.10).setPosition(a[0]*.92,a[1]+.70,a[2]+.30));this.par.setMatrixAt(this.np,m);this.pK.setXYZ(this.np++,...kol)}
  koniec(){for(const q of this.M){q.im.count=q.n;q.im.visible=q.n>0;if(q.n){q.im.instanceMatrix.needsUpdate=q.iA.needsUpdate=q.iB.needsUpdate=true}}this.par.count=this.np;this.par.visible=this.np>0;if(this.np){this.par.instanceMatrix.needsUpdate=this.pK.needsUpdate=true}}
}
