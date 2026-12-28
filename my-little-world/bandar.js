'use strict'
/* Bandar isometrik, enjin gaya DesaKu. Jalan, sembang, petik bunga, pancing.
   Bateri: 60fps hanya bila ada benda bergerak; diam = 10 lukisan sesaat; dalam rumah / app ditutup = berhenti. */
const Bandar=(()=>{
 const [TW,TH]=UBIN,N=PETA,PW=N*TW,PH=N*TH,GARIS='#5a3a24'
 const iso=(x,y)=>[(x-y)*TW/2,(x+y)*TH/2],kadar=(a,b,t)=>Math.max(a,Math.min(b,t)),jrk=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const cv=document.querySelector('#cv'),g=cv.getContext('2d',{alpha:false}),art={},cam={x:0,y:0}
 let W,H,D,z=1,tanah=null,sedia=null,hidup=false,rid=0,tid=0,akhir=0,masa=0,simpanT=0
 let joy=null,nanti=null,sasaran=null,pancing=null,apung=[]
 const lia={x:4.4,y:5.8,jalan:[],arah:1,gerak:0,fasa:0}, oyen={x:4,y:6.3,jalan:[],arah:1,gerak:0,fasa:0}, orang={}
 const kanvas=(w,h,s,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*s);c.height=Math.ceil(h*s);const q=c.getContext('2d');q.scale(s,s);q.imageSmoothingQuality='high';f(q);c.w=w;c.h=h;return c}

 /* ---- laluan (petak separuh) ---- */
 const G=N*2,tutup=new Uint8Array(G*G)
 for(let y=0;y<G;y++)for(let x=0;x<G;x++){const a=(x+.5)/2,b=(y+.5)/2;if(a<.6||b<.6||b>N-.6||air(a+.25,b)||BANGUNAN.some(q=>a>q.x&&a<q.x+q.w&&b>q.y&&b<q.y+q.h))tutup[y*G+x]=1}
 for(const [t,x,y] of POKOK)if(t!=='semak')tutup[Math.floor(y*2)*G+Math.floor(x*2)]=1
 const kena=(x,y)=>{const a=Math.floor(x*2),b=Math.floor(y*2);return a<0||b<0||a>=G||b>=G||!!tutup[b*G+a]}
 const nampak=(a,b,c,d)=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.12);for(let i=1;i<=n;i++)if(kena(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true}
 function terdekat(x,y){
  if(!kena(x,y))return [x,y]
  let p=null,d=99
  for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(!tutup[j*G+i]){const k=Math.hypot((i+.5)/2-x,(j+.5)/2-y);if(k<d){d=k;p=[(i+.5)/2,(j+.5)/2]}}
  return p
 }
 function laluan(x0,y0,x1,y1){
  [x0,y0]=terdekat(x0,y0);[x1,y1]=terdekat(x1,y1)
  if(nampak(x0,y0,x1,y1))return [[x1,y1]]
  const s=Math.floor(y0*2)*G+Math.floor(x0*2),e=Math.floor(y1*2)*G+Math.floor(x1*2),dari=new Int32Array(G*G).fill(-1),q=[s]
  dari[s]=s
  for(let i=0;i<q.length&&dari[e]<0;i++){
   const c=q[i],cx=c%G,cy=c/G|0
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const x=cx+dx,y=cy+dy,k=y*G+x
    if(x<0||y<0||x>=G||y>=G||tutup[k]||dari[k]>=0||(dx&&dy&&(tutup[cy*G+x]||tutup[y*G+cx])))continue
    dari[k]=c;q.push(k)
   }
  }
  if(dari[e]<0)return []
  const t=[[x1,y1]],r=[]
  for(let c=dari[e];c!==s;c=dari[c])t.unshift([(c%G+.5)/2,((c/G|0)+.5)/2])
  let px=x0,py=y0,i=0
  while(i<t.length){let j=t.length-1;while(j>i&&!nampak(px,py,...t[j]))j--;r.push(t[j]);[px,py]=t[j];i=j+1}
  return r
 }
 function langkah(w,vx,vy,laju,dt){
  const l=Math.hypot(vx,vy);if(l<.001)return false
  const nx=w.x+vx/l*laju*dt,ny=w.y+vy/l*laju*dt
  let ok=true
  if(!kena(nx,ny)||kena(w.x,w.y)){w.x=nx;w.y=ny}else if(!kena(nx,w.y))w.x=nx;else if(!kena(w.x,ny))w.y=ny;else ok=false
  const sx=vx-vy;if(Math.abs(sx)>.1*l)w.arah=sx>0?1:-1
  w.blk=vx+vy<-.24*l?1:0
  w.fasa=(w.fasa+dt*laju*.55)%1
  return ok
 }
 function ikut(w,laju,dt){
  if(!w.jalan.length)return false
  const [x,y]=w.jalan[0],d=Math.hypot(x-w.x,y-w.y)
  if(d<=laju*dt+.02){w.x=x;w.y=y;w.jalan.shift()}
  else if(!langkah(w,x-w.x,y-w.y,laju,dt))w.jalan=[]
  return true
 }

 /* ---- gambar ---- */
 function muat(){
  return sedia||(sedia=Promise.all(['tanah','air','jalan_abu','jalan_senah','jalan_aina',...Object.keys(TINGGI_POKOK),...BANGUNAN.map(b=>b.art)].map(n=>['bandar/'+n+'.webp',n]).concat([['p3.webp','ibu'],['p4.webp','ayah'],['p5.webp','oyen']]).map(([u,n])=>new Promise((ok,x)=>{const i=new Image();i.onload=()=>{art[n]=i;ok()};i.onerror=x;i.src=u}))).catch(e=>{sedia=null;throw e}))
 }
 let rupa=new Map()
 function rupaLia(fasa){ // guna baju dari almari, termasuk padanan sendiri
  const u=avatar(0,fasa)
  if(!rupa.has(u)){
   const e={c:null};rupa.set(u,e)
   const i=new Image()
   i.onload=()=>{const k=62/445,w=i.naturalWidth*k,h=i.naturalHeight*k,f=()=>{e.c=kanvas(w,h,z*D,q=>q.drawImage(i,0,0,w,h));if(!hidup)return;lukis()};f();if(u.startsWith('data:'))setTimeout(f,160)}
   i.src=u
  }
  return rupa.get(u).c
 }
 const kecil={}
 function bina(){
  rupa=new Map()
  const s=z*D
  for(const [n,t] of [['ibu',84],['ayah',86],['oyen',34]]){const i=art[n],w=t*i.width/i.height;kecil[n]=kanvas(w,t,s,q=>q.drawImage(i,0,0,w,t))}
  for(const [n,t] of [['abu',84],['senah',78],['aina',83]]){const i=art['jalan_'+n],w=i.width/5,h=i.height/2;for(let b=0;b<2;b++)for(let f=0;f<5;f++)kecil[n+b+f]=kanvas(t*w/h,t,s,q=>q.drawImage(i,f*w,b*h,w,h,0,0,t*w/h,t))}
  kecil.cahaya=kanvas(200,200,1,q=>{const c=q.createRadialGradient(100,100,5,100,100,100);c.addColorStop(0,'rgba(255,190,95,.62)');c.addColorStop(1,'rgba(255,190,95,0)');q.fillStyle=c;q.fillRect(0,0,200,200)})
  let n=11;const r=()=>(n=n*16807%2147483647)/2147483647
  tanah=kanvas(PW,PH,Math.min(s,Math.sqrt(8e6/(PW*PH))),q=>{
   q.lineJoin=q.lineCap='round';q.translate(PW/2,0);q.fillStyle='#a4b565';q.fillRect(-PW/2,0,PW,PH)
   q.globalAlpha=.75;for(let i=0;i<260;i++){const w=200+r()*120;q.drawImage(art.tanah,-PW/2-100+r()*PW,-60+r()*PH,w,w/2)}q.globalAlpha=1
   // tasik
   const tepi=(d,c)=>{q.beginPath();for(let y=-14;y<=34;y+=.5)q.lineTo(...iso(TEBING+d+alun(y),y));q.lineTo(...iso(44,34));q.lineTo(...iso(44,-14));q.closePath();q.fillStyle=c;q.fill()}
   tepi(-.42,'#8b9a4e');tepi(-.3,'#e2c48c');tepi(0,'#6fb9dc');q.save();q.clip()
   for(let i=0;i<150;i++){const [x,y]=iso(17+r()*14,-8+r()*36);q.drawImage(art.air,x-130,y-65,260,130)}q.restore()
   q.strokeStyle='#ffffffb0';q.lineWidth=3;q.beginPath();for(let y=-14;y<=34;y+=.5)q.lineTo(...iso(TEBING+.05+alun(y),y));q.stroke()
   // jalan batu merah jambu, ikut warna bandar asal
   for(const [c,w] of [['#93a452',46],['#b97a68',39],['#eab5a0',33],['#f3c8b5',18]]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();for(const d of LALUAN)d.forEach((p,i)=>i?q.lineTo(...iso(...p)):q.moveTo(...iso(...p)));q.stroke()}
   q.strokeStyle='#cf917c88';q.lineWidth=1.4
   for(const d of LALUAN)for(let i=1;i<d.length;i++){const [a,b]=[d[i-1],d[i]],m=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*2.4);for(let k=0;k<m;k++){const [x,y]=iso(a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m);q.beginPath();q.moveTo(x-13,y);q.lineTo(x,y-6.5);q.lineTo(x+13,y);q.lineTo(x,y+6.5);q.closePath();q.stroke()}}
   // bunga kecil
   for(let i=0;i<110;i++){const [x,y]=iso(r()*17,r()*N);q.fillStyle=['#fff7ea','#ffd0d8','#ffe596'][i%3];for(let k=0;k<5;k++){q.beginPath();q.arc(x+Math.cos(k*1.257)*2.3,y+Math.sin(k*1.257)*1.9,1.6,0,7);q.fill()}q.fillStyle='#e9a52c';q.beginPath();q.arc(x,y,1.3,0,7);q.fill()}
   // hutan di luar peta
   const luar=[];for(let i=0;i<460;i++){const x=-PW/2+r()*PW,y=r()*(PH+60),a=x/TW+y/TH,b=y/TH-x/TW;if((a<-.2||b<-.2||b>N+.2)&&a<TEBING-1)luar.push([x,y,r()])}
   luar.sort((a,b)=>a[1]-b[1]);for(const [x,y,k] of luar){bayang(q,x,y,26,9);pokok(q,k<.3?'kelapa':k<.85?'rimbun':'pisang',x,y)}
   for(const b of BANGUNAN){q.beginPath();for(const p of [[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]])q.lineTo(...iso(...p));q.closePath();q.fillStyle=q.strokeStyle='#74844255';q.lineWidth=28;q.fill();q.stroke()}
   for(const [t,x,y] of POKOK)bayang(q,...iso(x,y),25,9)
  })
 }
 function pokok(q,a,x,y){const i=art[a],h=TINGGI_POKOK[a],w=h*i.width/i.height;q.drawImage(i,x-w*(a==='kelapa'?.42:.5),y-h+5,w,h)}
 function bayang(q,x,y,a,b){q.beginPath();q.ellipse(x+2,y,a,b,0,0,7);q.fillStyle='#4e5b3044';q.fill()}
 function kotak(b){const i=art[b.art],h=b.l*i.height/i.width;return [iso(b.x+b.w/2,b.y+b.h/2)[0]-b.l/2,iso(b.x+b.w,b.y+b.h)[1]+3-h,b.l,h]}
 function dalamnya(x,y){let k=x+y;for(const b of BANGUNAN){if(x<b.x-2||x>b.x+b.w+2||y<b.y-2||y>b.y+b.h+2)continue;const c=b.x+b.y+(b.w+b.h)/2,dpn=y>=b.y+b.h-.1||x>=b.x+b.w-.1;if(dpn&&k<=c)k=c+.01+(x+y)*1e-4;else if(!dpn&&k>=c)k=c-.01}return k}
 function saiz(){
  W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D)
  z=Math.max(1.05,Math.min(1.7,Math.min(W,H)/440),W/PW,H/PH);bina();fokus()
 }
 function sasarCam(){const [x,y]=iso(lia.x,lia.y),w=W/2/z,h=H/2/z;return [kadar(-PW/2+w,PW/2-w,x),kadar(h,PH-h,y-20)]}
 function fokus(){[cam.x,cam.y]=sasarCam()}

 /* ---- lukis ---- */
 function gelembung(t,x,y,saiz=13){
  g.font='800 '+saiz+'px system-ui,sans-serif';g.textAlign='center'
  const w=g.measureText(t).width+18,h=saiz+11
  g.beginPath();g.roundRect(x-w/2,y-h,w,h,h/2);g.fillStyle='#fff7df';g.fill();g.strokeStyle='#75392c';g.lineWidth=1.5;g.stroke()
  g.fillStyle='#63302c';g.fillText(t,x,y-h/2+saiz*.36)
 }
 function watak(w,s,condong){ // s = kanvas kecil, kaki di tengah bawah
  const [x,y]=iso(w.x,w.y),a=w.fasa*Math.PI*2
  g.beginPath();g.ellipse(x,y+1,s.w*.36,4.6,0,0,7);g.fillStyle='#3a2a1438';g.fill()
  g.save();g.translate(x,y+3-(w.gerak?Math.abs(Math.sin(a))*2.6:0));g.scale(condong===2?1:w.arah,1)
  if(w.gerak&&condong)g.rotate(Math.sin(a)*.06)
  else if(!w.gerak)g.scale(1,1+Math.sin(masa*2.4+w.x)*.006)
  g.drawImage(s,-s.w/2,-s.h,s.w,s.h);g.restore()
  return [x,y-s.h]
 }
 function lukis(){
  if(!tanah)return
  g.setTransform(D*z,0,0,D*z,D*(W/2-cam.x*z),D*(H/2-cam.y*z));g.imageSmoothingQuality='high'
  const vw=W/z,vh=H/z,vx=cam.x-vw/2,vy=cam.y-vh/2,dlm=(x,y,r)=>x>vx-r&&x<vx+vw+r&&y>vy-r&&y<vy+vh+r+60
  g.drawImage(tanah,-PW/2,0,PW,PH)
  const l=[],atas=[],m=state.m
  for(const b of BANGUNAN)l.push([b.x+b.y+(b.w+b.h)/2,()=>{const [x,y,w,h]=kotak(b);if(!dlm(x+w/2,y+h/2,w))return;g.drawImage(art[b.art],x,y,w,h);if(b.ke)atas.push([b.nama,x+w*(b.id==='sekolah'?.42:.5),y+(b.id==='sekolah'?h*.12:-4)])}])
  for(const [t,x,y] of POKOK)l.push([x+y,()=>{const p=iso(x,y);if(dlm(...p,120))pokok(g,t,...p)}])
  for(const k of state.kutip)l.push([k.x+k.y,()=>{const [x,y]=iso(k.x,k.y);bayang(g,x-2,y,9,3.4);g.fillStyle='#000';g.font='26px system-ui';g.textAlign='center';g.fillText('🌺',x,y-1)}])
  for(const k in orang){const o=orang[k];l.push([dalamnya(o.x,o.y),()=>{
   const s=kecil[k]||kecil[k+(o.gerak?o.blk||0:0)+(o.gerak?Math.floor(o.fasa*4)%4:4)],[x,y]=watak(o,s,kecil[k]?1:0)
   const d=state.kawan[k],baru=d.hari!==state.hari||d.topik<2
   if(jrk(o,lia)<4)atas.push([(baru?'💬 ':'')+ORANG[k].nama,x,y-3,12])
  }])}
  l.push([dalamnya(oyen.x,oyen.y),()=>watak(oyen,kecil.oyen,1)])
  l.push([dalamnya(lia.x,lia.y),()=>{const s=rupaLia(lia.gerak?Math.floor(lia.fasa*4)%2:-1)||rupaLia(-1);if(s){const p=watak(lia,s,0);if(pancing)lukisPancing(p)}}])
  l.sort((a,b)=>a[0]-b[0]);for(const e of l)e[1]()
  // petang, malam, lampu
  const petang=m>1020?kadar(0,.16,(m-1020)/120*.16)*(m>1140?Math.max(0,1-(m-1140)/80):1):0,malam=kadar(0,.44,(m-1110)/150*.44)
  if(petang>.005){g.fillStyle='rgba(255,130,50,'+petang+')';g.fillRect(vx,vy,vw,vh)}
  if(malam>.005){
   g.fillStyle='rgba(28,36,92,'+malam+')';g.fillRect(vx,vy,vw,vh)
   g.globalCompositeOperation='lighter';g.globalAlpha=kadar(0,1,(m-1110)/90)
   for(const b of BANGUNAN)if(b.id!=='sekolah'){const [x,y]=iso(b.x+b.w/2,b.y+b.h*.8),r=(b.w+b.h)*50;if(dlm(x,y,130))g.drawImage(kecil.cahaya,x-r/2,y-25-r/2,r,r)}
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
  }
  for(const a of atas)gelembung(...a)
  // anak panah misi
  const t=BANGUNAN.find(b=>b.id===tujuan())
  if(t){const [x,y,w,h]=kotak(t),q=x+w*(t.id==='sekolah'?.42:.5),r=y+(t.id==='sekolah'?h*.12:-4)-30+Math.sin(masa*4)*4
   const jauh=!dlm(x+w/2,y+h/2,-50),px=kadar(vx+34,vx+vw-34,q),py=kadar(vy+100/z,vy+vh-60,r)
   g.save();g.translate(px,py);if(jauh)g.rotate(Math.atan2(r-py,q-px)-Math.PI/2);g.beginPath();g.moveTo(-13,-9);g.lineTo(13,-9);g.lineTo(0,11);g.closePath();g.fillStyle='#ffcf26';g.strokeStyle='#79342a';g.lineWidth=3;g.lineJoin='round';g.stroke();g.fill();g.restore()}
  for(const p of apung){g.globalAlpha=kadar(0,1,2.4-p.t*2.2);g.font='900 21px system-ui';g.textAlign='center';g.fillStyle='#63302c';g.strokeStyle='#fff7df';g.lineWidth=4;const [x,y]=iso(p.x,p.y);g.strokeText(p.s,x,y-68-p.t*30);g.fillText(p.s,x,y-68-p.t*30);g.globalAlpha=1}
  if(sasaran&&lia.jalan.length){g.beginPath();g.ellipse(...iso(...sasaran),11,5.5,0,0,7);g.strokeStyle='#fff7df';g.lineWidth=2.6;g.stroke()}
  if(joy&&joy.on){g.setTransform(D,0,0,D,0,0);for(const [x,y,r,c] of [[joy.x,joy.y,44,'#63302c55'],[joy.x+joy.dx*32,joy.y+joy.dy*32,19,'#fff7dfe6']]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}}
 }

 /* ---- memancing: tunggu !, ketik ---- */
 function mulaPancing(gy){
  lia.jalan=[];lia.arah=1;pancing={t:0,makan:1.4+Math.random()*2.6,x:TEBING+alun(gy)+1.5,y:gy-.2}
  say('Tunggu tanda ! lepas tu ketik cepat')
 }
 function tarikPancing(){
  const p=pancing;if(p.t<.4)return
  pancing=null
  if(p.t>=p.makan){state.beg.ikan++;apung.push({x:lia.x,y:lia.y,t:0,s:'+1 🐟'});say('Dapat ikan! Oyen mesti suka');bunyi(620,.2,'triangle',.09,1100);save()}
  else say('Belum makan lagi. Cuba sekali lagi')
 }
 function lukisPancing([x,y]){
  const [a,b]=iso(pancing.x,pancing.y),kena=pancing.t>=pancing.makan,j=b+(kena?Math.sin(masa*26)*3:Math.sin(masa*3)*1.4)
  g.lineCap='round';g.strokeStyle='#8a5a34';g.lineWidth=3;g.beginPath();g.moveTo(x+12,y+38);g.lineTo(x+36,y+6);g.stroke()
  g.strokeStyle='#ffffffd0';g.lineWidth=1.2;g.beginPath();g.moveTo(x+36,y+6);g.quadraticCurveTo((x+a)/2+20,b-14,a,j-4);g.stroke()
  g.beginPath();g.arc(a,j,4.4,0,7);g.fillStyle='#ff5b5b';g.fill();g.strokeStyle='#fff';g.stroke()
  if(kena)gelembung('!',x,y-8,24)
 }

 /* ---- gelung ---- */
 function tuju(k){let r=ORANG[k].jadual[0];for(const j of ORANG[k].jadual)if(state.m>=j[0])r=j;return r}
 function letakOrang(){for(const k in ORANG){const t=tuju(k);orang[k]={x:t[1],y:t[2],jalan:[],arah:1,gerak:0,fasa:0,t}}}
 function dalamSkrin(w){const [x,y]=iso(w.x,w.y);return Math.abs(x-cam.x)<W/z/2+40&&Math.abs(y-cam.y)<H/z/2+90}
 function step(dt){
  masa+=dt;let sibuk=false
  const lama=state.m;state.m=Math.min(1290,state.m+dt*2) // malam berhenti pukul 9.30, tunggu Lia tidur
  if(lama<1140&&state.m>=1140)say('Dah malam. Jom balik tidur 🌙')
  lia.gerak=0
  if(pancing){pancing.t+=dt;sibuk=true;if(pancing.t>pancing.makan+1.1){pancing=null;say('Alamak, terlepas!')}}
  else if(joy&&joy.on){const k=Math.min(1,Math.hypot(joy.dx,joy.dy));lia.gerak=langkah(lia,joy.dx+joy.dy*2,joy.dy*2-joy.dx,3.2*Math.max(.45,k),dt)?1:0;sibuk=true}
  else if(lia.jalan.length){lia.gerak=1;sibuk=true;ikut(lia,3.2,dt);if(!lia.jalan.length){lia.gerak=0;const f=nanti;nanti=null;if(f){f();if(!hidup)return false}}}
  // Oyen ikut Lia
  const d=jrk(oyen,lia);oyen.gerak=0
  if(d>1.15&&(d>1.7||oyen.ikut)){oyen.ikut=true;oyen.gerak=1;sibuk=true;if(d>9||(!langkah(oyen,lia.x-oyen.x,lia.y-oyen.y,d>3?4.4:2.9,dt)&&d>2.4)){[oyen.x,oyen.y]=terdekat(lia.x-.6,lia.y+.4)}}else oyen.ikut=false
  for(const k in orang){
   const o=orang[k],t=tuju(k)
   if(t!==o.t){o.t=t;o.jalan=laluan(o.x,o.y,t[1],t[2])}
   o.gerak=ikut(o,1.5,dt)?1:0
   if(o.gerak){if(dalamSkrin(o))sibuk=true}
   else if(jrk(o,lia)<2.2){const sx=(lia.x-o.x)-(lia.y-o.y);if(Math.abs(sx)>.2)o.arah=sx>0?1:-1}
  }
  for(const k of state.kutip)if(Math.hypot(k.x-lia.x,k.y-lia.y)<.5){petik(k);break}
  for(let i=apung.length;i--;)if((apung[i].t+=dt)>1.1)apung.splice(i,1)
  const [cx,cy]=sasarCam(),f=1-Math.exp(-dt*7);cam.x+=(cx-cam.x)*f;cam.y+=(cy-cam.y)*f
  if(Math.hypot(cx-cam.x,cy-cam.y)>.4)sibuk=true
  if((simpanT+=dt)>4){simpanT=0;catat()}
  jam()
  return sibuk||apung.length>0
 }
 function gelung(t){
  rid=0;if(!hidup)return
  if(dialog.open){akhir=t;tid=setTimeout(()=>{tid=0;rid=requestAnimationFrame(gelung)},150);return}
  const d=t-akhir;if(d<12){rid=requestAnimationFrame(gelung);return}
  akhir=t;const s=step(Math.min(.12,Math.max(0,d/1000)));if(!hidup)return
  lukis()
  if(s)rid=requestAnimationFrame(gelung);else tid=setTimeout(()=>{tid=0;rid=requestAnimationFrame(gelung)},90)
 }
 function jalan(){if(hidup||!tanah)return;hidup=true;akhir=performance.now();rid=requestAnimationFrame(gelung)}
 function henti(){hidup=false;cancelAnimationFrame(rid);clearTimeout(tid);rid=tid=0;joy=null}
 function bangun(){if(hidup&&tid&&!dialog.open){clearTimeout(tid);tid=0;akhir=performance.now()-16;rid=requestAnimationFrame(gelung)}}
 function catat(){state.lx=lia.x;state.ly=lia.y;save()}

 /* ---- sentuhan ---- */
 cv.onpointerdown=e=>{
  if(joy||!hidup||!e.isPrimary)return
  hidupBunyi();if(pancing)return tarikPancing()
  joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,on:false};try{cv.setPointerCapture(e.pointerId)}catch{}
 }
 cv.onpointermove=e=>{
  if(!joy||joy.id!==e.pointerId)return
  let x=(e.clientX-joy.x)/38,y=(e.clientY-joy.y)/38;const l=Math.hypot(x,y)
  if(!joy.on&&l>.34){joy.on=true;lia.jalan=[];nanti=null;bangun()}
  if(l>1){x/=l;y/=l}joy.dx=x;joy.dy=y
 }
 cv.onpointercancel=()=>joy=null
 cv.onpointerup=e=>{if(!joy||joy.id!==e.pointerId)return;const t=!joy.on;joy=null;if(t&&hidup)ketik(e.clientX,e.clientY);bangun()}
 function pergi(x,y,f){
  sasaran=[x,y];nanti=null
  if(Math.hypot(x-lia.x,y-lia.y)<.35){lia.jalan=[];if(f)f();return}
  lia.jalan=laluan(lia.x,lia.y,x,y);nanti=f||null
 }
 function dekati(o,r,f){const d=jrk(o,lia)||1;if(d<=r+.3)return pergi(lia.x,lia.y,f);pergi(o.x+(lia.x-o.x)/d*r,o.y+(lia.y-o.y)/d*r,f)}
 function petik(k){state.kutip.splice(state.kutip.indexOf(k),1);state.beg.bunga++;apung.push({x:k.x,y:k.y,t:0,s:'+1 🌺'});bunyi(600,.1,'triangle',.08,900);save()}
 function ketik(sx,sy){
  const wx=(sx-W/2)/z+cam.x,wy=(sy-H/2)/z+cam.y
  // bunga dulu: Oyen selalu duduk rapat dan boleh terhalang
  for(const k of state.kutip){const [x,y]=iso(k.x,k.y);if(Math.hypot(wx-x,wy-y+9)<20)return pergi(k.x,k.y)}
  for(const k in orang){const o=orang[k],[x,y]=iso(o.x,o.y);if(Math.abs(wx-x)<26&&wy>y-88&&wy<y+12)return dekati(o,1,()=>{if(jrk(o,lia)<2.4){o.jalan=[];tegur(k)}})}
  {const [x,y]=iso(oyen.x,oyen.y);if(Math.abs(wx-x)<20&&wy>y-38&&wy<y+8)return belaiOyen()}
  for(const b of [...BANGUNAN].reverse()){const [x,y,w,h]=kotak(b);if(wx>x+w*.05&&wx<x+w*.95&&wy>y-30&&wy<y+h*.95)return pergi(...b.pintu,()=>masuk(b))}
  const gx=wx/TW+wy/TH,gy=wy/TH-wx/TW
  if(air(gx,gy)){const y=kadar(1.2,N-1.2,gy);return pergi(TEBING+alun(y)-.75,y,()=>mulaPancing(lia.y))}
  pergi(kadar(.8,N,gx),kadar(.8,N-.8,gy))
 }
 function belaiOyen(){
  if(state.beg.ikan>0){state.beg.ikan--;state.coins+=2;apung.push({x:oyen.x,y:oyen.y,t:0,s:'💕 +2 🪙'});say('Nyam! Oyen suka ikan');save()}
  else{apung.push({x:oyen.x,y:oyen.y,t:0,s:'💕'});say('Miauu! 🐾')}
  bunyi(720,.22,'sine',.07,480)
 }
 function masuk(b){
  catat()
  if(b.ke==='school')return school()
  if(b.ke==='warung')return warung()
  if(b.ke)return go(b.ke)
  say(b.id==='surau'?'Tenang je kat sini':b.nama+'. Tak ada orang kat dalam')
 }

 /* ---- buka / tutup ---- */
 function buka(dari){
  document.body.classList.add('bandar')
  const pintu={home:'rumah',room:'rumah',bath:'rumah',bed:'rumah',mall:'mall',school:'sekolah'}[dari]
  const b=BANGUNAN.find(b=>b.id===pintu);[lia.x,lia.y]=terdekat(...(b?b.pintu:[state.lx,state.ly]))
  lia.jalan=[];nanti=null;pancing=null;apung=[];[oyen.x,oyen.y]=terdekat(lia.x-.7,lia.y+.5)
  if(!state.kutip.length&&state.tabur!==state.hari)tabur()
  letakOrang();jam()
  return muat().then(()=>{if(state.place!=='town')return;saiz();lukis();jalan()}).catch(()=>say('Gambar bandar tak dapat dimuat. Cuba buka semula.'))
 }
 function tutupB(){henti();document.body.classList.remove('bandar')}
 function tabur(){state.tabur=state.hari;state.kutip=[];for(let i=0;i<300&&state.kutip.length<5;i++){const x=1+Math.random()*16,y=1+Math.random()*18;if(!kena(x,y)&&POKOK.every(p=>Math.hypot(p[1]-x,p[2]-y)>.8&&!(p[1]>x-.4&&p[2]>y-.4&&p[1]-x<2.4&&p[2]-y<2.4&&Math.abs(p[1]-x-p[2]+y)<1.3))&&state.kutip.every(k=>Math.hypot(k.x-x,k.y-y)>3)&&BANGUNAN.every(b=>x<b.x-1.6||x>b.x+b.w+.3||y<b.y-1.6||y>b.y+b.h+.3))state.kutip.push({x,y})}}
 document.addEventListener('visibilitychange',()=>{if(state.place!=='town')return;if(document.hidden){if(hidup){catat();henti()}}else jalan()})
 addEventListener('pagehide',()=>{if(state.place==='town'&&hidup)catat()})
 let st=0;addEventListener('resize',()=>{clearTimeout(st);st=setTimeout(()=>{if(state.place==='town'&&tanah){saiz();lukis()}},150)})
 return {buka,tutup:tutupB,lia,oyen,orang,iso,cam,skrin:(x,y)=>{const p=iso(x,y);return [(p[0]-cam.x)*z+W/2,(p[1]-cam.y)*z+H/2]},kotak,kena,laluan,henti,jalan,step,pancing:()=>pancing}
})()
