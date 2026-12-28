'use strict'
/* Semua watak bergerak melalui satu tempat ni.
   Helaian art (art/jalan_*.webp, 5 x 2: 4 langkah + berdiri; baris 0 depan, baris 1 belakang) dipakai bila ada dalam art/senarai.js.
   Lia = patung.js (baju boleh dicampur). Selagi art lain belum ada, Ibu dan Ayah angkat kaki kiri/kanan. */
const RANGKA={} // nama -> {t: tinggi badan (px), depan:[4], belakang:[4]|null, diri, diriB}
const muatGambar=u=>new Promise((ok,x)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=x;i.src=u})
function kepingan(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingQuality='high';f(q);return c}
function dariHelaian(i,L=5,badan=.96){
 const w=i.width/L,h=i.height/2,k=(b,c)=>kepingan(w,h,q=>q.drawImage(i,c*w,b*h,w,h,0,0,w,h)),r=b=>[0,1,2,3].map(c=>k(b,c))
 return {t:h*badan,depan:r(0),belakang:r(1),diri:k(0,4),diriB:k(1,4)}
}
// langkah sementara untuk gambar yang hanya ada pose berdiri: sebelah kaki diangkat (pinggul y0, garis tengah x0)
function angkatKaki(i,y0,x0,naik){
 const w=i.width,h=i.height,satu=sisi=>kepingan(w,h,q=>{
  q.drawImage(i,0,0,w,y0+1,0,0,w,y0+1)
  for(const s of [0,1]){const x=s?x0:0,l=s?w-x0:x0;q.drawImage(i,x,y0,l,h-y0,x,y0,l,h-y0-(s===sisi?naik:0))}
 }),d=kepingan(w,h,q=>q.drawImage(i,0,0))
 return {t:h,depan:[satu(0),d,satu(1),d],belakang:null,diri:d,diriB:null}
}
async function siapkanWatak(){
 const ada=n=>ART.includes(n),kerja=[]
 const daftar=(nama,lama)=>kerja.push((ada('jalan_'+nama)?muatGambar('art/jalan_'+nama+'.webp').then(i=>dariHelaian(i)):lama()).then(r=>RANGKA[nama]=r))
 kerja.push(binaLia())
 daftar('ibu_0',async()=>angkatKaki(await muatGambar('p3.webp'),455,117,13))
 daftar('ayah_0',async()=>angkatKaki(await muatGambar('p4.webp'),330,113,20))
 for(const n of ['abu','senah','aina'])daftar(n,async()=>dariHelaian(await muatGambar('bandar/jalan_'+n+'.webp')))
 if(ada('jalan_oyen'))daftar('oyen')
 await Promise.all(kerja)
}
// Lia: 8 bingkai langkah depan dan belakang, dibina semula setiap kali baju ditukar
let giliranLia=0,tundaLia=0
// dalam almari: tunggu dia habis memilih dulu, supaya heret kekal lancar
const binaLiaNanti=()=>{clearTimeout(tundaLia);tundaLia=setTimeout(binaLia,700)}
async function binaLia(){
 clearTimeout(tundaLia);tundaLia=0
 const n=++giliranLia,pk={...state.pakai},k=.5,depan=[],belakang=[]
 await muatLook(pk)
 const diri=kanvasLia(pk,{},.75),kecil=o=>{const c=kanvasLia(pk,o,k);return c}
 const diriK=kecil({}),diriB=kecil({blk:1})
 for(let i=0;i<8;i++){depan.push(kecil({fasa:i/8}));belakang.push(kecil({fasa:i/8,blk:1}));await new Promise(r=>setTimeout(r))
  if(n!==giliranLia)return}
 if(RANGKA.lia)for(const c of [...RANGKA.lia.depan,RANGKA.lia.besar])urlRangka.delete(c)
 RANGKA.lia={t:973*k,depan,belakang,diri:diriK,diriB,besar:diri}
}
const urlRangka=new Map()
const url=c=>{if(!urlRangka.has(c))urlRangka.set(c,c.toDataURL());return urlRangka.get(c)}
const setPakai=id=>({art:['lia','ibu_0','ayah_0'][id]})
function avatar(id,fasa=-1){
 if(id===3)return RANGKA.oyen?url(fasa<0?RANGKA.oyen.diri:RANGKA.oyen.depan[fasa%4]):'p5.webp'
 const r=RANGKA[setPakai(id).art]
 if(!r)return ['p5.webp','p3.webp','p4.webp'][id]
 return url(fasa<0?r.besar||r.diri:r.depan[fasa%r.depan.length])
}
// muka bulat untuk butang keluarga dan sembang: [tengah x, atas y, lebar] ikut pecahan lebar bingkai
const mukaCache=new Map()
function mukaKecil(id){
 const r=id===3?RANGKA.oyen:RANGKA[setPakai(id).art];if(!r)return avatar(id)
 const c=r.besar||r.diri
 if(!mukaCache.has(c)){
  if(mukaCache.size>8)mukaCache.clear()
  const [x,y,l]=[[.5,.1,.5],[.5,0,.56],[.5,0,.56],[.5,0,.84]][id],s=c.width*l
  mukaCache.set(c,kepingan(s,s,q=>q.drawImage(c,c.width*x-s/2,c.width*y,s,s,0,0,s,s)).toDataURL())
 }
 return mukaCache.get(c)
}
