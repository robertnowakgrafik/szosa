// Kruszenie: prawdziwe ściany, dachy i stropy cięte na nieregularne, wypukłe kawałki (podział Woronoja).
// Wierzchołek wielokąta: [x,y,z,w0,w1,w2,e]; w to wagi w trójkącie źródłowym, e=1 znaczy, że krawędź do następnego powstała przez cięcie.
export function przetnij(P,nx,ny,nz,d){const A=[],B=[],n=P.length;for(let i=0;i<n;i++){const p=P[i],q=P[i+1<n?i+1:0],s=nx*p[0]+ny*p[1]+nz*p[2]-d,t=nx*q[0]+ny*q[1]+nz*q[2]-d,w=s<=0,v=t<=0;(w?A:B).push(p);
  if(w!==v){const f=s/(s-t),m=[0,0,0,0,0,0,0];for(let k=0;k<6;k++)m[k]=p[k]+(q[k]-p[k])*f;const c=m.slice();c[6]=1;m[6]=p[6];if(w){A.push(c);B.push(m)}else{B.push(c);A.push(m)}}}
  return[A.length>2?A:null,B.length>2?B:null]}
const pole=P=>{let x=0,y=0,z=0;const a=P[0];for(let i=1;i<P.length-1;i++){const b=P[i],c=P[i+1],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];x+=uy*vz-uz*vy;y+=uz*vx-ux*vz;z+=ux*vy-uy*vx}return Math.hypot(x,y,z)/2};
// zrodla: [{poz:Float32Array (po 9 na trójkąt), nor:Float32Array(9), t:grubość, r:rodzaj, bk:[r,g,b] przekrój, jeden:nr|0, mat, tri:[numery trójkątów]}]
// uderz: [x,y,z] miejsce trafienia: blisko kawałki są drobne, dalej większe
export function*podziel(zr,{uderz,sp0=.42,sp1=1,zas=5,max=300,rnd=Math.random}){
  const W=[];let sum=0;for(const z of zr)for(let t=0;t<z.poz.length/9;t++){const p=z.poz,o=t*9,P=[[p[o],p[o+1],p[o+2],1,0,0,0],[p[o+3],p[o+4],p[o+5],0,1,0,0],[p[o+6],p[o+7],p[o+8],0,0,1,0]];let L=[P];if(z.kraj)L=z.kraj(P,z,t);for(const Q of L){const a=pole(Q);if(a<1e-6)continue;W.push({z,t,P:Q,a});if(!z.jeden)sum+=a}}
  yield;
  // ziarna komórek na dużych płaszczyznach, gęściej przy miejscu uderzenia
  const S=[],roz=(x,y,z)=>{const d=Math.hypot(x-uderz[0],(y-uderz[1])*.8,z-uderz[2]);return sp0+(sp1-sp0)*Math.min(1,Math.max(0,(d-1.2)/zas))};let k=1;
  {let n=0;for(const w of W)if(!w.z.jeden&&w.a>.02){const c=w.P[0],s=roz(c[0],c[1],c[2]);n+=w.a/(s*s)}k=Math.max(1,Math.sqrt(n*.62/max))}
  const G=new Map(),C=1.2,kl=(a,b,c)=>(a+500)*1e6+(b+500)*1e3+c+500;
  const bliskie=(x,y,z,R,f)=>{const q=Math.ceil(R/C),X=Math.floor(x/C),Y=Math.floor(y/C),Z=Math.floor(z/C);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++)for(let c=-q;c<=q;c++){const l=G.get(kl(X+a,Y+b,Z+c));if(l)for(const i of l)f(i)}};
  const sadz=(x,y,z,s,g=0)=>{const i=S.length;S.push({x,y,z,s,g});if(!g){const h=kl(Math.floor(x/C),Math.floor(y/C),Math.floor(z/C));let l=G.get(h);if(!l)G.set(h,l=[]);l.push(i)}return i};
  const duze=W.filter(w=>!w.z.jeden&&w.a>.04).sort((a,b)=>b.a-a.a);let li=0;
  for(const w of duze){const P=w.P,c=P[0],s0=roz((P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3,(P[0][2]+P[1][2]+P[2][2])/3)*k,n=Math.min(900,Math.ceil(w.a/(s0*s0)*2.4+.4));
    // losowe punkty na wachlarzu trójkątów
    const T=[];let q=0;for(let i=1;i<P.length-1;i++){q+=pole([c,P[i],P[i+1]]);T.push(q)}
    for(let j=0;j<n;j++){const u=rnd()*q;let i=0;while(T[i]<u&&i<T.length-1)i++;let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b}const A=P[i+1],B=P[i+2],x=c[0]+(A[0]-c[0])*a+(B[0]-c[0])*b,y=c[1]+(A[1]-c[1])*a+(B[1]-c[1])*b,z=c[2]+(A[2]-c[2])*a+(B[2]-c[2])*b,s=roz(x,y,z)*k*(.62+.55*rnd());let ok=true;bliskie(x,y,z,s,i=>{const o=S[i];if(ok&&(o.x-x)**2+(o.y-y)**2+(o.z-z)**2<s*s)ok=false});if(ok)sadz(x,y,z,s)}
    if(++li%24==0)yield}
  if(!S.length)sadz(...uderz,1);yield;
  const N0=S.length,NB=[];for(let i=0;i<N0;i++){const a=S[i],l=[];const R=a.s*3+.8;bliskie(a.x,a.y,a.z,R,j=>{if(j!==i){const b=S[j],d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;if(d<R*R*1.4)l.push([d,j])}});l.sort((p,q)=>p[0]-q[0]);NB.push(l.slice(0,26).map(e=>e[1]));if(i%80==79)yield}
  // kawałki
  const K=S.map(()=>({W:[],a:0})),jed=new Map();let q=0;
  const najb=(x,y,z)=>{let b=-1,m=1e9;for(let R=1.2;R<40&&b<0;R*=2)bliskie(x,y,z,R,i=>{const s=S[i],d=(s.x-x)**2+(s.y-y)**2+(s.z-z)**2;if(d<m){m=d;b=i}});return b};
  for(const w of W){const P=w.P;let x=0,y=0,z=0;for(const p of P){x+=p[0];y+=p[1];z+=p[2]}x/=P.length;y/=P.length;z/=P.length;let r=0;for(const p of P)r=Math.max(r,Math.hypot(p[0]-x,p[1]-y,p[2]-z));
    if(w.z.jeden){let i=jed.get(w.z.jeden);if(i===undefined){i=K.length;K.push({W:[],a:0});jed.set(w.z.jeden,i)}K[i].W.push(w);K[i].a+=w.a;continue}
    const n0=najb(x,y,z);if(r<.20||n0>=0&&r<S[n0].s*.34){K[n0].W.push(w);K[n0].a+=w.a;continue}
    const cand=new Set([n0]);bliskie(x,y,z,Math.min(r+2.4,30),i=>{const s=S[i];if((s.x-x)**2+(s.y-y)**2+(s.z-z)**2<(r+s.s*2.6)**2)cand.add(i)});
    for(const i of cand){const a=S[i];let Q=P;for(const j of NB[i]){const b=S[j],nx=b.x-a.x,ny=b.y-a.y,nz=b.z-a.z,d=(b.x*b.x+b.y*b.y+b.z*b.z-a.x*a.x-a.y*a.y-a.z*a.z)/2;Q=przetnij(Q,nx,ny,nz,d)[0];if(!Q)break}if(Q){const s=pole(Q);if(s>4e-5){K[i].W.push({z:w.z,t:w.t,P:Q,a:s});K[i].a+=s}}}
    if(++q%40==0)yield}
  return K.filter(k=>k.W.length&&k.a>.0015)}
// opis bryły kawałka: środek, prostopadłościan ustawiony wzdłuż największej ścianki, masa
export function bryla(k){let b=null;for(const w of k.W){const p=w.z.nor,o=w.t*9,key=[p[o]+p[o+3]+p[o+6],p[o+1]+p[o+4]+p[o+7],p[o+2]+p[o+5]+p[o+8]];w.n=key;const l=Math.hypot(...key)||1;for(let i=0;i<3;i++)key[i]/=l;if(!b||w.a>b.a)b=w}
  const n=b.n,h=Math.abs(n[1])>.95?[1,0,0]:[0,1,0],x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],j=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)},u=j(x(h,n)),v=x(n,u);
  let L=[1e9,1e9,1e9],H=[-1e9,-1e9,-1e9],ax=[1e9,1e9,1e9,-1e9,-1e9,-1e9],m=0;const dod=(X,Y,Z)=>{const c=[X*u[0]+Y*u[1]+Z*u[2],X*v[0]+Y*v[1]+Z*v[2],X*n[0]+Y*n[1]+Z*n[2]];for(let i=0;i<3;i++){L[i]=Math.min(L[i],c[i]);H[i]=Math.max(H[i],c[i])}ax[0]=Math.min(ax[0],X);ax[1]=Math.min(ax[1],Y);ax[2]=Math.min(ax[2],Z);ax[3]=Math.max(ax[3],X);ax[4]=Math.max(ax[4],Y);ax[5]=Math.max(ax[5],Z)};
  for(const w of k.W){const t=w.z.t||0;for(const p of w.P){dod(p[0],p[1],p[2]);if(t)dod(p[0]-w.n[0]*t,p[1]-w.n[1]*t,p[2]-w.n[2]*t)}m+=w.a*(t||.02)*(w.z.gest||900)}
  const c=[0,1,2].map(i=>(L[i]+H[i])/2),C=[0,1,2].map(i=>u[i]*c[0]+v[i]*c[1]+n[i]*c[2]),hh=[0,1,2].map(i=>Math.max(.018,(H[i]-L[i])/2));
  // kwaternion z kolumn u,v,n
  const m0=u[0],m1=v[0],m2=n[0],m3=u[1],m4=v[1],m5=n[1],m6=u[2],m7=v[2],m8=n[2],tr=m0+m4+m8;let Q;if(tr>0){const s=Math.sqrt(tr+1)*2;Q=[(m7-m5)/s,(m2-m6)/s,(m3-m1)/s,s/4]}else if(m0>m4&&m0>m8){const s=Math.sqrt(1+m0-m4-m8)*2;Q=[s/4,(m1+m3)/s,(m2+m6)/s,(m7-m5)/s]}else if(m4>m8){const s=Math.sqrt(1+m4-m0-m8)*2;Q=[(m1+m3)/s,s/4,(m5+m7)/s,(m2-m6)/s]}else{const s=Math.sqrt(1+m8-m0-m4)*2;Q=[(m2+m6)/s,(m5+m7)/s,s/4,(m3-m1)/s]}
  return{c:C,h:hh,q:Q,ax,m:Math.max(.15,m),a:k.a,r:b.z.r||0,n,gl:b,bk:b.z.bk||[.4,.38,.35],stoi:Math.abs(n[1])<.4}}
// geometria: lico z atrybutami źródła osobno dla każdego materiału, a przekrój i tył w siatce wspólnej
export function zloz(K){const M=new Map(),T={p:[],n:[],g:[],k:[]};
  const bufor=z=>{let b=M.get(z.mat);if(!b)M.set(z.mat,b={mat:z.mat,at:z.at,p:[],n:[],k:[],x:Object.fromEntries(Object.keys(z.at||{}).map(q=>[q,[]]))});return b};
  K.forEach((k,id)=>{for(const w of k.W){const z=w.z,P=w.P,o=w.t*9,N=z.nor,n=w.n,t=z.t||0;const lic=(X,p,no)=>{X.p.push(p[0],p[1],p[2]);X.n.push(no[0],no[1],no[2]);X.k.push(id)};
      if(z.mat){const b=bufor(z),dod=p=>{const no=[0,1,2].map(i=>N[o+i]*p[3]+N[o+3+i]*p[4]+N[o+6+i]*p[5]);lic(b,p,no);for(const q in b.x){const A=z.at[q],s=A.itemSize,i=z.tri[w.t];for(let c=0;c<s;c++)b.x[q].push(A.getComponent(i[0],c)*p[3]+A.getComponent(i[1],c)*p[4]+A.getComponent(i[2],c)*p[5])}};for(let i=1;i<P.length-1;i++){dod(P[0]);dod(P[i]);dod(P[i+1])}}
      else for(let i=1;i<P.length-1;i++)for(const p of[P[0],P[i],P[i+1]]){lic(T,p,n);T.g.push(...z.kol,0)}
      if(t){const B=z.bk||[.4,.38,.35],I=z.wn||B,c=p=>[p[0]-n[0]*t,p[1]-n[1]*t,p[2]-n[2]*t],m=[-n[0],-n[1],-n[2]];for(let i=1;i<P.length-1;i++)for(const p of[P[0],P[i+1],P[i]]){lic(T,c(p),m);T.g.push(...I,1)}
        for(let i=0;i<P.length;i++){if(!P[i][6])continue;const a=P[i],b=P[i+1<P.length?i+1:0],ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2];let s=[ey*n[2]-ez*n[1],ez*n[0]-ex*n[2],ex*n[1]-ey*n[0]];const l=Math.hypot(...s)||1;s=s.map(v=>v/l);const a2=c(a),b2=c(b);for(const[p,g]of[[a,10],[a2,11],[b2,11],[a,10],[b2,11],[b,10]]){lic(T,p,s);T.g.push(...B,g)}}}}});
  return{mat:[...M.values()],T}}
