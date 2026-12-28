// Slots are stored separately from the episode rewards and original outfit cards.
const categories=['Set','Rambut','Tudung','Baju','Bawah','Stokin','Kasut','Beg','Aksesori']
const choices=[
 [],
 ['Bob','Pendek','Kembar','Panjang'],
 ['Tiada','Pudina','Ros','Biru'],
 ['Koral','Krim','Jersi','Kurung','Denim','Bunga','Puteri','Sukan'],
 ['Skirt','Jeans','Seluar','Kain','Pendek','Bunga','Puteri','Sukan'],
 ['Tiada','Putih','Jalur','Biru'],
 ['Kuning','Coklat','Sneaker','Ros'],
 ['Tiada','Sling','Tote','Hati'],
 ['Tiada','Bintang','Cermin','Reben','Mahkota']
]
const basics=[
 [0,0,0,0,1,0,0,1],
 [3,1,3,3,0,1,0,0],
 [1,0,1,1,0,1,0,2]
]
const special=[
 basics[0],[0,0,5,5,0,0,0,1],[0,0,6,6,1,0,0,4],[0,0,7,7,1,2,0,1]
]
const adultSets=[
 [[3,1,3,3,0,1,0,0],[2,0,4,0,2,3,1,3],[3,2,1,1,0,2,2,0]],
 [[1,0,1,1,0,1,0,2],[1,0,4,2,3,2,2,0],[1,0,2,4,2,0,1,2]]
]
function defaultLook(id){return id?basics[id]:special[state.outfit]}
function look(id){return state.styles[id]||defaultLook(id)}
function unlock(slot,n){
 if(slot===0)return n
 if((slot===3||slot===4)&&n>=5)return n-4
 if(slot===8&&n===4)return 2
 return 0
}
function initCloset(){
 if(!Array.isArray(state.styles))state.styles=[]
 for(let id=0;id<3;id++){
  const a=state.styles[id]
  if(!Array.isArray(a)||a.length!==8||!a.every((n,i)=>Number.isInteger(n)&&choices[i+1][n]&&state.owned[unlock(i+1,n)]))state.styles[id]=null
 }
}
function avatar(id,phase=-1){
 if(id===3)return 'p5.webp'
 if(state.styles[id])return doll(id,look(id),phase)
 if(id)return 'p'+(id+2)+'.webp'
 return phase<0?portrait(state.outfit):(phase?'rest':'walk')+state.outfit+'.webp'
}
// Draw in the same coordinate system for fitting, walking and wardrobe previews.
function doll(id,parts,phase=-1,slot=0){
 const [hair,veil,top,bottom,socks,shoes,bag,extra]=parts
 const ink='#431d1b',skin=['#ffca94','#ffc597','#edb17d'][id],brown=id===2?'#402421':'#603229'
 const cloth=['#fc6869','#fff1cc','#62c6b2','url(#petal)','#638bcb','url(#bloom)','#d1a0ee','#ffcf36'][top]
 const skirt=['#f85e69','#4574ac','#7c5446','url(#petal)','#409686','url(#bloom)','#b58cdb','#303f69'][bottom]
 const scarf=['none','#87dfc8','#fd9fae','#86b8f8'][veil]
 const path=(d,c,w=3)=>'<path d="'+d+'" fill="'+c+'" stroke-width="'+w+'"/>'
 const oval=(x,y,a,b,c,w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" stroke-width="'+w+'" fill="'+c+'"/>'
 const pair=f=>f()+'<g transform="translate(160 0) scale(-1 1)">'+f()+'</g>'
 const flower=(x,y,c)=>'<g transform="translate('+x+' '+y+')">'+[0,72,144,216,288].map(a=>'<g transform="rotate('+a+')">'+oval(0,-4,3,4,c)+'</g>').join('')+oval(0,0,2.5,2.5,'#fff49c')+'</g>'
 const defs=['petal','bloom'].map((k,i)=>'<pattern id="'+k+'" patternUnits="userSpaceOnUse" width="32" height="34"><rect width="32" height="34" fill="'+(i?'#cbefd3':'#fff3cd')+'" stroke="none"/>'+flower(9,10,'#ff7d88')+flower(24,25,i?'#ffb52a':'#74c9ac')+'</pattern>').join('')
 const hasSkirt=[0,3,5,6].includes(bottom)
 const hem=[223,0,0,272,0,268,274,0][bottom]
 let body=''
 for(const side of [-1,1]){
  const dy=phase<0?0:(phase?side:-side)*5
  body+='<g transform="translate(0 '+dy+')'+(side===1?' translate(160 0) scale(-1 1)':'')+'">'
  body+=path('M46 183H79L76 279H46Z',skin)
  if(socks)body+=path('M45 240Q60 244 77 240L76 279H45Z', ['','#fffaf0','#ffb9d2','#82c5ec'][socks])
  if(socks===2)body+=path('M46 247H76V252H46Z','#fff',0)
  if(!hasSkirt)body+=path(bottom===4?'M42 177H80V225H39Z':'M42 178H80V265Q60 269 40 265Z',skirt)
  body+=path('M44 267Q58 257 74 267L77 284Q77 295 58 295Q31 295 35 282Q36 274 44 267Z',['#ffbf22','#965036','#faf7f2','#fa7696'][shoes])
  body+=path('M36 284Q52 289 76 284L76 290Q60 299 37 291Z','#fff9ea',2)
  body+=path('M46 272Q55 269 64 272L65 276H44Z',shoes===2?'#63b7e4':'#fff',0)+'</g>'
 }
 if(hasSkirt){
  const wide=bottom===6?62:bottom===0?52:42
  body+=path('M45 178H115L'+(80+wide)+' '+hem+'Q80 '+(hem+13)+' '+(80-wide)+' '+hem+'Z',skirt)
  body+=path('M'+(84-wide)+' '+(hem-8)+'Q80 '+hem+' '+(76+wide)+' '+(hem-8),'none',1.5)
 }
 const arms=pair(()=>path('M53 130L32 151L15 188C0 202 16 216 25 206L53 156Z',skin))
 const sleeve=pair(()=>path([3,4,5].includes(top)?'M55 126Q39 125 14 183L34 193L57 153Z':'M57 126Q40 124 25 153L44 167L60 144Z',cloth))
 const long=[3,5].includes(top)
 body+=arms+sleeve+path(long?'M48 126H112L122 211Q80 221 38 211Z':'M48 126H112L119 188Q80 197 41 188Z',cloth)
 body+=path('M62 123Q80 156 98 123Z',skin)
 if(top===0)body+=path('M51 126H61V146H99V126H109V151H116L119 188H41L44 151H51Z','#ff7874',2)+path('M65 159H95V168Q80 180 65 168Z','#ffb19a',2)
 if([1,4].includes(top))body+=path('M80 138V189M54 156H70V168H54Z','none',2)+[148,162,176].map(y=>oval(83,y,2,2,ink)).join('')
 if([2,7].includes(top))body+=path('M85 145L70 163H80L73 178L95 156H84Z','#253c61',1)
 if(top===6)body+=pair(()=>path('M80 181Q53 158 55 183T80 181','#aa74ce'))+oval(80,181,7,7,'#fff5ba',2)
 const back=veil?oval(80,77,70,65,scarf,3):hair===2?pair(()=>oval(28,100,23,43,brown,3)):hair===1?'':path('M23 58Q1 100 12 '+(hair===3?178:123)+'Q80 '+(hair===3?196:142)+' 148 '+(hair===3?178:123)+'Q160 100 137 58Z',brown)
 let face=oval(80,77,56,52,skin,3)
 if(veil)face=path('M18 93Q21 131 39 148Q80 167 125 138L143 92Z',scarf)+oval(80,77,53,51,skin,3)+path('M26 83Q35 44 80 34Q116 37 134 82Q132 14 80 21Q25 16 26 83',scarf,2)
 else face+=path(hair===1?'M23 85Q-1 35 38 28Q64 -2 98 17Q157 10 135 85L113 48Q92 69 44 54Z':'M23 93Q-3 14 80 12Q157 12 137 93L119 58H95L91 40L87 59H64L62 44L58 59H39Z',brown)+oval(63,30,20,5,'#804536')
 face+=pair(()=>oval(55,82,5.7,9,ink)+oval(54,79,1.6,2,'white')+oval(44,97,10,5,'#ff9682'))
 face+=path('M69 98Q80 101 91 98C92 116 68 116 69 98Z','#f26d74',2.5)
 if(id===2)face+=oval(80,118,13,6,brown)+pair(()=>path('M79 93Q74 86 65 96Q72 99 79 93',brown,1))
 if(extra===1)face+=path('M41 31L47 42L60 44L50 54L52 66L40 60L29 65L31 52L22 43L35 42Z','#ffd52b')
 if(extra===2)face+=pair(()=>oval(55,82,19,18,'none',4))+path('M74 80H86','none',4)
 if(extra===3)face+=path('M39 37Q2 6 15 51L39 43Q71 68 61 25Z','#fc7296')+oval(39,39,7,7,'#ffcd78',2)
 if(extra===4)face+=path('M52 28L48 9L67 18L80 3L93 18L112 9L108 28Z','#ffd15d')+oval(80,18,5,6,'#bf60da',2)
 let purse=''
 if(bag){
  purse=path(bag===2?'M109 201Q128 158 144 201':'M49 129L129 209','none',5)
  purse+=path('M103 194H147L151 224Q130 235 100 224Z',['','#db9455','#ffdc90','#ff82a5'][bag])+flower(125,211,'#fff2db')
 }
 const view=['0 0 160 304','0 0 160 147','0 0 160 157','6 135 148 76','21 191 118 85','30 235 100 57','30 256 100 46','95 175 64 61','0 0 160 130'][slot]
 const content=back+body+purse+face
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'"><defs>'+defs+'</defs><g stroke="'+ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+content+'</g></svg>')
}
let slot=0,model=0
function fit(index){
 const locked=slot===0&&model?0:unlock(slot,index)
 if(!state.owned[locked]){
  if(locked===1)return shop()
  return $('#story').click()
 }
 if(slot===0&&!model)return wear(index)
 const next=slot?look(model).slice():adultSets[model-1][index].slice()
 if(slot){
  next[slot-1]=index
  if(slot===1)next[1]=0
 }
 state.styles[model]=next
 save();refreshCloset();spark(model,'✨')
}
function refreshCloset(){
 people.forEach((p,id)=>{
  p.el.hidden=id!==model
  p.el.firstChild.src=avatar(id)
 })
 select(model)
 const panel=$('#closet')
 panel.innerHTML='<header>'+names[model]+'<button id="original">↺ Asal</button></header><section id="tabs"></section><section id="pieces"></section>'
 $('#original').onclick=()=>{
  state.styles[model]=null
  if(!model)state.outfit=0
  save();refreshCloset()
 }
 categories.forEach((label,i)=>{
  const b=document.createElement('button')
  b.textContent=label;b.className='pin tab'+(i===slot?' chosen':'')
  b.onclick=()=>{slot=i;refreshCloset()}
  $('#tabs').append(b)
 })
 const labels=slot?choices[slot]:model?['Harian','Santai','Ceria']:dresses
 labels.forEach((label,n)=>{
  const locked=!(model&&!slot)&&!state.owned[unlock(slot,n)]
  let preview,chosen
  if(!slot){
   preview=model?doll(model,adultSets[model-1][n]):card(n)
   chosen=model?look(model).join()===adultSets[model-1][n].join():!state.styles[0]&&state.outfit===n
  }else{
   const a=look(model).slice()
   chosen=a[slot-1]===n&&(slot!==1||!a[1])
   a[slot-1]=n
   if(slot===1)a[1]=0
   if(slot===5||slot===6||slot===4){a[6]=0;if(slot!==4)a[3]=4;else a[2]=1}
   preview=doll(model,a,-1,slot)
  }
  const b=document.createElement('button')
  b.className='dress piece'+(chosen?' chosen':'')
  b.dataset.dress=n
  b.innerHTML=(label==='Tiada'?'<strong>∅</strong>':'<img draggable="false" src="'+preview+'">')+'<span>'+(locked?'🔒 ':'')+label+'</span>'
  b.onclick=e=>{if(e.detail===0)fit(n)}
  $('#pieces').append(b)
 })
}
function openCloset(){
 model=active<3?active:0;slot=0
 const panel=node('closet',0,0,'')
 panel.id='closet'
 refreshCloset()
}
