/* Cozy Robo — logik sahaja (tiada grafik), 60 tick sesaat. Boleh jalan dalam Node.
   PUKUL melonggarkan part, HENTAM mencabut part yang longgar (boleh dicuri), SPECIAL kuat tapi part hancur.
   Semua nombor "rasa" ada dalam PART, RULE dan LV.
   Gerakan: s=startup, a=active, r=recovery (frame), dmg, hs=hitstun, bs=blockstun, kb=tolakan, stop=hit-stop, gd=rosak guard, rg=jangkauan. */
(function (root) {
  const W = 1200, WALL = 110, GRAV = 0.8, HALF = 44, COST = 50;
  // 7 slot. tanR/kakR = kanan (sisi dekat bila robot hadap kanan), tanL/kakL = kiri. JENIS = part apa yang muat dalam slot tu.
  const SLOTS = ['kepala', 'badan', 'tanR', 'tanL', 'senjata', 'kakR', 'kakL'], KINDS = ['kepala', 'badan', 'tangan', 'senjata', 'kaki'], JENIS = { tanR: 'tangan', tanL: 'tangan', kakR: 'kaki', kakL: 'kaki' }, kind = k => JENIS[k] || k;
  const TAN = ['tanR', 'tanL'], KAK = ['kakR', 'kakL'], muat = k => SLOTS.filter(q => kind(q) === k);
  const AIM = ['kepala', 'tanR', 'tanL', 'badan', 'senjata', 'kakR', 'kakL']; // susunan sasaran dari atas ke bawah
  const ZON = ['kepala', 'tangan', 'badan', 'senjata', 'kaki']; // pad pilih kawasan, tekan gambar untuk kiri/kanan yang tepat
  const PEGANG = { R: 'Tangan kanan', L: 'Tangan kiri', B: 'Belakang' }; // tempat senjata
  const SETS = ['asas', 'gerudi', 'spring', 'magnet', 'api', 'ais', 'elektrik', 'minyak', 'hantu', 'garuda'], BUKA = { garuda: 3, gerudi: 0, spring: 0, magnet: 1, api: 2, ais: 4, elektrik: 6, minyak: 8, hantu: 10 }; // BUKA: berapa bos dikalahkan baru set tu terbuka
  const TAHAP = ['Lusuh', 'Kilat', 'Emas'], LVT = [1, 5, 12], tier = lv => lv >= LVT[2] ? 2 : lv >= LVT[1] ? 1 : 0, KT = [1, 1.25, 1.5]; // rupa & kuasa khas ikut level
  // Bonus bila 4 part set sama masih terpasang
  const BONUS = { asas: 'Degil: terima 12% kurang damage', gerudi: 'Part lawan longgar 25% lebih cepat', spring: 'Hempasan dua kali lebih sakit', magnet: 'Cabut part, nyawa pulih 12%', api: 'Api tahan dua kali lebih lama', ais: 'Lawan yang sejuk kena 20% lebih sakit', elektrik: 'Renjatan merebak dua kali lebih kuat', minyak: 'Lopak minyak tahan dua kali lebih lama', hantu: 'Curi nyawa dua kali ganda', garuda: 'Serangan masa kau di udara 40% lebih sakit' };
  const AIMY = { kepala: 138, tanR: 104, tanL: 108, badan: 88, senjata: 96, kakR: 28, kakL: 32 };
  const RULE = { part: 185, bonus: 4, belakang: 0.92, loose: 0.34, toPart: 0.95, toCore: 0.42, lvUp: 0.11, slot0: 15, slotBos: 2, slotMax: 50, bossEvery: 5 };

  const PART = {
    kepala: {
      asas: { n: 'Kepala Helmet', info: 'Special: Sondol. Terjah pendek dengan kepala.', hp: 1, S: { s: 12, a: 12, r: 22, dmg: 105, hs: 30, bs: 18, kb: 8, stop: 12, gd: 28, rg: 70, rush: 10, launch: 9 } },
      gerudi: { n: 'Kepala Gerudi', info: 'Special Meluru: terjah menembusi block.', hp: 1.1, S: { s: 16, a: 24, r: 24, dmg: 125, hs: 32, bs: 20, kb: 9, stop: 13, gd: 60, rg: 80, rush: 13, launch: 9, pierce: 0.5, armor: 1 } },
      spring: { n: 'Kepala Spring', info: 'Special: Lompat Hempap. Melambung lepas tu jatuh atas lawan.', hp: 0.9, S: { s: 34, a: 6, r: 22, dmg: 145, hs: 34, bs: 20, kb: 6, stop: 16, gd: 40, rg: 105, back: 95, leap: 1, launch: 12 } },
      magnet: { n: 'Kepala Magnet', info: 'Special Rampas: tarik dari jauh dan cabut part longgar tanpa rosak.', hp: 1, S: { s: 20, a: 4, r: 16, dmg: 62, hs: 46, bs: 16, kb: 0, stop: 12, gd: 25, rg: 370, pull: 1, clean: 1 } },
      api: { n: 'Kepala Relau', info: 'Special Sembur Api: semua part lawan terbakar dan makin longgar.', hp: 1, S: { s: 17, a: 14, r: 20, dmg: 78, hs: 30, bs: 20, kb: 7, stop: 9, gd: 45, rg: 190, burn: 260 } },
      ais: { n: 'Kepala Kristal', info: 'Special Ribut Salji: lawan beku, tak boleh gerak.', hp: 0.95, S: { s: 20, a: 6, r: 14, dmg: 58, hs: 72, bs: 18, kb: 0, stop: 12, gd: 30, rg: 165, freeze: 1 } },
      elektrik: { n: 'Kepala Voltan', info: 'Special Petir: panah lawan di mana saja. Lompat untuk elak.', hp: 1, S: { s: 32, a: 3, r: 18, dmg: 96, hs: 38, bs: 20, kb: 3, stop: 14, gd: 34, rg: 1200, bolt: 1 } },
      minyak: { n: 'Kepala Muncung', info: 'Special Tumpah: lopak minyak besar. Lawan yang bergerak atasnya tergelincir.', hp: 1.05, S: { s: 18, a: 8, r: 18, dmg: 62, hs: 28, bs: 18, kb: 5, stop: 9, gd: 28, rg: 210, spill: 1 } },
      hantu: { n: 'Kepala Tengkorak', info: 'Special Ghaib: hilang, muncul di belakang lawan.', hp: 0.9, S: { s: 30, a: 5, r: 20, dmg: 128, hs: 34, bs: 18, kb: 8, stop: 15, gd: 34, rg: 118, back: 30, tele: 1, launch: 10 } },
      garuda: { n: 'Kepala Helang', info: 'Special Sambar: terbang naik, lepas tu menjunam ke arah lawan.', hp: 1, S: { s: 20, a: 16, r: 20, dmg: 126, hs: 32, bs: 18, kb: 9, stop: 15, gd: 38, rg: 84, rush: 13, dive: 1, launch: 11 } },
    },
    badan: {
      asas: { n: 'Badan Prototaip', info: 'Badan asal. Tiada kuasa khas.', core: 800, walk: 1, kb: 1, meter: 1 },
      gerudi: { n: 'Badan Jentolak', info: 'Kulit tebal: pukulan ringan kurang sakit. Berat sikit.', core: 870, walk: 0.9, kb: 0.8, meter: 1 },
      spring: { n: 'Badan Bumper', info: 'Anjal: lawan yang pukul kau tertolak balik. Guard kuat.', core: 880, walk: 1.05, kb: 0.55, meter: 1, guard: 0.6 },
      magnet: { n: 'Badan Dinamo', info: 'Bar Special penuh jauh lebih laju.', core: 800, walk: 1, kb: 1, meter: 1.6 },
      api: { n: 'Badan Relau', info: 'Mengamuk: nyawa bawah separuh, damage naik 35%.', core: 790, walk: 1.02, kb: 1, meter: 1.1 },
      ais: { n: 'Badan Kompresor', info: 'Sejuk: lawan yang pukul kau jadi perlahan.', core: 830, walk: 0.97, kb: 0.9, meter: 1 },
      elektrik: { n: 'Badan Bateri', info: 'Renjat balik: siapa pukul kau, kena 15% damage dia sendiri.', core: 800, walk: 1, kb: 1, meter: 1.15 },
      minyak: { n: 'Badan Licin', info: 'Setiap pukulan ringan kelima tergelincir, langsung tak sakit.', core: 830, walk: 1, kb: 1, meter: 1 },
      hantu: { n: 'Badan Bayang', info: 'Nyawa kedua: sekali setiap lawan, bangkit semula bila patut tumbang.', core: 740, walk: 1.04, kb: 1.1, meter: 1 },
      garuda: { n: 'Badan Sayap', info: 'Ada sayap: jatuh perlahan, dan bar Special naik masa kau di udara.', core: 830, walk: 1.03, kb: 1, meter: 1, glide: 1 },
    },
    tangan: {
      asas: { n: 'Tangan Besi', info: 'Pukulan biasa.', hp: 1, L: { s: 6, r: 11, dmg: 34, rg: 112, kb: 4, gd: 8 } },
      gerudi: { n: 'Tangan Jackhammer', info: 'Penggegar: longgarkan part 50% lebih cepat.', hp: 1.1, L: { s: 4, r: 8, dmg: 33, rg: 106, kb: 3, gd: 16 } },
      spring: { n: 'Tangan Tinju Spring', info: 'Jangkauan paling jauh, lambat sikit.', hp: 0.9, L: { s: 7, r: 14, dmg: 35, rg: 164, kb: 6, gd: 8 } },
      magnet: { n: 'Tangan Magnet', info: 'Tarik lawan rapat dan curi bar Special dia.', hp: 1, L: { s: 6, r: 10, dmg: 35, rg: 122, kb: -3, gd: 8 } },
      api: { n: 'Tangan Bara', info: 'Setiap pukulan membakar lawan.', hp: 0.95, L: { s: 6, r: 10, dmg: 28, rg: 114, kb: 4, gd: 7 } },
      ais: { n: 'Cakar Ais', info: 'Pukulan ketiga buat lawan jadi perlahan.', hp: 1, L: { s: 6, r: 11, dmg: 34, rg: 124, kb: 3, gd: 8 } },
      elektrik: { n: 'Tangan Renjat', info: 'Renjatan melompat ke satu part lain.', hp: 0.95, L: { s: 5, r: 10, dmg: 31, rg: 116, kb: 4, gd: 7 } },
      minyak: { n: 'Tangan Gris', info: 'Pukulan ketiga tinggalkan lopak minyak bawah lawan.', hp: 1.1, L: { s: 6, r: 11, dmg: 34, rg: 118, kb: 4, gd: 9 } },
      hantu: { n: 'Cakar Roh', info: 'Setiap pukulan curi sedikit nyawa.', hp: 0.85, L: { s: 5, r: 9, dmg: 32, rg: 122, kb: 3, gd: 7 } },
      garuda: { n: 'Penumbuk Roket', info: 'Pukulan ketiga terbang jauh, lepas tu balik semula ke tangan.', hp: 1.05, L: { s: 6, r: 11, dmg: 37, rg: 118, kb: 5, gd: 11 } },
    },
    senjata: {
      asas: { n: 'Spanar Besar', info: 'Hentaman biasa.', hp: 1, H: { s: 17, a: 5, r: 23, dmg: 92, hs: 30, bs: 18, kb: 7, stop: 13, gd: 30, rg: 140, launch: 10 } },
      gerudi: { n: 'Gerudi Besar', info: 'Tembus block dan rosakkan part lebih teruk.', hp: 1.1, H: { s: 16, a: 6, r: 24, dmg: 100, hs: 30, bs: 20, kb: 6, stop: 14, gd: 40, rg: 136, step: 5, launch: 8.5, pierce: 0.4 } },
      spring: { n: 'Tukul Spring', info: 'Melambung jauh. Terhempas ke lantai atau dinding, sakit lagi.', hp: 1, H: { s: 19, a: 5, r: 22, dmg: 124, hs: 32, bs: 20, kb: 13, stop: 17, gd: 44, rg: 152, launch: 13 } },
      magnet: { n: 'Cakera Magnet', info: 'Dibaling, patah balik, dan boleh kena dua kali.', hp: 0.9, H: { s: 15, a: 3, r: 24, dmg: 60, hs: 30, bs: 16, kb: 4, stop: 11, gd: 22, rg: 390, disc: 1, launch: 8 } },
      api: { n: 'Pelancar Roket', info: 'Roket dari jauh, meletup dan membakar.', hp: 0.9, H: { s: 20, a: 3, r: 27, dmg: 76, hs: 32, bs: 18, kb: 9, stop: 14, gd: 34, rg: 420, disc: 1, rk: 1, launch: 10, burn: 110 } },
      ais: { n: 'Kapak Ais', info: 'Bekukan lawan sekejap, cukup untuk sambung combo.', hp: 1, H: { s: 19, a: 5, r: 18, dmg: 78, hs: 52, bs: 18, kb: 2, stop: 14, gd: 32, rg: 146, freeze: 1 } },
      elektrik: { n: 'Tombak Petir', info: 'Jangkauan panjang. Renjatan merebak ke semua part.', hp: 0.95, H: { s: 17, a: 5, r: 24, dmg: 82, hs: 34, bs: 18, kb: 7, stop: 13, gd: 28, rg: 172, step: 5, launch: 8 } },
      minyak: { n: 'Pam Racun', info: 'Tembak gumpalan racun: nyawa susut dan lantai licin.', hp: 1, H: { s: 17, a: 3, r: 24, dmg: 56, hs: 28, bs: 16, kb: 4, stop: 10, gd: 20, rg: 330, disc: 1, gob: 1 } },
      hantu: { n: 'Sabit Roh', info: 'Tuai: part dah boleh dicabut masa baru separuh rosak.', hp: 0.9, H: { s: 18, a: 6, r: 25, dmg: 96, hs: 30, bs: 18, kb: 6, stop: 14, gd: 30, rg: 158, launch: 10 } },
      garuda: { n: 'Pedang Sayap', info: 'Paling laju antara semua senjata. Senang sambung selepas Pukul.', hp: 0.95, H: { s: 12, a: 5, r: 18, dmg: 84, hs: 29, bs: 17, kb: 6, stop: 12, gd: 26, rg: 156, launch: 9.5 } },
    },
    kaki: {
      asas: { n: 'Kaki Besi', info: 'Jalan biasa, lompat biasa.', hp: 1, walk: 3.2, jump: 14, jx: 4.6, dash: 10.5 },
      gerudi: { n: 'Kaki Rantai', info: 'Pecut melanggar lawan. Sepasang jadi trak. Lompat rendah, susah tercabut.', hp: 1.3, walk: 3.3, jump: 11.5, jx: 5, dash: 14, ram: 1 },
      spring: { n: 'Kaki Spring', info: 'Lompat tinggi dua kali. Tendangan udara 60% lebih kuat.', hp: 0.95, walk: 3.2, jump: 15.8, jx: 5.4, dash: 10.5, dbl: 1 },
      magnet: { n: 'Kaki Apung', info: 'Terapung atas magnet. Gerak paling laju, senang tercabut.', hp: 0.8, walk: 4.2, jump: 14, jx: 5.8, dash: 12.5 },
      api: { n: 'Kaki Jet', info: 'Tekan Lompat di udara: pecut ke depan dan bakar bawah.', hp: 0.9, walk: 3.5, jump: 14, jx: 5.2, dash: 12, jet: 1 },
      ais: { n: 'Kaki Luncur', info: 'Pecut paling jauh, dan kebal masa meluncur.', hp: 0.9, walk: 3.6, jump: 13.5, jx: 5, dash: 16.5, slide: 1 },
      elektrik: { n: 'Kaki Kilat', info: 'Pecut jadi kilat: lompat jarak sekelip mata, tembus lawan.', hp: 0.95, walk: 3.6, jump: 14, jx: 5.2, dash: 12, blink: 1 },
      minyak: { n: 'Kaki Gris', info: 'Tak tergelincir, dan pecut tinggalkan lopak minyak.', hp: 1.15, walk: 3.3, jump: 13, jx: 4.8, dash: 13, grease: 1 },
      hantu: { n: 'Ekor Kabus', info: 'Menembusi lawan. Masa bergerak, tembakan pun lalu je.', hp: 0.8, walk: 3.9, jump: 14.5, jx: 5.4, dash: 12.5, ghost: 1 },
      garuda: { n: 'But Berapi', info: 'Terbang! Tekan Lompat berkali-kali di udara. Sepasang boleh 5 kali, sebelah 2 kali.', hp: 0.9, walk: 3.5, jump: 14, jx: 5.4, dash: 12, fly: 1 },
    },
  };
  // Bila part dah tercabut, robot masih boleh lawan, tapi teruk.
  const STUB = { L: { s: 9, r: 16, dmg: 17, rg: 84, kb: 3, gd: 4 }, H: { s: 21, a: 5, r: 27, dmg: 46, hs: 26, bs: 14, kb: 5, stop: 9, gd: 15, rg: 92, launch: 7, step: 5 }, kaki: { walk: 1.35, jump: 6.5, jx: 2.6, dash: 4 } };

  // Permata: satu setiap part, kesan pada seluruh robot (peratus ikut saiz 1..5). Merah hilang kesan kalau part dia tercabut.
  const GEM = {
    merah: { n: 'Merah', t: 'pukulan lebih kuat', v: [3, 5, 8, 12, 18] }, biru: { n: 'Biru', t: 'part lebih tahan', v: [5, 9, 14, 21, 30] },
    hijau: { n: 'Hijau', t: 'nyawa', v: [4, 7, 11, 16, 23] }, kuning: { n: 'Kuning', t: 'bar Special lebih laju', v: [8, 14, 22, 32, 45] },
  }, GMAX = 5, gemOf = g => { const m = /^(merah|biru|hijau|kuning)([1-5])$/.exec(g || ''); return m ? { c: m[1], lv: +m[2], pc: GEM[m[1]].v[m[2] - 1] } : null; };
  const gemSum = (parts, c, on) => { let n = 0; for (const k of SLOTS) { const g = gemOf(parts[k].g); if (g && g.c === c && (!on || on(k))) n += g.pc; } return n / 100; };
  const addGem = (s, g, n = 1) => { if (!gemOf(g)) return; s.gems[g] = (s.gems[g] || 0) + n; if (s.gems[g] <= 0) delete s.gems[g]; };
  const mult = lv => 1 + RULE.lvUp * (Math.max(1, lv) - 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function lights(L) {
    const f = (o, id) => Object.assign({ a: 3, bs: 12, step: 3, light: 1 }, L, o, { id });
    return { L1: f({ hs: 18, stop: 5 }, 'L1'), L2: f({ hs: 20, stop: 5, s: L.s + 1, dmg: L.dmg * 1.1 }, 'L2'), L3: f({ hs: 28, stop: 8, s: L.s + 2, r: L.r + 7, dmg: L.dmg * 1.45, a: 4, kb: L.kb * 1.4, gd: L.gd * 1.5, bs: 15, rg: L.rg + 14, step: 5 }, 'L3') };
  }
  function fighter(bot, x, face, buff) {
    const rl = bot.rule || '', B = bot.parts, body = PART.badan[B.badan.s], b = (buff || 1) * (rl === 'gergasi' ? 0.74 : 1), core = Math.round(body.core * mult(B.badan.lv) * b * (1 + gemSum(B, 'hijau'))), p = {}, tahan = b * (1 + gemSum(B, 'biru'));
    for (const k of SLOTS) if (k !== 'badan') { const mx = Math.round(RULE.part * PART[kind(k)][B[k].s].hp * mult(B[k].lv) * tahan); p[k] = { hp: mx, max: mx, on: true, loose: false }; }
    return { mg: body.meter * (1 + gemSum(B, 'kuning')), arm: 'tanR', rl, big: rl === 'gergasi' ? 1.28 : 1, fury: 0, re: {}, hold: null, bot, body, x, y: 0, vx: 0, vy: 0, face, hp: core, max: core, p, meter: 0, guard: 100, guardT: 0, st: 'idle', t: 0, mv: null, mvId: '', serial: 0, hit: false, conn: false, stun: 0,
      combo: 0, juggle: 0, inv: 0, tgt: 'badan', loot: [], buf: { l: 0, h: 0, s: 0, u: 0, t: 0 }, tapT: 99, tapDir: 0, lastX: 0, backT: 0, air2: 0, disc: 0, dirX: 0, burn: 0, cold: 0, ice: 0, oil: 0, psn: 0, slip: 0, ghost: 0, shrug: 0, saved: 0, furyT: 0, dua: 0, mag: 0, stat: { hit: 0, dmg: 0, tear: 0, clean: 0, sp: 0, thr: 0, air: 0, par: 0, ks: {}, first: '', cb: {} } };
  }

  class Game {
    constructor(a, b, o) { o = o || {}; this.f = [fighter(a, W / 2 - 150, 1, o.buffA), fighter(b, W / 2 + 150, -1, o.buffB)]; this.stop = 0; this.tick = 0; this.pd = []; this.fl = []; this.pt = 0; this.phase = 'intro'; this.winner = -1; this.ev = []; this.pr = []; }
    emit(t, o) { this.ev.push(Object.assign({ t }, o)); }
    set(f, st) { f.st = st; f.t = 0; if (st !== 'atk') { f.mv = null; f.mvId = ''; } }
    // kuasa khas: 0 kalau part tu tak ada, kalau ada ikut tahap part (1 / 1.25 / 1.5)
    // tangan: ikut tangan yang sedang memukul. kaki: sebelah = separuh kuasa, sepasang = penuh.
    pw(f, k, s) { if (k === 'kaki') return (this.pw1(f, 'kakR', s) + this.pw1(f, 'kakL', s)) / 2; if (k === 'senjata' && !this.holder(f)) return 0; return this.pw1(f, k === 'tangan' ? f.arm : k, s); }
    pw1(f, k, s) { const q = f.bot.parts[k]; return q.s === s && (k === 'badan' || f.p[k].on) ? KT[tier(q.lv)] : 0; }
    any(f, l) { return l.some(k => f.p[k].on); }
    // siapa pegang senjata sekarang: tanR / tanL / B (belakang) / null. Tangan pemegang tercabut = pindah ke tangan satu lagi.
    holder(f) { if (!f.p.senjata.on) return null; const m = f.bot.parts.senjata.m || 'L'; if (m === 'B') return 'B'; const a = m === 'R' ? TAN : ['tanL', 'tanR']; return a.find(k => f.p[k].on) || null; }
    armOf(f, id) { const a = id === 'L2' ? 'tanL' : 'tanR', b = a === 'tanR' ? 'tanL' : 'tanR'; return f.p[a].on ? a : f.p[b].on ? b : null; } // pukul 1 kanan, 2 kiri, 3 kanan
    bonus(f, s) { let n = 0; for (const k of SLOTS) if (f.bot.parts[k].s === s && (k === 'badan' || f.p[k].on)) n++; return n >= RULE.bonus; }
    legs(f) { // purata dua kaki, kuasa khas kira kalau sebelah pun ada. Tinggal sebelah = terhencot.
      const id = KAK.map(k => f.p[k].on ? f.bot.parts[k].s : '-').join(); if (f.lgk === id) return f.lgv; const l = KAK.filter(k => f.p[k].on).map(k => PART.kaki[f.bot.parts[k].s]); f.lgk = id; if (!l.length) return f.lgv = STUB.kaki;
      const v = {}, h = l.length > 1 ? [1, 1] : [0.62, 0.85]; for (const k of ['walk', 'jump', 'jx', 'dash']) v[k] = l.reduce((a, q) => a + q[k], 0) / l.length * (k === 'jump' ? h[1] : h[0]); for (const q of l) for (const k of ['ram', 'dbl', 'jet', 'slide', 'blink', 'grease', 'ghost']) if (q[k]) v[k] = 1; const n = l.filter(q => q.fly).length; v.fly = n > 1 ? 5 : n ? 2 : 0; return f.lgv = v;
    }
    move(f, id) {
      const B = f.bot.parts;
      if (id[0] === 'L') { const a = this.armOf(f, id), k = a ? B[a].s : 'x', c = f.lm || (f.lm = {}); if (!c[k]) { c[k] = lights(a ? PART.tangan[k].L : STUB.L); if (k === 'garuda') Object.assign(c[k].L3, { rg: 285, s: 12, r: 21, step: 0, rkt: 1 }); } return [c[k][id], mult(B[a || 'badan'].lv)]; }
      if (id === 'H') { const h = this.holder(f), m = Object.assign({ id: 'H', heavy: 1, step: 3 }, h ? PART.senjata[B.senjata.s].H : STUB.H); if (h === 'B') m.s += 4; m.own = h ? 1 : 0; return [m, h ? mult(B.senjata.lv) * (h === 'B' ? RULE.belakang : 1) : mult(B.badan.lv)]; }
      if (id === 'A') return [{ id: 'A', s: 6, a: 16, r: 6, dmg: this.any(f, KAK) ? 52 * (1 + 0.6 * Math.min(1, this.pw(f, 'kaki', 'spring'))) : 24, hs: 22, bs: 13, kb: 5, stop: 7, gd: 12, rg: 92, light: 1, air: 1 }, (mult(B.kakR.lv) + mult(B.kakL.lv)) / 2];
      if (id === 'T') return [{ id: 'T', s: 11, a: 2, r: 15, dmg: 88, hs: 32, bs: 18, kb: 8, stop: 15, gd: 34, rg: 420, heavy: 1, thr: 1, launch: 9 }, mult(f.hold ? f.hold.lv : 1)];
      return [Object.assign({ id: 'S', special: 1, heavy: 1, step: 0 }, PART.kepala[B.kepala.s].S), mult(B.kepala.lv)];
    }
    start(f, id) {
      if (id === 'S') { f.meter -= COST; this.stop = 10; f.stat.sp++; }
      if (id[0] === 'L') f.arm = this.armOf(f, id) || 'tanR'; if (id === 'H') { f.hh = this.holder(f); if (f.hh && f.hh !== 'B') f.arm = f.hh; } const [m, k] = this.move(f, id); this.set(f, 'atk'); f.mv = m; f.mvId = id; f.pow = k * (f.rl === 'gergasi' ? 0.74 : 1) * (1 + gemSum(f.bot.parts, 'merah', q => q === 'badan' || f.p[q].on)); f.hit = f.conn = false; f.serial++; if (!m.air) f.vx = 0;
      this.emit(id === 'S' ? 'special' : 'swing', { i: this.f.indexOf(f), id });
    }
    zone(o, z) { if (z === 'badan') return z; return muat(z).filter(k => o.p[k].on).sort((a, b) => o.p[a].hp / o.p[a].max - o.p[b].hp / o.p[b].max)[0] || null; } // tangan/kaki: yang paling rosak dulu
    aim(f, o, d) { // tukar sasaran ke part seterusnya yang masih ada
      let i = ZON.indexOf(kind(f.tgt)); for (;;) { i += d; if (i < 0 || i >= ZON.length) return; const k = this.zone(o, ZON[i]); if (k) { f.tgt = k; this.emit('aim', { i: this.f.indexOf(f), k }); return; } }
    }

    step(inp) { // inp[i] = {x, l, h, s, up, aim(-1 atas / 1 bawah), pick}
      this.tick++;
      this.f.forEach((f, i) => {
        const n = inp[i], o = this.f[1 - i], dn = this.stop > 0 ? 0 : 1;
        for (const k of ['l', 'h', 's', 't']) f.buf[k] = n[k] ? 10 : Math.max(0, f.buf[k] - dn);
        f.buf.u = n.up ? 7 : Math.max(0, f.buf.u - dn);
        if (n.aim) this.aim(f, o, n.aim);
        if (n.pick && (n.pick === 'badan' || o.p[n.pick].on)) { f.tgt = n.pick; this.emit('aim', { i, k: n.pick }); }
        if (f.tgt !== 'badan' && !o.p[f.tgt].on) f.tgt = this.zone(o, kind(f.tgt)) || 'badan';
      });
      if (this.stop > 0) { this.stop--; return; }
      this.pt++;
      if (this.phase === 'intro') { this.f.forEach(f => { f.t++; f.buf.l = f.buf.h = f.buf.s = f.buf.u = f.buf.t = 0; }); if (this.pt === 70) this.emit('go'); if (this.pt >= 85) { this.phase = 'fight'; this.pt = 0; } return; }
      const live = this.phase === 'fight';
      for (let i = 0; i < 2; i++) this.control(this.f[i], this.f[1 - i], live ? inp[i] : { x: 0 }, live);
      for (let i = 0; i < 2; i++) this.phys(this.f[i], this.f[1 - i]);
      this.push(); this.discs(live); this.floor();
      if (live) {
        const h = [0, 1].map(i => this.touch(this.f[i], this.f[1 - i])), mv = this.f.map(f => f.mv);
        this.f.forEach((f, i) => { const o = this.f[1 - i]; if (f.st === 'dash' && !f.rammed && f.dashDir === f.face && this.pw(f, 'kaki', 'gerudi') && this.open(o) && Math.abs(o.x - f.x) < HALF * 2 + 16 && o.y < 70) { f.rammed = 1; f.pow = mult(Math.max(f.bot.parts.kakR.lv, f.bot.parts.kakL.lv)) * this.pw(f, 'kaki', 'gerudi'); this.apply(f, o, i, { id: 'R', dmg: 22, hs: 24, bs: 12, kb: 10, stop: 8, gd: 16, rg: 90, light: 1 }); f.vx *= 0.3; } });
        h.forEach((k, i) => { if (k) this.apply(this.f[i], this.f[1 - i], i, mv[i]); });
        this.puddles(); if (this.f.some(f => f.hp <= 0)) this.finish(); // tiada had masa
      } else if (this.phase === 'ko' && this.pt > 170) { this.phase = 'over'; this.emit('over'); }
    }
    finish() {
      const r = this.f.map(f => f.hp / f.max); this.winner = r[0] >= r[1] ? 0 : 1;
      this.phase = 'ko'; this.pt = 0; this.pr = []; this.emit('ko', { w: this.winner });
      const w = this.f[this.winner], o = this.f[1 - this.winner]; if (w.mvId === 'H' && w.st === 'atk' || o.lastBy === 'H' || o.lastBy === 'T') if (!w.loot.includes('badan')) w.loot.push('badan');
      if (o.st !== 'air') { const d = Math.sign(o.x - w.x) || 1; o.face = -d; this.set(o, 'air'); o.y = 1; o.vy = 10; o.vx = d * 5; }
    }

    control(f, o, n, live) {
      if (f.burn > 0) { f.burn--; if (live && f.burn % 15 === 0) { const d = 5 * mult(o.bot.parts.badan.lv); f.hp = Math.max(1, f.hp - d * 0.7); for (const k in f.p) if (f.p[k].on) { f.p[k].hp = Math.max(1, f.p[k].hp - d); this.shaky(f, k); } } }
      for (const k of ['oil', 'slip', 'ghost', 'ice', 'mag']) if (f[k] > 0) f[k]--; if (f.psn > 0) { f.psn--; if (live && f.psn % 20 === 0) f.hp = Math.max(1, f.hp - 7 * mult(o.bot.parts.senjata.lv)); }
 if (f.cold > 0) { f.cold--; if (this.tick % 3 === 0) return; } // sejuk: satu pertiga lebih perlahan
      f.t++; if (f.inv > 0) f.inv--; const L = this.legs(f), x = n.x || 0, slow = f.body.walk * (f.rl === 'gergasi' ? 0.74 : 1 + f.fury * 0.06);
      if (live && f.rl) {
        for (const q in f.re) if (--f.re[q] <= 0) { delete f.re[q]; const p = f.p[q]; p.on = true; p.loose = false; p.hp = p.max * 0.45; this.emit('regrow', { i: this.f.indexOf(f), k: q, x: f.x, y: f.y + AIMY[q] }); }
        if (f.rl === 'marah' && f.fury < 12 && ++f.furyT % 1080 === 0) { f.fury++; this.emit('fury', { i: this.f.indexOf(f), n: f.fury, x: f.x }); }
      }
      if (f.guardT > 0) f.guardT--; else f.guard = Math.min(100, f.guard + 0.5);
      f.tapT++; const back = x && x === -f.face; f.backT = back ? f.backT + 1 : 0; f.dirX = x;
      let dash = 0; if (x && x !== f.lastX) { if (f.tapDir === x && f.tapT < 16) dash = x; f.tapDir = x; f.tapT = 0; } f.lastX = x;
      const face = () => { f.face = o.x >= f.x ? 1 : -1; };
      const buy = () => f.p.kepala.on && f.meter >= COST;
      switch (f.st) {
        case 'idle': case 'walk': case 'dash': {
          if (!live) { f.vx *= 0.8; if (f.st !== 'idle') this.set(f, 'idle'); return; }
          if (f.st !== 'dash') face();
          if (f.buf.s && !buy()) { f.buf.s = 0; this.emit('no', { i: this.f.indexOf(f) }); }
          if (f.buf.s) { f.buf.s = 0; face(); return this.start(f, 'S'); }
          if (f.buf.t) { f.buf.t = 0; if (f.hold) { face(); return this.start(f, 'T'); } const q = this.near(f); if (q) return this.grab(f, q); }
          if (f.buf.h && !f.disc) { f.buf.h = 0; face(); return this.start(f, 'H'); }
          if (f.buf.l) { f.buf.l = 0; face(); return this.start(f, 'L1'); }
          if (f.buf.u) { f.buf.u = 0; this.set(f, 'jump'); f.vy = L.jump; f.vx = x * L.jx; f.y = 1; f.air2 = 0; this.emit('jump', { i: this.f.indexOf(f), x: f.x }); return; }
          if (f.st === 'dash') { f.vx = f.dashDir * L.dash * (1 - f.t / 18); if (f.t > 13) this.set(f, 'idle'); return; }
          if (dash) { this.set(f, 'dash'); f.dashDir = dash; f.rammed = 0; if (this.pw(f, 'kaki', 'ais')) f.inv = 13; if (this.pw(f, 'kaki', 'elektrik')) { const x0 = f.x; f.x = clamp(f.x + dash * 175, WALL, W - WALL); f.inv = 7; this.set(f, 'idle'); face(); this.emit('blink', { i: this.f.indexOf(f), x: x0, x2: f.x, y: f.y }); return; } if (L.grease) this.puddle(f, f.x, 46, 260); this.emit('dash', { i: this.f.indexOf(f), x: f.x }); return; }
          f.vx = x * L.walk * slow * (back ? 0.85 : 1); if (x && f.st !== 'walk') this.set(f, 'walk'); else if (!x && f.st !== 'idle') this.set(f, 'idle'); return;
        }
        case 'jump':
          if (f.buf.u && L.dbl && !f.air2 && f.vy < 7) { f.buf.u = 0; f.air2 = 1; f.vy = L.jump * 0.82; f.vx = x * L.jx; this.emit('jump', { i: this.f.indexOf(f), x: f.x }); }
          if (f.buf.u && L.jet && !f.air2 && f.vy < 9) { f.buf.u = 0; f.air2 = 1; f.vy = 5; f.vx = (x || f.face) * 11.5; this.emit('jet', { i: this.f.indexOf(f), x: f.x, y: f.y }); if (this.open(o) && Math.abs(o.x - f.x) < 95 && o.y < f.y) this.ignite(o, f, 90 * this.pw(f, 'kaki', 'api')); }
          if (f.buf.u && L.fly && f.air2 < L.fly && f.vy < 6 && f.y < 210) { f.buf.u = 0; f.air2++; f.vy = 8.5; f.vx = x * L.jx * 1.25; this.emit('jet', { i: this.f.indexOf(f), x: f.x, y: f.y }); }
          if (L.fly && f.air2 && x) f.vx += (x * L.jx * 1.25 - f.vx) * 0.12;
          if (live && (f.buf.l || f.buf.h)) { f.buf.l = f.buf.h = 0; const { vx } = f; this.start(f, 'A'); f.vx = vx; } return;
        case 'atk': {
          const m = f.mv, k = f.t - m.s;
          if (m.air) { if (f.t > m.s + m.a + m.r) this.set(f, 'jump'); return; }
          if (m.leap) { if (f.t === 8) { f.vy = 15; f.y = 1; f.vx = clamp((o.x - f.x) / 36, -13, 13); this.emit('jump', { i: this.f.indexOf(f), x: f.x }); } if (f.t > 8 && f.y > 0 && f.t >= m.s - 1) { f.t = m.s - 1; f.vy = Math.min(f.vy, -10); } if (f.y <= 0 && f.t > 12) { f.vx = 0; if (f.t < m.s) f.t = m.s; if (f.t === m.s) this.emit('slam', { x: f.x }); } }
          else if (m.dive) { if (f.t === 5) { f.vy = 12.5; f.y = 1; this.emit('jet', { i: this.f.indexOf(f), x: f.x, y: 0 }); } if (k >= 0 && k < m.a && !f.hit && f.y > 0) { f.vx = f.face * m.rush; f.vy = Math.min(f.vy, -5); } else f.vx *= 0.85; }
          else if (m.rush && k >= 0 && k < m.a && !f.hit) f.vx = f.face * m.rush; else if (k === -2 && m.step) f.vx = f.face * m.step * 1.6; else f.vx *= 0.8;
          if (m.thr && k === 0 && f.hold) { const q = f.hold; f.hold = null; if (q.by !== this.f.indexOf(f)) f.loot = f.loot.filter(z => z !== q.k); this.pr.push({ i: this.f.indexOf(f), x: f.x + f.face * 45, y: f.y + 140, v: f.face * 13.5, vy: 2.2, age: 0, m, pow: f.pow, tgt: f.tgt, it: q, a: 0 }); this.emit('throw', { i: this.f.indexOf(f) }); }
          if (m.disc && k === 0) { f.disc = 1; this.pr.push({ i: this.f.indexOf(f), x: f.x + f.face * 60, y: AIMY[f.tgt], v: f.face * (m.rk ? 6 : m.gob ? 10.5 : 13), vy: 5, age: 0, face: f.face, m, pow: f.pow, hit: 0, tgt: f.tgt }); this.emit(m.rk ? 'rocket' : m.gob ? 'gob' : 'disc', { i: this.f.indexOf(f) }); }
          if (m.tele) { if (f.t === 9) { f.inv = 24; f.ghost = 24; this.emit('vanish', { i: this.f.indexOf(f), x: f.x, y: f.y }); } if (k === -5) { const s = Math.sign(o.x - f.x) || f.face; let nx = o.x + s * 84; if (nx < WALL || nx > W - WALL) nx = o.x - s * 84; f.x = nx; f.face = o.x >= f.x ? 1 : -1; f.vx = 0; this.emit('vanish', { i: this.f.indexOf(f), x: f.x, y: f.y }); } }
          if (m.bolt && k === -14) this.emit('warn', { x: o.x }); if (m.bolt && k === 0) this.emit('bolt', { i: this.f.indexOf(f), x: o.x, y: o.y });
          if (m.spill && k === 0) { this.puddle(f, clamp(f.x + f.face * 150, WALL, W - WALL), 95, 420); this.emit('spill', { i: this.f.indexOf(f) }); }
          if (m.pull && k === 0) this.emit('pull', { i: this.f.indexOf(f) });
          // Combo: PUKUL x3 → HENTAM → SPECIAL (hanya kalau kena)
          if (live && f.conn && k >= 0) {
            if (f.buf.s && !m.special && buy()) { f.buf.s = 0; return this.start(f, 'S'); }
            if (f.buf.h && m.light && !f.disc) { f.buf.h = 0; return this.start(f, 'H'); }
            if (f.buf.l && (f.mvId === 'L1' || f.mvId === 'L2') && k >= 2) { f.buf.l = 0; return this.start(f, f.mvId === 'L1' ? 'L2' : 'L3'); }
          }
          if (f.rl === 'dua' && f.mvId === 'H' && !f.dua && k > m.a + 5 && live && !f.disc) { this.start(f, 'H'); f.dua = 1; return; }
          if (f.t > m.s + m.a + m.r) { f.dua = 0; this.set(f, 'idle'); } return;
        }
        case 'hurt': case 'block': f.vx *= 0.86; if (f.t > f.stun) { if (f.st === 'hurt') this.end(f); this.set(f, 'idle'); } return;
        case 'dizzy': f.vx *= 0.85; if (f.t > 75) { f.guard = 100; this.set(f, 'idle'); } return;
        case 'down': f.vx *= 0.8; if (f.t > 26 && f.hp > 0) { this.end(f); this.set(f, 'getup'); f.inv = 32; } return;
        case 'getup': f.vx = 0; if (f.t > 18) this.set(f, 'idle'); return;
      }
    }
    end(f) { if (f.combo > 1) this.emit('comboEnd', { i: this.f.indexOf(f), n: f.combo }); f.combo = 0; f.juggle = 0; }
    phys(f, o) {
      f.x += f.vx;
      if (f.y > 0 || f.vy > 0) {
        f.y += f.vy; f.vy -= GRAV * (f.body.glide && f.st === 'jump' && f.vy < 0 ? 0.55 : 1); if (f.body.glide && f.st !== 'air') f.meter = Math.min(100, f.meter + 0.22);
        if (f.y <= 0) {
          f.y = 0; const v = f.vy; f.vy = 0;
          if (f.st === 'air') { if (v < -9 && !f.bounced) { f.bounced = 1; f.vy = 4.5; f.y = 0.5; f.vx *= 0.6; this.slam(f, o); } else this.set(f, 'down'); this.emit('land', { x: f.x, hard: 1 }); }
          else if (f.st === 'jump' || f.mv && f.mv.air) { this.set(f, 'idle'); f.vx = 0; this.emit('land', { x: f.x }); }
        }
      }
      if (f.x < WALL || f.x > W - WALL) { f.x = clamp(f.x, WALL, W - WALL); if (f.st === 'air' && Math.abs(f.vx) > 7) { f.vx *= -0.45; this.emit('wall', { x: f.x, y: f.y + 70 }); this.slam(f, o); } }
    }
    slam(f, o) { if (this.phase !== 'fight') return; if (f.burn > 0 && f.lastBy === 'H' && this.pw(o, 'senjata', 'spring')) { f.burn = 0; this.burst(f, o, 62); this.combo(o, f, 'bom'); } const k = this.pw(o, 'senjata', 'spring') * 38 * mult(o.bot.parts.senjata.lv) * (this.bonus(o, 'spring') ? 2 : 1); if (k && f.lastBy === 'H') { f.hp = Math.max(1, f.hp - k); this.emit('slamhit', { i: this.f.indexOf(f), x: f.x, y: f.y + 70, dmg: Math.round(k) }); } }
    ignite(o, f, n) { if (n > 0) { if (o.oil > 0) { o.oil = 0; this.burst(o, f, 60); this.combo(f, o, 'minyakapi'); } if (!o.burn) this.emit('burn', { i: this.f.indexOf(o) }); o.burn = Math.min(420, Math.max(o.burn, 0) + n * (this.bonus(f, 'api') ? 2 : 1)); } }
    // Part atas lantai: part lawan boleh dibaling, part sendiri boleh dipasang balik
    near(f) { const i = this.f.indexOf(f); let b = null, m = 78; if (f.y > 0) return null; for (const q of this.fl) { const d = Math.abs(q.x - f.x); if (d < m && q.y < 40 && !(q.by === i && f.p[q.k].on)) { m = d; b = q; } } return b; }
    grab(f, q) { const i = this.f.indexOf(f); this.fl = this.fl.filter(z => z !== q); if (q.by === i) { const p = f.p[q.k]; p.on = true; p.hp = p.max * 0.45; p.loose = false; const o = this.f[1 - i]; o.loot = o.loot.filter(z => z !== q.k); delete f.re[q.k]; this.set(f, 'block'); f.stun = 30; this.emit('refit', { i, k: q.k, x: f.x, y: f.y + AIMY[q.k] }); } else { f.hold = q; this.set(f, 'block'); f.stun = 9; this.emit('grab', { i }); } }
    floor() { for (const q of this.fl) { if (q.y <= 26 && !q.vy && Math.abs(q.vx) < 0.05) continue; q.x += q.vx; q.y += q.vy; q.vy -= 0.6; q.a += q.va; if (q.y < 26) { q.y = 26; if (q.vy < -3) this.emit('clank', { x: q.x }); q.vy *= -0.42; q.vx *= 0.62; q.va *= 0.5; if (Math.abs(q.vy) < 1) q.vy = 0; } if (q.y <= 26 && !q.vy) { q.vx *= 0.7; q.va = 0; } q.x = clamp(q.x, WALL, W - WALL); }
      for (const f of this.f) if (f.hold && (f.st === 'air' || f.st === 'dizzy')) { const q = f.hold; f.hold = null; Object.assign(q, { x: f.x, y: f.y + 120, vx: -f.face * 3, vy: 6, va: 0.2 }); this.fl.push(q); } }
    combo(f, o, id) { f.stat.cb[id] = 1; this.emit('combo', { i: this.f.indexOf(f), id, x: o.x, y: o.y }); }
    burst(o, f, d) { o.hp = Math.max(1, o.hp - d * mult(f.bot.parts.badan.lv)); this.emit('boom', { x: o.x, y: o.y + 60 }); }
    volt(f, o) { // pukulan elektrik: semak minyak, lepas tu magnet
      if (o.oil > 0) { o.oil = 0; this.spread(f, o, 'badan', 24 * mult(f.bot.parts.badan.lv), 1); o.jolt = 1; this.combo(f, o, 'litar'); }
      else if (o.mag > 0) { o.mag = 0; const n = Math.min(30, o.meter); o.meter -= n; f.meter = Math.min(100, f.meter + 15 + n); this.combo(f, o, 'arus'); }
    }
    puddle(f, x, r, t) { t *= this.bonus(f, 'minyak') ? 2 : 1; const i = this.f.indexOf(f), q = this.pd.find(q => q.i === i && Math.abs(q.x - x) < 60); if (q) { q.r = Math.max(q.r, r); q.t = Math.max(q.t, t); return; } this.pd.push({ i, x, r, t }); if (this.pd.length > 6) this.pd.shift(); this.emit('oil', { x }); }
    puddles() { // bergerak atas minyak = tergelincir. Berdiri diam atau lompat, selamat.
      this.pd = this.pd.filter(q => --q.t > 0); for (const q of this.pd) { const f = this.f[q.i], o = this.f[1 - q.i]; if (o.slip > 0 || o.y > 0 || !(o.st === 'dash' || o.st === 'walk' && o.t > 14) || Math.abs(o.x - q.x) > q.r || o.inv > 0 || this.pw(o, 'kaki', 'minyak') || this.pw(o, 'kaki', 'hantu')) continue;
        o.slip = 200; o.oil = 300; const d = Math.sign(o.vx) || o.face; this.set(o, 'air'); o.bounced = 1; o.y = 1; o.vy = 6; o.vx = d * 3.5; o.hp = Math.max(1, o.hp - 22 * mult(f.bot.parts.badan.lv)); this.emit('slipped', { i: 1 - q.i, x: o.x }); }
    }
    leech(f, d) { if (d <= 0 || f.hp <= 0 || f.hp >= f.max) return; f.hp = Math.min(f.max, f.hp + d); this.emit('leech', { i: this.f.indexOf(f) }); }
    spread(f, o, tgt, d, all) { const l = Object.keys(o.p).filter(k => k !== tgt && o.p[k].on); if (!l.length) return; d *= this.bonus(f, 'elektrik') ? 2 : 1; const q = all ? l : [l[this.tick % l.length]]; for (const k of q) { o.p[k].hp = Math.max(1, o.p[k].hp - d); this.shaky(o, k); } this.emit('arc', { i: this.f.indexOf(o), a: tgt, b: q }); }
    chill(o, n) { if (n > 0) { if (o.burn > 0) { const f = this.f[1 - this.f.indexOf(o)], q = mult(f.bot.parts.badan.lv); o.burn = 0; for (const k in o.p) if (o.p[k].on) { o.p[k].hp = Math.max(1, o.p[k].hp - 34 * q); this.shaky(o, k); } o.hp = Math.max(1, o.hp - 40 * q); this.emit('steam', { x: o.x, y: o.y + 80 }); this.combo(f, o, 'wap'); } if (!o.cold) this.emit('cold', { i: this.f.indexOf(o) }); o.cold = Math.max(o.cold, n); } }
    shaky(o, k) { const p = o.p[k]; if (!p.loose && p.hp <= p.max * RULE.loose) { p.loose = true; this.emit('loose', { i: this.f.indexOf(o), k, x: o.x, y: o.y + AIMY[k] }); } }
    push() {
      const [a, b] = this.f; if (this.f.some(f => this.pw(f, 'kaki', 'hantu') || f.ghost > 0)) return; if (Math.abs(a.y - b.y) > 110 || [a, b].some(f => f.st === 'down' || f.st === 'air' || f.mv && (f.mv.leap || f.mv.dive))) return;
      const d = b.x - a.x, g = HALF * 2 - Math.abs(d); if (g <= 0) return; const s = (d >= 0 ? 1 : -1) * g / 2; a.x = clamp(a.x - s, WALL, W - WALL); b.x = clamp(b.x + s, WALL, W - WALL);
    }
    open(o) { return !(o.inv > 0 || o.st === 'down' || o.st === 'getup' || o.st === 'air' && o.juggle >= 2); }
    touch(f, o) {
      const m = f.mv; if (f.st !== 'atk' || f.hit || m.disc || m.thr || f.t < m.s || f.t >= m.s + m.a || !this.open(o)) return false;
      const d = (o.x - f.x) * f.face; return d > -(m.back || 25) && d < m.rg + HALF * 0.6 && (m.pull ? o.y < 150 : Math.abs(o.y - f.y) < (m.air ? 130 : 105));
    }
    discs(live) {
      this.pr = this.pr.filter(p => {
        const f = this.f[p.i], o = this.f[1 - p.i]; p.age++;
        const thru = this.pw(o, 'kaki', 'hantu') > 0 && (o.st === 'dash' || o.st === 'walk' && o.t > 10); // Ekor Kabus: tembakan lalu je masa dia bergerak
        if (p.it) { p.vy -= 0.34; p.x += p.v; p.y += p.vy; p.a += Math.sign(p.v) * 0.34; const q = p.it, hit = live && !thru && this.open(o) && Math.abs(p.x - o.x) < HALF + 18 && p.y > o.y - 10 && p.y < o.y + 190; if (!hit && p.y > 8 && p.x > 25 && p.x < W - 25) return true;
          this.emit('smash', { x: p.x, y: Math.max(12, p.y), s: q.s }); if (hit) { const bl = this.stop; this.apply(f, o, p.i, p.m, p); if (o.st !== 'block' && bl >= 0) { const e = KT[tier(q.lv)]; if (q.s === 'api') this.ignite(o, f, 130 * e); if (q.s === 'ais') this.chill(o, 150 * e); if (q.s === 'elektrik') this.spread(f, o, p.tgt, 26 * p.pow * e, 1); } } if (q.s === 'minyak') this.puddle(f, clamp(p.x, WALL, W - WALL), 64, 320); return false; }
        if (p.m.gob) { p.vy -= 0.42; p.x += p.v; p.y += p.vy; const hit = live && !thru && this.open(o) && Math.abs(p.x - o.x) < HALF + 12 && p.y > o.y - 10 && p.y < o.y + 170; if (hit || p.y < 6 || p.x < 30 || p.x > W - 30) { f.disc = 0; this.emit('splat', { x: p.x, y: Math.max(6, p.y) }); this.puddle(f, clamp(p.x, WALL, W - WALL), 58, 300); if (hit) { this.apply(f, o, p.i, p.m, p); if (o.st !== 'block') { if (!o.psn) this.emit('poison', { i: 1 - p.i }); o.psn = Math.max(o.psn, 240 * this.pw(f, 'senjata', 'minyak')); o.oil = 300; } } return false; } return true; }
        if (p.m.rk) { p.v += p.face * 0.55; p.x += p.v; const hit = live && !thru && this.open(o) && Math.abs(p.x - o.x) < HALF + 14 && o.y < p.y + 25; if (hit || p.age > 55 || p.x < 30 || p.x > W - 30) { f.disc = 0; this.emit('boom', { x: p.x, y: p.y }); if (hit) this.apply(f, o, p.i, p.m, p); return false; } return true; }
        if (p.age === 29 && p.hit && !p.two) { p.two = 1; p.hit = 0; p.m = Object.assign({}, p.m, { dmg: p.m.dmg * 0.4, launch: 0, kb: -4 }); }
        if (p.age > 28) { p.back = 1; p.v += Math.sign(f.x - p.x) * 1.3; p.v = clamp(p.v, -15, 15); p.y += (90 + f.y - p.y) * 0.12; } p.x += p.v;
        if (p.back && Math.abs(p.x - f.x) < 34 || p.age > 170 || !this.holder(f)) { f.disc = 0; if (this.holder(f)) this.emit('catch', { i: p.i }); return false; }
        if (live && !thru && !p.hit && this.open(o) && Math.abs(p.x - o.x) < HALF + 16 && o.y < p.y + 20) { p.hit = 1; p.age = Math.max(p.age, 24); this.apply(f, o, p.i, p.m, p); }
        return true;
      });
    }

    apply(f, o, i, m, p) {
      if (!p) f.hit = true; if (!p || f.mv === p.m) f.conn = true;
      const dir = Math.sign(o.x - f.x) || f.face, tgt0 = p ? p.tgt : f.tgt, tgt = tgt0 !== 'badan' && !o.p[tgt0].on ? 'badan' : tgt0;
      const x = o.x - dir * 26, y = o.y + AIMY[tgt], pow = p ? p.pow : f.pow;
      const guard = o.y <= 0 && ((o.st === 'idle' || o.st === 'walk') && o.dirX === -(f.x >= o.x ? 1 : -1) || o.st === 'block');
      if (guard) {
        o.face = f.x >= o.x ? 1 : -1;
        if (o.st !== 'block' && o.backT <= 8 && !m.pierce) { // block tepat
          this.stop = 14; o.meter = Math.min(100, o.meter + 15); this.set(o, 'idle'); o.inv = 8; if (!p) { this.set(f, 'hurt'); f.stun = 30; f.vx = -dir * 6; f.y = 0; f.vy = 0; } o.stat.par++; this.emit('parry', { x, y, i: 1 - i }); return;
        }
        o.guard -= m.gd * (o.body.guard || 1); o.guardT = 70; o.vx = dir * Math.abs(m.kb) * 1.1 * o.body.kb; this.stop = Math.min(8, m.stop); f.meter = Math.min(100, f.meter + 2);
        const chip = Math.round(m.dmg * pow * (m.pierce || (m.special ? 0.1 : 0))); if (chip) { this.hurt(f, o, tgt, chip, 1); o.hp = Math.max(1, o.hp); }
        if (o.guard <= 0) { o.guard = 0; this.set(o, 'dizzy'); this.stop = 18; this.emit('crush', { x, y, i: 1 - i }); return; }
        this.set(o, 'block'); o.stun = m.bs; this.emit('hit', { x, y, i, id: m.id, blocked: 1, dmg: chip }); return;
      }
      if (m.light && this.pw(o, 'badan', 'minyak') && ++o.shrug % 5 === 0) { this.stop = 3; this.emit('shrug', { i: 1 - i, x, y }); return; }
      if (o.rl === 'gergasi' && m.light && m.id !== 'L3' && o.y <= 0) { this.hurt(f, o, tgt, m.dmg * pow * 1.1, 0, m); this.stop = 4; this.emit('hit', { x, y, i, id: m.id, armor: 1, dmg: 0 }); if (o.hp > 0) return; }
      if (o.st === 'atk' && o.mv.armor && m.light) { this.hurt(f, o, tgt, m.dmg * pow * 0.5, 1); this.stop = 4; this.emit('hit', { x, y, i, id: m.id, armor: 1, dmg: 0 }); if (o.hp > 0) return; }
      const counter = o.st === 'atk' && o.t < o.mv.s + o.mv.a && !o.combo, air = o.y > 0 || o.st === 'air';
      o.combo++; let dmg = m.dmg * pow * Math.max(0.4, 1 - 0.09 * (o.combo - 1)) * (counter ? 1.2 : 1) * (f.y > 0 && this.bonus(f, 'garuda') ? 1.4 : 1);
      o.lastBy = m.id; o.jolt = 0; if (o.ice > 0 && m.heavy && !m.freeze) { o.ice = 0; dmg *= 1.6; if (tgt !== 'badan') o.p[tgt].hp = Math.max(1, o.p[tgt].hp - dmg * 0.5); this.emit('shatter', { x: o.x, y: o.y + 85 }); this.combo(f, o, 'pecah'); }
      const tore = this.hurt(f, o, tgt, dmg, 0, m); f.stat.hit++; f.stat.dmg += dmg; if (m.id === 'A') f.stat.air++; if (m.id === 'T') f.stat.thr++;
      f.meter = Math.min(100, f.meter + (m.special ? 0 : m.dmg * 0.12 * f.mg)); o.meter = Math.min(100, o.meter + m.dmg * 0.07 * o.mg);
      this.stop = m.stop + (counter ? 3 : 0) + (tore ? 14 : 0); o.face = -dir;
      this.emit('hit', { x, y, i, id: m.id, heavy: m.special ? 2 : m.heavy ? 1 : 0, dmg: Math.round(dmg), counter, tgt });
      const i0 = m.id[0]; if (i0 === 'L') { this.ignite(o, f, 42 * this.pw(f, 'tangan', 'api')); if (m.id === 'L3') this.chill(o, 90 * this.pw(f, 'tangan', 'ais')); const mg = Math.min(o.meter, 5 * this.pw(f, 'tangan', 'magnet')); o.meter -= mg; f.meter = Math.min(100, f.meter + mg); }
      if (i0 === 'L') { const e = this.pw(f, 'tangan', 'elektrik'); if (e) { this.spread(f, o, tgt, dmg * 0.5 * e); this.volt(f, o); } if (m.id === 'L3' && this.pw(f, 'tangan', 'minyak')) this.puddle(f, o.x, 50, 240 * this.pw(f, 'tangan', 'minyak')); { const h = this.pw(f, 'tangan', 'hantu'), tox = h && o.psn > 0; if (tox && !(f.sdt > this.tick - 240)) { f.sdt = this.tick; this.combo(f, o, 'sedut'); } this.leech(f, dmg * 0.18 * h * (this.bonus(f, 'hantu') ? 2 : 1) * (tox ? 3 : 1)); } }
      if (i0 === 'H') { const e = this.pw(f, 'senjata', 'elektrik'); if (e) { this.spread(f, o, tgt, dmg * 0.3 * e, 1); this.volt(f, o); } }
      if (m.bolt) this.volt(f, o); if (m.pull || i0 === 'L' && this.pw(f, 'tangan', 'magnet') || i0 === 'H' && this.pw(f, 'senjata', 'magnet')) o.mag = 150;
      if (!p && f.hp > 1) { const e = this.pw(o, 'badan', 'elektrik'); if (e) { f.hp = Math.max(1, f.hp - dmg * 0.15 * e); this.emit('zapback', { i, x: f.x, y: f.y + 95 }); } }
      if (m.burn) this.ignite(o, f, m.burn * KT[tier(f.bot.parts[i0 === 'S' ? 'kepala' : 'senjata'].lv)]);
      if (!p) { this.chill(f, 30 * this.pw(o, 'badan', 'ais')); if (m.light && this.pw(o, 'badan', 'spring') && !m.air) f.vx = -dir * 6 * this.pw(o, 'badan', 'spring'); }
      if (m.freeze) this.chill(o, 60);
      if (m.freeze && !tore && !air) { this.set(o, 'hurt'); o.stun = m.hs * (i0 === 'S' ? KT[tier(f.bot.parts.kepala.lv)] : 1); o.ice = o.stun; o.vx = 0; o.cold = Math.max(o.cold, o.stun + 60); this.emit('freeze', { i: 1 - i, x: o.x, y: o.y + 80 }); return; }
      if (m.pull) { this.set(o, 'hurt'); o.stun = m.hs; o.vx = -dir * Math.max(0, Math.abs(o.x - f.x) - 105) * 0.142; o.y = 0; o.vy = 0; f.t = Math.max(f.t, m.s + m.a + m.r - 6); return; }
      if (o.jolt && !air && !tore) { this.set(o, 'hurt'); o.stun = 58; o.vx = 0; return; }
      if (m.launch || air || tore) { if (air) o.juggle++; this.set(o, 'air'); o.bounced = 0; o.y = Math.max(1, o.y); o.vy = (m.launch || 7) * (air ? 0.75 : 1); o.vx = dir * Math.abs(m.kb) * 0.7 * o.body.kb; }
      else { this.set(o, 'hurt'); o.stun = Math.max(10, m.hs - Math.max(0, o.combo - 4) * 2) + (counter ? 5 : 0); o.vx = dir * m.kb * (m.kb > 0 ? o.body.kb : Math.abs(o.x - f.x) > 100 ? 1 : 0); }
      if (!p && m.kb > 0 && (o.x <= WALL + 4 && dir < 0 || o.x >= W - WALL - 4 && dir > 0)) f.vx = -dir * m.kb * 0.7;
    }
    // Bahagi damage antara part dan teras. Pulangkan true kalau part tercabut.
    hurt(f, o, tgt, dmg, chip, m) {
      if (this.pw(f, 'badan', 'api') && f.hp < f.max * 0.5) dmg *= 1 + 0.35 * this.pw(f, 'badan', 'api'); dmg *= 1 + f.fury * 0.1; const solid = o.rl === 'kebal' && KAK.every(k => o.p[k].on); if (this.bonus(o, 'asas')) dmg *= 0.88; if (o.cold > 0 && this.bonus(f, 'ais')) dmg *= 1.2; if (m && m.light && this.pw(o, 'badan', 'gerudi')) dmg *= 1 - 0.18 * this.pw(o, 'badan', 'gerudi');
      const alive = () => { if (o.hp <= 0 && !o.saved && this.pw(o, 'badan', 'hantu')) { o.saved = 1; o.hp = o.max * 0.2 * this.pw(o, 'badan', 'hantu'); o.inv = 95; o.ghost = 95; this.emit('revive', { i: this.f.indexOf(o), x: o.x, y: o.y + 90 }); } };
      if (tgt === 'badan') { if (solid) this.emit('immune', { i: this.f.indexOf(o), x: o.x, y: o.y + 95 }); else o.hp = Math.max(0, o.hp - dmg); alive(); return false; }
      const p = o.p[tgt], i = this.f.indexOf(o), was = p.loose, ri = m && (m.id[0] === 'L' ? 1 + 0.5 * this.pw(f, 'tangan', 'gerudi') : m.id === 'H' ? 1 + 0.35 * this.pw(f, 'senjata', 'gerudi') : 1) || 1;
      if (!solid) o.hp = Math.max(0, o.hp - dmg * RULE.toCore); p.hp -= dmg * RULE.toPart * ri * (this.bonus(f, 'gerudi') ? 1.25 : 1); this.shaky(o, tgt); alive(); const reap = m && m.id === 'H' && this.pw(f, 'senjata', 'hantu') && p.hp <= p.max * 0.5; if (reap) p.loose = true;
      if (!chip && m && m.heavy && p.loose && (was || reap || p.hp <= 0)) { // HENTAM / Rampas = cabut elok. Special lain = hancur.
        p.on = false; p.hp = 0; const clean = !m.special || !!m.clean; if (o.rl === 'cicak' && clean) o.re[tgt] = 660; if (clean) { if (!f.loot.includes(tgt)) f.loot.push(tgt); const d = Math.sign(o.x - f.x) || 1; this.fl.push({ k: tgt, s: o.bot.parts[tgt].s, lv: o.bot.parts[tgt].lv, by: i, x: o.x, y: o.y + AIMY[tgt], vx: d * (3 + (this.tick % 7) * 0.4), vy: 14, a: 0, va: d * 0.23, face: o.face }); if (this.fl.length > 8) this.fl.shift(); } f.stat.tear++; if (!f.stat.first) f.stat.first = tgt; if (clean) { f.stat.clean++; f.stat.ks[kind(tgt)] = 1; } if (this.bonus(f, 'magnet')) { f.hp = Math.min(f.max, f.hp + f.max * 0.12); this.emit('heal', { i: 1 - i, x: f.x, y: f.y + 130, n: Math.round(f.max * 0.12) }); } this.emit('tear', { i, k: tgt, s: o.bot.parts[tgt].s, clean, x: o.x, y: o.y + AIMY[tgt], d: Math.sign(o.x - f.x) || 1 }); return true;
      }
      p.hp = Math.max(1, p.hp); return false;
    }
  }

  /* AI guna butang yang sama macam player, dan nampak lawan LEWAT (d tick). q = tahap 0..1 */
  const LV = [{ d: 26, block: 0.18, combo: 0.3, wait: 2.3, sp: 0.25, tear: 0.25 }, { d: 10, block: 0.75, combo: 0.95, wait: 0.65, sp: 0.95, tear: 0.95 }];
  const SIFAT = {
    garang: { n: 'Garang', far: { walk: 5, dash: 3, jump: 1.4, wait: 0.7, back: 0.2 }, near: { L: 5.5, H: 2.6, back: 0.6, block: 0.7, jump: 0.4 } },
    licik: { n: 'Licik', far: { walk: 3, dash: 2, jump: 2, wait: 1.4, back: 1.2 }, near: { L: 4.6, H: 1.4, back: 2.4, block: 1.6, jump: 0.9 } },
    tenang: { n: 'Tenang', far: { walk: 3.6, dash: 1, jump: 0.6, wait: 2.2, back: 0.8 }, near: { L: 4.4, H: 2, back: 1.2, block: 2.6, jump: 0.3 } },
  };
  class AI {
    constructor(q, sifat, rnd) { q = clamp(q, 0, 1); this.p = {}; for (const k in LV[0]) this.p[k] = LV[0][k] + (LV[1][k] - LV[0][k]) * q; this.p.d = Math.round(this.p.d); this.s = SIFAT[sifat] || SIFAT.garang; this.rnd = rnd || Math.random; this.h = []; this.plan = 'wait'; this.pt = 20; this.cs = -1; this.judged = -1; this.bt = 0; this.want = null; }
    pick(o) { let s = 0, k; for (k in o) s += o[k]; let r = this.rnd() * s; for (k in o) { r -= o[k]; if (r <= 0) return k; } return k; }
    think(g, i) {
      const f = g.f[i], o = g.f[1 - i], out = { x: 0 }, R = this.rnd, p = this.p;
      this.h.push({ x: o.x, st: o.st, t: o.t, mv: o.mv, ser: o.serial }); if (this.h.length > p.d + 1) this.h.shift();
      if (g.phase !== 'fight' || g.stop > 0) return out;
      // pilih part mana nak dicabut: utamakan yang dah longgar
      if (!this.want || this.want !== 'badan' && !o.p[this.want].on || R() < 0.002) { const l = AIM.filter(k => k === 'badan' || o.p[k].on), lo = l.filter(k => k !== 'badan' && o.p[k].loose); this.want = lo.length && R() < p.tear ? lo[0] : l[Math.floor(R() * l.length)]; }
      if (f.tgt !== this.want) out.pick = this.want;
      const v = this.h[0], face = v.x >= f.x ? 1 : -1, dist = Math.abs(v.x - f.x), arm = g.armOf(f, 'L1'), rL = (arm ? PART.tangan[f.bot.parts[arm].s].L.rg : STUB.L.rg) + 14, H = g.holder(f) ? PART.senjata[f.bot.parts.senjata.s].H : STUB.H, loose = f.tgt !== 'badan' && o.p[f.tgt].loose;
      if (f.st === 'atk') {
        if (f.conn && this.cs !== f.serial) { this.cs = f.serial; if (R() < p.combo) { const sp = f.meter >= COST && f.p.kepala.on && R() < p.sp * 0.8; if (loose && f.mv.light && R() < p.tear) out.h = 1; else if (f.mvId === 'L1') out.l = 1; else if (f.mvId === 'L2') out[R() < 0.35 ? 'h' : 'l'] = 1; else if (f.mvId === 'L3') out[sp ? 's' : 'h'] = 1; else if (f.mvId === 'H' && sp) out.s = 1; } }
        return out;
      }
      if (f.st === 'jump') { const fly = g.legs(f).fly; if (fly && f.air2 < fly && f.vy < -1 && dist > 150 && R() < 0.09) { out.up = 1; out.x = face; return out; } if (dist < 125 && f.vy < 1 && !this.aired) { this.aired = 1; out.l = 1; } return out; } this.aired = 0;
      if (f.st === 'block' && this.bt > 0) { out.x = -f.face; return out; }
      const th = v.st === 'atk' && v.mv && v.t < v.mv.s + v.mv.a && dist < v.mv.rg + 90 + (v.mv.rush || 0) * 10;
      if (th && this.judged !== v.ser) { this.judged = v.ser; if (R() < p.block) this.bt = 24; }
      const d = g.pr.find(q => q.i !== i && !q.seen && !q.hit && q.age > p.d * 0.4 && Math.abs(q.x - f.x) < 200); if (d) { d.seen = 1; if (R() < p.block) { if (R() < 0.35) out.up = 1; else this.bt = 18; } }
      if (this.bt > 0) { this.bt--; out.x = -f.face; return out; }
      if (f.hold) { if (dist > 110 && R() < 0.12) out.t = 1; } else { const q = g.near(f); if (q && q.by === 1 - i && dist > 100 && R() < 0.03) { out.t = 1; return out; } }
      if (v.st === 'dizzy' || v.st === 'atk' && v.mv && v.t > v.mv.s + v.mv.a && v.mv.r > 18) { if (dist > rL) { if (R() < p.combo) out.x = face; } else if (R() < p.combo * 0.4) { out[loose && R() < 0.6 ? 'h' : 'l'] = 1; this.pt = 8; } return out; }
      if (--this.pt <= 0) {
        const can = !['down', 'getup', 'air'].includes(v.st), S = PART.kepala[f.bot.parts.kepala.s].S, sr = S.rg + (S.rush || 0) * S.a * 0.8 + (S.leap ? 260 : 0);
        if (can && f.p.kepala.on && f.meter >= COST && dist < sr && dist > 60 && R() < p.sp * (S.pull && loose ? 0.8 : 0.3)) { out.s = 1; this.pt = 25; this.plan = 'wait'; return out; }
        if (!can) { this.plan = R() < 0.4 ? 'back' : 'wait'; this.pt = 12 + R() * 14; }
        else if (dist > rL) { const w = Object.assign({}, this.s.far); if (H.disc && !f.disc) w.H = 3; if (!g.any(f, KAK)) { w.jump = w.dash = 0; } this.plan = this.pick(w); this.pt = { walk: 14, dash: 12, jump: 24, wait: 12 * p.wait, back: 14, H: 36 }[this.plan] * (0.7 + R() * 0.7); }
        else { const w = Object.assign({}, this.s.near); if (loose) w.H *= 1 + p.tear * 2; this.plan = this.pick(w); this.pt = { L: 12, H: 28, back: 16, block: 18, jump: 24 }[this.plan] * (0.7 + R() * 0.6) * Math.max(0.8, p.wait); }
        this.first = 1;
      }
      const F = this.first; this.first = 0;
      switch (this.plan) {
        case 'walk': if (dist > rL - 14) out.x = face; else this.pt = Math.min(this.pt, 2); break;
        case 'dash': if (F) { f.tapDir = face; f.tapT = 0; f.lastX = 0; } out.x = dist > rL - 14 ? face : 0; break;
        case 'jump': out.x = face; if (F) out.up = 1; break;
        case 'back': case 'block': out.x = -face; break;
        case 'L': if (F) out.l = 1; break;
        case 'H': if (F) out.h = 1; break;
      }
      return out;
    }
  }

  /* ---------- Kempen: robot kekal, liga tanpa penamat ---------- */
  const N1 = ['Si', 'Abang', 'Tok', 'Mat', 'Awang', 'Cik', 'Pak', 'Kapten'], N2 = ['Karat', 'Skru', 'Piston', 'Bolt', 'Dentum', 'Gegar', 'Ekzos', 'Radiator', 'Klac', 'Tayar', 'Bateri', 'Gris', 'Kuali', 'Enjin', 'Wayar', 'Zink'];
  const at = (a, r) => a[Math.floor(r() * a.length)];
  const newSave = () => { const parts = {}; for (const k of SLOTS) parts[k] = { s: 'asas', lv: 1 }; parts.senjata.m = 'L'; return { g8: 1, g7: 1, v: 1, parts, bag: [], cap: RULE.slot0, win: 0, lose: 0, streak: 0, best: 0, torn: 0, rival: null, foes: null, boss: 0, bossAt: RULE.bossEvery, bossF: null, g6: 1, got: {}, duit: 0, gems: {}, g9: 1, buku: {}, g5: 1 }; };
  const rankLv = s => 1 + Math.floor(s.win * 0.2); // naik satu level setiap 5 menang
  const baseLv = s => Math.max(1, rankLv(s) - 1); // part asas ikut naik sikit supaya kalah tak buat kau tersekat
  function makeFoe(s, k, r) { // k: 0 mudah, 1 seimbang, 2 susah, 3 lawan slot
    r = r || Math.random; const lv = Math.max(1, rankLv(s) + [-1, 0, 1, 1][k]), parts = {}, open = SETS.slice(1).filter(q => (s.boss || 0) >= BUKA[q]), th = at(open, r);
    for (const c of SLOTS) { const rust = r() < (Math.max(0.1, 0.5 - s.win * 0.01)); parts[c] = { s: rust ? 'asas' : r() < 0.5 ? th : at(open, r), lv: Math.max(1, lv + (r() < 0.12 ? 1 : 0)) }; }
    if (r() < 0.6) parts.tanL = { ...parts.tanR }; if (r() < 0.75) parts.kakL = { ...parts.kakR }; parts.senjata.m = at(['L', 'L', 'R', 'B'], r);
    if (SLOTS.every(c => c === 'badan' || parts[c].s === 'asas')) parts[at(['tanR', 'tanL', 'senjata', 'kakR', 'kepala'], r)].s = th;
    return { n: at(N1, r) + ' ' + at(N2, r), parts, k, lv, sifat: at(Object.keys(SIFAT), r), cab: at(Object.keys(CABAR), r), hue: Math.floor(r() * 360) };
  }
  const foeQ = (s, k) => clamp(0.02 + s.win * 0.011 + [-0.08, 0, 0.14, 0.2][k] + Math.min(0.1, s.streak * 0.012), 0, 0.85);
  const foeBuff = (k, win = 99) => [0.72, 0.84, 1, 1.12][k] * (0.78 + 0.22 * Math.min(1, win / 14)); // mula-mula lembut, penuh selepas 14 menang
  // Bos: satu peraturan pelik setiap seorang. Dia pakai set yang akan terbuka, jadi kau boleh curi awal.
  const BOS = {
    cicak: { n: 'Raja Cicak', t: 'Part yang tercabut tumbuh balik. Yang hancur kena Special, tak tumbuh lagi.' },
    kebal: { n: 'Tok Kebal', t: 'Badan dia kebal selagi dua-dua kaki masih ada. Cabut sebelah dulu.' },
    dua: { n: 'Abang Dua Hentam', t: 'Setiap Hentam dia datang dua kali. Jangan balas cepat sangat.' },
    cermin: { n: 'Si Cermin', t: 'Dia tiru semua part yang kau pakai. Tukar part, dia pun tukar.' },
    gergasi: { n: 'Gergasi Besi', t: 'Besar dan tak goyah kena Pukul biasa. Pukul ketiga, Hentam, Special atau balingan baru dia terhuyung.' },
    marah: { n: 'Enjin Panas', t: 'Setiap 18 saat dia makin laju dan makin kuat. Habiskan cepat.' },
  };
  // Combo antara set: a = apa yang kena dulu, b = apa yang menyambung. Pemain jumpa sendiri, lepas tu tercatat dalam Buku combo.
  const COMBO = {
    minyakapi: { n: 'Minyak Meletup', a: 'minyak', b: 'api', t: 'Lawan yang berminyak kena api. Letupan besar.' },
    pecah: { n: 'Pecah Berkecai', a: 'ais', b: 'hentam', t: 'Hentam lawan yang sedang beku. Damage naik 60%, part cepat longgar.' },
    litar: { n: 'Litar Pintas', a: 'minyak', b: 'elektrik', t: 'Lawan yang berminyak kena elektrik. Dia kejang.' },
    wap: { n: 'Wap Panas', a: 'api', b: 'ais', t: 'Lawan yang terbakar kena sejuk. Semua part dia rosak sekali gus.' },
    arus: { n: 'Arus Magnet', a: 'magnet', b: 'elektrik', t: 'Lawan yang kena magnet disambung elektrik. Curi bar Special dia.' },
    sedut: { n: 'Sedut Racun', a: 'racun', b: 'hantu', t: 'Cakar Roh pada lawan yang beracun. Curi nyawa tiga kali ganda.' },
    bom: { n: 'Bom Api', a: 'api', b: 'spring', t: 'Hempas lawan yang terbakar guna Tukul Spring. Meletup bila cecah lantai.' },
  };
  // Cabaran kecil: ok(f, o) dikira bila menang. Ganjaran skru.
  const CABAR = {
    tiadaspecial: { t: 'Menang tanpa guna Special', ok: f => !f.stat.sp }, cabut3: { t: 'Cabut elok 3 part', ok: f => f.stat.clean > 2 }, kakitangan: { t: 'Cabut satu kaki dan satu tangan dia', ok: f => f.stat.ks.kaki && f.stat.ks.tangan },
    kepala: { t: 'Cabut kepala dia', ok: f => !!f.stat.ks.kepala }, senjata: { t: 'Cabut senjata dia dulu sebelum part lain', ok: f => f.stat.first === 'senjata' }, baling: { t: 'Baling satu part sampai kena', ok: f => f.stat.thr > 0 },
    utuh: { t: 'Jangan bagi part kau tercabut', ok: (f, o) => !o.stat.tear }, separuh: { t: 'Menang dengan lebih separuh nyawa', ok: f => f.hp > f.max * 0.5 }, udara: { t: 'Kena 3 tendangan udara', ok: f => f.stat.air > 2 }, tepat: { t: 'Buat 2 block tepat', ok: f => f.stat.par > 1 },
  };
  // Duit: jual satu part = harga(lv). Naik satu level = lebih kurang 5-6 part sama level, makin tinggi makin mahal. Had ikut kemajuan.
  const DUIT = { cabar: 40, bos: 80, skru: 40 }, harga = lv => 10 + 5 * lv, upCost = lv => Math.round(harga(lv) * (5 + 0.15 * lv) / 5) * 5, upMax = s => rankLv(s) + 2;
  const jual = (s, p) => { const n = harga(p.lv); s.duit += n; addGem(s, p.g); return n; };
  const next = s => SETS.find(q => BUKA[q] > (s.boss || 0));
  function makeBoss(s, r) { r = r || Math.random; const b = ['dua', 'kebal', 'cicak', 'marah', 'cermin', 'gergasi'], rule = b[(s.boss || 0) % b.length], f = makeFoe(s, 3, r), th = next(s) || at(SETS.slice(1), r); for (const k of SLOTS) Object.assign(f.parts[k], { s: th, lv: f.lv }); return Object.assign(f, { n: BOS[rule].n, rule, boss: 1 }); }
  const mirror = (f, parts) => { if (f.rule === 'cermin') for (const k of SLOTS) f.parts[k] = { ...parts[k], lv: Math.max(f.lv, parts[k].lv) }; return f; };
  function offers(s, r) {
    r = r || Math.random; if (s.foes) return s.foes; const l = [makeFoe(s, 0, r), makeFoe(s, 1, r), makeFoe(s, 2, r)];
    while (l[1].n === l[0].n) l[1].n = at(N1, r) + ' ' + at(N2, r); while (l[2].n === l[0].n || l[2].n === l[1].n) l[2].n = at(N1, r) + ' ' + at(N2, r);
    if (s.rival) l[2] = Object.assign(s.rival, { k: 1 });
    if (s.win >= s.bossAt) l.push(s.bossF = s.bossF || makeBoss(s, r)); // bos yang sama tunggu sampai kau menang
    return s.foes = l;
  }
  function won(s, foe, loot, torn, r) { let gem = null; if (foe.boss) { gem = at(Object.keys(GEM), r || Math.random) + '1'; addGem(s, gem); } s.win++; s.streak++; s.best = Math.max(s.best, s.streak); s.torn += torn || 0; s.foes = null; const back = foe.stolen; if (foe.stolen) s.rival = null; let buka = null; if (foe.boss) { s.boss = (s.boss || 0) + 1; s.bossF = null; s.bossAt = s.win + RULE.bossEvery; s.cap = Math.min(RULE.slotMax, s.cap + RULE.slotBos); buka = SETS.find(q => BUKA[q] === s.boss) || null; } return { loot: loot.map(k => ({ k: kind(k), slot: k, s: foe.parts[k].s, lv: foe.parts[k].lv })), back, boss: !!foe.boss, buka, gem }; }
  function lost(s, foe, torn, r) { // musuh curi satu part (utamakan yang dia dah cabut). Part asas tak boleh dicuri.
    r = r || Math.random; s.lose++; s.streak = 0; s.foes = null; if (foe.boss) return null; const can = SLOTS.filter(k => s.parts[k].s !== 'asas'), pr = can.filter(k => torn.includes(k)), k = pr.length ? at(pr, r) : can.length ? at(can, r) : null; if (!k) return null;
    // Rival lama masih pegang part kau? Dia simpan. Seorang rival satu masa, jadi kalau dah ada rival lain, kau tak kena curi lagi.
    if (s.rival && !foe.stolen) return null; if (foe.stolen) return null;
    const p = s.parts[k]; Object.assign(foe.parts[k], { s: p.s, lv: p.lv }); foe.stolen = { k, s: p.s, lv: p.lv }; s.rival = foe; addGem(s, p.g); Object.assign(p, { s: 'asas', lv: baseLv(s), g: null }); return foe.stolen;
  }
  const upkeep = s => { for (const k of SLOTS) if (s.parts[k].s === 'asas') s.parts[k].lv = Math.max(s.parts[k].lv, baseLv(s)); };

  const setOf = parts => { const n = {}; for (const k of SLOTS) n[parts[k].s] = (n[parts[k].s] || 0) + 1; return SETS.find(q => n[q] >= RULE.bonus) || null; };
  // Simpanan lama (5 slot) -> 7 slot: tangan dan kaki lama jadi sepasang
  const naik7 = q => { if (!q || !q.parts || q.parts.tanR || !q.parts.tangan) return q; const p = q.parts, s = p.tangan, k = p.kaki; q.parts = { kepala: p.kepala, badan: p.badan, tanR: { ...s }, tanL: { ...s }, senjata: { ...p.senjata, m: 'L' }, kakR: { ...k }, kakL: { ...k } }; if (q.stolen) q.stolen.k = { tangan: 'tanR', kaki: 'kakR' }[q.stolen.k] || q.stolen.k; return q; };
  const note = (s, k, q, lv) => { k = kind(k); if (q !== 'asas') s.got[k + '_' + q] = Math.max(s.got[k + '_' + q] || 0, lv); }; // pernah dapat (untuk koleksi & mod 2 orang nanti)
  const API = { GEM, GMAX, gemOf, gemSum, addGem, DUIT, harga, jual, ZON, KINDS, kind, muat, TAN, KAK, PEGANG, naik7, COMBO, CABAR, upCost, upMax, BOS, LVT, makeBoss, mirror, next, note, TAHAP, BONUS, BUKA, tier, setOf, W, WALL, HALF, COST, SLOTS, AIM, SETS, AIMY, RULE, PART, SIFAT, Game, AI, mult, newSave, rankLv, baseLv, makeFoe, foeQ, foeBuff, offers, won, lost, upkeep };
  if (typeof module !== 'undefined') module.exports = API; else root.CR = API;
})(typeof window !== 'undefined' ? window : globalThis);
