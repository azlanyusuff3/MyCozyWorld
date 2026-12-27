/* Lepas Maghrib - enjin game (tiada DOM, boleh jalan dalam Node). Semua angka balance ada di sini. */
(function (root) {
  const HARI = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];
  const TAPAK = {
    padang: { nama: 'Padang Sekolah', info: 'Ramai family, selalu order lebih dari satu', sewa: 12, gap: 4.7, sabar: 34, tawar: .22, ramai: .45, tip: .1 },
    surau: { nama: 'Simpang Surau', info: 'Makcik pakcik kuat tawar, tapi penyabar', sewa: 8, gap: 4.6, sabar: 40, tawar: .55, ramai: .3, tip: .08 },
    lrt: { nama: 'Bawah LRT', info: 'Orang balik kerja: laju, tak sabar, rajin bagi tip', sewa: 20, gap: 3.6, sabar: 25, tawar: .1, ramai: .15, tip: .4 },
  };
  const JADUAL = ['padang', 'surau', 'lrt', 'padang', 'surau', 'lrt', null];   // Ahad: pilih sendiri
  const STOK = {
    adunan: { nama: 'Adunan', unit: 'baldi', isi: 10, harga: 5, basi: true },
    kacang: { nama: 'Kacang', unit: 'peket', isi: 10, harga: 2.5 },
    jagung: { nama: 'Jagung', unit: 'tin', isi: 10, harga: 3.5 },
  };
  const UPGRADE = {
    kuali3: { nama: 'Kuali ketiga', info: 'Masak 3 apam serentak', harga: 150 },
    kuali4: { nama: 'Kuali keempat', info: 'Masak 4 apam serentak', harga: 350, perlu: 'kuali3' },
    api1: { nama: 'Dapur gas baru', info: 'Masak 18% lebih laju', harga: 120 },
    api2: { nama: 'Api turbo', info: 'Masak 32% lebih laju', harga: 280, perlu: 'api1' },
    kanopi: { nama: 'Kanopi lipat', info: 'Tarik separuh je bila hujan', harga: 90 },
    kerusi: { nama: 'Kerusi plastik', info: 'Pelanggan 25% lebih sabar', harga: 110 },
    speaker: { nama: 'Speaker laung', info: 'Boleh laung lebih kerap', harga: 130 },
  };
  const MALAM = 120, MULA = 19 * 60, TAMAT = 22 * 60 + 30, ATM_TUTUP = 22 * 60, VAN = 1200;
  const ORANG = ['budak', 'kakak', 'pakcik', 'makcik', 'abang', 'uncle', 'aunty', 'rider', 'adik', 'cikgu'];
  const sen = n => Math.round(n * 100) / 100, jepit = (n, a, b) => Math.max(a, Math.min(b, n));
  const rawak = benih => () => { benih = (benih + 0x6D2B79F5) | 0; let t = Math.imul(benih ^ (benih >>> 15), 1 | benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const baru = () => ({ v: 1, benih: (Math.random() * 1e9) | 0, hari: 1, tunai: 80, bank: 0, stok: { adunan: 0, kacang: 0, jagung: 0 }, harga: 3.5, rep: 3, up: {}, log: [], terbaik: 0, van: false });
  const dow = S => (S.hari - 1) % 7;
  /* rancangan malam ini: sama walaupun game dibuka semula */
  function rancang(S) {
    const r = rawak(S.benih + S.hari * 7919), peluang = S.hari === 1 ? 5 : S.hari === 3 ? 90 : [10, 30, 60, 80][(r() * 4) | 0];
    return { hari: HARI[dow(S)], tapak: JADUAL[dow(S)], peluang, hujan: S.hari > 1 && r() * 100 < peluang, bila: 30 + r() * 45, pesaing: [3, 3.5, 4, 4][(r() * 4) | 0], promo: S.hari < 2 ? [] : S.hari < 5 ? [35 + r() * 20] : [22 + r() * 15, 70 + r() * 20] };
  }
  const kosStok = b => sen(Object.keys(STOK).reduce((n, k) => n + (b[k] || 0) * STOK[k].harga, 0));
  /* bantuan bila tak cukup modal, supaya tak tersangkut */
  function bantuan(S, sewa) { if (S.tunai + S.bank >= sewa + 22) return 0; const n = Math.ceil(sewa + 30 - S.tunai - S.bank); S.tunai = sen(S.tunai + n); return n; }
  function beli(S, b) { const k = kosStok(b); if (k > S.tunai) return false; S.tunai = sen(S.tunai - k); for (const i in STOK) S.stok[i] += (b[i] || 0) * STOK[i].isi; return true; }
  function naikTaraf(S, id) { const u = UPGRADE[id]; if (!u || S.up[id] || (u.perlu && !S.up[u.perlu]) || S.bank < u.harga) return false; S.bank = sen(S.bank - u.harga); S.up[id] = 1; catat(S, 'Beli ' + u.nama, -u.harga); return true; }
  function catat(S, apa, n) { S.log.unshift({ hari: S.hari, apa, n: sen(n), baki: S.bank }); S.log.length = Math.min(S.log.length, 30); }
  function bankIn(S, n) { n = sen(n); if (!(n > 0) || n > S.tunai) return false; S.tunai = sen(S.tunai - n); S.bank = sen(S.bank + n); catat(S, 'Simpan', n); return true; }
  function keluar(S, n) { n = sen(n); if (!(n > 0) || n > S.bank) return false; S.bank = sen(S.bank - n); S.tunai = sen(S.tunai + n); catat(S, 'Keluar', -n); return true; }

  function buka(S, tapak) {
    const p = rancang(S), T = TAPAK[tapak]; if (S.tunai < T.sewa) return null; S.tunai = sen(S.tunai - T.sewa);
    const r = rawak(S.benih + S.hari * 104729 + 1);
    return { r, p, tapak, T, t: 0, bakiMula: S.tunai, masak: 7 * (S.up.api2 ? .68 : S.up.api1 ? .82 : 1), kuali: Array.from({ length: S.up.kuali4 ? 4 : S.up.kuali3 ? 3 : 2 }, () => null), pilih: 0, dulang: [], orang: [null, null, null, null], nextId: 1, datang: 1.5,
      langit: 'cerah', langitT: 0, tarik: 0, perlu: S.up.kanopi ? 4 : 8, basah: 0, promo: 0, promoKe: 0, laung: 0, laungCd: 0, jual: 0, kutip: 0, tip: 0, lari: 0, hangus: 0, dicuri: 0, nilai: [], ev: [], tamat: false };
  }
  const jam = N => MULA + (TAMAT - MULA) * Math.min(1, N.t / MALAM);
  const lindung = N => N.tarik >= N.perlu;
  function kadar(S, N) {
    let f = jepit(1 - (S.harga - N.p.pesaing) / N.p.pesaing * 1.3, .3, 1.35) * (.7 + S.rep * .1);
    if (N.promo > 0) f *= .4; if (N.laung > 0) f *= 1.8;
    if (N.langit === 'hujan') f *= lindung(N) ? 1.25 : .3;
    return f;
  }
  function tambahOrang(S, N) {
    const i = N.orang.findIndex(o => !o); if (i < 0) return; const r = N.r, sibuk = N.orang.filter(Boolean).map(o => o.siapa), ada = ORANG.filter(o => !sibuk.includes(o));
    const q = r(), jenis = q < .4 ? 'kacang' : q < .72 ? 'jagung' : 'campur', T = N.T, m = T.sabar * (S.up.kerusi ? 1.25 : 1) * (S.hari === 1 ? 1.35 : 1);
    const o = { id: N.nextId++, siapa: ada[(r() * ada.length) | 0], jenis, qty: r() < T.ramai ? 2 : 1, dapat: 0, sabar: m, maks: m, diskaun: 0, tawar: null };
    if ((S.hari > 1 || o.id > 4) && r() < T.tawar && !N.orang.some(x => x && x.tawar)) { const z = r(); o.tawar = { mood: z < .4 ? 'santai' : z < .75 ? 'biasa' : 'tegas', t: 9 }; }
    N.orang[i] = o; N.ev.push({ k: 'datang', i }); isiDulang(S, N);
  }
  function blah(N, i, sebab) { N.orang[i] = null; N.lari++; N.nilai.push(sebab === 'curi' ? 2 : 1); if (sebab === 'curi') N.dicuri++; N.ev.push({ k: 'lari', i, sebab }); }
  function hulur(S, N, jenis) {   // bagi kepada pelanggan paling hampir hilang sabar
    let b = -1; N.orang.forEach((o, i) => { if (o && o.jenis === jenis && o.dapat < o.qty && (b < 0 || o.sabar < N.orang[b].sabar)) b = i; }); if (b < 0) return false;
    const o = N.orang[b]; o.dapat++; o.tawar = null; o.sabar = Math.min(o.maks, o.sabar + 4);
    if (o.dapat >= o.qty) {
      const h = o.sabar / o.maks, bayar = sen(Math.max(.5, (S.harga + (jenis === 'campur' ? 1 : 0)) * o.qty - o.diskaun)), tip = h > .5 && N.r() < N.T.tip ? 1 : 0;
      S.tunai = sen(S.tunai + bayar + tip); N.kutip = sen(N.kutip + bayar + tip); N.tip += tip; N.jual += o.qty; N.nilai.push(h > .5 ? 5 : h > .25 ? 4 : 3); N.orang[b] = null; N.ev.push({ k: 'bayar', i: b, bayar, tip });
    } else N.ev.push({ k: 'separuh', i: b });
    return true;
  }
  function isiDulang(S, N) { for (let i = 0; i < N.dulang.length;) { if (hulur(S, N, N.dulang[i])) N.dulang.splice(i, 1); else i++; } }
  const fasa = (N, k) => !k ? 'kosong' : k.t < N.masak ? 'mentah' : k.t < N.masak * 1.95 ? 'masak' : 'hangus';
  function tapKuali(S, N, i) {
    const k = N.kuali[i], f = fasa(N, k); N.pilih = i;
    if (f === 'kosong') { if (S.stok.adunan < 1) return 'habis_adunan'; S.stok.adunan--; N.kuali[i] = { t: 0, kacang: 0, jagung: 0 }; return 'tuang'; }
    if (f === 'hangus') { N.kuali[i] = null; return 'buang'; }
    if (f === 'mentah') return 'pilih';
    if (!k.kacang && !k.jagung) return 'tiada_inti';
    const j = k.kacang && k.jagung ? 'campur' : k.kacang ? 'kacang' : 'jagung';
    if (hulur(S, N, j)) { N.kuali[i] = null; return 'hidang'; }
    if (N.dulang.length >= 4) return 'dulang_penuh'; N.dulang.push(j); N.kuali[i] = null; return 'dulang';
  }
  function tapInti(S, N, inti) {
    if (S.stok[inti] < 1) return 'habis_' + inti; const ok = i => { const k = N.kuali[i], f = fasa(N, k); return k && f !== 'hangus' && !k[inti]; };
    if (!ok(N.pilih)) return N.kuali.some(Boolean) ? 'pilih_kuali' : 'tuang_dulu';
    N.kuali[N.pilih][inti] = 1; S.stok[inti]--; return 'inti';
  }
  function buangDulang(N, i) { if (N.dulang[i]) { N.dulang.splice(i, 1); return true; } return false; }
  function tawar(S, N, i, jawab) {
    const o = N.orang[i]; if (!o || !o.tawar) return null; const m = o.tawar.mood; o.tawar = null;
    if (jawab === 'boleh') { o.diskaun = 1; o.sabar = Math.min(o.maks, o.sabar + 6); return 'setuju'; }
    if (jawab === 'tambah' && o.qty < 3) { if (N.r() < { santai: .85, biasa: .55, tegas: .2 }[m]) { o.qty++; o.diskaun = 1; return 'tambah'; } o.sabar *= .75; return 'taknak'; }
    if (N.r() < { santai: .04, biasa: .25, tegas: .7 }[m]) { blah(N, i, 'tawar'); return 'blah'; } return 'akur';
  }
  function tarikKanopi(N) { if (N.langit === 'cerah' || lindung(N)) return false; N.tarik++; return true; }
  function laung(S, N) { if (N.laungCd > 0) return false; N.laung = 7; N.laungCd = S.up.speaker ? 13 : 22; N.promo = 0; return true; }
  function step(S, N, dt) {
    if (N.tamat) return; N.t += dt; N.laung = Math.max(0, N.laung - dt); N.laungCd = Math.max(0, N.laungCd - dt); N.promo = Math.max(0, N.promo - dt);
    if (N.langit === 'cerah' && N.p.hujan && !N.dah && N.t >= N.p.bila) { N.langit = 'mendung'; N.langitT = 5; N.dah = 1; N.ev.push({ k: 'mendung' }); }
    else if (N.langit !== 'cerah') { N.langitT -= dt; if (N.langitT <= 0) { if (N.langit === 'mendung') { N.langit = 'hujan'; N.langitT = 22; N.ev.push({ k: 'hujan' }); } else { N.langit = 'cerah'; N.tarik = 0; N.ev.push({ k: 'reda' }); } } }
    const basah = N.langit === 'hujan' && !lindung(N);
    if (basah) { N.basah += dt; if (N.basah >= 1) { N.basah = 0; if (S.stok.adunan > 0) { S.stok.adunan--; N.ev.push({ k: 'basah' }); } } }
    if (N.promoKe < N.p.promo.length && N.t >= N.p.promo[N.promoKe]) {
      N.promoKe++; N.promo = 14; N.ev.push({ k: 'promo' });
    }
    if (N.promo > 0) N.orang.forEach((o, i) => { if (o && !o.dapat && o.sabar / o.maks < .3) blah(N, i, 'curi'); });
    for (const k of N.kuali) if (k) { const a = fasa(N, k); k.t += dt; const b = fasa(N, k); if (a !== b) { N.ev.push({ k: b }); if (b === 'hangus') N.hangus++; } }
    N.orang.forEach((o, i) => { if (!o) return; if (o.tawar) { o.tawar.t -= dt; if (o.tawar.t <= 0) { o.tawar = null; o.sabar *= .85; } } o.sabar -= dt * (basah ? 2.2 : 1); if (o.sabar <= 0) blah(N, i, 'sabar'); });
    if (N.t < MALAM - 6) { N.datang -= dt * kadar(S, N); if (N.datang <= 0) { N.datang = N.T.gap * (.7 + N.r() * .6); tambahOrang(S, N); } }
    if (N.t >= MALAM || (N.t >= MALAM - 6 && !N.orang.some(Boolean))) N.tamat = true;
  }
  /* habis niaga. Pulangkan ringkasan; hari belum bertambah sehingga pulang() */
  function tutup(S, N) {
    N.tamat = true; const nilai = N.nilai.length ? N.nilai.reduce((a, b) => a + b, 0) / N.nilai.length : 0; if (nilai) S.rep = jepit(S.rep * .7 + nilai * .3, 1, 5);
    const buang = S.stok.adunan; S.stok.adunan = 0; S.terbaik = Math.max(S.terbaik, N.kutip);
    return { nilai, bintang: N.jual < 8 ? (N.jual ? 1 : 0) : nilai >= 4.3 ? 3 : nilai >= 3.3 ? 2 : nilai > 0 ? 1 : 0, buang, atm: jam(N) < ATM_TUTUP, kutip: N.kutip, jual: N.jual, tip: N.tip, lari: N.lari, dicuri: N.dicuri, hangus: N.hangus, sewa: N.T.sewa };
  }
  const risiko = n => n <= 50 ? 0 : jepit(.12 + n / 1200, 0, .4);
  function pulang(S) {
    const r = rawak(S.benih + S.hari * 15485863 + 3), p = risiko(S.tunai); let cicir = 0;
    if (S.hari > 1 && r() < p) { cicir = Math.max(1, Math.round(S.tunai * (.1 + r() * .15))); S.tunai = sen(S.tunai - cicir); } S.hari++; return cicir;
  }
  function beliVan(S) { if (S.van || S.bank < VAN) return false; S.bank = sen(S.bank - VAN); S.van = true; catat(S, 'Beli van niaga', -VAN); return true; }
  const api = { HARI, TAPAK, JADUAL, STOK, UPGRADE, MALAM, ATM_TUTUP, VAN, ORANG, baru, dow, rancang, kosStok, bantuan, beli, naikTaraf, bankIn, keluar, buka, jam, lindung, fasa, tapKuali, tapInti, buangDulang, tawar, tarikKanopi, laung, step, tutup, risiko, pulang, beliVan, sen };
  if (typeof module !== 'undefined') module.exports = api; else root.LM = api;
})(this);
