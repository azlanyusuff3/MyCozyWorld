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
// Native pixel anchors: face, neckline, waist and footwear for each original card.
const patterns=[
 [239,445,125,114,390,365,89,157,'M0 192H65Q105 153 175 192H239','M64 96Q120 78 182 90Q198 169 126 171Q57 170 64 96'],
 [239,445,124,114,405,401,82,157,'M0 192H65Q105 153 175 192H239','M64 96Q120 78 182 90Q198 169 126 171Q57 170 64 96'],
 [241,456,125,125,420,415,83,159,'M0 201H66Q122 169 180 201H241','M64 106Q120 89 182 100Q198 180 126 181Q57 180 64 106'],
 [223,441,116,109,395,390,95,134,'M0 189H63Q112 153 167 189H223','M60 91Q112 74 172 87Q185 164 116 166Q52 163 60 91'],
 [235,487,130,95,460,450,88,149,'M0 177L49 177Q126 235 172 167H235','M75 110Q87 38 136 42Q177 42 178 111Q179 149 128 149Q82 146 75 110'],
 [228,487,129,100,431,426,72,156,'M0 164H79Q115 179 148 164H228','M70 67Q115 66 151 43Q182 66 179 112Q178 155 122 161Q55 155 59 101Z']
]
const sourceArt=[],renderCache=new Map()
async function prepareArt(){
 await Promise.all(['p0','p1','p2','sport','p3','p4'].map(async (name,i)=>{
  const image=new Image()
  image.src=name+'.webp'
  await image.decode()
  // Inline PNGs are supported in self-contained SVG images on mobile browsers.
  const canvas=document.createElement('canvas')
  canvas.width=image.naturalWidth
  canvas.height=image.naturalHeight
  canvas.getContext('2d').drawImage(image,0,0)
  sourceArt[i]=canvas.toDataURL('image/png')
 }))
}
function doll(id,parts,phase=-1,slot=0){
 const base=id?3+id:state.outfit
 if(!sourceArt[base])return id?'p'+(id+2)+'.webp':portrait(base)
 const key=[base,...parts,phase,slot].join(',')
 if(renderCache.has(key))return renderCache.get(key)
 const result=compose(id,parts,phase,slot,base)
 if(renderCache.size>=36)renderCache.delete(renderCache.keys().next().value)
 renderCache.set(key,result)
 return result
}
function compose(id,parts,phase,slot,base){
 const [w,h,cx,cy,foot,sock,l,r,neck,mask]=patterns[base]
 const original=defaultLook(id)
 const [hair,veil,top,bottom,socks,shoes,bag,extra]=parts
 const ink='#351811',skin='#ffc091'
 const path=(d,c,width=3)=>'<path d="'+d+'" fill="'+c+'" stroke-width="'+width+'"/>'
 const oval=(x,y,a,b,c,width=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke-width="'+width+'"/>'
 const group=(t,g)=>'<g transform="'+t+'">'+g+'</g>'
 const at=(x,y,g)=>group('translate('+x+' '+y+')',g)
 const gradient=(name,a,b)=>'<linearGradient id="'+name+'" x2="0.25" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
 let defs=gradient('brown','#804332','#3d1917')+gradient('shoe',['#fff382','#ca7348','#ffffff','#ffa8c3'][shoes],['#ffac00','#773419','#c5defa','#ec477b'][shoes])+gradient('wrap',['','#acffe8','#ffd1da','#b7e8ff'][veil]||'#fff',['','#58bc9f','#ea7192','#568ddf'][veil]||'#fff')
 defs+='<image id="base" x="0" y="0" width="'+w+'" height="'+h+'" xlink:href="'+sourceArt[base]+'"/>'
 function cut(name,d){
  defs+='<clipPath id="'+name+'"><path d="'+d+'"/></clipPath>'
  return '<g clip-path="url(#'+name+')"><use xlink:href="#base"/></g>'
 }
 const hairSame=veil===original[1]&&(veil||hair===original[0])
 const sameClothes=top===original[2]&&bottom===original[3]
 const sameFeet=socks===original[4]&&shoes===original[5]
 const sameExtra=extra===original[7]
 const fullHead=cut('head',neck+'V0H0Z')
 let head=fullHead
 if(!hairSame){
  const brown='url(#brown)',wrap='url(#wrap)'
  let shape=''
  if(veil){
   shape=path('M-63 8C-94 -126 74 -147 65 0Q65 24 51 42L62 74Q12 109 -69 66L-55 33Z',wrap,4)+path('M-52 25Q-16 73 48 45Q-3 88 -52 25','#65a599',0)
  }else{
   if(hair===2)shape=oval(-78,7,29,54,brown,4)+oval(76,7,28,54,brown,4)+oval(-77,-41,14,8,'#fb8894',3)+oval(77,-41,14,8,'#fb8894',3)
   if(hair===3)shape=path('M-68 -44Q-80 32 -96 97Q-73 116 -54 91L-47 14H47L55 91Q74 116 92 97Q79 53 68 -44Z',brown,4)
   shape+=path(hair===2?'M-72 21Q-88 -93 0 -96Q85 -89 70 21L42 48H-44Z':hair===1?'M-65 8Q-89 -56 -50 -75L-60 -82Q-8 -112 37 -88Q86 -81 62 16L49 -23H-51Z':'M-63 -57Q-6 -128 58 -57Q72 -29 84 13Q105 68 49 62H-52Q-105 61 -83 12Z',brown,4)
   shape+=oval(-26,-61,21,5,'#965744')
  }
  shape+=oval(0,-1,59,56,skin,4)
  head=at(cx,cy,shape)+cut('features',mask)
  if(!veil)head+=at(cx,cy,path(hair===1?'M-60 -46Q-8 -55 43 -57Q6 -19 -60 -22Z':'M-60 -44Q0 -65 58 -42L54 -23L27 -30L22 -43L20 -28H-19L-16 -38L-26 -26L-58 -17Z',brown,3))
 }
 // Hide the original pin only when replacing the head accessory.
 if(hairSame&&!sameExtra&&!id){
  if(base===2)head+=path('M77 51Q120 -16 169 50Q125 38 77 51','url(#brown)',0)
  head+=at(cx-54,cy-56,path('M-27 -12Q-4 -49 25 -17L20 20Q-5 31 -28 18Z','url(#brown)',0))
 }
 if(id===2&&extra!==2){
  // Dad's glasses are painted into the original portrait.
  head+=at(cx,cy,oval(-26,0,23,24,skin)+oval(26,0,23,24,skin)+path('M-62 -5L56 -8V3H-62Z',skin,0)+[-26,26].map(x=>oval(x,0,8,12,'#250e09')).join(''))
 }
 if(!sameExtra||!hairSame){
  let ornament=''
  if(extra===1)ornament=path('M-54 -80L-46 -65L-30 -62L-42 -50L-40 -34L-55 -41L-70 -35L-67 -52L-78 -63L-61 -66Z','#ffdc2e',4)
  if(extra===2&&id!==2)ornament=oval(-29,0,24,24,'none',5)+oval(29,0,24,24,'none',5)+path('M-5 0Q0 -5 5 0','none',5)
  if(extra===3)ornament=path('M-47 -52Q-89 -93 -77 -33L-47 -44Q-9 -19 -19 -70Z','#ff7796',4)+oval(-48,-50,9,10,'#ffdf69',3)
  if(extra===4)ornament=path('M-42 -66L-48 -94L-21 -79L-6 -104L12 -79L40 -94L33 -66Z','#ffcf49',4)+oval(-5,-82,7,10,'#c376d9',3)
  head+=at(cx,cy,ornament)
 }
 const waist=[270,272,263,278,300,306][base]
 const collar=[174,174,189,174,169,162][base]
 
 function armEdge(i,end){
  const [width]=patterns[i]
  const [x,y,z]=[[50,300,190],[52,300,189],[49,305,192],[50,310,172],[55,310,180],[49,326,178]][i]
  return 'V'+y+'H'+z+'V'+end+'H'+x+'V'+y+'H0Z'
 }
 let body=''
 // Clothing layers use the same waist and neckline as the full-body sprite.
 const sameTop=top===original[2],sameBottom=bottom===original[3]
 const shoesAt=sameBottom?foot:h-51
 const socksAt=sameBottom?sock:h-83
 const width=id===1?26:id===2?35:base===3?20:30
 const shoe=path('M-26 14Q-24 -9 -3 0Q23 -8 27 16L30 37Q28 52 -3 51Q-35 51 -30 31Z','url(#shoe)',4)+path('M-30 32Q0 24 30 32L29 43Q0 59 -30 43Z','#fff9ec',2)+path('M-16 12Q0 6 16 12M-16 20Q0 14 16 20','none',2)
 let legs=''
 for(const [i,x] of [l,r].entries()){
  const dy=phase===-1?0:(phase===i?3:-3)
  const y=shoesAt+dy
  const start=sameBottom?socksAt-5:waist-4
  let leg=path('M-20 '+start+'H20V'+(y+13)+'H-20Z',skin,4)
  if(socks)leg+=path('M-21 '+socksAt+'q21 7 42 0V'+(y+9)+'H-21Z',['','#fff9ed','#ffa5c0','#6cabdf'][socks],3)
  if(socks===2)leg+=path('M-20 '+(socksAt+8)+'q20 6 40 0v5h-40Z','#fff',0)
  if(sameBottom&&socks===original[4])leg=''
  legs+=at(x,0,leg)+group('translate('+x+' '+y+') scale('+width/30+' '+(h-shoesAt-2)/52+')',shoe)
 }
 if(sameBottom){
  const stop=sameFeet?h:socks===original[4]?foot+6:sock+2
  const edge=sameTop?neck:'M0 '+(waist+55)+'H'+(w/2-72)+'L'+(w/2-60)+' '+waist+'h120l12 55H'+w
  body=cut('torso',edge+'V'+stop+'H0Z')
  if(hairSame&&sameExtra&&sameTop){head='';body=cut('upper','M0 0H'+w+'V'+stop+'H0Z')}
  if(!sameFeet)body+=legs
 }else{
  body=legs
  const color=['#f96670','#497aaf','#975e4b','#ffe7bb','#3b9580','#abebce','#c598eb','#343d6a'][bottom]
  defs+=gradient('lower',color,['#d63646','#244877','#653628','#f4ba77','#216058','#70bd95','#9363cc','#181e40'][bottom])
  if([0,3,5,6].includes(bottom)){
   const end=bottom===0?waist+67:shoesAt+6
   const span=bottom===6?105:79
   let skirt=path('M-54 '+(waist-18)+'H54L'+span+' '+end+'Q0 '+(end+22)+' '+(-span)+' '+end+'Z','url(#lower)',4)
   skirt+=path('M'+(-span+5)+' '+(end-10)+'Q0 '+(end+10)+' '+(span-5)+' '+(end-10),'none',2)
   if(bottom!==0)for(const x of [-47,0,47])skirt+=oval(x,end-32,11,11,'#ff9fa5')+oval(x,end-32,5,5,'#ffe472')
   body+=at(w/2,0,skirt)
  }else{
   const end=bottom===4?waist+61:shoesAt+3
   body+=at(w/2,0,path('M-55 '+(waist-16)+'H55L67 '+end+'H8L0 '+(waist+22)+'L-8 '+end+'H-67Z','url(#lower)',4))
  }
  if(sameTop)body+=cut('shirt',neck+armEdge(base,waist+5))
 }
 if(!sameTop){
  const src=[0,5,3,4,5,1,2,3][top]
  const [tw,th]=patterns[src],tn=patterns[src][8]
  const end=[286,290,270,282,321,310][src]
  const t=[174,174,189,174,169,162][src]
  const clip=tn+armEdge(src,end)
  defs+='<clipPath id="shirtMask"><path d="'+clip+'"/></clipPath>'
  const style=[2,4].includes(top)
  body+=group('translate(0 '+(collar-4)+') scale('+w/tw+' '+(waist+17-collar)/(end-t)+') translate(0 '+(-t)+')','<g clip-path="url(#shirtMask)"><image width="'+tw+'" height="'+th+'" xlink:href="'+sourceArt[src]+'"/></g>')
  body+=at(w/2,waist+12,path('M-58 -4Q0 -1 58 -4V3Q0 10 -58 3Z',top===5?'#67bd91':top===6?'#ab72ca':'#cc8c5f',3))
  if(style)body+=at(w/2,0,path('M-34 '+(collar+32)+'H34L47 '+(waist+11)+'H-47Z',top===2?'#64c7bf':'#648dcc',3)+oval(0,waist-25,7,7,'#fff0c0',2))
 }
 if(!hairSame||!sameTop){
  const join=id===1?189:collar+12
  const throat=at(w/2,join,path('M-20 -68H20V-11Q0 8 -20 -11Z',skin,4))
  const bridge=at(w/2,join-2,path('M-72 1Q-53 -42 0 -44Q55 -44 61 1Q0 35 -72 1Z',id===1?'#fff2cd':'#ffecbe',2))
  body+=(id===1&&!veil?bridge:'')+throat
 }
 if(sameClothes&&sameFeet&&hairSame&&sameExtra){
  head='';body='<use xlink:href="#base"/>'
 }
 let purse=''
 if(bag){
  purse=path(bag===2?'M150 303Q175 230 204 303':'M76 178L185 303','none',7)
  purse+=path('M141 291H207L213 338Q182 351 137 338Z',['','#db9455','#ffdc90','#ff82a5'][bag],4)+oval(175,310,9,9,'#ffdb75',3)
 }
 const view=['0 0 '+w+' '+h,'0 0 '+w+' 205','0 0 '+w+' 205','0 '+(collar+10)+' '+w+' 113','0 '+waist+' '+w+' 125','27 '+(socksAt-5)+' 173 85','25 '+(shoesAt-8)+' 176 65','125 255 100 100','0 0 '+w+' 181'][slot]
 const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'+(slot?'':' width="'+w+'" height="'+h+'"')+' viewBox="'+view+'"><defs>'+defs+'</defs>'+bodyWrap(body+head+purse)+'</svg>'
 function bodyWrap(content){return '<g stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+content+'</g>'}
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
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
 select(model);kamera()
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
 const panel=document.createElement('div')
 panel.id='closet';$('main').append(panel)
 // panel duduk luar scene (supaya kamera telefon menegak tak heret dia), tapi guna kawalan heret yang sama
 for(const n of ['onpointerdown','onpointermove','onpointerup','onpointercancel'])panel[n]=scene[n]
 refreshCloset()
}
