'use strict'
/* Lia = patung kertas bersendi. Badan dan setiap barang dilukis atas acuan yang sama (tengah x=0, kaki y=458),
   jadi semua kombinasi muat, dan kaki serta tangan boleh melangkah dengan apa-apa baju.
   Tambah barang: tambah satu baris dalam BAJU. */
const DAKWAT='#351811',KULIT='#ffc495',LW=300,LH=480
const P=(d,c,w=5,x='')=>'<path d="'+d+'" fill="'+c+'" stroke-width="'+w+'" '+x+'/>'
const E=(x,y,a,b,c,w=5,x2='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke-width="'+w+'" '+x2+'/>'
const TITIK=(l,r,c)=>l.map(([x,y])=>E(x,y,r,r,c,2.5)).join('')
const BUNGA=(x,y,s,c,t='#ffd95a')=>'<g transform="translate('+x+' '+y+') scale('+s+')" stroke="none">'+[0,72,144,216,288].map(a=>'<ellipse cy="-8" rx="6" ry="8.5" fill="'+c+'" transform="rotate('+a+')"/>').join('')+'<circle r="4.4" fill="'+t+'"/></g>'
const BINTANG=(x,y,s,c='#ffd21f',w=4)=>P('M0 -20L6 -7L20 -5L10 5L13 19L0 12L-13 19L-10 5L-20 -5L-6 -7Z',c,w/s,'transform="translate('+x+' '+y+') scale('+s+')"')
// corak kain
const CORAK={
 bunga:['#a9e6c0','<rect width="56" height="56" fill="#a9e6c0"/>'+BUNGA(15,16,1.05,'#ff7f9c')+BUNGA(43,44,.9,'#ffc93d','#fff')+'<path d="M36 12q8 -6 11 3q-8 5 -11 -3M10 44q8 -6 11 3q-8 5 -11 -3" fill="#3f9c6b"/>',56],
 bungabiru:['#5d86dd','<rect width="40" height="40" fill="#5d86dd"/>'+BUNGA(10,12,.7,'#fff')+BUNGA(30,31,.7,'#fff'),40],
 batik:['#8a4b8f','<rect width="44" height="44" fill="#8a4b8f"/>'+BUNGA(12,12,.85,'#ffb84d','#7a2f55')+BUNGA(33,33,.85,'#ff8fa8','#ffe27a')+'<path d="M30 8q8 2 6 10M6 32q8 2 6 10" fill="none" stroke="#ffd98a" stroke-width="2.4"/>',44],
 bintang:['#c9b8f2','<rect width="38" height="38" fill="#c9b8f2"/><g stroke="none">'+BINTANG(10,10,.3,'#fff3a0',0)+BINTANG(29,28,.3,'#fff3a0',0)+'</g>',38],
 jalur:['#fff','<rect width="20" height="20" fill="#fff"/><rect width="20" height="9" fill="#ff7b86"/>',20],
 jalurbiru:['#fff','<rect width="20" height="20" fill="#fff"/><rect width="20" height="8" fill="#5d9be0"/>',20],
 petak:['#f0655f','<rect width="26" height="26" fill="#f0655f"/><path d="M0 7H26M7 0V26" stroke="#a9323c" stroke-width="7" opacity=".6"/><path d="M0 19H26M19 0V26" stroke="#ffe0b0" stroke-width="2.4"/>',26],
 polka:['#ffb5c9','<rect width="28" height="28" fill="#ffb5c9"/><circle cx="7" cy="7" r="4.4" fill="#fff"/><circle cx="21" cy="21" r="4.4" fill="#fff"/>',28],
 tembikai:['#ff6f7d','<rect width="30" height="30" fill="#ff6f7d"/><path d="M8 5q4 6 0 8q-4 -2 0 -8M22 19q4 6 0 8q-4 -2 0 -8" fill="#4a2020"/>',30]
}
const warna=c=>CORAK[c]?'url(#k_'+c+')':c
// bentuk asas
const BADAN='M-33 186Q0 198 33 186L46 212L42 288Q0 299 -42 288L-46 212Z'
const lengan=(s,pj,c)=>P('M'+s*30+' 190Q'+s*52+' 192 '+s*(46+pj*.62)+' '+(208+pj*.72)+'L'+s*(24+pj*.62)+' '+(224+pj*.72)+'Q'+s*38+' 226 '+s*34+' 216Z',warna(c))
const kakiSeluar=(s,hj,c,l=23)=>P('M'+(s*22-l)+' 278H'+(s*22+l)+'L'+(s*22+l+3)+' '+hj+'Q'+s*22+' '+(hj+8)+' '+(s*22-l-3)+' '+hj+'Z',warna(c))
const pinggul=c=>P('M-44 270Q0 280 44 270L47 306Q24 312 3 306L0 298L-3 306Q-24 312 -47 306Z',warna(c),5)+'<path d="M-40 300Q-24 308 -3 303L0 296L3 303Q24 308 40 300" fill="'+warna(c)+'" stroke="none"/>'
const kembang=(hj,l,c,y=268)=>P('M-41 '+y+'Q0 '+(y+11)+' 41 '+y+'Q'+(l*.78)+' '+(y+(hj-y)*.45)+' '+l+' '+hj+'Q0 '+(hj+24)+' '+-l+' '+hj+'Q'+(-l*.78)+' '+(y+(hj-y)*.45)+' -41 '+y+'Z',warna(c))
const kelim=(hj,l,c,w=6)=>'<path d="M'+(-l+4)+' '+(hj-9)+'Q0 '+(hj+14)+' '+(l-4)+' '+(hj-9)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
const kolar=c=>P('M-24 187L0 206L24 187L32 200L8 216L0 207L-8 216L-32 200Z',c,4)
const KASUT=(s,a,b,x='')=>P('M'+(s*22-21)+' 428Q'+(s*22-22)+' 409 '+s*22+' 411Q'+(s*22+22)+' 409 '+(s*22+22)+' 428L'+(s*22+27)+' 443Q'+(s*22+28)+' 458 '+s*22+' 458Q'+(s*22-28)+' 458 '+(s*22-26)+' 443Z',a)+P('M'+(s*22-26)+' 444Q'+s*22+' 437 '+(s*22+27)+' 444Q'+(s*22+27)+' 458 '+s*22+' 458Q'+(s*22-27)+' 458 '+(s*22-26)+' 444Z',b,4)+x
const TALI=s=>'<path d="M'+(s*22-12)+' 421Q'+s*22+' 415 '+(s*22+12)+' 421M'+(s*22-14)+' 430Q'+s*22+' 424 '+(s*22+14)+' 430" fill="none" stroke-width="3"/>'
const STOKIN=(s,y,c)=>P('M'+(s*22-16)+' '+y+'Q'+s*22+' '+(y+7)+' '+(s*22+16)+' '+y+'V424H'+(s*22-16)+'Z',warna(c),4.5)
/* Lapisan: kaki(s) dan lengan(s) ikut sendi; bawah, badan, luar di badan; kepala dan rambut di kepala. */
const but=(a,b)=>({kaki:s=>P('M'+(s*22-22)+' 376Q'+s*22+' 384 '+(s*22+22)+' 376L'+(s*22+21)+' 430H'+(s*22-21)+'Z',a)+KASUT(s,a,b)})
const atas=(c,pj,x='')=>({lengan:s=>lengan(s,pj,c),badan:P(BADAN,warna(c))+x})
const seluar=(c,hj,x='')=>({kaki:s=>kakiSeluar(s,hj,c)+(typeof x==='function'?x(s):''),bawah:pinggul(c)})
const skirt=(hj,l,c,x='')=>({bawah:kembang(hj,l,c)+x,sway:hj>350})
const kurung=(c,t,b=c)=>({lengan:s=>lengan(s,72,c),badan:kembang(408,56,b,300)+kelim(408,56,t)+P('M-33 186Q0 198 33 186L46 212L50 335Q0 354 -50 335L-46 212Z',warna(c))+'<path d="M-46 326Q0 345 46 326" fill="none" stroke="'+t+'" stroke-width="5"/>'+P('M-17 188Q0 208 17 188L4 196V222H-4V196Z',t,3.5),sway:true})
const tudung=(c,b)=>({tudung:true,kepala:P('M0 14C-66 12 -90 62 -84 112C-82 146 -74 166 -62 182Q-84 214 -58 232Q0 256 60 232Q84 212 62 182C74 166 82 146 84 112C90 62 66 12 0 14ZM0 52C44 52 60 84 57 112C54 146 30 160 0 160C-30 160 -54 146 -57 112C-60 84 -44 52 0 52Z',c,5,'fill-rule="evenodd"')+'<path d="M-60 176Q-8 206 58 178M-50 204Q4 226 44 200" fill="none" stroke="'+b+'" stroke-width="5"/>',belakang:P('M0 14C-66 12 -90 62 -84 112C-82 146 -74 166 -62 182Q-84 214 -58 232Q0 256 60 232Q84 212 62 182C74 166 82 146 84 112C90 62 66 12 0 14Z',c)+'<path d="M-58 168Q0 196 58 168" fill="none" stroke="'+b+'" stroke-width="5"/>'})
const SLOT={rambut:['💇','Rambut'],kepala:['👒','Kepala'],gaun:['👗','Gaun'],baju:['👕','Baju'],bawah:['👖','Bawah'],luar:['🧥','Luar'],kasut:['👟','Kasut'],beg:['👜','Beg']}
const BAJU={
 // gaun penuh
 pinafor:{s:'gaun',n:'Pinafor',lengan:s=>lengan(s,24,'#fff'),badan:P(BADAN,'#fff')+P('M-29 218H29L42 268L66 338Q0 360 -66 338L-42 268Z','#f4606a')+P('M-28 220L-32 190M28 220L32 190','none',13)+'<path d="M-28 220L-32 190M28 220L32 190" stroke="#f4606a" stroke-width="7"/>'+E(-26,224,6,6,'#ffd21f',3)+E(26,224,6,6,'#ffd21f',3)+P('M-23 272H23V292Q23 306 0 306Q-23 306 -23 292Z','#f4606a',3.5)},
 kurungbunga:{s:'gaun',n:'Bunga Raya',h:5,...kurung('bunga','#ffb52e')},
 puteri:{s:'gaun',n:'Puteri Ungu',lengan:s=>P('M'+s*28+' 190Q'+s*62+' 184 '+s*66+' 212Q'+s*60+' 230 '+s*38+' 222Z','#c39bea')+'',badan:P(BADAN,'#c39bea')+kembang(400,92,'#c39bea',264)+P('M-41 268Q-70 320 -84 366Q-56 384 -42 362Q-22 386 0 362Q22 386 42 362Q56 384 84 366Q70 320 41 268Q0 280 -41 268Z','#dcc2f7',4)+kelim(400,92,'#fff6df',9)+P('M0 272L-28 258Q-32 274 -26 290ZM0 272L28 258Q32 274 26 290Z','#8f5fc9',4)+E(0,273,8,8,'#ffe9b8',3)+TITIK([[-50,340],[0,336],[50,340]],4,'#fff'),sway:true},
 pijama:{s:'gaun',n:'Pijama bintang',h:6,lengan:s=>lengan(s,72,'bintang'),kaki:s=>kakiSeluar(s,408,'bintang'),bawah:pinggul('bintang'),badan:P('M-33 186Q0 198 33 186L46 212L46 300Q0 312 -46 300L-46 212Z',warna('bintang'))+kolar('#fff')+TITIK([[0,236],[0,258],[0,280]],4,'#8f7ad6')},
 polka:{s:'gaun',n:'Gaun polka',h:8,lengan:s=>lengan(s,18,'polka'),badan:P(BADAN,warna('polka'))+kembang(338,74,'polka',264)+kelim(338,74,'#fff',7)+P('M-43 260Q0 272 43 260V276Q0 288 -43 276Z','#e8537c',4)+kolar('#fff')},
 tembikai:{s:'gaun',n:'Gaun tembikai',h:8,lengan:s=>lengan(s,18,'#fff'),badan:P(BADAN,'#fff')+P('M-30 214H30L41 266L72 336Q0 360 -72 336L-41 266Z',warna('tembikai'))+kelim(334,71,'#4fae5e',10)+P('M-30 216L-31 190M30 216L31 190','none',10)},
 // baju
 kemeja:{s:'baju',n:'Baju putih',h:0,...atas('#fff',24,BINTANG(0,242,.9,'#ffd21f',4))},
 bajusukan:{s:'baju',n:'Baju sukan',lengan:s=>lengan(s,24,'#ffcf1f')+'<path d="M'+s*34+' 194L'+s*58+' 220" stroke="#20386b" stroke-width="7"/>',badan:P(BADAN,'#ffcf1f')+P('M-22 187Q0 206 22 187L16 184Q0 196 -16 184Z','#20386b',3)+P('M14 222H32V236Q32 246 23 250Q14 246 14 236Z','#2f8f5b',3)},
 jalur:{s:'baju',n:'Jalur merah',h:4,...atas('jalur',60)},
 pelaut:{s:'baju',n:'Pelaut',h:5,...atas('jalurbiru',24,kolar('#3f6fc0')+P('M0 212L-18 204V226ZM0 212L18 204V226Z','#f4606a',3))},
 hati:{s:'baju',n:'Baju hati',h:4,...atas('#ffd3dc',24,P('M0 266Q-32 244 -20 226Q-8 216 0 232Q8 216 20 226Q32 244 0 266Z','#ec4f70',4))},
 oyen:{s:'baju',n:'Baju Oyen',h:6,...atas('#9be0d2',24,P('M-22 232L-20 216L-9 224Q0 221 9 224L20 216L22 232Q24 258 0 260Q-24 258 -22 232Z','#ffa94d',3.5)+E(-8,238,2.4,3.4,DAKWAT,0)+E(8,238,2.4,3.4,DAKWAT,0)+'<path d="M-5 247Q0 251 5 247" fill="none" stroke-width="2.6"/>')},
 kurungbiru:{s:'baju',n:'Kurung biru',h:6,lengan:s=>lengan(s,72,'bungabiru'),badan:P('M-33 186Q0 198 33 186L46 212L50 326Q0 344 -50 326L-46 212Z',warna('bungabiru'))+P('M-17 188Q0 208 17 188L4 196V222H-4V196Z','#fff',3.5),labuh:true},
 kebaya:{s:'baju',n:'Kebaya hijau',h:8,lengan:s=>lengan(s,66,'#62c3a4'),badan:P('M-33 186Q0 198 33 186L46 212L40 262L56 316Q30 330 0 306Q-30 330 -56 316L-40 262L-46 212Z','#62c3a4')+'<path d="M-22 190L0 224L22 190M0 224V304" fill="none" stroke="#fff1c4" stroke-width="6"/>'+TITIK([[0,234],[0,254],[0,274]],5,'#ffd21f'),labuh:true},
 // bawah
 jeans:{s:'bawah',n:'Jeans',h:0,...seluar('#4b7fc4',406,s=>'<path d="M'+(s*22-22)+' 392Q'+s*22+' 400 '+(s*22+22)+' 392" fill="none" stroke="#b9d6f7" stroke-width="5"/>')},
 seluarsukan:{s:'bawah',n:'Seluar sukan',...seluar('#263a6b',408,s=>'<path d="M'+(s*22+s*17)+' 290V404" stroke="#fff" stroke-width="5"/>')},
 pendek:{s:'bawah',n:'Seluar pendek',h:3,...seluar('#f2a65a',338)},
 ungu:{s:'bawah',n:'Seluar ungu',h:4,...seluar('#a98be0',408)},
 skirtkoral:{s:'bawah',n:'Skirt koral',h:3,...skirt(334,68,'#ff8577',kelim(334,68,'#ffe3b8'))},
 skirtpetak:{s:'bawah',n:'Skirt petak',h:4,...skirt(330,66,'petak','<path d="M-30 284L-40 336M0 282V346M30 284L40 336" fill="none" stroke-width="3"/>')},
 tutu:{s:'bawah',n:'Tutu',h:7,...skirt(338,88,'#ffc3d8',P('M-41 268Q-62 292 -74 314Q-50 330 -36 312Q-18 332 0 312Q18 332 36 312Q50 330 74 314Q62 292 41 268Q0 280 -41 268Z','#ffdfea',4))},
 kain:{s:'bawah',n:'Kain batik',h:6,...skirt(410,52,'batik',kelim(410,52,'#ffd98a'))},
 kainbiru:{s:'bawah',n:'Kain biru',h:4,...skirt(410,54,'bungabiru',kelim(410,54,'#fff'))},
 // luar
 denim:{s:'luar',n:'Jaket denim',h:8,lengan:s=>lengan(s,66,'#6d9bd8'),luar:[-1,1].map(s=>P('M'+s*33+' 186L'+s*46+' 212L'+s*45+' 282Q'+s*30+' 290 '+s*17+' 288L'+s*15+' 212L'+s*13+' 192Z','#6d9bd8')+P('M'+s*23+' 226H'+s*39+'V242H'+s*23+'Z','#8bb3e6',3)).join('')},
 kardigan:{s:'luar',n:'Kardigan',h:6,lengan:s=>lengan(s,66,'#ffd27a'),luar:[-1,1].map(s=>P('M'+s*33+' 186L'+s*46+' 212L'+s*48+' 302Q'+s*32+' 312 '+s*18+' 308L'+s*16+' 220L'+s*14+' 192Z','#ffd27a')+E(s*30,284,7,7,'#fff',3)).join('')},
 bajuhujan:{s:'luar',n:'Baju hujan',h:9,lengan:s=>lengan(s,68,'#ffe04a'),luar:P('M-33 186Q0 198 33 186L48 212L64 344Q0 366 -64 344L-48 212Z','#ffe04a')+'<path d="M0 200V354" stroke-width="3.5"/>'+TITIK([[10,228],[10,262],[10,296]],5,'#ff8577')+P('M-34 188Q0 222 34 188Q44 204 26 214Q0 230 -26 214Q-44 204 -34 188Z','#ffcf1f',4)},
 // kasut
 kuning:{s:'kasut',n:'Kasut kuning',h:0,kaki:s=>STOKIN(s,376,'#fff')+KASUT(s,'#ffcb1f','#fff6df',TALI(s))},
 putih:{s:'kasut',n:'Sneaker putih',h:0,kaki:s=>STOKIN(s,398,'#fff')+KASUT(s,'#fff','#d9e4f2',TALI(s))},
 merah:{s:'kasut',n:'Sneaker merah',h:4,kaki:s=>STOKIN(s,392,'jalur')+KASUT(s,'#ef5a5f','#fff',TALI(s))},
 ballet:{s:'kasut',n:'Kasut ballet',h:4,kaki:s=>P('M'+(s*22-23)+' 438Q'+s*22+' 446 '+(s*22+23)+' 438Q'+(s*22+30)+' 458 '+s*22+' 458Q'+(s*22-30)+' 458 '+(s*22-23)+' 438Z','#ff9dbb')+'<path d="M'+(s*22-17)+' 440L'+(s*22+16)+' 412M'+(s*22+17)+' 440L'+(s*22-16)+' 412" stroke="#ff9dbb" stroke-width="5"/>'},
 selipar:{s:'kasut',n:'Selipar arnab',h:5,kaki:s=>KASUT(s,'#fff','#ffe6ee',E(s*22-8,412,5,12,'#fff',4)+E(s*22+8,412,5,12,'#fff',4)+E(s*22-7,436,2.4,3,DAKWAT,0)+E(s*22+7,436,2.4,3,DAKWAT,0)+E(s*22,442,3,2.2,'#ff7f9c',0))},
 but:{s:'kasut',n:'But hujan',h:5,...but('#ee5a5f','#c93c48')},
 butcoklat:{s:'kasut',n:'But coklat',h:6,...but('#a9683f','#6d3c22')},
 // beg
 sling:{s:'beg',n:'Beg sling',h:4,beg:'<path d="M-30 192L44 292" stroke-width="10"/><path d="M-30 192L44 292" stroke="#ff8fae" stroke-width="5"/>'+P('M22 286H72L76 322Q48 332 18 322Z','#ff8fae')+P('M22 286H72L68 304Q47 312 26 304Z','#ffb7cb',4)+E(47,306,5,5,'#ffd21f',3)},
 galas:{s:'beg',n:'Beg galas',h:6,blkg:P('M-58 200Q-60 184 -40 184H40Q60 184 58 200L62 292Q60 306 0 306Q-60 306 -62 292Z','#5aa9e0'),beg:'<path d="M-32 190Q-40 230 -34 266M32 190Q40 230 34 266" fill="none" stroke-width="13"/><path d="M-32 190Q-40 230 -34 266M32 190Q40 230 34 266" fill="none" stroke="#5aa9e0" stroke-width="7"/>'},
 kucing:{s:'beg',n:'Beg kucing',h:7,beg:'<path d="M30 192L-46 290" stroke-width="10"/><path d="M30 192L-46 290" stroke="#d9772b" stroke-width="5"/>'+P('M-76 288L-72 268L-58 280H-38L-24 268L-20 288Q-18 324 -48 324Q-78 324 -76 288Z','#ffa94d')+E(-57,300,3,4,DAKWAT,0)+E(-39,300,3,4,DAKWAT,0)+'<path d="M-52 309Q-48 313 -44 309" fill="none" stroke-width="3"/>'},
 // kepala
 bintang:{s:'kepala',n:'Klip bintang',h:0,kepala:BINTANG(-48,54,1.12)},
 reben:{s:'kepala',n:'Reben',h:3,kepala:P('M46 40Q20 14 18 40Q18 60 46 46Q74 66 78 44Q78 20 46 40Z','#ff6f91')+E(47,42,8,9,'#ffd0dc',4)},
 bunga:{s:'kepala',n:'Bunga raya',h:3,kepala:'<g transform="translate(-54 56)">'+[0,72,144,216,288].map(a=>'<ellipse cy="-13" rx="10" ry="14" fill="#f2455f" stroke-width="3.4" transform="rotate('+a+')"/>').join('')+E(0,0,6,6,'#ffd21f',3)+'</g>'},
 mahkota:{s:'kepala',n:'Mahkota',kepala:P('M-40 30L-48 -6L-22 10L0 -18L22 10L48 -6L40 30Q0 18 -40 30Z','#ffd21f')+E(0,8,7,9,'#b06fe0',3)+E(-28,16,4,4,'#ff7f9c',2.5)+E(28,16,4,4,'#ff7f9c',2.5)},
 jerami:{s:'kepala',n:'Topi jerami',h:6,kepala:P('M-56 34Q-54 -14 0 -14Q54 -14 56 34Z','#ffe1a0')+P('M-57 20Q0 34 57 20V36Q0 48 -57 36Z','#ff7f8f',4)+P('M-112 46Q-60 26 0 34Q60 26 112 46Q60 60 0 56Q-60 60 -112 46Z','#ffd985')},
 beret:{s:'kepala',n:'Beret merah',h:5,kepala:P('M-78 42Q-96 -2 -10 -8Q82 -12 80 34Q20 54 -78 42Z','#e5535e')+P('M-8 -8Q-6 -22 6 -20Q8 -14 2 -8Z','#e5535e',4)},
 kucingt:{s:'kepala',n:'Cekak kucing',h:5,kepala:'<path d="M-80 58Q0 -20 80 58" fill="none" stroke-width="13"/><path d="M-80 58Q0 -20 80 58" fill="none" stroke="#ffa94d" stroke-width="6"/>'+P('M-72 36L-72 -14L-32 12Z','#ffa94d')+P('M72 36L72 -14L32 12Z','#ffa94d')+P('M-62 20L-62 4L-46 13Z','#ffd3b0',0)+P('M62 20L62 4L46 13Z','#ffd3b0',0)},
 tudungmint:{s:'kepala',n:'Tudung mint',h:5,...tudung('#8ee3cd','#5cbfa6')},
 tudungros:{s:'kepala',n:'Tudung ros',h:5,...tudung('#ffb3c6','#ec88a2')},
 tudungkuning:{s:'kepala',n:'Tudung kuning',h:5,...tudung('#ffdc6b','#e8b532')},
 // rambut
 bob:{s:'rambut',n:'Bob',h:0,b:'M0 10C-84 8 -100 70 -96 112Q-98 148 -112 164Q-92 188 -58 178H58Q92 188 112 164Q98 148 96 112C100 70 84 8 0 10Z'},
 pendek:{s:'rambut',n:'Pendek',h:0,b:'M0 10C-76 8 -92 66 -86 112Q-86 138 -70 146H70Q86 138 86 112C92 66 76 8 0 10Z'},
 panjang:{s:'rambut',n:'Panjang',h:4,b:'M0 10C-84 8 -100 70 -96 120Q-96 200 -104 256Q-78 274 -50 258H50Q78 274 104 256Q96 200 96 120C100 70 84 8 0 10Z'},
 tocang:{s:'rambut',n:'Tocang dua',h:4,b:'M0 10C-76 8 -92 66 -86 112Q-84 140 -64 148H64Q84 140 86 112C92 66 76 8 0 10Z',x:[-1,1].map(s=>P('M'+s*82+' 74Q'+s*138+' 78 '+s*132+' 140Q'+s*128+' 178 '+s*100+' 186Q'+s*106+' 160 '+s*90+' 138Q'+s*78+' 106 '+s*82+' 74Z','H')+E(s*86,82,10,12,'#ff7f9c',4)).join('')},
 ekor:{s:'rambut',n:'Ekor kuda',h:4,b:'M0 10C-76 8 -92 66 -86 112Q-84 140 -64 148H64Q84 140 86 112C92 66 76 8 0 10Z',x:P('M54 24Q132 0 134 80Q136 144 106 170Q108 124 90 92Q70 60 54 24Z','H')+E(66,32,11,11,'#6cc7e8',4)},
 sanggul:{s:'rambut',n:'Sanggul dua',h:5,b:'M0 10C-76 8 -92 66 -86 112Q-84 140 -64 148H64Q84 140 86 112C92 66 76 8 0 10Z',x:[-1,1].map(s=>E(s*62,14,32,30,'H')+'<path d="M'+s*48+' 8Q'+s*64+' 0 '+s*76+' 16" fill="none" stroke-width="3.5"/>').join('')},
 kerinting:{s:'rambut',n:'Kerinting',h:5,b:'M0 6Q-30 -6 -48 14Q-80 14 -82 46Q-108 60 -98 88Q-120 108 -102 132Q-112 160 -84 170Q-66 190 -46 172H46Q66 190 84 170Q112 160 102 132Q120 108 98 88Q108 60 82 46Q80 14 48 14Q30 -6 0 6Z'}
}
const WARNA_RAMBUT={coklat:'#6b3426',hitam:'#33262e',perang:'#c98242',merah:'#b5452f',ungu:'#8a62c4'}
const ASAL=['pinafor','kemeja','jeans','kuning','putih','bintang','bob','pendek']
const asalPakai=()=>({rambut:'bob',warna:'coklat',kepala:'bintang',gaun:'pinafor',baju:null,bawah:null,luar:null,kasut:'kuning',beg:null})
const slotLukis=['rambut','kepala','beg','luar','gaun','baju','bawah','kasut']

/* svg satu pose. o.fasa 0..1 = berjalan; o.blk = pandang belakang; o.hanya = satu barang sahaja (untuk almari) */
function svgLia(pk,o={}){
 const jalan=o.fasa!==undefined,a=jalan?Math.sin(o.fasa*Math.PI*2):0,b=jalan?Math.cos(o.fasa*Math.PI*2):0,h=o.hanya
 const ada=k=>pk[k]&&(!h||h===pk[k])?BAJU[pk[k]]:null
 const B=slotLukis.filter(k=>k!=='rambut').map(ada).filter(Boolean),R=ada('rambut'),K=ada('kepala'),lp=n=>B.map(x=>x[n]||'').join('')
 const tud=pk.kepala&&BAJU[pk.kepala].tudung&&!h,wr=WARNA_RAMBUT[pk.warna]||WARNA_RAMBUT.coklat,sendi=(d,x,y,k)=>'<g transform="rotate('+d.toFixed(1)+' '+x+' '+y+')'+(k||'')+'">'
 const dasar=!h&&!pk.gaun,panjang=B.some(x=>x.sway)
 const kaki=s=>{ // kaki yang melangkah ke depan diangkat sedikit semasa hayun
  const ay=a*s*-21*(panjang?.5:1),naik=jalan?Math.max(0,-b*s)*13:0
  return '<g transform="translate(0 '+(-naik).toFixed(1)+')">'+sendi(ay,s*20,284)+(h?'':P('M'+(s*22-15)+' 276H'+(s*22+15)+'V426H'+(s*22-15)+'Z',KULIT)+P('M'+(s*22-15)+' 420H'+(s*22+15)+'L'+(s*22+20)+' 450Q'+s*22+' 462 '+(s*22-20)+' 450Z',KULIT))+['kasut','bawah','gaun'].map(k=>ada(k)?.kaki?.(s)||'').join('')+'</g></g>'
 }
 const lgn=s=>{
  const ay=jalan?s*17+a*s*17:0 // tangan jatuh ke sisi, hayun bergilir
  return sendi(ay,s*36,202)+(h?'':P('M'+s*30+' 192Q'+s*48+' 194 '+s*102+' 262Q'+s*116+' 270 '+s*108+' 286Q'+s*92+' 298 '+s*82+' 280L'+s*34+' 222Z',KULIT)+(dasar&&!pk.baju?lengan(s,20,'#fff'):''))+['baju','gaun','luar'].map(k=>ada(k)?.lengan?.(s)||'').join('')+'</g>'
 }
 const goyang=jalan?' transform="translate(0 270) skewX('+(a*-3).toFixed(1)+') translate(0 -270)"':''
 const bwh=ada('bawah'),bj=ada('baju'),gn=ada('gaun'),lr=ada('luar')
 let depan=''
 const mv=jalan?9:0
 if(!h&&!o.blk){
  depan=(tud?'':E(-74,116,13,15,KULIT)+E(74,116,13,15,KULIT))+E(0,106,72,64,KULIT,tud?0:5)
   +'<g transform="translate('+mv+' 0)">'+(o.tidur?'<path d="M-40 108Q-29 118 -18 108M18 108Q29 118 40 108" fill="none" stroke-width="5"/><path d="M-8 134Q0 141 8 134" fill="none" stroke-width="4"/>':E(-29,108,9.5,14,DAKWAT,0)+E(29,108,9.5,14,DAKWAT,0)+E(-26,102,3.4,4.6,'#fff',0)+E(32,102,3.4,4.6,'#fff',0))+E(-49,130,11,7.5,'#ff9c8d',0,'opacity=".75"')+E(49,130,11,7.5,'#ff9c8d',0,'opacity=".75"')
   +(o.tidur?'':P('M-14 129Q0 135 14 129Q12 151 0 151Q-12 151 -14 129Z','#c93445',4)+E(0,146,6.5,3.6,'#ff8d92',0))+'<path d="M-40 84Q-31 78 -22 83M22 83Q31 78 40 84" fill="none" stroke="'+wr+'" stroke-width="5"/></g>'
 }
 const rb=R?(h||!tud?P(R.b,wr)+(R.x||'').replace(/fill="H"/g,'fill="'+wr+'"'):''):''
 const poni=R&&(h||!tud)&&!o.blk?P('M-74 100C-80 44 -50 24 0 24C50 24 80 44 74 100Q66 88 62 70Q40 82 30 62Q8 84 -14 64Q-34 86 -56 74Q-64 88 -74 100Z',wr,h?5:4.5)+'<path d="M-44 44Q-20 32 12 34" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="8"/>':''
 const kp=K?(o.blk&&K.belakang?K.belakang:(o.blk&&!K.tudung&&(pk.kepala==='bintang'||pk.kepala==='bunga'||pk.kepala==='reben')&&!h?'':K.kepala)):''
 const senget=jalan?' transform="rotate('+(a*2.2).toFixed(1)+' 0 180)"':''
 const beg=ada('beg'),blkg=beg?.blkg||''
 // tertib: rambut belakang, beg galas, kaki, tangan, badan, luar, leher, kepala
 const isi=(o.blk?'':(blkg)+'<g'+senget+'>'+(h&&R?'':rb)+'</g>')
  +kaki(-1)+kaki(1)+(dasar&&!pk.bawah?pinggul('#aebfd6'):'')
  +(h?'':P(BADAN,'#fff'))
  +(h?'':P('M-15 164H15V190Q0 200 -15 190Z',KULIT,4))
  +'<g'+goyang+'>'+(bwh?.bawah||'')+(gn?.bawah||'')+'</g>'
  +lgn(-1)+lgn(1)+'<g'+(gn?goyang:'')+'>'+(gn?.badan||'')+'</g>'+(bj?.badan||'')+(lr?.luar||'')+(o.blk?blkg:beg?.beg||'')
  +'<g'+senget+'>'+(h?(R?rb+poni:''):o.blk?rb:depan+poni)+kp+'</g>'
 const def=Object.keys(CORAK).filter(k=>isi.includes('#k_'+k)).map(k=>'<pattern id="k_'+k+'" width="'+CORAK[k][2]+'" height="'+CORAK[k][2]+'" patternUnits="userSpaceOnUse">'+CORAK[k][1]+'</pattern>').join('')
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+LW+'" height="'+LH+'" viewBox="-150 -20 '+LW+' '+LH+'"><defs>'+def+'</defs><g stroke="'+DAKWAT+'" stroke-linejoin="round" stroke-linecap="round" fill="none">'+isi+'</g></svg>')
}
