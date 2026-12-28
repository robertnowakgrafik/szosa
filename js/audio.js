// Dźwięk z prawdziwych nagrań: silnik R4 16V (8 zakresów obrotów pod gazem i bez), opony, żwir, blacha, szkło, drewno, kabina, przejazdy aut
const RP=[1300,1750,2500,3400,4400,5400,6230,7000],N=[...RP.flatMap(r=>['e'+r+'n','e'+r+'f']),...'lek0 lek1 lek2 sr0 sr1 sr2 mo0 mo1 mo2 szk0 szk1 szk2 drz0 drz1 mie0 szor pisk uslizg szuter kabina toczenie dach wyc reczny bieg strzal mija0 mija1 mija2 mija3 grzmot klak0 klak1 noc dzien wind rain woda whoosh splash ir_las ir_kab'.split(' ')];
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
export class Snd{
  constructor(){this.raw=Promise.all(N.map(n=>fetch('assets/snd/'+n+'.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)))}
  async start(ctx){if(this.c)return;const c=this.c=ctx||(()=>{const A=window.AudioContext||window.webkitAudioContext;try{return new A({latencyHint:matchMedia('(pointer:coarse)').matches?.16:.06})}catch{return new A}})();const G=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g},F=(t,f,q,to)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b};
    const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;cp.attack.value=.006;cp.release.value=.22;const lm=c.createDynamicsCompressor();lm.threshold.value=-3;lm.knee.value=0;lm.ratio.value=20;lm.attack.value=.001;lm.release.value=.08;this.M=G(.80,cp);cp.connect(lm);lm.connect(G(.86,c.destination));this.G=G;this.F=F;
    const raw=await this.raw;const B=this.B={};await Promise.all(N.map(async(n,i)=>{if(raw[i])try{B[n]=await c.decodeAudioData(raw[i].slice(0))}catch{}}));
    // na zewnątrz: pogłos lasu; w kabinie: karoseria tłumi górę, a wnętrze dokłada krótki rezonans
    const cv=(n,g)=>{const k=c.createConvolver();if(B[n])k.buffer=B[n];const o=G(g,this.M);k.connect(o);return[k,o]};[this.rf,this.rfg]=cv('ir_las',0);[this.rk,this.rkg]=cv('ir_kab',0);
    this.ext=F('lowpass',16000,.4,this.M);this.ext.connect(this.rf);this.ext.connect(this.rk);
    // zderzenia i szorowanie blachy: w kabinie słychać je przez karoserię, więc tłumią się słabiej
    this.cr=F('lowpass',16000,.4,this.M);this.cr.connect(this.rf);this.cr.connect(this.rk);
    this.duck=G(1,this.ext);const loop=(n,to)=>{if(!B[n])return null;const s=c.createBufferSource(),g=G(0,null);s.buffer=B[n];s.loop=true;s.connect(g);s.start(0,Math.random()*B[n].duration);return{s,g,r:s.playbackRate,to,on:false,t0:0,v:0,q:1}};
    this.low=F('lowshelf',190,.7,this.duck);this.low.gain.value=4;this.eq=F('highshelf',2200,.7,this.low);this.eg=G(0,this.eq);this.en=RP.map(r=>['n','f'].map(k=>loop('e'+r+k,this.eg)));
    this.l={};for(const n of['pisk','uslizg','szuter','toczenie','kabina','dach','szor','wind','rain','woda','noc','dzien'])this.l[n]=loop(n,{kabina:this.M,wind:this.M,rain:this.M,szor:this.cr}[n]||this.ext);{const bok=x=>{if(!c.createStereoPanner)return this.M;const p=c.createStereoPanner();p.pan.value=x;p.connect(this.M);return p};this.l.dach=loop('dach',bok(-.55));this.l.dach2=loop('dach',bok(.55))}this.ready=true}
  // głośność i tempo pętli: zapis tylko przy słyszalnej zmianie, a po wyciszeniu odłączenie
  pg(l,v,r,k=.05,kr=k){const t=this.c.currentTime;if(v>.0015){if(!l.on){l.g.gain.cancelScheduledValues(t);l.g.gain.setValueAtTime(0,t);l.g.connect(l.to);l.on=true;l.v=0;l.q=0}l.t0=t;if(Math.abs(v-l.v)>.012*Math.max(v,.05)){l.g.gain.setTargetAtTime(l.v=v,t,k)}if(r&&Math.abs(r-l.q)>.0025*r)l.r.setTargetAtTime(l.q=r,t,kr)}else if(l.on){if(l.v){l.g.gain.setTargetAtTime(0,t,k);l.v=0}if(t-l.t0>k*7+.1){l.g.disconnect();l.on=false}}}
  set(on){this.on=on;if(on)this.start();if(this.c)on?this.c.resume():this.c.suspend()}
  shot(n,v,rate=1,pan=0,to,dl=0,lp){const c=this.c,B=this.B?.[n];if(!this.on||!this.ready||!B)return;const s=c.createBufferSource(),g=this.G(v,null);s.buffer=B;s.playbackRate.value=rate;let e=g;if(lp){const f=this.F('lowpass',lp,.5);g.connect(f);e=f}if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=cl(pan,-1,1);e.connect(p);e=p}s.connect(g);e.connect(to||this.ext);s.start(c.currentTime+dl)}
  upd(s,dt){if(!this.on||!this.ready)return;const t=this.c.currentTime,Sm=this.Sm||(this.Sm=new Map()),S=(p,v,k=.04)=>{const o=Sm.get(p);if(o===undefined||Math.abs(o-v)>.006*Math.max(Math.abs(v),.02)){Sm.set(p,v);p.setTargetAtTime(v,t,k)}},ins=s.inside,rpm=Math.max(690,s.rpm),x=Math.log(rpm);
    this.th=(this.th??0)+((s.cut?0:s.thr)-(this.th??0))*Math.min(1,dt*11);let i=0;while(i<6&&rpm>RP[i+1])i++;const a=cl((x-Math.log(RP[i]))/(Math.log(RP[i+1])-Math.log(RP[i])),0,1),wob=1+(Math.random()-.5)*(rpm<1300?.012:.003)+(s.eng<.8?(Math.random()-.5)*.07*(1-s.eng):0);
    this.en.forEach((p,k)=>{const w=k==i?Math.cos(a*Math.PI/2):k==i+1?Math.sin(a*Math.PI/2):0;p.forEach((q,j)=>{if(!q)return;const l=j?Math.sqrt(1-this.th):Math.sqrt(this.th);this.pg(q,w*l*(j?.5:1),w>0?rpm/RP[k]*wob:0,.03,.018)})});
    S(this.eg.gain,s.eng>.03?(.34+.30*rpm/5000+.26*this.th)*(ins?.95:1):0,.05);S(this.eq.gain,-11+7*this.th*(.4+.6*rpm/5000)+(ins?-3:0));S(this.ext.frequency,ins?950+1100*this.th*rpm/5000:16000);S(this.cr.frequency,ins?3800:16000);S(this.low.gain,ins?8:6.5);S(this.rfg.gain,ins?0:.08+.15*s.forest);S(this.rkg.gain,ins?.42:0);
    const v=Math.abs(s.v),L=this.l,g=(n,q,r)=>{if(L[n])this.pg(L[n],q,r||0)},sn=s.snow,dry=(1-s.loose)*(1-sn),sk=s.skid;
    g('toczenie',Math.min(.75,v*.016)*s.ground*(1-s.loose*.5)*(ins?.55:.8),.62+v*.012);g('kabina',ins?Math.min(.85,.05+v*.017):0,.6+v*.010);
    g('szuter',Math.min(1.1,(s.loose*(1-sn*.7))*(v*.024+sk*.5))*s.ground*(ins?1.5:1),.72+v*.009);
    g('uslizg',cl(sk*1.6,0,1)*(1-cl(sk*1.5-.8,0,.7))*dry*(1-s.wet*.7)*.55*s.ground,.80+Math.min(.3,v*.006));g('pisk',cl(sk*1.7-.7,0,1)*dry*(1-s.wet*.82)*.62*s.ground,.86+Math.min(.22,v*.005)+sk*.05);
    g('wind',(Math.min(.55,v*v*.00026)+s.wind*.06)*(ins?.55:1),.7+v*.011);g('rain',s.rain*(ins?.06:.26));{const d=ins?s.rain*.62:0;g('dach',d,1);g('dach2',d,.965)}{const w=(s.wet>.25&&sn<.4?s.wet:0)*s.ground*cl((v-3)/26,0,1);g('woda',w*(s.splash?.62:.40)*(ins?1.7:.8),.72+v*.010)}
    g('szor',cl(s.scr||0,0,1)*.9,.75+Math.min(.5,v*.011));const q=cl(1-v/24,0,1)*(1-s.rain)*(ins?.4:1);g('noc',s.temp>6?q*(1-s.day)*.55:0,1);g('dzien',s.temp>4?q*s.day*(.25+s.forest)*.9:0,1);
    if(s.gear!==this.gr){if(this.gr!==undefined){this.shot('bieg',ins?.5:.13,rnd(.95,1.08),.1,this.M);}this.gr=s.gear}
    if(s.hand!==this.hb){if(s.hand&&ins)this.shot('reczny',.6,1,.2,this.M);this.hb=s.hand}
    // strzały z wydechu po odjęciu gazu
    if(!ins&&this.pt>.8&&s.thr<.1&&rpm>4300&&t-(this.st||0)>4){this.st=t;this.shot('strzal',.12,rnd(.8,1.1))}this.pt=s.thr;
    if(s.wet>.4&&s.splash&&v>9&&t>(this.ch||0)){this.ch=t+rnd(1.8,5);this.shot('splash',Math.min(.26,v*.008),rnd(.75,.95),rnd(-.5,.5))}
    // wycieraczki: osobno każdy ruch pióra
    if(s.wipe!==undefined){const h=Math.floor(s.wipe*2);if(ins&&h!==this.wh&&s.wipe>0)this.shot('wyc',.30,h%2?1.05:.97,0,this.M);this.wh=h}}
  pass(pan,v,car){if(car){const k=Math.floor(Math.random()*4);this.shot('mija'+k,cl(v*.012,.15,.8),cl(.72+v*.008,.8,1.35),pan);if(Math.random()<.3)this.shot(Math.random()<.5?'klak0':'klak1',.4,rnd(.92,1.05),pan)}else this.shot('whoosh',Math.min(.24,v*.006),.7+v*.010,pan)}
  // p: siła 0–1, m: z czym (blacha, drzewo, beton, plastik, miekkie), pan: strona
  hit(p,m='blacha',pan=0){if(!this.ready||!this.on)return;const t=this.c.currentTime,k=cl(p,0,1);if(t-(this.ht||-1)<.07&&k<=(this.hk||0)*1.3)return;this.ht=t;this.hk=k;const R=n=>Math.floor(Math.random()*n),q=rnd(.92,1.08),o=this.cr,V=.30+k*.95;pan*=.6;
    if(m=='miekkie'){this.shot('mie0',V*.9,q,pan,o);return}
    if(m=='plastik'){this.shot('lek'+R(3),V*.8,q*1.25,pan,o);return}
    if(m=='drzewo'){this.shot('drz'+(k>.35?1:0),V,q,pan,o);if(k>.18)this.shot('sr'+R(3),V*.65,q*.95,pan,o,.015)}
    else if(k<.13)this.shot('lek'+R(3),V,q*(m=='beton'?.85:1),pan,o);else if(k<.42)this.shot('sr'+R(3),V,q*(m=='beton'?.9:1),pan,o);else{this.shot('mo'+R(3),V,q*(m=='beton'?.88:1),pan,o);this.shot('sr'+R(3),V*.5,q*.8,pan,o,.05)}
    if(k>.32)this.shot('szk'+R(2),.25+k*.55,rnd(.9,1.1),pan,o,.04+Math.random()*.05);if(k>.55){this.shot('szk2',.4,rnd(.8,1),pan,o,.45);this.shot('lek0',.4,.8,pan,o,.38);this.shot('lek2',.28,.9,pan,o,.62)}
    // po mocnym uderzeniu na chwilę cichnie reszta świata
    if(k>.4){const d=this.duck.gain;d.cancelScheduledValues(t);d.setValueAtTime(1-k*.7,t);d.linearRampToValueAtTime(1,t+.5+k)}}
  // syrena patrolu: przeciągła, od trzeciego poziomu szybka
  syrena(k,lv=1,pan=0,dt=.016){if(!this.on||!this.ready)return;const c=this.c;if(!this.sy){if(k<=0)return;const o=c.createOscillator(),o2=c.createOscillator(),f=this.F('bandpass',1050,.9),g=this.G(0,null),p=c.createStereoPanner?c.createStereoPanner():this.G(1,null);o.type='sawtooth';o2.type='square';const m=this.G(.35,f);o.connect(f);o2.connect(m);f.connect(g);g.connect(p);p.connect(this.ext);o.start();o2.start();this.sy={o,o2,g,p,t:0}}const s=this.sy,t=c.currentTime;s.t+=dt*(lv>=3?2.7:.42);const w=.5-.5*Math.cos(s.t*6.2832),h=560+w*(lv>=3?620:760);s.o.frequency.setTargetAtTime(h,t,.02);s.o2.frequency.setTargetAtTime(h*1.004,t,.02);s.g.gain.setTargetAtTime(k*k*.075,t,.12);if(s.p.pan)s.p.pan.setTargetAtTime(pan*.6,t,.1)}
  honk(pan){this.shot(Math.random()<.5?'klak0':'klak1',.5,rnd(.92,1.05),pan)}
  beep(f,d){if(!this.on||!this.c)return;const c=this.c,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.M);o.start(t);o.stop(t+d)}
  // grzmot, schodząca lawina, sypiące się skały
  boom(d=0,k=1){this.shot('grzmot',1*k,rnd(.72,.95),rnd(-.4,.4),this.M,d,d>1?900:2600)}
}
