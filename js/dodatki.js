// Osprzęt aut w ruchu, dokładany w kodzie do gotowych modeli: tablice rejestracyjne z ramką,
// boczne kierunkowskazy, trzecie światło stopu, antena, uchwyt klapy. Miejsca wyznaczają promienie puszczone na siatkę modelu, więc nic nie wisi w powietrzu.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// kody materiałów (aK): 400 tablica, 404 czarne tworzywo, 408 chrom, 412 stop, 416 kierunkowskaz, 420 lakier
export const TBL=400,CZ=404,CH=408,ST=412,KI=416,LA=420;
export function tablice(){ // szesnaście różnych numerów na jednej teksturze
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');let s=91;const r=n=>(s=s*16807%2147483647)%n,L='ACEFGHJKLMNPRSTUWXY',W=['PK','PKA','PO','PZ','PKL','EL','EPJ','DW','WA','KR','PJA','PLE','POS','PGN','ESI','PTU'];
  for(let i=0;i<16;i++){const X=(i%2)*512,Y=(i>>1)*128;x.fillStyle='#e9ebea';x.fillRect(X,Y,512,128);x.fillStyle='#15459c';x.fillRect(X,Y,50,128);x.fillStyle='#fff';x.font='700 30px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('PL',X+25,Y+96);let t='';for(let k=0;k<5;k++)t+=k==3||k==4&&r(2)?L[r(L.length)]:r(10);x.fillStyle='#121417';x.font='800 92px Overpass,Arial';x.fillText(W[i]+' '+t,X+282,Y+70,440);x.lineWidth=5;x.strokeStyle='#15181b';x.strokeRect(X+3,Y+3,506,122)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
export function osprzet(g,T,id){const p=g.attributes.position.array,ix=g.index.array,K=g.attributes.aK.array,duze=T.hx>1.15;
  // promień: najbliższe trafienie i normalna
  const ray=(o,d)=>{let b=1e9,n=null;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,q=ix[i+1]*3,r=ix[i+2]*3,e1=[p[q]-p[a],p[q+1]-p[a+1],p[q+2]-p[a+2]],e2=[p[r]-p[a],p[r+1]-p[a+1],p[r+2]-p[a+2]],h=[d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]],D=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(Math.abs(D)<1e-9)continue;const f=1/D,s=[o[0]-p[a],o[1]-p[a+1],o[2]-p[a+2]],u=f*(s[0]*h[0]+s[1]*h[1]+s[2]*h[2]);if(u<0||u>1)continue;const w=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]],v=f*(d[0]*w[0]+d[1]*w[1]+d[2]*w[2]);if(v<0||u+v>1)continue;const t=f*(e2[0]*w[0]+e2[1]*w[1]+e2[2]*w[2]);if(t>1e-4&&t<b){b=t;const N=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],l=Math.hypot(...N)||1,z=N[0]*d[0]+N[1]*d[1]+N[2]*d[2]>0?-1:1;n=N.map(q=>q*z/l);n.k=K[ix[i]]%4}}return n?{p:[0,1,2].map(i=>o[i]+d[i]*b),n,k:n.k}:null};
  // szyby: wysokość dolnej krawędzi i położenie słupka przedniego
  const Y=[],Zs=[];for(let i=0;i<K.length;i++)if(K[i]%4==1)Y.push(p[i*3+1]);Y.sort((a,b)=>a-b);const pas=Y.length?Y[Math.floor(Y.length*.16)]:1;for(let i=0;i<K.length;i++)if(K[i]%4==1&&p[i*3+1]>pas+.12)Zs.push(p[i*3+2]);const zp=Zs.length?Math.max(...Zs):.8,zt=Zs.length?Math.min(...Zs):-1.5;
  const G=[],add=(q,k)=>{const h=q.index?q.toNonIndexed():q;G.push([h,k])},V3=THREE.Vector3;
  const box=(w,h,l,P,n,k,r=.004,up=[0,1,0],seg=1)=>{const q=new RoundedBoxGeometry(w,h,l,seg,Math.min(r,w/2.1,h/2.1,l/2.1)),z=new V3(...n).normalize(),x=new V3().crossVectors(new V3(...up),z).normalize(),y=new V3().crossVectors(z,x);q.applyMatrix4(new THREE.Matrix4().makeBasis(x,y,z).setPosition(...P));add(q,k)};
  // tablice: szukamy najbardziej pionowego, płaskiego miejsca w rozsądnej wysokości
  const tab=(s)=>{let b=null;const y0=s>0?.34:.46,y1=duze?1.05:s>0?.66:.98;for(let y=y0;y<=y1;y+=.035){const c=ray([0,y,s*9],[0,0,-s]);if(!c||c.k==1||c.k==2)continue;const q=[[-.24,-.05],[.24,-.05],[-.24,.05],[.24,.05]].map(([a,e])=>ray([a,y+e,s*9],[0,0,-s]));if(q.some(e=>!e))continue;const z=[...q.map(e=>e.p[2]*s),c.p[2]*s],mx=Math.max(...z),d=mx-Math.min(...z),pr=s>0?.44:.72,ko=d*9+Math.abs(y-pr)*.55+(1-Math.abs(c.n[2]))*.8;if(!b||ko<b.ko)b={ko,y,z:mx}}
    if(!b||b.ko>1.5)return;const q=new THREE.PlaneGeometry(.52,.114);if(s<0)q.rotateY(Math.PI);q.translate(0,b.y,s*(b.z+.016));add(q,TBL);box(.55,.142,.014,[0,b.y,s*(b.z+.005)],[0,0,s],CZ,.008);if(s<0)box(.10,.020,.030,[0,b.y+.085,-(b.z+.012)],[0,0,-1],CH,.008);return b};
  tab(1);tab(-1);
  // boczne kierunkowskazy
  if(!duze)for(const s of[1,-1]){const c=ray([s*5,pas-.20,zp+.55],[-s,0,0]);if(c&&c.k==0)box(.055,.022,.014,[c.p[0]+s*.003,c.p[1],c.p[2]],c.n,KI,.006);}
  // trzecie światło stopu pod dachem albo na klapie
  {let c=null;for(let y=T.hy-.06;y>pas+.05;y-=.03){const h=ray([0,y,-9],[0,0,1]);if(h){c=h;if(h.k==1)break}}if(c&&!duze)box(.24,.022,.030,[0,c.p[1]+.01,c.p[2]-.020],[0,0,-1],ST,.006)}
  // antena
  if(!duze){const h=ray([0,5,zt+.42],[0,-1,0]);if(h&&h.p[1]>pas+.2){const q=new THREE.CylinderGeometry(.0022,.0045,.24,6);q.rotateX(-.62);q.translate(0,h.p[1]+.095,h.p[2]-.075);add(q,CZ);box(.035,.020,.055,[0,h.p[1]+.006,h.p[2]],[0,1,0],CZ,.008,[0,0,1])}}
  // scalenie z siatką modelu: bez dodatkowych wywołań rysowania
  const n0=K.length;let n=0;for(const[h]of G)n+=h.attributes.position.count;const P=new Float32Array((n0+n)*3),N=new Int8Array((n0+n)*4),U=new Uint16Array((n0+n)*2),k=new Float32Array(n0+n),W=new Float32Array((n0+n)*2),I=new Uint32Array(ix.length+n);P.set(p);N.set(g.attributes.normal.array);U.set(g.attributes.uv.array);k.set(K);W.set(g.attributes.aW.array);I.set(ix);let o=n0,q=ix.length;
  for(const[h,m]of G){const a=h.attributes.position,b=h.attributes.normal,u=h.attributes.uv;for(let i=0;i<a.count;i++){P.set([a.getX(i),a.getY(i),a.getZ(i)],o*3);N.set([b.getX(i)*127,b.getY(i)*127,b.getZ(i)*127],o*4);U.set([u.getX(i)*65535,u.getY(i)*65535],o*2);k[o]=m;I[q++]=o++}}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2,true));g.setAttribute('aK',new THREE.BufferAttribute(k,1));g.setAttribute('aW',new THREE.BufferAttribute(W,2));g.setIndex(new THREE.BufferAttribute(I,1));
  return[pas,zp,zt]}
