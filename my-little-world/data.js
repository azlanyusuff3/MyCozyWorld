'use strict'
// Semua isi yang senang ditambah: tempat, barang, jiran, peta bandar. Ayat sembang ada dalam sembang.js
const BARANG={
 bunga:{ikon:'🌺',nama:'Bunga raya'},
 ikan:{ikon:'🐟',nama:'Ikan'},
 karipap:{ikon:'🥟',nama:'Karipap',harga:3},
 aiskrim:{ikon:'🍦',nama:'Aiskrim',harga:2},
 kek:{ikon:'🧁',nama:'Kek cawan',harga:4}
}
const PETA=20, UBIN=[88,44] // saiz peta (petak) dan saiz satu petak isometrik
// x,y = petak atas; w ke kanan bawah, h ke kiri bawah. l = lebar lukisan. ke = apa jadi bila diketik
const BANGUNAN=[
 {id:'rumah',art:'rumah_1',x:3,y:3,w:2,h:2,l:160,nama:'Rumah Lia',ke:'home'},
 {id:'mall',art:ART.includes('mall')?'mall':'kedai',x:9.5,y:2,w:2.2,h:2,l:176,nama:'Mall',ke:'mall'},
 {id:'warung',art:'warung',x:13.4,y:7,w:2.2,h:2.4,l:172,nama:'Warung Senah',ke:'warung'},
 {id:'sekolah',art:'sekolah',x:8.8,y:13.6,w:5.2,h:1.7,l:330,nama:'Sekolah',ke:'school'},
 {id:'surau',art:'surau',x:2.6,y:13,w:2.6,h:2.5,l:192,nama:'Surau'},
 {id:'rAbu',art:'rumah_abu',x:3,y:8,w:2,h:2,l:152,nama:'Rumah Pak Abu'},
 {id:'rSenah',art:'rumah_senah',x:14,y:2,w:2,h:2,l:154,nama:'Rumah Mak Cik Senah'}
]
for(const b of BANGUNAN)b.pintu=[b.x+b.w*(b.id==='sekolah'?.38:.32),b.y+b.h+.4]
const LALUAN=[
 [[3.6,5.6],[7.4,5.6],[7.8,6.2],[7.8,16.2],[10.8,16.2]],
 [[7.8,5.6],[8.3,4.6],[10.2,4.5],[14.6,4.6]],
 [[7.8,10],[14.1,10],[17.4,10]],[[3.6,10.6],[7.8,10.6]],[[3.5,16.2],[7.8,16.2]]
]
const TINGGI_POKOK={kelapa:112,rimbun:106,pisang:84,semak:36}
const POKOK=[
 ['kelapa',1.4,1.8],['rimbun',6.8,2],['pisang',8,1.2],['rimbun',12.6,1],['kelapa',17.2,1.4],['rimbun',1.5,6.6],['pisang',1.2,11.6],
 ['kelapa',1.6,17.6],['rimbun',6.4,18],['kelapa',14.8,18.4],['rimbun',16.4,15.4],['kelapa',16.8,6],['rimbun',10.6,7],['pisang',11.8,11.6],['rimbun',5.6,12],
 ['semak',5.6,7],['semak',6.2,4.4],['semak',9.2,8.8],['semak',12.6,5.6],['semak',9.4,11.6],['semak',6.4,14.8],['semak',15.6,12.2],['semak',2.2,12],['semak',10,18.4],['semak',16.6,3.6],['semak',12.4,17.8]
]
const TEBING=17.9, alun=y=>.28*Math.sin(y*.9)+.12*Math.sin(y*2.3), air=(x,y)=>x>TEBING+alun(y)
// jadual: [minit mula, x, y]. Mak dan Ayah hanya ada kat luar sampai senja
const ORANG={
 ibu:{nama:'Ibu',panggil:'Ibu',suka:'bunga',jadual:[[0,5.6,6.2],[600,11.6,4.7],[840,12.6,10.2],[1080,5.4,5.9]]},
 ayah:{nama:'Ayah',panggil:'Ayah',suka:'karipap',jadual:[[0,6.9,5],[570,8.6,12],[900,16.9,10.2],[1110,6.6,5]]},
 senah:{nama:'Mak Cik Senah',panggil:'Mak cik',suka:'bunga',jadual:[[0,13.2,10],[1170,14.9,4.7]]},
 abu:{nama:'Pak Abu',panggil:'Pak cik',suka:'ikan',jadual:[[0,5,10.8],[660,12.6,10.8],[960,16.9,11.6],[1170,4.2,10.8]]},
 aina:{nama:'Cikgu Aina',panggil:'Cikgu',suka:'kek',jadual:[[0,10.2,16],[840,8.4,8.6],[1080,9.6,16]]}
}
// Set baju penuh. art = nama helaian jalan_<art>. Set baru muncul sendiri bila art dia dah ada; harga = beli guna syiling
const SET=[
 [{art:'lia_0',nama:'Pinafor'},{art:'lia_1',nama:'Bunga Raya'},{art:'lia_2',nama:'Puteri Ungu'},{art:'lia_3',nama:'Baju sukan'},
  {art:'lia_4',nama:'Tudung kuning',harga:8},{art:'lia_5',nama:'Baju hujan',harga:10},{art:'lia_6',nama:'Pijama bintang',harga:6},{art:'lia_7',nama:'Jeans santai',harga:10}],
 [{art:'ibu_0',nama:'Kurung bunga'},{art:'ibu_1',nama:'Santai',harga:10},{art:'ibu_2',nama:'Kurung biru',harga:12}],
 [{art:'ayah_0',nama:'Harian'},{art:'ayah_1',nama:'Baju Melayu',harga:12},{art:'ayah_2',nama:'Kemeja petak',harga:10}]
]
