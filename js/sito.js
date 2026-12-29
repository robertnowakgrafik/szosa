// Sito instancji: obiekty ułożone od najbliższego, więc cień i odbicie rysują tylko początek listy.
// d[i] to odległość i-tej instancji od auta; blisko: zasięg cienia reflektorów
export const SITO=[];
const ile=(d,n,R)=>{let a=0,b=n;while(a<b){const m=(a+b)>>1;d[m]<=R?a=m+1:b=m}return a};
export function sito(im,max,{odb=130,daleki=true,zap=0}={}){const d=new Float32Array(max);im.userData.d=d;
  im.onBeforeShadow=(r,o,c,sc)=>{const w=sc.isOrthographicCamera,e=w?sc.right:60;im.userData.n=im.count;im.count=w&&e>150&&!daleki?0:ile(d,im.count,w?e*1.55+zap:60+zap)};im.onAfterShadow=()=>{im.count=im.userData.n};SITO.push({im,d,R:odb+zap});return d}
// na czas odbicia w kałużach zostają tylko bliskie instancje; zwraca funkcję przywracającą
export function przytnij(){const z=SITO.map(s=>{const n=s.im.count;s.im.count=ile(s.d,n,s.R);return n});return()=>SITO.forEach((s,i)=>{s.im.count=z[i]})}
