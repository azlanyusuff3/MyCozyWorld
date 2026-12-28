// The evening story follows the school exhibition. All activities also work in free play.
const recipes=[
 ['🍚','🥚','🍛','Nasi goreng'],
 ['🍞','🧀','🥪','Sandwic keju'],
 ['🍌','🥛','🥤','Susu pisang'],
 ['🍞','🥚','🍳','Roti telur'],
 ['🍚','🧀','🍙','Bebola nasi keju']
]
const routine=['Dapur • Masak dan suap Lia','Bilik mandi • Mandikan Lia','Sinki • Gosok gigi Lia','Bilik tidur • Tidurkan Lia']
function evening(){
 const i=state.evening
 if(i===4)return popup('Selamat malam, Lia!','⭐ Bintang keluarga diperoleh. Semua cerita selesai.',[['Main bebas',()=>go('home')]])
 popup('Sebelum tidur','🌙 '+(i+1)+'/4<p>'+routine[i]+'</p>',[['Jom!',()=>{
  active=0;go(['home','bath','bath','bed'][i])
  if(!i&&state.meal<0)cook()
 }]])
}
function advance(n,id){
 if(!state.exhibit||id!==0||state.evening!==n)return
 state.evening++
 if(n===3){state.coins+=8;say('⭐ Selamat malam, Lia! +8 🪙')}
 else say(routine[n+1])
 save()
}
function cook(){
 if(state.meal>=0)return say('Hidangkan '+recipes[state.meal][3]+' dahulu')
 const ingredients=[...new Set(recipes.flatMap(r=>r.slice(0,2)))]
 popup('Dapur keluarga','<section id="pan">Pilih dua bahan</section><section id="shelf"></section><small id="hint">🍚 + 🥚 = 🍛</small>',[
  ['📖 Resipi',()=>popup('Buku resipi',recipes.map(([a,b,c,name],i)=>a+' + '+b+' = '+(state.cooked.includes(i)?c+' '+name:'❔')).join('<br>'),[['🍳 Dapur',cook]])]
 ])
 const pan=$('#pan'),shelf=$('#shelf')
 let first=null
 for(const food of ingredients){
  const b=document.createElement('button')
  b.textContent=food
  b.onclick=()=>{
   if(first===null){first=food;pan.textContent=food+' + ❔';return}
   const index=recipes.findIndex(([a,c])=>a===first&&c===food||a===food&&c===first)
   first=null
   if(index===-1){pan.textContent='Cuba bahan lain';return}
   state.meal=index
   if(!state.cooked.includes(index))state.cooked.push(index)
   save();dialog.close();serve()
   say(recipes[index][3]+' siap! Tarik ke watak.')
  }
  shelf.append(b)
 }
}
function serve(){
 if(state.meal<0)return
 node('item',80,55,recipes[state.meal][2],'button').dataset.food='meal'
}
function eat(id,el){
 if(id===3)return say('Oyen makan ikan 🐟')
 if(state.meal<0)return
 const name=recipes[state.meal][3]
 state.meal=-1;save();el.remove()
 spark(id,'😋');say(names[id]+' suka '+name+'!')
 advance(0,id)
}
function release(p){
 if(!p.pose)return
 p.pose=null
 p.el.classList.remove('resting','soaking','sitting')
 p.el.style.height=p.h+'%'
 move(p,p.homeX,p.homeY)
}
function rest(kind){
 const p=people[active]
 if(p.pose===kind){release(p);return}
 people.forEach(release);stop(p)
 p.homeX=p.x;p.homeY=p.y;p.pose=kind
 p.el.classList.add(kind)
 const [x,y,h,icon]={
  sitting:[49,60,36,'💕'],soaking:[51,71,44,'🫧'],resting:[49,65,42,'💤']
 }[kind]
 p.x=x;p.y=y;p.el.style.height=h+'%';pos(p.el,x,y)
 spark(active,icon)
 if(kind==='soaking'){
  say(names[active]+' dah mandi!')
  advance(1,active)
 }else if(kind==='resting'){
  state.dark=true;night()
  say('Selamat malam, '+names[active]+'!')
  advance(3,active)
 }
}
function night(){
 scene.classList.toggle('night',state.dark);save()
}
function household(place){
 if(place==='home'){
  pin(77,31,'🍳 Masak',cook)
  pin(34,33,'Sofa',()=>rest('sitting'))
  pin(31,9,'🛁 Mandi',()=>go('bath'))
  pin(51,9,'🛏️ Tidur',()=>go('bed'))
  serve()
 }else if(place==='bath'){
  pin(16,34,'🪥 Gigi',()=>{
   if(active===3)return spark(3,'🐾')
   spark(active,'🪥');say('Gigi '+names[active]+' dah bersih!');advance(2,active)
  })
  pin(51,18,'🫧 Mandi',()=>rest('soaking'))
  pin(79,33,'🚿 Bilas',()=>{
   spark(active,'💧');say('Dah bilas!');advance(1,active)
  })
  pin(92,51,'Tuala',()=>{release(people[active]);spark(active,'✨')})
  pin(48,92,'🛏️ Tidur',()=>go('bed'))
 }else if(place==='bed'){
  night()
  pin(14,36,'Almari',()=>go('room'))
  pin(29,25,'💡',()=>{state.dark=!state.dark;night()})
  pin(49,16,'🌙 Tidur',()=>rest('resting'))
  pin(70,45,'🧸',()=>spark(active,'💗'))
  pin(81,25,'☀️ Bangun',()=>{people.forEach(release);state.dark=false;night()})
  pin(49,92,'🛁 Mandi',()=>go('bath'))
 }
}
function furnitureDrop(x,y){
 if(state.place==='home'&&x>36&&x<62&&y>37&&y<62)rest('sitting')
 if(state.place==='bath'&&x>37&&x<66&&y>38&&y<66)rest('soaking')
 if(state.place==='bed'&&x>33&&x<66&&y>27&&y<65)rest('resting')
}
