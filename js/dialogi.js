// Kwestie pilota i dyspozytora. Klucz: zdarzenie, wartość: lista zdań, z których gra losuje jedno
export const KW={
 start:['Pasy zapięte? To jedziemy.','Nie znam tej trasy. Ty też nie. Pasuje.','Spokojnie na pierwszych zakrętach, opony są zimne.'],
 lewy:['Ostry lewy.','Lewy, zacieśnia.'],prawy:['Ostry prawy.','Prawy, hamuj wcześniej.'],
 mokro:['Mokro. Omijaj koleiny, tam stoi woda.'],snieg:['Biało. Hamuj dwa razy wcześniej.','Jedź śladem, obok jest głęboko.'],mgla:['Nic nie widać. Patrz na słupki.'],
 osiedle:['Osiedle. Uważaj na zaparkowane.','Wielka płyta. Pachnie zupą z klatki schodowej.'],centrum:['Centrum. Dużo aut, dwa pasy.'],przedm:['Same markety i parkingi. Pilnuj mokrych plam.','Szeroko i mokro. Gaz trzymaj na prostych.'],
 wawoz:['Wąwóz. Patrz na skarpy.'],tunel:['Tunel, światła.'],glazy:['Kamienie na drodze!'],lawina:['Idzie lawina, gaz!'],
 uderzenie:['To zostanie na lakierze.','Jedzie dalej? Jedzie.'],cywil:['To był czyjś samochód.'],dach:['Leżymy. Napraw i na koła.'],
 pierwszy:['Pierwszy. Teraz tego nie zepsuj.'],meta:['Meta. Możesz puścić kierownicę.'],
 D_start:['Patrol za tobą. Nie zatrzymuj się.','Zgub ich albo dojedź do mety.'],D_blisko:['Zbliżają się. Trzymaj środek drogi.','Spychają na bok, uciekaj.'],D_spokoj:['Zostali z tyłu. Nie zwalniaj.'],D_uciekl:['Zgubili cię. Dobra robota.'],D_zlapany:['Straciliśmy go.'],D_wyelim:['Jeden mniej.','Ten już nie pojedzie.'],D_blokada:['Blokada. Szukaj wolnego pasa.','Zastawili drogę, jest jedna luka.'],D_poziom:['Ściągają posiłki.','Teraz robi się poważnie.'],D_kolce:['Kolce! Jedziesz na felgach.']};
export class Dialogi{constructor(e){this.e=e;this.o={};this.c=0;this.b={};this.t=0;this.on=true}
  reset(){this.b={};this.o={};this.c=0;this.e.classList.remove('on')}
  // raz: reaguje tylko na wejście w dany stan
  raz(k,czy,co=25){if(czy&&!this.b[k])this.mow(k,co);this.b[k]=!!czy}
  mow(k,co=20,w=false){const L=KW[k];if(!this.on||!L||this.t-(this.o[k]??-1e9)<co||this.c>0&&!w)return;this.o[k]=this.t;const s=L[Math.floor(Math.random()*L.length)];this.c=2.6+s.length*.045;this.e.innerHTML='<b></b> <span></span>';this.e.firstChild.textContent=k[1]=='_'?'Dyspozytor:':'Pilot:';this.e.lastChild.textContent=s;this.e.classList.add('on')}
  tick(dt){this.t+=dt;if(this.c>0&&(this.c-=dt)<=.4)this.e.classList.remove('on')}}
