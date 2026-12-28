// Świat: deterministyczny, nieskończony teren i droga. Czysta matematyka, bez grafiki.
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let SEED=1, P=[], C={};
// lokacja: MI 0 mieszana, 1 śródmieście bez końca, 2 osiedle bez końca, 3 bez miasta; KR wymusza krainę
let MI=0,KR=-1;export const setLok=(m,k)=>{MI=m;KR=k};const MC=()=>MI==1||MI==2||MI==4;export const lokMiasto=MC,przedm=()=>MI==4;
// każde ziarno losuje charakter trasy: krętość, wzniesienia, góry, gęstość lasu
export function setSeed(s){SEED=s|0;const r=mul(SEED*7919+13);P=Array.from({length:12},()=>r()*6.283);const u=(a,b)=>a+(b-a)*r();
  C={a1:u(28,78),l1:u(175,280),a2:u(18,50),l2:u(82,124),a3:u(2.5,10),b3:u(4,10),l3:u(36,54),h1:u(8,24),h2:u(3,8),h3:u(.7,2.1),mt:u(.45,1.6),hl:u(.7,1.5),fo:u(-.06,.46),gr:u(-.45,.22)};if(MC()){C.h1*=.40;C.h2*=.5;C.h3*=.4;C.a2=u(20,42);C.mt*=.7}return C}
export const character=()=>C;
export function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function hash(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(SEED,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296}
export function noise(x,y){ // [-1,1]
  const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10);
  const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);
  return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1;
}
// Oś drogi: x = roadX(z). Suma sinusów daje stały, łagodny promień łuków (min. ok. 75 m).
export function roadX(z){return C.a1*Math.sin(z/C.l1+P[0])+C.a2*Math.sin(z/C.l2+P[1])+(C.a3+C.b3*Math.sin(z/530+P[2]))*Math.sin(z/C.l3+P[3])}
export function roadDX(z){return(roadX(z+.5)-roadX(z-.5))}
export function roadH(z){return C.h1*Math.sin(z/340+P[4])+C.h2*Math.sin(z/145+P[5])+C.h3*Math.sin(z/62+P[6])}
export const HALF=3.7;
let forced=-1; export const setSurface=v=>{forced=v};
// droga szybkiego ruchu: między jeziorem a wąwozem jezdnia rozszerza się do dwóch pasów w każdą stronę; co druga prowadzi przez miasto
export const WMAX=3.7;const hm=z=>((z%1500)+1500)%1500;
export function roadW(z){if(MC())return WMAX;const m=hm(z);return m<440||m>1165?0:WMAX*smooth(440,560,m)*smooth(1165,1045,m)}
export const isCity=k=>MI==3?false:MI?true:(((k+SEED)%2)+2)%2===0;
// co drugie miasto to osiedle z wielkiej płyty; okolica decyduje o zabudowie i autach
export const osiedle=k=>MI==1||MI==4?false:MI==2?true:isCity(k)&&hash(k+5,88)>.45;
export function okolica(z){const k=Math.floor(z/1500);return urban(z)>.25?(osiedle(k)?'osiedle':'centrum'):roadW(z)>2.6?'trasa':'las'}
export function urban(z){if(MC())return 1;const m=hm(z);return m<470||m>1130||!isCity(Math.floor(z/1500))?0:smooth(470,590,m)*smooth(1130,1010,m)}
// tunel z galerią: w co drugim wąwozie
export function tunnel(z){if(MC())return null;const G=gorge(z);return isCity(G.k)?{k:G.k,z0:G.zc-78,z1:G.zc+78}:null}
export const laneX=(z,d)=>{const w=roadW(z);if(w<2.6)return d>0?1.75:-1.75;const a=Math.abs(d)>w?w+1.85:1.85;return d>0?a:-a};
// osada: co ok. 1,5 km oświetlony odcinek ze stacją przy drodze
export function town(z){const k=Math.round((z-830)/1500);let zc=0,b=1e9;for(let i=0;i<15;i++){const c=k*1500+600+i*32+hash(k+77,5)*20,e=Math.abs(roadH(c+18)-roadH(c-18))+Math.abs(roadDX(c+40)-roadDX(c-40))*4;if(e<b){b=e;zc=c}}return{k,zc,side:hash(k+13,9)>.5?1:-1}}
// krajobraz: jezioro z wodospadem i wąwóz skalny, po jednym na ok. 1,5 km; położenie, strona i rozmiar z ziarna trasy
const fk=z=>Math.round((z-790)/1500);let lk=NaN,ls=0,LK=null;
export function lake(z){const k=Math.round((z-240)/1500);if(k!==lk||ls!==SEED){lk=k;ls=SEED;const zc=k*1500+215+hash(k+31,3)*70;let w=1e9;for(let q=-120;q<=120;q+=20)w=Math.min(w,roadH(zc+q));LK={k,zc:MC()?1e6+k*1500:zc,side:hash(k+41,8)>.5?1:-1,wl:w-2.4,rz:105+hash(k+7,71)*35,rs:72+hash(k+8,72)*16}}return LK}
let gk=NaN,gs=0,GK=null;export function gorge(z){const k=Math.round((z-1330)/1500);if(k!==gk||gs!==SEED){gk=k;gs=SEED;GK={k,zc:(MC()?1e6:0)+k*1500+1290+hash(k+51,6)*80,half:85+hash(k+52,6)*55,h:.75+hash(k+53,6)*.6}}return GK}
// promień eliptyczny względem brzegu jeziora: <1 woda
export function lakeE(x,z,d){const L=lake(z),s=d*L.side,a=z-L.zc;if(s<0||s>260||a>240||a<-240)return 9;return Math.hypot(a/L.rz,(s-L.rs-17)/L.rs)+noise(x/38,z/38)*.13*smooth(8,40,s)}
export function gorgeW(z){const G=gorge(z);return smooth(G.half+55,G.half,Math.abs(z-G.zc))}
function shape(x,z,d,y,h){
  const sd=Math.abs(d),e=lakeE(x,z,d);if(e<2.1){const L=LK,s=d*L.side,t=smooth(2.1,1.25,e)*smooth(5.5,15,s);let g=e<1?L.wl-.25-13*(1-e)*(1.15-.4*(1-e)):L.wl-.25+(e-1)*9+noise(x/9,z/9)*.25*smooth(1,1.1,e);
    const cl=smooth(L.rs*.9,L.rs*1.5,s)*smooth(1.05,1.24,e);if(cl>0)g+=cl*(24+noise(x/31,z/31)*11+noise(x/11,z/11+4)*4)*(1-.35*smooth(1.5,2.1,e)); // urwisko po drugiej stronie
    y=lerp(y,g,t)}
  const a=z-gorge(z).zc;if(Math.abs(a)<GK.half+55){const g=smooth(GK.half+55,GK.half,Math.abs(a)),q=noise(z/19,d>0?3:9),b=9.2+q*2.2+noise(z/7,d>0?13:19)*.9,H=GK.h*(.8+.35*noise(z/47,d>0?5:11));
    const led=smooth(b,b+4.6,sd)*17+smooth(b+6+q*2,b+11,sd)*11+smooth(b+15,b+27,sd)*13;y+=g*H*(led+noise(x/6.3,z/6.3)*1.1*smooth(b,b+3,sd))*smooth(230,95,sd)}
  return y}
let tk=NaN,tzc=0,tsd=1,ts=0;const tw=z=>{const k=Math.round((z-830)/1500);if(k!==tk||ts!==SEED){const t=town(z);tk=k;tzc=t.zc;tsd=t.side;ts=SEED}return Math.abs(z-tzc)};
export function pad(z,d){const a=tw(z),s=d*tsd;return a<34&&s>0&&s<36?smooth(33,23,a)*smooth(35,28,s):0}
export function gravel(z){if(forced>=0)return forced;const a=tw(z);return(1-Math.min(1,roadW(z)))*(a<260?smooth(190,260,a):1)*smooth(.12,.2,noise(z/380+P[7]*9,7.3)+C.gr-(Math.abs(z)<260?.8:0))}
// położenie w poprzek drogi: roadLat od osi; roadDist odejmuje poszerzenie, więc cały teren i pobocza odsuwają się same
export function roadLat(x,z){const s=roadDX(z);return(x-roadX(z))/Math.sqrt(1+s*s)}
export function roadDist(x,z){const d=roadLat(x,z),w=roadW(z);return w?Math.sign(d)*Math.max(0,Math.abs(d)-w):d}
export function heightD(x,z,d){
  const h=roadH(z),pd=pad(z,d),sd=Math.abs(d),D0=d;d=sd;
  if(d<4.6)return h-.05*(d/4.6)*(d/4.6);
  const t=smooth(4.6,55,d);
  let y=h-.05-.5*smooth(4.6,6.6,d)*(1-smooth(7,12,d));
  y+=noise(x/5.7,z/5.7)*.14*smooth(5,9,d);
  y+=t*C.hl*(noise(x/170,z/170)*17+noise(x/61+9,z/61)*5+noise(x/21,z/21+5)*1.3+3);
  if(d>60){const m=smooth(60,850,d)*(MI==4?.10:1);let r=1-Math.abs(noise(x/690+3,z/690));let q=1-Math.abs(noise(x/250,z/250+8));y+=m*(C.mt*(r*r*210+q*q*52*r)+noise(x/83,z/83)*9);}
  if(d>750&&MI!=4){ // skaliste szczyty na horyzoncie
    const m=smooth(750,2500,d);let a=1,f=1/1150,s=0,w=1;for(let i=0;i<5;i++){let r=1-Math.abs(noise(x*f+i*17.3,z*f-i*9.1));r*=r;s+=r*a*w;w=clamp(r*1.35,0,1);a*=.52;f*=2.07}y+=m*(.55+.45*C.mt)*Math.max(0,s-.42)*620}
  if(sd<265)y=shape(x,z,D0,y,h);
  if(d>58&&d<900){const b=biome(z)[0];if(b>0){const n=noise(x/150+7,z/150)+.25*noise(x/37,z/37+3);y+=b*(smooth(.10,.20,n)*26+smooth(.30,.38,n)*24)*smooth(58,105,d)*smooth(900,600,d)}} // stoliwa na pustyni
  if(d<180){const u=urban(z);if(u>0)y=lerp(y,h-.12+noise(x/40,z/40)*.12*smooth(5,14,d),u*smooth(180,115,d))}
  if(pd>0)y=lerp(y,lerp(h,roadH(tzc),smooth(5.5,11,d))-.05,pd);
  return y;
}
export const height=(x,z)=>heightD(x,z,roadDist(x,z));
// krainy na trasie: las, pustynia, jesień, śnieżna przełęcz; kolejność z ziarna. Zwraca [pustynia, jesień, śnieg]
export const BIO=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],BN=['Las','Pustynia','Jesień','Przełęcz'];
export const resetSwiat=()=>{lk=gk=tk=bs=NaN};export const bioK=z=>Math.floor((z-1080)/1100)+1,bioZ=k=>1080+(k-1)*1100;
export function bioI(k){if(KR>=0)return KR;const o=[[0,1,2,3],[0,1,3,2],[2,1,3,0],[0,3,1,2],[2,3,1,0],[3,1,2,0]][((SEED*7)%6+6)%6];return o[((k%4)+4)%4]}
let bs=NaN,bc=new Map();export function biome(z){if(bs!==SEED){bs=SEED;bc.clear()}const k=Math.round((z-1080)/1100)+1,t=smooth(bioZ(k)-90,bioZ(k)+90,z);const a=BIO[bioI(k-1)],b=BIO[bioI(k)];return t<=0?a:t>=1?b:[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
export const forest=(x,z)=>{const b=biome(z),u=urban(z);return forest0(x,z)*(1-.94*b[0])*(1-.25*b[2])*(1-u)};
const forest0=(x,z)=>smooth(-.32,.28,C.fo+noise(x/120+31,z/120)+.35*noise(x/37,z/37+11));
// Drzewa i głazy w kaflu; ten sam wynik za każdym razem
export const CH=96, CELL=6.4;
export function props(cx,cz){
  const trees=[],rocks=[],n=Math.round(CH/CELL);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const gx=cx*n+i,gz=cz*n+j,h=hash(gx,gz),x=(gx+.15+.7*hash(gx+7777,gz))*CELL,z=(gz+.15+.7*hash(gx,gz+7777))*CELL,d=Math.abs(roadDist(x,z));
    const dd=roadDist(x,z);if(d<7.6||pad(z,dd)>.02||lakeE(x,z,dd)<1.07||(d<30&&gorgeW(z)>.15))continue;if(urban(z)>.2&&d<125&&!(MI!=4&&d>9.2&&d<11.6&&h<.5&&(gz&1)))continue;const f=MI==4?(d>125?.62*smooth(-.25,.35,noise(x/90+31,z/90)):0):urban(z)>.2&&d<125?1:forest(x,z);
    if(h<.04+f*.74){
      const k=hash(gx+99,gz-99),q=hash(gx-5,gz+55);let ty=k<.34?0:k<.56?2:k<.8?1:3;if(d<13&&q<.5)ty=2;if(d<12&&urban(z)>.2)ty=1;
      const s=(ty==2?.55+q*1.1:.72+q*.5);const y=height(x,z);
      trees.push({x,y:y-.15,z,ty,s,rot:h*97%6.28,r:ty==2?.05+.06*s:.17*s+.05,tint:.8+.4*q,fall:0,fdir:0,top:y+(ty==2?9:15)*s});
    }else if(h>.985||(d>8&&d<14&&h>.965)){const s=.45+hash(gx+3,gz)*1.1;rocks.push({x,z,y:height(x,z)+.12*s,s,rot:h*631%6.28,k:Math.floor(hash(gx,gz+3)*6),r:.85*s})}
  }
  return{trees,rocks};
}
setSeed(1);
// odcinek od z=0: szukaj z mety dla zadanej długości i czasu wzorcowego
export function stage(len,mu){let s=0,z=0,t=0,v=8;const T=[[0,0]];const kv=q=>Math.abs(Math.atan(roadDX(q+6))-Math.atan(roadDX(q-6)))/12;while(s<len){const d=Math.sqrt(1+roadDX(z)**2)*2;const cap=Math.min(66,Math.sqrt(mu*8.2/Math.max(kv(z),kv(z+18),.0008)));v+=v<cap?Math.min(cap-v,mu*4.6*d/v):Math.max(cap-v,-mu*8*d/v);s+=d;z+=2;t+=d/v;if((z/2)%25==0)T.push([z,s])}T.push([z,s]);return{z,len:s,par:t+2,at(q){if(q<=0)return q;for(let i=1;i<T.length;i++)if(q<=T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(q-a[0])/(b[0]-a[0])}return s+(q-z)}}}
