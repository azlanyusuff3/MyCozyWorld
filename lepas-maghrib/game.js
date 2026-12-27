/* Lepas Maghrib - paparan, sentuhan dan bunyi. Peraturan game ada dalam core.js.
   Gambar: sprite yang ada dalam sprites/list.json (nama tanpa .webp) ganti lukisan sementara secara automatik. */
'use strict';
const L = window.LM, $ = id => document.getElementById(id), SIMPAN = 'mycozyworld_lepas_maghrib_v1', rm = n => 'RM' + (Number.isInteger(n) ? n : n.toFixed(2));
let S, N = null, jeda = false, troli = { adunan: 0, kacang: 0, jagung: 0 }, tapakPilih = 'padang', senyap = false, ART = new Set();
try { S = JSON.parse(localStorage.getItem(SIMPAN)); } catch (e) { } if (!S || S.v !== 1) S = L.baru();
try { senyap = localStorage.getItem(SIMPAN + '_senyap') === '1'; } catch (e) { }
const simpan = () => { try { localStorage.setItem(SIMPAN, JSON.stringify(S)); } catch (e) { } };
/* pengganti sementara: watak Mamak Rush sampai gambar sendiri siap */
const GANTI = { budak: 'amir', kakak: 'lina', pakcik: 'rahman', makcik: 'kiah', abang: 'jamal', uncle: 'lim', aunty: 'devi', rider: 'raju', adik: 'mira', cikgu: 'ain' };
const EMOJI = { adunan: '🥣', kacang: '🥜', jagung: '🌽', atm: '🏧', van: '🚐', up_kuali3: '🍳', up_kuali4: '🍳', up_api1: '🔥', up_api2: '🔥', up_kanopi: '⛱️', up_kerusi: '🪑', up_speaker: '📢', laung: '📢' };
const url = n => `sprites/${n}.webp`, gb = (n, kelas) => ART.has(n) ? `<img src="${url(n)}" alt="" class="${kelas || ''}">` : `<span class="e">${EMOJI[n] || ''}</span>`;
const muka = o => `<img src="${ART.has('org_' + o) ? url('org_' + o) : `../mamak-rush/sprites/cust_${GANTI[o]}.webp`}" alt="">`;
const apam = j => ART.has('apam_' + j) ? `<img class="apam" src="${url('apam_' + j)}" alt="${j}">` : `<span class="apam ${j}"></span>`;
const NAMA = { kacang: 'Kacang', jagung: 'Jagung', campur: 'Campur' };

/* bunyi */
let ac = null, hujanN = null;
const audio = () => { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
function nada(f, d, jenis, kuat, lewat, ke) { if (senyap || !audio()) return; const t = ac.currentTime + (lewat || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = jenis || 'sine'; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + d); g.gain.setValueAtTime(kuat || .1, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
function desis(d, f, kuat, ulang) { if (senyap || !audio()) return null; const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (ulang ? 1 : 1 - i / c.length); const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = !!ulang; l.type = 'bandpass'; l.frequency.value = f; g.gain.value = kuat; s.connect(l).connect(g).connect(ac.destination); s.start(); return s; }
const bunyi = { tuang: () => desis(.5, 3200, .12), inti: () => nada(520, .08, 'triangle', .12), siap: () => { nada(880, .12, 'sine', .1); nada(1175, .16, 'sine', .1, .09); }, duit: () => { nada(1320, .09, 'square', .035); nada(1760, .18, 'square', .035, .07); }, salah: () => nada(190, .2, 'sawtooth', .05), lari: () => nada(420, .3, 'triangle', .1, 0, 170), hangus: () => desis(.4, 900, .16), laung: () => [392, 494, 587, 494].forEach((f, i) => nada(f, .17, 'sawtooth', .05, i * .13)), guruh: () => desis(1.2, 110, .8), tarik: () => nada(280 + Math.random() * 90, .07, 'triangle', .12), promo: () => [660, 660, 880].forEach((f, i) => nada(f, .1, 'square', .03, i * .12)) };
const hujanBunyi = on => { if (hujanN) { try { hujanN.stop(); } catch (e) { } hujanN = null; } if (on) hujanN = desis(2, 1500, .07, true); };

let tT = 0, tB = 0;
const toast = s => { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on'), 1700); };
const berita = (s, ms) => { const e = $('berita'); e.textContent = s; e.classList.add('on'); clearTimeout(tB); tB = setTimeout(() => e.classList.remove('on'), ms || 3200); };
const lapis = (html, kelas) => { const e = $('lapis'); e.innerHTML = `<div class="kad ${kelas || ''}">${html}</div>`; e.classList.remove('sorok'); return e; }, tutupLapis = () => $('lapis').classList.add('sorok');

/* ---------- RUMAH ---------- */
const tapakKini = () => L.rancang(S).tapak || tapakPilih;
function rumah() {
  N = null; hujanBunyi(false); $('niaga').classList.add('sorok'); $('rumah').classList.remove('sorok');
  const p = L.rancang(S), tp = tapakKini(), T = L.TAPAK[tp], ikon = { padang: '🏫', surau: '🕌', lrt: '🚆' };
  const b = L.bantuan(S, T.sewa); if (b) { simpan(); setTimeout(() => lapis(`<h2>Mak hulur RM${b}</h2><p>"Ambil ni buat modal. Jangan putus asa, esok lain rezeki."</p><button class="btn emas" data-a="tutupL">Terima kasih mak</button>`), 50); }
  const kos = L.kosStok(troli), cukup = S.tunai >= kos + T.sewa, laku = S.harga - p.pesaing;
  $('rumah').innerHTML = `<div class="atas"><a href="../">‹ Games</a><button type="button" data-a="senyap">${senyap ? 'Bunyi: tutup' : 'Bunyi: buka'}</button></div>
  <div class="tajuk">${ART.has('logo') ? `<img src="${url('logo')}" alt="Lepas Maghrib">` : '<h1>Lepas Maghrib</h1>'}<p>Hari ${S.hari} · ${'★'.repeat(Math.round(S.rep))}${'☆'.repeat(5 - Math.round(S.rep))} nama gerai</p></div>
  <div class="dompet"><div><small>Tunai</small><b>${rm(S.tunai)}</b></div><div><small>Dalam bank</small><b>${rm(S.bank)}</b></div><div><small>Malam terbaik</small><b>${rm(S.terbaik)}</b></div></div>
  <section class="kad"><h3>${p.hari} malam</h3><div class="minggu">${L.HARI.map((h, i) => `<span class="${i === L.dow(S) ? 'kini' : ''}">${h.slice(0, 3)}<br>${ikon[L.JADUAL[i]] || '?'}</span>`).join('')}</div>
  <div class="pilihT">${(p.tapak ? [p.tapak] : Object.keys(L.TAPAK)).map(k => `<button type="button" data-a="tapak" data-v="${k}" class="${k === tp ? 'on' : ''}"><b>${ikon[k]} ${L.TAPAK[k].nama}</b> · sewa ${rm(L.TAPAK[k].sewa)}<br><span class="lembut">${L.TAPAK[k].info}</span></button>`).join('')}</div>
  <div class="cuaca" style="margin-top:9px"><span class="${p.peluang >= 60 ? 'r' : ''}">${p.peluang >= 60 ? '🌧️' : p.peluang >= 30 ? '⛅' : '🌙'} Peluang hujan ${p.peluang}%</span><span>🎪 Gerai sebelah jual ${rm(p.pesaing)}</span></div></section>
  <section class="kad"><h3>Beli stok</h3><div class="stok">${Object.keys(L.STOK).map(k => { const s = L.STOK[k]; return `<div><div class="g">${gb(k)}</div><b>${s.nama}</b><small>${rm(s.harga)} / ${s.unit}</small><small>Ada ${S.stok[k]}${troli[k] ? ` <b>+${troli[k] * s.isi}</b>` : ''}</small><div class="langkah"><button type="button" data-a="kurang" data-v="${k}" aria-label="Kurang ${s.nama}">−</button><b>${troli[k]}</b><button type="button" data-a="tambah" data-v="${k}" aria-label="Tambah ${s.nama}">+</button></div></div>`; }).join('')}</div>
  <p class="lembut" style="margin:8px 0 0">Satu ${L.STOK.adunan.unit} cukup 10 keping. Adunan basi esok pagi, inti tahan lama. ${S.hari === 1 ? 'Malam pertama, 2 baldi dah cukup.' : ''}</p></section>
  <section class="kad"><div class="hrg"><h3>Harga sekeping</h3><b id="hrgN">${rm(S.harga)}</b></div><input id="hrg" type="range" min="2" max="6" step=".5" value="${S.harga}" aria-label="Harga sekeping"><p class="lembut" id="hrgT">${teksHarga(laku)}</p><p class="lembut" style="margin:0">Apam campur (kacang + jagung) dijual RM1 lebih.</p></section>
  <section class="kad"><h3>Bank Tabung Ayam</h3><p class="lembut">Bawa balik cash banyak lepas niaga, ada risiko tercicir. Upgrade dan van pula bayar guna duit bank.</p><div class="sasar"><i style="width:${S.van ? 100 : Math.min(100, S.bank / L.VAN * 100)}%"></i></div><p class="lembut" style="margin:5px 0 9px">${S.van ? 'Van niaga dah jadi milik kau!' : `Impian: van niaga sendiri, ${rm(L.VAN)}`}</p><div class="dua"><button class="btn" type="button" data-a="atm">Pergi ATM</button><button class="btn" type="button" data-a="van" ${S.van || S.bank < L.VAN ? 'disabled' : ''}>${S.van ? 'Dah beli' : 'Beli van'}</button></div></section>
  <section class="kad"><h3>Upgrade gerai</h3><div class="naik">${Object.keys(L.UPGRADE).filter(k => !L.UPGRADE[k].perlu || S.up[L.UPGRADE[k].perlu]).map(k => { const u = L.UPGRADE[k]; return `<div><div class="g">${gb(k === 'speaker' ? 'laung' : 'up_' + k)}</div><div><b>${u.nama}</b><small>${u.info}</small></div><button type="button" data-a="up" data-v="${k}" ${S.up[k] || S.bank < u.harga ? 'disabled' : ''}>${S.up[k] ? 'Ada' : rm(u.harga)}</button></div>`; }).join('')}</div></section>
  <div id="mula"><button class="btn emas" type="button" data-a="buka" ${cukup && S.stok.adunan + troli.adunan ? '' : 'disabled'}>${!(S.stok.adunan + troli.adunan) ? 'Beli adunan dulu' : cukup ? `Buka gerai · bayar ${rm(kos + T.sewa)}` : `Cash tak cukup · perlu ${rm(kos + T.sewa)}`}</button></div>`;
  $('hrg').oninput = e => { S.harga = +e.target.value; $('hrgN').textContent = rm(S.harga); $('hrgT').textContent = teksHarga(S.harga - p.pesaing); simpan(); };
}
const teksHarga = d => d < 0 ? 'Lagi murah dari gerai sebelah. Lebih ramai datang, untung nipis.' : d === 0 ? 'Sama dengan gerai sebelah.' : d <= .5 ? 'Mahal sikit dari gerai sebelah. Kurang sikit orang.' : 'Jauh lebih mahal dari gerai sebelah. Ramai akan lari ke sana.';

/* ---------- ATM ---------- */
let atmMod = 'simpan', atmLepas = null;
function atm(lepas) {
  if (lepas !== undefined) { atmLepas = lepas; atmMod = 'simpan'; } const malam = !!atmLepas, ada = atmMod === 'simpan' ? S.tunai : S.bank;
  lapis(`${ART.has('atm') ? `<img class="gb" src="${url('atm')}" alt="">` : ''}<h2>Bank Tabung Ayam</h2><div class="pilihan">${[['simpan', 'Simpan'], ['keluar', 'Keluarkan'], ['penyata', 'Penyata']].map(([k, t]) => `<button type="button" data-a="atmMod" data-v="${k}" class="${atmMod === k ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="sk">${atmMod === 'penyata' ? `<b>Baki ${rm(S.bank)}</b><div class="senarai">${S.log.slice(0, 7).map(x => `<div><span>Hari ${x.hari} · ${x.apa}</span><b>${x.n < 0 ? '−' : '+'}${rm(Math.abs(x.n))}</b></div>`).join('') || 'Belum ada transaksi.'}</div>` : `<div>Baki bank<div class="bk">${rm(S.bank)}</div></div><div>Cash dalam poket: <b>${rm(S.tunai)}</b></div><div class="jml">${[10, 50, 100].map(n => `<button type="button" data-a="atmN" data-v="${n}" ${ada < n ? 'disabled style="opacity:.4"' : ''}>RM${n}</button>`).join('')}<button type="button" data-a="atmN" data-v="semua" ${ada <= 0 ? 'disabled style="opacity:.4"' : ''}>Semua</button></div>${malam ? '<div>Tinggalkan sikit cash untuk stok dan sewa esok.</div>' : ''}`}</div>
  <button class="btn emas" type="button" data-a="atmTutup">${malam ? 'Balik rumah' : 'Ambil kad'}</button>`, 'atm');
}

/* ---------- NIAGA ---------- */
let terakhir = 0, kunciO = '', kunciD = '', kunciT = '';
function mulaNiaga() {
  if (!L.beli(S, troli)) return; troli = { adunan: 0, kacang: 0, jagung: 0 }; const tp = tapakKini(); N = L.buka(S, tp); if (!N) return rumah();
  audio(); jeda = false; kunciO = kunciD = kunciT = '';
  $('rumah').classList.add('sorok'); $('niaga').classList.remove('sorok'); const b = $('babak'); b.className = tp; const l = $('langit'), bg = 'bg_' + tp; l.className = ART.has(bg) ? 'art' : ''; l.style.backgroundImage = ART.has(bg) ? `url(${url(bg)})` : '';
  for (const [id, n] of [['kaunter', 'kaunter'], ['kanopi', 'kanopi']]) { $(id).style.background = ART.has(n) ? `url(${url(n)}) center/100% 100% no-repeat` : ''; }
  $('pesaing').innerHTML = (ART.has('pesaing') ? `<img src="${url('pesaing')}" alt="">` : '<div class="olok">🎪</div>') + `<span>${rm(N.p.pesaing)}</span>`;
  $('kuali').className = N.kuali.length === 3 ? 't3' : ''; $('kuali').innerHTML = N.kuali.map((_, i) => `<button type="button" class="kw" data-k="${i}" aria-label="Kuali ${i + 1}"><div class="p ${ART.has('kuali') ? 'art' : ''}" ${ART.has('kuali') ? `style="background-image:url(${url('kuali')})"` : ''}><div class="d"></div></div><div class="c"><i></i></div><div class="t"></div></button>`).join('');
  $('hTapak').textContent = `${N.p.hari} · ${N.T.nama}`; terakhir = performance.now(); lukis(); requestAnimationFrame(gelung);
  berita(S.hari === 1 ? 'Malam pertama! Tap kuali untuk tuang adunan.' : S.hari === 2 ? 'Gerai sebelah suka buat promosi. Balas dengan LAUNG!' : N.p.peluang >= 60 ? 'Langit gelap malam ni. Siap sedia tarik kanopi.' : 'Dah lepas Maghrib. Lampu dah pasang, gerai dah buka!', 5000);
}
function gelung(t) {
  if (!N) return; let dt = Math.min(.1, (t - terakhir) / 1000); terakhir = t;
  if (!jeda) { while (dt > 0 && !N.tamat) { L.step(S, N, Math.min(dt, .05)); dt -= .05; } peristiwa(); lukis(); if (N.tamat) return habis(); }
  requestAnimationFrame(gelung);
}
function peristiwa() {
  for (const e of N.ev.splice(0)) {
    if (e.k === 'bayar') { bunyi.duit(); terbang(e.i, '+' + rm(e.bayar + e.tip) + (e.tip ? ' tip!' : '')); }
    else if (e.k === 'lari') { bunyi.lari(); berita({ sabar: 'Alamak, pelanggan tak sanggup tunggu.', tawar: 'Tak dapat kurang, dia terus blah.', curi: 'Pelanggan lari ke gerai sebelah!' }[e.sebab]); }
    else if (e.k === 'masak') bunyi.siap(); else if (e.k === 'hangus') { bunyi.hangus(); }
    else if (e.k === 'mendung') { bunyi.guruh(); berita('Guruh! Cepat tarik kanopi!', 4000); }
    else if (e.k === 'hujan') { hujanBunyi(true); if (L.lindung(N)) berita('Kanopi dah siap. Orang mula berteduh kat gerai kau!', 4000); }
    else if (e.k === 'reda') { hujanBunyi(false); berita('Hujan dah reda.'); }
    else if (e.k === 'basah') berita('Adunan kena hujan! Tarik kanopi!'); else if (e.k === 'promo') { bunyi.promo(); berita('Gerai sebelah buat promosi! Tekan LAUNG untuk lawan.', 4500); }
  }
}
function terbang(i, s) { const e = document.createElement('div'); e.className = 'wang'; e.textContent = s; e.style.left = (i * 25 + 12.5) + '%'; e.style.top = '50%'; $('babak').append(e); setTimeout(() => e.remove(), 1000); }
const campur = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
function lukis() {
  const m = L.jam(N); $('hJam').textContent = `${Math.floor(m / 60) - 12}:${String(Math.floor(m % 60)).padStart(2, '0')} mlm`; $('hDuit').textContent = rm(N.kutip); $('bar').firstChild.style.width = N.t / L.MALAM * 100 + '%';
  const b = $('babak'); b.classList.toggle('mendung', N.langit === 'mendung'); b.classList.toggle('hujan', N.langit === 'hujan'); $('kanopi').style.height = N.langit === 'cerah' ? '0' : N.tarik / N.perlu * 17 + '%';
  const tk = N.langit !== 'cerah' && !L.lindung(N); $('tarik').classList.toggle('sorok', !tk); if (tk) $('tarik').textContent = `Tarik kanopi! ${N.perlu - N.tarik}`; $('pesaing').classList.toggle('promo', N.promo > 0);
  const kO = N.orang.map(o => o ? `${o.id}:${o.qty}:${o.dapat}:${o.diskaun}:${o.tawar ? 1 : 0}` : '-').join();
  if (kO !== kunciO) {
    const g = $('orang'); if (!g.children.length) g.innerHTML = '<div></div>'.repeat(4);
    N.orang.forEach((o, i) => { const c = g.children[i], id = o ? String(o.id) : ''; if (c.dataset.id !== id) { c.dataset.id = id; c.innerHTML = o ? `<div class="org"><div class="buih"></div><div class="w">${muka(o.siapa)}</div></div>` : ''; c.style.height = '100%'; c.style.minWidth = 0; }
      if (o) c.querySelector('.buih').innerHTML = `<div class="o">${apam(o.jenis)}${o.qty - o.dapat > 1 ? `×${o.qty - o.dapat}` : ''}</div><span class="n">${o.tawar ? 'Boleh kurang?' : NAMA[o.jenis] + (o.diskaun ? ' −RM1' : '')}</span><div class="sb"><i></i></div>`; }); kunciO = kO;
  }
  N.orang.forEach((o, i) => { if (!o) return; const c = $('orang').children[i], s = c.querySelector('.sb'), h = o.sabar / o.maks; s.firstChild.style.width = h * 100 + '%'; s.className = 'sb' + (h < .25 ? ' m' : h < .5 ? ' k' : ''); c.firstChild.classList.toggle('marah', h < .25); });
  const kD = N.dulang.join(); if (kD !== kunciD || !$('dulang').children.length) { $('dulang').innerHTML = [0, 1, 2, 3].map(i => `<button type="button" data-d="${i}" aria-label="${N.dulang[i] ? 'Buang ' + NAMA[N.dulang[i]] : 'Dulang kosong'}">${N.dulang[i] ? apam(N.dulang[i]) : ''}</button>`).join(''); kunciD = kD; }
  N.kuali.forEach((k, i) => {
    const e = $('kuali').children[i], f = L.fasa(N, k), d = e.querySelector('.d'), kn = f + (k ? k.kacang + '' + k.jagung : ''); e.className = `kw ${f}${N.pilih === i && k ? ' on' : ''}`;
    if (e.dataset.kn !== kn) { e.dataset.kn = kn; const im = { mentah: 'apam_mentah', masak: 'apam_masak', hangus: 'apam_hangus' }[f]; d.innerHTML = (ART.has(im) ? `<img src="${url(im)}" alt="">` : '') + (k && k.kacang ? '<div class="in kacang"></div>' : '') + (k && k.jagung ? '<div class="in jagung"></div>' : ''); d.dataset.art = ART.has(im) ? 1 : ''; e.querySelector('.t').textContent = f === 'kosong' ? 'Tuang' : f === 'mentah' ? (k.kacang || k.jagung ? '' : 'Letak inti') : f === 'masak' ? (k.kacang || k.jagung ? 'Lipat!' : 'Letak inti!') : 'Hangus, buang'; }
    const p = k ? Math.min(1, k.t / N.masak) : 0, q = k ? Math.max(0, k.t / N.masak - 1) / .95 : 0; d.style.background = !k || d.dataset.art ? 'none' : f === 'hangus' ? '#2b1a14' : p < 1 ? campur([255, 244, 214], [240, 178, 82], p) : campur([240, 178, 82], [150, 84, 38], q * q);
    e.querySelector('.c').style.visibility = k && f !== 'hangus' ? '' : 'hidden'; e.querySelector('.c i').style.width = (f === 'masak' ? (1 - q) * 100 : p * 100) + '%';
  });
  document.querySelectorAll('[data-inti]').forEach(e => { const k = e.dataset.inti, h = gb(k) + NAMA[k] + ' ' + S.stok[k]; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; e.classList.toggle('kosong', !S.stok[k]); } });
  const cd = Math.ceil(N.laungCd), lh = gb('laung') + (cd ? cd + 's' : 'LAUNG!'); if ($('laung').dataset.h !== lh) { $('laung').dataset.h = lh; $('laung').innerHTML = lh; $('laung').classList.toggle('cd', cd > 0); }
  $('hAdunan').textContent = S.stok.adunan;
  const ti = N.orang.findIndex(o => o && o.tawar), kT = ti < 0 ? '' : ti + ':' + N.orang[ti].id; if (kT !== kunciT) {
    kunciT = kT; const e = $('tawar'); e.classList.toggle('sorok', ti < 0); if (ti >= 0) { const o = N.orang[ti]; e.innerHTML = `<p>${{ santai: '😄 "Kurang seringgit boleh? Saja tanya je."', biasa: '🙂 "Kurang lagi seringgit boleh?"', tegas: '😤 "Mahalnya! Kurang seringgit, kalau tak saya pergi sebelah."' }[o.tawar.mood]}</p><div class="b"><button type="button" data-t="boleh">Boleh<br>−RM1</button><button type="button" data-t="tambah" ${o.qty > 2 ? 'disabled' : ''}>Tambah satu, baru kurang</button><button type="button" data-t="tak">Maaf, tak boleh</button></div>`; e.dataset.i = ti; }
  }
}
const MESEJ = { habis_adunan: 'Adunan dah habis. Boleh tutup awal.', tiada_inti: 'Letak kacang atau jagung dulu.', dulang_penuh: 'Dulang penuh. Tap apam kat dulang untuk buang.', habis_kacang: 'Kacang dah habis.', habis_jagung: 'Jagung dah habis.', pilih_kuali: 'Tap kuali yang nak diletak inti.', tuang_dulu: 'Tuang adunan dulu.' };
$('niaga').addEventListener('pointerdown', ev => {
  if (!N || N.tamat || jeda) return; const e = ev.target.closest('button'); if (!e || e.disabled) return; let r;
  if (e.dataset.k) { r = L.tapKuali(S, N, +e.dataset.k); if (r === 'tuang') bunyi.tuang(); else if (r === 'dulang') bunyi.inti(); else if (r === 'buang') bunyi.hangus(); if (S.hari === 1 && r === 'tuang' && !N.jual) berita('Tap Kacang atau Jagung ikut order. Campur (+RM1), letak dua-dua.', 5000); if (S.hari === 1 && r === 'hidang' && N.jual < 2) berita('Cantik! Apam terus sampai ke pelanggan.'); }
  else if (e.dataset.inti) { r = L.tapInti(S, N, e.dataset.inti); if (r === 'inti') { bunyi.inti(); if (S.hari === 1 && !N.jual) berita('Tunggu bingkai hijau, lepas tu tap kuali untuk lipat.', 5000); } }
  else if (e.dataset.d) { if (L.buangDulang(N, +e.dataset.d)) toast('Dah buang.'); }
  else if (e.dataset.t) { r = L.tawar(S, N, +$('tawar').dataset.i, e.dataset.t); toast({ setuju: 'Ok, kurang seringgit.', tambah: 'Jadi! Dia tambah satu lagi.', taknak: 'Dia nak satu je, muka dah masam.', akur: 'Ok lah, dia bayar harga biasa.', blah: 'Dia blah!' }[r] || ''); bunyi.inti(); r = ''; }
  else if (e.id === 'tarik') { L.tarikKanopi(N); bunyi.tarik(); if (L.lindung(N)) berita('Kanopi siap! Orang datang berteduh.'); }
  else if (e.id === 'laung') { if (L.laung(S, N)) { bunyi.laung(); berita('"Apam balik panas-panas! Mari mari!"'); } }
  else if (e.id === 'jeda') return rehat();
  else if (e.id === 'tutup') return tanyaTutup();
  if (MESEJ[r]) { toast(MESEJ[r]); bunyi.salah(); } lukis();
});
function rehat() { if (!N || N.tamat || jeda) return; jeda = true; hujanBunyi(false); lapis('<h2>Rehat kejap</h2><p>Masa berhenti. Pelanggan tak ke mana.</p><button class="btn emas" type="button" data-a="sambung">Sambung niaga</button>'); }
function tanyaTutup() { jeda = true; hujanBunyi(false); const buka = L.jam(N) < L.ATM_TUTUP; lapis(`<h2>Tutup gerai sekarang?</h2><p>${buka ? 'ATM masih buka sampai 10:00 malam. Sempat bank in duit malam ni.' : 'ATM dah tutup pukul 10:00 tadi.'} Adunan yang tinggal (${S.stok.adunan}) akan basi.</p><button class="btn emas" type="button" data-a="tutupYa">Tutup gerai</button><button class="btn" type="button" data-a="sambung">Niaga lagi</button>`); }
document.addEventListener('visibilitychange', () => { if (document.hidden) rehat(); });
let hasil = null;
function habis() {
  peristiwa(); hujanBunyi(false); const tb = S.terbaik; hasil = L.tutup(S, N); const h = hasil, p = L.risiko(S.tunai), bk = S.hari; if (h.bintang === 3) { bunyi.siap(); setTimeout(bunyi.siap, 250); }
  lapis(`<h2>${h.kutip > tb && bk > 1 ? 'Rekod baru!' : 'Tutup gerai'}</h2><div class="bt" aria-label="${h.bintang} bintang">${[1, 2, 3].map(i => `<i class="${i <= h.bintang ? 'on' : ''}">⭐</i>`).join('')}</div><div class="senarai"><div><span>Kutipan</span><b>${rm(h.kutip)}</b></div><div><span>Apam terjual</span><b>${h.jual}</b></div>${h.tip ? `<div><span>Tip</span><b>${rm(h.tip)}</b></div>` : ''}<div><span>Pelanggan lari</span><b>${h.lari}${h.dicuri ? ` (${h.dicuri} ke sebelah)` : ''}</b></div>${h.hangus ? `<div><span>Apam hangus</span><b>${h.hangus}</b></div>` : ''}<div><span>Adunan basi</span><b>${h.buang}</b></div><div><span>Cash dalam poket</span><b>${rm(S.tunai)}</b></div></div>
  ${h.atm ? '<p>ATM masih buka. Nak singgah bank in dulu?</p><button class="btn emas" type="button" data-a="atmMalam">Singgah ATM</button>' : `<p>ATM dah tutup.${p && S.hari > 1 ? ` Bawa balik ${rm(S.tunai)}, ada ${Math.round(p * 100)}% risiko tercicir sikit.` : ' Malam ni jalan balik selamat.'}</p>`}<button class="btn ${h.atm ? '' : 'emas'}" type="button" data-a="balik">Balik rumah</button>`);
}
function balik() { const c = L.pulang(S); hasil = null; simpan(); tutupLapis(); rumah(); $('rumah').scrollTop = 0; if (c) { bunyi.lari(); lapis(`<h2>Alamak, tercicir!</h2><p>${rm(c)} jatuh masa jalan balik. Esok cuba tutup sebelum 10 malam dan singgah ATM.</p><button class="btn emas" type="button" data-a="tutupL">Redha</button>`); } }

document.addEventListener('click', ev => {
  const e = ev.target.closest('[data-a]'); if (!e || e.disabled) return; const a = e.dataset.a, v = e.dataset.v, sk = $('rumah').scrollTop, segar = () => { simpan(); rumah(); $('rumah').scrollTop = sk; };
  if (a === 'tambah') { troli[v] = Math.min(9, troli[v] + 1); bunyi.inti(); segar(); } else if (a === 'kurang') { troli[v] = Math.max(0, troli[v] - 1); segar(); }
  else if (a === 'tapak') { tapakPilih = v; segar(); } else if (a === 'buka') mulaNiaga(); else if (a === 'up') { if (L.naikTaraf(S, v)) { bunyi.siap(); toast(L.UPGRADE[v].nama + ' dah dipasang!'); } segar(); }
  else if (a === 'senyap') { senyap = !senyap; try { localStorage.setItem(SIMPAN + '_senyap', senyap ? '1' : '0'); } catch (x) { } segar(); }
  else if (a === 'atm') atm(null); else if (a === 'atmMod') { atmMod = v; atm(); } else if (a === 'atmMalam') atm('balik');
  else if (a === 'atmN') { const f = atmMod === 'simpan' ? 'bankIn' : 'keluar', n = v === 'semua' ? (atmMod === 'simpan' ? S.tunai : S.bank) : +v; if (L[f](S, n)) bunyi.duit(); if (!hasil) simpan(); atm(); }
  else if (a === 'atmTutup') { if (atmLepas) balik(); else { tutupLapis(); segar(); } }
  else if (a === 'van') { if (L.beliVan(S)) { bunyi.siap(); segar(); lapis(`${ART.has('van') ? `<img class="gb" style="height:150px;margin:auto" src="${url('van')}" alt="">` : '<div class="bt">🚐</div>'}<h2>Van niaga sendiri!</h2><p>Dari satu kuali kecil, sekarang kau ada van. Mak bangga gila. Niaga boleh diteruskan macam biasa.</p><button class="btn emas" type="button" data-a="tutupL">Alhamdulillah</button>`); } }
  else if (a === 'tutupL') tutupLapis(); else if (a === 'balik') balik();
  else if (a === 'sambung') { tutupLapis(); jeda = false; terakhir = performance.now(); if (N && N.langit === 'hujan') hujanBunyi(true); }
  else if (a === 'tutupYa') { jeda = false; N.tamat = true; }
});
window.LMUI = { get S() { return S; }, get N() { return N; } };
fetch('sprites/list.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).catch(() => []).then(l => { ART = new Set(l); rumah(); });
