'use strict'
/* Barang bilik gaya rumah permainan: angkat, letak merata, bagi kat sesiapa.
   Kedudukan dalam peratus bilik (y = tapak barang). Barang jatuh ke permukaan terdekat di bawahnya: meja, rak, katil atau lantai.
   Makanan percuma di dapur dan habis dimakan; mainan ada satu setiap jenis dan ikut ke mana dibawa. */
const BENDA={ // t = tinggi (% bilik), m = makanan, h = harga mainan
 epal:{n:'Epal',t:7,m:1},tembikai:{n:'Tembikai',t:9,m:1},nanas:{n:'Nanas',t:11,m:1},jagung:{n:'Jagung',t:8,m:1},susu:{n:'Susu',t:10,m:1},telur:{n:'Telur',t:7,m:1},ikanmentah:{n:'Ikan',t:7,m:1},bahulu:{n:'Bahulu',t:8,m:1},dadar:{n:'Telur dadar',t:7,m:1},jagungbakar:{n:'Jagung bakar',t:7,m:1},sup:{n:'Sup cendawan',t:8,m:1},rojak:{n:'Rojak buah',t:7,m:1},udang:{n:'Udang lemak',t:8,m:1},aiskrim:{n:'Aiskrim',t:11,m:1},
 bola:{n:'Bola',t:10},buku:{n:'Buku',t:9},blok:{n:'Blok',t:12},itik:{n:'Itik',t:8},teddy:{n:'Teddy',t:15,h:0},belon:{n:'Belon',t:25,h:3},kereta:{n:'Kereta',t:9,h:5}
}
const MAKANAN=['epal','tembikai','nanas','jagung','susu','telur','ikanmentah','bahulu','dadar','jagungbakar','sup','rojak','udang']
const SUKA=[['aiskrim','bahulu','tembikai'],['rojak','sup','epal'],['udang','jagungbakar','dadar'],['ikanmentah','telur','susu','udang']]
const PERMUKAAN={ // [x kiri, x kanan, y]
 home:[[36,60,58],[73,87,54],[61,71,47],[25,31,55]],
 bed:[[36,63,49],[26.5,33,47.5],[66.5,75.5,53],[80,90,59]],
 bath:[[6,26,47],[37,66,47.5]],
 school:[[2,29,50],[68,87,51],[41,62,57]],
 mall:[]
}
const MULA={home:[['bahulu',79,54],['bola',90,88]],bath:[['itik',62,47.5]],bed:[['blok',88,92]],school:[['buku',12,50]],mall:[]}
function sediaBarang(){ // dipanggil oleh game.js selepas simpanan dibaca
 state.pegang=objek(state.pegang)
 state.benda=objek(state.benda);state.mainan=Array.isArray(state.mainan)?state.mainan.filter(j=>BENDA[j]):['bola','buku','blok','itik']
 if(state.toy&&!state.mainan.includes('teddy'))state.mainan.push('teddy')
 for(const b in MULA)state.benda[b]=Array.isArray(state.benda[b])?state.benda[b].filter(o=>BENDA[o?.j]):MULA[b].map(([j,x,y])=>({j,x,y}))
 for(const i in state.pegang)if(!BENDA[state.pegang[i]])delete state.pegang[i]
}
const gambarBenda=j=>'art/barang/'+j+'.webp'
const bilikIni=()=>state.benda[state.place]
let bawa=null,laci=null

/* ---- lukis dalam bilik ---- */
function lukisBenda(o,jatuhDari){
 const el=node('benda',o.x,o.y,'<img draggable="false" alt="'+BENDA[o.j].n+'" src="'+gambarBenda(o.j)+'">')
 el.style.height=BENDA[o.j].t+'%';el.style.zIndex=Math.round(o.y)+1;el.dataset.j=o.j;el.o=o
 el.onpointerdown=e=>{e.stopPropagation();mulaBawa(e,o.j,{el,o})}
 if(jatuhDari!==undefined&&jatuhDari<o.y-1)el.animate([{translate:'0 '+(jatuhDari-o.y)/100*scene.offsetHeight+'px'},{translate:'0 0',easing:'ease-out',offset:.7},{translate:'0 -6px',offset:.85},{translate:'0 0'}],{duration:180+(o.y-jatuhDari)*7,easing:'ease-in'})
 return el
}
function lukisPegang(i){
 const p=people[i];if(!p)return
 p.el.querySelector('.pegang')?.remove()
 const j=state.pegang[i];if(!j)return
 const g=document.createElement('img');g.className='pegang';g.src=gambarBenda(j);g.draggable=false
 // tangan kanan setiap watak; Oyen gigit dengan mulut
 const [x,y]=[[80,67],[78,62],[78,60],[50,62]][i]
 Object.assign(g.style,{height:Math.min(62,BENDA[j].t/p.h*100)+'%',left:x+'%',top:y+'%',translate:j==='belon'?'-50% -97%':'-50% -45%'})
 g.onpointerdown=e=>{e.stopPropagation();mulaBawa(e,j,{tangan:i})}
 p.el.append(g)
}
function barangBilik(){
 tutupLaci()
 if(!bilikIni())return
 bilikIni().forEach(o=>lukisBenda(o));people.forEach((p,i)=>lukisPegang(i))
 const b=document.createElement('button');b.id='bakul';b.innerHTML='🧺';b.setAttribute('aria-label','Barang');b.onclick=()=>laci?tutupLaci():bukaLaci(state.place==='home'?'makanan':'mainan')
 $('main').append(b)
}
/* ---- jatuh dan letak ---- */
function letakBenda(j,x,y){
 x=Math.max(3,Math.min(97,x))
 let ny=Math.max(76,Math.min(97,y))
 if(y<74)for(const [a,b,s] of PERMUKAAN[state.place]||[])if(x>a&&x<b&&s>=y-5&&s<ny)ny=s
 const o={j,x,y:ny},l=bilikIni();l.push(o)
 while(l.filter(q=>BENDA[q.j].m).length>12){const k=l.find(q=>BENDA[q.j].m);l.splice(l.indexOf(k),1);[...document.querySelectorAll('.benda')].find(e=>e.o===k)?.remove()}
 save();const el=lukisBenda(o,y);bunyi(200,.08,'triangle',.05,120);return el
}
function buangDari(o){for(const b in state.benda){const i=state.benda[b].indexOf(o);if(i>=0)state.benda[b].splice(i,1)}}
function tarikMainan(j){ // satu mainan, satu tempat
 for(const b in state.benda)state.benda[b]=state.benda[b].filter(o=>o.j!==j)
 for(const i in state.pegang)if(state.pegang[i]===j){delete state.pegang[i];if(people[i])lukisPegang(+i)}
 for(const e of document.querySelectorAll('.benda'))if(e.dataset.j===j)e.remove()
}
function beri(i,j){
 const n=names[i]
 if(BENDA[j].m){
  if(i===3&&!SUKA[3].includes(j)){say('Oyen hidu je. Dia nak ikan 🐟');return false}
  if(i===3&&j==='ikanmentah'&&!state.fed){feed();return true}
  const s=SUKA[i].includes(j);spark(i,s?'😍':'😋');say(n+(s?' suka sangat ':' makan ')+BENDA[j].n.toLowerCase()+'!');bunyi(380,.09,'square',.03,240);setTimeout(()=>bunyi(420,.09,'square',.03,260),150)
  people[i].el.animate([{scale:'1 1'},{scale:'1.03 .96'},{scale:'1 1'},{scale:'1.03 .96'},{scale:'1 1'}],420)
  return true
 }
 const lama=state.pegang[i];state.pegang[i]=j;lukisPegang(i)
 if(lama)letakBenda(lama,people[i].x+7,people[i].y)
 spark(i,j==='buku'?'📖':'💕');bunyi(600,.12,'triangle',.07,900);save();return true
}
/* ---- angkat ---- */
function mulaBawa(e,j,dari){
 if(bawa||!e.isPrimary)return
 hidupBunyi()
 const d=bawa={id:e.pointerId,x:e.clientX,y:e.clientY,mula:false},r0=()=>scene.getBoundingClientRect()
 let hantu=null,kx=e.clientX,ky=e.clientY,tepi=0
 const tinggi=()=>BENDA[j].t/100*r0().height
 const ikut=()=>{hantu.style.left=kx+'px';hantu.style.top=ky+'px';people.forEach(p=>p.el.classList.toggle('sasar',p===bawahJari()))}
 const bawahJari=()=>[...people].sort((a,b)=>b.y-a.y).find(p=>{const r=p.el.getBoundingClientRect(),w=Math.min(r.width,r.height*.62),c=r.left+r.width/2;return Math.abs(kx-c)<w/2&&ky>r.top&&ky<r.bottom})
 const gerak=v=>{
  if(v.pointerId!==d.id)return
  kx=v.clientX;ky=v.clientY
  if(!d.mula){
   if(Math.hypot(kx-d.x,ky-d.y)<8)return
   d.mula=true;laci?.classList.add('turun') // laci turun masa mengheret supaya tak tutup watak
   if(!BENDA[j].m)tarikMainan(j)
   else if(dari.o){buangDari(dari.o);dari.el.remove()}
   else if(dari.tangan!==undefined){delete state.pegang[dari.tangan];lukisPegang(dari.tangan)}
   hantu=document.createElement('img');hantu.className='bawaan';hantu.src=gambarBenda(j);hantu.style.height=tinggi()*1.12+'px';document.body.append(hantu)
   const gelung=()=>{ // bilik lebih lebar dari skrin: bawa ke tepi untuk pusing kamera
    if(!hantu)return
    const s=kx<34?6:kx>innerWidth-34?-6:0;if(s&&scene.offsetWidth>innerWidth+4)kamera(pan+s)
    tepi=requestAnimationFrame(gelung)}
   gelung()
  }
  ikut()
 }
 const habis=v=>{
  if(v.pointerId!==d.id)return
  removeEventListener('pointermove',gerak);removeEventListener('pointerup',habis);removeEventListener('pointercancel',habis);cancelAnimationFrame(tepi);bawa=null
  if(!d.mula){if(v.type==='pointerup')ketikBenda(j,dari);return}
  const p=bawahJari(),r=r0();hantu.remove();hantu=null
  people.forEach(p=>p.el.classList.remove('sasar'))
  const x=(kx-r.left)*100/r.width,y=(ky-r.top)*100/r.height+BENDA[j].t/2
  const b=$('#bakul')?.getBoundingClientRect(),simpan=q=>q&&kx>q.left&&kx<q.right&&ky>q.top&&ky<q.bottom
  if(v.type==='pointerup'&&simpan(b)){save();segarLaci();return}
  if(!(p&&v.type==='pointerup'&&beri(people.indexOf(p),j)))letakBenda(j,x,y)
  save();segarLaci()
 }
 addEventListener('pointermove',gerak);addEventListener('pointerup',habis);addEventListener('pointercancel',habis)
}
/* ---- ketik: setiap mainan ada gaya sendiri ---- */
function ketikBenda(j,dari){
 if(dari.laci){ // ketik dalam laci: letak depan watak
  const p=people[active];if(!BENDA[j].m)tarikMainan(j)
  letakBenda(j,Math.min(94,p.x+9),Math.min(96,p.y+2));bukaLaci(laci.dataset.jenis);return
 }
 if(dari.tangan!==undefined)return spark(dari.tangan,j==='buku'?'📖':'🎵')
 const {el,o}=dari
 if(BENDA[j].m)return beri(active,j)&&(buangDari(o),el.remove(),save())
 const ke=(x,y,k,ms)=>{const dx=(x-o.x)/100*scene.offsetWidth;el.animate(k(dx),{duration:ms,easing:'linear'}).onfinish=()=>{o.x=x;o.y=y;pos(el,x,y);el.style.zIndex=Math.round(y)+1;save()}}
 if(j==='bola'){
  const x=Math.max(6,Math.min(94,o.x+(o.x>60?-1:o.x<40?1:Math.random()<.5?-1:1)*(16+Math.random()*18))),h=scene.offsetHeight
  ke(x,Math.max(80,o.y),dx=>[0,.5,.8,1].flatMap((t,i,a)=>{const r=dx*t*1.4,q=[{offset:t,translate:dx*t+'px 0',rotate:r+'deg',easing:'ease-out'}];if(i<3){const m=(t+a[i+1])/2;q.push({offset:m,translate:dx*m+'px '+-h*[.22,.1,.04][i]+'px',rotate:dx*m*1.4+'deg',easing:'ease-in'})}return q}),900);bunyi(300,.12,'sine',.09,520)
 }else if(j==='kereta'){
  const x=o.x>50?Math.max(8,o.x-38):Math.min(92,o.x+38);el.firstChild.style.scale=x<o.x?'-1 1':'1'
  ke(x,Math.max(82,o.y),dx=>[{translate:'0 0'},{translate:dx+'px 0'}],1100);bunyi(90,.9,'sawtooth',.03,150)
 }else if(j==='belon'){el.animate([{translate:'0 0',rotate:'0deg'},{translate:'10px -26%',rotate:'7deg'},{translate:'-8px -34%',rotate:'-6deg'},{translate:'0 0',rotate:'0deg'}],{duration:2200,easing:'ease-in-out'});bunyi(500,.3,'sine',.05,760)}
 else if(j==='blok'){el.animate([{rotate:'0deg'},{rotate:'9deg'},{rotate:'-9deg'},{rotate:'0deg'}],380);bunyi(260,.07,'square',.04,200)}
 else if(j==='itik'){el.animate([{scale:'1 1'},{scale:'1.15 .8'},{scale:'1 1'}],260);bunyi(760,.14,'square',.04,1180)}
 else if(j==='teddy'){el.animate([{scale:'1'},{scale:'1.1'},{scale:'1'}],300);spark(active,'🤗')}
 else{el.animate([{scale:'1'},{scale:'1.12'},{scale:'1'}],260);spark(active,'📖');say(['Pada suatu hari, ada seekor kucing oren…','Halaman ni ada gambar naga!','Tamat. Baca lagi sekali?'][Math.floor(Math.random()*3)])}
}
/* ---- laci barang ---- */
function tutupLaci(){laci?.remove();laci=null}
function segarLaci(){if(!laci)return;const x=laci.lastChild.scrollLeft;bukaLaci(laci.dataset.jenis);laci.lastChild.scrollLeft=x}
function bukaLaci(jenis){
 tutupLaci()
 laci=document.createElement('div');laci.id='laci';laci.dataset.jenis=jenis
 const ada=state.place==='home',senarai=jenis==='makanan'?MAKANAN:state.mainan
 laci.innerHTML='<header>'+(ada?'<button data-t="makanan">🍎 Makanan</button>':'')+'<button data-t="mainan">🧸 Mainan</button><button data-t="kemas">🧹 Kemas</button><button data-t="tutup" aria-label="Tutup">×</button></header><section></section>'
 for(const b of laci.querySelectorAll('header button')){
  const t=b.dataset.t;b.classList.toggle('chosen',t===jenis)
  b.onclick=()=>t==='tutup'?tutupLaci():t==='kemas'?kemas():bukaLaci(t)
 }
 for(const j of senarai){
  const luar=!BENDA[j].m&&(Object.values(state.benda).some(l=>l.some(o=>o.j===j))||Object.values(state.pegang).includes(j))
  const b=document.createElement('button');b.className=luar?'luar':'';b.dataset.j=j;b.innerHTML='<img draggable="false" src="'+gambarBenda(j)+'" alt=""><span>'+BENDA[j].n+'</span>'
  b.onpointerdown=e=>mulaBawa(e,j,{laci:true});laci.lastChild.append(b)
 }
 $('main').append(laci)
}
function kemas(){state.benda[state.place]=[];document.querySelectorAll('.benda').forEach(e=>e.remove());save();bunyi(700,.2,'triangle',.06,350);say('Dah kemas!');bukaLaci(laci?.dataset.jenis||'mainan')}
function kedaiMainan(){
 const l=Object.keys(BENDA).filter(j=>BENDA[j].h!==undefined&&!state.mainan.includes(j))
 popup('Kedai mainan','🪙 '+state.coins+(l.length?'':'<p>Semua mainan dah ada kat rumah!</p>'),l.map(j=>['<img src="'+gambarBenda(j)+'" alt=""><br>'+BENDA[j].n+(BENDA[j].h?' · 🪙 '+BENDA[j].h:' · Hadiah'),()=>{
  if(state.coins<BENDA[j].h){say('Syiling tak cukup. Pancing ikan untuk Oyen dapat 🪙!');return kedaiMainan()}
  state.coins-=BENDA[j].h;state.mainan.push(j);if(j==='teddy')state.toy=true
  state.pegang[active]&&letakBenda(state.pegang[active],people[active].x+7,people[active].y)
  state.pegang[active]=j;lukisPegang(active);spark(active,'🎁');bunyi(660,.3,'triangle',.09,1320);save()
 }]))
}
addEventListener('dragstart',e=>e.preventDefault()) // jangan biar browser seret gambar sendiri
