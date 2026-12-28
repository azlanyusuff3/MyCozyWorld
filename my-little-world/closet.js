'use strict'
/* Almari dan butik: patung kertas. Heret baju ke Lia untuk pakai, heret keluar untuk tanggal; ketik pun boleh.
   Bilik Lia = baju sendiri. Butik (dalam mall) = cuba dulu, beli kalau suka. */
let slotKini='gaun',cuba=null
const wajib=['rambut','warna']
const punyaBaju=id=>state.milik.includes(id)
const lookKini=()=>cuba||state.pakai
function pasang(look,id){ // pulang salinan baru; gaun dan baju/bawah tak boleh serentak
 const n={...look},s=BAJU[id].s
 n[s]=id
 if(s==='gaun')n.baju=n.bawah=null
 if(s==='baju'||s==='bawah')n.gaun=null
 return n
}
function tanggal(look,s){return wajib.includes(s)?look:{...look,[s]:null}}
/* ---- imej setiap barang ---- */
const imejBarang=new Map()
function imej(id){
 if(!imejBarang.has(id))imejBarang.set(id,(async()=>{
  const i=await muatGambar(svgLia({warna:state.pakai.warna,[BAJU[id].s]:id},{hanya:id})),c=kepingan(LW,LH,q=>q.drawImage(i,0,0,LW,LH)),d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,LW,LH).data
  let a=LW,b=LH,e=0,f=0
  for(let y=0;y<LH;y+=2)for(let x=0;x<LW;x+=2)if(d[(y*LW+x)*4+3]>40){a=Math.min(a,x);e=Math.max(e,x);b=Math.min(b,y);f=Math.max(f,y)}
  return {i,d,kotak:[a-3,b-3,e-a+7,f-b+7]}
 })())
 return imejBarang.get(id)
}
async function pelekat(cv,id){ // ikon macam kad patung kertas: tepi putih dan dua lidah lipat
 const {i,kotak:[x,y,w,h]}=await imej(id),k=1.5,p=16,t=['gaun','baju','luar','bawah'].includes(BAJU[id].s)?18:0
 const warnaPutih=kepingan(w*k,h*k,q=>{q.drawImage(i,x,y,w,h,0,0,w*k,h*k);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,w*k,h*k)})
 cv.width=(w+p*2)*k;cv.height=(h+p*2+t)*k
 const q=cv.getContext('2d');q.shadowColor='#6c233455';q.shadowBlur=3;q.shadowOffsetY=2
 if(t){q.fillStyle='#fff';const m=(150-x+p)*k,l=(BAJU[id].s==='bawah'?34:26)*k;for(const s of [-1,1])q.fillRect(m+s*l-9*k,4*k,18*k,(t+p+16)*k)}
 for(let n=0;n<16;n++){const a=n*Math.PI/8;q.drawImage(warnaPutih,(p+Math.cos(a)*8)*k,(p+t+Math.sin(a)*8)*k);if(!n)q.shadowColor='transparent'}
 q.drawImage(i,x,y,w,h,p*k,(p+t)*k,w*k,h*k)
}
/* ---- panel ---- */
const diButik=()=>state.place==='butik'
function senaraiBarang(){
 return Object.keys(BAJU).filter(id=>BAJU[id].s===slotKini&&(diButik()?BAJU[id].h>0&&!punyaBaju(id):punyaBaju(id)))
}
function lukisLia(){people[0].el.firstChild.src=svgLia(lookKini())}
function belumBeli(){return cuba?Object.entries(cuba).filter(([s,id])=>s!=='warna'&&id&&!punyaBaju(id)).map(([,id])=>id):[]}
function tukar(look,bunyikan=true){
 if(cuba)cuba=look;else{state.pakai=look;save();binaLiaNanti()}
 lukisLia();tandaPakai();if(bunyikan){bunyi(560,.1,'triangle',.07,840);spark(0,'✨')}
}
function tandaPakai(){
 const l=lookKini()
 for(const b of document.querySelectorAll('#pieces .piece'))b.classList.toggle('chosen',l[BAJU[b.dataset.id].s]===b.dataset.id)
 const beli=$('#beli');if(!beli)return
 const b=belumBeli(),j=b.reduce((n,id)=>n+BAJU[id].h,0)
 beli.hidden=!b.length;beli.textContent='Beli '+b.length+' · 🪙 '+j;beli.classList.toggle('kurang',j>state.coins)
}
function refreshCloset(){
 const panel=$('#closet');if(!panel)return
 const l=senaraiBarang()
 panel.innerHTML='<header>'+(diButik()?'Butik · 🪙 '+state.coins:'Almari Lia')+(diButik()?'<button id="beli" hidden></button>':'<button id="rawak" aria-label="Padan rawak">🎲</button>')+'</header><section id="tabs">'+Object.entries(SLOT).map(([s,[i,n]])=>'<button data-s="'+s+'" class="'+(s===slotKini?'chosen':'')+'" aria-label="'+n+'">'+i+'</button>').join('')+'</section>'+(slotKini==='rambut'&&!diButik()?'<section id="warna">'+Object.entries(WARNA_RAMBUT).map(([n,c])=>'<button data-w="'+n+'" aria-label="Rambut '+n+'" style="background:'+c+'">'+(state.pakai.warna===n?'✓':'')+'</button>').join('')+'</section>':'')+'<section id="pieces"></section>'
 for(const id of l){
  const b=document.createElement('button');b.className='piece';b.dataset.id=id
  b.innerHTML='<canvas></canvas><span>'+(diButik()?'🪙'+BAJU[id].h+' ':'')+BAJU[id].n+'</span>'
  pelekat(b.firstChild,id);b.onpointerdown=e=>mulaHeret(e,id)
  b.onclick=e=>{if(e.detail===0)ketikBarang(id)}
  $('#pieces').append(b)
 }
 if(!l.length)$('#pieces').innerHTML='<p>'+(diButik()?'Semua dah dibeli!':'Belum ada. Cari kat butik dalam mall!')+'</p>'
 for(const b of panel.querySelectorAll('#tabs button'))b.onclick=()=>{slotKini=b.dataset.s;refreshCloset()}
 for(const b of panel.querySelectorAll('#warna button'))b.onclick=()=>{imejBarang.clear();tukar({...state.pakai,warna:b.dataset.w});refreshCloset()}
 if($('#rawak'))$('#rawak').onclick=()=>{
  const ada=s=>Object.keys(BAJU).filter(id=>BAJU[id].s===s&&punyaBaju(id)),satu=a=>a[Math.floor(Math.random()*a.length)]||null,m=(s,p)=>Math.random()<p?satu(ada(s)):null
  const g=Math.random()<.45
  tukar({...state.pakai,rambut:satu(ada('rambut')),kepala:m('kepala',.7),gaun:g?satu(ada('gaun')):null,baju:g?null:satu(ada('baju')),bawah:g?null:satu(ada('bawah')),luar:m('luar',.4),kasut:satu(ada('kasut')),beg:m('beg',.5)})
 }
 if($('#beli'))$('#beli').onclick=()=>{
  const b=belumBeli(),j=b.reduce((n,id)=>n+BAJU[id].h,0)
  if(j>state.coins){say('Syiling tak cukup. Pancing ikan untuk Oyen dapat 🪙!');return}
  state.coins-=j;state.milik.push(...b);state.pakai={...cuba};save();binaLia()
  bunyi(660,.3,'triangle',.09,1320);refreshCloset();spark(0,'🛍️')
  say(!state.done&&b.includes('kurungbunga')?'Cantik! Sekarang pergi ke sekolah':'Dah jadi baju Lia!')
 }
 tandaPakai()
}
function ketikBarang(id){const l=lookKini(),s=BAJU[id].s;tukar(l[s]===id?tanggal(l,s):pasang(l,id))}
/* ---- heret dan letak ---- */
let heret=null
const kotakLia=()=>people[0].el.firstChild.getBoundingClientRect()
function mulaHeret(e,id,dariBadan=false){
 if(heret||!e.isPrimary)return
 hidupBunyi()
 const h=heret={id,p:e.pointerId,x:e.clientX,y:e.clientY,dariBadan,mula:false}
 const gerak=v=>{
  if(v.pointerId!==h.p)return
  if(!h.mula){
   if(Math.hypot(v.clientX-h.x,v.clientY-h.y)<9)return
   h.mula=true;h.hantu=document.createElement('img');h.hantu.id='hantu';h.hantu.src=svgLia({warna:lookKini().warna,[BAJU[id].s]:id},{hanya:id});document.body.append(h.hantu)
   imej(id).then(x=>h.kotak=x.kotak)
   if(dariBadan){tukar(tanggal(lookKini(),BAJU[id].s),false)}
  }
  const r=kotakLia(),k=r.width/LW,b=h.kotak||[0,0,LW,LH]
  // dekat dengan badan: baju melekat pada tempatnya, macam patung kertas
  h.kena=v.clientX>r.left-10&&v.clientX<r.right+10&&v.clientY>r.top-10&&v.clientY<r.bottom+10
  Object.assign(h.hantu.style,{width:r.width+'px',left:(h.kena?r.left:v.clientX-(b[0]+b[2]/2)*k)+'px',top:(h.kena?r.top:v.clientY-(b[1]+b[3]/2)*k)+'px'})
  h.hantu.classList.toggle('kena',h.kena)
 }
 const habis=v=>{
  if(v.pointerId!==h.p)return
  removeEventListener('pointermove',gerak);removeEventListener('pointerup',habis);removeEventListener('pointercancel',habis)
  heret=null;h.hantu?.remove()
  const batal=v.type==='pointercancel'
  if(!h.mula){if(!batal&&!dariBadan)ketikBarang(id);return}
  if(dariBadan?(h.kena||batal):(h.kena&&!batal))tukar(pasang(lookKini(),id))
  else if(dariBadan)bunyi(420,.12,'triangle',.06,260)
 }
 addEventListener('pointermove',gerak);addEventListener('pointerup',habis);addEventListener('pointercancel',habis)
}
async function pegangBadan(e){ // cari baju paling atas di bawah jari
 const r=kotakLia(),x=Math.round((e.clientX-r.left)/r.width*LW),y=Math.round((e.clientY-r.top)/r.height*LH),l=lookKini()
 if(x<0||y<0||x>=LW||y>=LH)return
 const ada=['kepala','beg','luar','gaun','baju','bawah','kasut'].filter(s=>l[s])
 const titik=siapImej=>ada.find(s=>{const m=siapImej[s];for(const [a,b] of [[0,0],[5,0],[-5,0],[0,5],[0,-5]]){const i=((y+b)*LW+x+a)*4+3;if(m.d[i]>60)return true}})
 const semua=Object.fromEntries(await Promise.all(ada.map(async s=>[s,await imej(l[s])]))),s=titik(semua)
 if(s)mulaHeret(e,l[s],true)
}
function openCloset(){
 active=0;cuba=diButik()?{...state.pakai}:null
 people.forEach((p,i)=>p.el.hidden=i>0)
 const panel=document.createElement('div');panel.id='closet';$('main').append(panel)
 if(diButik()&&!state.done&&!punyaBaju('kurungbunga'))slotKini='gaun'
 lukisLia();refreshCloset();kamera()
 if(!state.tahuHeret){state.tahuHeret=true;save();say('Heret baju ke Lia. Heret keluar untuk tanggal')}
}
