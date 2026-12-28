'use strict'
// Teras: simpanan, bilik-bilik, cerita sekolah dan heret. Bandar = bandar.js, sembang = sembang.js, isi = data.js
const $=s=>document.querySelector(s), scene=$('#scene'), dialog=$('dialog')
const key='my-little-world.v1', names=['Lia','Ibu','Ayah','Oyen']
const places={town:'Bandar',home:'Rumah',room:'Bilik Lia',mall:'Mall',school:'Sekolah',bath:'Bilik mandi',bed:'Bilik tidur'}
const dresses=['Pinafor','Bunga Raya','Puteri Ungu','Baju sukan']
const portrait=i=>i===3?'sport.webp':'p'+i+'.webp'
const card=i=>i===3?'sport.webp':'d'+i+'.webp'
const missions=['Beri Oyen ikan di rumah','Beli kad Bunga Raya di butik','Pakai Bunga Raya di bilik Lia','Pergi ke pintu sekolah','Hari persembahan selesai!']
let state={meal:-1,cooked:[],evening:0,dark:false,quiz:0,art:null,exhibit:false,place:'town',coins:5,outfit:0,owned:[true,false,false],fed:false,done:false,toy:false}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
// Medan baru (enjin bandar). Save lama kekal, yang tak ada diisi di sini
const objek=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{}
state.hari=state.hari>0?state.hari:1;state.m=state.m>=0?state.m:450
state.lx=Number.isFinite(state.lx)?state.lx:4.4;state.ly=Number.isFinite(state.ly)?state.ly:5.8
state.ingat=objek(state.ingat);state.siap=objek(state.siap);state.beg=objek(state.beg);state.kawan=objek(state.kawan)
state.kutip=Array.isArray(state.kutip)?state.kutip:[];if(state.bunyi===undefined)state.bunyi=true
for(const j in BARANG)state.beg[j]=state.beg[j]||0
for(const k in ORANG)state.kawan[k]=Object.assign({p:0,hari:0,topik:0,hadiah:0,dah:[]},state.kawan[k])
if(!places[state.place])state.place='town'
// almari lama (baju bertampal) dah tak dipakai; baju dan syiling yang dah dapat kekal
delete state.styles
state.baju=Array.isArray(state.baju)?state.baju:[0,0,0];state.beli=Array.isArray(state.beli)?state.beli:[]
if(!SET[0][state.outfit]||!adaSet(0,state.outfit))state.outfit=0
let active=0, people=[], timer, drag, previous='home'
function step(){
 return state.done?4:!state.fed?0:!state.owned[1]?1:state.outfit!==1?2:3
}
function save(){
 $('#story').textContent='📖 '+(step()===4?(state.exhibit?(state.evening===4?'✓':'🌙 '+(state.evening+1)+'/4'):'2 · ⭐ '+state.quiz+'/3'):(step()+1)+'/4')
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
function say(msg){
 clearTimeout(timer)
 $('#toast').textContent=msg
 timer=setTimeout(()=>$('#toast').textContent='',2450)
}
function popup(title,body,actions=[]){
 dialog.classList.remove('sembang')
 const box=$('article')
 box.innerHTML='<h2>'+title+'</h2>'+body+'<div></div>'
 for(const [label,action] of actions){
  const b=document.createElement('button')
  b.innerHTML=label
  b.onclick=()=>{dialog.close();action()}
  box.lastChild.append(b)
 }
 if(!dialog.open)dialog.showModal()
}
// Bangunan yang perlu dituju untuk cerita sekarang (anak panah dalam bandar)
function tujuan(){
 if(!state.done)return ['rumah','mall','rumah','sekolah'][step()]
 if(!state.exhibit)return state.quiz<3||!state.art?'sekolah':'rumah'
 return state.evening<4?'rumah':null
}
function jam(){
 const m=Math.floor(state.m/10)*10,j=Math.floor(m/60),t=(state.m>=1140?'🌙 ':'☀️ ')+(j%12||12)+'.'+String(m%60).padStart(2,'0')+' · 🪙 '+state.coins
 if($('#jam').textContent!==t)$('#jam').textContent=t
}
function warung(){
 popup('Warung Mak Cik Senah','🪙 '+state.coins+'<p>Beli untuk hadiah. Setiap orang ada kesukaan sendiri.</p>',Object.keys(BARANG).filter(j=>BARANG[j].harga).map(j=>[BARANG[j].ikon+' '+BARANG[j].nama+' · 🪙'+BARANG[j].harga+(state.beg[j]?' <small>(ada '+state.beg[j]+')</small>':''),()=>{
  if(state.coins<BARANG[j].harga)say('Syiling tak cukup. Cuba pancing ikan untuk Oyen')
  else{state.coins-=BARANG[j].harga;state.beg[j]++;save();bunyi(620,.08,'triangle',.07,820)}
  warung()
 }]))
}
let ac=null
function hidupBunyi(){try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}}
function bunyi(f,d,jenis,v,ke){
 if(!ac||!state.bunyi)return
 try{const t=ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.type=jenis;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(ke,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}
}
$('#close').onclick=()=>dialog.close()
$('#map').onclick=()=>{
 popup('My Little World','',Object.entries(places).map(([id,title],i)=>[['🌳','🏡','👗','🛍️','🏫','🛁','🛏️'][i]+' '+title,()=>id==='school'?school():go(id)]))
 $('article').insertAdjacentHTML('beforeend','<p><button id="suara">'+(state.bunyi?'🔊 Bunyi':'🔇 Senyap')+'</button><a href="../">‹ Game Hub</a></p>')
 $('#suara').onclick=()=>{state.bunyi=!state.bunyi;save();$('#suara').textContent=state.bunyi?'🔊 Bunyi':'🔇 Senyap'}
}
$('#back').onclick=()=>state.place==='town'?$('#map').click():go(state.place==='room'?previous:['bath','bed'].includes(state.place)?'home':'town')
$('#story').onclick=()=>{
 if(state.exhibit)return evening()
 if(state.done)return episode()
 const i=step()
 popup('Hari persembahan',i===4?'Lia dah naik pentas! Gaun Puteri Ungu ada dalam almari.':'“Lia, hari ni kita pakai baju bunga untuk persembahan sekolah!” — Ibu<p><b>'+missions[i]+'</b></p>',[[['🏠 Rumah','🛍️ Mall','👗 Bilik Lia','🌳 Bandar','👑 Cuba gaun'][i],()=>go(['home','mall','room','town','room'][i])]])
}
$('#bag').onclick=()=>popup('🎒 Beg Lia','🪙 '+state.coins+' &nbsp; · &nbsp; '+state.owned.filter(Boolean).length+'/4 kad '+(state.toy?'🧸':'')+'<p>'+(Object.keys(BARANG).filter(j=>state.beg[j]).map(j=>BARANG[j].ikon+' × '+state.beg[j]).join(' &nbsp; ')||'Belum ada barang')+'</p>',dresses.map((name,i)=>['<img src="'+card(i)+'"><br>'+(state.owned[i]?name:'🔒 '+name),()=>state.owned[i]?wear(i):i===1?shop():$('#story').click()]))
function shop(){
 if(state.owned[1]){active=0;return go('room')}
 popup('Kad Bunga Raya','<img src="d1.webp"><p>🪙 '+state.coins+' dalam beg</p>',[['Beli · 🪙 5',()=>{
  if(state.coins<5)return say('Syiling tak cukup')
  state.coins-=5;active=0;state.owned[1]=true;save()
  popup('Kad baharu!','<img src="d1.webp">',[['Buka almari',()=>go('room')]])
 }]])
}
function school(){
 if(step()===3){
  state.done=true;state.owned[2]=true;state.coins+=10;save()
  popup('Syabas, Lia!','<img src="p1.webp"> 🌟 <img src="d2.webp"><p>Persembahan berjaya! +10 syiling dan gaun Puteri Ungu.</p>',[['Cuba gaun',()=>{go('room');wear(2)}]])
 }else go('school')
}
function episode(){
 const hints=['Jawab tiga soalan di papan hijau.','Lukis sesuatu di meja seni dan simpan.','Pamerkan lukisan di ruang tamu.','Baju sukan dah masuk almari!']
 const i=state.exhibit?3:state.quiz<3?0:!state.art?1:2
 popup('Pameran kecil Lia',hints[i],[[['Kelas','Meja seni','Rumah','Almari'][i],()=>go(['school','school','home','room'][i])]])
}
function quiz(a=1+Math.floor(Math.random()*7),b=1+Math.floor(Math.random()*6),retry=false){
 const sum=a+b, offset=Math.floor(Math.random()*3)
 popup('Jom kira!','⭐ '+state.quiz+'/3<p style="font-size:calc(var(--u)*6);margin:var(--u)">'+a+' + '+b+' = ?</p>'+(retry?'Cuba lagi!':''),
 [0,1,2].map(i=>[String(sum+i-offset),()=>{
  if(i!==offset)return quiz(a,b,true)
  state.quiz=Math.min(3,state.quiz+1)
  save();bunyi(660,.15,'triangle',.08,990)
  if($('#kira'))$('#kira').textContent='⭐ Kira '+state.quiz+'/3'
  if(state.quiz<3)return quiz()
  spark(0,'⭐')
  popup('Pandainya!','Tiga bintang dikumpul.',[['🎨 Lukis',draw],['Kembali',()=>go('school')]])
 }]))
}
function draw(){
 popup('Studio Lia','<canvas width="620" height="300"></canvas><section id="inks"></section>',[
  ['↶',()=>{strokes.pop();paint();dialog.showModal()}],
  ['Simpan',()=>{
   if(!strokes.length){dialog.showModal();return}
   state.art=canvas.toDataURL()
   save();go('school');say(state.exhibit?'Galeri dikemas kini!':state.quiz<3?'Lukisan disimpan! Cuba kuiz pula.':'Bawa lukisan ke rumah!')
  }]
 ])
 const canvas=$('article canvas'),ctx=canvas.getContext('2d'),strokes=[]
 let ink='#d93960',pointer=null
 function line(points,color){
  ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=10;ctx.strokeStyle=color
  ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.stroke()
 }
 function paint(){
  ctx.clearRect(0,0,620,300)
  for(const stroke of strokes)line(stroke.points,stroke.color)
 }
 for(const color of [ink,'#ffb51c','#249a77','#3276cc','#884ab1','#542a25']){
  const b=document.createElement('button')
  b.style.background=color;b.textContent=color===ink?'✓':''
  b.onclick=()=>{
   ink=color
   for(const btn of $('#inks').children)btn.textContent=btn===b?'✓':''
  }
  $('#inks').append(b)
 }
 function pointOnPaper(e){
  const r=canvas.getBoundingClientRect()
  return [(e.clientX-r.left)*620/r.width,(e.clientY-r.top)*300/r.height]
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  pointer=e.pointerId;canvas.setPointerCapture(pointer)
  const p=pointOnPaper(e)
  strokes.push({color:ink,points:[p,p]});line([p,p],ink)
 }
 canvas.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  const stroke=strokes.at(-1)
  stroke.points.push(pointOnPaper(e));line(stroke.points.slice(-2),stroke.color)
 }
 canvas.onlostpointercapture=()=>pointer=null
}
function showArt(){
 if(!state.done||state.quiz<3||!state.art)return $('#story').click()
 if(!state.exhibit){
  state.exhibit=true;state.coins+=5;state.owned[3]=true;save();go('home')
  popup('Tahniah, Lia!','Lukisan dipamerkan! +5 🪙 dan baju sukan baharu.',[['Cuba baju',()=>{go('room');wear(3)}]])
 }else popup('Galeri Lia','<img class="artwork" src="'+state.art+'">',[['Lukis lagi',()=>{go('school');draw()}]])
}

function wear(i){
 state.outfit=i
 if(people[0]){stop(people[0]);people[0].el.firstChild.src=avatar(0)}
 if(state.place==='room'){model=0;refreshCloset()}else select(0)
 save();spark(0,'✨');say(state.done?SET[0][i].nama:SET[0][i].nama+'  •  '+missions[step()])
}
function node(cls,x,y,html,tag='div'){
 const el=document.createElement(tag)
 el.className=cls;el.innerHTML=html
 pos(el,x,y);scene.append(el);return el
}
function pos(el,x,y){el.style.left=x+'%';el.style.top=y+'%'}
function spark(i,icon){
 const p=people[i];if(!p)return
 const el=node('spark',p.x,p.y-p.h*.8,icon)
 el.style.cssText+=';z-index:151;font-size:calc(var(--u)*7);pointer-events:none'
 el.animate([{translate:'0 0'},{translate:'0 calc(var(--u)*-10)',opacity:0}],850).onfinish=()=>el.remove()
}
function select(i){
 active=i
 $('#family').innerHTML=''
 people.forEach(({el},j)=>{
  el.classList.toggle('selected',i===j)
  const b=document.createElement('button')
  b.className=i===j?'active':''
  b.title=names[j];b.innerHTML='<img src="'+avatar(j)+'">'
  b.onclick=()=>{if(state.place==='room'){model=j;refreshCloset()}else select(j);spark(j,'💕')}
  $('#family').append(b)
 })
}
function pin(x,y,label,fn){
 const b=node('pin',x,y,label,'button')
 b.onclick=fn;return b
}
function feed(){
 if(!state.fed){state.fed=true;state.coins+=3;save();say('Oyen dah kenyang! +3 🪙')}
 else say('Miauu! 🐾')
 spark(3,'💕')
}
// Telefon menegak: bilik lebih lebar dari skrin, kamera ikut watak. Heret latar untuk tengok keliling
function kamera(x){
 const lebih=scene.offsetWidth-$('main').offsetWidth
 if(lebih<4){scene.style.translate='';return}
 const p=people[state.place==='room'?model:active]
 if(x===undefined)x=$('main').offsetWidth/2-(p?p.x:50)/100*scene.offsetWidth
 pan=Math.max(-lebih,Math.min(0,x));scene.style.translate=pan+'px 0'
}
let pan=0
addEventListener('resize',()=>kamera())
function go(place){
 const dari=state.place
 if(place==='town'&&dari==='town'&&document.body.classList.contains('bandar'))return
 drag=null
 $('#closet')?.remove()
 if(state.tidur&&place!=='bed')hariBaru()
 if(place==='room'&&state.place!=='room')previous=['mall','bed'].includes(state.place)?state.place:'home'
 state.place=place;save();say('')
 scene.classList.remove('night');scene.replaceChildren();scene.style.backgroundImage=place==='town'?'':'url('+place+'.webp)'
 $('main').classList.toggle('almari',place==='room')
 if(place==='town'){active=0;people=[];$('#family').innerHTML='';kamera();Bandar.buka(dari);return}
 Bandar.tutup()
 const room=place==='room'
 const layout=room?[[25,84,66],[25,84,68],[25,84,68]]:['bath','bed'].includes(place)?[[30,91,37],[14,81,42],[80,88,43],[64,85,19]]:[[43,87,37],[29,80,43],[64,82,44],[55,91,19]]
 people=layout.map(([x,y,h],i)=>{
  const el=node('unit',x,y,'<img draggable="false" src="'+avatar(i)+'">')
  el.style.height=h+'%';el.style.zIndex=Math.round(y);el.dataset.person=i
  return {el,x,y,h}
 })
 if(!room)select(active)
 kamera()
 if(room){
  openCloset()
 }else if(place==='home'){
  if(state.exhibit)node('frame',0,0,'<img class="gallery" src="'+state.art+'">')
  if(state.art)pin(63,23,state.exhibit?'Galeri':'Pamerkan',showArt)
  pin(14,29,'Almari',()=>go('room'))
  node('item',92,32,'🐟','button').dataset.food='fish'
  household(place)
 }else if(place==='bath'||place==='bed'){
  household(place)
 }else{
  if(place==='school'){
   pin(16,39,'📚 Cerita',()=>$('#story').click())
   pin(50,31,'⭐ Kira '+state.quiz+'/3',()=>quiz()).id='kira'
   pin(81,38,'🎨 Lukis',draw)
   return
  }
  pin(20,39,'Butik',shop)
  pin(50,39,'Mainan',()=>{
   if(!state.toy){state.toy=true;save();say('Hadiah! Teddy masuk dalam beg')}
   spark(active,'🧸')
  })
  node('item',81,40,'🍦','button').dataset.food='ice'
 }
}
function point(e){
 const r=scene.getBoundingClientRect()
 return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]
}
function move(p,x,y){
 p.x=Math.max(7,Math.min(93,x))
 p.y=Math.max(74,Math.min(96,y))
 pos(p.el,p.x,p.y);p.el.style.zIndex=Math.round(p.y)
 if(p===people[active]&&!drag)kamera()
}
function stop(p){cancelAnimationFrame(p.frame);p.el.classList.remove('walk');p.el.firstChild.src=avatar(people.indexOf(p));p.el.firstChild.style.scale=''}
function walk(x,y){
 const p=people[active],a=p.x,b=p.y,t=performance.now()
 release(p);stop(p);p.el.classList.add('walk')
 const id=people.indexOf(p),lia=id<3||!!RANGKA.oyen
 if(lia){p.el.classList.add('lia');p.el.firstChild.style.scale=x<a?'-1 1':'1'}
 let frame=-1
 const duration=Math.max(120,Math.hypot(x-a,(y-b)/2)*21)
 function tick(now){
  if(!p.el.isConnected)return
  const f=Math.min(1,(now-t)/duration)
  if(lia){
   const phase=Math.floor((now-t)/135)%4
   if(phase!==frame){frame=phase;p.el.firstChild.src=avatar(id,phase)}
  }
  move(p,a+(x-a)*f,b+(y-b)*f)
  if(f<1)p.frame=requestAnimationFrame(tick)
  else stop(p)
 }
 p.frame=requestAnimationFrame(tick)
}
scene.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.target.closest('.pin'))return
 const el=e.target.closest('.unit,.dress,.item')
 const [x,y]=point(e)
 if(state.place==='room'&&!el?.classList.contains('piece'))return
 hidupBunyi()
 if(!el){if(state.place!=='room')drag={id:e.pointerId,latar:true,x,y,px:e.clientX,pan};return}
 const i=Number(el.dataset.person),p=people[i]
 if(p){select(i);stop(p);release(p)}
 drag={id:e.pointerId,el,p,x,y,left:el.style.left,top:el.style.top}
 el.setPointerCapture(e.pointerId)
}
scene.onpointermove=e=>{
 const d=drag
 if(!d||e.pointerId!==d.id)return
 if(d.latar){const j=e.clientX-d.px;if(d.moved||Math.abs(j)>12){d.moved=true;kamera(d.pan+j)}return}
 const [x,y]=point(e)
 if(!d.moved&&Math.hypot(x-d.x,y-d.y)<1.4)return
 d.moved=true;d.el.classList.add('drag')
 if(d.p){if(state.place!=='room')move(d.p,x,y+d.p.h/2)}
 else if(d.el.classList.contains('piece')){
  const r=$('#closet').getBoundingClientRect()
  d.el.style.left=(e.clientX-r.left)+'px';d.el.style.top=(e.clientY-r.top)+'px'
 }else pos(d.el,x,y)
}
scene.onpointerup=scene.onpointercancel=e=>{
 const d=drag
 if(!d||e.pointerId!==d.id)return
 drag=null
 if(d.latar){if(!d.moved&&e.type==='pointerup')walk(d.x,d.y);return}
 d.el.classList.remove('drag')
 if(!d.p)Object.assign(d.el.style,{left:d.left,top:d.top})
 if(e.type==='pointercancel')return
 if(d.p){if(!d.moved)spark(active,'💕');else furnitureDrop(...point(e));return}
 const target=people.findIndex(({el})=>{
  if(el.hidden)return false
  const r=el.getBoundingClientRect()
  return e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10
 })
 const i=Number(d.el.dataset.dress)
 if(Number.isInteger(i)){
  if(!d.moved||target===model)pakai(i)
  else say('Letak pada '+names[model])
 }else if(d.el.dataset.food==='meal'){
  if(!d.moved||target>=0)eat(d.moved?target:active,d.el)
 }else if(d.el.dataset.food==='fish'){
  if(!d.moved||target===3)feed()
  else say('Tarik ikan ke Oyen')
 }else if(!d.moved||target>=0){
  const who=d.moved?target:active
  if(who===3)return say('Oyen suka ikan 🐟')
  spark(who,'😋');say(names[who]+' suka aiskrim!')
 }
}
if(!/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(state.art))state.art=null
siapkanWatak().then(()=>{
 go(state.place)
 if(state.place==='town'&&!state.done)say('Ketik atau heret untuk berjalan. Ikut anak panah!')
}).catch(()=>{go(state.place);say('Gambar belum dimuat. Cuba buka semula.')})
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{})



