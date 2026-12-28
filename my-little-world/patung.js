'use strict'
/* Lia = patung kertas yang dilukis (art/lia/, dipotong oleh alat/patung.py).
   Badan dan setiap barang berkongsi satu ruang (KEPING dalam art/lia/data.js), jadi semua kombinasi muat;
   lengan dan kaki berpusing pada sendi supaya dia boleh melangkah dengan apa-apa baju. */
const LW=640,LH=1112,PX=64,PY=128,KEPALA=1.24 // kanvas, asal ruang patung, dan kepala dibesarkan supaya jelas bila kecil
const SLOT={rambut:['💇','Rambut'],kepala:['👒','Topi dan tudung'],hiasan:['🎀','Hiasan'],gaun:['👗','Gaun'],baju:['👕','Baju'],bawah:['👖','Seluar dan skirt'],luar:['🧥','Jaket'],kasut:['👟','Kasut'],beg:['👜','Beg']}
// h = harga di butik; 0 = memang ada dari mula; tiada h = hadiah cerita
const BAJU={
 bob:{s:'rambut',n:'Bob',h:0},pendek:{s:'rambut',n:'Pendek',h:0},panjang:{s:'rambut',n:'Panjang',h:4},tocang:{s:'rambut',n:'Tocang dua',h:4},ekor:{s:'rambut',n:'Ekor kuda',h:4},sanggul:{s:'rambut',n:'Sanggul dua',h:5},ikal:{s:'rambut',n:'Ikal',h:5},kerinting:{s:'rambut',n:'Kerinting',h:5},tocangsisi:{s:'rambut',n:'Tocang sisi',h:5},
 mahkota:{s:'kepala',n:'Mahkota'},jerami:{s:'kepala',n:'Topi jerami',h:6},beret:{s:'kepala',n:'Beret merah',h:5},kucingt:{s:'kepala',n:'Cekak kucing',h:5},tudungmint:{s:'kepala',n:'Tudung mint',h:5,tudung:'#b9d8bb'},tudungros:{s:'kepala',n:'Tudung ros',h:5,tudung:'#f3a3a5'},tudungkuning:{s:'kepala',n:'Tudung kuning',h:5,tudung:'#fbdc92'},
 bintang:{s:'hiasan',n:'Klip bintang',h:0},reben:{s:'hiasan',n:'Reben',h:3},bunga:{s:'hiasan',n:'Bunga raya',h:3},kacamata:{s:'hiasan',n:'Kaca mata',h:4},
 pinafor:{s:'gaun',n:'Pinafor',h:0},kurungbunga:{s:'gaun',n:'Bunga Raya',h:5},puteri:{s:'gaun',n:'Puteri Ungu'},polka:{s:'gaun',n:'Gaun polka',h:8},tembikai:{s:'gaun',n:'Gaun tembikai',h:8},pijama:{s:'gaun',n:'Pijama bintang',h:6},gaunhijau:{s:'gaun',n:'Gaun zamrud',h:14},uniform:{s:'gaun',n:'Uniform sekolah',h:7},dungaree:{s:'gaun',n:'Dungaree',h:8},
 kemeja:{s:'baju',n:'Baju bintang',h:0},bajusukan:{s:'baju',n:'Baju sukan'},jalur:{s:'baju',n:'Jalur biru',h:4},pelaut:{s:'baju',n:'Pelaut',h:5},hati:{s:'baju',n:'Baju hati',h:4},oyen:{s:'baju',n:'Baju Oyen',h:6},kurungbiru:{s:'baju',n:'Kurung biru',h:6},kebaya:{s:'baju',n:'Kebaya hijau',h:8},blaus:{s:'baju',n:'Blaus renda',h:6},sweater:{s:'baju',n:'Sweater ungu',h:6},hoodie:{s:'baju',n:'Hoodie',h:6},petak:{s:'baju',n:'Kemeja petak',h:5},
 jeans:{s:'bawah',n:'Jeans',h:0},seluarsukan:{s:'bawah',n:'Seluar sukan'},oren:{s:'bawah',n:'Seluar pendek',h:3},ungu:{s:'bawah',n:'Seluar ungu',h:4},kargo:{s:'bawah',n:'Seluar kargo',h:6},denimpendek:{s:'bawah',n:'Denim pendek',h:4},skirtkoral:{s:'bawah',n:'Skirt koral',h:3},skirtpetak:{s:'bawah',n:'Skirt petak',h:4},tutu:{s:'bawah',n:'Tutu',h:7},kain:{s:'bawah',n:'Kain batik',h:6},kainbiru:{s:'bawah',n:'Kain biru',h:5},skirttingkat:{s:'bawah',n:'Skirt tingkat',h:6},
 denim:{s:'luar',n:'Jaket denim',h:8},kardigan:{s:'luar',n:'Kardigan',h:6},bajuhujan:{s:'luar',n:'Baju hujan',h:9},bomber:{s:'luar',n:'Bomber ros',h:9},vest:{s:'luar',n:'Vest kait',h:6},renda:{s:'luar',n:'Kardigan renda',h:8},
 kuning:{s:'kasut',n:'Kasut kuning',h:0},putih:{s:'kasut',n:'Sneaker putih',h:0},merah:{s:'kasut',n:'Sneaker merah',h:4},ballet:{s:'kasut',n:'Kasut ballet',h:4},selipar:{s:'kasut',n:'Selipar arnab',h:5},but:{s:'kasut',n:'But hujan',h:5},
 sling:{s:'beg',n:'Beg sling',h:4},galas:{s:'beg',n:'Beg galas',h:6},kucing:{s:'beg',n:'Beg kucing',h:7},bakul:{s:'beg',n:'Bakul',h:5}
}
const WARNA_RAMBUT={coklat:'#7a4726',hitam:'#2e2328',perang:'#d9a24a',merah:'#b0452c',ungu:'#8d63c0'}
const ASAL=Object.keys(BAJU).filter(id=>BAJU[id].h===0)
const asalPakai=()=>({rambut:'bob',warna:'coklat',kepala:null,hiasan:'bintang',gaun:'pinafor',baju:null,bawah:null,luar:null,kasut:'kuning',beg:null})
const slotLukis=['hiasan','kepala','beg','luar','gaun','baju','bawah','kasut'] // atas ke bawah, untuk cari apa di bawah jari

/* ---- muat gambar bila perlu ---- */
const IMG={},DASAR=['tangan','kulit_tangan','badan','leher','kepala','kaki','kulit_kaki'],menunggu={}
const muatKeping=n=>IMG[n]?Promise.resolve():menunggu[n]||(menunggu[n]=muatGambar('art/lia/'+n+'.webp').then(i=>{IMG[n]=i;delete menunggu[n]},e=>{delete menunggu[n];throw e}))
const muatBarang=id=>Promise.all([muatKeping(id),KEPING[id].l&&muatKeping(id+'_l')])
const muatLook=pk=>Promise.all([...DASAR.map(muatKeping),...Object.keys(SLOT).map(s=>pk[s]&&muatBarang(pk[s]))])

/* ---- warna rambut: guna kilauan lukisan asal ---- */
const cacheWarna=new Map()
function rambutWarna(id,w){
 if(w==='coklat'||!WARNA_RAMBUT[w])return IMG[id]
 const k=id+w
 if(!cacheWarna.has(k)){
  if(cacheWarna.size>12)cacheWarna.clear()
  const i=IMG[id]
  cacheWarna.set(k,kepingan(i.width,i.height,q=>{
   const isi=(m,c)=>{q.globalCompositeOperation=m;q.fillStyle=c;q.fillRect(0,0,i.width,i.height)}
   q.drawImage(i,0,0)
   if(w==='hitam'){isi('saturation','#808080');isi('multiply','#7d6c78')}
   else{isi('color',{perang:'#d79a4e',merah:'#b5482f',ungu:'#8f66bd'}[w]);if(w==='perang')isi('screen','#5a452c')}
   q.globalCompositeOperation='destination-in';q.drawImage(i,0,0)
  }))
 }
 return cacheWarna.get(k)
}

/* ---- lukis satu pose. o.fasa 0..1 = berjalan; o.blk = belakang; o.tidur; o.hanya = barang ini sahaja; k = skala ---- */
function kanvasLia(pk,o={},k=1){
 const g=document.createElement('canvas');g.width=Math.round(LW*k);g.height=Math.round(LH*k)
 const q=g.getContext('2d');q.imageSmoothingQuality='high';q.setTransform(k,0,0,k,PX*k,PY*k)
 const jln=o.fasa!==undefined,a=jln?Math.sin(o.fasa*Math.PI*2):0,b=jln?Math.cos(o.fasa*Math.PI*2):0,h=o.hanya
 const ada=s=>pk[s]&&IMG[pk[s]]&&(!h||h===pk[s])?pk[s]:null
 const L=(n,kt,im)=>{const i=im||IMG[n],[x,y,w,t]=kt||KEPING[n];if(i)q.drawImage(i,x,y,w,t)}
 const kotak=(x,y,w,t,f)=>{q.save();q.beginPath();q.rect(x,y,w,t);q.clip();f();q.restore()}
 const pusing=(x,y,d,dy,f)=>{q.save();q.translate(x,y+dy);q.rotate(d*Math.PI/180);q.translate(-x,-y);f();q.restore()}
 const gaun=ada('gaun'),baju=ada('baju'),bawah=ada('bawah'),luar=ada('luar'),kasut=ada('kasut'),beg=ada('beg'),kep=ada('kepala'),hias=ada('hiasan'),ram=ada('rambut')
 const celana=gaun&&KEPING[gaun].c?gaun:bawah&&KEPING[bawah].c?bawah:null,kain=gaun&&!celana?gaun:bawah&&!celana?bawah:null
 const labuh=kain&&KEPING[kain].b[1]+KEPING[kain].b[3]>860
 const tutupAtas=gaun||baju,tutupBawah=gaun||bawah,galas=beg==='galas',bimbit=beg==='kucing'||beg==='bakul'
 if(galas&&!o.blk)L(beg,KEPING[beg].b)
 // kaki
 // kaki dicondongkan dari pinggang (bukan dipusing) supaya seluar kekal bersambung; dasar tetap menutup celah di tengah
 const dasarSeluar=(n,kt,c)=>{kotak(-64,0,640,517,()=>L(n,kt));if(jln)kotak(222,510,68,c-510,()=>L(n,kt))}
 if(celana)dasarSeluar(celana,KEPING[celana].b,KEPING[celana].c-2)
 if(!h&&!tutupBawah)dasarSeluar('kaki',KEPING.kaki,588)
 const hayun=(s,f)=>{const t=Math.tan(a*s*13*(labuh?.32:1)*Math.PI/180),v=1-(jln?Math.max(0,-b*s)*.045:0);q.save();q.transform(1,0,t,v,-t*515,515*(1-v));f();q.restore()}
 for(const s of [-1,1])hayun(s,()=>kotak(s<0?-64:256,jln?515:0,320,1100,()=>{
  if(!h){if(tutupBawah)kotak(0,0,512,kasut?(kasut==='but'?890:930):1100,()=>L('kulit_kaki'));else kotak(0,0,512,kasut?(kasut==='but'?890:930):1100,()=>L('kaki'))}
  if(kasut)L(kasut,KEPING[kasut].b)
  if(celana)L(celana,KEPING[celana].b)
 }))
 // bahagian atas gaun berseluar (di atas pinggang)
 const atasCelana=()=>kotak(-64,0,640,520,()=>L(celana,KEPING[celana].b))
 const goyang=f=>{q.save();q.transform(1,0,a*-.035,1,a*.035*480,0);f();q.restore()}
 if(bawah)celana===bawah?atasCelana():goyang(()=>L(bawah,KEPING[bawah].b))
 if(!h)L(tutupAtas?'leher':'badan')
 // tangan jatuh ke sisi semasa berjalan dan berhayun bergilir
 for(const s of [-1,1])pusing(256+s*72,305,jln?-s*-9+a*s*8:0,0,()=>kotak(s<0?-64:256,0,320,1100,()=>{
  if(!h)L(tutupAtas?'kulit_tangan':'tangan')
  for(const n of luar&&KEPING[luar].l?[luar]:[gaun,baju])if(n&&KEPING[n].l)L(n+'_l',KEPING[n].l)
  if(bimbit&&s>0)L(beg,KEPING[beg].b)
 }))
 if(gaun)celana===gaun?atasCelana():goyang(()=>L(gaun,KEPING[gaun].b))
 if(baju)L(baju,KEPING[baju].b)
 if(luar)L(luar,KEPING[luar].b)
 if(galas&&!o.blk&&!h)for(const s of [-1,1]){q.beginPath();q.moveTo(256+s*52,268);q.quadraticCurveTo(256+s*66,330,256+s*74,404);q.lineCap='round';q.strokeStyle='#3b5f86';q.lineWidth=20;q.stroke();q.strokeStyle='#6f9fd0';q.lineWidth=15;q.stroke()}
 if(beg==='sling'||(galas&&o.blk))L(beg,KEPING[beg].b)
 // kepala
 q.save();q.translate(256,262);q.rotate(a*.03);q.scale(KEPALA,KEPALA);q.translate(-256,-262)
 const tud=kep&&BAJU[kep].tudung
 if(!h){
  if(!o.blk){
   L('kepala')
   if(o.tidur){
    for(const x of [220,292]){const r=q.createRadialGradient(x,170,8,x,170,31);r.addColorStop(0,'#f6cb98');r.addColorStop(.72,'#f6cb98');r.addColorStop(1,'#f6cb9800');q.fillStyle=r;q.beginPath();q.ellipse(x,170,31,27,0,0,7);q.fill();q.strokeStyle='#4b2a1a';q.lineWidth=4;q.lineCap='round';q.beginPath();q.arc(x,160,18,.5,Math.PI-.5);q.stroke()}
   }
  }
 }
 if(!tud&&ram)L(ram,KEPING[ram].b,rambutWarna(ram,pk.warna))
 if(tud)L(kep,KEPING[kep].b)
 if(o.blk&&!h){ // belakang kepala: tekstur ubun-ubun ditarik ke bawah menutup muka
  const n=tud?kep:ram,i=tud?IMG[n]:rambutWarna(n,pk.warna),[x,y,w]=KEPING[n].b,k=i.width/w,bw=tud?268:{panjang:300,ikal:290,kerinting:285}[ram]||236,atas=tud?20:Math.max(0,66-y)
  q.save();q.beginPath();q.moveTo(256,y+14);q.bezierCurveTo(166,y+14,170,150,176,bw-22);q.quadraticCurveTo(214,bw+8,256,bw);q.quadraticCurveTo(298,bw+8,336,bw-22);q.bezierCurveTo(342,150,346,y+14,256,y+14);q.clip()
  q.drawImage(i,(186-x)*k,atas*k,140*k,(tud?26:36)*k,166,y+8,180,bw-y+6);q.restore()
 }
 if(hias&&!(o.blk&&hias==='kacamata')&&!(kep&&hias!=='kacamata'&&!h&&(tud||kep==='jerami'||kep==='beret')))L(hias,KEPING[hias].b)
 if(kep&&!tud)L(kep,KEPING[kep].b)
 q.restore()
 return g
}
const gambarLook=(pk,o,k=.5)=>muatLook(pk).then(()=>kanvasLia(pk,o,k).toDataURL())
