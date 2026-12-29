// Mroźne słońce: płaty lodu na jezdni. Procesor (przyczepność) i karta graficzna (wygląd) dostają te same płaty, więc koło ślizga się tam, gdzie widać lód.
import * as THREE from 'three';
import {hash,clamp,roadLat,tunnel} from './world.js';
const KR=62,mem=new Map;
// płat na odcinku k: środek wzdłuż osi z, środek w poprzek, połowa długości, połowa szerokości
export function plat(k){let p=mem.get(k);if(p!==undefined)return p;const h=q=>hash(k*7+q,9173);p=null;const c=(k+.22+.56*h(1))*KR;
  if(k>1&&h(0)<.62&&!tunnel(c))p=[c,(h(2)-.5)*4.4,7+h(3)*9,1.5+h(4)*1.5];if(mem.size>400)mem.clear();mem.set(k,p);return p}
export const nowyLod=()=>mem.clear();
// 0..1: ile lodu jest pod punktem
export function lodAt(x,z){let m=0;const k0=Math.floor(z/KR);for(let k=k0-1;k<=k0+1;k++){const p=plat(k);if(!p)continue;const dz=(z-p[0])/p[2];if(Math.abs(dz)>=1)continue;const dx=(roadLat(x,z)-p[1])/p[3],r=Math.hypot(dx,dz);m=Math.max(m,clamp((1-r)/.12,0,1))}return m}
export const LU={uIce:{value:0},uIc:{value:Array.from({length:6},()=>new THREE.Vector4(-1e7,0,1,1))}};
// najbliższe płaty przed kamerą; zwraca odległość do pierwszego
export function lodUpd(z,dir){const k0=Math.floor(z/KR),V=LU.uIc.value;let n=0,d=1e9;for(let i=dir>0?-1:1,s=0;s<9&&n<6;s++,i+=dir>0?1:-1){const p=plat(k0+i);if(!p)continue;V[n++].set(...p);d=Math.min(d,Math.max(0,Math.abs(p[0]-z)-p[2]))}for(;n<6;n++)V[n].set(-1e7,0,1,1);return d}
export const LODF=`uniform float uIce;uniform vec4 uIc[6];
float pekn(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y),o=vec2(hh(i+g),hh(i+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
float lodM(float L,float z,vec2 q){if(uIce<.01)return 0.;float m=0.,w=(vn(q*1.3)-.5)*.34+(vn(q*4.1)-.5)*.14;for(int i=0;i<6;i++){vec4 p=uIc[i];float dz=(z-p.x)/p.z;if(abs(dz)>1.2)continue;m=max(m,smoothstep(1.0,.90,length(vec2((L-p.y)/p.w,dz))+w));}return m*uIce;}
`;
// miękkie cienie na wysokiej jakości: im dalej od przeszkody, tym szerszy półcień. Mapa z porównaniem nie oddaje głębi,
// więc odległość przeszkody szacują próbki na trzech wysokościach.
export function miekkieCienie(){const C=THREE.ShaderChunk,S=`
  float cienS( sampler2DShadow m, vec2 sz, float bias, vec4 c ) { c.xyz /= c.w; c.z += bias; if ( c.z > 1. || min( c.x, c.y ) < 0. || max( c.x, c.y ) > 1. ) return 1.;
    float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, o0 = 0., o1 = 0., o2 = 0.; vec2 t = 1. / sz;
    for ( int i = 0; i < 6; i ++ ) { vec2 u = c.xy + vogelDiskSample( i, 6, phi ) * t * 3.5; o0 += 1. - texture( m, vec3( u, c.z ) ); o1 += 1. - texture( m, vec3( u, c.z - .0095 ) ); o2 += 1. - texture( m, vec3( u, c.z - .036 ) ); }
    if ( o0 < .01 ) return 1.; float d = ( o0 * .6 + o1 * 7. + o2 * 16. ) / o0, r = clamp( d * .14, .9, 3.4 ), s = 0.;
    for ( int i = 0; i < 14; i ++ ) s += texture( m, vec3( c.xy + vogelDiskSample( i, 14, phi ) * t * r, c.z ) );
    return s / 14.; }
`;const p=C.shadowmap_pars_fragment,j=p.indexOf('float getShadow( sampler2DShadow');if(j<0||!C.lights_fragment_begin.includes('sv = getShadow( directionalShadowMap[ 0 ]')){console.warn('miękkie cienie: inna wersja three');return}
  C.shadowmap_pars_fragment=p.slice(0,j)+S+p.slice(j);
  C.lights_fragment_begin=C.lights_fragment_begin.replace('sv = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );','sv = cienS( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, vDirectionalShadowCoord[ 0 ] );')}
