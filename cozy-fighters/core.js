/* Cozy Fighters — logic pertarungan sahaja (tiada grafik). 60 tick sesaat.
   Semua nombor "rasa" ada dalam HEROES di bawah: s=startup, a=active, r=recovery (frame),
   dmg, hs=hitstun, bs=blockstun, kb=tolakan, stop=hit-stop, gd=rosak guard,
   box=[depan0, depan1, bawah, atas] dari kaki hero. */
(function (root) {
  const W = 1300, WALL = 185, MAXSEP = 480, GRAV = 0.8, HALF = 50;
  const HEROES = {
    bear: {
      name: 'Bruno', thick: 1, hp: 1050, walk: 2.9, back: 2.3, jump: 14.2, jx: 4.2, dash: 9.5, w: 54, h: 165, reach: 135,
      moves: {
        L1: { s: 6, a: 3, r: 11, dmg: 38, hs: 17, bs: 12, kb: 5, stop: 6, gd: 9, box: [10, 118, 50, 135], step: 2 },
        L2: { s: 7, a: 3, r: 13, dmg: 43, hs: 19, bs: 13, kb: 6, stop: 7, gd: 10, box: [10, 124, 50, 135], step: 4 },
        L3: { s: 9, a: 4, r: 19, dmg: 56, hs: 24, bs: 15, kb: 8, stop: 9, gd: 15, box: [10, 155, 40, 135], step: 5 },
        H: { s: 18, a: 4, r: 24, dmg: 112, hs: 30, bs: 20, kb: 7, stop: 14, gd: 40, box: [0, 160, 20, 170], step: 4, launch: 12.5, armor: [5, 21], heavy: 1 },
        A: { s: 6, a: 14, r: 6, dmg: 75, hs: 22, bs: 15, kb: 5, stop: 9, gd: 15, box: [-10, 105, -20, 90], air: 1 },
        S: { s: 14, a: 22, r: 22, dmg: 135, hs: 34, bs: 20, kb: 12, stop: 14, gd: 40, box: [0, 95, 10, 150], rush: 10.5, launch: 9, armor: [1, 30], heavy: 1, special: 1 },
        U: { s: 44, a: 5, r: 34, dmg: 300, hs: 40, bs: 26, kb: 13, stop: 22, gd: 60, box: [-190, 210, -10, 120], launch: 16, armor: [0, 50], heavy: 1, special: 1, ulti: 1, leap: 1 },
      },
    },
    assassin: {
      name: 'Kage', hp: 980, walk: 4.1, back: 3.5, jump: 15.4, jx: 5.8, dash: 14, w: 44, h: 150, reach: 128,
      moves: {
        L1: { s: 4, a: 3, r: 8, dmg: 34, hs: 15, bs: 10, kb: 4, stop: 4, gd: 7, box: [8, 112, 40, 120], step: 3 },
        L2: { s: 5, a: 3, r: 11, dmg: 38, hs: 17, bs: 11, kb: 5, stop: 5, gd: 7, box: [8, 114, 40, 120], step: 5 },
        L3: { s: 7, a: 4, r: 17, dmg: 52, hs: 22, bs: 13, kb: 7, stop: 7, gd: 11, box: [8, 134, 35, 125], step: 7 },
        H: { s: 13, a: 5, r: 23, dmg: 100, hs: 28, bs: 16, kb: 5, stop: 11, gd: 28, box: [0, 136, 20, 150], step: 8, launch: 13, heavy: 1 },
        A: { s: 4, a: 14, r: 5, dmg: 58, hs: 20, bs: 13, kb: 4, stop: 7, gd: 11, box: [-10, 98, -20, 90], air: 1 },
        S: { s: 11, a: 11, r: 21, dmg: 125, hs: 32, bs: 19, kb: 4, stop: 12, gd: 32, box: [-40, 70, 10, 140], rush: 25, pass: 1, launch: 10, heavy: 1, special: 1 },
        U: { s: 16, a: 13, r: 30, dmg: 40, hs: 40, bs: 24, kb: 3, stop: 8, gd: 50, box: [-30, 80, 0, 150], rush: 24, pass: 1, heavy: 1, special: 1, ulti: 1, seq: 8 },
      },
    },
  };
  // Bramble: pemanah. proj = gerakan yang lepaskan panah (kena ikut panah, bukan ikut badan).
  HEROES.archer = {
    name: 'Bramble', hp: 940, walk: 3.3, back: 3.3, jump: 14.8, jx: 5, dash: 11.5, w: 44, h: 148, reach: 118, zoner: 1,
    moves: {
      // PANAH: tembakan laju, tapi panah jatuh lepas jarak sederhana. free = boleh sambung walaupun tak kena.
      L1: { s: 5, a: 3, r: 14, dmg: 21, hs: 21, bs: 12, kb: 4, stop: 4, gd: 6, box: [0, 240, 40, 110], step: 0, proj: 1, free: 1, v: 17 },
      L2: { s: 5, a: 3, r: 15, dmg: 24, hs: 22, bs: 12, kb: 4, stop: 4, gd: 6, box: [0, 240, 40, 110], step: 0, proj: 1, free: 1, v: 17 },
      L3: { s: 7, a: 3, r: 27, dmg: 34, hs: 28, bs: 14, kb: 6, stop: 6, gd: 9, box: [0, 240, 40, 110], step: 0, proj: 1, v: 18 },
      // PANAH PADU: tarik penuh, perlahan, sampai hujung gelanggang & lambungkan lawan.
      H: { s: 20, a: 3, r: 27, dmg: 84, hs: 32, bs: 18, kb: 9, stop: 11, gd: 26, box: [0, 300, 40, 110], step: 0, proj: 1, heavy: 1, launch: 10.5, v: 21 },
      A: { s: 7, a: 4, r: 14, dmg: 50, hs: 20, bs: 12, kb: 4, stop: 6, gd: 10, box: [0, 60, -40, 80], air: 1, proj: 1 },
      S: { s: 11, a: 14, r: 18, dmg: 56, hs: 26, bs: 16, kb: 6, stop: 6, gd: 12, box: [0, 260, 20, 120], hop: 7, step: 0, proj: 1, special: 1 },
      U: { s: 20, a: 26, r: 22, dmg: 27, hs: 22, bs: 14, kb: 1, stop: 3, gd: 5, box: [0, 320, 0, 200], step: 0, proj: 1, special: 1, ulti: 1 },
    },
  };
  // Nimbus: ahli sihir. home = bola yang mengejar, tele = hilang & muncul belakang lawan, zap = kilat (ada amaran dulu).
  HEROES.mage = {
    name: 'Nimbus', hp: 1010, walk: 3, back: 2.8, jump: 14.6, jx: 4.4, dash: 10.5, w: 46, h: 150, reach: 138, zoner: 1,
    moves: {
      L1: { s: 6, a: 3, r: 10, dmg: 34, hs: 18, bs: 12, kb: 4, stop: 5, gd: 8, box: [10, 132, 45, 135], step: 1 },
      L2: { s: 7, a: 3, r: 12, dmg: 36, hs: 20, bs: 12, kb: 4, stop: 5, gd: 8, box: [10, 138, 45, 135], step: 2 },
      L3: { s: 9, a: 4, r: 19, dmg: 50, hs: 27, bs: 15, kb: 5, stop: 8, gd: 13, box: [10, 160, 30, 145], step: 2 },
      H: { s: 17, a: 3, r: 17, dmg: 84, hs: 32, bs: 20, kb: 6, stop: 10, gd: 22, box: [0, 120, 40, 120], step: 0, proj: 1, launch: 10 },
      A: { s: 7, a: 4, r: 14, dmg: 54, hs: 21, bs: 13, kb: 4, stop: 7, gd: 11, box: [0, 60, -40, 80], air: 1, proj: 1 },
      S: { s: 18, a: 5, r: 22, dmg: 122, hs: 32, bs: 18, kb: 9, stop: 13, gd: 30, box: [-75, 125, 0, 165], step: 0, launch: 10.5, heavy: 1, special: 1, tele: 1 },
      U: { s: 22, a: 40, r: 20, dmg: 40, hs: 27, bs: 16, kb: 0, stop: 4, gd: 9, box: [0, 320, 0, 200], step: 0, proj: 1, special: 1, ulti: 1 },
    },
  };
  // Bulwark: pakar bertahan. refl = perisai lantunkan projectile, counter = kuda-kuda balas, R = serangan balas.
  HEROES.knight = {
    name: 'Bulwark', hp: 1140, walk: 2.8, back: 2.5, jump: 13.8, jx: 4.1, dash: 9.5, w: 48, h: 155, reach: 132, guardK: 0.5,
    moves: {
      L1: { s: 6, a: 3, r: 10, dmg: 35, hs: 17, bs: 12, kb: 5, stop: 6, gd: 9, box: [10, 124, 40, 140], step: 2 },
      L2: { s: 7, a: 3, r: 12, dmg: 39, hs: 19, bs: 13, kb: 5, stop: 6, gd: 9, box: [10, 128, 40, 140], step: 4 },
      L3: { s: 9, a: 4, r: 18, dmg: 53, hs: 25, bs: 15, kb: 7, stop: 8, gd: 14, box: [10, 152, 30, 145], step: 5 },
      H: { s: 15, a: 5, r: 22, dmg: 92, hs: 30, bs: 18, kb: 9, stop: 13, gd: 34, box: [0, 126, 10, 150], step: 7, launch: 10.5, heavy: 1, refl: [2, 22] },
      A: { s: 6, a: 14, r: 6, dmg: 64, hs: 21, bs: 14, kb: 5, stop: 8, gd: 13, box: [-10, 112, -20, 90], air: 1 },
      S: { s: 38, a: 5, r: 20, dmg: 80, hs: 26, bs: 16, kb: 10, stop: 11, gd: 30, box: [0, 130, 10, 150], step: 2, heavy: 1, special: 1, refl: [1, 40], counter: [2, 37] },
      R: { s: 7, a: 5, r: 24, dmg: 158, hs: 34, bs: 19, kb: 8, stop: 17, gd: 36, box: [-30, 190, 0, 190], step: 4, launch: 12, heavy: 1, special: 1 },
      U: { s: 40, a: 6, r: 32, dmg: 315, hs: 40, bs: 26, kb: 11, stop: 22, gd: 60, box: [-20, 345, -10, 250], step: 0, launch: 15, heavy: 1, special: 1, ulti: 1, light: 1 },
    },
  };
  // Willow: curi nyawa. heal = bahagian damage yang jadi nyawa, vine = akar dari bawah kaki, flower = bunga perawat (boleh dimusnahkan).
  HEROES.healer = {
    name: 'Willow', hp: 970, walk: 3.5, back: 3.2, jump: 14.6, jx: 4.7, dash: 11.5, w: 42, h: 148, reach: 134, zoner: 1,
    moves: {
      L1: { s: 5, a: 3, r: 9, dmg: 35, hs: 17, bs: 11, kb: 4, stop: 5, gd: 7, box: [8, 126, 40, 130], step: 2, heal: 0.26 },
      L2: { s: 6, a: 3, r: 10, dmg: 39, hs: 19, bs: 12, kb: 4, stop: 5, gd: 7, box: [8, 130, 40, 130], step: 3, heal: 0.26 },
      L3: { s: 8, a: 4, r: 17, dmg: 53, hs: 27, bs: 14, kb: 6, stop: 7, gd: 11, box: [8, 152, 35, 135], step: 4, heal: 0.26 },
      H: { s: 13, a: 3, r: 24, dmg: 96, hs: 30, bs: 17, kb: 5, stop: 10, gd: 22, box: [0, 280, 0, 60], step: 0, proj: 1, launch: 11, heal: 0.26 },
      A: { s: 5, a: 14, r: 6, dmg: 63, hs: 20, bs: 13, kb: 4, stop: 7, gd: 11, box: [-10, 108, -20, 90], air: 1, heal: 0.26 },
      S: { s: 16, a: 3, r: 16, dmg: 0, hs: 0, bs: 0, kb: 0, stop: 0, gd: 0, box: [0, 40, 0, 60], step: 0, proj: 1, special: 1 },
      R: { s: 9, a: 5, r: 24, dmg: 125, hs: 32, bs: 18, kb: 7, stop: 14, gd: 30, box: [0, 205, 10, 160], step: 2, launch: 10.5, heavy: 1, special: 1, heal: 0.6 },
      U: { s: 30, a: 6, r: 24, dmg: 270, hs: 40, bs: 25, kb: 8, stop: 20, gd: 50, box: [0, 300, 0, 200], step: 0, proj: 1, special: 1, ulti: 1, heavy: 1, launch: 14, heal: 0.6 },
    },
  };
  // Ember: penyerbu. burn = tambah bara (maks 5) yang makan nyawa, blast = letupkan semua bara, trail = tinggal api atas lantai.
  HEROES.pyro = {
    name: 'Ember', hp: 880, walk: 3.9, back: 3.1, jump: 14.8, jx: 5.4, dash: 13, w: 42, h: 148, reach: 126,
    moves: {
      L1: { s: 5, a: 3, r: 9, dmg: 26, hs: 16, bs: 11, kb: 4, stop: 5, gd: 7, box: [8, 118, 40, 125], step: 4, burn: 1 },
      L2: { s: 6, a: 3, r: 10, dmg: 29, hs: 18, bs: 11, kb: 4, stop: 5, gd: 7, box: [8, 122, 40, 125], step: 5, burn: 1 },
      L3: { s: 7, a: 4, r: 17, dmg: 40, hs: 25, bs: 14, kb: 6, stop: 7, gd: 11, box: [8, 144, 35, 130], step: 6, burn: 1 },
      H: { s: 14, a: 5, r: 23, dmg: 74, hs: 29, bs: 17, kb: 6, stop: 12, gd: 27, box: [0, 146, 10, 155], step: 8, launch: 11.5, heavy: 1, blast: 15 },
      A: { s: 5, a: 14, r: 5, dmg: 50, hs: 20, bs: 13, kb: 4, stop: 7, gd: 11, box: [-10, 102, -20, 90], air: 1, burn: 1 },
      S: { s: 10, a: 17, r: 20, dmg: 104, hs: 32, bs: 18, kb: 8, stop: 12, gd: 30, box: [-10, 88, 5, 145], rush: 14, launch: 9.5, heavy: 1, special: 1, burn: 2, trail: 1 },
      U: { s: 36, a: 8, r: 30, dmg: 245, hs: 40, bs: 25, kb: 10, stop: 22, gd: 55, box: [-245, 245, -10, 270], step: 0, launch: 14.5, heavy: 1, special: 1, ulti: 1, burn: 5, around: 1 },
    },
  };
  // Pip: kawal lantai. mine = bom (maks 2), turret = tembak sendiri, rocket = lalu, pusing balik. R = meriam penuh dalam combo.
  HEROES.gunner = {
    name: 'Pip', hp: 1080, walk: 3, back: 2.9, jump: 14.4, jx: 4.5, dash: 10.5, w: 46, h: 148, reach: 158, zoner: 1,
    moves: {
      L1: { s: 7, a: 3, r: 11, dmg: 35, hs: 19, bs: 12, kb: 4, stop: 5, gd: 8, box: [20, 158, 45, 130], step: 0 },
      L2: { s: 7, a: 3, r: 12, dmg: 38, hs: 20, bs: 12, kb: 4, stop: 5, gd: 8, box: [20, 164, 45, 130], step: 0 },
      L3: { s: 9, a: 4, r: 18, dmg: 50, hs: 28, bs: 14, kb: 7, stop: 8, gd: 12, box: [20, 182, 35, 140], step: 0 },
      H: { s: 14, a: 3, r: 15, dmg: 94, hs: 30, bs: 18, kb: 7, stop: 12, gd: 24, box: [0, 60, 0, 60], step: 0, proj: 1, launch: 11 },
      A: { s: 7, a: 4, r: 14, dmg: 60, hs: 22, bs: 14, kb: 5, stop: 8, gd: 13, box: [0, 60, -40, 80], air: 1, proj: 1 },
      S: { s: 15, a: 3, r: 15, dmg: 24, hs: 14, bs: 9, kb: 2, stop: 3, gd: 5, box: [0, 60, 0, 60], step: 0, proj: 1, special: 1 },
      R: { s: 9, a: 5, r: 26, dmg: 135, hs: 32, bs: 18, kb: 11, stop: 15, gd: 32, box: [10, 240, 20, 160], step: -1, launch: 11, heavy: 1, special: 1 },
      U: { s: 30, a: 8, r: 24, dmg: 150, hs: 85, bs: 24, kb: 2, stop: 16, gd: 38, box: [0, 400, 0, 120], step: 0, proj: 1, special: 1, ulti: 1, heavy: 1 },
    },
  };
  const BULLET = { id: 'T', dmg: 23, hs: 14, bs: 9, kb: 2, stop: 3, gd: 5, box: [0, 60, 0, 60] };
  // OBSIDOR (boss Arcade). Perisai batu (poise): selagi belum pecah, pukulan masuk tapi dia tak goyah. ULTI terus pecahkan.
  HEROES.boss = {
    name: 'Obsidor', boss: 1, hp: 1220, walk: 2.1, back: 1.6, jump: 13, jx: 3, dash: 7, w: 76, h: 215, reach: 175, poise: 75,
    moves: {
      L1: { s: 15, a: 4, r: 21, dmg: 38, hs: 24, bs: 17, kb: 7, stop: 10, gd: 16, box: [20, 192, 30, 190], step: 3 },
      L2: { s: 12, a: 4, r: 22, dmg: 42, hs: 26, bs: 18, kb: 8, stop: 11, gd: 18, box: [20, 196, 30, 190], step: 5 },
      L3: { s: 14, a: 5, r: 28, dmg: 52, hs: 30, bs: 20, kb: 15, stop: 13, gd: 24, box: [20, 200, 20, 190], step: 6, heavy: 1 },
      H: { s: 34, a: 5, r: 34, dmg: 74, hs: 32, bs: 22, kb: 9, stop: 16, gd: 38, box: [0, 185, -10, 170], step: 1, heavy: 1, launch: 10, wave: 1 },
      A: { s: 10, a: 10, r: 10, dmg: 90, hs: 24, bs: 16, kb: 8, stop: 10, gd: 20, box: [0, 150, -20, 120], air: 1 },
      S: { s: 32, a: 3, r: 30, dmg: 58, hs: 30, bs: 20, kb: 10, stop: 13, gd: 30, box: [0, 60, 60, 200], step: 0, proj: 1, launch: 8 },
      U: { s: 40, a: 60, r: 26, dmg: 26, hs: 26, bs: 16, kb: 0, stop: 5, gd: 10, box: [0, 400, 0, 200], step: 0, proj: 1, special: 1, ulti: 1 },
    },
  };
  const COST = 50;
  for (const h in HEROES) for (const k in HEROES[h].moves) HEROES[h].moves[k].id = k;

  function fighter(id, x, face) {
    const d = HEROES[id];
    return { id, d, x, y: 0, vx: 0, vy: 0, face, hp: d.hp, meter: 0, guard: 100, guardT: 0, st: 'idle', t: 0, mv: null, mvId: '', serial: 0,
      hit: false, conn: false, stun: 0, combo: 0, comboDmg: 0, juggle: 0, inv: 0, buf: { l: 0, h: 0, s: 0, u: 0 }, backT: 0, backGap: 99, lastDir: 0, tapT: 99, tapDir: 0, px: 0, armorHits: 0, poise: d.poise || 0, rage: 0, burn: 0, burnT: 0, wins: 0, lock: 0 };
  }

  class Game {
    constructor(a, b) { this.ids = [a, b]; this.wins = [0, 0]; this.training = false; this.need = HEROES[b].boss ? 1 : 2; this.reset(); }
    reset() {
      const m = this.f ? this.f.map(f => f.meter) : [0, 0];
      this.f = [fighter(this.ids[0], W / 2 - 150, 1), fighter(this.ids[1], W / 2 + 150, -1)];
      this.f.forEach((f, i) => f.meter = Math.min(50, m[i]));
      this.stop = 0; this.time = this.limit = this.need === 1 ? 99 * 60 : 60 * 60; this.tick = 0; this.ev = []; this.phase = 'intro'; this.pt = 0; this.winner = -1; this.trainT = 0; this.pr = [];
    }
    emit(t, o) { this.ev.push(Object.assign({ t }, o)); }
    set(f, st) { f.st = st; f.t = 0; if (st !== 'atk') { f.mv = null; f.mvId = ''; } }
    grounded(f) { return f.y <= 0 && f.vy <= 0; }
    free(f) { return f.st === 'idle' || f.st === 'walk' || f.st === 'dash'; }

    start(f, id) {
      const m = f.d.moves[id];
      f.st = 'atk'; f.t = 0; f.mv = m; f.mvId = id; f.hit = false; f.conn = false; f.serial++; f.armorHits = 0;
      if (!m.air) f.vx = 0;
      if (f.rage) f.t = Math.floor(m.s * 0.28); // mengamuk: semua gerakan lebih laju
      if (m.ulti) { f.meter = 0; this.stop = 40; this.emit('ulti', { i: this.f.indexOf(f) }); }
      else if (m.special) { f.meter -= COST; this.stop = 8; this.emit('special', { i: this.f.indexOf(f), x: f.x, y: f.y }); }
      this.emit('swing', { i: this.f.indexOf(f), id });
    }

    step(inp) {
      this.tick++;
      // Input direkod walaupun masa hit-stop, supaya butang tak pernah "hilang".
      this.f.forEach((f, i) => {
        const n = inp[i];
        for (const k of ['l', 'h', 's']) f.buf[k] = n[k] ? 10 : Math.max(0, f.buf[k] - (this.stop > 0 ? 0 : 1));
        f.buf.u = n.up ? 7 : Math.max(0, f.buf.u - (this.stop > 0 ? 0 : 1));
      });
      if (this.stop > 0) { this.stop--; return; }
      this.pt++;
      if (this.phase === 'intro') {
        this.f.forEach(f => { f.t++; f.buf.l = f.buf.h = f.buf.s = f.buf.u = 0; });
        if (this.pt === 80) this.emit('go');
        if (this.pt >= 95) { this.phase = 'fight'; this.pt = 0; }
        return;
      }
      const live = this.phase === 'fight';
      const none = { x: 0 };
      for (let i = 0; i < 2; i++) this.control(this.f[i], this.f[1 - i], live ? inp[i] : none, live);
      for (let i = 0; i < 2; i++) this.move(this.f[i], this.f[1 - i]);
      this.push();
      this.arrows(live);
      if (live) {
        // Kira dua-dua serangan dulu, baru apply: kalau serentak, dua-dua kena (adil).
        const hits = [0, 1].map(i => this.touch(this.f[i], this.f[1 - i]));
        const mv = this.f.map(f => f.mv);
        if (hits[0] && hits[1] && (mv[0].special || mv[1].special)) hits[(mv[0].special ? mv[0].dmg * (mv[0].seq || 1) : 0) >= (mv[1].special ? mv[1].dmg * (mv[1].seq || 1) : 0) ? 1 : 0] = false;
        hits.forEach((h, i) => { if (h) this.apply(this.f[i], this.f[1 - i], i, mv[i]); });
        if (!this.training && --this.time <= 0) this.finish(true);
        else if (!this.training && this.f.some(f => f.hp <= 0)) this.finish(false);
        if (this.training) this.heal();
      } else if (this.pt > (this.final ? 260 : 150) && this.phase === 'ko') { this.phase = 'over'; this.emit('over'); }
    }

    heal() {
      const busy = this.f.some(f => ['hurt', 'air', 'down', 'block', 'dizzy'].includes(f.st));
      this.trainT = busy ? 0 : this.trainT + 1;
      if (this.trainT > 40) this.f.forEach(f => { f.hp = Math.min(f.d.hp, f.hp + 30); f.meter = Math.min(100, f.meter + 3); f.guard = 100; });
      this.f.forEach(f => { if (f.hp < 1) f.hp = 1; });
    }

    /* ---- Panah ---- */
    fire(f, m, o) { // o: {vx, vy, dx, dy, x, y, delay, launch, dmg, big}
      this.pr.push(Object.assign({ i: this.f.indexOf(f), x: f.x + f.face * 62, y: f.y + 90, vy: 0, g: 0, delay: 0, age: 0, ser: f.serial, m: o.over ? Object.assign({}, m, o.over) : m }, o));
      if (!o.delay) this.emit('shoot', { i: this.f.indexOf(f), x: f.x + f.face * 70, y: f.y + 90 });
    }
    shootMove(f, o) {
      const m = f.mv, k = f.t - m.s;
      if (f.id === 'healer') {
        if (k !== 0) return; const me = this.f.indexOf(f), rng = (o.x - f.x) * f.face, tx = f.x + f.face * Math.max(60, Math.min(330, rng));
        if (f.mvId === 'H') this.fire(f, m, { x: tx, y: 40, vx: 0, zap: 1, vine: 1, rain: 1, warn: o.combo ? 1 : 15 });
        if (f.mvId === 'S') { this.pr = this.pr.filter(p => !(p.flower && p.i === me)); this.fire(f, m, { x: Math.max(80, Math.min(W - 80, f.x - f.face * 48)), y: 0, vx: 0, flower: 1 }); }
        if (f.mvId === 'U') this.fire(f, m, { x: o.x, y: 60, vx: 0, delay: 1, zap: 1, vine: 1, rain: 1, big: 1, warn: 30 });
        return;
      }
      if (f.id === 'gunner') {
        if (k !== 0) return; const me = this.f.indexOf(f), mine = this.pr.filter(p => p.mine && p.i === me);
        if (f.mvId === 'H') { if (mine.length > 1) { this.pr = this.pr.filter(p => p !== mine[0]); this.emit('fizz', { x: mine[0].x, y: 12 }); } this.fire(f, m, { x: Math.max(70, Math.min(W - 70, o.combo ? o.x - f.face * 20 : f.x + f.face * Math.max(100, Math.min(290, Math.abs(o.x - f.x))))), y: 10, vx: 0, mine: 1, sx: f.x + f.face * 75, fly: o.combo ? 1 : 18, arm: o.combo ? 1 : 32 }); }
        if (f.mvId === 'A') this.fire(f, m, { x: f.x + f.face * 40, y: f.y + 40, vx: f.face * 5 + f.vx * 0.5, vy: -2, g: 0.42, bomb: 1 });
        if (f.mvId === 'S') { this.pr = this.pr.filter(p => !(p.turret && p.i === me)); this.fire(f, m, { x: Math.max(80, Math.min(W - 80, f.x + f.face * 62)), y: 0, vx: 0, turret: 1, dir: f.face }); }
        if (f.mvId === 'U') this.fire(f, m, { x: f.face > 0 ? 5 : W - 5, y: 74, vx: f.face * 14, delay: 1, rocket: 1, pass: 0 });
        return;
      }
      if (f.id === 'boss') {
        if (f.mvId === 'S' && k === 0) { const T = 40, y0 = 175; this.fire(f, m, { x: f.x + f.face * 95, y: y0, vx: Math.max(-13, Math.min(13, (o.x - f.x - f.face * 95) / T)), vy: (40 - y0) / T + 0.32 * T / 2, g: 0.32, rock: 1 }); }
        if (f.mvId === 'U' && k === 0) for (let n = 0; n < 9; n++) this.fire(f, m, { x: o.x, y: 80, vx: 0, delay: 1 + n * 15, zap: 1, mg: 1, lava: 1, rain: 1, warn: 27, big: n === 8 ? 1 : 0, over: n === 8 ? { launch: 14, kb: 9, dmg: 70, stop: 20, heavy: 1, gd: 25 } : null });
        return;
      }
      if (f.id === 'mage') {
        if (f.mvId === 'H' && k === 0) { this.pr = this.pr.filter(p => !(p.home && p.i === this.f.indexOf(f))); this.fire(f, m, { x: f.x + f.face * 72, vx: f.face * 12, home: 1, mg: 1, hp: 1 }); }
        if (f.mvId === 'A' && k === 0) this.fire(f, m, { vx: f.face * 7.5, vy: -9, x: f.x + f.face * 88, y: f.y + 28, mg: 1 });
        if (f.mvId === 'U' && k === 0) for (let n = 0; n < 7; n++) this.fire(f, m, { x: o.x, y: 80, vx: 0, delay: 1 + n * 14, zap: 1, mg: 1, rain: 1, warn: 20, big: n === 6 ? 1 : 0, over: n === 6 ? { launch: 14, kb: 9, dmg: 135, stop: 20, heavy: 1, gd: 25 } : null });
        return;
      }
      if (f.mvId[0] === 'L' && k === 0) this.fire(f, m, { vx: f.face * m.v, vy: f.mvId === 'L2' ? 0.35 : 0, drop: 9 });
      if (f.mvId === 'H' && k === 0) this.fire(f, m, { vx: f.face * m.v, pow: 1 });
      if (f.mvId === 'A' && k === 0) this.fire(f, m, { vx: f.face * 11, vy: -8.5, y: f.y + 36 });
      if (f.mvId === 'S' && k >= 0 && k <= 12 && k % 6 === 0) this.fire(f, m, { vx: f.face * 16, vy: [0, 0.5, 0][k / 6], over: k === 12 ? { launch: 9.5, kb: 11, dmg: 72, stop: 12, hs: 30 } : null });
      if (f.mvId === 'U' && k === 0) {
        for (let n = 0; n < 14; n++) this.fire(f, m, { x: o.x + (n * 67) % 170 - 85 - f.face * 45, y: 440, vx: f.face * 2.2, vy: -20, delay: 1 + n * 5, rain: 1 });
        this.fire(f, m, { x: 0, y: 470, vx: 0, vy: -24, delay: 84, rain: 1, big: 1, track: 1, over: { launch: 14, kb: 9, dmg: 150, stop: 20, heavy: 1, gd: 25 } });
        this.emit('volley', { x: f.x, y: 120, i: this.f.indexOf(f) });
      }
    }
    arrows(live) {
      const keep = [], fresh = []; // fresh = peluru turret yang baru keluar
      for (const p of this.pr) {
        if (p.gone) continue;
        const f = this.f[p.i], o = this.f[1 - p.i], m = p.m;
        if (p.delay > 0) { if (--p.delay === 0) { if (p.track || p.zap) p.x = o.x; if (p.x < 0) p.x = 5; if (p.x > W) p.x = W - 5; } keep.push(p); continue; }
        const ghost = o.inv > 0 || o.st === 'down' || o.st === 'getup' || this.f.some(q => q.seqT > 0);
        if (p.zap) { // bulatan amaran dulu, lepas tu kilat jatuh tepat kat situ
          p.age++; if (--p.warn > 0) { keep.push(p); continue; }
          this.emit('zap', { x: p.x, big: p.big, lava: p.lava, vine: p.vine });
          if (live && !ghost && !(o.st === 'air' && o.juggle >= 9) && Math.abs(p.x - o.x) < o.d.w + (p.vine && p.big ? 62 : p.big ? 42 : 22) && !(p.vine && !p.big && o.y > 110)) { p.y = o.y + 80; this.apply(f, o, p.i, m, p); }
          continue;
        }
        if (p.mine || p.turret || p.flower) { // atas lantai: boleh dimusnahkan dengan pukulan
          p.age++; const am = o.st === 'atk' && !o.mv.proj && o.mv, hitIt = am && !o.seqT && o.y < 70 && o.t >= am.s && o.t < am.s + am.a && (p.x - o.x) * o.face > am.box[0] - 25 && (p.x - o.x) * o.face < am.box[1] + 15;
          if (p.turret) { const sh = this.pr.find(q => q.i !== p.i && !q.delay && !q.rain && !q.zap && !q.wave && !q.trail && !q.mine && !q.turret && !q.flower && !q.rocket && !q.gone && Math.abs(q.x - p.x) < 28 && q.y < 100); if (sh) { sh.gone = 1; this.emit('deflect', { x: sh.x, y: sh.y, i: p.i }); p.hp = (p.hp || 3) - (sh.m.heavy || sh.home || sh.rock ? 3 : 1); if (p.hp <= 0) { this.emit('smash', { x: p.x, y: 20 }); continue; } } }
          if (hitIt || p.age > (p.mine ? 780 : p.flower ? 330 : 430)) { this.emit(hitIt ? 'smash' : 'fizz', { x: p.x, y: 20 }); continue; }
          if (p.flower) { if (live && p.age % 12 === 0 && f.hp > 0) { f.hp = Math.min(f.d.hp, f.hp + 5); if (p.age % 48 === 0) this.emit('heal', { i: p.i, n: 20, x: p.x }); } }
          else if (p.turret) {
            p.dir = o.x >= p.x ? 1 : -1;
            if (live && p.age % 38 === 24 && !['down', 'getup', 'air'].includes(o.st) && Math.abs(o.x - p.x) > 30) { fresh.push({ i: p.i, x: p.x + p.dir * 34, y: 64, vx: p.dir * 11, vy: 0, g: 0, delay: 0, age: 0, ser: -1, m: BULLET, bullet: 1 }); this.emit('pew', { x: p.x + p.dir * 38, y: 64, i: p.i, d: p.dir }); }
          } else if (live && p.age > p.arm && !ghost && !(o.st === 'air' && (o.juggle >= 3 || o.y > 95)) && Math.abs(p.x - o.x) < o.d.w + 24 && (o.y < 34 || o.combo)) { this.emit('boom', { x: p.x, y: 25 }); p.y = o.y + 45; this.apply(f, o, p.i, m, p); continue; }
          keep.push(p); continue;
        }
        if (p.rocket) { // dua laluan: kena lompat dua kali, atau block
          p.age++; p.x += p.vx;
          if (p.x < 0 || p.x > W) { if (p.pass) { this.emit('boom', { x: Math.max(40, Math.min(W - 40, p.x)), y: 70, big: 1 }); continue; } p.pass = 1; p.done = 0; p.vx *= -1.12; p.x += p.vx; p.m = Object.assign({}, m, { launch: 14, kb: 9, dmg: 165, stop: 20 }); this.emit('turn', { x: p.x, y: 70 }); }
          if (live && !p.done && !ghost && !(o.st === 'air' && o.juggle >= 9) && Math.abs(p.x - o.x) < o.d.w + 40 && o.y < 74) { p.done = 1; p.y = o.y + 74; this.emit('boom', { x: o.x, y: 75 }); this.apply(f, o, p.i, p.m, p); p.y = 74; }
          keep.push(p); continue;
        }
        if (p.trail) { // api atas lantai: tambah bara kalau dipijak
          p.age++; if (p.age > 170) continue;
          if (live && !ghost && !p.done && o.y < 20 && o.st !== 'air' && Math.abs(p.x - o.x) < o.d.w + 14) { p.done = 1; o.burn = Math.min(5, o.burn + 1); o.burnT = 190; this.emit('singe', { x: p.x, y: 20 }); continue; }
          keep.push(p); continue;
        }
        if (p.wave) { // gelombang api: jalar atas tanah, kena lompat
          p.age++; p.x += p.vx; if (p.x < 60 || p.x > W - 60 || p.age > 90) continue;
          if (live && !ghost && !p.done && o.st !== 'air' && Math.abs(p.x - o.x) < o.d.w + 16 && o.y < 42) { p.done = 1; p.y = o.y + 40; this.apply(f, o, p.i, m, p); }
          keep.push(p); continue;
        }
        if (p.g) p.vy -= p.g;
        if (p.home) { // kejar perlahan: boleh dielak, tapi dia pusing balik
          const dx = o.x - p.x, dy = o.y + 72 - p.y, n = Math.hypot(dx, dy) || 1, k = 0.045; p.vx += (dx / n * 5 - p.vx) * (Math.abs(p.vx) > 6 ? 0.075 : k); p.vy += (dy / n * 3.2 - p.vy) * k;
          if (p.y < 32) { p.y = 32; p.vy = Math.max(0, p.vy); } if (p.age > 190) { this.emit('fizz', { x: p.x, y: p.y }); continue; }
        }
        p.age++; if (p.drop && p.age > p.drop) { p.vy -= 1.1; p.vx *= 0.97; } p.x += p.vx; p.y += p.vy;
        if (p.y <= (p.rock ? 24 : p.bomb ? 12 : 4)) { if (p.bomb) { this.emit('boom', { x: p.x, y: 25 }); if (live && !ghost && o.y < 60 && o.st !== 'air' && Math.abs(p.x - o.x) < o.d.w + 45) { p.y = 40; this.apply(f, o, p.i, m, p); } } else if (p.rock) this.emit('smash', { x: p.x, y: 20 }); else if (p.mg) this.emit('fizz', { x: p.x, y: 6 }); else this.emit('stick', { x: p.x, y: 4, vx: p.vx, vy: p.vy, big: p.big }); continue; }
        if (p.x < 0 || p.x > W) continue;
        if (!live) { keep.push(p); continue; }
        // Bola sihir jadi perisai: satu bola telan satu panah.
        if (!p.rain && !p.mg) { const orb = this.pr.find(q => q.home && q.hp > 0 && q.i !== p.i && Math.abs(q.x - p.x) < 34 && Math.abs(q.y - p.y) < 38); if (orb) { orb.hp -= 1; this.emit('fizz', { x: p.x, y: p.y }); continue; } }
        if (p.home && p.hp <= 0) { this.emit('fizz', { x: p.x, y: p.y }); continue; }
        const sm = o.st === 'atk' && o.mv && o.mv.refl; // perisai Bulwark lantunkan balik
        if (sm && !p.rain && o.t >= sm[0] && o.t <= sm[1] && Math.sign(p.vx) !== o.face && (p.x - o.x) * o.face > -20 && (p.x - o.x) * o.face < 118 && p.y > o.y - 5 && p.y < o.y + 175) {
          this.emit('reflect', { x: p.x, y: p.y, i: 1 - p.i }); p.i = 1 - p.i; p.ser = -1; p.age = 0; p.vx = o.face * Math.max(9, Math.abs(p.vx) * 1.2); p.vy = p.rock ? 0.8 : 0; p.g = 0; p.drop = 0; p.seen = 0; p.back = p.rock; p.m = Object.assign({}, m, p.rock ? { dmg: 110, gd: 48, launch: 0 } : {}); keep.push(p); continue;
        }
        // Pukulan boleh tepis panah biasa (bukan hujan panah).
        const om = o.st === 'atk' && !o.mv.proj && o.mv;
        if (om && !p.rain && !o.seqT && o.t >= om.s - 1 && o.t < om.s + om.a) {
          const a = o.x + o.face * om.box[0], b = o.x + o.face * om.box[1];
          if (p.x > Math.min(a, b) - 14 && p.x < Math.max(a, b) + 14 && p.y > o.y + om.box[2] - 10 && p.y < o.y + om.box[3] + 10) {
            this.emit('deflect', { x: p.x, y: p.y, i: 1 - p.i });
            if (!p.rock) continue;
            p.i = 1 - p.i; p.age = 0; p.g = 0; p.vy = 0.8; p.vx = o.face * 15; p.back = 1; p.m = Object.assign({}, m, { dmg: 110, gd: 48, launch: 0, stop: 14 }); keep.push(p); continue; // batu dipukul balik!
          }
        }
        const lie = o.st === 'air' ? 20 : 0, dead = o.inv > 0 || o.st === 'down' || o.st === 'getup' || (o.st === 'air' && o.juggle >= 3 && !m.ulti) || (om && om.pass && o.t >= om.s && o.t < om.s + om.a) || this.f.some(q => q.seqT > 0);
        if (!dead && Math.abs(p.x - o.x) < o.d.w + 10 + lie && p.y > o.y - 5 && p.y < o.y + o.d.h) { if (p.bomb) this.emit('boom', { x: p.x, y: p.y }); this.apply(f, o, p.i, m, p); continue; }
        keep.push(p);
      }
      this.pr = keep.concat(fresh);
    }

    finish(timeup) {
      const [a, b] = this.f, ra = a.hp / a.d.hp, rb = b.hp / b.d.hp;
      this.winner = Math.abs(ra - rb) < 1e-6 ? -1 : ra > rb ? 0 : 1;
      if (this.winner < 0) { this.wins[0]++; this.wins[1]++; } else this.wins[this.winner]++;
      this.final = this.winner >= 0 && this.wins[0] !== this.wins[1] && Math.max(...this.wins) >= this.need; // perlawanan tamat: beri masa untuk pose & ayat menang
      this.phase = 'ko'; this.pt = 0; this.pr = []; this.emit('ko', { timeup, w: this.winner });
      if (!timeup) this.f.forEach(f => { if (f.hp <= 0 && f.st !== 'air') { const q = this.f[1 - this.f.indexOf(f)], away = Math.abs(f.x - q.x) > 8 ? Math.sign(f.x - q.x) : -f.face; f.face = -away; this.set(f, 'air'); f.vy = 9; f.vx = away * 5; f.y = 1; } });
    }

    control(f, o, n, live) {
      f.t++;
      if (f.burn > 0) { // bara: tak boleh bunuh, tapi menyusutkan nyawa
        if (live && this.tick % 15 === 0) f.hp = Math.max(1, f.hp - f.burn * 1.15);
        if (--f.burnT <= 0) f.burn = 0;
      }
      if (f.inv > 0) f.inv--;
      if (f.guardT > 0) f.guardT--; else f.guard = Math.min(100, f.guard + 0.4);
      const back = n.x === -f.face, dir = n.x || 0;
      if (back) { if (f.backT === 0) f.fresh = f.backGap > 18; f.backT++; f.backGap = 0; } else { f.backT = 0; f.backGap++; }
      f.tapT++;
      let dash = 0;
      if (dir && dir !== f.lastDir) { if (dir === f.tapDir && f.tapT < 15) dash = dir; f.tapDir = dir; f.tapT = 0; }
      f.lastDir = dir;
      f.dirX = dir;
      const gnd = this.grounded(f);

      if (f.st === 'atk') { this.attack(f, o, n); return; }
      if (f.st === 'hurt' || f.st === 'block') {
        f.vx *= 0.86;
        if (f.t >= f.stun) { this.set(f, 'idle'); this.endCombo(f); }
        else return;
      }
      if (f.st === 'roar') { f.vx = 0; f.inv = 3; if (f.t > 66) this.set(f, 'idle'); else return; }
      if (f.d.boss && live && !f.rage && f.hp < f.d.hp * 0.5 && gnd && (this.free(f) || (f.st === 'dizzy' && f.t > 75))) { f.rage = 1; f.poise = f.d.poise; this.endCombo(f); this.set(f, 'roar'); f.inv = 3; if (Math.abs(o.x - f.x) < 260 && this.grounded(o) && !['down', 'getup'].includes(o.st)) o.vx = Math.sign(o.x - f.x) * 14; this.emit('rage', { x: f.x, y: 120 }); return; }
      if (f.st === 'dizzy') { f.vx *= 0.8; if (f.t > (f.d.boss ? 110 : 75)) { this.set(f, 'idle'); f.guard = 100; this.endCombo(f); } return; }
      if (f.st === 'air') return;
      if (f.st === 'down') { f.vx *= 0.8; if (f.t > 30 && f.hp > 0) { this.set(f, 'getup'); f.inv = 24; this.endCombo(f); } return; }
      if (f.st === 'getup') { f.vx = 0; if (f.t > 14) this.set(f, 'idle'); else return; }
      if (f.st === 'land') { f.vx *= 0.6; if (f.t > 3) this.set(f, 'idle'); else return; }
      if (f.st === 'win') return;
      if (!live) { if (gnd) { f.vx = 0; if (this.phase === 'ko' && this.pt > 60 && this.f.indexOf(f) === this.winner) this.set(f, 'win'); else if (f.st !== 'idle') this.set(f, 'idle'); } return; }

      if (f.st === 'jump') {
        if (f.buf.l || f.buf.h) { f.buf.l = f.buf.h = 0; this.start(f, 'A'); }
        return;
      }
      // Bebas di atas tanah
      if (f.st !== 'dash') f.face = o.x >= f.x ? 1 : -1;
      if (f.d.boss && f.buf.s) { f.buf.s = 0; this.start(f, f.rage && f.meter >= 100 ? 'U' : 'S'); return; }
      if (f.buf.s && this.trySpecial(f)) return;
      if (f.buf.h) { f.buf.h = 0; this.start(f, 'H'); return; }
      if (f.buf.l) { f.buf.l = 0; this.start(f, 'L1'); return; }
      if (f.buf.u) { f.buf.u = 0; this.set(f, 'jump'); f.vy = f.d.jump; f.y = 0.1; f.vx = dir * f.d.jx * (f.wasDash ? 1.35 : 1); this.emit('jump', { x: f.x }); return; }
      if (f.st === 'dash') {
        f.vx = f.dashDir * f.d.dash * Math.max(0.25, 1 - f.t / 16);
        if (f.t > 13) this.set(f, 'idle');
        return;
      }
      if (dash) { this.set(f, 'dash'); f.dashDir = dash; if (dash !== f.face) f.inv = 7; this.emit('dash', { x: f.x, dir: dash }); return; }
      if (dir) { if (f.st !== 'walk') this.set(f, 'walk'); f.vx = dir * (dir === f.face ? f.d.walk : f.d.back); }
      else { if (f.st !== 'idle') this.set(f, 'idle'); f.vx = 0; }
    }

    trySpecial(f) {
      if (f.meter < COST) { f.buf.s = 0; this.emit('nometer', { i: this.f.indexOf(f) }); return false; }
      f.buf.s = 0; this.start(f, f.meter >= 100 ? 'U' : f.d.moves.R && f.st === 'atk' && f.conn ? 'R' : 'S'); return true; // Bulwark: dalam combo terus tetak balas
    }

    attack(f, o, n) {
      const m = f.mv, t = f.t, end = m.s + m.a + m.r;
      if (m.proj && !m.air) { f.vx = m.hop && t < m.s ? -f.face * m.hop * Math.min(1, t / 3) : f.vx * 0.75; }
      if (m.proj) this.shootMove(f, o);
      if (m.air) { if (t >= end && f.y > 0) { this.set(f, 'jump'); f.t = 99; } return; }
      if (f.seqT > 0) { this.sequence(f, o); return; }
      if (m.around && t === m.s) this.emit('nova', { x: f.x, y: 80 });
      if (m.light && t === m.s) this.emit('slam', { x: f.x + f.face * 190 });
      if (m.wave && t === m.s) {
        this.emit('slam', { x: f.x + f.face * 110 }); const over = { dmg: 40, gd: 16, launch: 8, kb: 6, stop: 9, heavy: 0, hs: 26 };
        this.fire(f, m, { x: f.x + f.face * 150, y: 20, vx: f.face * (f.rage ? 9.5 : 8), wave: 1, over }); if (f.rage) this.fire(f, m, { x: f.x - f.face * 90, y: 20, vx: -f.face * 8, wave: 1, over });
      }
      if (m.tele) {
        if (t < m.s) f.inv = Math.max(f.inv, t > 4 ? 2 : 0);
        if (t === 5) this.emit('tele', { x: f.x, y: f.y });
        if (t === 12) { const s = Math.sign(o.x - f.x) || f.face, ok = x => x > WALL && x < W - WALL; const gap = Math.max(88, o.d.w + 40); let nx = o.x + s * gap; if (!ok(nx)) nx = o.x - s * gap; f.x = Math.max(WALL, Math.min(W - WALL, nx)); f.face = o.x >= f.x ? 1 : -1; this.emit('tele', { x: f.x, y: 0 }); }
      }
      if (m.leap) {
        if (t === 16) { f.vy = 13; f.y = 0.1; f.vx = Math.max(-13, Math.min(13, (o.x - f.x) / 30)); this.emit('jump', { x: f.x }); }
        if (t > 16 && t < m.s) { if (t === m.s - 1) { f.y = 0; f.vy = 0; f.vx = 0; } }
        if (t === m.s) { f.y = 0; f.vy = 0; f.vx = 0; this.emit('slam', { x: f.x }); }
      } else if (m.rush) {
        if (m.trail && t >= m.s && t < m.s + m.a && (t - m.s) % 5 === 0) this.pr.push({ i: this.f.indexOf(f), x: f.x, y: 0, vx: 0, vy: 0, g: 0, delay: 0, age: 0, ser: -1, m, trail: 1 });
        if (t < m.s) f.vx = -f.face * 0.6;
        else if (t < m.s + m.a && !(f.conn && !m.pass)) f.vx = f.face * m.rush;
        else f.vx *= 0.7;
      } else if (!m.proj) f.vx = t < m.s + m.a ? f.face * m.step * (t < m.s * 0.5 ? 0.35 : 1) : f.vx * 0.7;
      // Combo: lepas kena / kena block, boleh terus sambung.
      if (f.conn && t >= m.s + 1) {
        if (!m.special && f.buf.s && this.trySpecial(f)) return;
        const L = { L1: 'L2', L2: 'L3' }[f.mvId];
        if (f.mvId[0] === 'L' && f.buf.h) { f.buf.h = 0; const quick = f.mvId !== 'L3'; this.start(f, 'H'); if (quick || f.d.zoner) f.t = Math.max(0, f.mv.s - 12); return; }
        if (L && f.buf.l) { f.buf.l = 0; this.start(f, L); return; }
        // Launcher boleh dikejar dengan lompat.
        if (f.mvId === 'H' && f.buf.u && f.hitClean) { f.buf.u = 0; this.set(f, 'jump'); f.vy = f.d.jump; f.y = 0.1; f.vx = f.face * f.d.jx; this.emit('jump', { x: f.x }); return; }
      }
      if (m.free && !f.conn && f.buf.l && t >= m.s + 5) { f.buf.l = 0; this.start(f, f.mvId === 'L1' ? 'L2' : 'L3'); return; }
      if (t >= end) { this.set(f, 'idle'); f.vx = 0; }
    }

    sequence(f, o) {
      // Ulti Kage: hilang-muncul kiri kanan, tetak bertubi-tubi.
      const step = 7, total = f.mv.seq * step; f.vx = 0; o.vx = 0; o.vy = 0; f.seqT++;
      o.t = 1; f.inv = 5;
      const k = (f.seqT / step) | 0;
      if (f.seqT % step === 0 && k < f.mv.seq) {
        const side = k % 2 ? 1 : -1;
        f.x = Math.max(WALL, Math.min(W - WALL, o.x + side * Math.max(75, o.d.w + 24))); f.y = 20 + (k * 37) % 70; f.face = -side;
        this.damage(f, o, 24, false); this.stop = 2;
        this.emit('hit', { x: o.x, y: o.y + 80, heavy: 0, i: this.f.indexOf(f), id: 'U', blocked: 0 });
      }
      if (f.seqT >= total) {
        f.seqT = 0; f.y = 0; f.vy = 0; f.t = f.mv.s + f.mv.a; f.face = f.seqDir || f.face; f.x = Math.max(WALL, Math.min(W - WALL, o.x - f.face * Math.max(75, o.d.w + 24))); if (Math.abs(f.x - o.x) > 8) f.face = Math.sign(o.x - f.x); o.face = -f.face; this.damage(f, o, 100, false); this.stop = 24;
        this.set(o, 'air'); o.vy = 13; o.y = Math.max(o.y, 1); o.vx = f.face * 8; o.juggle = 9;
        this.emit('hit', { x: o.x, y: o.y + 80, heavy: 2, i: this.f.indexOf(f), id: 'U', blocked: 0 });
      }
    }

    move(f, o) {
      if (f.seqT > 0) return;
      f.x += f.vx;
      const leaping = f.st === 'atk' && f.mv.leap;
      if (f.y > 0 || f.vy > 0) {
        f.y += f.vy; f.vy -= leaping ? 0.93 : f.st === 'air' && f.vy < 0 ? 1.2 : GRAV; // jatuh lebih laju dari naik = rasa berat
        if (f.y <= 0 && !(leaping && f.t < f.mv.s)) {
          f.y = 0; const vy = f.vy; f.vy = 0;
          if (f.st === 'air') {
            if (vy < -9 && !f.bounced) { f.bounced = 1; f.y = 0.1; f.vy = 3.4; f.vx *= 0.6; this.emit('thud', { x: f.x, big: 1 }); }
            else { f.bounced = 0; this.set(f, 'down'); this.emit('thud', { x: f.x }); }
          } else if (f.st === 'jump' || (f.st === 'atk' && f.mv.air)) { this.set(f, 'land'); this.emit('land', { x: f.x }); }
        } else if (f.y < 0) f.y = 0;
      }
      if (f.x < WALL) f.x = WALL; if (f.x > W - WALL) f.x = W - WALL;
    }

    push() {
      const [a, b] = this.f;
      const pass = f => f.seqT > 0 || (f.st === 'atk' && f.mv.pass && f.t >= f.mv.s && f.t < f.mv.s + f.mv.a) || (f.st === 'atk' && (f.mv.leap || (f.mv.tele && f.t < f.mv.s)));
      const ghost = f => f.st === 'down' || f.st === 'air';
      if (!pass(a) && !pass(b) && !ghost(a) && !ghost(b) && Math.abs(a.y - b.y) < 95) {
        const dx = b.x - a.x, min = a.d.w + b.d.w, ov = min - Math.abs(dx);
        if (ov > 0) {
          const s = dx === 0 ? a.face : Math.sign(dx), m = Math.min(ov / 2, 7);
          a.x -= s * m; b.x += s * m;
          for (const [p, q] of [[a, b], [b, a]]) {
            if (p.x < WALL) { q.x += WALL - p.x; p.x = WALL; }
            if (p.x > W - WALL) { q.x -= p.x - (W - WALL); p.x = W - WALL; }
          }
        }
      }
      // Jangan terlalu jauh (kamera kena nampak dua-dua)
      const d = Math.abs(a.x - b.x);
      if (d > MAXSEP) { const s = Math.sign(b.x - a.x), e = (d - MAXSEP) / 2; a.x += s * e; b.x -= s * e; }
    }

    touch(f, o) {
      if (f.st !== 'atk' || f.hit || f.seqT > 0 || f.mv.proj) return false;
      const m = f.mv, t = f.t;
      if (t < m.s || t >= m.s + m.a) return false;
      if (o.inv > 0 || o.st === 'down' || o.st === 'getup') return false;
      if (o.st === 'air' && o.juggle >= 3 && !m.ulti) return false;
      const x0 = f.x + f.face * m.box[0], x1 = f.x + f.face * m.box[1], lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      const lie = o.st === 'air' ? 25 : 0;
      return hi > o.x - o.d.w - lie && lo < o.x + o.d.w + lie && f.y + m.box[3] > o.y && f.y + m.box[2] < o.y + o.d.h;
    }

    damage(f, o, base, counter, m) {
      if (m && m.blast && o.burn > 0) { base += o.burn * m.blast; this.emit('blast', { x: o.x, y: o.y + 75, n: o.burn }); o.burn = 0; }
      if (m && m.burn) { o.burn = Math.min(5, o.burn + m.burn); o.burnT = 190; }
      o.combo++; const scale = Math.max(0.35, 1 - 0.09 * (o.combo - 1));
      const dmg = Math.max(1, Math.round(base * scale * (counter ? 1.25 : 1)));
      o.hp = Math.max(0, o.hp - dmg); o.comboDmg += dmg;
      if (m && m.heal && f.hp > 0) { const h = Math.round(dmg * m.heal * (o.d.guardK ? 0.25 : 1)); f.hp = Math.min(f.d.hp, f.hp + h); this.emit('heal', { i: this.f.indexOf(f), n: h }); }
      f.meter = Math.min(100, f.meter + ((m || f.mv) && (m || f.mv).special ? 0 : dmg * 0.13)); o.meter = Math.min(100, o.meter + dmg * 0.075);
      return dmg;
    }
    endCombo(o) { if (o.d.boss && o.poise <= 0) o.poise = o.d.poise; if (o.combo > 1) this.emit('comboEnd', { i: this.f.indexOf(o), n: o.combo, dmg: o.comboDmg }); o.combo = 0; o.comboDmg = 0; o.juggle = 0; }

    apply(f, o, i, m, p) {
      if (!p) f.hit = true;
      if (!p || (f.st === 'atk' && (f.serial === p.ser || f.mvId[0] === 'L'))) { f.conn = true; f.hitClean = false; }
      const x = p ? p.x + Math.sign(p.vx) * 8 : Math.max(o.x - 30, Math.min(o.x + 30, f.x + f.face * m.box[1] * 0.75)), y = p ? p.y : Math.max(o.y + 30, Math.min(o.y + o.d.h, f.y + (m.box[2] + m.box[3]) / 2 + 15));
      const dir = Math.abs(o.x - f.x) > 8 ? Math.sign(o.x - f.x) : f.face; // sentiasa terpelanting MENJAUHI lawan, walau panah / roket datang dari belakang
      const cw = o.st === 'atk' && o.mv && o.mv.counter; // kuda-kuda Bulwark: kena pukul = balas
      if (cw && !p && !m.ulti && o.t >= cw[0] && o.t <= cw[1]) {
        o.face = f.x >= o.x ? 1 : -1; const mt = o.meter; this.start(o, 'R'); o.meter = mt; o.inv = 16; this.stop = 20; this.emit('counter', { x, y, i: 1 - i });
        if (f.d.boss) f.poise = Math.max(1, f.poise - 45); else { this.set(f, 'hurt'); f.stun = 36; f.vx = 0; f.y = 0; f.vy = 0; f.seqT = 0; }
        return;
      }
      const shield = p && !p.mg && !p.mine && !p.bomb && o.d.guardK && !m.heavy && !m.special && !p.rain && !p.wave && Math.sign(p.vx) !== o.face; // perisai Bulwark sentiasa di depan
      const canBlock = !o.d.boss && this.grounded(o) && ((['idle', 'walk'].includes(o.st) && (o.dirX === -o.face || o.autoBlock || shield)) || o.st === 'block');
      if (canBlock) {
        o.face = f.x >= o.x ? 1 : -1;
        const parry = o.st !== 'block' && o.backT > 0 && o.backT <= 8 && o.fresh;
        this.stop = parry ? 14 : Math.min(9, m.stop);
        if (parry) {
          o.meter = Math.min(100, o.meter + 15); this.set(o, 'idle'); o.inv = 8;
          if (!m.pass && !p) { this.set(f, 'hurt'); f.stun = 30; f.vx = -dir * 7; if (f.y > 0) { f.y = 0; f.vy = 0; } }
          if (f.d.boss && !p) { f.poise -= 40; if (f.poise <= 0) { f.poise = 0; this.set(f, 'dizzy'); this.emit('break', { x: f.x, y: 130, i }); } }
          this.emit('parry', { x, y, i: 1 - i }); return;
        }
        o.hp = Math.max(1, o.hp - (m.special ? Math.round(m.dmg * 0.1) : 0));
        o.guard -= m.gd * (o.d.guardK || 1); o.guardT = 70; o.vx = dir * m.kb * 1.1; if (!p) this.wall(f, o, dir, m.kb, m);
        if (o.guard <= 0) { o.guard = 0; this.set(o, 'dizzy'); this.stop = 18; this.emit('crush', { x, y, i: 1 - i }); return; }
        this.set(o, 'block'); o.stun = shield ? 5 : m.bs; if (shield) o.vx *= 0.3; f.meter = Math.min(100, f.meter + 2);
        this.emit('hit', { x, y, heavy: m.heavy ? 1 : 0, i, id: m.id, blocked: 1 }); return;
      }
      // Armor: Bruno boleh telan SATU pukulan ringan masa Hentam / Rempuh.
      // Kulit tebal: masa Bruno pecut ke depan, panah laju tak menghentikan dia.
      if (p && !p.home && !m.heavy && !m.special && o.d.thick && o.st === 'dash' && o.dashDir === o.face) {
        o.hp = Math.max(1, o.hp - Math.round(m.dmg * 0.4)); this.stop = 3; this.emit('armor', { x, y, i: 1 - i }); return;
      }
      if (o.d.boss && o.poise > 0) { // perisai batu
        if (m.ulti) o.poise = 0;
        else {
          o.poise -= m.gd; const dmg = this.damage(f, o, m.dmg * 0.7, false, m); o.combo = 0; o.comboDmg = 0; this.stop = Math.min(9, m.stop);
          this.emit('stone', { x, y, i: 1 - i, heavy: m.heavy, dmg });
          if (o.poise <= 0 && o.hp > 0) { o.poise = 0; this.set(o, 'dizzy'); o.vx = dir * 4; this.stop = 20; this.emit('break', { x: o.x, y: 130, i: 1 - i }); }
          return;
        }
        this.emit('break', { x: o.x, y: 130, i: 1 - i });
      }
      const om = o.st === 'atk' && o.mv;
      if (om && om.armor && o.t >= om.armor[0] && o.t < om.armor[1] && !m.heavy && (o.armorHits < 1 || om.special)) {
        o.armorHits++; o.hp = Math.max(1, o.hp - Math.round(m.dmg * 0.6)); this.stop = 6;
        this.emit('armor', { x, y, i: 1 - i }); return;
      }
      const counter = !!(om && o.t < om.s + om.a && !o.combo);
      const wasAir = o.y > 0 || o.st === 'air';
      if (!p || f.conn) f.hitClean = true;
      const dmg = this.damage(f, o, m.dmg, counter, m);
      this.stop = m.stop + (counter ? 4 : 0);
      o.face = dir > 0 ? -1 : 1; o.seqT = 0;
      this.emit('hit', { x, y, heavy: p && p.rain && !p.big ? 0 : m.ulti ? 2 : m.heavy ? 1 : 0, i, id: m.id, blocked: 0, dmg, counter });
      if (m.seq) { f.seqT = 1; f.seqDir = dir; this.set(o, 'hurt'); o.stun = 40; o.vx = 0; o.vy = 0; return; }
      if (m.launch || wasAir) {
        if (wasAir) o.juggle++;
        this.set(o, 'air'); o.bounced = 0; o.y = Math.max(o.y, 1);
        o.vy = wasAir ? Math.max(4, (m.launch || 7.5) * (1 - 0.15 * o.juggle)) : m.launch;
        o.vx = dir * m.kb * (m.special ? 0.9 : 0.45);
      } else {
        this.set(o, 'hurt'); o.stun = Math.max(10, m.hs - Math.max(0, o.combo - 4)) + (counter ? 6 : 0); o.vx = dir * m.kb;
        o.big = m.dmg > 60;
      }
      if (!p) this.wall(f, o, dir, m.kb, m);
    }
    wall(f, o, dir, kb, m) { if ((o.x <= WALL + 4 && dir < 0) || (o.x >= W - WALL - 4 && dir > 0)) if (!m.special && !m.air) f.vx = -dir * kb * 0.8; }
  }

  /* AI main guna "butang" yang sama macam player, dan nampak lawan LEWAT (delay) — tak menipu baca input. */
  const LV = [{ d: 27, block: 0.2, combo: 0.3, wait: 2.3, sp: 0.25 }, { d: 18, block: 0.5, combo: 0.65, wait: 1.25, sp: 0.6 }, { d: 11, block: 0.78, combo: 0.95, wait: 0.7, sp: 0.95 }];
  // Tahap boleh pecahan (cth 1.4) supaya Arcade makin susah sikit-sikit.
  function level(x) { x = Math.max(0, Math.min(2, x)); const i = Math.min(1, Math.floor(x)), t = x - i, o = {}; for (const k in LV[0]) o[k] = LV[i][k] + (LV[i + 1][k] - LV[i][k]) * t; o.d = Math.round(o.d); return o; }
  const STYLE = {
    bear: { far: { walk: 6, dash: 1.5, jump: 0.8, wait: 1.5, back: 0.3 }, near: { L: 4, H: 3.4, back: 0.8, block: 1.4, jump: 0.3 } },
    assassin: { far: { walk: 3, dash: 3.4, jump: 2.2, wait: 1.3, back: 1 }, near: { L: 5.5, H: 1.6, back: 2.6, block: 0.8, jump: 0.9 } },
  };
  STYLE.archer = { far: { walk: 1.1, H: 2.6, L: 2.8, dash: 0.3, jump: 1, wait: 1.6, back: 2.2 }, near: { L: 5, H: 0.4, back: 3, block: 1.2, jump: 0.9 } };
  STYLE.healer = { far: { walk: 3.4, H: 3.4, dash: 1.6, jump: 0.9, wait: 0.8, back: 0.7 }, near: { L: 5.4, H: 1, back: 1.5, block: 1.4, jump: 0.4 } };
  STYLE.pyro = { far: { walk: 4.6, dash: 4, jump: 1.8, wait: 0.8, back: 0.4 }, near: { L: 6, H: 1.1, back: 0.8, block: 0.7, jump: 0.5 } };
  STYLE.gunner = { far: { walk: 1.5, H: 2.8, L: 0.6, dash: 0.3, jump: 0.8, wait: 1.5, back: 2 }, near: { L: 5, H: 1.6, back: 2.2, block: 1.2, jump: 0.6 } };
  STYLE.knight = { far: { walk: 4.6, dash: 1.6, jump: 0.7, wait: 1.5, back: 0.4 }, near: { L: 4.6, H: 2.4, back: 0.7, block: 2.2, jump: 0.3 } };
  STYLE.mage = { far: { walk: 2.2, H: 4, dash: 0.4, jump: 1, wait: 1.4, back: 1.5 }, near: { L: 5.5, H: 1, back: 2, block: 1.2, jump: 0.5 } };
  class AI {
    constructor(lv, rnd) { this.p = level(lv); this.rnd = rnd || Math.random; this.h = []; this.plan = 'wait'; this.pt = 20; this.judged = -1; this.blockT = 0; this.cs = -1; this.seq = []; }
    pick(o) { let s = 0; for (const k in o) s += o[k]; let r = this.rnd() * s; for (const k in o) { r -= o[k]; if (r <= 0) return k; } }
    think(g, i) {
      const f = g.f[i], o = g.f[1 - i], out = { x: 0 }, R = this.rnd, p = this.p;
      this.h.push({ x: o.x, y: o.y, st: o.st, t: o.t, mv: o.mv, id: o.mvId, ser: o.serial, conn: o.conn });
      if (this.h.length > p.d + 1) this.h.shift();
      if (g.phase !== 'fight') { this.pt = 8 + R() * 14; this.plan = 'wait'; return out; }
      const v = this.h[0], face = v.x >= f.x ? 1 : -1, dist = Math.abs(v.x - f.x);
      if (g.stop > 0) return out;
      if (f.st === 'atk') {
        if (f.conn && this.cs !== f.serial) {
          this.cs = f.serial;
          if (R() < p.combo) {
            const full = f.meter >= 50 && R() < p.sp;
            if (f.mvId === 'L1') out.l = 1; else if (f.mvId === 'L2') { if (R() < 0.5) out.h = 1; else out.l = 1; }
            else if (f.mvId === 'L3') { if (full) out.s = 1; else out.h = 1; } else if (f.mvId === 'H') { if (full) out.s = 1; }
          }
        }
        return out;
      }
      if (f.st === 'jump') { if (dist < (f.d.zoner ? 300 : 130) && f.vy < 2 && !this.aired) { this.aired = 1; out.l = 1; } return out; } this.aired = 0;
      if (f.st === 'block') { if (this.blockT > 0) out.x = -f.face; }
      const threat = v.st === 'atk' && v.mv && v.t < v.mv.s + v.mv.a && dist < v.mv.box[1] + 90 + (v.mv.rush || 0) * 12;
      if (threat && this.judged !== v.ser) { this.judged = v.ser; if (f.id === 'knight' && f.meter >= 50 && f.meter < 100 && ['idle', 'walk'].includes(f.st) && R() < p.sp * 0.4) { out.s = 1; return out; } if (R() < p.block) this.blockT = 26; }
      // Panah datang: block atau lompat (lepas masa "nampak" ikut tahap).
      const ar = g.pr.find(q => q.i !== i && !q.delay && !q.seen && !q.turret && !q.flower && !q.trail && q.age > p.d * 0.55 && Math.abs(q.x - f.x) < 190);
      if (ar) { ar.seen = 1; const r = R(); if (f.id === 'knight' && !ar.rain && !ar.wave && r < p.block * 0.55) { out.h = 1; return out; } if (r < p.block * 0.6) this.blockT = 16; else if (r < p.block && !ar.rain) { out.up = 1; out.x = face; return out; } }
      if (this.blockT > 0) { this.blockT--; out.x = -f.face; return out; }
      const reach = f.d.reach + 8;
      if (v.st === 'dizzy' || (v.st === 'atk' && v.mv && !v.conn && v.t > v.mv.s + v.mv.a && v.mv.r > 16)) {
        if (dist > reach) { if (f.d.zoner && v.st !== 'dizzy') { if (R() < p.combo * 0.2 && !g.pr.some(q => q.home && q.i === i)) out.h = 1; } else out.x = face; return out; }
        if (R() < p.combo * 0.4) { if (v.st === 'dizzy' && R() < 0.4) out.h = 1; else out.l = 1; this.pt = 6; return out; }
      }
      if (f.id === 'healer' && f.meter >= 50 && f.meter < 100 && dist > 200 && f.hp < f.d.hp * 0.8 && R() < p.sp * 0.05 && !g.pr.some(q => q.flower && q.i === i)) { out.s = 1; this.pt = 20; return out; }
      if (--this.pt <= 0) {
        const st = f.d.thick && o.id === 'archer' ? { far: { walk: 2, dash: 6, jump: 1.4, wait: 0.6, back: 0.1 }, near: STYLE.bear.near } : STYLE[f.id], can = !['down', 'getup', 'air'].includes(v.st);
        if (f.meter >= 50 && dist < 230 && dist > 60 && can && R() < p.sp * 0.22) { out.s = 1; this.pt = 25; this.plan = 'wait'; return out; }
        if (!can) { this.plan = dist < 160 && R() < 0.6 ? 'back' : 'wait'; this.pt = 10 + R() * 12; }
        else if (dist > reach) { this.plan = this.pick(st.far); this.pt = { walk: 14, dash: 12, jump: 24, wait: 12 * p.wait, back: 14, H: 34, L: 16 }[this.plan] * (0.7 + R() * 0.7); }
        else { this.plan = this.pick(st.near); this.pt = { L: 12, H: 26, back: 16, block: 18, jump: 24 }[this.plan] * (0.7 + R() * 0.6) * Math.max(0.8, p.wait); }
        if (this.plan === 'H' && g.pr.some(q => q.home && q.i === i)) { this.plan = dist > reach ? 'walk' : 'L'; this.pt = 14; } // bola masih hidup: mara di belakang dia
        if (f.id === 'pyro' && this.plan === 'L' && o.burn >= 4 && R() < p.combo * 0.6) this.plan = 'H';
        if (f.id === 'gunner' && this.plan === 'H' && g.pr.filter(q => q.mine && q.i === i).length > 1) { this.plan = 'wait'; this.pt = 14; }
        this.first = 1;
      }
      const F = this.first; this.first = 0;
      switch (this.plan) {
        case 'walk': if (dist > reach - 12) out.x = face; else this.pt = Math.min(this.pt, 2); break;
        case 'dash': if (F) { f.tapDir = face; f.tapT = 0; f.lastDir = 0; } out.x = dist > reach - 12 ? face : 0; break;
        case 'jump': out.x = face; if (F) out.up = 1; break;
        case 'back': case 'block': out.x = -face; break;
        case 'L': if (F) out.l = 1; break;
        case 'H': if (F) out.h = 1; break;
      }
      return out;
    }
  }
  /* Otak Obsidor: perlahan & boleh dibaca, tapi hukum kalau kau leka. */
  class BossAI {
    constructor(lv, rnd) { this.lv = lv; this.rnd = rnd || Math.random; this.pt = 40; this.plan = 'walk'; this.cs = -1; this.last = ''; }
    think(g, i) {
      const f = g.f[i], o = g.f[1 - i], out = { x: 0 }, R = this.rnd, face = o.x >= f.x ? 1 : -1, dist = Math.abs(o.x - f.x);
      if (g.phase !== 'fight') { this.pt = 45; return out; } if (g.stop > 0) return out;
      if (f.st === 'atk') { if (f.conn && this.cs !== f.serial) { this.cs = f.serial; if ((f.mvId === 'L1' || f.mvId === 'L2') && R() < 0.35 + this.lv * 0.25) out.l = 1; } this.pt = (f.rage ? 16 : 32) + (2 - this.lv) * 16 + R() * 14; this.plan = R() < 0.6 ? 'walk' : 'wait'; return out; }
      if (!['idle', 'walk'].includes(f.st)) return out;
      if (this.plan === 'walk' && dist > 150) out.x = face;
      if (--this.pt > 0 || ['down', 'getup', 'air'].includes(o.st)) return out;
      if (f.rage && f.meter >= 100) { out.s = 1; return out; }
      const far = dist > 215, w = far ? { S: 3, H: 2.6, walk: 2.4 } : { L: 4.6, H: 2.4, walk: 0.4 }; if (this.last && w[this.last]) w[this.last] *= 0.45;
      let s = 0, k; for (k in w) s += w[k]; let r = R() * s; for (k in w) { r -= w[k]; if (r <= 0) break; }
      this.last = k; if (k === 'walk') { this.plan = 'walk'; this.pt = 24; } else out[k.toLowerCase()] = 1;
      return out;
    }
  }
  root.CF = { HEROES, Game, AI, BossAI, W, WALL, COST };
  if (typeof module !== 'undefined') module.exports = root.CF;
})(typeof window !== 'undefined' ? window : globalThis);
