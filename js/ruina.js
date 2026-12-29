// Zawalanie: podparcie konstrukcji, przeciążone ściany, całe fragmenty walące się jako jedna bryła i rozpad przy uderzeniu.
// Zasada przeniesiona z gry „Rumowisko” tego samego autora, zderzenia liczy Jolt Physics (MIT). Bez grafiki: zdarzenia idą przez obiekt `on`.
export const ST={STOI:0,LUZ:1,BRYLA:2,NIC:3};
export const obr=(q,x,y,z)=>{const[a,b,c,w]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx]};
const mnoz=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export class Swiat{
  constructor(J){this.J=J;const st=new J.JoltSettings(),of=new J.ObjectLayerPairFilterTable(3);of.EnableCollision(0,1);of.EnableCollision(1,1);of.EnableCollision(1,2);const bp=new J.BroadPhaseLayerInterfaceTable(3,2),b0=new J.BroadPhaseLayer(0),b1=new J.BroadPhaseLayer(1);bp.MapObjectToBroadPhaseLayer(0,b0);bp.MapObjectToBroadPhaseLayer(1,b1);bp.MapObjectToBroadPhaseLayer(2,b1);J.destroy(b0);J.destroy(b1);st.mObjectLayerPairFilter=of;st.mBroadPhaseLayerInterface=bp;st.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,of,3);
    this.I=new J.JoltInterface(st);J.destroy(st);this.bi=this.I.GetPhysicsSystem().GetBodyInterface();this.r3=new J.RVec3(0,0,0);this.v3=new J.Vec3(0,0,0);this.w3=new J.Vec3(0,0,0);this.q4=new J.Quat(0,0,0,1);this.O=[0,0,0];this.auto=null}
  cialo(sh,p,q,typ,war,m,v,w,o={}){const J=this.J;this.r3.Set(p[0],p[1],p[2]);this.q4.Set(q[0],q[1],q[2],q[3]);const c=new J.BodyCreationSettings(sh,this.r3,this.q4,typ,war);c.mFriction=o.f??.75;c.mRestitution=o.e??.04;if(m){c.mOverrideMassProperties=J.EOverrideMassProperties_CalculateInertia;c.mMassPropertiesOverride.mMass=m;c.mLinearDamping=.04;c.mAngularDamping=o.ad??.3;if(v){this.v3.Set(...v);c.mLinearVelocity=this.v3}if(w){this.w3.Set(...w);c.mAngularVelocity=this.w3}}const b=this.bi.CreateBody(c);J.destroy(c);this.bi.AddBody(b.GetID(),m?J.EActivation_Activate:J.EActivation_DontActivate);return b}
  usun(b){this.bi.RemoveBody(b.GetID());this.bi.DestroyBody(b.GetID())}
  pudlo(h,s=.012){const J=this.J,v=new J.Vec3(Math.max(.016,h[0]-s),Math.max(.016,h[1]-s),Math.max(.016,h[2]-s)),b=new J.BoxShape(v,.008);J.destroy(v);return b}
  // auto gracza jako bryła kinematyczna: pcha gruz, a gruz oddaje mu pęd
  ustawAuto(p,q,dt){const J=this.J;if(!this.auto){const hs=new J.ConvexHullShapeSettings();for(const s of[-1,1])for(const[z,y,w]of[[2.2,.14,.74],[2.2,.66,.76],[1.0,1.02,.84],[.15,1.46,.64],[-1.9,1.46,.64],[-2.25,.95,.80],[-2.25,.18,.78]]){const v=new J.Vec3(s*w,y,z);hs.mPoints.push_back(v);J.destroy(v)}const sh=hs.Create().Get();this.auto=this.cialo(sh,p,q,J.EMotionType_Kinematic,2,0,null,null,{f:.3,e:.05});J.destroy(hs);this.ap=p}
    this.r3.Set(...p);this.q4.Set(...q);const id=this.auto.GetID(),d=Math.hypot(p[0]-this.ap[0],p[1]-this.ap[1],p[2]-this.ap[2]);if(d>4)this.bi.SetPositionAndRotation(id,this.r3,this.q4,J.EActivation_Activate);else this.bi.MoveKinematic(id,this.r3,this.q4,Math.max(dt,.004));this.ap=p}
  krok(dt){this.I.Step(dt,dt>.020?2:1)}
}
export class Ruina{
  // K: opisy brył; o: {O, kotwa(k)->bool, zasieg, slupy, limit, on, ziemia(x,z)}
  constructor(sw,K,o){this.sw=sw;this.K=K;this.o=o;const n=this.n=K.length;this.off=[0,1,2].map(i=>o.O[i]-sw.O[i]);this.st=new Uint8Array(n);this.p=new Float32Array(n*3);this.q=new Float32Array(n*4);this.v=new Float32Array(n*3);this.b=new Array(n).fill(null);this.stat=new Array(n).fill(null);this.br=new Array(n).fill(null);this.ur=new Float32Array(n);this.B=new Set();this.luz=new Set();this.t=0;this.zm=new Set();this.next=0;this.brud=false;this.kas=0;this.spok=0;
    K.forEach((k,i)=>{this.p.set(k.c,i*3);this.q[i*4+3]=1})}
  *przygotuj(){const K=this.K,n=this.n,C=1.6,G=new Map(),E=.055,H=(a,b,c)=>(a+400)*1e6+(b+400)*1e3+c+400,kom=(a,f)=>{for(let x=Math.floor((a[0]-E)/C);x<=Math.floor((a[3]+E)/C);x++)for(let y=Math.floor((a[1]-E)/C);y<=Math.floor((a[4]+E)/C);y++)for(let z=Math.floor((a[2]-E)/C);z<=Math.floor((a[5]+E)/C);z++)f(H(x,y,z))};
    this.nb=K.map(()=>[]);K.forEach((k,i)=>kom(k.ax,h=>{let l=G.get(h);if(!l)G.set(h,l=[]);l.push(i)}));yield;
    for(let i=0;i<n;i++){const a=K[i].ax,S=new Set();kom(a,h=>{for(const j of G.get(h))if(j>i&&!S.has(j)){S.add(j);const b=K[j].ax;let c=0,ok=true;for(let q=0;q<3;q++){const d=Math.min(a[q+3],b[q+3])-Math.max(a[q],b[q]);if(d<-E){ok=false;break}if(d>.03)c++}if(ok&&c>=1){this.nb[i].push(j);this.nb[j].push(i)}}});if(i%60==59)yield}
    this.kot=K.map(k=>k.r==2?0:this.o.kotwa(k)?1:0);
    // nośność ścian parteru: z zapasem, policzona na całym budynku
    this.sl=this.o.slupy?K.map((k,i)=>i).filter(i=>K[i].stoi&&K[i].r<2&&K[i].c[1]>.25&&K[i].c[1]<1.7):[];if(this.sl.length){const u=this.nacisk();this.nos=Math.max(.01,...u.map(e=>e.s))/.70;this.sl0=this.sl.length}
    this.koszt=new Float32Array(n);this.podpora(true);yield;
    const J=this.sw.J;for(let i=0;i<n;i++){const k=K[i];if(k.r==2||k.m<1.2)continue;this.stat[i]=this.sw.cialo(this.sw.pudlo(k.h,.03),this.W(k.c),k.q,J.EMotionType_Static,0,0);if(i%30==29)yield}
    yield*this.o.grunt();if(this.o.podl)this.stat.push(this.sw.cialo(this.sw.pudlo([this.o.R||11,.5,this.o.R||11],0),this.W([0,this.o.podl-.5,0]),[0,0,0,1],J.EMotionType_Static,0,0))}
  W(p){return[p[0]+this.off[0],p[1]+this.off[1],p[2]+this.off[2]]}
  // Dijkstra: w górę za darmo, w bok i w dół kosztuje
  podpora(kal){const{K,n,st,nb,koszt:c}=this;c.fill(1e9);const h=[],push=(i,v)=>{let k=h.length;h.push([v,i]);while(k){const q=(k-1)>>1;if(h[q][0]<=h[k][0])break;[h[q],h[k]]=[h[k],h[q]];k=q}},pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let k=0;for(;;){let q=2*k+1;if(q>=h.length)break;if(q+1<h.length&&h[q+1][0]<h[q][0])q++;if(h[k][0]<=h[q][0])break;[h[q],h[k]]=[h[k],h[q]];k=q}}return t};
    for(let i=0;i<n;i++)if(!st[i]&&this.kot[i]){c[i]=0;push(i,0)}const L=this.o.zasieg||3.2;
    while(h.length){const[v,i]=pop();if(v>c[i])continue;const a=K[i];if(a.r==2||a.r==4&&v>0)continue;for(const j of nb[i]){if(st[j])continue;const b=K[j],dx=Math.hypot(a.c[0]-b.c[0],a.c[2]-b.c[2]),dy=b.c[1]-a.c[1];let e=dy>.12&&dy>dx*.5?dx*.25:dy<-.12&&-dy>dx?1.5+dx:dx*(b.r==1||b.r==3?.55:.95);const w=Math.fround(v+e);if(w<c[j]&&(kal||w<L)){c[j]=w;push(j,w)}}}
    if(kal){/* to, czego w całości nic nie trzyma, wisi na swoim miejscu do pierwszego ruchu obok */for(let i=0;i<n;i++)if(c[i]>L*.92&&!this.kot[i])this.ul?this.ul.add(i):this.ul=new Set([i]);return[]}
    const z=[];for(let i=0;i<n;i++)if(!st[i]&&c[i]>L){if(this.ul?.has(i)&&!nb[i].some(j=>st[j])&&c[i]<1e8)continue;if(this.ul?.has(i)&&nb[i].length&&!nb[i].some(j=>st[j]||!this.ul.has(j)&&c[j]>L))continue;z.push(i)}return z}
  nacisk(){const{K,st}=this,M=this.sl.filter(i=>!st[i]);if(!M.length)return[];let W=0,mx=0,mz=0;for(let i=0;i<this.n;i++)if(!st[i]&&K[i].c[1]>1.9){W+=K[i].m;mx+=K[i].m*K[i].c[0];mz+=K[i].m*K[i].c[2]}if(W<1)return M.map(i=>({i,s:0}));mx/=W;mz/=W;let A=0,x=0,z=0;for(const i of M){const a=K[i].a;A+=a;x+=a*K[i].c[0];z+=a*K[i].c[2]}x/=A;z/=A;let X=.5,Z=.5;for(const i of M){X+=K[i].a*(K[i].c[0]-x)**2;Z+=K[i].a*(K[i].c[2]-z)**2}return M.map(i=>({i,s:W*(1/A+(mx-x)*(K[i].c[0]-x)/X+(mz-z)*(K[i].c[2]-z)/Z)}))}
  grupy(I){const S=new Set(I),W=[];while(S.size){const a=S.values().next().value;S.delete(a);const g=[a];for(let k=0;k<g.length;k++)for(const j of this.nb[g[k]])if(S.has(j)){S.delete(j);g.push(j)}W.push(g)}return W}
  konstrukcja(){const z=this.podpora();if(z.length){for(const g of this.grupy(z))this.uwolnij(g);this.next=this.t+.14;this.on('trzask',z[0],.5);return}
    if(this.sl.length){const u=this.nacisk().sort((a,b)=>b.s-a.s),str=1-u.length/this.sl0;if(!u.length||u[0].s/this.nos>1){this.kas++;if(!u.length||u[0].s/this.nos>2.2||this.kas>5||str>.62){const g=[];for(let i=0;i<this.n;i++)if(!this.st[i]&&this.K[i].c[1]>1.75)g.push(i);this.sl=[];this.runelo=this.t;this.on('runiecie',g[0]??0,g.length);for(const q of this.grupy(g))this.uwolnij(q);this.next=this.t+.5;return}
        for(const e of u.slice(0,2+this.kas)){this.on('trzask',e.i,1);this.zetrzyj(e.i)}this.next=this.t+Math.max(.12,.34-this.kas*.05);return}}
    this.kas=0;this.brud=false}
  on(t,i,x){this.o.on(t,this,i,x)}
  rusz(){if(!this.brud){this.brud=true;this.next=this.t+.08}}
  zdejmij(i){if(this.stat[i]){this.sw.usun(this.stat[i]);this.stat[i]=null}}
  uwolnij(g,v,w){g=g.filter(i=>{if(this.K[i].r==2&&this.st[i]!=3){this.szklo(i);return false}return this.st[i]<3});if(!g.length)return;if(g.length<=2){for(const i of g)this.luzem(i,v||[0,0,0],w);return}
    if(g.length>150){/* za duża bryła pęka od razu na części, więc nie spada jak klocek */const a=Math.random()*3.14,nx=Math.cos(a),nz=Math.sin(a);let s=0;for(const i of g)s+=this.p[i*3]*nx+this.p[i*3+2]*nz;s/=g.length;const A=[],B=[];for(const i of g)(this.p[i*3]*nx+this.p[i*3+2]*nz>s+(Math.random()-.5)*1.2?A:B).push(i);if(A.length>2&&B.length>2){for(const q of[...this.grupy(A),...this.grupy(B)])this.uwolnij(q,v,w);return}}
    this.bryla(g,v,w)}
  // jedna bryła z wielu kawałków
  bryla(g,v=[0,0,0],w=[0,0,0],R=null){const J=this.sw.J,{K,p,q}=this;let m=0,x=0,y=0,z=0;for(const i of g){const a=K[i].m;m+=a;x+=a*p[i*3];y+=a*p[i*3+1];z+=a*p[i*3+2]}x/=m;y/=m;z/=m;const rot=R||[0,0,0,1],inv=[-rot[0],-rot[1],-rot[2],rot[3]],cs=new J.StaticCompoundShapeSettings(),sw=this.sw;const b={ids:new Set(g),t0:this.t,lok:new Map(),pv:v,m};
    for(const i of g){this.zdejmij(i);const l=obr(inv,p[i*3]-x,p[i*3+1]-y,p[i*3+2]-z),vq=[q[i*4],q[i*4+1],q[i*4+2],q[i*4+3]],lq=mnoz(inv,vq);b.lok.set(i,[l,lq]);this.st[i]=2;this.br[i]=b;const r=mnoz(lq,K[i].q);sw.v3.Set(...l);sw.q4.Set(...r);if(K[i].r!=2)cs.AddShapeShape(sw.v3,sw.q4,sw.pudlo(K[i].h,.03),0)}
    const r=cs.Create();if(r.HasError()){J.destroy(cs);for(const i of g){this.st[i]=0;this.br[i]=null;this.luzem(i,v)}return}b.b=sw.cialo(r.Get(),this.W([x,y,z]),rot,J.EMotionType_Dynamic,1,m,v,w,{ad:.1});J.destroy(cs);this.B.add(b);this.rusz();return b}
  pred(b,x,y,z){const v=b.b.GetLinearVelocity(),V=[v.GetX(),v.GetY(),v.GetZ()],a=b.b.GetAngularVelocity(),A=[a.GetX(),a.GetY(),a.GetZ()],c=b.b.GetPosition(),d=[x-c.GetX()+this.off[0],y-c.GetY()+this.off[1],z-c.GetZ()+this.off[2]];return[V[0]+A[1]*d[2]-A[2]*d[1],V[1]+A[2]*d[0]-A[0]*d[2],V[2]+A[0]*d[1]-A[1]*d[0]]}
  luzem(i,v,w){const s=this.st[i],K=this.K[i];if(s==3||s==1)return;if(K.r==2)return this.szklo(i);if(K.para!==undefined)return this.zetrzyj(i,false,v);const j=i*3;let V=v||[0,0,0];if(s==2){const b=this.br[i];if(b?.b){const l=this.pred(b,this.p[j],this.p[j+1],this.p[j+2]);V=V.map((e,q)=>e+l[q])}b?.ids.delete(i);this.br[i]=null}else{this.zdejmij(i);this.rusz()}
    if(this.luz.size>=this.o.limit){let o=-1;for(const k of this.luz)if(!this.b[k].IsActive()||this.K[k].m<4){o=k;break}this.zetrzyj(o<0?this.luz.values().next().value:o,true)}
    if(K.m<1.2||K.h[0]*K.h[1]<.004)return this.zetrzyj(i,false,V);
    const R=Math.random,qv=[this.q[i*4],this.q[i*4+1],this.q[i*4+2],this.q[i*4+3]];this.b[i]=this.sw.cialo(this.sw.pudlo(K.h),this.W([this.p[j],this.p[j+1],this.p[j+2]]),mnoz(qv,K.q),this.sw.J.EMotionType_Dynamic,1,K.m,V,w||[(R()-.5)*5,(R()-.5)*4,(R()-.5)*5]);this.v.set(V,j);this.st[i]=1;this.ur[i]=this.t;this.luz.add(i);this.zm.add(i)}
  szklo(i){if(this.st[i]==3)return;this.znika(i);this.on('szklo',i,1);const q=this.K[i].para;if(q===undefined)return;this.zetrzyj(q);/* za szybą zostaje otwór, nie goła ściana */const c=this.K[i].c;for(const j of new Set([...this.nb[i],...this.nb[q]])){const k=this.K[j];if(k.r==0&&!this.st[j]&&Math.hypot(k.c[0]-c[0],k.c[1]-c[1],k.c[2]-c[2])<.85)this.zetrzyj(j)}}
  znika(i){const s=this.st[i];if(s==1){this.sw.usun(this.b[i]);this.b[i]=null;this.luz.delete(i)}else if(s==2){this.br[i]?.ids.delete(i);this.br[i]=null}else{this.zdejmij(i);this.rusz()}this.st[i]=3;this.zm.add(i)}
  // starty na drobny gruz
  zetrzyj(i,cicho=false,v){if(this.st[i]==3)return;if(this.K[i].r==2)return this.szklo(i);let V=v;if(!V){if(this.st[i]==1){const l=this.b[i].GetLinearVelocity();V=[l.GetX(),l.GetY(),l.GetZ()]}else if(this.st[i]==2&&this.br[i]?.b)V=this.pred(this.br[i],this.p[i*3],this.p[i*3+1],this.p[i*3+2]);else V=[0,0,0]}this.znika(i);this.on('gruz',i,{v:V,cicho});const q=this.K[i].para;if(q!==undefined)this.szklo(q)}
  // auto przebija ścianę: c środek, d kierunek jazdy, r promienie elipsoidy (wzdłuż, w bok, w górę), v prędkość
  uderz(c,d,r,v,moc=1,wstrz=0){const L=[],W=[],R=Math.random;for(let i=0;i<this.n;i++){if(this.st[i]==3||this.st[i]==1)continue;const j=i*3,x=this.p[j]-c[0],y=this.p[j+1]-c[1],z=this.p[j+2]-c[2],a=x*d[0]+z*d[2],b=-x*d[2]+z*d[0],h=this.K[i].h,e=Math.hypot(a/r[0],b/r[1],y/r[2]);if(this.K[i].r==2?e<1.5*(.6+R()*.6):e<1+.22*(R()-.5)+Math.min(.25,Math.max(h[0],h[1])*.18))L.push([i,e,b]);else if(wstrz&&e<2.1&&R()<wstrz*(2.1-e)*.62)W.push(i)}
    for(const[i,e,b]of L){const k=this.K[i];if(k.r==2){this.szklo(i);continue}const f=(.62-.30*Math.min(1,e))*(.5+.8*R())*moc,V=[v[0]*f-d[2]*b*1.6+(R()-.5)*2.5,1.2+R()*3.4*moc+Math.max(0,this.p[i*3+1]-c[1])*.8,v[2]*f+d[0]*b*1.6+(R()-.5)*2.5];if(R()<(k.r==0?.52:k.r==3&&k.a>1?.62:.25)*Math.min(1.2,1.25-e*.4)||k.m<3)this.zetrzyj(i,false,V);else this.luzem(i,V)}
    // wstrząs: wokół wyłomu ściana puszcza i sypie się w dół
    for(const i of W){if(this.st[i]==3)continue;const V=[d[0]*(R()-.62)*2.6+(R()-.5)*1.4,-R()*1.2,d[2]*(R()-.62)*2.6+(R()-.5)*1.4];R()<.42?this.zetrzyj(i,false,V):this.luzem(i,V)}
    if(L.length)this.rusz();return L.length}
  krokPrzed(){for(const b of this.B){const v=b.b.GetLinearVelocity();b.pv=[v.GetX(),v.GetY(),v.GetZ()]}}
  krokPo(dt,auto){this.t+=dt;const{p,q,K,off}=this;let ruch=0;const imp=auto?.imp;
    for(const b of[...this.B]){if(!b.ids.size){this.sw.usun(b.b);this.B.delete(b);continue}const c=b.b.GetPosition(),C=[c.GetX()-off[0],c.GetY()-off[1],c.GetZ()-off[2]],r=b.b.GetRotation(),Q=[r.GetX(),r.GetY(),r.GetZ(),r.GetW()];
      if(b.b.IsActive()||b.nowa!==0){b.nowa=0;ruch++;for(const i of b.ids){const[l,lq]=b.lok.get(i),d=obr(Q,...l),z=mnoz(Q,lq);p[i*3]=C[0]+d[0];p[i*3+1]=C[1]+d[1];p[i*3+2]=C[2]+d[2];q.set(z,i*4);this.zm.add(i)}}
      const l=b.b.GetLinearVelocity(),V=[l.GetX(),l.GetY(),l.GetZ()],dv=Math.hypot(V[0]-b.pv[0],V[1]-b.pv[1]+9.81*dt,V[2]-b.pv[2]),pr=Math.hypot(...b.pv);
      if(dv>1.6&&this.t-b.t0>.05||pr<.4&&this.t-b.t0>1.6){this.pekaj(b,V,dv,Q)}}
    for(const i of[...this.luz]){const b=this.b[i];if(!b.IsActive())continue;ruch++;const j=i*3,c=b.GetPosition(),r=b.GetRotation(),l=b.GetLinearVelocity(),X=l.GetX(),Y=l.GetY(),Z=l.GetZ();p[j]=c.GetX()-off[0];p[j+1]=c.GetY()-off[1];p[j+2]=c.GetZ()-off[2];const k=K[i].q;q.set(mnoz([r.GetX(),r.GetY(),r.GetZ(),r.GetW()],[-k[0],-k[1],-k[2],k[3]]),i*4);this.zm.add(i);
      if(Y>5&&this.t-this.ur[i]>.3){/* zakleszczone płyty nie mogą wystrzeliwać w górę */this.sw.v3.Set(X*.5,1.2,Z*.5);this.sw.bi.SetLinearVelocity(b.GetID(),this.sw.v3)}const a=X-this.v[j],d=Y-this.v[j+1]+9.81*dt,e=Z-this.v[j+2],dv=Math.hypot(a,d,e);this.v[j]=X;this.v[j+1]=Y;this.v[j+2]=Z;
      if(imp&&dv>1.5){const o=auto.p;if(Math.hypot(p[j]+this.o.O[0]-o[0],p[j+2]+this.o.O[2]-o[2])<3.2&&p[j+1]+this.o.O[1]-o[1]<2){imp[0]-=a*K[i].m;imp[2]-=e*K[i].m}}
      if(dv>4.2&&this.t-this.ur[i]>.10){if(K[i].r!=3&&K[i].r!=4&&Math.random()<(K[i].a>.22?.52:.22)+dv*.06){this.on('stuk',i,dv);this.zetrzyj(i)}else{this.on('stuk',i,dv)}}
      if(p[j+1]<-12)this.znika(i)}
    if(this.brud&&this.t>=this.next)this.konstrukcja();this.ruch=ruch;this.spok=ruch||this.brud?0:this.spok+dt}
  // bryła uderzyła: dolne kawałki idą na gruz, reszta leci dalej z zachowaną prędkością albo dzieli się na części
  pekaj(b,V,dv,Q){const a=b.b.GetAngularVelocity(),A=[a.GetX(),a.GetY(),a.GetZ()],I=[...b.ids],y=I.map(i=>this.p[i*3+1]-this.K[i].h[1]*.6),mn=Math.min(...y),R=Math.random,zz=[],re=[];let n=Math.ceil(3+I.length*Math.min(.45,.07+dv*.035));const stop=dv<=1.6;
    const kol=I.map((i,k)=>[y[k]+R()*.35,i]).sort((p,q)=>p[0]-q[0]);kol.forEach(([h,i],k)=>{(stop||k<n&&h<mn+1.1?zz:re).push(i)});this.on('stuk',kol[0][1],dv*3);
    const v=[0,1,2].map(i=>V[i]+(b.pv[i]-V[i])*(stop?0:.78)),c=b.b.GetPosition();this.B.delete(b);for(const i of I){this.br[i]={b:b.b,ids:b.ids}}
    for(const i of zz){if(R()<(stop?.55:.82)&&this.K[i].r!=3&&this.K[i].r!=4)this.zetrzyj(i);else this.luzem(i,[(R()-.5)*2.4,R()*1.4,(R()-.5)*2.4])}
    let G=this.grupy(re.filter(i=>this.st[i]==2));if(G.length==1&&G[0].length>26&&R()<.75){const g=G[0],an=R()*6.28,nx=Math.cos(an),nz=Math.sin(an);let s=0;for(const i of g)s+=this.p[i*3]*nx+this.p[i*3+2]*nz;s/=g.length;const X=[],Y=[];for(const i of g)(this.p[i*3]*nx+this.p[i*3+2]*nz>s+(R()-.5)*.8?X:Y).push(i);G=[...this.grupy(X),...this.grupy(Y)]}
    for(const g of G){if(g.length<=3||this.B.size>26){for(const i of g)R()<.4?this.zetrzyj(i):this.luzem(i,[0,0,0]);continue}const o=g[0],l=this.pred({b:b.b},this.p[o*3],this.p[o*3+1],this.p[o*3+2]);this.bryla(g,[v[0]+(R()-.5)*.8,Math.min(v[1],l[1]),v[2]+(R()-.5)*.8],A,Q)}
    this.sw.usun(b.b)}
  // po wszystkim: ciała znikają z fizyki, obraz zostaje
  zamroz(){for(const i of[...this.luz]){this.sw.usun(this.b[i]);this.b[i]=null}this.luz.clear();for(const b of this.B)this.sw.usun(b.b);this.B.clear();for(let i=0;i<this.stat.length;i++)this.zdejmij(i);this.zimna=true}
  zostalo(){let a=0,b=0;for(let i=0;i<this.n;i++){b+=this.K[i].m;if(!this.st[i])a+=this.K[i].m}return a/b}
}
