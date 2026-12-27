/* Lepas Maghrib - peraturan game (tiada paparan, boleh jalan dalam Node). Semua angka balance ada di sini. */
(function (root) {
  const HARI = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'], TAPAK = { padang: 'Padang Sekolah', surau: 'Simpang Surau', lrt: 'Bawah LRT' }, JADUAL = ['padang', 'surau', 'lrt', 'padang', 'surau', 'lrt', 'padang'];
  /* cara: biasa = tunggu masak | balik = kena terbalikkan sekali | gunting = sekali tap bila siap | kacau = tap laju-laju | terus = tak payah masak | isi = tuang, jangan melimpah
     menu: inti yang perlu, harga, malam mula keluar */
  const JUALAN = {
    apam: { nama: 'Apam Balik', cara: 'biasa', masak: 4, tahan: 11, mula: 'Tuang', inti: { kacang: 'Kacang', jagung: 'Jagung' }, menu: [[['kacang'], 3, 1], [['jagung'], 4, 2], [['kacang', 'jagung'], 5, 4]] },
    lekor: { nama: 'Keropok Lekor', cara: 'biasa', masak: 3.6, tahan: 10, mula: 'Goreng', inti: { cili: 'Sos cili', mayo: 'Mayo' }, menu: [[['cili'], 3, 1], [['mayo'], 4, 2], [['cili', 'mayo'], 5, 4]] },
    nasi: { nama: 'Nasi Berlauk', cara: 'terus', masak: .3, tahan: 999, mula: 'Nasi', inti: { ayam: 'Ayam', telur: 'Telur', sayur: 'Sayur' }, menu: [[['ayam'], 3, 1], [['telur'], 3, 1], [['ayam', 'sayur'], 4, 2], [['telur', 'sayur'], 4, 2], [['ayam', 'telur', 'sayur'], 6, 4]] },
    kuih: { nama: 'Kuih-muih', cara: 'terus', masak: .3, tahan: 999, mula: 'Bekas', inti: { seri: 'Seri muka', karipap: 'Karipap', onde: 'Onde-onde' }, menu: [[['seri'], 3, 1], [['karipap'], 3, 1], [['onde'], 3, 2], [['seri', 'karipap'], 4, 2], [['karipap', 'onde'], 4, 4], [['seri', 'karipap', 'onde'], 6, 4]] },
    air: { nama: 'Air Balang', cara: 'isi', masak: 1.7, tahan: 4.5, mula: 'Cawan', inti: { sirap: 'Sirap', oren: 'Oren', melon: 'Melon' }, menu: [[['sirap'], 3, 1], [['oren'], 3, 1], [['melon'], 4, 2], [['sirap', 'melon'], 5, 4]] },
    satay: { nama: 'Satay', cara: 'balik', masak: 5, tahan: 10, mula: 'Bakar', inti: { kuah: 'Kuah kacang', timun: 'Timun' }, menu: [[['kuah'], 4, 1], [['timun'], 4, 2], [['kuah', 'timun'], 6, 4]] },
    gunting: { nama: 'Ayam Gunting', cara: 'gunting', masak: 4, tahan: 11, mula: 'Goreng', inti: { pedas: 'Serbuk cili', keju: 'Serbuk keju' }, menu: [[['pedas'], 4, 1], [['keju'], 5, 2], [['pedas', 'keju'], 6, 4]] },
    ckt: { nama: 'Char Kuey Teow', cara: 'kacau', masak: 4, tahan: 10, mula: 'Kuali', inti: { udang: 'Udang', telur: 'Telur' }, menu: [[['udang'], 4, 1], [['telur'], 4, 2], [['udang', 'telur'], 6, 4]] },
  };
  const MALAM = 75, SLOT = 3, PERLU = 3, ORANG = 10;
  const UPGRADE = { kuali: { nama: 'Tempat masak ketiga', info: 'Buat 3 sekali', harga: 120 }, api: { nama: 'Kerja laju', info: 'Siap 30% lagi cepat', harga: 180 }, lampu: { nama: 'Lampu lip-lap', info: 'Lagi ramai datang', harga: 240 }, kerusi: { nama: 'Kerusi', info: 'Pelanggan lagi sabar', harga: 300 }, kanopi: { nama: 'Kanopi automatik', info: 'Hujan? Dia buka sendiri', harga: 380 }, van: { nama: 'Van niaga', info: 'Semua gerai: setiap jualan +RM1', harga: 1200, semua: true }, radio: { nama: 'Radio', info: 'Semua gerai: pelanggan 10% lagi sabar', harga: 60, semua: true } };
  /* pekerja: upah dibayar setiap malam dari kutipan */
  const PEKERJA = { masak: { nama: 'Pak Din', kerja: 'Tukang masak', info: 'Mula masak dan letak inti', upah: 20, setiap: 2.6, rupa: 5 }, hidang: { nama: 'Aina', kerja: 'Pembantu', info: 'Angkat, hantar dan halau kucing', upah: 15, setiap: 1.8, rupa: 1 }, wang: { nama: 'Cik Ros', kerja: 'Juruwang', info: 'Kira baki, layan orang tawar, tangkap yang lari', upah: 8, setiap: 1.2, rupa: 9 } };
  /* satu impian pada satu masa, boleh bayar sikit-sikit */
  const IMPIAN = [{ id: 'kampung', nama: 'Rumah kampung', harga: 500 }, { id: 'tunang', nama: 'Majlis tunang', harga: 300 }, { id: 'kahwin', nama: 'Majlis kahwin', harga: 1000 }, { id: 'teres', nama: 'Rumah teres', harga: 2200 }, { id: 'banglo', nama: 'Banglo', harga: 5000 }], FAMILY = 10;
  /* untung rugi: modal setiap malam, ramalan malam (sama untuk semua gerai), dan paling banyak satu kejadian semalam */
  const BERSIH = 5, AMAN = 3;
  const SUNYI = ['Final bola malam ni', 'Hujung bulan, orang jimat', 'Jalan masuk kena tutup', 'Angin kuat, orang duduk rumah'], RAMAI = ['Malam gaji', 'Rombongan bas singgah', 'Pasar malam tengah viral', 'Cuti sekolah'];
  /* bahan dibeli ikut jualan biasa gerai tu, jadi adil untuk yang main laju atau perlahan */
  const biasaDapat = S => { const g = kini(S); return g.purata || (g.hari > 1 ? Math.max(20, g.terbaik * .6) : 20); }, modal = S => S.malam <= 1 ? 0 : Math.max(5, Math.round(biasaDapat(S) * .35)), sewa = S => Math.max(3, Math.round(modal(S) * .3));
  const dadu = (S, m) => { const x = Math.sin(m * 127.1 + S.biji) * 43758.5453; return x - Math.floor(x); };
  function ramal(S) { const m = S.malam, x = dadu(S, m), biasa = { jenis: 'biasa', kadar: 1, sasar: 1, sebab: '' }; if (m <= AMAN) return biasa; if (x < .24) return m - 1 > AMAN && dadu(S, m - 1) < .24 ? biasa : { jenis: 'sunyi', kadar: .17, sasar: .4, sebab: SUNYI[m % 4] }; return x > .84 ? { jenis: 'ramai', kadar: 1.6, sasar: 1.25, lebih: 1, sebab: RAMAI[m % 4] } : biasa; }
  function rehat(S) { const n = Math.min(S.duit, sewa(S)); S.duit -= n; S.malam++; S.berkat = S.gembira = false; return n; }
  const BARU = { 2: ['Kira baki', 'Kadang-kadang pelanggan bagi duit besar. Tekan baki yang betul, dapat tip.'], 3: ['Hati-hati hujan!', 'Belum hujan lagi. Bila guruh, butang kuning TARIK KANOPI keluar sendiri kat tengah. Tap 3 kali je.'], 5: ['Ada yang nak tawar!', 'Muka senyum, boleh tolak. Muka masam, baik bagi kurang.'], 6: ['Gerai sebelah buat promosi!', 'Tap LAUNG untuk panggil orang balik.'] };
  const kosong = () => ({ hari: 1, up: {}, terbaik: 0, bintang: 0 }), baru = () => ({ v: 3, duit: 0, van: false, radio: false, siaran: 0, pilih: 'apam', gerai: {}, kerja: {}, impian: { i: 0, bayar: 0 }, berkat: false, gembira: false, zakat: 0, family: 0 }), lengkap = S => { S = Object.assign(baru(), S); S.malam ||= 1 + Object.values(S.gerai).reduce((n, g) => n + g.hari - 1, 0); S.biji ||= 1 + Math.floor(Math.random() * 9999); return S; }, kini = S => S.gerai[S.pilih] ||= kosong(), ada = (S, u) => UPGRADE[u].semua ? !!S[u] : !!kini(S).up[u];
  const dariV2 = o => { const S = baru(); S.duit = o.duit; S.van = !!o.up.van; const { van, ...up } = o.up; S.gerai.apam = { hari: o.hari, up, terbaik: o.terbaik, bintang: o.bintang }; return S; };
  const kunci = a => [...a].sort().join('+'), subset = (a, b) => a.every(x => b.includes(x)), sasaran = h => { const a = 24 + Math.min(h - 1, 12) * 3; return [a, Math.round(a * 1.6), Math.round(a * 2.2)]; };
  function buka(S, r) {
    r = r || Math.random; const g = kini(S), h = g.hari, J = JUALAN[S.pilih], R = ramal(S), KJ = ['kucing', 'lari', ...(J.cara === 'terus' ? [] : ['periksa']), ...(J.cara === 'terus' || J.cara === 'isi' ? [] : ['gas'])];
    return { ramal: R, modal: modal(S), unit: Math.max(4, Math.round(biasaDapat(S) * .2)), kos: [], rosak: null, jadi: null, kejadian: h > AMAN && S.malam > AMAN && r() < .65 ? { k: KJ[(r() * KJ.length) | 0], t: 14 + r() * 36 } : null, r, h, J, jual_: S.pilih, menu: J.menu.filter(m => m[2] <= h).map(m => ({ isi: m[0], k: kunci(m[0]), harga: m[1], hari: m[2] })), t: 0, tapak: JADUAL[(S.malam - 1) % 7], sasar: sasaran(h).map(x => Math.round(x * R.sasar)), kuali: Array.from({ length: g.up.kuali ? 3 : 2 }, () => null), pilih: -1, masak: J.masak * (g.up.api ? .7 : 1), orang: Array(SLOT).fill(null), simpan: [], id: 1, lagi: .6, kutip: 0, jual: 0, lari: 0, combo: 0, viral: 0,
      hujan: h === 3 || (h > 3 && r() < .4) ? 18 + r() * 25 : 0, langit: 'cerah', lt: 0, tarik: 0, promoT: h === 6 || (h > 6 && r() < .6) ? 22 + r() * 25 : 0, promo: 0, laung: 0, baki: null, ev: [], tamat: false,
      sabar: (g.up.kerusi ? 1.35 : 1) * (S.radio ? 1.1 : 1) * (S.berkat ? 1.1 : 1) * (1 + S.impian.i * .05), viralPerlu: S.gembira ? 6 : 8, kerja: Object.fromEntries(Object.keys(PEKERJA).filter(k => S.kerja[k]).map(k => [k, 1])) };
  }
  const lindung = N => N.tarik >= PERLU;
  function fasa(N, k) { if (!k) return 'kosong'; const c = N.J.cara; if (c === 'balik' && !k.balik && k.t >= N.masak / 2) return 'balik'; if (k.t < N.masak) return c === 'kacau' && k.isi.length ? 'kacau' : 'mentah'; if (k.t >= N.masak + N.J.tahan) return 'hangus'; return c === 'gunting' && k.potong < 3 ? 'gunting' : 'masak'; }
  const fasaI = (N, i) => N.rosak && N.rosak.i === i ? 'rosak' : fasa(N, N.kuali[i]);
  function datang(S, N) {
    const i = N.orang.findIndex(o => !o); if (i < 0) return; const h = N.h, r = N.r, sibuk = N.orang.filter(Boolean).map(o => o.rupa); let rupa; do rupa = (r() * ORANG) | 0; while (sibuk.includes(rupa));
    const baharu = N.menu.filter(m => m.hari === h && h > 1), m = baharu.length && r() < .35 ? baharu[(r() * baharu.length) | 0] : N.menu[(r() * N.menu.length) | 0], s = (h === 1 ? 40 : Math.max(20, 32 - h * .8)) * N.sabar;
    const o = { id: N.id++, rupa, isi: m.isi, jenis: m.k, harga: m.harga, qty: h > 2 && r() < .22 ? 2 : 1, dapat: 0, sabar: s, maks: s, kurang: 0, tawar: 0, masam: false };
    if (h >= 5 && r() < (h === 5 ? .35 : .2) && !N.orang.some(x => x && x.tawar)) { o.tawar = 8; o.masam = r() < .5; }
    N.orang[i] = o; N.ev.push({ k: 'datang', i }); for (let a = 0; a < N.simpan.length;) if (hulur(S, N, N.simpan[a], 'simpan')) N.simpan.splice(a, 1); else a++;
  }
  function pergi(N, i, sebab) { N.orang[i] = null; N.lari++; N.combo = 0; N.ev.push({ k: 'lari', i, sebab }); }
  function hulur(S, N, j, dari) {
    let b = -1; N.orang.forEach((o, i) => { if (o && o.jenis === j && (b < 0 || o.sabar < N.orang[b].sabar)) b = i; }); if (b < 0) return false;
    const o = N.orang[b]; o.dapat++; o.tawar = 0; o.sabar = Math.min(o.maks, o.sabar + 5); const siap = o.dapat >= o.qty; N.jual++; N.ev.push({ k: 'hidang', i: b, j, dari, siap });
    if (siap) { const laju = o.sabar / o.maks > .5; let n = (o.harga + (S.van ? 1 : 0) + (N.ramal.lebih || 0)) * o.qty - o.kurang + (laju ? 1 : 0); if (N.viral > 0) n *= 2; N.combo = laju ? N.combo + (N.viral > 0 ? 0 : 1) : 0; N.kutip += n; N.orang[b] = null; if (N.kejadian && N.kejadian.k === 'lari' && N.t > N.kejadian.t && !N.jadi && N.langit === 'cerah') { N.kejadian = null; if ('wang' in N.kerja) N.ev.push({ k: 'tangkap' }); else { N.jadi = { k: 'lari', t: 5, maks: 5, tap: 4, rm: n }; N.ev.push({ k: 'jadi', apa: 'lari' }); } } N.ev.push({ k: 'bayar', i: b, n, laju, combo: N.combo }); if (N.combo >= N.viralPerlu) { N.combo = 0; N.viral = 9; N.lagi = 0; N.ev.push({ k: 'viral' }); } if (N.h > 1 && !N.baki && !N.jadi && N.r() < .22) mintaBaki(N, n); }
    return true;
  }
  function mintaBaki(N, n) {
    const nota = [5, 10, 20, 50, 100].find(x => x > n); if (!nota) return; const b = nota - n; if ('wang' in N.kerja) { N.kutip++; N.ev.push({ k: 'kerja', siapa: 'wang', buat: 'baki' }); return; }
    const p = [b]; while (p.length < 3) { const x = b + [-2, -1, 1, 2, 5][(N.r() * 5) | 0]; if (x > 0 && x < nota && !p.includes(x)) p.push(x); else if (nota === 5 && p.length < 3) { const y = [1, 2, 3, 4].find(z => !p.includes(z)); p.push(y); } } p.sort((x, y) => x - y); N.baki = { harga: n, nota, baki: b, pilih: p, t: 10 }; N.ev.push({ k: 'baki' });
  }
  function jawabBaki(N, v) { const b = N.baki; if (!b) return ''; N.baki = null; if (v === b.baki) { N.kutip++; return 'betul'; } if (v > b.baki) { N.kutip = Math.max(0, N.kutip - (v - b.baki)); return 'lebih'; } N.combo = 0; return 'kurang'; }
  const caj = (N, nama, rm) => { N.kos.push({ nama, rm }); N.ev.push({ k: 'kos', nama, rm }); };
  /* tap butang besar masa kucing atau orang lari */
  function tapJadi(N) { const j = N.jadi; if (!j || !j.tap || --j.tap > 0) return ''; N.jadi = null; return j.k; }
  function kejadian(N, dt) {
    if (N.rosak && (N.rosak.t -= dt) <= 0) { N.rosak = null; N.ev.push({ k: 'gasok' }); }
    const j = N.jadi, q = N.kejadian; if (j && (j.t -= dt) <= 0) { N.jadi = null; if (j.k === 'lari') caj(N, 'Lari tak bayar', j.rm); else if (j.k === 'kucing') caj(N, 'Kucing curi', N.unit); else if (N.kuali.some(k => fasa(N, k) === 'hangus')) caj(N, 'Saman majlis', Math.round(N.unit * 2.5)); else { N.kutip += BERSIH; N.ev.push({ k: 'bersih', rm: BERSIH }); } }
    if (!q || q.k === 'lari' || N.t < q.t || j || N.baki || N.langit !== 'cerah' || N.promo > 0 || N.t > MALAM - 9) return;
    if (q.k === 'gas') { const a = N.kuali.map((k, i) => ['kosong', 'mentah', 'balik', 'kacau'].includes(fasa(N, k)) ? i : -1).filter(i => i >= 0); if (!a.length) return; N.rosak = { i: a[(N.r() * a.length) | 0], t: 15 }; N.rosakRM = Math.round(N.unit * 1.5); if (N.pilih === N.rosak.i) N.pilih = -1; }
    else N.jadi = q.k === 'kucing' ? { k: 'kucing', t: 5, maks: 5, tap: 2 } : { k: 'periksa', t: 9, maks: 9, tap: 0 };
    N.kejadian = null; N.ev.push({ k: 'jadi', apa: q.k });
  }
  function tapKuali(S, N, i) {
    if (N.rosak && N.rosak.i === i) { N.rosak = null; caj(N, 'Tong gas baru', N.rosakRM); return 'gas'; }
    const k = N.kuali[i], f = fasa(N, k); if (f === 'kosong') { N.kuali[i] = { t: 0, isi: [], potong: 0, balik: false }; N.pilih = i; return 'tuang'; } if (f === 'hangus') { N.kuali[i] = null; return 'buang'; }
    if (f === 'balik') { k.balik = true; return 'balik'; } if (f === 'kacau') { k.t += N.masak * .17; return 'kacau'; } if (f === 'gunting') { k.potong = 3; return 'gunting'; }
    if (!k.isi.length) { N.pilih = i; return 'inti'; } if (f === 'mentah') { N.pilih = i; return 'tunggu'; }
    const j = kunci(k.isi); if (hulur(S, N, j, i)) { N.kuali[i] = null; return 'hidang'; }
    if (N.orang.some(o => o && o.isi.length > k.isi.length && subset(k.isi, o.isi))) { N.pilih = i; return 'kurang'; }   // boleh jadi pesanan orang kalau tambah lagi
    if (N.simpan.length >= 3) return 'penuh'; N.simpan.push(j); N.kuali[i] = null; return 'simpan';
  }
  /* pesanan yang belum ada siapa buat, dan apa setiap kuali sedang jadi */
  function agih(N) {
    let mau = []; N.orang.forEach(o => { if (o) for (let a = o.dapat; a < o.qty; a++) mau.push({ isi: o.isi, k: o.jenis, s: o.sabar }); }); mau.sort((a, b) => a.s - b.s); const ambil = f => { const i = mau.findIndex(f); return i < 0 ? null : mau.splice(i, 1)[0]; };
    N.simpan.forEach(j => ambil(m => m.k === j)); const tuju = N.kuali.map(() => null), hidup = N.kuali.map((k, i) => k && !['hangus', 'rosak'].includes(fasaI(N, i)) ? i : -1).filter(i => i >= 0);
    hidup.forEach(i => { if (N.kuali[i].isi.length) tuju[i] = ambil(m => m.k === kunci(N.kuali[i].isi)); }); hidup.forEach(i => { if (N.kuali[i].isi.length && !tuju[i]) tuju[i] = ambil(m => subset(N.kuali[i].isi, m.isi)); }); hidup.forEach(i => { if (!N.kuali[i].isi.length) tuju[i] = ambil(() => true); }); return { tuju, mau };
  }
  function tapInti(N, inti) {
    const sah = i => { const k = N.kuali[i]; return k && !k.isi.includes(inti) && !['hangus', 'rosak'].includes(fasaI(N, i)) && N.menu.some(m => subset([...k.isi, inti], m.isi)); }, semua = N.kuali.map((_, i) => i).filter(sah); if (!semua.length) return -1;
    const { tuju } = agih(N); let b = semua.find(i => tuju[i] && tuju[i].isi.includes(inti)); if (b === undefined && semua.includes(N.pilih)) b = N.pilih; if (b === undefined) b = semua.find(i => !N.kuali[i].isi.length); if (b === undefined) b = semua.find(i => !tuju[i]); if (b === undefined) return -1;
    N.kuali[b].isi.push(inti); return b;
  }
  function tawar(N, i, ya) { const o = N.orang[i]; if (!o || !o.tawar) return ''; o.tawar = 0; if (ya) { o.kurang = 1; o.sabar = Math.min(o.maks, o.sabar + 5); return 'ok'; } if (o.masam) { pergi(N, i, 'tawar'); return 'lari'; } return 'akur'; }
  function tarik(N) { if (N.langit === 'cerah' || lindung(N)) return false; N.tarik++; return true; }
  function laung(N) { if (N.promo <= 0) return false; N.promo = 0; N.laung = 6; N.lagi = Math.min(N.lagi, .5); return true; }
  function step(S, N, dt) {
    if (N.tamat) return; const up = kini(S).up, c = N.J.cara; N.t += dt; N.viral = Math.max(0, N.viral - dt); N.laung = Math.max(0, N.laung - dt); N.promo = Math.max(0, N.promo - dt);
    if (N.hujan && N.t > N.hujan) { N.hujan = 0; N.langit = 'mendung'; N.lt = 5; N.ev.push({ k: 'mendung' }); if (up.kanopi) N.tarik = PERLU; }
    if (N.langit !== 'cerah' && (N.lt -= dt) <= 0) { if (N.langit === 'mendung') { N.langit = 'hujan'; N.lt = 15; N.ev.push({ k: 'hujan' }); } else { N.langit = 'cerah'; N.tarik = 0; N.ev.push({ k: 'reda' }); } }
    if (N.promoT && N.t > N.promoT) { N.promoT = 0; N.promo = 12; N.ev.push({ k: 'promo' }); }
    kejadian(N, dt); pekerja(S, N, dt); if (N.baki && (N.baki.t -= dt) <= 0) N.baki = null; const basah = N.langit === 'hujan' && !lindung(N);
    N.kuali.forEach((k, i) => { if (!k || (N.rosak && N.rosak.i === i)) return; const a = fasa(N, k); if (a === 'balik') return;   // tunggu diterbalikkan, tak hangus
      if (k.isi.length || (c !== 'isi' && k.t < N.masak * (c === 'kacau' ? .3 : .85))) k.t += dt * (a === 'kacau' ? .4 : 1); const b = fasa(N, k); if (a !== b) N.ev.push({ k: b, i }); });
    N.orang.forEach((o, i) => { if (!o) return; if (o.tawar && (o.tawar -= dt) <= 0) o.tawar = 0; o.sabar -= dt * (basah ? 3 : 1); if (o.sabar <= 0) pergi(N, i, 'sabar'); });
    if (N.t < MALAM - 5) { const f = (N.viral > 0 ? 2.2 : 1) * (N.laung > 0 ? 1.8 : 1) * (N.promo > 0 ? .3 : 1) * (basah ? .3 : 1) * (up.lampu ? 1.25 : 1) * N.ramal.kadar; if ((N.lagi -= dt * f) <= 0) { N.lagi = Math.max(2.2, 4 - N.h * .14) * (.75 + N.r() * .5); datang(S, N); } }
    if (N.t >= MALAM || (N.t >= MALAM - 5 && !N.orang.some(Boolean))) N.tamat = true;
  }
  const bintang = N => N.sasar.filter(s => N.kutip >= s).length;
  function tutup(S, N) { const g = kini(S); N.tamat = true; const b = bintang(N), rekod = N.kutip > g.terbaik && g.hari > 1; const u = upah(S), rugi = N.kos.reduce((n, x) => n + x.rm, 0), untung = Math.max(-S.duit, N.kutip - N.modal - u - rugi); S.duit += untung; if (N.ramal.jenis !== 'sunyi') g.purata = Math.round(g.purata ? g.purata * .7 + N.kutip * .3 : N.kutip); S.malam++; S.berkat = S.gembira = false; g.terbaik = Math.max(g.terbaik, N.kutip); g.bintang += b; g.hari++; return { b, rekod, upah: u, modal: N.modal, kos: N.kos, untung }; }
  function beli(S, id) { const u = UPGRADE[id]; if (ada(S, id) || S.duit < u.harga) return false; S.duit -= u.harga; if (u.semua) S[id] = true; else kini(S).up[id] = 1; return true; }
  /* kerja yang sedang menunggu: angkat (benda dah siap) dan masak (mula atau tambah inti) */
  function kerjaAngkat(N, tuju, f) { const i = f.findIndex((x, a) => x === 'hangus' || x === 'balik' || x === 'gunting' || (x === 'masak' && tuju[a] && kunci(N.kuali[a].isi) === tuju[a].k)); return i < 0 ? null : { apa: 'kuali', i }; }
  function kerjaMasak(N, tuju, mau, f) { let i = tuju.findIndex((m, a) => m && N.kuali[a] && !subset(m.isi, N.kuali[a].isi)); if (i >= 0) return { apa: 'inti', inti: tuju[i].isi.find(x => !N.kuali[i].isi.includes(x)) }; if ((i = f.indexOf('kacau')) >= 0) return { apa: 'kuali', i }; return mau.length && (i = f.indexOf('kosong')) >= 0 ? { apa: 'kuali', i } : null; }
  function petunjuk(N) {   // untuk tangan penunjuk
    if (N.langit !== 'cerah' && !lindung(N)) return { apa: 'tarik' }; if (N.jadi && N.jadi.tap) return { apa: 'jadi' }; if (N.promo > 0) return { apa: 'laung' }; const { tuju, mau } = agih(N), f = N.kuali.map((_, i) => fasaI(N, i)); const p = kerjaAngkat(N, tuju, f) || kerjaMasak(N, tuju, mau, f); if (p) return p;
    const i = mau.length && N.simpan.length < 3 ? f.indexOf('masak') : -1; return i >= 0 ? { apa: 'kuali', i } : null;
  }
  function pekerja(S, N, dt) {
    for (const k in N.kerja) {
      if ((N.kerja[k] -= dt) > 0) continue; let p = null; if (k === 'wang') { const i = N.orang.findIndex(o => o && o.tawar && o.tawar < 7); if (i >= 0) { tawar(N, i, N.orang[i].masam); p = { apa: 'tawar', i }; } }
      else { const { tuju, mau } = agih(N), f = N.kuali.map((_, i) => fasaI(N, i)); p = k === 'hidang' && N.jadi && N.jadi.k === 'kucing' && N.jadi.t < 3.5 ? (N.jadi = null, { apa: 'halau' }) : k === 'hidang' ? kerjaAngkat(N, tuju, f) : kerjaMasak(N, tuju, mau, f); if (p && p.apa === 'inti') { const i = tapInti(N, p.inti); p = i < 0 ? null : { ...p, i }; } else if (p && p.apa === 'kuali') p.hasil = tapKuali(S, N, p.i); }
      if (p) { N.kerja[k] = PEKERJA[k].setiap * (p.hasil === 'kacau' ? .35 : 1); N.ev.push({ k: 'kerja', siapa: k, ...p }); } else N.kerja[k] = .3;
    }
  }
  const upah = S => Object.keys(PEKERJA).reduce((n, k) => n + (S.kerja[k] ? PEKERJA[k].upah : 0), 0);
  const kiraZakat = S => Math.max(1, Math.ceil(S.duit * .025)), bayarZakat = S => { const n = kiraZakat(S); if (S.berkat || S.duit < n) return 0; S.duit -= n; S.zakat += n; S.berkat = true; return n; }, belanja = S => { if (S.gembira || S.duit < FAMILY) return 0; S.duit -= FAMILY; S.family += FAMILY; S.gembira = true; return FAMILY; };
  function bayarImpian(S, n) { const m = IMPIAN[S.impian.i]; if (!m) return null; n = Math.min(n, S.duit, m.harga - S.impian.bayar); if (n <= 0) return null; S.duit -= n; S.impian.bayar += n; const siap = S.impian.bayar >= m.harga; if (siap) { S.impian.i++; S.impian.bayar = 0; } return { n, siap, id: m.id, nama: m.nama }; }
  const api = { ramal, modal, sewa, rehat, tapJadi, fasaI, HARI, TAPAK, JADUAL, JUALAN, MALAM, UPGRADE, BARU, PERLU, SLOT, ORANG, baru, dariV2, kini, ada, kunci, sasaran, buka, lindung, fasa, tapKuali, tapInti, tawar, tarik, laung, step, bintang, tutup, beli, petunjuk, PEKERJA, IMPIAN, FAMILY, lengkap, jawabBaki, upah, kiraZakat, bayarZakat, belanja, bayarImpian };
  if (typeof module !== 'undefined') module.exports = api; else root.LM = api;
})(typeof window !== 'undefined' ? window : this);
