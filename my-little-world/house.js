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
 if(i===4)return popup('Selamat malam, Lia!','⭐ Bintang keluarga diperoleh. Semua cerita selesai.<p>Sekarang kumpul hati semua orang di bandar. Tegur, dan bagi hadiah yang mereka suka!</p>',[['🌳 Bandar',()=>go('town')],['🏡 Rumah',()=>go('home')]])
 popup('Sebelum tidur','🌙 '+(i+1)+'/4<p>'+routine[i]+'</p>',[['Jom!',()=>{
  tujuKe(['home','bath','bath','bed'][i],()=>{active=0;select(0);if(!i&&state.meal<0)cook()})
 }]])
}
function advance(n,id){
 if(!state.exhibit||id!==0||state.evening>=4)return
 // Boleh buat ikut mana-mana susunan; tidur sahaja yang mesti terakhir
 if(n<3)state.siap[n]=true
 const dulu=state.evening
 while(state.evening<3&&state.siap[state.evening])state.evening++
 if(n===3&&state.evening===3){state.evening=4;state.coins+=8;say('⭐ Selamat malam, Lia! +8 🪙')}
 else if(n===3)say('Belum siap lagi: '+routine[state.evening])
 else if(state.evening>dulu)say(routine[state.evening])
 else say('Bagus! Sekarang: '+routine[state.evening])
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
 const bangun=p.pose==='resting'&&p===people[0]&&state.tidur
 p.pose=null
 p.el.classList.remove('resting','soaking','sitting','kucing')
 p.el.style.height=p.h+'%';p.el.firstChild.src=avatar(people.indexOf(p))
 move(p,p.homeX,p.homeY)
 if(bangun)hariBaru()
}
// Lia bangun dari katil = hari baru: bunga tumbuh semula, jiran ada topik baru
function hariBaru(){
 state.tidur=false;state.dark=false;state.hari++;state.m=450;night()
 say('☀️ Selamat pagi! Hari '+state.hari)
}
// tempat duduk/baring: [x, y]. Ramai boleh kongsi sofa dan katil; yang dah penuh baru bertukar
const TEMPAT={sitting:[[45.5,60],[52,60],[39.5,60],[58.5,60]],soaking:[[51,71]],resting:[[49,65],[41.5,65],[57,65],[53,65]]}
function rest(kind,x0){
 const p=people[active],i=active,kucing=i===3&&!!RANGKA.oyen
 if(p.pose===kind){release(p);return}
 release(p);stop(p)
 const sama=people.filter(q=>q.pose===kind),bebas=TEMPAT[kind].filter(t=>!sama.some(q=>q.tempat===t))
 if(!bebas.length){release(sama[0]);bebas.push(TEMPAT[kind].find(t=>!people.some(q=>q.pose===kind&&q.tempat===t)))}
 const t=x0===undefined?bebas[0]:bebas.reduce((a,b)=>Math.abs(b[0]-x0)<Math.abs(a[0]-x0)?b:a)
 p.homeX=p.x;p.homeY=p.y;p.pose=kind;p.tempat=t
 p.el.classList.add(kind)
 const icon={sitting:'💕',soaking:'🫧',resting:'💤'}[kind]
 // tinggi asas ikut watak; Oyen duduk atas tilam atau tepi tab, tak diselimut
 let h={sitting:36,soaking:44,resting:42}[kind]*(i===0?1.05:1.12),x=t[0],y=t[1]+(i===0?0:kind==='sitting'?2:3)
 if(kucing){h=18;y={sitting:58,soaking:49,resting:52}[kind];p.el.classList.add('kucing')}
 p.x=x;p.y=y;p.el.style.height=h+'%';p.el.style.zIndex=Math.round(y);pos(p.el,x,y)
 if(active===0&&kind==='resting')gambarLook({...state.pakai,hiasan:null,kepala:state.pakai.kepala&&BAJU[state.pakai.kepala].tudung?state.pakai.kepala:null},{tidur:1},.75).then(u=>{if(p.pose==='resting')p.el.firstChild.src=u})
 spark(active,icon);kamera()
 if(kind==='soaking'){
  say(names[active]+' dah mandi!')
  advance(1,active)
 }else if(kind==='resting'){
  if(active===0)state.tidur=true
  state.dark=true;night()
  say('Selamat malam, '+names[active]+'!')
  advance(3,active)
 }
}
function night(){
 scene.classList.toggle('night',state.dark&&state.place==='bed');save()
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
  if(state.tidur){active=0;select(0);rest('resting')}
 }
}
function furnitureDrop(x,y){
 if(state.place==='home'&&x>36&&x<62&&y>37&&y<66)rest('sitting',x)
 if(state.place==='bath'&&x>37&&x<66&&y>38&&y<66)rest('soaking',x)
 if(state.place==='bed'&&x>33&&x<66&&y>27&&y<65)rest('resting',x)
}
