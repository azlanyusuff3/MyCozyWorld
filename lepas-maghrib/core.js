/* Lepas Maghrib - peraturan game (tiada paparan, boleh jalan dalam Node). Semua angka balance ada di sini. */
(function (root) {
  const HARI = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'], TAPAK = { padang: 'Padang Sekolah', surau: 'Simpang Surau', lrt: 'Bawah LRT' }, JADUAL = ['padang', 'surau', 'lrt', 'padang', 'surau', 'lrt', 'padang'];
  const HARGA = { kacang: 3, jagung: 4, campur: 5 }, MALAM = 75, MASAK = 4, HANGUS = 11, SLOT = 3;
  const UPGRADE = {
    kuali: { nama: 'Kuali ketiga', info: 'Masak 3 sekali', harga: 120 }, api: { nama: 'Api besar', info: 'Masak lagi laju', harga: 180 }, lampu: { nama: 'Lampu lip-lap', info: 'Lagi ramai datang', harga: 240 },
    kerusi: { nama: 'Kerusi', info: 'Pelanggan lagi sabar', harga: 300 }, kanopi: { nama: 'Kanopi automatik', info: 'Hujan? Dia buka sendiri', harga: 380 }, van: { nama: 'Van niaga', info: 'Setiap apam +RM1', harga: 1200 },
  };
  const BARU = { 2: ['Inti baru: Jagung!', 'Tengok gambar atas kepala pelanggan. Kuning tu jagung.'], 3: ['Hati-hati hujan!', 'Bila guruh, tap butang kanopi laju-laju.'], 4: ['Apam campur!', 'Letak kacang dan jagung dalam apam yang sama.'], 5: ['Ada yang nak tawar!', 'Muka senyum, boleh tolak. Muka masam, baik bagi kurang.'], 6: ['Gerai sebelah buat promosi!', 'Tap LAUNG untuk panggil orang balik.'] };
  const ORANG = 10, baru = () => ({ v: 2, hari: 1, duit: 0, up: {}, terbaik: 0, bintang: 0 });
  const sasaran = h => { const a = 24 + Math.min(h - 1, 12) * 3; return [a, Math.round(a * 1.6), Math.round(a * 2.2)]; };
  function buka(S, r) {
    r = r || Math.random; const h = S.hari;
    return { r, h, t: 0, tapak: JADUAL[(h - 1) % 7], sasar: sasaran(h), kuali: Array.from({ length: S.up.kuali ? 3 : 2 }, () => null), masak: MASAK * (S.up.api ? .7 : 1), orang: Array(SLOT).fill(null), simpan: [], id: 1, lagi: .6, kutip: 0, jual: 0, lari: 0, combo: 0, viral: 0,
      hujan: h === 3 || (h > 3 && r() < .4) ? 18 + r() * 25 : 0, langit: 'cerah', lt: 0, tarik: 0, promoT: h === 6 || (h > 6 && r() < .6) ? 22 + r() * 25 : 0, promo: 0, laung: 0, ev: [], tamat: false };
  }
  const PERLU = 5, lindung = N => N.tarik >= PERLU, fasa = (N, k) => !k ? 'kosong' : k.t < N.masak ? 'mentah' : k.t < N.masak + HANGUS ? 'masak' : 'hangus', jenis = k => k.kacang && k.jagung ? 'campur' : k.kacang ? 'kacang' : k.jagung ? 'jagung' : null;
  function datang(S, N) {
    const i = N.orang.findIndex(o => !o); if (i < 0) return; const h = N.h, r = N.r, q = r(), sibuk = N.orang.filter(Boolean).map(o => o.rupa); let rupa; do rupa = (r() * ORANG) | 0; while (sibuk.includes(rupa));
    const j = h < 2 ? 'kacang' : h < 4 ? (q < .5 ? 'kacang' : 'jagung') : q < .38 ? 'kacang' : q < .74 ? 'jagung' : 'campur', m = (h === 1 ? 40 : Math.max(20, 32 - h * .8)) * (S.up.kerusi ? 1.35 : 1);
    const o = { id: N.id++, rupa, jenis: j, qty: h > 2 && r() < .22 ? 2 : 1, dapat: 0, sabar: m, maks: m, kurang: 0, tawar: 0, masam: false };
    if (h >= 5 && r() < (h === 5 ? .35 : .2) && !N.orang.some(x => x && x.tawar)) { o.tawar = 8; o.masam = r() < .5; }
    N.orang[i] = o; N.ev.push({ k: 'datang', i }); for (let a = 0; a < N.simpan.length;) if (hulur(S, N, N.simpan[a], 'simpan')) N.simpan.splice(a, 1); else a++;
  }
  function pergi(N, i, sebab) { N.orang[i] = null; N.lari++; N.combo = 0; N.ev.push({ k: 'lari', i, sebab }); }
  function hulur(S, N, j, dari) {
    let b = -1; N.orang.forEach((o, i) => { if (o && o.jenis === j && (b < 0 || o.sabar < N.orang[b].sabar)) b = i; }); if (b < 0) return false;
    const o = N.orang[b]; o.dapat++; o.tawar = 0; o.sabar = Math.min(o.maks, o.sabar + 5); const siap = o.dapat >= o.qty; N.jual++; N.ev.push({ k: 'hidang', i: b, j, dari, siap });
    if (siap) { const laju = o.sabar / o.maks > .5; let n = (HARGA[j] + (S.up.van ? 1 : 0)) * o.qty - o.kurang + (laju ? 1 : 0); if (N.viral > 0) n *= 2; N.combo = laju ? N.combo + (N.viral > 0 ? 0 : 1) : 0; N.kutip += n; N.orang[b] = null; N.ev.push({ k: 'bayar', i: b, n, laju, combo: N.combo }); if (N.combo >= 8) { N.combo = 0; N.viral = 9; N.lagi = 0; N.ev.push({ k: 'viral' }); } }
    return true;
  }
  function tapKuali(S, N, i) {
    const k = N.kuali[i], f = fasa(N, k); if (f === 'kosong') { N.kuali[i] = { t: 0, kacang: 0, jagung: 0 }; return 'tuang'; } if (f === 'hangus') { N.kuali[i] = null; return 'buang'; }
    if (!jenis(k)) return 'inti'; if (f === 'mentah') return 'tunggu'; const j = jenis(k); if (hulur(S, N, j, i)) { N.kuali[i] = null; return 'hidang'; } if (N.simpan.length >= 3) return 'penuh'; N.simpan.push(j); N.kuali[i] = null; return 'simpan';
  }
  /* inti mana patut masuk kuali mana: kuali yang belum ada inti dulu, lepas tu yang boleh jadi campur */
  function kualiUntuk(N, inti) {
    let b = N.kuali.findIndex(k => k && !jenis(k) && fasa(N, k) !== 'hangus'); if (b < 0 && N.orang.some(o => o && o.jenis === 'campur')) b = N.kuali.findIndex(k => k && !k[inti] && fasa(N, k) !== 'hangus'); return b;
  }
  function tapInti(N, inti) { const b = kualiUntuk(N, inti); if (b < 0) return -1; N.kuali[b][inti] = 1; return b; }
  function tawar(N, i, ya) { const o = N.orang[i]; if (!o || !o.tawar) return ''; o.tawar = 0; if (ya) { o.kurang = 1; o.sabar = Math.min(o.maks, o.sabar + 5); return 'ok'; } if (o.masam) { pergi(N, i, 'tawar'); return 'lari'; } return 'akur'; }
  function tarik(N) { if (N.langit === 'cerah' || lindung(N)) return false; N.tarik++; return true; }
  function laung(N) { if (N.promo <= 0) return false; N.promo = 0; N.laung = 6; N.lagi = Math.min(N.lagi, .5); return true; }
  function step(S, N, dt) {
    if (N.tamat) return; N.t += dt; N.viral = Math.max(0, N.viral - dt); N.laung = Math.max(0, N.laung - dt); N.promo = Math.max(0, N.promo - dt);
    if (N.hujan && N.t > N.hujan) { N.hujan = 0; N.langit = 'mendung'; N.lt = 5; N.ev.push({ k: 'mendung' }); if (S.up.kanopi) N.tarik = PERLU; }
    if (N.langit !== 'cerah' && (N.lt -= dt) <= 0) { if (N.langit === 'mendung') { N.langit = 'hujan'; N.lt = 15; N.ev.push({ k: 'hujan' }); } else { N.langit = 'cerah'; N.tarik = 0; N.ev.push({ k: 'reda' }); } }
    if (N.promoT && N.t > N.promoT) { N.promoT = 0; N.promo = 12; N.ev.push({ k: 'promo' }); }
    const basah = N.langit === 'hujan' && !lindung(N);
    N.kuali.forEach((k, i) => { if (!k) return; const a = fasa(N, k); if (jenis(k) || k.t < N.masak * .85) k.t += dt; const b = fasa(N, k); if (a !== b) N.ev.push({ k: b, i }); });   // tanpa inti dia tunggu, tak hangus
    N.orang.forEach((o, i) => { if (!o) return; if (o.tawar && (o.tawar -= dt) <= 0) o.tawar = 0; o.sabar -= dt * (basah ? 3 : 1); if (o.sabar <= 0) pergi(N, i, 'sabar'); });
    if (N.t < MALAM - 5) { const f = (N.viral > 0 ? 2.2 : 1) * (N.laung > 0 ? 1.8 : 1) * (N.promo > 0 ? .3 : 1) * (basah ? .3 : 1) * (S.up.lampu ? 1.25 : 1); if ((N.lagi -= dt * f) <= 0) { N.lagi = Math.max(2.2, 4 - N.h * .14) * (.75 + N.r() * .5); datang(S, N); } }
    if (N.t >= MALAM || (N.t >= MALAM - 5 && !N.orang.some(Boolean))) N.tamat = true;
  }
  const bintang = N => N.sasar.filter(s => N.kutip >= s).length;
  function tutup(S, N) { N.tamat = true; const b = bintang(N), rekod = N.kutip > S.terbaik && S.hari > 1; S.duit += N.kutip; S.terbaik = Math.max(S.terbaik, N.kutip); S.bintang += b; S.hari++; return { b, rekod }; }
  function beli(S, id) { const u = UPGRADE[id]; if (S.up[id] || S.duit < u.harga) return false; S.duit -= u.harga; S.up[id] = 1; return true; }
  /* apa patut ditekan sekarang (untuk tangan penunjuk) */
  function petunjuk(N) {
    if (N.langit !== 'cerah' && !lindung(N)) return { apa: 'tarik' }; if (N.promo > 0) return { apa: 'laung' };
    let i = N.kuali.findIndex(k => ['masak', 'hangus'].includes(fasa(N, k)) && jenis(k)); if (i >= 0) return { apa: 'kuali', i };
    const perlu = { kacang: 0, jagung: 0, campur: 0 }; N.orang.forEach(o => { if (o) perlu[o.jenis] += o.qty - o.dapat; }); N.simpan.forEach(j => perlu[j]--); N.kuali.forEach(k => { if (k && jenis(k)) perlu[jenis(k)]--; });
    if (perlu.campur > 0) { const c = N.kuali.find(k => k && jenis(k) && jenis(k) !== 'campur' && perlu[jenis(k)] < 0); if (c) return { apa: 'inti', inti: c.kacang ? 'jagung' : 'kacang' }; }
    const mau = Object.keys(perlu).filter(j => perlu[j] > 0).sort((a, b) => perlu[b] - perlu[a])[0]; i = N.kuali.findIndex(k => k && !jenis(k)); if (i >= 0) return mau ? { apa: 'inti', inti: mau === 'jagung' ? 'jagung' : 'kacang' } : null;
    if (mau && (i = N.kuali.findIndex(k => !k)) >= 0) return { apa: 'kuali', i }; return null;
  }
  const api = { HARI, TAPAK, JADUAL, HARGA, MALAM, UPGRADE, BARU, PERLU, SLOT, ORANG, baru, sasaran, buka, lindung, fasa, jenis, tapKuali, tapInti, tawar, tarik, laung, step, bintang, tutup, beli, petunjuk };
  if (typeof module !== 'undefined') module.exports = api; else root.LM = api;
})(typeof window !== 'undefined' ? window : this);
