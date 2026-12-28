'use strict'
/* Satu tegur = satu topik, habis kat situ. Dua topik sehari untuk setiap orang.
   Topik: [id, ayat, [[jawapan Lia, balasan, ingat?]...], bila?]
   Ayat bermula ^ = gembira, ~ = risau. ingat 'kunci=nilai' disimpan dan boleh dipakai mulai esok. */
const ingat=(k,v)=>state.ingat[k]&&state.ingat[k][1]<state.hari&&(!v||state.ingat[k][0]===v)
const TOPIK={
 ibu:[
  ['sarapan','Lia dah sarapan ke belum tu?',[['Dah, Ibu','^Bagus. Baru ada tenaga nak main.'],['Belum lapar','Nanti lapar, balik rumah. Kita masak sama-sama.']]],
  ['cita','Bila besar nanti, Lia nak jadi apa?',[['Doktor','^Wah. Nanti Ibu sakit, Lia yang rawat ya.','cita=doktor'],['Pelukis','^Patutlah dinding rumah kita penuh lukisan.','cita=pelukis'],['Tukang masak','^Kalau macam tu, malam ni Lia jadi pembantu Ibu.','cita=tukang masak']]],
  ['cita2',()=>'Ibu asyik teringat, Lia nak jadi '+state.ingat.cita[0]+', kan? Masih nak lagi?',[['Mestilah!','^Ibu sokong. Kita mula sikit-sikit dari sekarang.'],['Nak fikir balik','Boleh je. Tukar sepuluh kali pun tak apa.']],()=>ingat('cita')],
  ['bunga','Bunga raya kat tepi jalan tu dah kembang. Lia nampak?',[['Nampak! Cantik','^Kan? Petiklah sekuntum. Jangan habiskan semua ya.'],['Tak perasan','Cuba jalan perlahan sikit. Banyak benda cantik kita terlepas.']]],
  ['baju','Baju mana yang Lia paling suka sekarang?',[['Yang ada bunga','^Sama macam baju Ibu! Kita boleh pakai sedondon.'],['Yang senang nak lari','Haa, patutlah kasut Lia cepat haus.']]],
  ['tolong','~Aduh, banyak pula baju nak lipat hari ni.',[['Lia tolong!','^Alhamdulillah. Lia lipat stokin, Ibu lipat yang besar.'],['Ayah boleh tolong','^Haa, bagus idea tu. Jom kita panggil Ayah.']]],
  ['malam','Dah malam ni, sayang. Kejap lagi kita balik ya.',[['Lima minit lagi','Lima minit je tau. Ibu kira ni.'],['Jom balik','^Jom. Malam ni nak dengar cerita apa?']],()=>state.m>=1140]
 ],
 ayah:[
  ['basikal','Ayah ingat nak ajar Lia naik basikal roda dua. Berani tak?',[['Berani!','^Itu baru anak Ayah. Hujung minggu ni kita cuba.','basikal=berani'],['Takut jatuh','Ayah pegang belakang. Ayah takkan lepas sampai Lia kata lepas.','basikal=takut']]],
  ['basikal2',()=>state.ingat.basikal[0]==='takut'?'Hari tu Lia kata takut naik basikal. Sekarang macam mana?':'Lia ingat tak nak belajar basikal? Ayah dah pam tayar.',[['Jom cuba!','^Jom. Pakai topi dulu.'],['Esok boleh?','Boleh. Basikal tu tak lari ke mana.']],()=>ingat('basikal')],
  ['lawak','Teka-teki. Binatang apa yang paling kaya?',[['Apa dia?','^Beruang! Sebab dia ber-uang. Haa, kelakar tak?'],['Alah, Ayah ni','^Ayah simpan lawak ni dari pagi tau.']]],
  ['bintang','Lia pernah kira bintang sampai habis?',[['Tak pernah','Ayah pun tak. Selalu tertidur masa kiraan tiga puluh.'],['Pernah! Seratus','^Seratus? Banyaknya. Ajar Ayah nanti.']]],
  ['kunci','~Lia ada nampak kunci Ayah tak? Tadi ada je.',[['Dalam poket Ayah','^Eh, ha\'ah! Jangan beritahu Ibu ya.'],['Tak nampak','~Hmm. Jangan-jangan Oyen duduk atas dia.']]],
  ['pancing','Petang-petang elok kita duduk tepi air. Lia pandai pancing?',[['Pandai','^Bagus. Bila keluar tanda !, cepat-cepat tarik.'],['Tak pandai','Senang je. Ketik air, tunggu tanda !, lepas tu ketik lagi.']]],
  ['malam','Tengok, bulan dah keluar.',[['Besarnya!','^Kan? Bulan tu pun nak suruh Lia tidur.'],['Lia tak mengantuk','Ayah yang mengantuk ni. Teman Ayah balik ya.']],()=>state.m>=1140]
 ],
 senah:[
  ['karipap','^Lia! Baru je mak cik angkat karipap ni. Panas lagi.',[['Wanginya!','^Kan? Inti kentang. Hati-hati, tiup dulu.'],['Lia nak simpan untuk Ayah','^Baiknya anak ni. Ayah kamu memang suka karipap.']]],
  ['jual','Kalau Lia buka warung, Lia nak jual apa?',[['Aiskrim','Panas-panas macam ni, laku tu. Mak cik beli dulu satu.','jual=aiskrim'],['Nasi goreng','^Eh, dah nak lawan mak cik ke ni?','jual=nasi goreng']]],
  ['jual2',()=>'Mak cik ingat lagi, Lia nak jual '+state.ingat.jual[0]+'. Bila nak buka ni?',[['Esok!','^Cepatnya! Tinggalkan meja satu untuk mak cik.'],['Bila dah besar','Mak cik tunggu. Resipi mak cik nanti bagi kat Lia.']],()=>ingat('jual')],
  ['oyen','Si Oyen tu tadi duduk depan dapur mak cik. Dua jam dia tenung ikan.',[['Dia curi tak?','Tak sempat. Mak cik tenung dia balik.'],['Maaf, mak cik','^Tak apa. Mak cik bagi juga kepala ikan sikit.']]],
  ['penat','~Ramai sungguh orang pagi tadi. Lenguh kaki mak cik.',[['Duduklah dulu','^Ha\'ah kan. Lia pun duduk, temankan mak cik.'],['Lia tolong basuh pinggan','^Ya Allah, baiknya. Tak apa, Lia cerita je pun dah cukup.']]],
  ['abu','Pak Abu tu hari-hari minum kopi sini. Hari-hari cakap kopi mak cik manis.',[['Tapi dia datang lagi','^Haa, itulah. Mulut je bising.'],['Kurangkan gula','Dah kurang dah. Kalau kurang lagi, jadi air panas je.']]]
 ],
 abu:[
  ['nama','Oyen tu siapa yang bagi nama?',[['Lia!','^Kena dengan warna dia. Oren macam jagung masak.'],['Ayah','Patutlah. Ayah kamu memang suka yang senang diingat.']]],
  ['dulu','Masa pak cik kecil dulu, sini semua kebun. Tak ada mall.',[['Bosan tak?','Tak sempat bosan. Panjat pokok, mandi sungai, balik kena marah.'],['Main apa dulu?','^Gasing, guli, layang-layang. Nanti pak cik buatkan satu.','main=ya']]],
  ['layang','^Pak cik dah siapkan rangka layang-layang tu. Tinggal nak tampal kertas.',[['Lia nak warna merah','^Merah. Baru nampak dari jauh.'],['Boleh Lia lukis atas dia?','^Lagi elok. Tak ada orang lain punya macam tu.']],()=>ingat('main')],
  ['cermin','~Pak cik cari cermin mata dari pagi tadi tak jumpa.',[['Pak cik pakai cermin mata?','^Eh. Tak pakai rupanya. Pak cik cari songkok sebenarnya.'],['Songkok atas kepala tu','^Haa, itu pun dia! Tajam mata Lia.']]],
  ['ikan','Ikan kat situ suka keluar kalau kita diam.',[['Lia tak boleh diam','^Pak cik pun macam tu masa kecil. Sebab tu tak pernah dapat.'],['Okey, Lia senyap','Bagus. Dapat nanti, tunjuk kat pak cik.']]],
  ['kopi','Lia rasa kopi Mak Cik Senah tu manis tak?',[['Lia tak minum kopi','Betul juga. Budak-budak minum susu.'],['Mak cik kata pak cik bising','^Dia cakap macam tu? Hm. Esok pak cik minum senyap-senyap.']]]
 ],
 aina:[
  ['belajar','Lia paling suka belajar apa kat sekolah?',[['Mengira','^Bagus. Nanti cuba soalan kat papan hijau tu.','suka=mengira'],['Melukis','^Cikgu dah agak. Meja seni tu memang tempat Lia.','suka=melukis'],['Waktu rehat','^Jujur betul. Cikgu pun suka waktu rehat.','suka=rehat']]],
  ['belajar2',()=>state.ingat.suka[0]==='rehat'?'Hari ni waktu rehat Lia main apa?':'Dah buat apa hari ni? Ada '+state.ingat.suka[0]+'?',[['Seronok, cikgu!','^Cikgu suka tengok Lia semangat macam ni.'],['Penat sikit','Tak apa. Rehat dulu, esok sambung.']],()=>ingat('suka')],
  ['kawan','~Tadi ada murid baru. Dia duduk sorang je waktu rehat.',[['Esok Lia ajak dia main','^Terima kasih, Lia. Kadang-kadang satu ajakan je dah cukup.'],['Dia malu agaknya','Mungkin. Senyum dulu kat dia, tengok macam mana.']]],
  ['buku','Lia suka buku cerita yang macam mana?',[['Yang ada haiwan','^Ada satu pasal kucing kat rak tu. Muka dia macam Oyen.'],['Yang kelakar','^Cikgu pun. Tapi susah nak baca kuat-kuat, cikgu gelak dulu.']]],
  ['tanya','Cikgu nak tanya. Kalau hujan, Oyen pergi mana?',[['Bawah katil Lia','Bijak dia. Tempat paling selamat dalam dunia.'],['Atas perut Ayah','^Ayah Lia tak marah ke? Mesti dua-dua tertidur.']]],
  ['pentas','Lia berdebar tak masa naik pentas hari tu?',[['Berdebar!','Cikgu pun selalu berdebar. Tarik nafas dulu, lepas tu ok.'],['Tak langsung','^Beraninya. Tahun depan Lia jadi pengacara ya.']],()=>state.done]
 ]
}
const SIBUK={ibu:'Ibu ada kat sini je. Pergilah main dulu.',ayah:'Ayah nak ambil angin sekejap. Nanti kita sembang lagi.',senah:'Mak cik nak kemas meja dulu ya, Lia.',abu:'Pak cik nak duduk sekejap. Esok kita sembang lagi.',aina:'Cikgu nak tanda buku dulu. Jumpa lagi ya, Lia.'}
let borak=null
function hatiOrang(k){return Math.min(5,Math.floor(state.kawan[k].p/4))}
function tambahHati(n){
 const o=state.kawan[borak.k],a=hatiOrang(borak.k)
 o.p+=n
 if(hatiOrang(borak.k)>a){state.coins+=3;borak.log.push(['nota','Hati bertambah! +3 🪙']);bunyi(660,.3,'sine',.08,1320)}
}
function kata(t,siapa='dia'){
 if(siapa==='dia'){borak.riak=t[0]==='^'?1:t[0]==='~'?2:0;if(borak.riak)t=t.slice(1)}
 borak.log.push([siapa,t])
}
function tegur(k){
 const o=state.kawan[k]
 borak={k,log:[],pilih:null}
 if(o.hari!==state.hari){o.hari=state.hari;o.topik=0;o.hadiah=0}
 const boleh=TOPIK[k].filter(t=>!o.dah.includes(t[0])&&(!t[3]||t[3]()))
 if(o.topik<2){
  // dah habis semua topik: mula semula, kecuali yang simpan ingatan
  if(!boleh.length){o.dah=o.dah.filter(id=>{const t=TOPIK[k].find(t=>t[0]===id);return t&&(t[3]||t[2].some(p=>p[2]))});boleh.push(...TOPIK[k].filter(t=>!o.dah.includes(t[0])&&!t[3]))}
  const khas=boleh.filter(t=>t[3]),senarai=khas.length?khas:boleh
  const t=senarai[Math.floor(Math.random()*senarai.length)]
  if(t){o.topik++;o.dah.push(t[0]);kata(typeof t[1]==='function'?t[1]():t[1]);borak.pilih=t[2]}
 }
 if(!borak.pilih)kata(SIBUK[k])
 lukisBorak()
}
function lukisBorak(){
 const {k,log,pilih,riak}=borak,O=ORANG[k],o=state.kawan[k],h=hatiOrang(k)
 const muka=ART.includes('muka_'+k+'_0')?'art/muka_'+k+'_'+riak+'.webp':k==='ibu'?'p3.webp':k==='ayah'?'p4.webp':'bandar/muka_'+k+'_'+riak+'.webp'
 const box=$('article')
 box.innerHTML='<div class="wajah '+k+(ART.includes('muka_'+k+'_0')?' baru':'')+'"><img src="'+muka+'" alt=""><div><h2>'+O.nama+'</h2><span class="hati">'+'♥'.repeat(h)+'♡'.repeat(5-h)+'</span></div></div><div class="borak">'+log.map(([s,t])=>'<p class="'+s+'">'+t+'</p>').join('')+'</div><div class="jawab"></div>'
 const butang=(label,f)=>{const b=document.createElement('button');b.innerHTML=label;b.onclick=f;$('.jawab').append(b)}
 if(pilih)for(const [aku,balas,simpan] of pilih)butang(aku,()=>{
  borak.pilih=null;kata(aku,'aku');kata(balas)
  if(simpan){const [a,b]=simpan.split('=');state.ingat[a]=[b,state.hari]}
  tambahHati(1);bunyi(520,.07,'sine',.05,640);save();lukisBorak()
 })
 else{
  if(!o.hadiah)for(const j in BARANG)if(state.beg[j]>0)butang('Bagi '+BARANG[j].ikon,()=>{
   state.beg[j]--;o.hadiah=1
   kata('Ni untuk '+O.panggil+'! '+BARANG[j].ikon,'aku')
   kata(O.suka===j?'^Eh, '+BARANG[j].nama.toLowerCase()+'! '+O.panggil+' memang suka. Terima kasih, Lia!':'^Untuk '+O.panggil+'? Baiknya. Terima kasih, Lia.')
   tambahHati(O.suka===j?4:2);save();lukisBorak()
  })
  butang('Jumpa lagi',()=>dialog.close())
 }
 dialog.classList.add('sembang')
 if(!dialog.open)dialog.showModal()
 const l=$('.borak');l.scrollTop=l.scrollHeight
}
