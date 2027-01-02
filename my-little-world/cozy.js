const muatGambar=u=>new Promise((ok,x)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=x;i.src=u})
function kepingan(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingQuality='high';f(q);return c}
const el=s=>document.querySelector(s),main=el('main'),lia=el('#lia'),panel=el('aside')
const key='cozy-home-v1'
const state={pakai:{...asalPakai(),gaun:'kurungbunga',rambut:'tocang'},room:0,pos:{},fav:[],night:false}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(state))}catch{note('Simpanan tak tersedia')}}
let timer,renderID=0,tab='gaun'
function note(msg){clearTimeout(timer);el('output').textContent=msg;timer=setTimeout(()=>el('output').textContent='',1800)}
const rooms=[
 ['Bilik Lia','room',[[67,12,33,85,'Almari'],[34,30,31,39,'Tidur'],[23,0,17,30,'Lampu']],[['teddy',14,81],['buku',61,88]]],
 ['Bilik mandi','bath',[[34,41,32,34,'Mandi'],[70,8,19,61,'Pancuran']],[['itik',77,86],['🪥',16,48],['🧼',29,70]]],
 ['Dapur','home',[[77,15,20,58,'Peti ais']],[['epal',60,52],['susu',75,50],['tembikai',88,83],['🍳',48,52]]],
 ['Ruang tamu','home',[[0,8,38,60,'Almari'],[46,39,47,32,'Sofa']],[['bola',73,85],['🐈',55,74],['blok',16,85]]]
]
function place(node,x,y){node.style.left=x+'%';node.style.top=y+'%'}
function draw(){
 const id=++renderID,look=state.pakai
 muatLook(look).then(()=>{if(id===renderID)lia.replaceChildren(kanvasLia(look))}).catch(()=>note('Gambar gagal dimuat'))
}
function lighting(){
 main.classList.toggle('night',state.night)
 el('#sun').textContent=state.night?'🌙':'☀️'
}
function position(){
 main.classList.remove('sleep','bath')
 const [x,y]=state.pos['lia'+state.room]||[32,54]
 place(lia,...(panel.hidden?[x,y]:[24,55]))
 lia.style.height='82%'
}
function action(name){
 if(name==='Almari')return wardrobe(true)
 if(name==='Lampu'){state.night=!state.night;lighting();persist();return}
 if(!panel.hidden)return
 position()
 if(name==='Tidur'||name==='Mandi'||name==='Sofa'){
  const sofa=name==='Sofa'
  if(!sofa)main.classList.add(name==='Tidur'?'sleep':'bath')
  place(lia,sofa?70:49,sofa?48:46)
  lia.style.height='58%'
  note(sofa?'Santainya!':name==='Tidur'?'Zzz… 💤':'🫧 💦 🫧')
 }else if(name==='Peti ais'){
  for(const toy of el('#objects').querySelectorAll('.toy')){
   delete state.pos[toy.dataset.id]
  }
  showRoom(0);note('Makanan dah tersedia!')
 }else note('💦 💧 💦')
}
function showRoom(step){
 state.room=(state.room+step+4)%4
 const [name,bg,zones,toys]=rooms[state.room]
 el('b').textContent=name
 const sc=el('#scene').style
 sc.backgroundImage='url('+bg+'.webp)'
 sc.backgroundSize=bg==='home'?'200% 100%':'100% 100%'
 sc.backgroundPosition=state.room===2?'right':'left'
 const box=el('#objects');box.replaceChildren()
 for(const [x,y,w,h,label] of zones){
  const z=document.createElement('div');z.className='hot';z.dataset.action=label;place(z,x,y)
  z.style.width=w+'%';z.style.height=h+'%';box.append(z)
 }
 for(const [id,x,y] of toys){
  const t=document.createElement('div');t.className='toy';t.dataset.id=id
  if(/^[a-z]+$/.test(id))t.innerHTML='<img draggable="false" src="art/barang/'+id+'.webp">'
  else t.textContent=id
  place(t,...(state.pos[id]||[x,y]));box.append(t)
 }
 position();lighting();persist()
}
function wardrobe(open){
 panel.hidden=!open;position()
 if(open){listItems();note('Ketik atau tarik ke Lia')}
}
function equip(id){
 const slot=BAJU[id].s
 let p=state.pakai[slot]===id?tanggal(state.pakai,slot):pasang(state.pakai,id)
 if(slot==='rambut')p.kepala=null
 if(!p.gaun){p.baju||='jalur';p.bawah||='jeans'}
 state.pakai=p;draw();persist();listItems()
}
function listItems(){
 const tabs=el('#tabs'),items=el('#items')
 tabs.replaceChildren();items.replaceChildren()
 for(const s of ['gaun','baju','bawah','luar','kasut','rambut','kepala','hiasan','beg','fav']){
  const btn=document.createElement('button')
  const [icon,label]=SLOT[s]||['💗','Gaya saya']
  btn.textContent=icon;btn.title=label;btn.setAttribute('aria-label',label)
  btn.classList.toggle('on',tab===s);btn.onclick=()=>{tab=s;listItems()};tabs.append(btn)
 }
 if(tab==='fav'){
  if(!state.fav.length)items.textContent='Tekan ♡ untuk simpan gaya'
  for(const p of state.fav){
   const btn=document.createElement('button');items.append(btn)
   muatLook(p).then(()=>btn.append(kanvasLia(p,{},.3)))
   btn.onclick=()=>{state.pakai={...p};draw();persist()}
  }
  return
 }
 for(const [id,item] of Object.entries(BAJU)){
  if(item.s!==tab)continue
  const btn=document.createElement('button'),cv=document.createElement('canvas')
  btn.dataset.wear=id;btn.title=item.n;btn.setAttribute('aria-label',item.n)
  btn.classList.toggle('on',state.pakai[tab]===id);btn.append(cv);items.append(btn)
  pelekat(cv,id)
  btn.onclick=e=>{if(!e.detail)equip(id)}
 }
}
el('#heart').onclick=()=>{
 state.fav=[{...state.pakai},...state.fav.filter(p=>JSON.stringify(p)!==JSON.stringify(state.pakai))].slice(0,12)
 persist();note('Gaya disimpan 💗');if(tab==='fav')listItems()
}
el('#close').onclick=()=>wardrobe(false)
el('#dress').onclick=()=>wardrobe(panel.hidden)
el('#sun').onclick=()=>action('Lampu')
el('#prev').onclick=()=>showRoom(-1)
el('#next').onclick=()=>showRoom(1)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
function point(e){
 const r=main.getBoundingClientRect()
 return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]
}
let drag
main.onpointerdown=e=>{
 const n=e.target.closest('[data-wear],.toy,#lia,.hot,#scene')
 if(!n||drag||e.button!==0)return
 if(!panel.hidden&&!n.dataset.wear){wardrobe(false);return}
 const [x,y]=point(e)
 drag={n,x,y,p:e.pointerId,a:parseFloat(n.style.left),b:parseFloat(n.style.top)}
 n.setPointerCapture(e.pointerId)
}
main.onpointermove=e=>{
 if(!drag||drag.p!==e.pointerId)return
 const [x,y]=point(e),{n,a,b}=drag,dx=x-drag.x,dy=y-drag.y
 if(!drag.moved&&Math.hypot(dx,dy/2)<1)return
 drag.moved=true
 if(n.dataset.wear){
  if(!drag.ghost){
   const g=drag.ghost=new Image();g.src=n.firstChild.toDataURL();g.className='ghost';main.append(g)
  }
  Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'})
 }else if(n===lia||n.dataset.id){
  if(n===lia)position()
  drag.xy=[clamp(a+dx,6,94),n===lia?clamp(b+dy,42,61):clamp(b+dy,12,91)]
  place(n,...drag.xy)
 }
}
main.onpointerup=e=>{
 if(!drag||drag.p!==e.pointerId)return
 const {n,x,moved,xy,ghost}=drag;drag=null;ghost?.remove()
 const [u,v]=point(e)
 if(n.dataset.wear){if(!moved||u<48)equip(n.dataset.wear);return}
 if(n===lia||n.dataset.id){
  const id=n.dataset.id
  if(!moved&&n===lia){position();note('Hai! ♡');return}
  if(n===lia&&u>35&&u<63&&v<69&&state.room<2)return action(state.room?'Mandi':'Tidur')
  if(xy)state.pos[id||'lia'+state.room]=xy
  if(id){
   const lx=parseFloat(lia.style.left),ly=parseFloat(lia.style.top)
   if(!moved||Math.abs(u-lx)<13&&Math.abs(v-ly)<33){
    if(state.room===2){note('Sedapnya! 🍴');delete state.pos[id];showRoom(0)}
    else{note(state.room===1?'Bersih! ✨':'♡');place(n,...(state.pos[id]=[lx+5,ly+9]))}
   }
  }
  persist()
 }else if(Math.abs(u-x)>13)showRoom(u<x?1:-1)
 else if(!moved&&n.dataset.action)action(n.dataset.action)
}
main.onpointercancel=()=>{drag?.ghost?.remove();drag=null;showRoom(0)}
showRoom(0);draw();note('Ketik almari untuk tukar baju')
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{})
