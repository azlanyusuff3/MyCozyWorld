'use strict'
/* Semua watak bergerak melalui satu tempat ni.
   Helaian art (art/jalan_*.webp, 5 x 2: 4 langkah + berdiri; baris 0 depan, baris 1 belakang) dipakai bila ada dalam art/senarai.js.
   Selagi belum ada, guna gambar lama: Lia dua langkah, Ibu dan Ayah angkat kaki kiri/kanan. */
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
 for(let n=0;n<4;n++)daftar('lia_'+n,async()=>{
  const [d,a,b]=await Promise.all([portrait(n),'walk'+n+'.webp','rest'+n+'.webp'].map(muatGambar)),c=i=>kepingan(i.width,i.height,q=>q.drawImage(i,0,0)),A=c(a),B=c(b)
  return {t:d.height,depan:[A,B,A,B],belakang:null,diri:c(d),diriB:null}
 })
 daftar('ibu_0',async()=>angkatKaki(await muatGambar('p3.webp'),455,117,13))
 daftar('ayah_0',async()=>angkatKaki(await muatGambar('p4.webp'),330,113,20))
 for(const id of [0,1,2])for(const s of SET[id])if(!RANGKA[s.art]&&ada('jalan_'+s.art)&&!/_0$|^lia_[0-3]$/.test(s.art))daftar(s.art)
 for(const n of ['abu','senah','aina'])daftar(n,async()=>dariHelaian(await muatGambar('bandar/jalan_'+n+'.webp')))
 if(ada('jalan_oyen'))daftar('oyen')
 await Promise.all(kerja)
}
const urlRangka=new Map()
const url=c=>{if(!urlRangka.has(c))urlRangka.set(c,c.toDataURL());return urlRangka.get(c)}
function setPakai(id){const s=SET[id][id?state.baju[id]:state.outfit];return s&&RANGKA[s.art]?s:SET[id][0]}
function avatar(id,fasa=-1){
 if(id===3)return RANGKA.oyen?url(fasa<0?RANGKA.oyen.diri:RANGKA.oyen.depan[fasa]):'p5.webp'
 const r=RANGKA[setPakai(id).art]
 if(!r)return ['p0.webp','p3.webp','p4.webp'][id]
 return url(fasa<0?r.diri:r.depan[fasa])
}
