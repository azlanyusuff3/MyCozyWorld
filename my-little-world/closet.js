'use strict'
// Almari: satu pilihan = satu set baju penuh yang dilukis siap, jadi tak ada lagi baju bertampal
let model=0
const senaraiSet=id=>SET[id].map((s,n)=>[s,n]).filter(([s])=>RANGKA[s.art])
const adaSet=(id,n)=>id===0&&n<4?!!state.owned[n]:!SET[id][n].harga||state.beli.includes(SET[id][n].art)
function pakai(n){
 const s=SET[model][n]
 if(!adaSet(model,n)){
  if(model===0&&n<4)return n===1?shop():$('#story').click()
  return popup(s.nama,'<img src="'+url(RANGKA[s.art].diri)+'"><p>🪙 '+state.coins+' dalam beg</p>',[['Beli · 🪙 '+s.harga,()=>{
   if(state.coins<s.harga)return say('Syiling tak cukup. Tegur jiran atau bagi Oyen ikan')
   state.coins-=s.harga;state.beli.push(s.art);save();pakai(n)
  }]])
 }
 if(model===0)return wear(n)
 state.baju[model]=n;save();refreshCloset();spark(model,'✨')
}
function refreshCloset(){
 people.forEach((p,id)=>{p.el.hidden=id!==model;p.el.firstChild.src=avatar(id)})
 select(model);kamera()
 const panel=$('#closet'),kini=SET[model].indexOf(setPakai(model))
 panel.innerHTML='<header>Almari '+names[model]+'</header><section id="pieces"></section>'
 for(const [s,n] of senaraiSet(model)){
  const b=document.createElement('button'),dulu=model===0&&n<4,ada=adaSet(model,n)
  b.className='dress piece'+(n===kini?' chosen':'');b.dataset.dress=n
  b.innerHTML='<img draggable="false" src="'+(dulu?card(n):url(RANGKA[s.art].diri))+'"><span>'+(ada?'':s.harga?'🪙'+s.harga+' ':'🔒 ')+s.nama+'</span>'
  b.onclick=e=>{if(e.detail===0)pakai(n)}
  $('#pieces').append(b)
 }
}
function openCloset(){
 model=active<3?active:0
 const panel=document.createElement('div')
 panel.id='closet';$('main').append(panel)
 // panel duduk luar scene (supaya kamera telefon menegak tak heret dia), tapi guna kawalan heret yang sama
 for(const n of ['onpointerdown','onpointermove','onpointerup','onpointercancel'])panel[n]=scene[n]
 refreshCloset()
}
