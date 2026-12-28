'use strict'
const $=s=>document.querySelector(s), scene=$('#scene'), dialog=$('dialog')
const key='my-little-world.v1', names=['Lia','Ibu','Ayah','Oyen']
const places={town:'Bandar',home:'Rumah',room:'Bilik Lia',mall:'Mall'}
const dresses=['Pinafor','Bunga Raya','Puteri Ungu']
const missions=['Beri Oyen ikan di rumah','Beli kad Bunga Raya di butik','Pakai Bunga Raya di bilik Lia','Pergi ke pintu sekolah','Hari persembahan selesai!']
let state={place:'town',coins:5,outfit:0,owned:[true,false,false],fed:false,done:false,toy:false}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
let active=0, people=[], timer, drag, previous='home'
function step(){
 return state.done?4:!state.fed?0:!state.owned[1]?1:state.outfit!==1?2:3
}
function save(){
 $('#story').textContent='📖 '+(step()===4?'✓':(step()+1)+'/4')
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
function say(msg){
 clearTimeout(timer)
 $('#toast').textContent=msg
 timer=setTimeout(()=>$('#toast').textContent='',2450)
}
function popup(title,body,actions=[]){
 const box=$('article')
 box.innerHTML='<h2>'+title+'</h2>'+body+'<div></div>'
 for(const [label,action] of actions){
  const b=document.createElement('button')
  b.innerHTML=label
  b.onclick=()=>{dialog.close();action()}
  box.lastChild.append(b)
 }
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#map').onclick=()=>{
 popup('My Little World','',Object.entries(places).map(([id,title],i)=>[['🌳','🏡','👗','🛍️'][i]+' '+title,()=>go(id)]))
 $('article').insertAdjacentHTML('beforeend','<p><a href="../">‹ Game Hub</a></p>')
}
$('#back').onclick=()=>state.place==='town'?$('#map').click():go(state.place==='room'?previous:'town')
$('#story').onclick=()=>{
 const i=step()
 popup('Hari persembahan',i===4?'Lia dah naik pentas! Gaun Puteri Ungu ada dalam almari.':'“Lia, hari ni kita pakai baju bunga untuk persembahan sekolah!” — Ibu<p><b>'+missions[i]+'</b></p>',[[['🏠 Rumah','🛍️ Mall','👗 Bilik Lia','🌳 Bandar','👑 Cuba gaun'][i],()=>go(['home','mall','room','town','room'][i])]])
}
$('#bag').onclick=()=>popup('🎒 Beg Lia','🪙 '+state.coins+' &nbsp; · &nbsp; '+state.owned.filter(Boolean).length+'/3 kad '+(state.toy?'🧸':'')+'<p></p>',dresses.map((name,i)=>['<img src="d'+i+'.webp"><br>'+(state.owned[i]?name:'🔒 '+name),()=>state.owned[i]?wear(i):i===1?shop():$('#story').click()]))
function shop(){
 if(state.owned[1])return go('room')
 popup('Kad Bunga Raya','<img src="d1.webp"><p>🪙 '+state.coins+' dalam beg</p>',[['Beli · 🪙 5',()=>{
  if(state.coins<5)return say('Syiling tak cukup')
  state.coins-=5;state.owned[1]=true;save()
  popup('Kad baharu!','<img src="d1.webp">',[['Buka almari',()=>go('room')]])
 }]])
}
function school(){
 if(step()===3){
  state.done=true;state.owned[2]=true;state.coins+=10;save()
  popup('Syabas, Lia!','<img src="p1.webp"> 🌟 <img src="d2.webp"><p>Persembahan berjaya! +10 syiling dan gaun Puteri Ungu.</p>',[['Cuba gaun',()=>{go('room');wear(2)}]])
 }else $('#story').click()
}
function wear(i){
 state.outfit=i
 people[0].el.firstChild.src='p'+i+'.webp'
 select(0);save();spark(0,'✨');say(dresses[i]+'  •  '+missions[step()])
}
function node(cls,x,y,html,tag='div'){
 const el=document.createElement(tag)
 el.className=cls;el.innerHTML=html
 pos(el,x,y);scene.append(el);return el
}
function pos(el,x,y){el.style.left=x+'%';el.style.top=y+'%'}
function spark(i,icon){
 const p=people[i],el=node('spark',p.x,p.y-p.h*.8,icon)
 el.style.cssText+=';z-index:151;font-size:7cqh;pointer-events:none'
 el.animate([{translate:'0 0'},{translate:'0 -10cqh',opacity:0}],850).onfinish=()=>el.remove()
}
function select(i){
 active=i
 $('#family').innerHTML=''
 people.forEach(({el},j)=>{
  el.classList.toggle('selected',i===j)
  const b=document.createElement('button')
  b.className=i===j?'active':''
  b.title=names[j];b.innerHTML=el.innerHTML
  b.onclick=()=>{select(j);spark(j,'💕')}
  $('#family').append(b)
 })
}
function pin(x,y,label,fn){
 const b=node('pin',x,y,label,'button')
 b.onclick=fn
}
function feed(){
 if(!state.fed){state.fed=true;state.coins+=3;save();say('Oyen dah kenyang! +3 🪙')}
 else say('Miauu! 🐾')
 spark(3,'💕')
}
function go(place){
 if(place==='room')previous=state.place==='mall'?'mall':'home'
 state.place=place;save();say('')
 scene.replaceChildren();scene.style.backgroundImage='url('+place+'.webp)'
 const town=place==='town',room=place==='room'
 const layout=room?[[33,88,67]]:town?[[45,75,21],[33,68,25],[63,65,26],[55,82,11]]:[[43,87,37],[29,80,43],[64,82,44],[55,91,19]]
 people=layout.map(([x,y,h],i)=>{
  const el=node('unit',x,y,'<img draggable="false" src="p'+(i?i+2:state.outfit)+'.webp">')
  el.style.height=h+'%';el.style.zIndex=Math.round(y);el.dataset.person=i
  return {el,x,y,h}
 })
 select(room?0:active)
 if(town){
  pin(15,38,'Rumah',()=>go('home'));pin(50,36,'Mall',()=>go('mall'));pin(85,35,'Sekolah',school)
 }else if(room){
  dresses.forEach((name,i)=>{
   const b=node('dress',74+i*7.3,29,state.owned[i]?'<img src="d'+i+'.webp">':'🔒','button')
   b.title=name;b.dataset.dress=i
  })
  say('Tarik baju ke Lia atau tekan baju')
 }else if(place==='home'){
  pin(14,29,'Almari',()=>go('room'))
  node('item',92,32,'🐟','button').dataset.food='fish'
  pin(77,31,'🍳 Masak',()=>{spark(active,'🍛');say(names[active]+' dapat nasi goreng!')})
 }else{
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
 p.y=Math.max(state.place==='town'?53:74,Math.min(state.place==='town'?87:96,y))
 pos(p.el,p.x,p.y);p.el.style.zIndex=Math.round(p.y)
}
function stop(p){cancelAnimationFrame(p.frame);p.el.classList.remove('walk')}
function walk(x,y){
 const p=people[active],a=p.x,b=p.y,t=performance.now()
 stop(p);p.el.classList.add('walk')
 const duration=Math.max(120,Math.hypot(x-a,(y-b)/2)*21)
 function tick(now){
  if(!p.el.isConnected)return
  const f=Math.min(1,(now-t)/duration)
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
 if(!el){if(state.place!=='room')walk(x,y);return}
 const i=Number(el.dataset.person),p=people[i]
 if(p){select(i);stop(p)}
 drag={id:e.pointerId,el,p,x,y,left:el.style.left,top:el.style.top}
 el.setPointerCapture(e.pointerId)
}
scene.onpointermove=e=>{
 const d=drag
 if(!d||e.pointerId!==d.id)return
 const [x,y]=point(e)
 if(!d.moved&&Math.hypot(x-d.x,y-d.y)<1.4)return
 d.moved=true;d.el.classList.add('drag')
 if(d.p){if(state.place!=='room')move(d.p,x,y+d.p.h/2)}
 else pos(d.el,x,y)
}
scene.onpointerup=scene.onpointercancel=e=>{
 const d=drag
 if(!d||e.pointerId!==d.id)return
 drag=null;d.el.classList.remove('drag')
 if(!d.p)Object.assign(d.el.style,{left:d.left,top:d.top})
 if(e.type==='pointercancel')return
 if(d.p){if(!d.moved)spark(active,'💕');return}
 const target=people.findIndex(({el})=>{
  const r=el.getBoundingClientRect()
  return e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10
 })
 const i=Number(d.el.dataset.dress)
 if(Number.isInteger(i)){
  if(!state.owned[i])return i===1?shop():$('#story').click()
  if(!d.moved||target===0)wear(i)
  else say('Letak baju pada Lia')
 }else if(d.el.dataset.food==='fish'){
  if(!d.moved||target===3)feed()
  else say('Tarik ikan ke Oyen')
 }else if(!d.moved||target>=0){
  const who=d.moved?target:active
  if(who===3)return say('Oyen suka ikan 🐟')
  spark(who,'😋');say(names[who]+' suka aiskrim!')
 }
}
go(state.place)
if(state.place==='town'&&!state.done)say('Tekan tanah untuk berjalan atau 📖 untuk cerita')
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{})
