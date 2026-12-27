/* Lepas Maghrib - peraturan game (tiada paparan, boleh jalan dalam Node). Semua angka balance ada di sini. */
(function (root) {
  const HARI = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'], TAPAK = { padang: 'Padang Sekolah', surau: 'Simpang Surau', lrt: 'Bawah LRT' }, JADUAL = ['padang', 'surau', 'lrt', 'padang', 'surau', 'lrt', 'padang'];
  /* cara: biasa = tunggu masak | balik = kena terbalikkan sekali | gunting = 3 tap bila siap | kacau = tap laju-laju | terus = tak payah masak | isi = tuang, jangan melimpah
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
  const MALAM = 75, SLOT = 3, PERLU = 5, ORANG = 10;
  const UPGRADE = { kuali: { nama: 'Tempat masak ketiga', info: 'Buat 3 sekali', harga: 120 }, api: { nama: 'Kerja laju', info: 'Siap 30% lagi cepat', harga: 180 }, lampu: { nama: 'Lampu lip-lap', info: 'Lagi ramai datang', harga: 240 }, kerusi: { nama: 'Kerusi', info: 'Pelanggan lagi sabar', harga: 300 }, kanopi: { nama: 'Kanopi automatik', info: 'Hujan? Dia buka sendiri', harga: 380 }, van: { nama: 'Van niaga', info: 'Semua gerai: setiap jualan +RM1', harga: 1200, semua: true } };
  const BARU = { 3: ['Hati-hati hujan!', 'Bila guruh, tap butang kanopi laju-laju.'], 5: ['Ada yang nak tawar!', 'Muka senyum, boleh tolak. Muka masam, baik bagi kurang.'], 6: ['Gerai sebelah buat promosi!', 'Tap LAUNG untuk panggil orang balik.'] };
  const kosong = () => ({ hari: 1, up: {}, terbaik: 0, bintang: 0 }), baru = () => ({ v: 3, duit: 0, van: false, pilih: 'apam', gerai: {} }), kini = S => S.gerai[S.pilih] ||= kosong(), ada = (S, u) => u === 'van' ? !!S.van : !!kini(S).up[u];
  const dariV2 = o => { const S = baru(); S.duit = o.duit; S.van = !!o.up.van; const { van, ...up } = o.up; S.gerai.apam = { hari: o.hari, up, terbaik: o.terbaik, bintang: o.bintang }; return S; };
  const kunci = a => [...a].sort().join('+'), subset = (a, b) => a.every(x => b.includes(x)), sasaran = h => { const a = 24 + Math.min(h - 1, 12) * 3; return [a, Math.round(a * 1.6), Math.round(a * 2.2)]; };
  function buka(S, r) {
    r = r || Math.random; const g = kini(S), h = g.hari, J = JUALAN[S.pilih];
    return { r, h, J, jual_: S.pilih, menu: J.menu.filter(m => m[2] <= h).map(m => ({ isi: m[0], k: kunci(m[0]), harga: m[1], hari: m[2] })), t: 0, tapak: JADUAL[(h - 1) % 7], sasar: sasaran(h), kuali: Array.from({ length: g.up.kuali ? 3 : 2 }, () => null), pilih: -1, masak: J.masak * (g.up.api ? .7 : 1), orang: Array(SLOT).fill(null), simpan: [], id: 1, lagi: .6, kutip: 0, jual: 0, lari: 0, combo: 0, viral: 0,
      hujan: h === 3 || (h > 3 && r() < .4) ? 18 + r() * 25 : 0, langit: 'cerah', lt: 0, tarik: 0, promoT: h === 6 || (h > 6 && r() < .6) ? 22 + r() * 25 : 0, promo: 0, laung: 0, ev: [], tamat: false };
  }
  const lindung = N => N.tarik >= PERLU;
  function fasa(N, k) { if (!k) return 'kosong'; const c = N.J.cara; if (c === 'balik' && !k.balik && k.t >= N.masak / 2) return 'balik'; if (k.t < N.masak) return c === 'kacau' && k.isi.length ? 'kacau' : 'mentah'; if (k.t >= N.masak + N.J.tahan) return 'hangus'; return c === 'gunting' && k.potong < 3 ? 'gunting' : 'masak'; }
  function datang(S, N) {
    const i = N.orang.findIndex(o => !o); if (i < 0) return; const h = N.h, r = N.r, sibuk = N.orang.filter(Boolean).map(o => o.rupa); let rupa; do rupa = (r() * ORANG) | 0; while (sibuk.includes(rupa));
    const baharu = N.menu.filter(m => m.hari === h && h > 1), m = baharu.length && r() < .35 ? baharu[(r() * baharu.length) | 0] : N.menu[(r() * N.menu.length) | 0], s = (h === 1 ? 40 : Math.max(20, 32 - h * .8)) * (kini(S).up.kerusi ? 1.35 : 1);
    const o = { id: N.id++, rupa, isi: m.isi, jenis: m.k, harga: m.harga, qty: h > 2 && r() < .22 ? 2 : 1, dapat: 0, sabar: s, maks: s, kurang: 0, tawar: 0, masam: false };
    if (h >= 5 && r() < (h === 5 ? .35 : .2) && !N.orang.some(x => x && x.tawar)) { o.tawar = 8; o.masam = r() < .5; }
    N.orang[i] = o; N.ev.push({ k: 'datang', i }); for (let a = 0; a < N.simpan.length;) if (hulur(S, N, N.simpan[a], 'simpan')) N.simpan.splice(a, 1); else a++;
  }
  function pergi(N, i, sebab) { N.orang[i] = null; N.lari++; N.combo = 0; N.ev.push({ k: 'lari', i, sebab }); }
  function hulur(S, N, j, dari) {
    let b = -1; N.orang.forEach((o, i) => { if (o && o.jenis === j && (b < 0 || o.sabar < N.orang[b].sabar)) b = i; }); if (b < 0) return false;
    const o = N.orang[b]; o.dapat++; o.tawar = 0; o.sabar = Math.min(o.maks, o.sabar + 5); const siap = o.dapat >= o.qty; N.jual++; N.ev.push({ k: 'hidang', i: b, j, dari, siap });
    if (siap) { const laju = o.sabar / o.maks > .5; let n = (o.harga + (S.van ? 1 : 0)) * o.qty - o.kurang + (laju ? 1 : 0); if (N.viral > 0) n *= 2; N.combo = laju ? N.combo + (N.viral > 0 ? 0 : 1) : 0; N.kutip += n; N.orang[b] = null; N.ev.push({ k: 'bayar', i: b, n, laju, combo: N.combo }); if (N.combo >= 8) { N.combo = 0; N.viral = 9; N.lagi = 0; N.ev.push({ k: 'viral' }); } }
    return true;
  }
  function tapKuali(S, N, i) {
    const k = N.kuali[i], f = fasa(N, k); if (f === 'kosong') { N.kuali[i] = { t: 0, isi: [], potong: 0, balik: false }; N.pilih = i; return 'tuang'; } if (f === 'hangus') { N.kuali[i] = null; return 'buang'; }
    if (f === 'balik') { k.balik = true; return 'balik'; } if (f === 'kacau') { k.t += N.masak * .17; return 'kacau'; } if (f === 'gunting') { k.potong++; return 'gunting'; }
    if (!k.isi.length) { N.pilih = i; return 'inti'; } if (f === 'mentah') { N.pilih = i; return 'tunggu'; }
    const j = kunci(k.isi); if (hulur(S, N, j, i)) { N.kuali[i] = null; return 'hidang'; }
    if (N.orang.some(o => o && o.isi.length > k.isi.length && subset(k.isi, o.isi))) { N.pilih = i; return 'kurang'; }   // boleh jadi pesanan orang kalau tambah lagi
    if (N.simpan.length >= 3) return 'penuh'; N.simpan.push(j); N.kuali[i] = null; return 'simpan';
  }
  /* pesanan yang belum ada siapa buat, dan apa setiap kuali sedang jadi */
  function agih(N) {
    let mau = []; N.orang.forEach(o => { if (o) for (let a = o.dapat; a < o.qty; a++) mau.push({ isi: o.isi, k: o.jenis, s: o.sabar }); }); mau.sort((a, b) => a.s - b.s); const ambil = f => { const i = mau.findIndex(f); return i < 0 ? null : mau.splice(i, 1)[0]; };
    N.simpan.forEach(j => ambil(m => m.k === j)); const tuju = N.kuali.map(() => null), hidup = N.kuali.map((k, i) => k && fasa(N, k) !== 'hangus' ? i : -1).filter(i => i >= 0);
    hidup.forEach(i => { if (N.kuali[i].isi.length) tuju[i] = ambil(m => m.k === kunci(N.kuali[i].isi)); }); hidup.forEach(i => { if (N.kuali[i].isi.length && !tuju[i]) tuju[i] = ambil(m => subset(N.kuali[i].isi, m.isi)); }); hidup.forEach(i => { if (!N.kuali[i].isi.length) tuju[i] = ambil(() => true); }); return { tuju, mau };
  }
  function tapInti(N, inti) {
    const sah = i => { const k = N.kuali[i]; return k && !k.isi.includes(inti) && fasa(N, k) !== 'hangus' && N.menu.some(m => subset([...k.isi, inti], m.isi)); }, semua = N.kuali.map((_, i) => i).filter(sah); if (!semua.length) return -1;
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
    const basah = N.langit === 'hujan' && !lindung(N);
    N.kuali.forEach((k, i) => { if (!k) return; const a = fasa(N, k); if (a === 'balik') return;   // tunggu diterbalikkan, tak hangus
      if (k.isi.length || (c !== 'isi' && k.t < N.masak * (c === 'kacau' ? .3 : .85))) k.t += dt * (a === 'kacau' ? .4 : 1); const b = fasa(N, k); if (a !== b) N.ev.push({ k: b, i }); });
    N.orang.forEach((o, i) => { if (!o) return; if (o.tawar && (o.tawar -= dt) <= 0) o.tawar = 0; o.sabar -= dt * (basah ? 3 : 1); if (o.sabar <= 0) pergi(N, i, 'sabar'); });
    if (N.t < MALAM - 5) { const f = (N.viral > 0 ? 2.2 : 1) * (N.laung > 0 ? 1.8 : 1) * (N.promo > 0 ? .3 : 1) * (basah ? .3 : 1) * (up.lampu ? 1.25 : 1); if ((N.lagi -= dt * f) <= 0) { N.lagi = Math.max(2.2, 4 - N.h * .14) * (.75 + N.r() * .5); datang(S, N); } }
    if (N.t >= MALAM || (N.t >= MALAM - 5 && !N.orang.some(Boolean))) N.tamat = true;
  }
  const bintang = N => N.sasar.filter(s => N.kutip >= s).length;
  function tutup(S, N) { const g = kini(S); N.tamat = true; const b = bintang(N), rekod = N.kutip > g.terbaik && g.hari > 1; S.duit += N.kutip; g.terbaik = Math.max(g.terbaik, N.kutip); g.bintang += b; g.hari++; return { b, rekod }; }
  function beli(S, id) { const u = UPGRADE[id]; if (ada(S, id) || S.duit < u.harga) return false; S.duit -= u.harga; if (id === 'van') S.van = true; else kini(S).up[id] = 1; return true; }
  /* apa patut ditekan sekarang (untuk tangan penunjuk) */
  function petunjuk(N) {
    if (N.langit !== 'cerah' && !lindung(N)) return { apa: 'tarik' }; if (N.promo > 0) return { apa: 'laung' }; const { tuju, mau } = agih(N), f = N.kuali.map(k => fasa(N, k));
    let i = f.findIndex((x, a) => x === 'hangus' || x === 'balik' || x === 'gunting' || (x === 'masak' && tuju[a] && kunci(N.kuali[a].isi) === tuju[a].k)); if (i >= 0) return { apa: 'kuali', i };
    i = tuju.findIndex((m, a) => m && N.kuali[a] && !subset(m.isi, N.kuali[a].isi)); if (i >= 0) return { apa: 'inti', inti: tuju[i].isi.find(x => !N.kuali[i].isi.includes(x)) };
    i = f.indexOf('kacau'); if (i >= 0) return { apa: 'kuali', i }; if (mau.length && (i = f.indexOf('kosong')) >= 0) return { apa: 'kuali', i }; if (mau.length && N.simpan.length < 3 && (i = f.indexOf('masak')) >= 0) return { apa: 'kuali', i }; return null;
  }
  const api = { HARI, TAPAK, JADUAL, JUALAN, MALAM, UPGRADE, BARU, PERLU, SLOT, ORANG, baru, dariV2, kini, ada, kunci, sasaran, buka, lindung, fasa, tapKuali, tapInti, tawar, tarik, laung, step, bintang, tutup, beli, petunjuk };
  if (typeof module !== 'undefined') module.exports = api; else root.LM = api;
})(typeof window !== 'undefined' ? window : this);
