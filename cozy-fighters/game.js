/* Cozy Fighters — paparan, input, bunyi. Logic ada dalam core.js */
(() => {
  const { HEROES, Game, AI, BossAI, W } = CF, $ = id => document.getElementById(id);
  const cv = $('cv'), c = cv.getContext('2d');
  const POSES = ['side_idle', 'side_walk1', 'side_walk2', 'side_windup', 'side_attack', 'side_hurt', 'windup', 'attack', 'cast', 'victory', 'hurt'];
  // Tetapan paparan setiap hero. low = % badan yang dikira "cecah tanah" masa jatuh, cutY = letak muka dalam cut-in ULTI.
  const META = {
    bear: { ic: ['fist', 'slam'], st: [2, 5, 2], fight: 1, sc: 0.56, col: '#ffa63d', low: 0.98, cutY: 262, cutBg: '#7a3410', ult: 'GEGAR HUTAN!', desc: 'Lambat, tapi padu. Tahan satu pukulan ringan masa Hentam, dan panah laju masa pecut.' },
    assassin: { ic: ['dagger', 'daggers'], st: [5, 3, 2], fight: 1, sc: 0.5, col: '#b98bff', low: 0.91, cutY: 205, cutBg: '#3a1d73', ult: 'SERIBU BAYANG!', desc: 'Laju, combo panjang. Special dia tembus badan lawan.' },
    archer: { ic: ['arrow', 'bow'], st: [3, 3, 5], fight: 1, sc: 0.49, col: '#9be35a', low: 0.95, cutY: 225, cutBg: '#1f5a2c', ult: 'HUJAN PANAH!', desc: 'Jaga jarak. Panah laju untuk kacau, Panah Padu untuk lambungkan lawan.', l: 'Panah', h: 'Panah<br>padu' },
    mage: { ic: ['spark', 'orb'], st: [2, 4, 4], fight: 1, sc: 0.52, col: '#5fd4ff', low: 0.97, cutY: 185, cutBg: '#1d3f8a', ult: 'RIBUT KILAT!', desc: 'Kawal gelanggang. Bola sihir kejar lawan, Special muncul di belakang dia.', l: 'Sihir', h: 'Bola<br>sihir' },
  };
  META.knight = { fight: 1, side: 'shield', ic: ['../../assets/ui/items/item_sword', '../../assets/ui/items/item_shield'], st: [2, 3, 2], sc: 0.5, col: '#ffe07a', low: 0.97, cutY: 200, cutBg: '#7a1c16', ult: 'PEDANG CAHAYA!', desc: 'Pakar bertahan. Perisai lantunkan panah, Special tunggu diserang lalu balas.', l: 'Pedang', h: 'Perisai' };
  META.gunner = { fight: 1, ic: ['cannon', 'bomb'], st: [2, 3, 4], sc: 0.5, col: '#4fdcc0', low: 0.97, cutY: 200, cutBg: '#17605a', ult: 'ROKET RAKSASA!', desc: 'Kawal lantai. Pasang bom dan turret, biar lawan silap pijak.', l: 'Tembak', h: 'Bom' };
  META.pyro = { fight: 1, ic: ['flame', 'blast'], st: [4, 4, 1], sc: 0.5, col: '#ff6a2e', low: 0.96, cutY: 208, cutBg: '#8a2412', ult: 'BUNGA API RAKSASA!', desc: 'Penyerbu. Setiap pukulan membakar, Letup meletupkan semua bara sekali gus.', l: 'Bakar', h: 'Letup' };
  META.healer = { fight: 1, ic: ['leaf', 'flower'], st: [3, 2, 3], sc: 0.5, col: '#7fe57a', low: 0.97, cutY: 190, cutBg: '#2c6b2a', ult: 'BUNGA GERGASI!', desc: 'Curi nyawa setiap kali pukulan kena. Lagi lama lawan, lagi susah tumbang.', l: 'Daun', h: 'Akar' };
  META.boss = { fight: 1, sc: 0.6, col: '#ff7a2e', low: 0.98, cutY: 330, cutBg: '#5a1410', ult: 'KAWAH MELETUP!', poses: ['side_idle', 'side_walk1', 'side_walk2', 'side_windup', 'side_attack', 'side_hurt', 'windup', 'attack', 'cast', 'victory', 'throw1', 'throw2'] };
  // Ayat bila menang perlawanan (satu dipilih rawak)
  const SAY = {
    bear: ['Dah? Aku baru nak panas badan.', 'Jatuh pun sopan. Aku suka.'], assassin: ['Kau pandang kiri. Aku dah kat kanan.', 'Bayang aku pun belum penat.'],
    archer: ['Aku tak kejar orang. Panah aku yang kejar.', 'Satu anak panah, satu pengajaran.'], mage: ['Ramalan aku kata kau kalah. Tengok, tepat!', 'Hmm. Mantera tu sebenarnya untuk panaskan teh.'],
    knight: ['Pukul lagi. Perisai aku tak kisah.', 'Yang sabar, yang menang.'], gunner: ['Hehe. Aku dah kata, jangan pijak situ.', 'Bom tu yang kecil. Yang besar aku simpan.'],
    pyro: ['Panas? Itu baru api kecil!', 'Ops. Terlebih bakar sikit.'], healer: ['Rehatlah. Nanti aku rawat kau pula.', 'Bunga pun ada duri, tau.'], boss: ['Kawah ni kubur hero. Balik.', 'Batu tak pernah kalah.'],
  };
  const IDS = Object.keys(META).filter(h => h !== 'boss'), SC = {}, COL = {}; Object.keys(META).forEach(h => { SC[h] = META[h].sc; COL[h] = META[h].col; });
  let arrowIm = null;
  const OPT = '../assets/heroes/opt/', spr = {}, face = {};
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Gambar ---------- */
  // Samakan saiz & tapak kaki: ada sprite Bramble yang bingkainya lain.
  // Pose khas fighting (sheet <hero>_fight_sheet.png). Hero yang ada set ni letak fight: 1 dalam META; yang lain guna pose lama.
  const FIGHT = ['fight_air', 'fight_hop', 'fight_guard', 'fight_fly', 'fight_down', 'fight_getup'];
  function norm(h, p, im) {
    if (!['archer', 'mage', 'knight', 'healer'].includes(h) || p.startsWith('fight')) return im;
    const k = document.createElement('canvas'); k.width = k.height = 576; const x = k.getContext('2d');
    if (h === 'knight') { if (im.width < 500) { const s = 0.97; x.drawImage(im, 288 - 160 * s, 462 - 384 * s, im.width * s, im.height * s); } else x.drawImage(im, 0, -7); return k; }
    if (h === 'healer') { if (im.width < 500) { const s = 0.945; x.drawImage(im, 288 - 200 * s, 462 - 376 * s, im.width * s, im.height * s); } else x.drawImage(im, 0, -6); return k; }
    if (h === 'mage') { if (im.width < 500) x.drawImage(im, 288 - 162, 462 - 377); else x.drawImage(im, p === 'windup' ? -80 : 0, -6); return k; }
    if (im.width < 500) { const s = 0.955; x.drawImage(im, 288 - 192 * s, 462 - 373 * s, im.width * s, im.height * s); } else x.drawImage(im, 0, 7);
    return k;
  }
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  // Gelanggang. fl = baris lantai dalam gambar asal, sky = warna sambungan langit.
  const STAGES = { // sky = warna sambungan langit bila skrin lebih tinggi dari gambar
    forest: { n: 'Hutan Malam', sky: [31, 53, 88] }, desert: { n: 'Kota Gurun', sky: [161, 118, 112] }, snow: { n: 'Puncak Salji', sky: [113, 145, 213] }, volcano: { n: 'Takhta Kawah', sky: [96, 52, 56] },
  };
  const EDGE = 553, FLOOR = 622; // dalam gambar 1536x1024: tepi belakang lantai & garisan kaki hero
  let stage = STAGES.forest, ready = false;
  function setStage(k) { stage = STAGES[k]; if (!stage.im && !stage.job) stage.job = load(`ui/stage_${k}.webp`).then(i => stage && (STAGES[k].im = i)); }
  const props = {}; let bossJob = null; const loadBoss = () => bossJob || (bossJob = Promise.all(loadHero('boss'))); // boss dimuat bila Arcade bermula je
  async function loadAll() {
    const jobs = [load('ui/stage_forest.webp').then(i => STAGES.forest.im = i)];
    IDS.forEach(h => jobs.push(...loadHero(h))); await Promise.all(jobs); ready = true;
  }
  function loadHero(h) {
    const jobs = []; spr[h] = {}; if (h === 'gunner') for (const n of ['mine', 'turret', 'bomb', 'rocket']) jobs.push(load(`ui/p_${n}.webp`).then(i => props[n] = i)); jobs.push(load(`../assets/ui/portrait_${h}.webp`).then(i => face[h] = i));
      for (const p of (META[h].poses || POSES).concat(META[h].fight ? FIGHT : [])) jobs.push(load(OPT + h + '_' + (META[h].side ? p.replace(/^side/, META[h].side) : p) + '.webp').then(i => {
        if (!i) return; if (!(META[h].side && p.startsWith('side'))) i = norm(h, p, i);
        spr[h][p] = { n: i };
        if (h === 'archer' && p === 'side_attack') { // panah dalam gambar dipotong jadi projectile; pose tanpa panah = side_rel
          arrowIm = document.createElement('canvas'); arrowIm.width = 98; arrowIm.height = 40; arrowIm.getContext('2d').drawImage(i, 406, 258, 98, 40, 0, 0, 98, 40);
          const s = document.createElement('canvas'); s.width = s.height = 576; const x = s.getContext('2d'); x.drawImage(i, 0, 0); x.clearRect(406, 260, 170, 36); i = s; spr[h].side_rel = { n: s };
        }
      }));
    return jobs;
  }

  // Siluet kilat (w) & warna aura (g): separuh saiz, hanya untuk dua hero yang sedang berlawan. Jimat ratusan MB memori phone.
  function tint(ids) {
    for (const h in spr) for (const p in spr[h]) {
      const q = spr[h][p]; if (!ids.includes(h)) { for (const k of ['w', 'g']) if (q[k]) { q[k].width = q[k].height = 0; q[k] = null; } continue; } if (q.w) continue;
      const mk = col => { const k = document.createElement('canvas'); k.width = q.n.width / 2; k.height = q.n.height / 2; const x = k.getContext('2d'); x.drawImage(q.n, 0, 0, k.width, k.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, k.width, k.height); k.full = q.n.width; return k; };
      q.w = mk('#fff'); q.g = mk(COL[h]);
    }
  }

  /* ---------- Bunyi (synth) ---------- */
  let ac = null, out = null, nb = null, mute = store('cf_mute') === '1';
  function audio() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; out.connect(comp); comp.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f0, f1, dur, vol, type, at = 0) {
    if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(f0, f1, dur, vol, type, q, at = 0) {
    if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = type || 'bandpass'; b.Q.value = q || 1;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5, dur + 0.05);
  }
  const S = {
    swing: (h, hv) => noise(hv ? 500 : 1100, hv ? 1500 : 3200, hv ? 0.2 : 0.1, 0.16, 'bandpass', 2),
    hit(lv, h) { // tiga lapis: "klik" tajam + "badan" + bes rendah
      noise(h === 'assassin' ? 5200 : 2600, 700, 0.06, 0.55, 'bandpass', 0.8); noise(1100, 160, lv ? 0.22 : 0.11, lv ? 0.8 : 0.5, 'lowpass', 1);
      tone(lv ? 190 : 230, lv ? 38 : 70, lv ? 0.32 : 0.14, lv ? 0.95 : 0.6, 'sine'); if (h === 'assassin') tone(2300, 3400, 0.09, 0.07, 'triangle');
      if (lv > 1) { noise(700, 60, 0.6, 0.8, 'lowpass', 1); tone(90, 26, 0.7, 0.9); }
    },
    shoot() { tone(420, 150, 0.12, 0.3, 'triangle'); noise(2600, 5200, 0.14, 0.2, 'bandpass', 2); }, stick() { tone(300, 170, 0.05, 0.13, 'square'); },
    magic() { tone(700, 1500, 0.16, 0.13, 'triangle'); tone(1050, 2100, 0.2, 0.08, 'sine', 0.04); noise(2500, 6000, 0.16, 0.09, 'bandpass', 3); },
    orb() { tone(160, 420, 0.4, 0.28, 'sine'); tone(620, 1240, 0.35, 0.09, 'triangle', 0.05); },
    tele() { tone(1300, 240, 0.18, 0.16, 'triangle'); noise(5000, 900, 0.18, 0.16); },
    zap(b) { noise(7000, 300, b ? 0.5 : 0.2, b ? 0.75 : 0.4, 'lowpass', 1); tone(b ? 130 : 240, 30, b ? 0.5 : 0.18, b ? 0.8 : 0.4, 'sawtooth'); },
    boom(b) { noise(b ? 900 : 1500, 50, b ? 0.75 : 0.42, b ? 0.95 : 0.7, 'lowpass', 1); tone(b ? 110 : 160, 26, b ? 0.7 : 0.38, b ? 0.95 : 0.7); }, gun() { noise(1700, 180, 0.16, 0.6, 'lowpass', 1); tone(210, 55, 0.14, 0.5); }, pew() { tone(760, 260, 0.07, 0.13, 'square'); },
    vine(b) { noise(500, 1700, b ? 0.4 : 0.22, b ? 0.45 : 0.3, 'bandpass', 2); tone(b ? 90 : 150, b ? 320 : 420, b ? 0.4 : 0.2, 0.3, 'triangle'); }, heal() { tone(660, 990, 0.16, 0.07, 'sine'); tone(990, 1320, 0.2, 0.045, 'sine', 0.07); },
    fire() { noise(700, 2600, 0.17, 0.22, 'bandpass', 1.2); noise(260, 90, 0.2, 0.2, 'lowpass', 1); },
    block() { tone(520, 300, 0.09, 0.22, 'square'); noise(3000, 1200, 0.07, 0.3); },
    parry() { tone(1500, 1480, 0.4, 0.25, 'triangle'); tone(2260, 2240, 0.5, 0.16, 'sine'); noise(6000, 3000, 0.08, 0.35); },
    thud() { tone(120, 40, 0.18, 0.6); noise(500, 120, 0.14, 0.35, 'lowpass'); },
    jump() { noise(500, 1300, 0.12, 0.09); }, dash() { noise(1800, 500, 0.16, 0.14); },
    charge() { tone(180, 900, 0.42, 0.16, 'sawtooth'); noise(400, 5000, 0.5, 0.16); }, no() { tone(180, 140, 0.12, 0.14, 'square'); },
    ko() { tone(130, 24, 1.2, 1); noise(1400, 50, 1, 0.8, 'lowpass'); }, crush() { noise(5000, 300, 0.45, 0.6); tone(300, 50, 0.4, 0.6, 'sawtooth'); },
    go() { tone(392, 392, 0.12, 0.2, 'square'); tone(587, 587, 0.3, 0.2, 'square', 0.12); },
    win() { [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.28, 0.17, 'triangle', i * 0.12)); }, lose() { [330, 294, 247].forEach((f, i) => tone(f, f * 0.98, 0.3, 0.17, 'triangle', i * 0.16)); },
  };
  // Muzik: lagu ada dalam music.js. Senyap masa pause & masa K.O., supaya detik tu rasa berat.
  let mus = null, musOn = store('cf_mus') !== '0', musAt = 0;
  function music() {
    if (!ac) return; if (!mus) { mus = CF_MUSIC.player(ac, out, nb); mus.on = musOn; }
    const over = !$('over').classList.contains('hidden'); if (over && !musAt) musAt = T + 90; if (!over) musAt = 0;
    const st = Object.keys(STAGES).find(k => STAGES[k] === stage), hot = mode !== 'menu' && !g.training && g.phase === 'fight' && g.f.some(f => f.hp < f.d.hp * 0.25);
    mus.tick(paused ? null : mode === 'menu' ? (arc ? st : 'menu') : over ? (T > musAt ? 'menu' : null) : g.phase === 'ko' || g.phase === 'over' ? null : st, hot);
  }
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  /* ---------- Input ---------- */
  const key = {};
  // Satu set kawalan (pad + 4 butang) untuk seorang pemain. root = elemen .ctl
  function control(root) {
    const q = n => root.querySelector(n), pad = q('.pad'), nub = q('.nub'), me = { press: { l: 0, h: 0, s: 0, up: 0 }, x: 0, root, q }; let id = null, up = false;
    const ui = () => { q('.l').classList.toggle('on', me.x < 0); q('.r').classList.toggle('on', me.x > 0); q('.u').classList.toggle('on', up); };
    const mv = e => {
      const r = pad.getBoundingClientRect(), z = r.width / 180, dx = (e.clientX - (r.left + r.width / 2)) / z, dy = (e.clientY - (r.top + r.height * 0.62)) / z;
      me.x = Math.abs(dx) < 13 ? 0 : Math.sign(dx); const u = dy < -36; if (u && !up) me.press.up = 1; up = u;
      nub.style.transform = `translate(${Math.max(-56, Math.min(56, dx))}px,${Math.max(-60, Math.min(20, dy))}px)`; ui();
    };
    me.clear = () => { for (const k in me.press) me.press[k] = 0; id = null; me.x = 0; up = false; nub.style.transform = ''; ui(); };
    const end = e => { if (e.pointerId !== id) return; id = null; me.x = 0; up = false; nub.style.transform = ''; ui(); };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch (x) {} mv(e); });
    pad.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => pad.addEventListener(n, end));
    for (const [c, k] of [['.bL', 'l'], ['.bH', 'h'], ['.bS', 's'], ['.bU', 'up']]) {
      const b = q(c); b.addEventListener('pointerdown', e => { e.preventDefault(); me.press[k] = 1; b.classList.add('on'); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => b.classList.remove('on')));
    }
    me.read = (l, r) => { const kx = (r.some(k => key[k]) ? 1 : 0) - (l.some(k => key[k]) ? 1 : 0), p = me.press, n = { x: kx || me.x, l: p.l, h: p.h, s: p.s, up: p.up }; p.l = p.h = p.s = p.up = 0; return n; };
    me.skin = h => { // nama & ikon butang ikut hero
      const M = META[h], H = M.h || 'Hentam'; q('.bL').innerHTML = `<img src="${icon(M.ic[0])}" alt=""><span>${M.l || 'Pukul'}</span>`; q('.bH').innerHTML = `<img src="${icon(M.ic[1])}" alt=""><span>${H.replace('<br>', ' ')}</span>`; q('.sp').src = `../assets/ui/portrait_${h}.webp`;
    };
    // Kecilkan tulisan sampai keempat-empat bucunya berada dalam bulatan (ikut fon sebenar yang dimuat).
    me.fit = () => root.querySelectorAll('.btns button').forEach(b => {
      const s = b.querySelector('span'); if (!s || !b.offsetWidth) return; let z = { bL: 18, bH: 16, bS: 17, bU: 14 }[b.classList[0]]; const R = b.offsetWidth / 2 - 9;
      for (; z > 8; z -= 0.5) { s.style.setProperty('--fs', z + 'px'); const y = Math.max(Math.abs(s.offsetTop + s.offsetHeight * 0.85 - b.offsetHeight / 2), Math.abs(s.offsetTop + s.offsetHeight * 0.15 - b.offsetHeight / 2)); if (Math.hypot(s.offsetWidth / 2, y) <= R) break; }
    });
    me.bar = m => { const b = q('.bS'), mx = m >= 100; b.style.setProperty('--m', m + '%'); b.classList.toggle('rdy', m >= 50); if (b.classList.contains('max') !== mx) { b.classList.toggle('max', mx); b.lastElementChild.textContent = mx ? 'Ulti!' : 'Special'; me.fit(); } };
    return me;
  }
  const root2 = $('ctl1').cloneNode(true); root2.id = 'ctl2'; root2.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); $('ctl1').after(root2);
  const P1 = control($('ctl1')), P2 = control(root2), press = P1.press;
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('.sheet')) e.preventDefault(); }, { passive: false });
  const K1 = { KeyJ: 'l', KeyK: 'h', KeyL: 's', ArrowUp: 'up', KeyW: 'up', Space: 'up' }, KA = { KeyF: 'l', KeyG: 'h', KeyH: 's', KeyW: 'up' }, KB = { KeyJ: 'l', KeyK: 'h', KeyL: 's', ArrowUp: 'up' };
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && mode !== 'menu') return pause(!paused);
    if (mode === 'menu' || paused || e.repeat) return;
    key[e.code] = 1; for (const [m, p] of mode === 'two' ? [[KA, P1], [KB, P2]] : [[K1, P1]]) if (m[e.code]) { p.press[m[e.code]] = 1; e.preventDefault(); }
  });
  addEventListener('keyup', e => { key[e.code] = 0; });
  const clearIn = () => { for (const k in key) key[k] = 0; P1.clear(); P2.clear(); };
  const fitBtns = () => { P1.fit(); P2.fit(); }; if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitBtns); addEventListener('resize', () => setTimeout(fitBtns, 60));
  const readIn = () => mode === 'two' ? P1.read(['KeyA'], ['KeyD']) : P1.read(['ArrowLeft', 'KeyA'], ['ArrowRight', 'KeyD']);

  /* ---------- Keadaan game ---------- */
  let mode = 'menu', paused = false, g = null, ai = null, round = 1, acc = 0, last = 0, T = 0;
  let hero = IDS.includes(store('cf_hero')) ? store('cf_hero') : 'bear', foe = IDS.includes(store('cf_foe')) ? store('cf_foe') : '?', lv = +(store('cf_lv') ?? 1) || 0, tMode = 0;
  let shake = 0, zoom = 0, dark = 0, flash = 0, banner = null, cut = null, parts = [], rings = [], texts = [], ghosts = [], stuck = [], bolts = [], combo = null, lag = [1, 1];
  const cam = { x: W / 2, y: 0, s: 1 }, vis = [{}, {}];
  let VW = 0, VH = 0, dpr = 1, safeT = 0, safeL = 0, safeR = 0, port = true, floorY = 0;
  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * dpr; cv.height = VH * dpr; port = VH > VW;
    const s = getComputedStyle($('safe')); safeT = parseFloat(s.paddingTop) || 0; safeL = parseFloat(s.paddingLeft) || 0; safeR = parseFloat(s.paddingRight) || 0;
    floorY = port ? VH * 0.56 : VH < 600 && mode === 'two' ? VH * 0.66 : VH < 600 && mode === 'tut' ? VH * 0.88 : VH * 0.8;
  }
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200)); resize();

  const other = h => { if (foe !== '?' && foe !== h) return foe; const l = IDS.filter(k => k !== h); return l[Math.floor(Math.random() * l.length)]; };
  const show = (id, on) => $(id).classList.toggle('hidden', !on);
  const icon = n => n.startsWith('../') ? n.slice(3) + '.webp' : `ui/i_${n}.webp`;
  let aiLv = 1; const mkAI = () => g.ids[1] === 'boss' ? new BossAI(aiLv) : new AI(aiLv);
  function begin(m) {
    if (!ready) return; audio(); mode = m; paused = false; round = 1; tMode = 0; const A = m === 'arcade';
    setStage(A ? arc.stages[arc.i] : m === 'train' || m === 'tut' ? 'forest' : ['forest', 'desert', 'snow'][Math.floor(Math.random() * 3)]);
    aiLv = A ? arcLevel() : lv; g = new Game(hero, A ? arc.foes[arc.i] : m === 'tut' ? (hero === 'bear' ? 'assassin' : 'bear') : other(hero)); g.training = m === 'train' || m === 'tut'; tut = null; tint(g.ids); ai = mkAI(); if (A && arc.w) { g.wins = arc.w.slice(); round = g.wins[0] + g.wins[1] + 1; } fresh();
    ['menu', 'over', 'pause', 'how', 'vs', 'foeS', 'ask', 'tutEnd', 'tut'].forEach(i => show(i, false)); document.querySelectorAll('.play').forEach(e => e.classList.remove('hidden')); show('train', m === 'train');
    $('tMode').textContent = 'Lawan: Diam'; const M = META[hero], h = M.h || 'Hentam'; P1.skin(hero); if (m === 'two') P2.skin(g.ids[1]); document.body.classList.toggle('two', m === 'two'); resize(); fitBtns();
    document.querySelector('#train p').textContent = `${M.l || 'Pukul'} ×3 → ${h.replace('<br>', ' ')} → Special`;
    if (m === 'tut') { tut = { i: -1, n: 0, wait: 0 }; tutNext(); }
  }
  function fresh() {
    parts = []; rings = []; texts = []; ghosts = []; stuck = []; bolts = []; combo = null; lag = [1, 1]; dark = flash = shake = zoom = 0; cut = null; acc = 0; clearIn(); cam.x = W / 2; vis[0] = {}; vis[1] = {};
    document.body.classList.remove('ko'); quote = null; cam.s = Math.max(VW / W, port ? VW / 530 : VW / 820); say(mode === 'tut' ? 'JOM BELAJAR' : g.training ? 'LATIHAN' : g.need === 1 ? 'OBSIDOR' : g.wins[0] === 1 && g.wins[1] === 1 ? 'PUSINGAN AKHIR' : 'PUSINGAN ' + round, 75);
  }
  function toMenu() { saveArc(); if (myHero) [hero, lv] = myHero; myHero = null; trans = null; mode = 'menu'; document.body.classList.remove('two'); resize(); arc = null; setStage('forest'); sync(); paused = false; g = new Game(hero, other(hero)); tut = null; hint(''); document.body.classList.remove('ko'); quote = null; ['over', 'pause', 'how', 'train', 'vs', 'foeS', 'ask', 'tutEnd', 'tut'].forEach(i => show(i, false)); show('menu', true); document.querySelectorAll('.play').forEach(e => e.classList.add('hidden')); banner = null; cut = null; parts = []; rings = []; texts = []; ghosts = []; stuck = []; bolts = []; combo = null; dark = flash = shake = zoom = 0; }
  function pause(on) { if (mode === 'menu' || !$('over').classList.contains('hidden') || !$('tutEnd').classList.contains('hidden')) return; paused = on; $('dbg').textContent = on && store('cf_dbg') || ''; show('pause', on); clearIn(); }
  function say(t, n, col) { banner = { t, n, m: n, col: col || '#ffc53d' }; }
  /* ---------- Belajar sambil main ---------- */
  // Setiap langkah: buat betul n kali, baru ke langkah seterusnya. h = butang yang berkelip, cap = had bar special.
  let tut = null, quote = null; const fine = matchMedia('(hover:hover) and (pointer:fine)').matches, K = k => fine ? ` (${k})` : '';
  const nm = { l: () => (META[hero].l || 'Pukul').toUpperCase(), h: () => (META[hero].h || 'Hentam').replace('<br>', ' ').toUpperCase() };
  const TUT = [
    { t: 'Jalan', p: d => `Tahan ${d > 0 ? '▶' : '◀'} untuk dekati lawan.`, h: 'fwd', n: 40, bar: 1 },
    { t: 'Pecut', p: d => `Tekan ${d > 0 ? '▶ ▶' : '◀ ◀'} dua kali laju-laju.`, h: 'fwd', n: 1 },
    { t: 'Lompat', p: () => `Tekan LOMPAT${K('W')}.`, h: 'bU', n: 2 },
    { t: 'Serangan laju', p: () => `Dekati lawan, tekan ${nm.l()}${K('J')}. Kenakan 3 kali.`, h: 'bL', n: 3 },
    { t: 'Serangan padu', p: () => `Tekan ${nm.h()}${K('K')}. Perlahan, tapi lawan melambung.`, h: 'bH', n: 2 },
    { t: 'Combo', p: () => `Rapat dengan lawan: ${nm.l()} ×3, terus ${nm.h()}. Tekan berturut-turut.`, h: 'bL bH', n: 4, best: 1 },
    { t: 'Block', p: d => `Lawan nak serang. Tahan ${d > 0 ? '◀' : '▶'}, arah menjauhi dia.`, h: 'back', n: 3, foe: 1 },
    { t: 'Special', p: () => `Bar ungu dah separuh. Tekan SPECIAL${K('L')}.`, h: 'bS', n: 1, cap: 50 },
    { t: 'Ulti', p: () => `Bar penuh! Tekan butang emas ULTI${K('L')}.`, h: 'bS', n: 1, cap: 100 },
  ];
  function hint(h) { document.querySelectorAll('#ctl1 .hint').forEach(e => e.classList.remove('hint')); if (h) h.split(' ').forEach(k => { const e = P1.q('.' + k); if (e) e.classList.add('hint'); }); }
  function tutDraw() {
    const s = TUT[tut.i], d = g.f[1].x >= g.f[0].x ? 1 : -1; tut.d = d; $('tutT').textContent = `${tut.i + 1}/${TUT.length}  ${s.t}`; $('tutP').textContent = tut.wait ? 'Bagus!' : s.p(d); $('tut').classList.toggle('ok', !!tut.wait);
    $('tutB').innerHTML = s.bar || s.n < 2 ? '' : Array.from({ length: s.n }, (_, i) => `<i class="${i < tut.n ? 'f' : ''}"></i>`).join('');
    hint(tut.wait ? '' : s.h === 'fwd' ? (d > 0 ? 'r' : 'l') : s.h === 'back' ? (d > 0 ? 'l' : 'r') : s.h);
  }
  function tutNext() {
    tut.i++; tut.n = tut.wait = tut.cd = 0; if (tut.i >= TUT.length) { store('cf_tut', '1'); tut.end = 1; hint(''); show('tut', false); S.win(); document.querySelectorAll('.play').forEach(e => e.classList.add('hidden')); clearIn(); show('tutEnd', true); return; }
    show('tut', true); tutDraw();
  }
  function tutTick() { // sebelum g.step: tetapkan bar, dan gerakkan lawan untuk langkah Block
    const s = TUT[tut.i], [a, b] = g.f, cap = s.cap || 0; if (!tut.wait) { if (a.st !== 'atk') a.meter = cap; else a.meter = Math.min(a.meter, cap); }
    if (!s.foe || tut.wait) return { x: 0 }; const gap = Math.abs(a.x - b.x), to = Math.sign(a.x - b.x); if (tut.cd > 0) tut.cd--;
    if (gap > 105) return { x: to }; if (!tut.cd && g.free(b)) { tut.cd = 85; return { x: 0, l: 1 }; } return { x: 0 };
  }
  function tutSee(ev) { // selepas g.step: kira apa yang pemain dah buat
    const s = TUT[tut.i], a = g.f[0], n0 = tut.n; if (g.phase !== 'fight') return;
    if (tut.wait) { if (--tut.wait <= 0 && g.free(a)) tutNext(); else if (!tut.wait) tut.wait = 1; return; }
    if ((g.f[1].x >= a.x ? 1 : -1) !== tut.d) tutDraw();
    if (s.bar) { if (a.st === 'walk' && a.vx * a.face > 0) tut.n++; } else if (s.best) tut.n = Math.max(0, Math.min(s.n, g.f[1].combo));
    else for (const e of ev) {
      const k = s.t, mine = e.i === 0; if (k === 'Pecut' ? e.t === 'dash' && a.st === 'dash' : k === 'Lompat' ? e.t === 'jump' && a.st === 'jump' : k === 'Block' ? (e.t === 'hit' && e.i === 1 && e.blocked) || e.t === 'parry' : k === 'Special' ? e.t === 'special' && mine : k === 'Ulti' ? e.t === 'ulti' && mine : e.t === 'hit' && mine && !e.blocked && (k === 'Serangan padu' ? e.id === 'H' : e.id[0] === 'L')) tut.n++;
      if (k === 'Block' && e.t === 'hit' && e.i === 1 && !e.blocked) txt('Tahan arah belakang!', a.x, 215, '#ff9d6a', 22);
    }
    if (tut.n >= s.n) { tut.wait = s.cap === 100 ? 150 : s.cap ? 90 : 55; S.parry(); buzz(25); tutDraw(); } else if (tut.n !== n0) tutDraw();
  }
  // Pemain yang betul-betul baru ditawar belajar dulu, sekali je.
  const newbie = () => !store('cf_tut') && !store('cf_rec') && !store('cf_arc');
  let after = null; const offer = fn => () => { audio(); if (!ready || !newbie()) return fn(); after = fn; store('cf_tut', '0'); show('menu', false); show('foeS', false); show('ask', true); };

  /* ---------- Arcade ---------- */
  // Boss akan masuk sendiri bila HEROES.boss & META.boss wujud (watak khas, bukan hero sedia ada).
  let arc = null, trans = null; const BOSS = 'boss', hasBoss = () => !!(HEROES[BOSS] && META[BOSS]);
  const arcLevel = () => arc.foes[arc.i] === BOSS ? Math.min(2, lv + 0.5) : Math.max(0, lv - 0.6 + arc.i * 0.45);
  const clock = t => { const s = Math.floor(t / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let recs = {}; try { recs = JSON.parse(store('cf_rec') || '{}') || {}; } catch (e) {}
  const rec = h => recs[h] || (recs[h] = {}), saveRec = () => store('cf_rec', JSON.stringify(recs)), rk = () => (hasBoss() ? 'c' : 't') + lv; // rekod dengan boss diasingkan
  // Simpan Arcade: boleh tutup app dan sambung. Kalau lawan ni dah menang, simpan dari lawan seterusnya.
  function saveArc() { if (!arc) return; if (arc.done) return store('cf_arc', ''); const n = arc.won ? 1 : 0; store('cf_arc', JSON.stringify({ hero, lv, foes: arc.foes, stages: arc.stages, i: arc.i + n, t: arc.t, retry: arc.retry, best: arc.best, w: n ? null : arc.w })); }
  function savedArc() {
    try { const a = JSON.parse(store('cf_arc') || 'null'); return a && IDS.includes(a.hero) && Array.isArray(a.foes) && a.i < a.foes.length && a.foes.every(h => HEROES[h]) && a.stages.every(k => STAGES[k]) && (a.i > 0 || a.t > 0) ? a : null; } catch (e) { return null; }
  }
  let myHero = null;
  function arcadeBtn() { const a = savedArc(); if (!ready) return; if (!a) return startArcade(); myHero = [hero, lv]; hero = a.hero; lv = a.lv; arc = { foes: a.foes, stages: a.stages, i: a.i, t: a.t, retry: a.retry, best: a.best, w: a.w }; if (hasBoss()) loadBoss(); audio(); showVs(); }
  function newArcade() { if (myHero) [hero, lv] = myHero; myHero = null; store('cf_arc', ''); startArcade(); }
  function startArcade() {
    if (!ready) return; const l = IDS.filter(h => h !== hero && h !== BOSS); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    l.length = Math.min(l.length, 4); // 4 lawan rawak, lepas tu boss
    const st = ['forest', 'desert', 'snow'], z = Math.floor(Math.random() * 3); arc = { foes: l, stages: l.map((_, i) => st[(i + z) % 3]), i: 0, t: 0, retry: 0, best: 0 }; if (hasBoss()) { arc.foes.push(BOSS); arc.stages.push('volcano'); loadBoss(); }
    audio(); showVs();
  }
  function showVs() {
    ['menu', 'over', 'pause', 'train', 'ask', 'tutEnd'].forEach(i => show(i, false)); mode = 'menu'; quote = null; document.body.classList.remove('ko'); setStage(arc.stages[arc.i]); const f = arc.foes[arc.i], P = h => `../assets/ui/portrait_${h}.webp`;
    g = new Game(hero, f); banner = null;
    $('vsN').textContent = f === BOSS ? 'BOSS' : `LAWAN ${arc.i + 1} / ${arc.foes.length}`; $('vsS').textContent = stage.n;
    $('vsA').src = P(hero); $('vsB').src = P(f); $('vsAn').textContent = HEROES[hero].name; $('vsBn').textContent = HEROES[f].name;
    $('ladder').innerHTML = arc.foes.map((h, i) => `<li class="${i < arc.i ? 'done' : i === arc.i ? 'now' : ''}"><img src="${P(h)}" alt="${HEROES[h].name}"></li>`).join('') + (hasBoss() ? '' : '<li class="lock" aria-label="Boss akan datang">?</li>');
    $('vsW').textContent = arc.w ? `Kedudukan ${arc.w[0]} – ${arc.w[1]}` : ''; show('vsNew', arc.i > 0 || arc.t > 0); arc.won = false; saveArc(); show('vs', true);
  }
  function arcadeOver(w) {
    arc.w = null; arc.won = w; if (!w) { arc.retry++; saveArc(); $('again').textContent = 'Cuba lagi'; $('ovP').textContent += ` · Lawan ${arc.i + 1} / ${arc.foes.length}`; return; }
    if (arc.i + 1 < arc.foes.length) { saveArc(); $('again').textContent = 'Lawan seterusnya'; return; }
    const r = rec(hero), k = rk(), nw = !r[k] || arc.t < r[k]; if (nw) { r[k] = arc.t; saveRec(); }
    $('ovT').textContent = 'JUARA!'; $('ovP').innerHTML = `${HEROES[hero].name} tamat Arcade (${['Mudah', 'Sedang', 'Susah'][lv]})<br>Masa ${clock(arc.t)}${nw ? ' — <b>rekod baru!</b>' : ' · rekod ' + clock(r[k])}<br>Combo terpanjang ${arc.best} hit · Cuba semula ${arc.retry} kali${hasBoss() ? '' : '<br><br>Ada sesuatu bergerak dalam kawah… boss akan datang.'}`;
    arc.done = true; saveArc(); $('again').textContent = 'Main Arcade lagi';
  }
  function nextMatch() { if (mode !== 'arcade') return begin(mode === 'two' ? 'two' : 'fight'); if (arc.done) return startArcade(); if (g.wins[0] > g.wins[1]) { arc.i++; showVs(); } else begin('arcade'); }
  function roundOver() {
    const a = g.wins[0], b = g.wins[1];
    if (Math.max(a, b) >= g.need && a !== b) {
      const w = a > b; $('ovT').textContent = w ? 'KAU MENANG!' : 'KALAH TIPIS'; $('ovP').textContent = `${HEROES[g.ids[0]].name} ${a} – ${b} ${HEROES[g.ids[1]].name}`;
      if (!w && a === 0) $('ovT').textContent = 'KENA BELASAH';
      if (mode === 'two') $('ovT').textContent = HEROES[g.ids[w ? 0 : 1]].name + ' menang!'; $('again').textContent = 'Lawan lagi'; if (mode === 'arcade') arcadeOver(w);
      $('ovQ').textContent = quote ? `“${quote.t}”` : ''; $('ovQ').style.color = quote ? COL[quote.h] : ''; if (!w && mode !== 'two') S.lose(); show('over', true); document.querySelectorAll('.play').forEach(e => e.classList.add('hidden')); clearIn();
    } else { if (a >= g.need && b >= g.need) g.wins = [g.need - 1, g.need - 1]; if (arc && mode === 'arcade') { arc.w = g.wins.slice(); saveArc(); } trans = { n: 0, go() { round++; g.reset(); ai = mkAI(); fresh(); } }; }
  }

  /* ---------- Kesan ---------- */
  function spark(x, y, n, col, sp, dir) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (0.3 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v + (dir || 0) * sp * 0.5, vy: Math.sin(a) * v + 1.5, l: 1, d: 0.035 + Math.random() * 0.04, r: 2 + Math.random() * 4, col, k: 0 }); } if (parts.length > 220) parts.splice(0, parts.length - 220); }
  function dust(x, n, v) { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * 40, y: 3, vx: (Math.random() - 0.5) * v, vy: Math.random() * 1.8, l: 0.8, d: 0.03, r: 7 + Math.random() * 10, col: '#d9c9a0', k: 1 }); }
  const txt = (t, x, y, col, s) => texts.push({ t, x, y, col, s: s || 24, l: 1 });
  const leaves = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 70, vx: (Math.random() - 0.5) * (4 + n * 0.45), vy: 2 + Math.random() * (3 + n * 0.3), l: 1.2, d: 0.022, r: 6 + Math.random() * 5, col: ['#7fe57a', '#4fae4c', '#ffd9ea'][i % 3], k: 4, a: Math.random() * 6 }); };
  const chips = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 80, vx: (Math.random() - 0.5) * 14, vy: 3 + Math.random() * 9, l: 1.1, d: 0.025, r: 5 + Math.random() * 7, col: i % 4 ? '#3a3440' : '#ff8a2e', k: 3, a: Math.random() * 6 }); };
  function events() {
    for (const e of g.ev) {
      const col = e.i !== undefined ? COL[g.ids[e.i]] : '#fff';
      switch (e.t) {
        case 'go': say('LAWAN!', 40, '#ff6b4a'); S.go(); break;
        case 'swing': if (g.ids[e.i] === 'healer' && 'HSU'.includes(e.id)) S.heal(); else if (g.ids[e.i] === 'pyro') S.fire(); else if (g.ids[e.i] === 'gunner') { if (e.id === 'S' || e.id === 'H') S.stick(); } else if (g.ids[e.i] === 'mage') { if (e.id[0] === 'L') S.magic(); } else if (!HEROES[g.ids[e.i]].moves[e.id].proj) S.swing(g.ids[e.i], 'HSU'.includes(e.id)); else if (e.id === 'H' && g.ids[e.i] === 'archer') noise(300, 1500, 0.3, 0.12, 'bandpass', 5); vis[e.i].sq = -0.1; break;
        case 'jump': S.jump(); dust(e.x, 5, 4); break;
        case 'shoot': if (g.ids[e.i] === 'healer') break; if (g.ids[e.i] === 'gunner') { S.stick(); dust(e.x, 4, 4); break; } if (g.ids[e.i] === 'boss') { noise(300, 900, 0.3, 0.35, 'bandpass', 1); break; } g.ids[e.i] === 'mage' ? S.orb() : S.shoot(); spark(e.x, e.y, 5, col, 5, g.f[e.i].face); break;
        case 'volley': S.shoot(); S.shoot(); S.charge(); for (let k = 0; k < 9; k++) parts.push({ x: e.x + k * 4 - 16, y: e.y, vx: (k - 4) * 0.8, vy: 17, l: 1.4, d: 0.04, r: 4, col, k: 0 }); break;
        case 'stick': S.stick(); dust(e.x, e.big ? 14 : 2, e.big ? 10 : 3); stuck.push({ x: e.x, vx: e.vx, vy: e.vy, l: 1, big: e.big }); if (e.big) { shake = 12; S.thud(); } break;
        case 'stone': S.block(); S.thud(); vis[e.i].fl = 2; chips(e.x, e.y, e.heavy ? 9 : 4); shake = Math.max(shake, e.heavy ? 9 : 4); buzz(12); break;
        case 'break': S.crush(); S.thud(); flash = 0.35; shake = 24; zoom = 0.07; chips(e.x, e.y, 34); txt('PERISAI PECAH!', e.x, 285, '#ffc53d', 32); buzz(60); break;
        case 'rage': S.ko(); S.charge(); flash = 0.3; shake = 26; say('OBSIDOR MENGAMUK!', 70, '#ff6b4a'); rings.push({ x: e.x, y: e.y, r: 30, v: 17, l: 1, col: '#ff7a2e' }, { x: e.x, y: 6, r: 30, v: 20, l: 1, col: '#ffc53d', f: 1 }); chips(e.x, e.y, 16); buzz(90); break;
        case 'smash': S.thud(); chips(e.x, 30, 14); dust(e.x, 14, 11); shake = Math.max(shake, 10); break;
        case 'fizz': spark(e.x, e.y, 9, COL.mage, 5); break;
        case 'tele': S.tele(); rings.push({ x: e.x, y: e.y + 80, r: 70, v: -5, l: 1, col: COL.mage }); spark(e.x, e.y + 80, 20, COL.mage, 9); spark(e.x, e.y + 80, 8, '#fff', 6); break;
        case 'zap': { if (e.vine) { S.vine(e.big); bolts.push({ x: e.x, l: 1, big: e.big, vine: 1 }); dust(e.x, e.big ? 22 : 9, e.big ? 16 : 8); leaves(e.x, 60, e.big ? 26 : 9); shake = Math.max(shake, e.big ? 20 : 6); break; } if (e.lava) { S.thud(); noise(900, 120, 0.3, 0.5, 'lowpass', 1); bolts.push({ x: e.x, l: 1, big: e.big, lava: 1 }); spark(e.x, 20, e.big ? 30 : 13, '#ffb13d', e.big ? 15 : 10); rings.push({ x: e.x, y: 5, r: 15, v: e.big ? 13 : 7, l: 1, col: COL.boss, f: 1 }); shake = Math.max(shake, e.big ? 20 : 7); break; } S.zap(e.big); const pt = [[0, 0]]; for (let y = 55; y < 720; y += 55) pt.push([(Math.random() - 0.5) * (e.big ? 70 : 44), y]); bolts.push({ x: e.x, pt, l: 1, big: e.big }); spark(e.x, 12, e.big ? 26 : 10, COL.mage, e.big ? 13 : 8); rings.push({ x: e.x, y: 5, r: 15, v: e.big ? 13 : 7, l: 1, col: COL.mage, f: 1 }); shake = Math.max(shake, e.big ? 20 : 6); break; }
        case 'boom': S.boom(e.big); spark(e.x, e.y, e.big ? 30 : 18, '#ffb13d', e.big ? 14 : 10); spark(e.x, e.y, 8, '#fff3c4', 7); dust(e.x, e.big ? 24 : 12, 14); parts.push({ x: e.x, y: e.y + 12, vx: 0, vy: 0, l: 1, d: 0.075, r: e.big ? 105 : 70, col: '#ff8a2e', k: 2, a: Math.random() * 3 }); rings.push({ x: e.x, y: e.y, r: 16, v: e.big ? 14 : 10, l: 1, col: '#ffe0a0' }); shake = Math.max(shake, e.big ? 22 : 12); buzz(30); break;
        case 'pew': S.pew(); spark(e.x, e.y, 3, '#ffe07a', 5, e.d); break;
        case 'turn': S.dash(); S.charge(); shake = Math.max(shake, 9); break;
        case 'blast': S.boom(e.n > 3); spark(e.x, e.y, 10 + e.n * 5, '#ffb13d', 9 + e.n); parts.push({ x: e.x, y: e.y, vx: 0, vy: 0, l: 1, d: 0.075, r: 50 + e.n * 14, col: '#ff6a2e', k: 2, a: Math.random() * 3 }); rings.push({ x: e.x, y: e.y, r: 16, v: 8 + e.n, l: 1, col: '#ffe0a0' }); txt('LETUP x' + e.n, e.x, e.y + 95, '#ffb13d', 22 + e.n * 2); shake = Math.max(shake, 8 + e.n * 2); break;
        case 'singe': S.fire(); spark(e.x, e.y, 9, '#ffb13d', 6); break;
        case 'nova': S.boom(1); for (const r of [[20, 20, 1], [10, 13, 0]]) rings.push({ x: e.x, y: r[2] ? 5 : e.y, r: r[0], v: r[1], l: 1, col: r[2] ? '#ffb13d' : '#fff3c4', f: r[2] }); for (let k = 0; k < 26; k++) { const a = k / 26 * 6.28; parts.push({ x: e.x + Math.cos(a) * 40, y: e.y + Math.sin(a) * 40, vx: Math.cos(a) * 17, vy: Math.sin(a) * 14 + 3, l: 1.2, d: 0.035, r: 6, col: k % 2 ? '#ff6a2e' : '#ffcf5c', k: 0 }); } dust(e.x, 20, 22); shake = Math.max(shake, 22); break;
        case 'heal': { const f = g.f[e.i], X = e.x || f.x; if (e.n > 6) { txt('+' + e.n, f.x, f.y + f.d.h + 28, '#8ff08a', 19); S.heal(); } leaves(X, 50 + f.y, 3); break; }
        case 'reflect': S.parry(); flash = 0.15; rings.push({ x: e.x, y: e.y, r: 12, v: 9, l: 1, col: COL.knight }); spark(e.x, e.y, 14, COL.knight, 9); txt('LANTUN!', e.x, e.y + 50, COL.knight, 24); shake = Math.max(shake, 6); break;
        case 'counter': S.parry(); S.block(); flash = 0.35; shake = 14; zoom = 0.09; rings.push({ x: e.x, y: e.y, r: 14, v: 14, l: 1, col: '#fff' }, { x: e.x, y: e.y, r: 8, v: 9, l: 1, col: COL.knight }); spark(e.x, e.y, 26, COL.knight, 11); txt('BALAS BALIK!', e.x, e.y + 80, COL.knight, 32); buzz(40); break;
        case 'deflect': S.block(); spark(e.x, e.y, 9, '#fff3c4', 7); txt('TEPIS!', e.x, e.y + 45, '#fff3c4', 20); break;
        case 'land': dust(e.x, 6, 6); break;
        case 'dash': S.dash(); dust(e.x, 5, 5); break;
        case 'thud': S.thud(); dust(e.x, e.big ? 16 : 9, 9); shake = Math.max(shake, e.big ? 9 : 4); break;
        case 'slam': dust(e.x, 34, 22); rings.push({ x: e.x, y: 6, r: 20, v: 15, l: 1, col: '#ffcf7a', f: 1 }); shake = 26; S.thud(); break;
        case 'special': S.charge(); rings.push({ x: e.x, y: e.y + 85, r: 90, v: -7, l: 1, col }); break;
        case 'ulti': S.charge(); cut = { i: e.i, n: 40 }; dark = 1; buzz(30); break;
        case 'nometer': if (e.i === 0 || mode === 'two') { S.no(); txt('Bar belum cukup', g.f[e.i].x, 190, '#cbbcf0', 17); } break;
        case 'hit': {
          const d = g.f[e.i].face, v = vis[1 - e.i];
          if (e.blocked) { S.block(); spark(e.x, e.y, 7, '#9fdcff', 5, d); rings.push({ x: e.x, y: e.y, r: 12, v: 4, l: 0.8, col: '#9fdcff' }); shake = Math.max(shake, 3); break; }
          S.hit(e.heavy, g.ids[e.i]); v.fl = e.heavy ? 6 : 4; v.sq = e.heavy ? 0.24 : 0.13;
          spark(e.x, e.y, e.heavy ? 22 : 10, '#fff3c4', e.heavy ? 12 : 8, d); spark(e.x, e.y, e.heavy ? 14 : 6, col, e.heavy ? 9 : 6, d);
          parts.push({ x: e.x, y: e.y, vx: 0, vy: 0, l: 1, d: e.heavy ? 0.09 : 0.14, r: e.heavy ? 78 : 46, col, k: 2, a: Math.random() * 3 });
          if (e.heavy) rings.push({ x: e.x, y: e.y, r: 18, v: 11, l: 1, col: '#fff' });
          shake = Math.max(shake, [5, 14, 26][e.heavy]); zoom = Math.max(zoom, [0.015, 0.06, 0.12][e.heavy]); if (e.heavy > 1) flash = 0.7;
          if (e.counter) txt('BALAS!', e.x, e.y + 60, '#ff6b4a', 26);
          const o = g.f[1 - e.i]; if (o.combo > 1) { combo = { i: e.i, n: o.combo, dmg: o.comboDmg, l: 70, p: 1 }; if (e.i === 0 && !g.training && mode !== 'two') { if (arc) arc.best = Math.max(arc.best, o.combo); const r = rec(hero); if (o.combo > (r.combo || 0)) { r.combo = o.combo; saveRec(); } } }
          buzz([12, 30, 60][e.heavy]); break;
        }
        case 'parry': S.parry(); flash = 0.25; rings.push({ x: e.x, y: e.y, r: 10, v: 13, l: 1, col: '#7fe3ff' }); spark(e.x, e.y, 22, '#bff1ff', 10); txt('TEPAT!', e.x, e.y + 70, '#7fe3ff', 32); buzz(25); break;
        case 'armor': S.block(); vis[e.i].fl = 3; spark(e.x, e.y, 10, '#ffa63d', 7); txt('TAHAN!', e.x, e.y + 60, '#ffa63d', 24); shake = Math.max(shake, 6); break;
        case 'crush': S.crush(); flash = 0.4; shake = 18; spark(e.x, e.y, 30, '#9fdcff', 12); txt('GUARD PECAH!', g.f[e.i].x, 215, '#ff6b4a', 30); break;
        case 'ko': document.body.classList.add('ko'); if (g.final) { const h = g.ids[g.winner]; quote = { h, i: g.winner, t: SAY[h][Math.floor(Math.random() * SAY[h].length)] }; } S.ko(); flash = 0.9; shake = 28; zoom = 0.2; say(e.timeup ? (e.w < 0 ? 'SERI!' : 'MASA TAMAT') : 'K.O.', 130, '#ff6b4a'); buzz(120); break;
        case 'over': roundOver(); break;
      }
    }
    g.ev = [];
  }

  /* ---------- Pose: pilih gambar + putar/regang ikut frame ---------- */
  function pose(f, t) {
    const b = f.id === 'bear', bow = f.id === 'archer', p = { n: 'side_idle', r: 0, sx: 1, sy: 1, ox: 0, oy: 0 };
    switch (f.st) {
      case 'idle': { const k = Math.sin(t * (b ? 0.075 : 0.11)); p.sy = 1 + k * 0.018; p.sx = 1 - k * 0.012; break; }
      case 'walk': { const s = Math.floor(f.t / (b ? 8 : 6)) % 4; p.n = ['side_walk1', 'side_idle', 'side_walk2', 'side_idle'][s]; p.oy = s % 2 ? 4 : 0; p.r = f.vx * f.face > 0 ? 0.05 : -0.05; break; }
      case 'dash': p.n = 'side_walk1'; p.r = f.dashDir === f.face ? 0.24 : -0.2; p.sx = 1.08; p.sy = 0.94; break;
      case 'jump': p.n = f.vy > 0 ? 'side_walk1' : 'side_walk2'; p.sy = 1 + Math.min(0.1, Math.abs(f.vy) * 0.008); p.sx = 2 - p.sy; p.r = f.vx * f.face * 0.018; break;
      case 'land': p.sy = 0.86; p.sx = 1.12; break;
      case 'getup': p.n = 'side_hurt'; p.r = -1.5 * (1 - f.t / 14); p.sy = 0.86 + f.t / 14 * 0.14; p.lay = 1; break;
      case 'block': p.n = bow ? 'side_hurt' : f.id === 'knight' ? 'cast' : 'side_windup'; p.r = -0.13; p.ox = Math.max(0, 6 - f.t) * -1.5; break;
      case 'dizzy': p.n = 'side_hurt'; p.r = Math.sin(t * 0.13) * 0.13; break;
      case 'hurt': p.n = f.big ? 'hurt' : 'side_hurt'; p.r = -0.2 * Math.max(0, 1 - f.t / f.stun); break;
      case 'air': p.n = 'hurt'; p.r = -Math.min(1.5, 0.35 + f.t * 0.05); if (f.bounced) p.n = 'side_hurt'; p.lay = 1; break;
      case 'down': p.n = 'side_hurt'; p.r = -1.5; p.sy = 0.86 - 0.16 * Math.max(0, 1 - f.t / 6); p.sx = 1.05; p.lay = 1; break;
      case 'roar': p.n = 'cast'; p.ox = Math.sin(f.t * 1.9) * 3; p.sy = 1 + Math.min(0.06, f.t * 0.004); break;
      case 'win': p.n = 'victory'; p.oy = Math.abs(Math.sin(f.t * 0.11)) * 14; break;
      case 'atk': {
        const m = f.mv, id = f.mvId, w = f.t < m.s, on = f.t < m.s + m.a, k = f.t / m.s, rc = Math.max(0, (f.t - m.s - m.a) / m.r);
        if (f.seqT > 0) { p.n = ['side_attack', 'attack', 'cast'][((f.seqT / 7) | 0) % 3]; break; }
        if (bow) {
          const rel = rc > 0.75 ? 'side_idle' : 'side_rel';
          if (id[0] === 'L') { // tembak laju: tarik - lepas - badan tersentak ke belakang
            p.n = w ? 'side_windup' : f.t < m.s + 2 ? 'side_attack' : rel; p.r = (id === 'L2' ? -0.05 : 0.04) - (w ? 0 : 0.08 * (1 - rc)); if (!w) p.ox = -9 * (1 - rc); if (id === 'L3') { p.sy = w ? 0.92 : 1; p.sx = w ? 1.05 : 1; }
          } else if (id === 'H') { // tarik penuh: menggigil makin kuat, lepas tu tersentak
            p.n = w ? (k < 0.25 ? 'windup' : 'attack') : rel; p.r = w ? -0.05 * k : -0.13 * (1 - rc); if (w) { p.sy = 1 - 0.07 * k; p.sx = 1 + 0.05 * k; p.ox = Math.sin(f.t * 2.6) * 2.5 * k; } else p.ox = -20 * (1 - rc);
          }
          else if (id === 'A') { p.n = f.t < m.s + 1 ? 'fight_air' : 'fight_hop'; p.r = w ? 0 : 0.1 * (1 - rc); if (!w) p.ox = -10 * (1 - rc); }
          else if (id === 'S') { p.n = w ? 'fight_hop' : on ? ((f.t - m.s) % 6 < 3 ? 'side_rel' : 'side_windup') : rel; p.r = w ? -0.08 : -0.05; if (w) p.oy = Math.sin(k * 3.1) * 26; }
          else { p.n = rc > 0.6 ? 'side_idle' : 'cast'; if (w) p.sy = 1 - 0.07 * k; else if (on) p.oy = Math.abs(Math.sin(f.t * 0.7)) * 5; }
          break;
        }
        if (f.id === 'boss') { // gerakan besar & jelas supaya boleh dibaca
          if (id[0] === 'L') { p.n = w ? 'side_windup' : rc > 0.7 ? 'side_idle' : 'side_attack'; p.r = w ? -0.1 * k : 0.05 * (1 - rc); if (!w && on) p.sx = 1.06; }
          else if (id === 'H') { p.n = w ? 'windup' : rc > 0.75 ? 'side_idle' : 'attack'; if (w) { p.sy = 0.94 + 0.09 * k; p.r = -0.09 * k; p.ox = Math.sin(f.t * 2.2) * 3 * k; } else if (on) { p.sy = 0.9; p.sx = 1.07; } }
          else if (id === 'S') { p.n = w ? 'throw1' : rc > 0.7 ? 'side_idle' : 'throw2'; p.r = w ? -0.12 * k : 0.07 * (1 - rc); }
          else { p.n = rc > 0.6 ? 'side_idle' : 'cast'; p.ox = Math.sin(f.t * 1.9) * 3; }
          break;
        }
        if (f.id === 'healer') {
          if (id[0] === 'L') { p.n = w ? 'side_windup' : rc > 0.72 ? 'side_idle' : 'side_attack'; p.r = w ? -0.12 * k : (id === 'L2' ? 0.17 : 0.09) * (1 - rc); if (!w && on) p.sx = id === 'L3' ? 1.12 : 1.06; }
          else if (id === 'A') { p.n = w ? 'fight_hop' : 'fight_air'; p.r = w ? -0.15 * k : 0.08; }
          else if (id === 'R') { p.n = w ? 'side_windup' : rc > 0.75 ? 'side_idle' : 'side_attack'; p.r = w ? -0.18 * k : 0.12 * (1 - rc); if (!w && on) p.sx = 1.14; }
          else { p.n = rc > 0.65 ? 'side_idle' : w ? 'windup' : id === 'U' ? 'attack' : 'cast'; if (w) p.sy = 1 - 0.06 * k; else if (on) p.oy = 5; }
          break;
        }
        if (f.id === 'pyro') {
          const ft = META.pyro.fight;
          if (id[0] === 'L') { p.n = w ? 'side_windup' : rc > 0.72 ? 'side_idle' : id === 'L3' ? 'attack' : 'side_attack'; p.r = w ? -0.1 * k : (id === 'L2' ? 0.15 : 0.07) * (1 - rc); if (!w && on) p.sx = 1.07; }
          else if (id === 'H') { p.n = w ? 'windup' : rc > 0.75 ? 'side_idle' : 'attack'; p.r = w ? -0.14 * k : 0.14 * (1 - rc); if (w) { p.sy = 1 - 0.1 * k; p.ox = Math.sin(f.t * 2.4) * 2 * k; } else if (on) p.sx = 1.12; }
          else if (id === 'A') { p.n = ft ? (w ? 'fight_hop' : 'fight_air') : w ? 'side_windup' : 'side_attack'; p.r = ft ? 0.08 : w ? 0 : 0.5; }
          else if (id === 'S') { p.n = w ? 'windup' : on ? 'side_attack' : rc > 0.7 ? 'side_idle' : 'attack'; p.r = w ? -0.16 * k : on ? 0.26 : 0; if (on && !w) p.sx = 1.12; }
          else { p.n = rc > 0.7 ? 'side_idle' : 'cast'; if (w) { p.sy = 1 - 0.1 * k; p.ox = Math.sin(f.t * 2.2) * 2.5 * k; } else if (on) { p.sy = 1.08; p.oy = 8; } }
          break;
        }
        if (f.id === 'gunner') { // meriam menendang badan ke belakang setiap tembakan
          const ft = META.gunner.fight;
          if (id[0] === 'L') { p.n = w ? 'side_windup' : f.t < m.s + 4 ? 'side_attack' : rc > 0.7 ? 'side_idle' : 'side_windup'; p.r = w ? 0.03 : -0.1 * (1 - rc); if (!w) p.ox = (id === 'L3' ? -20 : -12) * (1 - rc); }
          else if (id === 'R') { p.n = w ? 'cast' : rc > 0.75 ? 'side_idle' : 'attack'; p.r = w ? 0.06 * k : -0.16 * (1 - rc); if (!w) p.ox = -34 * (1 - rc); else p.ox = Math.sin(f.t * 2.4) * 2; }
          else if (id === 'A') { p.n = ft ? (w ? 'fight_hop' : 'fight_air') : 'side_windup'; p.r = ft ? 0 : 0.5; }
          else if (id === 'U') { p.n = rc > 0.6 ? 'side_idle' : w ? 'windup' : 'victory'; p.ox = w ? Math.sin(f.t * 2.2) * 2 * k : 0; }
          else { p.n = rc > 0.6 || k < 0.3 ? 'side_idle' : 'side_windup'; p.sy = w ? 1 - 0.16 * k : 0.86 + 0.14 * rc; p.r = w ? 0.16 * k : 0.14 * (1 - rc); }
          break;
        }
        if (f.id === 'knight') {
          if (id === 'H') { p.n = rc > 0.75 ? 'side_idle' : w && k < 0.5 ? 'fight_guard' : 'cast'; p.r = w ? -0.1 * k : 0.1 * (1 - rc); if (w) p.ox = -14 * k; else if (on) { p.sx = 1.1; p.ox = 14; } }
          else if (id === 'S') { p.n = rc > 0.7 ? 'side_idle' : w ? 'fight_guard' : 'cast'; p.sy = w ? 0.95 + Math.sin(f.t * 0.4) * 0.012 : 1; if (!w && on) { p.sx = 1.1; p.r = 0.08; } }
          else if (id === 'R') { p.n = w ? 'side_windup' : rc > 0.75 ? 'side_idle' : 'attack'; p.r = w ? -0.18 * k : 0.12 * (1 - rc); if (!w && on) p.sx = 1.14; }
          else if (id === 'U') { p.n = w ? 'victory' : rc > 0.8 ? 'side_idle' : 'attack'; p.r = w ? -0.08 * k : 0.14 * (1 - rc); if (w) p.ox = Math.sin(f.t * 2.2) * 2 * k; }
          else if (id === 'A') { p.n = META.knight.fight ? (w ? 'fight_hop' : 'fight_air') : w ? 'side_windup' : 'side_attack'; p.r = w ? -0.15 * k : META.knight.fight ? 0.12 : 0.55; }
          else { p.n = w ? (id === 'L1' && k < 0.4 ? 'side_idle' : 'side_windup') : rc > 0.72 ? 'side_idle' : id === 'L3' ? 'attack' : 'side_attack'; p.r = w ? -0.12 * k : (id === 'L2' ? 0.14 : 0.06) * (1 - rc); if (!w && on) p.sx = 1.06; }
          break;
        }
        if (f.id === 'mage') {
          const ft = META.mage.fight;
          if (id === 'L1' || id === 'L2') { p.n = w ? 'side_windup' : rc > 0.7 ? 'side_idle' : 'side_attack'; p.r = w ? -0.08 * k : (id === 'L2' ? 0.1 : 0.03) * (1 - rc); }
          else if (id === 'L3') { p.n = w ? 'side_windup' : rc > 0.75 ? 'side_idle' : 'attack'; p.r = w ? -0.16 * k : 0.05 * (1 - rc); if (!w && on) p.sx = 1.06; }
          else if (id === 'H') { p.n = w ? 'side_windup' : rc > 0.75 ? 'side_idle' : 'cast'; p.r = w ? -0.12 * k : 0; if (w) { p.sy = 1 - 0.07 * k; p.ox = Math.sin(f.t * 2.4) * 2 * k; } else p.ox = -10 * (1 - rc); }
          else if (id === 'A') { p.n = ft ? 'fight_air' : w ? 'side_windup' : 'side_attack'; p.r = ft ? 0 : w ? 0.1 : 0.4; }
          else if (id === 'S') { p.n = w ? 'side_windup' : rc > 0.75 ? 'side_idle' : 'attack'; const q = Math.min(1, Math.abs(f.t - 9) / 6); p.al = w ? q * q : 1; p.sx = w ? 0.4 + 0.6 * q : on ? 1.1 : 1; p.sy = w ? 1.5 - 0.5 * q : 1; }
          else { p.n = rc > 0.6 ? 'side_idle' : 'victory'; if (w) p.sy = 1 - 0.07 * k; else if (on) p.oy = 6 + Math.sin(f.t * 0.35) * 6; }
          break;
        }
        if (id === 'L1') { p.n = w ? (k < 0.5 ? 'side_idle' : 'side_windup') : rc > 0.7 ? 'side_idle' : 'side_attack'; p.r = w ? -0.07 : 0.07 * (1 - rc); }
        else if (id === 'L2') { p.n = w ? 'side_windup' : rc > 0.7 ? 'side_idle' : 'side_attack'; p.r = w ? -0.14 : 0.16 * (1 - rc); p.sx = on && !w ? 1.07 : 1; }
        else if (id === 'L3') { p.n = w ? 'side_windup' : rc > 0.75 ? 'side_idle' : 'attack'; p.r = w ? -0.2 * k : 0.06 * (1 - rc); p.sx = on && !w ? 1.1 : 1; }
        else if (id === 'H') { p.n = w ? 'windup' : rc > 0.8 ? 'side_idle' : 'attack'; p.r = w ? -0.16 * k : 0.12 * (1 - rc); if (w) { p.sy = 1 - 0.09 * k; p.sx = 1 + 0.06 * k; p.ox = Math.sin(f.t * 2.4) * 2 * k; } else if (on) p.sx = 1.13; }
        else if (id === 'A') { p.n = w ? 'fight_hop' : 'fight_air'; p.r = w ? -0.22 * k : 0.14; if (!w && on) p.sx = 1.05; }
        else if (id === 'S') { p.n = w ? 'windup' : on ? (b ? 'side_attack' : 'cast') : rc > 0.7 ? 'side_idle' : 'attack'; p.r = w ? -0.18 * k : on ? 0.2 : 0; if (on && !w) p.sx = 1.12; else if (w) p.sy = 1 - 0.12 * k; }
        else if (id === 'U') { if (m.leap) { p.n = f.t < 14 ? 'cast' : f.t < m.s - 10 ? 'windup' : w ? 'fight_air' : 'attack'; p.r = f.t < 14 ? 0 : w ? -0.1 : 0.32 * (1 - rc); if (!w && on) { p.sy = 0.82; p.sx = 1.16; } } else { p.n = w ? 'windup' : on ? 'cast' : 'attack'; p.r = on && !w ? 0.2 : 0; } }
      }
    }
    if (META[f.id].fight) switch (f.st) { // pose sebenar, tak payah tipu dengan putaran
      case 'jump': p.n = 'fight_hop'; p.r *= 0.6; break;
      case 'block': p.n = 'fight_guard'; p.r = 0; break;
      case 'air': p.n = 'fight_fly'; p.r = f.bounced ? -0.3 : 0.12 - Math.min(0.45, f.t * 0.014); break;
      case 'down': p.n = 'fight_down'; p.r = 0; p.sx = 1; p.sy = 1 - 0.14 * Math.max(0, 1 - f.t / 6); p.lay = 0; break;
      case 'getup': p.n = 'fight_getup'; p.r = 0; p.sx = 1; p.sy = 0.9 + 0.1 * Math.min(1, f.t / 8); p.lay = 0; break;
    }
    if (p.n === 'hurt' && f.id === 'boss') p.n = 'side_hurt';
    return p;
  }
  // Cari titik paling bawah badan selepas diputar, supaya hero yang jatuh betul-betul cecah tanah.
  // Beberapa % piksel terbawah diabaikan (daun Bruno, selendang & ekor Kage).
  const lowC = {};
  function lowest(h, n, r) {
    const k = h + n + Math.round(r * 20); if (k in lowC) return lowC[k];
    const sp = spr[h][n]; if (!sp) return 0;
    if (!sp.pts) { sp.pts = []; const k = document.createElement('canvas'); k.width = k.height = 96; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(sp.n, 0, 0, sp.n.width / 6, sp.n.height / 6); const d = x.getImageData(0, 0, 96, 96).data; for (let Y = 0; Y < 96; Y++) for (let X = 0; X < 96; X++) if (d[(Y * 96 + X) * 4 + 3] > 128) sp.pts.push([X * 6 - 285, Y * 6 - 309]); }
    const s = Math.sin(r), q = Math.cos(r), ys = sp.pts.map(p => p[0] * s + p[1] * q).sort((a, b) => a - b);
    return lowC[k] = ys.length ? ys[Math.floor(ys.length * META[h].low)] - 150 : 0;
  }
  function drawSprite(h, im, x, y, fc, p, s, al) {
    if (!im) return; c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(fc * s, s);
    // putar di pinggang, regang di kaki
    c.scale(p.sx, p.sy); if (p.lay) c.translate(0, -lowest(h, p.n, p.r)); c.translate(p.ox || 0, -(p.oy || 0) / s); c.translate(0, -150); c.rotate(p.r); c.translate(0, 150); const z = im.full || im.width; c.drawImage(im, -288, -462, z, z * im.height / im.width); c.restore();
  }
  function drawF(i) {
    const f = g.f[i], v = vis[i], sp = spr[f.id], p = pose(f, T), s = SC[f.id], im = sp[p.n] || sp.side_idle; if (!im) return;
    const q = v.sq || 0; p.sx *= 1 + q * 0.8; p.sy *= 1 - q * 0.6;
    const sh = g.stop > 0 && ['hurt', 'air', 'block', 'dizzy'].includes(f.st) ? (T % 4 < 2 ? 1 : -1) * Math.min(6, 2 + g.stop * 0.4) : 0;
    const blink = (f.inv > 0 && !f.d.boss && f.st !== 'atk' && T % 6 < 3 ? 0.55 : 1) * (p.al === undefined ? 1 : p.al), x = f.x + sh, y = -f.y;
    if (f.rage && f.st !== 'down') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + Math.sin(T * 0.18) * 0.15; glow(x, y - 120, 185, '#ff4a1e'); c.restore(); if (T % 5 === 0) parts.push({ x: x + (Math.random() - 0.5) * 150, y: f.y + 40 + Math.random() * 150, vx: (Math.random() - 0.5) * 2, vy: 4, l: 1, d: 0.03, r: 2.5, col: '#ffb13d', k: 0 }); }
    if (v.fl > 0) drawSprite(f.id, im.w, x, y, f.face, p, s, 1);
    else {
      drawSprite(f.id, im.n, x, y, f.face, p, s, blink);
      if (f.st === 'atk' && !f.d.boss && (f.mv.special || (f.mv.armor && f.t < f.mv.s))) drawSprite(f.id, im.g, x, y, f.face, p, s, 0.22 + Math.sin(T * 0.6) * 0.14);
    }
    if (f.rage && !(v.fl > 0) && f.st !== 'down') { c.globalCompositeOperation = 'lighter'; drawSprite(f.id, im.n, x, y, f.face, p, s, 0.6 + Math.sin(T * 0.18) * 0.3); c.globalCompositeOperation = 'source-over'; }
    if (f.d.boss && f.st === 'walk' && f.t % 32 === 16 && v.st !== f.t) { v.st = f.t; S.thud(); shake = Math.max(shake, 4); dust(f.x, 4, 5); }
    if (f.id === 'knight' && f.st === 'atk') {
      if (f.mvId === 'S' && f.t < f.mv.s) { const q = 0.6 + Math.sin(T * 0.35) * 0.3; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35; glow(f.x + f.face * 30, y - 80, 110, COL.knight); c.globalAlpha = q; c.translate(f.x + f.face * 20, y - 80); c.scale(f.face, 1); c.strokeStyle = COL.knight; c.lineCap = 'round'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 82, -1.05, 1.05); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 92, -0.8, 0.8); c.stroke(); c.restore(); }
      if (f.mvId === 'U') { // pedang cahaya: membesar ke langit, lepas tu dilibas ke depan
        const m = f.mv, up = Math.min(1, f.t / (m.s * 0.7)), q = Math.max(0, Math.min(1, (f.t - m.s + 7) / 7)), al = Math.max(0, 1 - Math.max(0, f.t - m.s - m.a) / 12), Ln = 340 * up;
        if (al > 0) { c.save(); c.translate(f.x + f.face * 22, y - 105 + q * 55); c.scale(f.face, 1); c.rotate(-1.5 + 1.45 * q * q); c.globalCompositeOperation = 'lighter'; for (const [wd, col, aa] of [[46, '#ffb13d', 0.35], [26, '#ffe07a', 0.7], [11, '#ffffff', 1]]) { c.globalAlpha = al * aa; c.fillStyle = col; c.beginPath(); c.moveTo(18, -wd / 2); c.lineTo(Ln * 0.88, -wd / 2); c.lineTo(Ln, 0); c.lineTo(Ln * 0.88, wd / 2); c.lineTo(18, wd / 2); c.closePath(); c.fill(); } c.restore(); if (f.t < m.s && T % 2 === 0) spark(f.x + (Math.random() - 0.5) * 90, 90 + Math.random() * 240, 1, COL.knight, 3); }
      }
    }
    if (f.burn > 0) { // bara pada badan + kiraan atas kepala
      if (T % Math.max(2, 7 - f.burn) === 0) parts.push({ x: x + (Math.random() - 0.5) * f.d.w * 1.6, y: f.y + 15 + Math.random() * f.d.h * 0.75, vx: (Math.random() - 0.5) * 1.2, vy: 4.2, l: 0.9, d: 0.035, r: 3.2, col: Math.random() < 0.5 ? '#ff6a2e' : '#ffcf5c', k: 0 });
      const by = y - f.d.h - (f.d.boss ? 44 : 36); for (let n = 0; n < f.burn; n++) flame(x + (n - (f.burn - 1) / 2) * 17, by, 0.42, n);
    }
    if (f.id === 'pyro' && f.st === 'atk' && f.mvId === 'U') { // bola api membesar, lepas tu letupan sekeliling
      const m = f.mv, q = f.t / m.s; c.save(); c.globalCompositeOperation = 'lighter'; if (q < 1) { c.globalAlpha = 0.9; glow(x, y - 205, 30 + 60 * q, '#ff6a2e'); glow(x, y - 205, 14 + 34 * q, '#fff3c4'); if (T % 2 === 0) { const an = Math.random() * 6.28; parts.push({ x: x + Math.cos(an) * 130, y: f.y + 200 + Math.sin(an) * 110, vx: -Math.cos(an) * 8, vy: -Math.sin(an) * 7, l: 0.7, d: 0.05, r: 4, col: '#ffb13d', k: 0 }); } }
      else { const e = (f.t - m.s) / 16; if (e < 1) { c.globalAlpha = 1 - e; glow(x, y - 90, 130 + 190 * e, '#ff6a2e'); glow(x, y - 90, 60 + 130 * e, '#ffe07a'); } } c.restore();
    }
    const a = f.st === 'atk' && f.mv, fast = f.st === 'dash' || (a && f.t >= a.s && f.t < a.s + a.a + 2) || f.seqT > 0;
    if (fast && T % 2 === 0 && !paused) ghosts.push({ h: f.id, n: p.n, x: f.x, y: f.y, f: f.face, p: { ...p }, l: f.seqT || (a && a.special) ? 0.6 : 0.34 });
    if (a && !f.seqT && f.t >= a.s - 1 && f.t < a.s + a.a + 3 && f.mvId !== 'U') swoosh(f, a);
    if (f.st === 'block') { c.save(); c.translate(f.x + f.face * 44, y - 85); c.scale(f.face, 1); c.strokeStyle = '#9fdcff'; c.globalAlpha = 0.8 - Math.min(0.7, f.t * 0.04); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(-40, 0, 72, -0.9, 0.9); c.stroke(); c.restore(); }
    if (f.st === 'dizzy') for (let k = 0; k < 3; k++) { const an = T * 0.11 + k * 2.09; c.fillStyle = '#ffd257'; c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('★', f.x + Math.cos(an) * 38, y - f.d.h - 22 + Math.sin(an) * 9); }
  }
  function swoosh(f, m) {
    const k = Math.min(1, (f.t - m.s + 2) / (m.a + 4)), R = m.box[1] * 0.93; if (m.proj || (f.id === 'boss' && f.mvId === 'H') || (f.id === 'knight' && 'HS'.includes(f.mvId))) return;
    if (f.id === 'healer' && f.mvId === 'R') { // serap nyawa
      const q = 1 - k; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(f.x, -f.y - 88); c.scale(f.face, 1); c.globalAlpha = Math.max(0, q); glow(150, 0, 95, COL.healer); c.lineCap = 'round'; for (let n = 0; n < 4; n++) { c.strokeStyle = n % 2 ? '#eaffde' : COL.healer; c.lineWidth = 7 - n; c.beginPath(); for (let u = 0; u <= 12; u++) c.lineTo(48 + u * 12.5, Math.sin(u * 0.9 + n * 1.6 - T * 0.5) * (22 - n * 3) * Math.sin(u / 12 * 3.14)); c.stroke(); } c.restore(); return;
    }
    if (f.id === 'pyro') { // lidah api di tangan
      if (f.mvId === 'U') return; const q = 1 - k, z = { L1: 0.85, L2: 0.95, L3: 1.25, H: 1.7, A: 1.05, S: 1.5 }[f.mvId], X = f.x + f.face * (f.mvId === 'S' ? 10 : m.box[1] * 0.5), Y = -f.y - (f.mvId === 'A' ? 45 : 82);
      c.save(); c.translate(X, Y); c.scale(f.face * z, z); if (f.mvId === 'A') c.rotate(0.6); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, q * 1.2 > 1 ? 1 : q * 1.2); glow(28, 0, 66, '#ff6a2e');
      for (const [col, s] of [['#ff5a1e', 1], ['#ffb13d', 0.68], ['#fff3c4', 0.36]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-26 * s, 0); for (let n = 0; n < 5; n++) { const y = (-26 + n * 13) * s; c.lineTo((58 + (n === 2 ? 36 : n % 2 ? 6 : 14) + Math.sin(T * 0.9 + n * 2) * 9) * s, y); if (n < 4) c.lineTo(36 * s, y + 6.5 * s); } c.closePath(); c.fill(); } c.restore(); return;
    }
    if (f.id === 'gunner') { // api muncung meriam
      const q = 1 - k, big = f.mvId === 'R' ? 1.9 : f.mvId === 'L3' ? 1.25 : 1, X = f.x + f.face * 98, Y = -f.y - 92; c.save(); c.translate(X, Y); c.scale(f.face * big, big); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, q);
      glow(20, 0, 62, '#ff8a2e'); for (const [col, z] of [['#ff8a2e', 1], ['#fff3c4', 0.55]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, -13 * z); c.lineTo(48 * z, -30 * z); c.lineTo(42 * z, -9 * z); c.lineTo(84 * z, 0); c.lineTo(42 * z, 9 * z); c.lineTo(48 * z, 30 * z); c.lineTo(0, 13 * z); c.closePath(); c.fill(); } c.restore();
      if (f.t === f.mv.s && T !== f.sf) { f.sf = T; S.gun(); if (big > 1.5) { S.boom(1); shake = Math.max(shake, 14); } }
      return;
    }
    if (f.id === 'mage') { // letusan sihir di hujung tongkat
      const q = 1 - k, X = f.x + f.face * (m.tele ? 25 : m.box[1] * 0.8), Y = -f.y - 88, R0 = (m.tele ? 135 : f.mvId === 'L3' ? 62 : 42) * (0.55 + k * 0.6);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, q); glow(X, Y, R0, COL.mage); c.strokeStyle = '#e6fbff'; c.lineWidth = 4 * q + 1; c.beginPath(); c.arc(X, Y, R0 * 0.8, 0, 7); c.stroke(); c.restore(); return;
    }
    if (f.id === 'bear' && f.mvId[0] === 'L' && f.mvId !== 'L3') return;
    c.save(); c.translate(f.x, -f.y - (f.mvId === 'A' ? 50 : 78)); c.scale(f.face, 1); c.globalAlpha = 0.85 * (1 - k * 0.8); c.globalCompositeOperation = 'lighter';
    const up = f.mvId === 'H' || f.mvId === 'L2', air = f.mvId === 'A', a0 = up ? 0.9 : air ? -0.15 : -1.2, a1 = up ? -1.1 : air ? 1.25 : 0.75, e = a0 + (a1 - a0) * Math.min(1, k * 1.7);
    c.fillStyle = COL[f.id]; c.beginPath(); c.arc(0, 0, R, a0, e, up); c.arc(-R * 0.17, 0, R * 0.86, e, a0, !up); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, a0 + (e - a0) * 0.35, e, up); c.stroke(); c.restore();
  }

  /* ---------- Lukis ---------- */
  const F = (s) => `400 ${s}px "Lilita One",system-ui,sans-serif`;
  function label(t, x, y, s, col, al = 'center') { c.font = F(s); c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, s * 0.2); c.strokeStyle = '#14202e'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }
  function camera() { // ikut tick (bukan ikut skrin), jadi rasa sama di 60Hz & 120Hz
    const [a, b] = g.f, sep = Math.abs(a.x - b.x), maxS = port ? VW / 440 : Math.min(VH / (mode === 'two' && VH < 600 ? 470 : 375), VW / 640), want = Math.min(maxS, VW / (sep + (port ? 230 : 520)));
    if (mode !== 'menu' && !calm && (g.phase === 'ko' || g.phase === 'over')) { // K.O.: rapat ke pukulan terakhir, lepas tu ke pemenang
      const w = g.f[g.winner], q = g.pt >= 48 && w, big = q ? Math.min(1, 175 / w.d.h) : Math.min(1, 190 / Math.max(a.d.h, b.d.h)), S1 = Math.max(want, maxS * (q ? (port ? 1.5 : 1.3) : port ? 1.3 : 1.22) * big), X = q ? w.x + (quote && !port ? (w.x < W / 2 ? 1 : -1) * VW * 0.2 / S1 : 0) : (a.x + b.x) / 2;
      cam.s += (S1 - cam.s) * (q ? 0.06 : 0.13); cam.x += (X - cam.x) * 0.1; cam.y += (0 - cam.y) * 0.1; return;
    }
    cam.s += (want - cam.s) * 0.08; cam.x += ((a.x + b.x) / 2 - cam.x) * 0.14;
    const hi = Math.max(0, Math.max(a.y, b.y) - (port ? 200 : 40)) * 0.75; cam.y += (hi - cam.y) * 0.15;
  }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = stage.im || STAGES.forest.im, sky = stage.sky.join(); c.fillStyle = `rgb(${sky})`; c.fillRect(0, 0, VW, VH); if (!g || !bg) return;
    const [a, b] = g.f, s = Math.max(cam.s, VW / W) * (1 + (calm ? 0 : zoom)), half = VW / 2 / s;
    const cx = Math.max(half, Math.min(W - half, cam.x));
    const FY = floorY + cam.y * s;
    const sk = calm ? 0 : shake, qx = (Math.random() - 0.5) * sk, qy = (Math.random() - 0.5) * sk;
    c.save(); c.translate(VW / 2 + qx, FY + qy); c.scale(s, s); c.translate(-cx, 0);
    const bs = (W + 28) / bg.width, par = (cx - W / 2) * 0.2, gy = (EDGE - FLOOR) * bs; // latar bergerak lebih perlahan dari lantai (parallax)
    c.drawImage(bg, 0, 0, bg.width, EDGE, -14 + par, -FLOOR * bs, W + 28, EDGE * bs + 1);
    c.drawImage(bg, 0, EDGE, bg.width, bg.height - EDGE, -14, gy, W + 28, 640 - gy);
    ambient(0); c.restore();
    // sambung langit bila skrin portrait lebih tinggi dari gambar
    const top = FY - FLOOR * bs * s; if (top > -70) { const gr = c.createLinearGradient(0, Math.max(0, top), 0, top + 90); gr.addColorStop(0, `rgb(${sky})`); gr.addColorStop(1, `rgba(${sky},0)`); c.fillStyle = gr; c.fillRect(0, 0, VW, top + 90); }
    const dk = dark * 0.72; if (dk > 0.01) { c.fillStyle = `rgba(8,6,20,${dk})`; c.fillRect(0, 0, VW, VH); }
    c.save(); c.translate(VW / 2 + qx, FY + qy); c.scale(s, s); c.translate(-cx, 0);
    if (mode !== 'menu') for (const f of g.f) { const k = Math.max(0.35, 1 - f.y / 330); c.fillStyle = `rgba(5,14,12,${0.42 * k})`; c.beginPath(); c.ellipse(f.x, 5, (f.d.w + (f.st === 'down' ? 44 : 24)) * k, 13 * k, 0, 0, 7); c.fill(); }
    for (const r of rings) if (r.f) ring(r);
    for (const h of ghosts) drawSprite(h.h, (spr[h.h][h.n] || {}).g, h.x, -h.y, h.f, h.p, SC[h.h], Math.max(0, h.l));
    // yang tengah menyerang dilukis di depan
    const front = b.st === 'atk' && a.st !== 'atk' ? 1 : 0; if (mode !== 'menu') { drawF(1 - front); drawF(front); } ambient(1);
    for (const k of stuck) { c.globalAlpha = Math.min(1, k.l * 2); arrow(k.x, 14, k.vx, k.vy, k.big ? 1.5 : 0.75); } c.globalAlpha = 1;
    for (const k of g.pr) if (!k.delay && (k.mg || k.vine)) {
      c.save();
      if (k.zap) { const kc = k.lava ? COL.boss : k.vine ? COL.healer : COL.mage, q = 1 - k.warn / (k.lava ? 27 : k.vine ? (k.big ? 30 : 15) : 20); c.strokeStyle = kc; c.globalAlpha = 0.35 + 0.65 * q; c.lineWidth = 4; const R0 = (k.big ? 88 : 62) * (1.5 - 0.5 * q); c.beginPath(); c.ellipse(k.x, 3, R0, R0 * 0.22, 0, 0, 7); c.stroke(); c.fillStyle = kc; c.globalAlpha = 0.28 * q; c.fill(); }
      else { const R0 = (k.home ? 34 : 24) * (1 + Math.sin(T * 0.4) * 0.08); c.globalCompositeOperation = 'lighter'; glow(k.x, -k.y, R0 * 1.7, COL.mage); c.globalCompositeOperation = 'source-over'; const gr = c.createRadialGradient(k.x - R0 * 0.2, -k.y - R0 * 0.2, 1, k.x, -k.y, R0 * 0.62); gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, '#a8ecff'); gr.addColorStop(1, '#2a8fe0'); c.fillStyle = gr; c.beginPath(); c.arc(k.x, -k.y, R0 * 0.62, 0, 7); c.fill();
        c.strokeStyle = '#e6fbff'; c.lineWidth = 2.5; for (const s of [0, 2.1, 4.2]) { c.beginPath(); c.arc(k.x, -k.y, R0 * 0.85, T * 0.14 + s, T * 0.14 + s + 1.1); c.stroke(); } }
      c.restore();
    }
    for (const b of bolts) if (b.vine) { // akar menjalar naik; besar = bunga gergasi mengatup
      const up = Math.min(1, (1 - b.l) * 5 + 0.25), h = (b.big ? 175 : 125) * up, al = Math.min(1, b.l * 2.2); c.save(); c.globalAlpha = Math.max(0, al); c.translate(b.x, 4); c.lineCap = 'round';
      for (const s of b.big ? [-1.5, -0.8, 0.8, 1.5] : [-0.8, 0, 0.8]) { for (const [wd, col] of [[b.big ? 17 : 13, '#1f3d16'], [b.big ? 10 : 7, '#57a946']]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(s * 20, 0); c.bezierCurveTo(s * 62, -h * 0.35, s * -14, -h * 0.65, s * 24, -h * (1 - Math.abs(s) * 0.14)); c.stroke(); } }
      if (b.big) { c.translate(0, -78); const o = 0.35 + 0.65 * Math.min(1, (1 - b.l) * 3); for (let n = 0; n < 9; n++) { c.save(); c.rotate(n / 9 * 6.28); c.scale(up, up * o); c.fillStyle = n % 2 ? '#ff9ec7' : '#ffc4dd'; c.strokeStyle = '#7a2348'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-46, -40, -30, -112, 0, -118); c.bezierCurveTo(30, -112, 46, -40, 0, 0); c.globalAlpha = al * 0.86; c.fill(); c.stroke(); c.restore(); } c.globalCompositeOperation = 'lighter'; glow(0, 0, 70 * up, '#ffe07a'); }
      c.restore();
    } else if (b.lava) { // tiang lava
      const h = (b.big ? 330 : 230) * Math.sin(Math.min(1, (1.25 - b.l) * 1.6) * 1.57), w = (b.big ? 46 : 30) * (0.4 + b.l * 0.6), gr = c.createLinearGradient(0, 0, 0, -h); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.35, '#ffb13d'); gr.addColorStop(1, '#ff4a1e00');
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, b.l); c.fillStyle = gr; c.beginPath(); c.moveTo(b.x - w, 0); c.quadraticCurveTo(b.x - w * 0.5, -h * 0.6, b.x - w * 0.7, -h); c.lineTo(b.x + w * 0.7, -h); c.quadraticCurveTo(b.x + w * 0.5, -h * 0.6, b.x + w, 0); c.fill(); c.restore();
    } else { c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; for (const [w, col, al] of [[b.big ? 34 : 18, COL.mage, 0.4], [b.big ? 13 : 7, '#e6fbff', 1]]) { c.globalAlpha = Math.max(0, b.l) * al; c.strokeStyle = col; c.lineWidth = w * b.l; c.beginPath(); b.pt.forEach(([x, y], n) => c[n ? 'lineTo' : 'moveTo'](b.x + x, -y)); c.stroke(); } c.restore(); }
    for (const k of g.pr) if (k.trail) { c.globalAlpha = Math.min(1, (170 - k.age) / 30); flame(k.x, 4, Math.min(1, k.age / 8) * 1.15, k.x); flame(k.x + 13, 6, Math.min(1, k.age / 8) * 0.75, k.x + 2); c.globalAlpha = 1; }
    for (const k of g.pr) if (k.wave) { // gelombang api
      const fade = Math.min(1, (90 - k.age) / 15); c.save(); c.translate(k.x, 0); c.scale(Math.sign(k.vx), 1); c.globalAlpha = Math.max(0, fade);
      for (const [col, m] of [['#e8401e', 1], ['#ffb13d', 0.68], ['#fff3c4', 0.34]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-62 * m, 4); for (let n = 0; n < 4; n++) { const X = (-46 + n * 26) * m, H0 = (34 + n * 15 + Math.sin(T * 0.7 + n * 1.7) * 9) * m; c.quadraticCurveTo(X - 6 * m, -H0 * 0.4, X + 5 * m, -H0); c.quadraticCurveTo(X + 9 * m, -H0 * 0.4, X + 14 * m, -8 * m); } c.lineTo(50 * m, 4); c.closePath(); c.fill(); }
      c.restore();
    }
    for (const k of g.pr) if (k.rock) {
      c.save(); c.translate(k.x, -k.y); c.globalCompositeOperation = 'lighter'; glow(0, 0, 58, '#ff7a2e'); c.globalCompositeOperation = 'source-over'; c.rotate(T * 0.13 * (Math.sign(k.vx) || 1)); c.fillStyle = '#3a3440'; c.strokeStyle = '#16121a'; c.lineWidth = 5; c.beginPath(); for (let n = 0; n < 8; n++) { const R = 33 + (n * 7 % 5) * 1.6, an = n * Math.PI / 4; c.lineTo(Math.cos(an) * R, Math.sin(an) * R); } c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#ffa32e'; c.lineWidth = 4.5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const an of [0.3, 2.3, 4.4]) { c.moveTo(0, 0); c.lineTo(Math.cos(an) * 14, Math.sin(an) * 14); c.lineTo(Math.cos(an + 0.35) * 29, Math.sin(an + 0.35) * 29); } c.stroke(); c.restore();
    }
    for (const k of g.pr) if (!k.delay && (k.mine || k.turret || k.flower || k.bomb || k.bullet || k.rocket)) prop(k);
    for (const k of g.pr) if (!k.delay && !k.mg && !k.wave && !k.rock && !k.mine && !k.turret && !k.bomb && !k.bullet && !k.rocket && !k.trail && !k.flower && !k.vine) {
      const s = k.big ? 1.7 : k.pow ? 1.3 : 0.8, n = Math.hypot(k.vx, k.vy), L = k.rain ? 90 : k.pow ? 150 : 50; c.save(); c.globalCompositeOperation = 'lighter';
      const gr = c.createLinearGradient(k.x, -k.y, k.x - k.vx / n * L, -(k.y - k.vy / n * L)); gr.addColorStop(0, COL.archer); gr.addColorStop(1, '#9be35a00'); c.strokeStyle = gr; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(k.x, -k.y); c.lineTo(k.x - k.vx / n * L, -(k.y - k.vy / n * L)); c.stroke(); c.restore();
      arrow(k.x, k.y, k.vx, k.vy, s);
    }
    for (const r of rings) if (!r.f) ring(r);
    for (const p of parts) {
      c.globalAlpha = Math.max(0, Math.min(1, p.l)); c.fillStyle = p.col;
      if (p.k === 0) { c.save(); c.translate(p.x, -p.y); c.rotate(Math.atan2(-p.vy, p.vx)); const L = p.r * (1.5 + Math.hypot(p.vx, p.vy) * 0.35); c.fillRect(-L, -p.r * 0.35, L * 2, p.r * 0.7); c.restore(); }
      else if (p.k === 1) { c.globalAlpha *= 0.42; c.beginPath(); c.arc(p.x, -p.y, p.r * (1.6 - p.l), 0, 7); c.fill(); }
      else if (p.k === 4) { c.save(); c.translate(p.x, -p.y); c.rotate(p.a + p.l * 4); c.beginPath(); c.moveTo(-p.r, 0); c.quadraticCurveTo(0, -p.r * 0.8, p.r, 0); c.quadraticCurveTo(0, p.r * 0.8, -p.r, 0); c.fill(); c.restore(); }
      else if (p.k === 3) { c.save(); c.translate(p.x, -p.y); c.rotate(p.a + p.l * 6); c.strokeStyle = '#16121a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-p.r, -p.r * 0.6); c.lineTo(p.r * 0.7, -p.r); c.lineTo(p.r, p.r * 0.5); c.lineTo(-p.r * 0.4, p.r); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      else { c.save(); c.translate(p.x, -p.y); c.rotate(p.a); for (const [col, m] of [[p.col, 1], ['#fff', 0.6]]) { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 16; k++) { const R = p.r * m * (k % 2 ? 0.32 : k % 4 ? 0.7 : 1.15) * (0.55 + p.l * 0.6), an = k * Math.PI / 8; c.lineTo(Math.cos(an) * R, Math.sin(an) * R); } c.fill(); } c.restore(); }
    }
    c.globalAlpha = 1;
    for (const t of texts) { c.globalAlpha = Math.min(1, t.l * 2); label(t.t, t.x, -t.y - (1 - t.l) * 34, t.s * (1 + Math.max(0, t.l - 0.85) * 3), t.col); } c.globalAlpha = 1;
    c.restore();
    if (flash > 0.02) { c.fillStyle = `rgba(255,250,230,${calm ? flash * 0.25 : flash * 0.75})`; c.fillRect(0, 0, VW, VH); }
    if (mode !== 'menu') { if (g.phase === 'ko' && g.pt < 32 && !calm) focusLines(); hud(); if (quote && g.phase === 'ko' && g.pt > 72) bubble(); }
    if (trans) { // iris tutup-buka antara pusingan
      const q = trans.n < 18 ? 1 - trans.n / 17 : (trans.n - 18) / 17, R = Math.hypot(VW, VH) * 0.62 * Math.max(0, q); c.fillStyle = '#120a12'; c.beginPath(); c.rect(0, 0, VW, VH); c.arc(VW / 2, floorY - 80, R, 0, 6.2832, true); c.fill('evenodd');
    }
  }
  // Garisan fokus gaya komik masa slow motion K.O.
  function focusLines() {
    const x = VW / 2, y = floorY - 90, R = Math.hypot(VW, VH), al = Math.min(1, (32 - g.pt) / 10); c.save(); c.globalAlpha = 0.5 * al; c.fillStyle = '#fff3c4'; const z = Math.floor(T / 4);
    for (let n = 0; n < 34; n++) { const an = n / 34 * 6.283 + rnd(n + z) * 0.12, w = 0.006 + rnd(n * 3 + z) * 0.016, r0 = Math.min(VW, VH) * (0.44 + rnd(n * 7 + z) * 0.2); c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an - w) * R, y + Math.sin(an - w) * R); c.lineTo(x + Math.cos(an + w) * R, y + Math.sin(an + w) * R); c.fill(); }
    c.restore();
  }
  function bubble() { // belon kata pemenang
    const f = g.f[quote.i], s = Math.max(cam.s, VW / W), half = VW / 2 / s, sx = VW / 2 + (f.x - Math.max(half, Math.min(W - half, cam.x))) * s, k = Math.min(1, (g.pt - 72) / 9), z = k < 1 ? 0.4 + 0.6 * k + Math.sin(k * 3.14) * 0.14 : 1, fs = port ? 21 : 20, mw = Math.min(port ? 300 : 270, VW - 60);
    c.font = F(fs); const ln = []; let cur = ''; for (const w of quote.t.split(' ')) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > mw - 40) { ln.push(cur); cur = w; } else cur = t; } ln.push(cur);
    const h = ln.length * fs * 1.25 + 42, head = floorY - f.d.h * s, side = sx < VW / 2 ? 1 : -1, bw = Math.max(...ln.map(t => c.measureText(t).width), 120) + 40;
    const X = port ? VW / 2 : Math.max(bw / 2 + 14 + safeL, Math.min(VW - bw / 2 - 14 - safeR, sx + side * (bw / 2 + f.d.h * 0.62 * s))), Y = port ? Math.max(safeT + 128 + h / 2, head - h / 2 - 34) : Math.max(safeT + 104 + h / 2, floorY - 95 * s), tx = port ? Math.max(X - bw / 2 + 34, Math.min(X + bw / 2 - 34, sx)) : X - side * bw / 2;
    c.save(); c.translate(X, Y); c.scale(z, z); c.globalAlpha = k;
    const path = g0 => { c.beginPath(); c.roundRect(-bw / 2 - g0, -h / 2 - g0, bw + g0 * 2, h + g0 * 2, 18 + g0); c.fill(); c.beginPath(); if (port) { c.moveTo(tx - X - 13 - g0, h / 2 - 2); c.lineTo(tx - X, h / 2 + 20 + g0 * 1.6); c.lineTo(tx - X + 13 + g0, h / 2 - 2); } else { c.moveTo(tx - X + side * 2, -13 - g0); c.lineTo(tx - X - side * (20 + g0 * 1.6), 0); c.lineTo(tx - X + side * 2, 13 + g0); } c.fill(); };
    c.fillStyle = '#2a1608'; path(5); c.fillStyle = COL[quote.h]; path(2.5); c.fillStyle = '#fff6e0'; path(0);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = F(15); c.fillStyle = META[quote.h].cutBg; c.fillText(HEROES[quote.h].name, 0, -h / 2 + 18); c.font = F(fs); c.fillStyle = '#2a1608'; ln.forEach((t, i) => c.fillText(t, 0, -h / 2 + 32 + fs * 1.25 * (i + 0.5))); c.restore();
  }
  function glow(x, y, r, col) { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, col + '00'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // Suasana setiap gelanggang: kunang-kunang, debu pasir, salji, bara. Tiada state, kedudukan dikira dari masa. near = depan hero.
  const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, wrap = (v, m) => ((v % m) + m) % m;
  function ambient(near) {
    if (calm) return; const k = stage === STAGES.forest ? 'f' : stage === STAGES.desert ? 'd' : stage === STAGES.snow ? 's' : 'v', N = { f: near ? 5 : 15, d: near ? 7 : 12, s: near ? 14 : 42, v: near ? 8 : 24 }[k]; c.save();
    for (let i = 0; i < N; i++) {
      const n = i + near * 100, a = rnd(n), b = rnd(n + 0.37), d = rnd(n + 0.71), z = near ? 1.6 : 0.6 + d * 0.6;
      if (k === 'f') { const X = a * W + Math.sin(T * 0.008 * (0.6 + d) + n) * 70, Y = 40 + b * 260 + Math.sin(T * 0.013 + n * 2) * 26, g0 = Math.max(0, Math.sin(T * 0.03 * (0.6 + d) + n * 3)); c.globalCompositeOperation = 'lighter'; c.globalAlpha = g0 * 0.85; glow(X, -Y, 13 * z, '#d8ff6a'); c.fillStyle = '#fbffd8'; c.beginPath(); c.arc(X, -Y, 1.9 * z, 0, 7); c.fill(); }
      else if (k === 'd') { const X = wrap(a * W + T * (2.2 + d * 2.6) * z, W + 160) - 80, Y = near ? 6 + b * 46 : 10 + b * 190 + Math.sin(T * 0.02 + n) * 9, L = (34 + d * 46) * z, gr = c.createLinearGradient(X - L, 0, X, 0); gr.addColorStop(0, '#ffe2a800'); gr.addColorStop(1, '#ffe2a8'); c.globalAlpha = near ? 0.34 : 0.4; c.strokeStyle = gr; c.lineWidth = 2 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(X - L, -Y); c.quadraticCurveTo(X - L / 2, -Y - 5, X, -Y); c.stroke(); }
      else if (k === 's') { const Y = 520 - wrap(b * 560 + T * (0.8 + d * 0.9) * z, 560), X = wrap(a * W + Math.sin(T * 0.012 + n) * 34 - T * 0.35 * z, W); c.globalAlpha = near ? 0.8 : 0.85; c.fillStyle = '#fff'; c.beginPath(); c.arc(X, -Y, (1.6 + d * 1.7) * z, 0, 7); c.fill(); }
      else { const q = wrap(b + T * (0.0022 + d * 0.0026), 1), X = a * W + Math.sin(T * 0.02 + n * 2) * 26, Y = q * 430; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.sin(q * 3.14) * 0.9; glow(X, -Y, 11 * z, '#ff6a2e'); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(X, -Y, 1.8 * z, 0, 7); c.fill(); }
    }
    c.restore();
  }
  function flame(x, y, s, n) { c.save(); c.translate(x, y); for (const [col, m] of [['#e8401e', 1], ['#ffb13d', 0.66], ['#fff3c4', 0.33]]) { const h = (44 + Math.sin(T * 0.45 + n * 2.1) * 7) * s * m, w = 15 * s * m; c.fillStyle = col; c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(w * 0.5, -h * 0.55, w * 1.3, -h * 0.35, w * 0.9, -w * 0.3); c.quadraticCurveTo(0, w * 0.55, -w * 0.9, -w * 0.3); c.bezierCurveTo(-w * 1.3, -h * 0.4, -w * 0.3, -h * 0.5, 0, -h); c.fill(); } c.restore(); }
  // Barang Pip. w = lebar dalam unit gelanggang; (ax, ay) = titik pegang 0..1
  function pic(n, w, ax, ay) { const i = props[n]; if (!i) return; const h = w * i.height / i.width; c.drawImage(i, -w * ax, -h * ay, w, h); }
  function prop(k) {
    c.save();
    if (k.mine) {
      const on = k.age > k.arm, bl = on && k.age % 30 < 9, q = Math.min(1, k.age / k.fly); c.translate(k.sx + (k.x - k.sx) * q, 3 - (90 * (1 - q) + Math.sin(q * 3.14) * 70)); if (q < 1) c.rotate(k.age * 0.5); else if (k.age < k.fly + 7) c.scale(1 + (k.fly + 7 - k.age) * 0.04, 1 - (k.fly + 7 - k.age) * 0.05);
      pic('mine', 66, 0.5, q < 1 ? 0.5 : 1); if (bl) { c.globalCompositeOperation = 'lighter'; glow(0, -31, 34, '#ff4a2e'); }
    } else if (k.flower) { // bunga perawat
      const up = Math.min(1, k.age / 14), end = k.age > 270 && k.age % 12 < 5, sw = Math.sin(T * 0.07) * 0.06; c.translate(k.x, 4); c.scale(up, up); c.rotate(sw); if (end) c.globalAlpha = 0.5; c.lineCap = c.lineJoin = 'round';
      for (const [wd, col] of [[11, '#1f3d16'], [6, '#57a946']]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-7, -26, 0, -50); c.stroke(); }
      c.strokeStyle = '#1f3d16'; c.lineWidth = 3; c.fillStyle = '#6cc45a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(s * 14, -30, s * 31, -20); c.quadraticCurveTo(s * 18, -6, 0, -12); c.fill(); c.stroke(); }
      c.globalCompositeOperation = 'lighter'; glow(0, -62, 46 + Math.sin(T * 0.15) * 6, '#7fe57a'); c.globalCompositeOperation = 'source-over'; c.translate(0, -60); c.strokeStyle = '#7a2348'; for (let n = 0; n < 6; n++) { c.save(); c.rotate(n / 6 * 6.28 + 0.3); c.fillStyle = n % 2 ? '#ff9ec7' : '#ffc4dd'; c.beginPath(); c.ellipse(0, -16, 9.5, 14, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#ffd257'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.strokeStyle = '#8a4d0c'; c.stroke();
    } else if (k.turret) {
      const rec = Math.max(0, 1 - ((k.age - 24 + 38) % 38) / 8) * (k.age > 24 ? 6 : 0), up = Math.min(1, k.age / 10); c.translate(k.x - k.dir * rec, 3); c.scale(k.dir, up); if (k.age > 360 && k.age % 12 < 5) c.globalAlpha = 0.5; pic('turret', 98, 0.44, 1);
    } else if (k.bomb) { c.translate(k.x, -k.y); c.rotate(T * 0.12); pic('bomb', 42, 0.5, 0.62); c.globalCompositeOperation = 'lighter'; glow(16, -26, 16, '#ffb13d'); }
    else if (k.bullet) {
      c.translate(k.x, -k.y); c.scale(Math.sign(k.vx), 1); c.globalCompositeOperation = 'lighter'; const t = c.createLinearGradient(-46, 0, 8, 0); t.addColorStop(0, '#ffb13d00'); t.addColorStop(1, '#ffe07a'); c.fillStyle = t; c.beginPath(); c.moveTo(-46, 0); c.lineTo(4, -6); c.arc(4, 0, 6, -1.57, 1.57); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(4, 0, 3.5, 0, 7); c.fill();
    } else { // roket
      c.translate(k.x, -k.y + Math.sin(T * 0.5) * 2); c.scale(Math.sign(k.vx), 1); c.globalCompositeOperation = 'lighter'; glow(-100, 0, 85, '#ff7a2e'); for (const [col, z] of [['#ff7a2e', 1], ['#ffe07a', 0.6]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-84, -20 * z); c.quadraticCurveTo(-122, -14 * z, (-160 - Math.random() * 40) * (0.65 + 0.35 * z), 0); c.quadraticCurveTo(-122, 14 * z, -84, 20 * z); c.fill(); } c.globalCompositeOperation = 'source-over'; pic('rocket', 190, 0.5, 0.5);
    }
    c.restore();
  }
  function arrow(x, y, vx, vy, s) { if (!arrowIm) return; c.save(); c.translate(x, -y); c.rotate(Math.atan2(-vy, vx)); c.drawImage(arrowIm, -49 * s, -20 * s, 98 * s, 40 * s); c.restore(); }
  function ring(r) { c.globalAlpha = Math.max(0, r.l); c.strokeStyle = r.col; c.lineWidth = 9 * r.l + 1; c.beginPath(); c.ellipse(r.x, -r.y, Math.max(1, r.r), Math.max(1, r.r * (r.f ? 0.2 : 1)), 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  // Bar condong berbingkai emas. right = penuh dari tengah ke kanan.
  function slant(x, y, w, h, d) { const k = h * 0.55 * d; c.beginPath(); c.moveTo(x + Math.max(0, k), y); c.lineTo(x + w + Math.min(0, k), y); c.lineTo(x + w - Math.max(0, k), y + h); c.lineTo(x - Math.min(0, k), y + h); c.closePath(); }
  function bar(x, y, w, h, k, k2, col, right, trim) {
    const d = right ? 1 : -1; if (trim) { slant(x - 5, y - 4, w + 10, h + 8, d); c.fillStyle = '#2a1608'; c.fill(); slant(x - 3.5, y - 2.5, w + 7, h + 5, d); const t = c.createLinearGradient(0, y - 3, 0, y + h + 3); t.addColorStop(0, '#ffe48a'); t.addColorStop(0.5, '#d18a1f'); t.addColorStop(1, '#8a4d0c'); c.fillStyle = t; c.fill(); }
    else { slant(x - 2, y - 2, w + 4, h + 4, d); c.fillStyle = '#2a1608'; c.fill(); }
    c.save(); slant(x, y, w, h, d); c.clip(); c.fillStyle = '#2b1420'; c.fillRect(x, y, w, h);
    const p = (v, cl) => { c.fillStyle = cl; c.fillRect(right ? x : x + w * (1 - v), y, w * v, h); }; if (k2 > k) p(k2, '#fff3c4'); p(k, col);
    c.fillStyle = '#ffffff3d'; c.fillRect(x, y + h * 0.12, w, h * 0.26); c.fillStyle = '#00000030'; c.fillRect(x, y + h * 0.72, w, h * 0.28); c.restore();
  }
  function hud() {
    const L = 12 + safeL, R = VW - 12 - safeR, y = 14 + safeT, mid = (L + R) / 2, ps = port ? 50 : 54, gap = 30, w = mid - gap - L - ps - 8;
    g.f.forEach((f, i) => {
      const k = f.hp / f.d.hp, hx = i ? mid + gap : L + ps + 8, px = i ? R - ps : L, low = k < 0.25 && T % 30 < 15, boss = f.d.boss;
      bar(hx, y + 1, w, 18, k, lag[i], low ? '#ff8a5c' : i ? '#e2452f' : '#5cc75f', !!i, 1);
      bar(i ? hx + 7 : hx + w * 0.3 - 7, y + 28, w * 0.7, boss ? 9 : 5, boss ? Math.max(0, f.poise / f.d.poise) : f.guard / 100, 0, boss ? '#ffb13d' : f.guard < 35 ? '#ff6b4a' : '#7cc8f0', !!i);
      // potret berbingkai emas
      c.fillStyle = '#2a1608'; c.beginPath(); c.roundRect(px - 5, y - 6, ps + 10, ps + 10, 14); c.fill(); const t = c.createLinearGradient(0, y - 4, 0, y + ps + 4); t.addColorStop(0, '#ffe48a'); t.addColorStop(0.5, '#d18a1f'); t.addColorStop(1, '#8a4d0c'); c.fillStyle = t; c.beginPath(); c.roundRect(px - 3, y - 4, ps + 6, ps + 6, 12); c.fill();
      if (face[f.id]) { c.save(); c.beginPath(); c.roundRect(px, y - 1, ps, ps, 9); c.clip(); if (i) { c.translate(px * 2 + ps, 0); c.scale(-1, 1); } c.drawImage(face[f.id], px, y - 1, ps, ps); c.restore(); }
      label(f.d.name, i ? hx + w : hx, y + 47, 16, '#fff8e6', i ? 'right' : 'left');
      for (let n = 0; n < 2; n++) if (!g.training && g.need > 1) { const X = i ? hx + 10 + n * 19 : hx + w - 10 - n * 19, Y = y + 47; c.save(); c.translate(X, Y); c.rotate(Math.PI / 4); c.fillStyle = '#2a1608'; c.fillRect(-7.5, -7.5, 15, 15); c.fillStyle = '#d18a1f'; c.fillRect(-6, -6, 12, 12); c.fillStyle = g.wins[i] > n ? '#ffe48a' : '#3a2413'; c.fillRect(-4, -4, 8, 8); c.restore(); }
      const mw = Math.min(160, w + ps * 0.5), W2 = mw / 2 - 4, my = y + ps + 13; // bar special, dua petak
      for (let n = 0; n < 2; n++) { const q = Math.max(0, Math.min(1, (f.meter - n * 50) / 50)); bar(i ? R - (n + 1) * W2 - n * 6 : L + n * (W2 + 6), my, W2, 7, q, 0, f.meter >= 100 ? (T % 10 < 5 ? '#ffd257' : '#fff3c4') : q >= 1 ? '#b98bff' : '#7a55bd', !i); }
    });
    // medal masa
    const red = g.time < 600 && !g.training, my = y + 13; c.fillStyle = '#2a1608'; c.beginPath(); c.arc(mid, my, 27, 0, 7); c.fill(); const t = c.createLinearGradient(0, my - 25, 0, my + 25); t.addColorStop(0, '#ffe48a'); t.addColorStop(0.5, '#d18a1f'); t.addColorStop(1, '#8a4d0c'); c.fillStyle = t; c.beginPath(); c.arc(mid, my, 25, 0, 7); c.fill(); c.fillStyle = red ? '#6b1a12' : '#2c1a10'; c.beginPath(); c.arc(mid, my, 20, 0, 7); c.fill();
    label(g.training ? '∞' : String(Math.max(0, Math.ceil(g.time / 60))), mid, my + 1, 24, red ? '#ff8a5c' : '#fff8e6');
    if (combo) { const X = combo.i ? R - 6 : L + 6, Y = safeT + (port ? (mode === 'tut' ? 285 : g.training ? 232 : 150) : 118), al = combo.i ? 'right' : 'left'; c.globalAlpha = Math.min(1, combo.l / 15); label(combo.n + ' HIT', X, Y, 34 + combo.p * 16, COL[g.ids[combo.i]], al); label(combo.dmg + ' damage', X, Y + 30, 16, '#fff8e6', al); c.globalAlpha = 1; }
    if (cut) { const k = Math.min(1, (40 - cut.n) / 7), i = cut.i, id = g.ids[i], Y = VH * (port ? 0.3 : 0.42), h = port ? 120 : 130, im = spr[id].cast; c.save(); c.beginPath(); c.moveTo(0, Y - h / 2 + 14); c.lineTo(VW, Y - h / 2 - 14); c.lineTo(VW, Y + h / 2 - 14); c.lineTo(0, Y + h / 2 + 14); c.clip(); c.fillStyle = META[id].cutBg; c.fillRect(0, 0, VW, VH); c.fillStyle = '#ffffff22'; for (let n = 0; n < 9; n++) c.fillRect(((n * 137 + T * 34) % (VW + 200)) - 200, Y - 58 + n * 14, 190, 3); const X = i ? VW * 0.72 + (1 - k) * 250 : VW * 0.28 - (1 - k) * 250; drawSprite(id, im && im.n, X, Y + META[id].cutY, i ? -1 : 1, { r: 0, sx: 1, sy: 1 }, 0.98, 1); c.restore(); label(META[id].ult, i ? VW * 0.34 - k * 6 : VW * 0.66 + k * 6, Y, port ? 25 : 38, '#fff8e6'); }
    if (banner) { const k = (banner.m - banner.n) / 7, z = k < 1 ? 2.2 - 1.2 * k : 1; c.globalAlpha = Math.min(1, k + 0.2, banner.n / 10); c.font = F(100); const fit = Math.min(port ? 84 : 58, 100 * (VW * 0.82) / c.measureText(banner.t).width); label(banner.t, VW / 2, floorY - (port ? 235 : VH * 0.47), fit * z, banner.col); c.globalAlpha = 1; }
  }

  /* ---------- Gelung utama: 60 langkah sesaat, tak kira skrin 60Hz ke 120Hz ---------- */
  function fx() {
    T++; camera(); shake = shake < 0.5 ? 0 : shake * 0.86; zoom *= 0.88; flash *= 0.82; const ult = cut || g.f.some(f => f.st === 'atk' && f.mv.ulti && (f.t < f.mv.s + f.mv.a || f.seqT)); dark += ((ult ? 1 : g.phase === 'ko' && mode !== 'menu' && g.pt < 40 ? 0.85 : 0) - dark) * 0.12;
    if (cut && --cut.n <= 0) cut = null; if (banner && --banner.n <= 0) banner = null; if (combo) { combo.p *= 0.8; if (g.f[1 - combo.i].combo === 0 && --combo.l <= 0) combo = null; }
    vis.forEach(v => { if (v.fl > 0) v.fl--; v.sq = (v.sq || 0) * 0.82; }); g.f.forEach((f, i) => { const k = f.hp / f.d.hp; if (lag[i] < k) lag[i] = k; else if (f.combo === 0) lag[i] += (k - lag[i]) * 0.09; });
    const slow = g.stop > 0 ? 0.35 : 1;
    parts = parts.filter(p => { p.x += p.vx * slow; p.y += p.vy * slow; p.vx *= 0.93; if (p.k === 0) p.vy -= 0.35 * slow; else if (p.k === 3) p.vy -= 0.75 * slow; else if (p.k === 4) p.vy -= 0.16 * slow; if (p.y < 0) p.y = 0; return (p.l -= p.d * (p.k === 2 ? 1 : slow)) > 0; });
    rings = rings.filter(r => { r.r += r.v; return (r.l -= 0.065) > 0 && r.r > 0; }); texts = texts.filter(t => (t.l -= 0.02) > 0); stuck = stuck.filter(k => (k.l -= 0.018) > 0); bolts = bolts.filter(b => (b.l -= 0.075) > 0); if (T % 3 === 0) for (const k of g.pr) if (k.mg && !k.zap && !k.delay) parts.push({ x: k.x, y: k.y, vx: -k.vx * 0.2, vy: 1, l: 0.8, d: 0.045, r: 3, col: COL.mage, k: 0 }); ghosts = ghosts.filter(h => (h.l -= 0.055) > 0);
  }
  const bot = i => { if (tMode === 1) { g.f[i].autoBlock = true; return { x: 0 }; } g.f[i].autoBlock = false; return tMode === 0 ? { x: 0 } : ai.think(g, i); };
  let slowAcc = 0;
  function tick() {
    if (mode === 'two' && port) return; // tunggu phone dipusingkan
    fx(); if (mode === 'menu') { g.f.forEach(f => { f.t++; }); return; } if (!$('over').classList.contains('hidden') || (tut && tut.end)) { g.f.forEach(f => f.t++); return; }
    if (trans) { if (++trans.n === 18) trans.go(); if (trans.n >= 36) trans = null; else if (trans.n < 18) return; }
    // K.O. jadi slow motion
    if (g.phase === 'ko' && g.pt < 32) { slowAcc += 0.3; if (slowAcc < 1) return; slowAcc -= 1; }
    if (arc && mode === 'arcade' && g.phase === 'fight') arc.t++;
    const me = readIn(); g.step([me, tut ? tutTick() : mode === 'train' ? bot(1) : mode === 'two' ? P2.read(['ArrowLeft'], ['ArrowRight']) : ai.think(g, 1)]); if (quote && g.pt === 61 && (g.winner === 0 || mode === 'two')) S.win(); const ev = tut && g.ev.slice(); events(); if (tut) tutSee(ev);
    P1.bar(g.f[0].meter); if (mode === 'two') P2.bar(g.f[1].meter);
  }
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(80, now - last || 16); if (last && now - last > 1200 && mode !== 'menu' && !paused) note('Tersekat ' + ((now - last) / 1000).toFixed(1) + 's'); last = now; if (!ready) return;
    try { step1(dt); } catch (e) { note('Ralat ' + (e && e.message) + ' ' + String(e && e.stack).split('\n')[1]); if (!frame.bad) { frame.bad = 1; console.error(e); } if (g) g.ev = []; }
  }
  // Rekod hang/ralat terakhir, dipapar kecil dalam skrin pause supaya boleh di-screenshot.
  function note(t) { try { store('cf_dbg', `${t} | ${mode} ${g.ids.join('-')} ${g.f.map(f => f.st + (f.mvId || '')).join('/')} ${g.phase}`.slice(0, 260)); } catch (e) {} }
  function step1(dt) {
    music(); if (paused) return;
    acc += dt; let n = 0; while (acc >= 16.6 && n++ < 5) { acc -= 16.667; tick(); } if (acc > 50) acc = 0; draw();
  }

  /* ---------- Menu ---------- */
  $('heroes').innerHTML = IDS.map(h => `<button data-h="${h}" type="button" aria-label="${HEROES[h].name}"><img src="../assets/ui/portrait_${h}.webp" alt=""></button>`).join('');
  $('foes').innerHTML = ['?', ...IDS].map(h => `<button data-f="${h}" type="button" aria-label="${h === '?' ? 'Rawak' : HEROES[h].name}">${h === '?' ? '?' : `<img src="../assets/ui/portrait_${h}.webp" alt="">`}</button>`).join('');
  function sync() {
    if (foe === hero) { foe = '?'; store('cf_foe', foe); }
    $('desc').textContent = META[hero].desc; const r = rec(hero), bt = r[rk()]; const sv = savedArc(); $('arcN').textContent = sv ? 'Sambung Arcade' : 'Arcade'; $('rec').textContent = sv ? `${HEROES[sv.hero].name}, ${sv.foes[sv.i] === BOSS ? 'boss' : `lawan ${sv.i + 1} dari ${sv.foes.length}`}` : [bt && 'Arcade ' + clock(bt), r.combo && 'Combo ' + r.combo + ' hit'].filter(Boolean).join(' · ') || '4 lawan, lepas tu boss'; $('foeN').textContent = foe === '?' ? 'Rawak: lawan & gelanggang kejutan' : HEROES[foe].name;
    const im = `../assets/heroes/opt/${hero}_${['archer', 'mage', 'knight', 'healer'].includes(hero) ? 'victory' : 'idle'}.webp`; if (!$('big').src.endsWith(im.slice(2))) { $('big').src = im; $('big').classList.remove('in'); void $('big').offsetWidth; $('big').classList.add('in'); }
    $('hn').textContent = HEROES[hero].name; $('stage').style.setProperty('--c', COL[hero]);
    $('stats').innerHTML = ['Laju', 'Kuat', 'Jarak'].map((n, i) => `<div><dt>${n}</dt><dd aria-label="${META[hero].st[i]} daripada 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= META[hero].st[i] ? 'f' : ''}"></i>`).join('')}</dd></div>`).join('');
    document.querySelectorAll('#foes button').forEach(b => { const on = b.dataset.f === foe; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = b.dataset.f === hero; });
    document.querySelectorAll('#heroes button').forEach(b => { const on = b.dataset.h === hero; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); document.querySelectorAll('#lv button').forEach(b => { const on = +b.dataset.v === lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('snd').textContent = 'Bunyi: ' + (mute ? 'OFF' : 'ON'); $('mus').textContent = 'Muzik: ' + (musOn ? 'ON' : 'OFF'); $('musM').classList.toggle('off', !musOn || mute); $('musM').setAttribute('aria-pressed', musOn && !mute); }
  document.querySelectorAll('#heroes button').forEach(b => b.onclick = () => { hero = b.dataset.h; store('cf_hero', hero); sync(); g = new Game(hero, other(hero)); });
  document.querySelectorAll('#foes button').forEach(b => b.onclick = () => { foe = b.dataset.f; store('cf_foe', foe); sync(); g = new Game(hero, other(hero)); });
  document.querySelectorAll('#lv button').forEach(b => b.onclick = () => { lv = +b.dataset.v; store('cf_lv', lv); sync(); });
  $('go').onclick = offer(() => begin('fight')); $('goTut').onclick = $('askY').onclick = $('teAgain').onclick = () => begin('tut'); $('askN').onclick = () => { show('ask', false); after(); }; $('tutX').onclick = tutNext; $('teGo').onclick = () => { toMenu(); arcadeBtn(); }; $('teTr').onclick = () => begin('train'); $('go2').onclick = () => begin('two'); $('goArc').onclick = offer(arcadeBtn); $('vsNew').onclick = newArcade; $('goVs').onclick = () => { show('menu', false); show('foeS', true); }; $('vsGo').onclick = async () => { if (arc.foes[arc.i] === BOSS) { $('vsGo').textContent = 'Kejap…'; await loadBoss(); $('vsGo').textContent = 'Mula'; if (!arc) return; } begin('arcade'); }; $('goTrain').onclick = () => begin('train'); $('goHow').onclick = () => { show('menu', false); show('how', true); };
  document.querySelector('.back').onclick = () => { show('how', false); show('menu', true); }; $('again').onclick = nextMatch; document.querySelectorAll('.menuBtn').forEach(b => b.onclick = toMenu);
  $('bPause').onclick = () => pause(true); $('resume').onclick = () => pause(false);
  $('snd').onclick = () => { mute = !mute; store('cf_mute', mute ? '1' : '0'); if (out) out.gain.value = mute ? 0 : 0.8; sync(); };
  $('mus').onclick = () => { musOn = !musOn; store('cf_mus', musOn ? '1' : '0'); if (mus) mus.on = musOn; sync(); };
  $('musM').onclick = () => { if (mute) { $('snd').onclick(); if (!musOn) $('mus').onclick(); } else $('mus').onclick(); };
  addEventListener('pointerup', audio); addEventListener('keydown', audio); // muzik menu mula pada sentuhan pertama
  $('tMode').onclick = () => { tMode = (tMode + 1) % 3; $('tMode').textContent = 'Lawan: ' + ['Diam', 'Block', 'Melawan'][tMode]; ai = new AI(lv); };
  document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) { saveArc(); pause(true); } }); addEventListener('blur', clearIn);
  sync(); loadAll().then(() => { toMenu(); }); requestAnimationFrame(frame);
  window.__cf = { get arc() { return arc; }, get g() { return g; }, press, press2: P2.press, P1, key, get tut() { return tut; }, get mus() { return mus && mus.now; }, get quote() { return quote; }, cam, tick, draw, get mode() { return mode; } };
})();
