/* Perang Lidi: Gelanggang — brawl ragdoll 1-2 pemain satu skrin, sampai 4 petarung.
   Guna data puak, gambar senjata & modal dari game.js (window.PL). Semua nombor imbangan ada di WPN, SKILLS, LV dan MAPS. */
(() => {
'use strict';
const PL = window.PL, { TRIBES, THEME, SHAPE_LEN, store, save, snd, img, modal } = PL;
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1;
const angd = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tribe = id => TRIBES.find(t => t.id === id);

/* ================= DATA ================= */
const WW = 1280, WH = 640, GRAV = 1500, HP = 100, WS = 1.55, SKILL_CD = 6, RISE_AT = 40, HALF = 13, FEET = 42, TOP = 36;
// dmg = darah sekali kena, kb = tolakan, cd = rehat antara hayunan (saat), shot = laju peluru
const WPN = {
  pedang: { dmg: 12, kb: 330, cd: 0.6 }, sabit: { dmg: 12, kb: 320, cd: 0.6 }, lembing: { dmg: 11, kb: 340, cd: 0.7 },
  keris: { dmg: 13, kb: 300, cd: 0.45, len: 31 }, belati: { dmg: 9, kb: 240, cd: 0.4 }, parang: { dmg: 14, kb: 360, cd: 0.75 },
  kapak: { dmg: 16, kb: 430, cd: 0.9 }, tukul: { dmg: 15, kb: 520, cd: 0.95 }, sabit_besar: { dmg: 15, kb: 380, cd: 0.85 },
  gergaji: { dmg: 13, kb: 260, cd: 0.6 }, tongkat_roh: { dmg: 12, kb: 380, cd: 0.7 }, tinju_api: { dmg: 10, kb: 380, cd: 0.45, len: 22 },
  orb: { dmg: 9, kb: 230, cd: 0.95, shot: 560 }, panah: { dmg: 9, kb: 220, cd: 1.0, shot: 700 },
  busur_silang: { dmg: 12, kb: 280, cd: 1.3, shot: 820 }, sumpit: { dmg: 7, kb: 150, cd: 0.7, shot: 780 },
};
const SKILLS = {
  api: ['Bola Api', '🔥'], bulan: ['Sabit Balik', '🌙'], besi: ['Hentak Besi', '🛡️'], hutan: ['Akar Belit', '🌿'],
  pendekar: ['Langkah Kilat', '⚡'], bunian: ['Ghaib', '✨'], ais: ['Beku', '❄️'], racun: ['Kabus Racun', '☠️'],
};
// think = selang berfikir AI (saat), hit = darab damage AI, miss = peluang lengah
const LV = [{ think: 0.42, hit: 0.65, miss: 0.5, skill: 0.25 }, { think: 0.22, hit: 0.9, miss: 0.2, skill: 0.6 }, { think: 0.11, hit: 1.05, miss: 0.04, skill: 1 }];
const P = (x, y, w, h, o) => Object.assign({ x, y, w, h, vx: 0, vy: 0, x0: x, y0: y }, o);
/* one = boleh lompat tembus dari bawah; hp = papan rapuh; mv = [dx, dy, tempoh]; hang = buaian bertali */
const MAPS = [
  { name: 'Jambatan Kampung', liq: '#1f7bff', tint: '#0b3b6a55', c: '#ffb36b', make: () => [
    P(60, 440, 320, 60, { k: 'kayu' }), P(900, 440, 320, 60, { k: 'kayu' }), P(130, 300, 170, 14, { one: 1, k: 'atap' }), P(980, 300, 170, 14, { one: 1, k: 'atap' }),
    P(420, 446, 100, 14, { one: 1, hp: 40, k: 'papan' }), P(530, 452, 100, 14, { one: 1, hp: 40, k: 'papan' }), P(650, 452, 100, 14, { one: 1, hp: 40, k: 'papan' }), P(760, 446, 100, 14, { one: 1, hp: 40, k: 'papan' }),
    P(560, 270, 160, 16, { one: 1, hang: [640, -40, 0.3, 3.4], k: 'papan' })] },
  { name: 'Pelabuhan Malam', liq: '#1668d8', tint: '#1b1f6a44', c: '#5ff5d8', make: () => [
    P(90, 470, 400, 70, { k: 'besi' }), P(790, 470, 400, 70, { k: 'besi' }), P(90, 390, 170, 80, { k: 'kontena', c: '#ff7a2e' }), P(1020, 390, 170, 80, { k: 'kontena', c: '#b98cff' }),
    P(555, 420, 170, 18, { mv: [0, -190, 7], k: 'lif' }), P(330, 290, 130, 14, { one: 1, k: 'besi' }), P(820, 290, 130, 14, { one: 1, k: 'besi' })] },
  { name: 'Kawah Naga', liq: '#ff4d00', lava: 1, tint: '#6a120077', c: '#ff7a2e', make: () => [
    P(80, 420, 200, 260, { k: 'batu' }), P(400, 480, 150, 200, { k: 'batu' }), P(730, 480, 150, 200, { k: 'batu' }), P(1000, 420, 200, 260, { k: 'batu' }),
    P(290, 400, 100, 14, { one: 1, hp: 35, k: 'papan' }), P(890, 400, 100, 14, { one: 1, hp: 35, k: 'papan' }), P(570, 370, 140, 16, { one: 1, mv: [150, 0, 6], k: 'batu' }), P(200, 270, 130, 14, { one: 1, k: 'batu' }), P(950, 270, 130, 14, { one: 1, k: 'batu' })] },
  { name: 'Langit Bunian', liq: '#7b3dff', g: 0.62, tint: '#00c9a722', c: '#5ff5d8', make: () => [
    P(110, 430, 240, 34, { k: 'awan' }), P(930, 430, 240, 34, { k: 'awan' }), P(510, 490, 260, 34, { k: 'awan' }), P(370, 310, 130, 20, { one: 1, mv: [0, -90, 6], k: 'awan' }),
    P(780, 310, 130, 20, { one: 1, mv: [0, 90, 6], k: 'awan' }), P(570, 200, 140, 20, { one: 1, k: 'awan' })] },
  { name: 'Kilang Gergaji', liq: '#8fd400', tint: '#3a3a0055', c: '#d4ff3a', make: () => [
    P(120, 450, 430, 50, { k: 'tali', belt: 70 }), P(730, 450, 430, 50, { k: 'tali', belt: -70 }), P(230, 310, 160, 14, { one: 1, k: 'besi' }), P(890, 310, 160, 14, { one: 1, k: 'besi' }), P(540, 250, 200, 16, { one: 1, k: 'besi' })],
    saws: [{ x: 640, y: 500, r: 46, mv: [0, -110, 5] }] },
  { name: 'Gelanggang Silat', liq: '#c92cff', tint: '#4a005555', c: '#ffd36b', make: () => [
    P(200, 470, 880, 60, { k: 'silat' }), P(90, 340, 150, 16, { one: 1, k: 'kayu' }), P(1040, 340, 150, 16, { one: 1, k: 'kayu' }), P(420, 320, 120, 14, { one: 1, hp: 45, k: 'papan' }), P(740, 320, 120, 14, { one: 1, hp: 45, k: 'papan' }),
    P(560, 215, 160, 16, { one: 1, hang: [640, -60, 0.42, 3], k: 'papan' })] },
];

/* ================= STATE ================= */
const cv = $('acv'), ctx = cv.getContext('2d');
let A = null, VW = 0, VH = 0, DPR = 1, S = 1, OX = 0, OY = 0;
const cfg = Object.assign({ humans: 1, fmt: 'ffa', goal: 3, p2: 'api' }, store.arena);
const saveCfg = () => { store.arena = cfg; save(); };

function newFighter(i, tid, team, human) {
  return { i, t: tribe(tid), team, human, score: 0, inp: { x: 0, y: 0, sk: false }, name: human === 1 ? (A && A.two ? 'P1' : 'KAU') : human === 2 ? 'P2' : 'AI' };
}
function start(p1, lvl) {
  const two = cfg.humans === 2, n = cfg.fmt === '1v1' ? 2 : 4;
  A = { two, lvl, f: [], round: 0, bag: [], speed: 1, paused: false, over: false, cfg: [p1, lvl], tips: !store.arenaTip };
  const used = [p1]; if (two) { if (cfg.p2 === p1) cfg.p2 = pick(TRIBES.filter(t => t.id !== p1)).id; used.push(cfg.p2); }
  const rest = shuffle(TRIBES.map(t => t.id).filter(id => !used.includes(id)));
  for (let i = 0; i < n; i++) {
    const human = i === 0 ? 1 : i === 1 && two ? 2 : 0;
    A.f.push(newFighter(i, human === 1 ? p1 : human === 2 ? cfg.p2 : rest.pop(), cfg.fmt === '2v2' ? (i < 2 ? 0 : 1) : i, human));
  }
  if (cfg.fmt === '2v2' && !two) A.f[1].name = 'KAWAN';
  $('arena').classList.remove('hidden'); $('menu').classList.add('hidden'); document.body.classList.add('playing');
  resize(); nextRound();
}
function nextRound() {
  if (!A.bag.length) A.bag = shuffle(MAPS.map((m, i) => i)).filter((m, i, a) => !(i === a.length - 1 && m === A.mapI));
  A.mapI = A.bag.pop(); A.map = MAPS[A.mapI]; A.plats = A.map.make(); A.saws = (A.map.saws || []).map(s => ({ ...s, x0: s.x, y0: s.y }));
  A.round++; A.t = 0; A.intro = 1.5; A.done = 0; A.slow = 0; A.stop = 0; A.shake = 0; A.level = WH - 34; A.nextDrop = 5;
  A.proj = []; A.drops = []; A.parts = []; A.texts = []; A.zones = []; A.rings = [];
  const solid = A.plats.filter(p => !p.hp && !p.mv && !p.hang && p.w >= 120).sort((a, b) => a.x - b.x);
  const n = A.f.length, spots = n === 2 ? [solid[0], solid[solid.length - 1]] : null;
  const order = cfg.fmt === '2v2' ? [0, 2, 1, 3] : [0, 3, 1, 2];     // slot kiri..kanan
  A.f.forEach((f, i) => {
    let x, y;
    if (n === 2) { const p = spots[i]; x = p.x + p.w / 2; y = p.y; }
    else {
      const slot = cfg.fmt === '2v2' ? i : order[i];                  // 0,1 kiri · 2,3 kanan
      const wide = A.plats.filter(p => !p.one && !p.mv && (slot < 2 ? p.x + p.w / 2 < 640 : p.x + p.w / 2 >= 640) && p.w >= 150).sort((a, b) => a.x - b.x);
      let p = wide.length ? wide[slot % 2 % wide.length] : null;
      if (p && wide.length === 1) x = p.x + p.w * (slot % 2 ? 0.8 : 0.2); else if (p) x = p.x + p.w / 2;
      if (!p) { p = A.plats[0]; x = p.x + p.w * (0.12 + slot * 0.25); }
      y = p.y;
      for (const q of A.plats) if (!q.one && x > q.x && x < q.x + q.w && q.y < y) y = q.y;
    }
    spawnBody(f, x, y - FEET - 2);
  });
  $('arRound').textContent = `Pusingan ${A.round} · ${A.map.name}`; hud();
}
function spawnBody(f, x, y) {
  Object.assign(f, { x, y, vx: 0, vy: 0, a: 0, va: 0, dir: x < 640 ? 1 : -1, hp: HP, dead: false, on: null, air: 0, jumped: false, stun: 0, walk: 0, cd: 0.3, skill: SKILL_CD * 0.5, freeze: 0, root: 0, armor: 0, ghost: 0, crit: 0, dash: 0, flash: 0, slowT: 0, poison: 0, pSrc: null,
    wa: x < 640 ? -0.6 : Math.PI + 0.6, wv: 0, swing: 0, swDir: 1, hits: new Map(), think: rnd(0, 0.3), last: null, lastT: 0, corpse: null, thru: 0, hold: 0, inp: { x: 0, y: 0, sk: false }, plan: null });
  setWeapon(f, f.t.id, 'pedang');
  f.p = {}; for (const k of ['neck', 'head', 'hip', 'eb', 'hb', 'ef', 'hf', 'kb', 'fb', 'kf', 'ff']) f.p[k] = { x, y, px: x, py: y };
  poseTargets(f); for (const k in f.p) { const p = f.p[k]; p.x = p.px = f.tg[k].x; p.y = p.py = f.tg[k].y; }
}
function setWeapon(f, tid, role) {
  const shape = THEME[tid][role][1];
  f.w = { tid, role, shape, S: WPN[shape], len: (WPN[shape].len || (WPN[shape].shot ? 24 : SHAPE_LEN[shape] - 7)) * WS, img: 'w_' + tid + '_' + role, alt: tid === 'besi' ? 'weapon_' + shape : null, name: THEME[tid][role][0] };
}
const foes = f => A.f.filter(o => !o.dead && o.team !== f.team && o !== f);
const nearest = (f, r = 1e9, ghost) => { let b = null, bd = r; for (const o of foes(f)) { if (o.ghost > 0 && !ghost) continue; const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; b = o; } } return b; };

/* ================= FIZIK ================= */
const N = (a, b, r) => ({ x: a.x + Math.cos(b) * r, y: a.y + Math.sin(b) * r });
// sasaran pose: badan berpusing ikut f.a, kaki ikut langkah
function poseTargets(f) {
  const g = f.tg || (f.tg = {}), u = f.a - Math.PI / 2, d = f.dir, stand = Math.max(0, Math.cos(f.a));
  const lean = clamp(f.vx / 330, -1, 1) * 0.16;
  g.hip = N(f, u + Math.PI, 8); g.neck = N(g.hip, u + lean, 32); g.head = N(g.neck, u + lean * 1.6, 13);
  const run = f.on && Math.abs(f.vx - (f.on.vx || 0)) > 25, sw = run ? Math.sin(f.walk) : 0, cw = Math.cos(f.walk);
  const leg = (ph, back) => {
    let hipA, kneeB;
    if (f.on) { hipA = run ? ph * 0.85 : (back ? -0.28 : 0.24); kneeB = run ? 0.25 + Math.max(0, back ? -cw : cw) * 0.9 : 0.12; }
    else { hipA = back ? -0.55 : 0.75; kneeB = back ? 0.9 : 1.1; }
    const a1 = f.a + Math.PI / 2 - hipA * d, k = N(g.hip, a1, 17.5); return [k, N(k, a1 + kneeB * d, 17.5)];
  };
  [g.kf, g.ff] = leg(sw, false); [g.kb, g.fb] = leg(-sw, true);
  const wa = f.wa, reach = 27; g.hf = N(g.neck, wa, reach); g.hf.y += 3; g.ef = { x: (g.neck.x + g.hf.x) / 2 - Math.sin(wa) * 5 * d, y: (g.neck.y + g.hf.y) / 2 + 5 * stand + Math.cos(wa) * 2 };
  const ba = f.a + Math.PI / 2 + (f.on ? 0.5 * d + sw * 0.7 * d : 1.6 * d); g.eb = N(g.neck, ba, 15); g.hb = N(g.eb, ba - 0.9 * d, 14);
}
const LINKS = [['neck', 'hip', 32], ['neck', 'head', 13], ['neck', 'eb', 15], ['eb', 'hb', 14], ['neck', 'ef', 14], ['ef', 'hf', 14], ['hip', 'kb', 17.5], ['kb', 'fb', 17.5], ['hip', 'kf', 17.5], ['kf', 'ff', 17.5]];
function limbs(f, dt) {
  poseTargets(f);
  const loose = f.freeze > 0 ? 0 : f.stun > 0 ? 0.06 : 0.38;
  for (const k in f.p) {
    const p = f.p[k], g = f.tg[k];
    if (k === 'hip' || k === 'neck' || k === 'hf' && f.stun <= 0) { p.px = p.x; p.py = p.y; p.x = g.x; p.y = g.y; continue; }
    const vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9; p.px = p.x; p.py = p.y;
    p.x += vx + (g.x - p.x) * loose; p.y += vy + GRAV * dt * dt * 0.5 + (g.y - p.y) * loose;
  }
  solve(f.p, 3, true);
}
function solve(p, n, pin) {
  for (let i = 0; i < n; i++) for (const [a, b, L] of LINKS) {
    const A1 = p[a], B = p[b], dx = B.x - A1.x, dy = B.y - A1.y, d = Math.hypot(dx, dy) || 0.01, e = (d - L) / d;
    const fa = pin && (a === 'hip' || a === 'neck'), fb = pin && (b === 'hip' || b === 'neck'), wa = fa ? 0 : fb ? 1 : 0.5, wb = fb ? 0 : fa ? 1 : 0.5;
    A1.x += dx * e * wa; A1.y += dy * e * wa; B.x -= dx * e * wb; B.y -= dy * e * wb;
  }
}
function corpseStep(f, dt) {
  for (const k in f.p) {
    const p = f.p[k], vx = (p.x - p.px) * 0.992, vy = (p.y - p.py) * 0.992, sink = p.y > A.level;
    p.px = p.x; p.py = p.y; p.x += vx * (sink ? 0.9 : 1); p.y += (vy + GRAV * (A.map.g || 1) * dt * dt) * (sink ? 0.86 : 1);
    for (const q of A.plats) if (!q.gone && p.x > q.x && p.x < q.x + q.w && p.y > q.y && p.py <= q.y + 6 + Math.abs(q.vy) * dt) { p.y = q.y; p.px = p.x - vx * 0.6; p.py = p.y + vy * 0.25; }
  }
  solve(f.p, 5, false);
}
function platforms(dt) {
  const T = A.t;
  for (const p of A.plats) {
    if (p.gone) { p.gone -= dt; if (p.gone <= 0) { p.gone = 0; p.hp = p.hpM; } continue; }
    if (p.hp && !p.hpM) p.hpM = p.hp;
    const ox = p.x, oy = p.y;
    if (p.mv) { const s = (1 - Math.cos(T / p.mv[2] * Math.PI * 2)) / 2; p.x = p.x0 + p.mv[0] * s - (p.mv[1] ? 0 : p.mv[0] / 2); p.y = p.y0 + p.mv[1] * s; }
    if (p.hang) { const [ax, ay, amp, per] = p.hang, L = p.y0 - ay, an = Math.sin(T / per * Math.PI) * amp; p.x = ax + Math.sin(an) * L - p.w / 2; p.y = ay + Math.cos(an) * L; }
    p.vx = (p.x - ox) / dt; p.vy = (p.y - oy) / dt; p.shk = Math.max(0, (p.shk || 0) - dt * 4);
  }
  for (const s of A.saws) { const k = (1 - Math.cos(T / s.mv[2] * Math.PI * 2)) / 2; s.x = s.x0 + s.mv[0] * k; s.y = s.y0 + s.mv[1] * k; }
}
function hitPlat(p, d) {
  if (!p || !p.hp || p.gone) return; p.hp -= d; p.shk = 1;
  if (p.hp <= 0) { p.gone = 9; snd('boom'); for (let i = 0; i < 14; i++) part(p.x + rnd(0, p.w), p.y, rnd(-160, 160), rnd(-240, 20), 0.8, '#c98a4b', 4); }
}
function moveFighter(f, dt) {
  const g = GRAV * (A.map.g || 1), can = f.stun <= 0 && f.freeze <= 0, I = f.inp;
  const ix = can && f.root <= 0 ? I.x : 0;
  if (f.dash > 0) { f.dash -= dt; f.vy *= 0.8; }
  else {
    const base = f.on ? f.on.vx + (f.on.belt || 0) : 0, tv = base + ix * 330 * (f.slowT > 0 ? 0.55 : 1), acc = (f.on ? 2600 : ix ? 1500 : 260) * (f.stun > 0 ? 0.25 : 1);
    f.vx += clamp(tv - f.vx, -acc * dt, acc * dt);
    f.vy += g * dt * (I.y > 0.5 && can ? 1.5 : 1);
  }
  f.vy = Math.min(f.vy, 900);
  // lompat: tolak kayu ke atas. Lompat kedua di udara perlu tolak semula
  const up = can && I.y < -0.45;
  if (up && f.root <= 0) {
    if (f.on || f.coy > 0) { f.vy = -610 * Math.sqrt(A.map.g ? 0.8 : 1); f.on = null; f.coy = 0; f.air = 1; f.jumped = true; f.jt = 0; dust(f.x, f.y + FEET, 5); }
    else if (!f.jumped && f.air > 0) { f.air--; f.vy = -560 * Math.sqrt(A.map.g ? 0.8 : 1); f.jumped = true; f.va += f.dir * 9; dust(f.x, f.y + FEET, 7); snd('spawn'); }
  }
  if (!up) f.jumped = false; else if (f.jumped && (f.jt = (f.jt || 0) + dt) > 0.45) f.jumped = false; // tahan = lompat berterusan
  f.coy = Math.max(0, (f.coy || 0) - dt);
  if (can && I.y > 0.6 && f.on && f.on.one) { f.thru = 0.22; f.on = null; }
  f.thru = Math.max(0, f.thru - dt);
  // putaran badan
  if (f.stun > 0) f.va *= 1 - 0.8 * dt; else { f.va += (-angd(f.a, 0) * 130 - f.va * 13) * dt; }
  f.a += f.va * dt;
  const feet = 16 + (FEET - 16) * Math.abs(Math.cos(f.a)), top = 14 + (TOP - 14) * Math.abs(Math.cos(f.a));
  // paksi x
  f.x += f.vx * dt;
  for (const p of A.plats) if (!p.gone && !p.one && f.x + HALF > p.x && f.x - HALF < p.x + p.w && f.y + feet > p.y + 14 && f.y - top < p.y + p.h) {
    const l = f.x < p.x + p.w / 2; f.x = l ? p.x - HALF : p.x + p.w + HALF; if (f.stun > 0 && Math.abs(f.vx) > 380) hitPlat(p, 10); f.vx = f.stun > 0 ? -f.vx * 0.5 : p.vx; f.wall = 0.1;
  }
  if (f.x < 14) { f.x = 14; f.vx = Math.abs(f.vx) * 0.5; } if (f.x > WW - 14) { f.x = WW - 14; f.vx = -Math.abs(f.vx) * 0.5; }
  // paksi y
  const oy = f.y, was = f.on; f.y += f.vy * dt; f.on = null;
  for (const p of A.plats) {
    if (p.gone || f.x + HALF * 0.8 <= p.x || f.x - HALF * 0.8 >= p.x + p.w) continue;
    const tol = 10 + Math.abs(p.vy) * dt * 2;
    if (f.vy >= p.vy - 40 && !(p.one && f.thru > 0) && f.y + feet >= p.y - (was === p ? 4 : 0) && oy + feet <= p.y + tol + (was === p ? 6 : 0)) {
      if (f.vy > 420) { dust(f.x, p.y, 6); if (p.hp) hitPlat(p, 6); }
      f.y = p.y - feet;
      if (f.stun > 0 && f.vy > 260) { f.vy *= -0.38; f.va *= 0.6; } else f.vy = p.vy > 0 ? p.vy : 0;
      f.on = p; f.air = 1;
    } else if (!p.one && f.y - top < p.y + p.h && f.y + feet > p.y + p.h && f.vy < p.vy) { f.y = p.y + p.h + top; f.vy = Math.max(p.vy, 40); }
  }
  if (was && !f.on && f.vy >= 0) f.coy = 0.09;
  if (f.y < -160) { f.y = -160; f.vy = Math.max(0, f.vy); }
  if (f.on) f.walk += Math.abs(f.vx - f.on.vx) * dt * 0.052 * sgn(f.vx - f.on.vx || 1) * f.dir;
  if (f.y + 10 > A.level) die(f, 'air');
}

/* ================= SENJATA ================= */
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const blade = f => { const h = f.p.hf; return [h.x, h.y, h.x + Math.cos(f.wa) * f.w.len, h.y + Math.sin(f.wa) * f.w.len]; };
function weapon(f, dt) {
  const W = f.w, can = f.stun <= 0 && f.freeze <= 0, I = f.inp, mag = Math.hypot(I.x, I.y);
  f.cd -= dt; for (const [k, v] of f.hits) v - dt <= 0 ? f.hits.delete(k) : f.hits.set(k, v - dt);
  if (!can) { f.wa += f.wv * dt; f.wv *= 1 - 2 * dt; f.swing = 0; return; }
  const foe = nearest(f, W.S.shot ? 620 : W.len + 95), fa = foe ? Math.atan2(foe.y - f.y, foe.x - f.x) : 0;
  if (Math.abs(I.x) > 0.25) f.dir = sgn(I.x); if (foe && Math.abs(foe.x - f.x) > 12) f.dir = sgn(foe.x - f.x);
  if (f.dash > 0) { f.wa = f.vx > 0 ? 0 : Math.PI; f.wv = 0; }
  else if (f.swing > 0) { f.swing -= dt; f.wa += f.swDir * 15.5 * dt; f.wv = f.swDir * 8; }
  else {
    let t = foe ? fa : mag > 0.4 ? Math.atan2(I.y * 0.6, I.x) : f.dir > 0 ? -0.55 : Math.PI + 0.55;
    if (foe && !W.S.shot) t = fa - f.dir * 1.15;       // angkat senjata, sedia menghayun
    f.wv += (angd(t, f.wa) * 190 - f.wv * 20) * dt; f.wa += f.wv * dt;
    if (foe && f.cd <= 0 && !(foe.ghost > 0)) {
      if (W.S.shot) { if (Math.abs(angd(fa, f.wa)) < 0.25) { f.cd = W.S.cd; shoot(f, fa); } }
      else { f.cd = W.S.cd; f.swDir = f.dir; f.wa = fa - f.dir * 1.5; f.swing = 0.2; f.hits.clear(); snd('swing'); }
    }
  }
  if (W.S.shot) return;
  const live = f.swing > 0 || f.dash > 0; if (!live) return;
  const [ax, ay, bx, by] = blade(f);
  for (const o of foes(f)) {
    if (f.hits.has(o)) continue;
    // senjata bertembung: tangkis
    if (o.swing > 0 && !o.w.S.shot && f.dash <= 0) { const [cx, cy, ex, ey] = blade(o); if (segDist((cx + ex) / 2, (cy + ey) / 2, ax, ay, bx, by) < 15) { clash(f, o); return; } }
    const d = Math.min(segDist(o.p.head.x, o.p.head.y, ax, ay, bx, by) - 4, segDist(o.p.neck.x, o.p.neck.y, ax, ay, bx, by), segDist(o.p.hip.x, o.p.hip.y, ax, ay, bx, by), segDist(o.x, o.y, ax, ay, bx, by));
    if (d < 15) {
      f.hits.set(o, 0.5); const head = segDist(o.p.head.x, o.p.head.y, ax, ay, bx, by) < 13;
      hurt(o, W.S.dmg * (head ? 1.3 : 1) * (f.crit > 0 ? 1.8 : 1) * (f.dash > 0 ? 1.7 : 1), f, sgn(o.x - f.x), W.S.kb, head); f.crit = 0;
    }
  }
  for (const p of A.plats) if (p.hp && !p.gone && !f.hits.has(p) && p !== f.on && bx > p.x && bx < p.x + p.w && Math.abs(by - p.y) < 16) { f.hits.set(p, 0.5); hitPlat(p, 10); }
}
function clash(f, o) {
  const x = (f.x + o.x) / 2, y = (f.y + o.y) / 2 - 18, d = sgn(o.x - f.x);
  f.swing = o.swing = 0; f.vx = -d * 240; o.vx = d * 240; f.cd = Math.max(f.cd, 0.35); o.cd = Math.max(o.cd, 0.35); f.hits.set(o, 0.4); o.hits.set(f, 0.4);
  snd('clash'); for (let i = 0; i < 12; i++) part(x, y, rnd(-260, 260), rnd(-260, 120), 0.35, '#fff3b0', 2.5); text(x, y - 24, 'TANGKIS!', '#fff3b0');
}
function shoot(f, a, o) {
  const W = f.w, h = f.p.hf, sp = W.S.shot, el = THEME[W.tid];
  a += rnd(-0.05, 0.05) * (f.human ? 0.5 : 1);
  A.proj.push(Object.assign({ x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, g: 240, own: f, dmg: W.S.dmg, kb: W.S.kb, c: el.el[0], c2: el.el[1], st: el.proj, life: 2, r: 8 }, o));
  f.vx -= Math.cos(a) * 40; snd('shoot');
}
function hurt(o, d, src, dx, kb, head, up = 0.55) {
  if (o.dead || A.done) return;
  if (src && !src.human) d *= LV[A.lvl].hit;
  if (o.armor > 0) { d *= 0.6; kb *= 0.4; }
  d = Math.max(1, Math.round(d * 0.85)); kb *= 0.76; o.hp -= d; o.flash = 0.14; if (src) { o.last = src; o.lastT = 4; }
  const k = kb * (1 + (1 - Math.max(0, o.hp) / HP) * 0.7);
  if (kb) { o.vx = o.vx * 0.3 + dx * k; o.vy = Math.min(o.vy, 0) * 0.3 - k * up; o.on = null; o.va += dx * k * 0.022; if (o.armor <= 0) { o.stun = Math.max(o.stun, 0.12 + d * 0.014); o.swing = 0; } o.dash = 0; }
  for (let i = 0; i < 8; i++) part(o.x, o.y - 15, dx * rnd(20, 260) + rnd(-90, 90), rnd(-240, 60), 0.45, i % 3 ? o.t.c : '#fff', 3);
  text(o.x + rnd(-8, 8), o.y - 62, d + (head ? '!' : ''), head ? '#ffd36b' : '#fff', head);
  if (kb) { A.stop = Math.max(A.stop, head ? 0.06 : 0.035); A.shake = Math.max(A.shake, d * 0.35); snd('hit'); }
  // pukulan kuat boleh terlucut senjata rampasan
  if (d >= 13 && o.w.tid + o.w.role !== o.t.id + 'pedang' && Math.random() < 0.4) { dropWeapon(o); setWeapon(o, o.t.id, 'pedang'); text(o.x, o.y - 84, 'TERLUCUT!', '#ff8a8a'); }
  if (o.hp <= 0) die(o, 'hit');
}
function dropWeapon(f) { A.drops.push({ k: 'w', tid: f.w.tid, role: f.w.role, x: f.x, y: f.y - 20, vx: rnd(-120, 120), vy: -300, a: 0, va: rnd(-9, 9), life: 10, wait: 0.7 }); }
function die(f, how) {
  if (f.dead) return; f.dead = true; f.hp = 0;
  const k = f.lastT > 0 && f.last;
  if (how === 'air') { for (let i = 0; i < 26; i++) part(f.x + rnd(-16, 16), A.level, rnd(-130, 130), rnd(-460, -120), 0.9, i % 3 ? A.map.liq : '#fff', 4); snd('splash'); text(f.x, A.level - 50, k ? 'DITOLAK JATUH!' : 'TERJATUH!', '#9fd8ff', 1); }
  else { if (f.w.tid + f.w.role !== f.t.id + 'pedang') dropWeapon(f); for (let i = 0; i < 24; i++) part(f.x, f.y, rnd(-320, 320), rnd(-380, 80), 0.9, i % 3 ? f.t.c : '#fff', 4); text(f.x, f.y - 90, 'K.O!', f.t.c, 1); snd('die'); }
  for (const q in f.p) { const p = f.p[q]; p.px = p.x - f.vx / 120 + rnd(-1, 1); p.py = p.y - f.vy / 120; }
  A.shake = 12; hud();
  if (A.done) return;
  const alive = A.f.filter(o => !o.dead), teams = new Set(alive.map(o => o.team));
  if (teams.size <= 1) { A.done = 2.3; A.slow = 0.9; A.win = teams.size ? alive[0].team : null; if (A.win !== null) { A.f.filter(o => o.team === A.win).forEach(o => o.score++); snd('up'); } hud(); }
}

/* ================= SKILL PUAK ================= */
function useSkill(f) {
  if (f.skill > 0 || f.stun > 0 || f.freeze > 0 || f.dead || A.intro > 0 || A.done) return;
  const o = nearest(f, 1e9), a = o ? Math.atan2(o.y - f.y, o.x - f.x) : f.dir > 0 ? 0 : Math.PI, c = f.t.c, el = THEME[f.t.id].el, base = { own: f, c: el[0], c2: el[1], st: THEME[f.t.id].proj };
  f.skill = SKILL_CD; snd('ult'); A.rings.push({ x: f.x, y: f.y, r: 10, R: 60, life: 0.35, max: 0.35, c }); text(f.x, f.y - 84, SKILLS[f.t.id][0], c);
  const fire = (ang, sp, o2) => A.proj.push(Object.assign({}, base, { x: f.x + Math.cos(ang) * 26, y: f.y - 14 + Math.sin(ang) * 26, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 0, dmg: 12, kb: 300, life: 2, r: 12 }, o2));
  switch (f.t.id) {
    case 'api': [-0.2, 0, 0.2].forEach(d => fire(a + d, 520, { boom: 50, dmg: 7, kb: 260, r: 13, g: 160 })); break;
    case 'bulan': fire(a, 620, { back: 1, pierce: 1, dmg: 20, kb: 320, r: 24, life: 2.2, big: 2.2 }); break;
    case 'besi': f.armor = 1.8; A.rings.push({ x: f.x, y: f.y + 20, r: 10, R: 190, life: 0.45, max: 0.45, c }); A.shake = 10; for (const q of foes(f)) if (Math.hypot(q.x - f.x, q.y - f.y) < 180) hurt(q, 12, f, sgn(q.x - f.x), 440); break;
    case 'hutan': { const q = nearest(f, 420); if (q) { q.root = 1.9; q.slowT = 2.5; q.vx = 0; hurt(q, 10, f, 0, 0); q.cd = Math.max(q.cd, 0.5); } else f.skill = 1.5; break; }
    case 'pendekar': f.dash = 0.24; f.vx = sgn(o ? o.x - f.x : f.dir) * 880; f.vy = o ? clamp((o.y - f.y) * 5, -500, 400) : 0; f.dir = sgn(f.vx); f.hits.clear(); f.swing = 0; break;
    case 'bunian': { f.ghost = 1.3; f.crit = 3; if (o) { const nx = clamp(o.x - o.dir * 48, 20, WW - 20), ok = A.plats.some(p => !p.gone && nx > p.x - 6 && nx < p.x + p.w + 6 && p.y > o.y - 10 && p.y < o.y + 190); puff(f); if (ok) { f.x = nx; f.y = o.y - 12; f.vx = f.vy = 0; } puff(f); } f.cd = 0.12; break; }
    case 'ais': [-0.13, 0.13].forEach(d => fire(a + d, 600, { freeze: 1.4, dmg: 10, kb: 120, r: 13 })); break;
    case 'racun': fire(a, 480, { cloud: 1, dmg: 10, kb: 100, r: 13, g: 500, vy: Math.sin(a) * 480 - 180 }); break;
  }
}
const puff = f => { for (let i = 0; i < 16; i++) part(f.x + rnd(-14, 14), f.y + rnd(-40, 36), rnd(-80, 80), rnd(-120, 20), 0.5, f.t.c, 4); };
function projectiles(dt) {
  for (const p of A.proj) {
    p.life -= dt; p.vy += p.g * dt;
    if (p.back) { p.age = (p.age || 0) + dt; if (p.age > 0.55) { const a = Math.atan2(p.own.y - p.y, p.own.x - p.x); p.vx += Math.cos(a) * 2600 * dt; p.vy += Math.sin(a) * 2600 * dt; const s = Math.hypot(p.vx, p.vy); if (s > 720) { p.vx *= 720 / s; p.vy *= 720 / s; } if (!p.ret) { p.ret = 1; p.hit = null; } if (Math.hypot(p.own.x - p.x, p.own.y - p.y) < 34) p.life = 0; } }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (Math.random() < 0.5) part(p.x, p.y, rnd(-20, 20), rnd(-40, 10), 0.3, p.c, 2.6);
    for (const o of foes(p.own)) {
      if (p.hit && p.hit.has(o)) continue;
      if (Math.min(segDist(p.x, p.y, o.p.head.x, o.p.head.y, o.p.hip.x, o.p.hip.y), Math.hypot(p.x - o.x, p.y - o.y - 18)) < p.r + 9) {
        // tangkis peluru dengan hayunan
        if (o.swing > 0 && !p.pierce && !p.boom && !p.cloud) { p.own = o; p.vx *= -1; p.vy *= -0.5; p.life = 1.5; snd('clash'); text(o.x, o.y - 70, 'PANTUL!', '#fff3b0'); break; }
        (p.hit = p.hit || new Set()).add(o);
        if (p.boom || p.cloud) { p.life = 0; break; }
        const head = p.y < o.p.neck.y - 4; hurt(o, p.dmg * (head ? 1.3 : 1), p.own, sgn(p.vx), p.kb, head);
        if (p.freeze && !o.dead && o.armor <= 0) { o.freeze = p.freeze; o.stun = 0; o.va = 0; }
        if (!p.pierce) { p.life = 0; break; }
      }
    }
    if (!p.pierce && p.life > 0) for (const q of A.plats) if (!q.gone && p.x > q.x && p.x < q.x + q.w && p.y > q.y && p.y < q.y + q.h) { if (q.one && p.vy < 0) continue; hitPlat(q, p.dmg); p.life = 0; break; }
    if (p.x < -60 || p.x > WW + 60 || p.y > A.level) { if (!p.back) p.life = 0; }
    if (p.life <= 0) {
      if (p.boom) { A.rings.push({ x: p.x, y: p.y, r: 6, R: p.boom, life: 0.3, max: 0.3, c: p.c, fill: 1 }); snd('boom'); for (let i = 0; i < 12; i++) part(p.x, p.y, rnd(-240, 240), rnd(-260, 100), 0.5, i % 2 ? p.c : p.c2, 4); for (const o of foes(p.own)) if (Math.hypot(o.x - p.x, o.y - p.y) < p.boom + 14) hurt(o, p.dmg, p.own, sgn(o.x - p.x || p.vx), p.kb); }
      if (p.cloud) A.zones.push({ x: p.x, y: Math.min(p.y, A.level - 20) - 14, r: 85, life: 4, own: p.own, c: p.c, tick: 0 });
    }
  }
  A.proj = A.proj.filter(p => p.life > 0);
  for (const z of A.zones) { z.life -= dt; z.tick -= dt; if (z.tick <= 0) { z.tick = 0.4; for (const o of foes(z.own)) if (Math.hypot(o.x - z.x, o.y - z.y) < z.r + 12) { hurt(o, 6, z.own, 0, 0); o.slowT = 0.6; } } }
  A.zones = A.zones.filter(z => z.life > 0);
}
function drops(dt) {
  if ((A.nextDrop -= dt) <= 0 && A.drops.filter(d => d.life > 0).length < 4) {
    A.nextDrop = rnd(5, 8); const ps = A.plats.filter(p => !p.gone && p.w > 90), p = pick(ps);
    const o = { x: p.x + rnd(24, p.w - 24), y: -30, vx: 0, vy: 0, a: 0, va: 1.5, life: 16, wait: 0, para: 1 };
    A.drops.push(Math.random() < 0.24 ? { ...o, k: 'hp' } : { ...o, k: 'w', tid: pick(TRIBES).id, role: pick(['gergaji', 'gergaji', 'panah', 'panah', 'pedang']) });
  }
  for (const d of A.drops) {
    d.life -= dt; d.wait -= dt; const oy = d.y;
    d.vy = Math.min(d.vy + 900 * dt, d.para ? 130 : 700); d.x = clamp(d.x + d.vx * dt, 16, WW - 16); d.y += d.vy * dt; d.a += d.va * dt; d.on = 0;
    for (const p of A.plats) if (!p.gone && d.x > p.x && d.x < p.x + p.w && d.y + 14 > p.y && oy + 14 <= p.y + 8 + Math.abs(p.vy) * dt * 2) { d.y = p.y - 14; d.vy = Math.max(0, p.vy); d.vx = 0; d.va = 0; d.x += p.vx * dt; d.a = 0; d.para = 0; d.on = 1; }
    if (d.y > A.level + 20) d.life = 0;
    if (d.wait > 0) continue;
    for (const f of A.f) if (!f.dead && f.stun <= 0 && Math.hypot(f.x - d.x, f.y + 12 - d.y) < 44) {
      if (d.k === 'hp') { if (f.hp >= HP) continue; f.hp = Math.min(HP, f.hp + 30); text(f.x, f.y - 70, '+30', '#7dff6a', 1); }
      else { if (f.w.tid === d.tid && f.w.role === d.role) continue; setWeapon(f, d.tid, d.role); f.cd = 0.2; f.swing = 0; text(f.x, f.y - 70, f.w.name, tribe(d.tid).c); }
      snd('pick'); d.life = 0; break;
    }
  }
  A.drops = A.drops.filter(d => d.life > 0);
}

/* ================= AI ================= */
const under = (x, y, m = 0) => { let b = null; for (const p of A.plats) if (!p.gone && x > p.x - m && x < p.x + p.w + m && p.y > y + 10 && p.y < A.level && (!b || p.y < b.y)) b = p; return b; };
function ai(f, dt) {
  const L = LV[A.lvl], I = f.inp;
  if (f.on && f.stun <= 0) { // jangan terjalan keluar tepi masa tengah "berfikir"
    const v = f.vx || I.x, e = v > 0 ? f.on.x + f.on.w - f.x : f.x - f.on.x;
    if (v && e < 26 && !under(f.x + sgn(v) * 40, f.y) && I.y > -0.45) { I.x = -sgn(v) * 0.6; f.think = Math.min(f.think, 0.06); }
  }
  if ((f.think -= dt) > 0) return; f.think = L.think * rnd(0.7, 1.3);
  I.sk = false;
  let o = nearest(f); const ranged = f.w.S.shot;
  let tx = o ? o.x : 640, ty = o ? o.y : 300, want = ranged ? 260 : f.w.len * 0.7 + 14;
  // kejar barang yang dekat
  const d = A.drops.filter(d => d.on && (d.k === 'w' ? f.w.role === 'pedang' : f.hp < 65)).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
  if (d && Math.hypot(d.x - f.x, d.y - f.y) < 280 && (!o || Math.hypot(o.x - f.x, o.y - f.y) > 110)) { tx = d.x; ty = d.y - 30; want = 6; }
  if (Math.random() < L.miss && !(f.y > A.level - 200)) { I.x = Math.random() < 0.5 ? 0 : I.x; I.y = 0; if (f.on) return; }
  const dx = tx - f.x, ad = Math.abs(dx); let go = ad > want ? sgn(dx) : ranged && ad < 120 ? -sgn(dx) : 0, up = 0;
  if (!go && o && f.cd > 0.25 && !ranged) go = Math.random() < 0.45 ? -sgn(dx) : 0;                 // undur sekejap lepas menghayun
  if (f.on) {
    if (ty < f.y - 60 && ad < 260) up = 1;
    if (ty > f.y + 60 && ad < 120 && f.on.one) up = -1;
    if (go) {
      const ahead = f.x + go * 46;
      if (!under(ahead, f.y)) { // tepi: lompat kalau ada tempat mendarat
        const land = A.plats.some(p => !p.gone && (go > 0 ? p.x + p.w > f.x + 60 && p.x < f.x + 400 : p.x < f.x - 60 && p.x + p.w > f.x - 400) && p.y > f.y - 190 && p.y < A.level - 10 && p !== f.on);
        if (land) up = 1; else go = 0;
      }
      if (f.wall > 0) { up = 1; f.wall = 0; }
    }
    if (o && ad < 100 && o.swing > 0 && Math.random() < 0.3 + A.lvl * 0.15) up = 1;
    if (A.level < f.y + 110 && !up) { const hi = A.plats.filter(p => !p.gone && p.y < f.y - 20 && p.y > f.y - 230).sort((a, b) => Math.abs(a.x + a.w / 2 - f.x) - Math.abs(b.x + b.w / 2 - f.x))[0]; if (hi) { go = sgn(hi.x + hi.w / 2 - f.x); up = 1; } }
  } else {
    const safe = under(f.x + f.vx * 0.25, f.y, -6);
    if (!safe) { // selamatkan diri: tuju platform terdekat
      const best = A.plats.filter(p => !p.gone && p.y < A.level - 10).sort((a, b) => dist(a, f) - dist(b, f))[0];
      if (best) { go = f.x < best.x + 24 ? 1 : f.x > best.x + best.w - 24 ? -1 : 0; if (f.vy > 60 && f.y + FEET > best.y - 60) up = 1; }
    } else if (ty < f.y - 70 && f.vy > -60) up = 1;
  }
  for (const s of A.saws) if (Math.hypot(f.x + go * 60 - s.x, f.y - s.y) < s.r + 50) { if (sgn(s.x - f.x) === go) { if (f.on && s.y > f.y) up = 1; else go = -go; } }
  I.x = go; I.y = up > 0 ? (f.jumped ? 0 : -1) : up < 0 ? 1 : 0; if (up > 0 && f.jumped) f.think = 0.05;
  if (o && f.skill <= 0 && Math.random() < L.skill * 0.35) {
    const r = Math.hypot(o.x - f.x, o.y - f.y), lim = { api: 480, bulan: 380, besi: 150, hutan: 400, pendekar: 230, bunian: 600, ais: 480, racun: 380 }[f.t.id];
    if (r < lim && (f.t.id !== 'pendekar' || under(f.x + sgn(dx) * 240, f.y - 20))) useSkill(f);
  }
}
const dist = (p, f) => Math.hypot(Math.max(p.x - f.x, 0, f.x - p.x - p.w), (p.y - f.y) * 0.8);

/* ================= LANGKAH ================= */
const H = 1 / 120;
function step() {
  const dt = H;
  if (A.stop > 0) { A.stop -= dt; return; }
  A.t += dt; platforms(dt);
  if (A.t > RISE_AT && !A.done) A.level = Math.max(210, A.level - 9 * dt);
  for (const f of A.f) {
    if (f.dead) { corpseStep(f, dt); continue; }
    if (A.intro > 0) { f.inp.x = f.inp.y = 0; }
    else if (!f.human && !A.done) ai(f, dt);
    if (A.done) { f.inp.x = 0; f.inp.y = f.on && Math.random() < 0.02 ? -1 : 0; }
    for (const k of ['stun', 'root', 'armor', 'ghost', 'crit', 'flash', 'slowT', 'lastT', 'wall']) f[k] = Math.max(0, (f[k] || 0) - dt);
    if (f.freeze > 0 && (f.freeze -= dt) <= 0) { f.freeze = 0; for (let i = 0; i < 12; i++) part(f.x, f.y, rnd(-180, 180), rnd(-200, 60), 0.5, '#d6f4ff', 3); }
    f.skill = Math.max(0, f.skill - dt);
    moveFighter(f, dt); if (f.dead) continue;
    if (A.intro <= 0 && !A.done) weapon(f, dt); else f.wa += angd(f.dir > 0 ? (A.done ? -1.4 : -0.5) : Math.PI + (A.done ? 1.4 : 0.5), f.wa) * 6 * dt;
    limbs(f, dt);
    for (const s of A.saws) if (Math.hypot(f.x - s.x, f.y + 10 - s.y) < s.r + 20 && !f.hits.has(s)) { f.hits.set(s, 0.6); hurt(f, 18, f.lastT > 0 ? f.last : null, sgn(f.x - s.x), 520); }
  }
  // elak bertindih
  for (let i = 0; i < A.f.length; i++) for (let j = i + 1; j < A.f.length; j++) { const a = A.f[i], b = A.f[j]; if (a.dead || b.dead) continue; const dx = b.x - a.x; if (Math.abs(dx) < 26 && Math.abs(b.y - a.y) < 50) { const s = sgn(dx) * (26 - Math.abs(dx)) * 0.08; a.x -= s; b.x += s; } }
  if (A.intro > 0) A.intro -= dt; else { projectiles(dt); drops(dt); }
  for (const p of A.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  A.parts = A.parts.filter(p => p.life > 0); if (A.parts.length > 260) A.parts.splice(0, A.parts.length - 260);
  for (const x of A.texts) x.life -= dt; A.texts = A.texts.filter(x => x.life > 0);
  for (const r of A.rings) r.life -= dt; A.rings = A.rings.filter(r => r.life > 0);
  A.shake = Math.max(0, A.shake - dt * 30);
  if (A.done > 0 && (A.done -= dt) <= 0) roundEnd();
}
function roundEnd() {
  const top = Math.max(...A.f.map(f => f.score));
  if (top < cfg.goal) { nextRound(); return; }
  A.over = true; const w = A.f.filter(f => f.score === top), me = w.some(f => f.human), t = w.find(f => f.human) || w[0];
  const p1win = w.includes(A.f[0]); if (p1win && !A.two) { store.arenaWins = (store.arenaWins || 0) + 1; save(); }
  store.arenaTip = 1; save();
  const ttl = A.two && me && cfg.fmt !== '2v2' ? t.name + ' MENANG!' : me ? 'MENANG!' : 'KALAH';
  modal(ttl, PL.chiefImg(t.t.id, 'win') + w.map(f => `<b style="color:${f.t.c}">${f.t.name}</b>`).join(' & ') + ' juara gelanggang!<br>' + (cfg.fmt === '2v2' ? `Skor ${A.f[0].score} : ${A.f[2].score}` : A.f.map(f => `<span style="color:${f.t.c}">${f.name} ${f.score}</span>`).join(' · ')),
    [['Lawan Lagi', () => start(...A.cfg)], ['Menu', quit, 1]], me ? '#ffd36b' : '#ff5a5a');
}
function quit() { A = null; sticks.clear(); $('arena').classList.add('hidden'); $('menu').classList.remove('hidden'); document.body.classList.remove('playing'); PL.buildTribeGrid(); }
const part = (x, y, vx, vy, life, c, r) => A.parts.push({ x, y, vx, vy, life, c, r });
const dust = (x, y, n) => { for (let i = 0; i < n; i++) part(x + rnd(-10, 10), y, rnd(-90, 90), rnd(-90, -10), 0.35, '#cfd3ff', 2.5); };
const text = (x, y, s, c, big) => A.texts.push({ x, y, s: String(s), c, life: big ? 1.1 : 0.75, big });

/* ================= INPUT ================= */
const sticks = new Map(), keys = {};
const human = n => A && A.f.find(f => f.human === n);
const R = () => clamp(Math.min(VW, VH) * 0.16, 46, 78);
// kedudukan butang skill & kayu setiap pemain
function ui(n) {
  const r = R(), b = VH - r - 16, two = A.two;
  if (!two) return { stick: { x: r + 26, y: b }, btn: { x: VW - r - 20, y: b, r: r * 0.74 } };
  const near = VW > VH ? r * 2.9 : r * 2.45;
  return n === 1 ? { stick: { x: r + 14, y: b }, btn: { x: Math.min(near + r * 0.5, VW / 2 - r * 0.62), y: b + r * 0.3, r: r * 0.55 } } : { stick: { x: VW - r - 14, y: b }, btn: { x: Math.max(VW - near - r * 0.5, VW / 2 + r * 0.62), y: b + r * 0.3, r: r * 0.55 } };
}
cv.addEventListener('pointerdown', e => {
  if (!A || A.paused) return; e.preventDefault(); const x = e.clientX, y = e.clientY - cv.getBoundingClientRect().top;
  const n = A.two && x > VW / 2 ? 2 : 1, u = ui(n);
  if (Math.hypot(x - u.btn.x, y - u.btn.y) < u.btn.r * 1.35) { const f = human(n); if (f) useSkill(f); return; }
  for (const [id, s] of sticks) if (s.n === n) sticks.delete(id);
  sticks.set(e.pointerId, { n, ox: x, oy: y, x, y });
});
addEventListener('pointermove', e => { const s = sticks.get(e.pointerId); if (!s || !A) return; s.x = e.clientX; s.y = e.clientY - cv.getBoundingClientRect().top; const r = R(), d = Math.hypot(s.x - s.ox, s.y - s.oy); if (d > r) { s.ox = s.x - (s.x - s.ox) / d * r; s.oy = s.y - (s.y - s.oy) / d * r; } });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => sticks.delete(e.pointerId));
addEventListener('blur', () => { sticks.clear(); for (const k in keys) keys[k] = 0; });
addEventListener('keydown', e => { if (!A) return; keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.code === 'KeyF' || e.code === 'Space') useSkill(human(1)); if (e.code === 'Enter' || e.code === 'KeyL') useSkill(human(A.two ? 2 : 1)); });
addEventListener('keyup', e => { keys[e.code] = 0; });
function readInput() {
  for (const f of A.f) {
    if (!f.human || f.bot) continue; let x = 0, y = 0;
    for (const s of sticks.values()) if (s.n === f.human) { const r = R() * 0.8; x = clamp((s.x - s.ox) / r, -1, 1); y = clamp((s.y - s.oy) / r, -1, 1); if (Math.abs(x) < 0.18) x = 0; }
    const w = f.human === 1, a = !A.two || f.human === 2;
    if (w) { x += (keys.KeyD || 0) - (keys.KeyA || 0); y += (keys.KeyS || 0) - (keys.KeyW || 0); }
    if (a) { x += (keys.ArrowRight || 0) - (keys.ArrowLeft || 0); y += (keys.ArrowDown || 0) - (keys.ArrowUp || 0); }
    f.inp.x = clamp(x, -1, 1); f.inp.y = clamp(y, -1, 1);
  }
}
$('arPause').onclick = () => {
  if (!A || A.over || A.paused) return; A.paused = true; sticks.clear(); const f = A.f[0];
  modal('PAUSE', `<b style="color:${f.t.c}">Skill ${f.t.name}:</b> ${SKILLS[f.t.id][1]} ${SKILLS[f.t.id][0]}<br>Kayu ke atas = lompat, tolak lagi = lompat dua kali. Ke bawah = turun papan. Senjata menghayun sendiri bila musuh dekat.`,
    [['Sambung', () => { A.paused = false; }], [PL.muted() ? '🔇 Bunyi: OFF' : '🔊 Bunyi: ON', () => { PL.toggleMute(); A.paused = false; }, 1], ['Keluar', quit, 1]]);
};
document.addEventListener('visibilitychange', () => { if (document.hidden && A && !A.over && !A.paused) $('arPause').onclick(); });

/* ================= LUKIS ================= */
function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); VW = r.width; VH = r.height; cv.width = VW * DPR; cv.height = VH * DPR;
  const port = VH > VW, pad = port ? R() * 2 + 34 : R() * 0.75;
  S = Math.min(VW / WW, (VH - pad) / WH); OX = (VW - WW * S) / 2; OY = port ? (VH - pad - WH * S) / 2 : clamp((VH - WH * S) * 0.35, 0, VH - pad - WH * S);
  ctx.imageSmoothingQuality = 'high';
}
addEventListener('resize', () => A && resize());
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const LOOK = { kayu: ['#4a2f22', '#ffb36b'], atap: ['#5a2a1c', '#ff8a4b'], papan: ['#6b4526', '#ffcf8a'], besi: ['#1d2a44', '#7fd3ff'], lif: ['#3a3410', '#ffd36b'], batu: ['#4a2430', '#ff7a4e'], awan: ['#1f7474', '#5ff5d8'], tali: ['#363c46', '#d4ff3a'], silat: ['#3b1f3f', '#ffd36b'], kontena: ['#222', '#fff'] };
function drawPlat(c, p) {
  if (p.gone) { if (p.gone < 1.5) { c.globalAlpha = 0.25 + 0.2 * Math.sin(p.gone * 20); c.strokeStyle = '#ffcf8a'; c.lineWidth = 2; c.strokeRect(p.x, p.y, p.w, p.h); c.globalAlpha = 1; } return; }
  const [f, l0] = LOOK[p.k], l = p.c || l0, sx = p.shk ? Math.sin(A.t * 90) * 3 * p.shk : 0, x = p.x + sx, y = p.y;
  if (p.hang) { c.strokeStyle = '#d8c39a'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.hang[0] - p.w * 0.36, p.hang[1]); c.lineTo(x + p.w * 0.1, y); c.moveTo(p.hang[0] + p.w * 0.36, p.hang[1]); c.lineTo(x + p.w * 0.9, y); c.stroke(); }
  if (p.k === 'lif') { c.strokeStyle = '#ffd36b55'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 24, -10); c.lineTo(x + 24, y); c.moveTo(x + p.w - 24, -10); c.lineTo(x + p.w - 24, y); c.stroke(); }
  if (p.k === 'kayu' && p.h > 30) { c.fillStyle = '#2a1a14'; for (const q of [0.12, 0.5, 0.88]) c.fillRect(p.x + p.w * q - 8, y + p.h - 4, 16, WH); }
  c.fillStyle = f; rr(c, x, y, p.w, p.h, p.k === 'awan' ? 12 : 5); c.fill();
  c.save(); c.clip(); c.strokeStyle = l; c.globalAlpha = 0.28; c.lineWidth = 2.5; c.beginPath();
  if (p.k === 'kontena') { c.globalAlpha = 0.75; c.fillStyle = l; c.fillRect(x, y, p.w, p.h); c.globalAlpha = 0.35; c.strokeStyle = '#000'; for (let i = 10; i < p.w; i += 14) { c.moveTo(x + i, y + 8); c.lineTo(x + i, y + p.h - 8); } }
  else if (p.k === 'batu') for (let i = 0; i < p.h; i += 40) { c.moveTo(x, y + i + 26); c.lineTo(x + p.w * 0.4, y + i + 38); c.lineTo(x + p.w * 0.55, y + i + 20); c.lineTo(x + p.w, y + i + 32); }
  else if (p.k === 'tali') { const o = (A.t * p.belt) % 40; for (let i = -40; i < p.w + 40; i += 40) { c.moveTo(x + i + o, y + 4); c.lineTo(x + i + o + 12 * sgn(p.belt), y + 14); c.lineTo(x + i + o, y + 24); } }
  else if (p.k === 'silat') { for (let i = 0; i < p.w; i += 44) { c.moveTo(x + i, y + 34); c.lineTo(x + i + 22, y + 16); c.lineTo(x + i + 44, y + 34); c.lineTo(x + i + 22, y + 52); c.lineTo(x + i, y + 34); } }
  else if (p.k === 'besi' || p.k === 'lif') for (let i = 0; i < p.w; i += 36) { c.moveTo(x + i, y + p.h); c.lineTo(x + i + 18, y); c.lineTo(x + i + 36, y + p.h); }
  else if (p.k !== 'awan') for (let i = 34; i < p.w; i += 34) { c.moveTo(x + i, y); c.lineTo(x + i, y + p.h); }
  c.stroke(); c.restore();
  c.strokeStyle = l; c.globalAlpha = 0.25; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + p.w - 5, y); c.stroke();
  c.globalAlpha = 1; c.lineWidth = 3.5; c.stroke();
  if (p.hpM && p.hp < p.hpM) { c.strokeStyle = '#1a0d06'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + p.w * 0.4, y); c.lineTo(x + p.w * 0.5, y + p.h); c.lineTo(x + p.w * 0.62, y); c.stroke(); }
}
function drawFighter(c, f) {
  const p = f.p, col = f.flash > 0 ? '#fff' : f.freeze > 0 ? '#bfeaff' : f.t.c, al = f.dead ? clamp(A.done ? 1 : 0.75, 0, 1) : f.ghost > 0 ? (f.human ? 0.45 : 0.13) : 1;
  c.globalAlpha = al; c.lineCap = c.lineJoin = 'round';
  const L = (ks) => { c.moveTo(p[ks[0]].x, p[ks[0]].y); for (let i = 1; i < ks.length; i++) c.lineTo(p[ks[i]].x, p[ks[i]].y); };
  const back = () => { c.beginPath(); L(['hip', 'kb', 'fb']); L(['neck', 'eb', 'hb']); }, front = () => { c.beginPath(); L(['neck', 'hip', 'kf', 'ff']); L(['neck', 'ef', 'hf']); };
  if (!f.dead) { PL.blob(c, f.t.g, f.x, f.y, 46, 60, 0.3 * al); c.globalAlpha = al; }
  for (const [path, tone] of [[back, 1], [front, 0]]) { path(); c.strokeStyle = '#05040b'; c.lineWidth = 12.5; c.stroke(); path(); c.strokeStyle = col; c.lineWidth = 7.5; c.stroke(); if (tone && f.flash <= 0) { c.strokeStyle = '#05040b55'; c.stroke(); } }
  c.beginPath(); c.arc(p.head.x, p.head.y, 12, 0, 7); c.fillStyle = col; c.strokeStyle = '#05040b'; c.lineWidth = 5; c.stroke(); c.fill();
  const ha = Math.atan2(p.head.x - p.neck.x, p.neck.y - p.head.y), hat = img('hat_' + f.t.id);
  c.save(); c.translate(p.head.x, p.head.y); c.rotate(ha); c.scale(f.dir, 1);
  c.fillStyle = '#05040b'; c.strokeStyle = '#05040b'; c.lineWidth = 2;
  if (f.dead) { c.beginPath(); for (const q of [2, 8]) { c.moveTo(q - 2, -2); c.lineTo(q + 2, 2); c.moveTo(q + 2, -2); c.lineTo(q - 2, 2); } c.stroke(); } else { c.beginPath(); c.arc(3, 0, 1.9, 0, 7); c.arc(8.5, 0, 1.9, 0, 7); c.fill(); }
  if (hat) { const w = 33, h = Math.min(w * hat.height / hat.width, 34); c.drawImage(hat, -w / 2, -h - 3, w, h); } c.restore();
  if (!f.dead) {
    const fl = Math.cos(f.wa) < 0; c.lineCap = 'round';
    PL.drawWeapon(c, f.w.shape, p.hf.x, p.hf.y, fl ? Math.PI - f.wa : f.wa, fl ? -1 : 1, WS, tribe(f.w.tid).c, 0, f.w);
    c.globalAlpha = al;
    if ((f.swing > 0 || f.dash > 0) && !f.w.S.shot) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = tribe(f.w.tid).c; for (let i = 0; i < 3; i++) { c.globalAlpha = al * (0.4 - i * 0.1); c.lineWidth = 16 - i * 4; c.beginPath(); c.arc(p.hf.x, p.hf.y, f.w.len - i * 5, f.wa, f.wa - f.swDir * (0.5 + i * 0.3), f.swDir > 0); c.stroke(); } c.globalCompositeOperation = 'source-over'; }
    c.globalAlpha = 1;
    if (f.freeze > 0) { c.fillStyle = '#aee6ff66'; c.strokeStyle = '#fff'; c.lineWidth = 2; rr(c, f.x - 30, f.y - 56, 60, 104, 10); c.fill(); c.stroke(); }
    if (f.root > 0) { c.strokeStyle = '#21c22a'; c.lineWidth = 5; c.beginPath(); for (let i = -1; i < 2; i++) { c.moveTo(f.x + i * 18, f.y + FEET); c.quadraticCurveTo(f.x - i * 26, f.y + 20, f.x + i * 12, f.y - 4); } c.stroke(); }
    if (f.armor > 0) { c.strokeStyle = '#9fd8ff'; c.globalAlpha = 0.6 + 0.3 * Math.sin(A.t * 14); c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y - 4, 38, 58, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (f.ghost > 0 && !f.human) return;
    // bar darah
    const w = 58, x = f.x - w / 2, y = Math.min(p.head.y, f.y - 40) - (hat ? 48 : 32), r = f.hp / HP;
    c.fillStyle = '#05040bcc'; rr(c, x - 2, y - 2, w + 4, 15, 5); c.fill(); c.fillStyle = r > 0.5 ? '#3ddc5a' : r > 0.25 ? '#ffb020' : '#ff4545'; c.fillRect(x, y, w * r, 11);
    c.font = '800 12px Nunito, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#05040b'; c.lineWidth = 3; const hs = Math.max(1, Math.ceil(f.hp)); c.strokeText(hs, f.x, y + 10); c.fillText(hs, f.x, y + 10);
    if (f.human || f.name === 'KAWAN') { c.font = '700 21px Teko, sans-serif'; c.fillStyle = f.t.c; c.strokeText(f.name, f.x, y - 6); c.fillText(f.name, f.x, y - 6); }
  }
  c.globalAlpha = 1;
}
function draw() {
  const c = ctx, m = A.map; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#07060f'; c.fillRect(0, 0, VW, VH);
  const bg = img('bg_far');
  if (bg) { const sh = 1 - 0.15, iw = bg.width, ih = bg.height * sh, k = Math.max(VW / iw, VH / ih), px = (A.mapI * 0.19 % 1) * (iw - VW / k); c.drawImage(bg, px, 0, VW / k, ih, 0, VH - ih * k > 0 ? 0 : (VH - ih * k) * 0.5, VW, ih * k); }
  c.fillStyle = m.tint; c.fillRect(0, 0, VW, VH);
  const sx = A.shake ? rnd(-1, 1) * A.shake * 0.5 : 0, sy = A.shake ? rnd(-1, 1) * A.shake * 0.5 : 0;
  c.setTransform(DPR * S, 0, 0, DPR * S, DPR * (OX + sx * S), DPR * (OY + sy * S));
  for (const s of A.saws) { c.strokeStyle = '#ffffff22'; c.lineWidth = 6; c.beginPath(); c.moveTo(s.x0, s.y0 + 60); c.lineTo(s.x0, s.y0 + s.mv[1]); c.stroke(); c.save(); c.translate(s.x, s.y); c.rotate(A.t * 11); c.fillStyle = '#c8d2de'; c.strokeStyle = '#05040b'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? s.r : s.r - 11, a = i * Math.PI / 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff4545'; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); c.stroke(); c.restore(); }
  for (const p of A.plats) drawPlat(c, p);
  for (const d of A.drops) {
    if (d.life < 3 && Math.sin(d.life * 18) < 0) continue; const col = d.k === 'hp' ? '#ff5a7a' : tribe(d.tid).c;
    PL.blob(c, col, d.x, d.y, 34, 34, 0.55); c.globalAlpha = 1;
    if (d.para) { c.fillStyle = col; c.strokeStyle = '#ffffffaa'; c.lineWidth = 1.5; c.beginPath(); c.arc(d.x, d.y - 40, 24, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(d.x - 24, d.y - 40); c.lineTo(d.x, d.y - 6); c.lineTo(d.x + 24, d.y - 40); c.stroke(); }
    if (d.k === 'hp') { c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillText('❤️', d.x, d.y + 9); }
    else { const sh = THEME[d.tid][d.role][1], a = d.para ? Math.sin(A.t * 3) * 0.3 : d.a; PL.drawWeapon(c, sh, d.x - (WPN[sh].shot ? 0 : 20) * Math.cos(a), d.y - 20 * Math.sin(a), a, 1, 1.4, col, 0, { shape: sh, tid: d.tid, img: 'w_' + d.tid + '_' + d.role, alt: d.tid === 'besi' ? 'weapon_' + sh : null }); c.globalAlpha = 1; }
  }
  for (const f of A.f) if (f.dead) drawFighter(c, f);
  for (const f of A.f) if (!f.dead) drawFighter(c, f);
  for (const p of A.proj) {
    const a = Math.atan2(p.vy, p.vx), k = p.big || (p.boom || p.freeze || p.cloud ? 1.5 : 1);
    c.globalCompositeOperation = 'lighter'; PL.blob(c, p.c, p.x, p.y, 24 * k, 24 * k, 0.9); PL.blob(c, p.c2, p.x, p.y, 10 * k, 10 * k, 1); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.save(); c.translate(p.x, p.y); c.rotate(p.st === 'moon' ? A.t * 20 : a); c.scale(k, k); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); if (p.st === 'moon') { c.arc(0, 0, 11, 0.3, Math.PI * 1.5); c.stroke(); } else if (p.st === 'fire' || p.st === 'poison') { c.arc(0, 0, 5, 0, 7); c.fill(); } else { c.moveTo(12, 0); c.lineTo(-6, -4); c.lineTo(-6, 4); c.fill(); c.beginPath(); c.moveTo(-14, 0); c.lineTo(4, 0); c.stroke(); }
    c.restore();
  }
  for (const z of A.zones) for (let i = 0; i < 6; i++) PL.blob(c, z.c, z.x + Math.cos(A.t * 0.8 + i * 1.05) * z.r * 0.55, z.y + Math.sin(A.t * 1.1 + i * 1.7) * z.r * 0.35, z.r * 0.75, z.r * 0.6, 0.26 * Math.min(1, z.life));
  for (const r of A.rings) { const k = 1 - r.life / r.max; c.globalAlpha = 1 - k; c.strokeStyle = r.c; c.lineWidth = 7 * (1 - k) + 1; c.beginPath(); c.arc(r.x, r.y, r.r + (r.R - r.r) * k, 0, 7); c.stroke(); if (r.fill) { c.globalAlpha *= 0.4; c.fillStyle = r.c; c.fill(); } }
  c.globalCompositeOperation = 'lighter'; for (const p of A.parts) { const a = Math.min(1, p.life * 3); PL.blob(c, p.c, p.x, p.y, p.r * 2.6, p.r * 2.6, a * 0.6); c.globalAlpha = a; c.fillStyle = p.c; c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  // cecair: penuhkan sampai bawah skrin
  const x0 = -OX / S - 10, x1 = (VW - OX) / S + 10, y1 = (VH - OY) / S + 10;
  c.beginPath(); c.moveTo(x0, y1); for (let x = x0; x <= x1 + 24; x += 24) c.lineTo(x, A.level + Math.sin(x * 0.02 + A.t * 2) * 5 + Math.sin(x * 0.051 - A.t * 3) * 2); c.lineTo(x1 + 24, y1); c.closePath();
  const lg = c.createLinearGradient(0, A.level, 0, Math.max(A.level + 160, y1)); lg.addColorStop(0, m.liq); lg.addColorStop(1, '#07060f');
  c.globalAlpha = 0.86; c.fillStyle = lg; c.fill(); c.globalAlpha = 1; c.strokeStyle = m.lava ? '#ffd36b' : '#ffffffcc'; c.lineWidth = 4; c.stroke();
  for (const t of A.texts) { c.globalAlpha = Math.min(1, t.life * 3); c.font = `700 ${t.big ? 38 : 25}px Teko, sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#05040b'; c.fillStyle = t.c; const y = Math.max(40, t.y - (1 - t.life) * 26); c.strokeText(t.s, t.x, y); c.fillText(t.s, t.x, y); }
  c.globalAlpha = 1;
  // tulisan besar
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.textAlign = 'center'; const big = (s, col, y = OY + WH * S * 0.34) => { c.font = `700 ${clamp(VW * 0.075, 34, 76)}px Teko, sans-serif`; c.lineWidth = 8; c.strokeStyle = '#05040b'; c.fillStyle = col; c.strokeText(s, VW / 2, y); c.fillText(s, VW / 2, y); };
  if (A.intro > 0) big(A.intro > 0.45 ? 'SEDIA...' : 'LAWAN!', m.c);
  else if (A.done > 0 && A.done < 1.7) { const w = A.f.find(f => f.team === A.win); big(w ? (cfg.fmt === '2v2' ? (A.win ? 'PASUKAN LAWAN' : 'PASUKAN KAU') : w.human ? w.name : w.t.name.toUpperCase()) + ' MENANG!' : 'SERI!', w ? w.t.c : '#fff'); }
  else if (A.t > RISE_AT && A.t < RISE_AT + 2.2) big(m.lava ? 'LAVA NAIK!' : 'AIR NAIK!', m.liq);
  controls(c);
}
function controls(c) {
  for (const n of A.two ? [1, 2] : [1]) {
    const f = human(n), u = ui(n), r = R(); let s = null; for (const q of sticks.values()) if (q.n === n) s = q;
    const ox = s ? s.ox : u.stick.x, oy = s ? s.oy : u.stick.y; let kx = 0, ky = 0; if (s) { kx = s.x - s.ox; ky = s.y - s.oy; }
    c.globalAlpha = f.dead ? 0.15 : s ? 0.6 : 0.3; c.fillStyle = f.t.g + '55'; c.strokeStyle = f.t.c; c.lineWidth = 3; c.beginPath(); c.arc(ox, oy, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.save(); c.translate(ox + Math.cos(a) * r * 0.74, oy + Math.sin(a) * r * 0.74); c.rotate(a); c.beginPath(); c.moveTo(7, 0); c.lineTo(-4, -7); c.lineTo(-4, 7); c.fill(); c.restore(); }
    c.fillStyle = f.t.c; c.beginPath(); c.arc(ox + kx, oy + ky, r * 0.42, 0, 7); c.fill();
    const b = u.btn, k = 1 - f.skill / SKILL_CD, ready = k >= 1; c.globalAlpha = f.dead ? 0.15 : ready ? 0.95 : 0.55;
    c.fillStyle = '#0b0918'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); c.strokeStyle = '#ffffff33'; c.lineWidth = 5; c.stroke(); c.strokeStyle = f.t.c; c.beginPath(); c.arc(b.x, b.y, b.r + (ready ? Math.sin(A.t * 8) * 2 : 0), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke();
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `${b.r * 0.8}px sans-serif`; c.fillText(SKILLS[f.t.id][1], b.x, b.y + b.r * 0.2);
    c.font = `700 ${Math.max(11, b.r * 0.34)}px Teko, sans-serif`; c.fillText(ready ? 'SKILL' : Math.ceil(f.skill), b.x, b.y + b.r * 0.66); c.globalAlpha = 1;
  }
  if (A.tips && A.round === 1 && A.t < 9) { c.font = `800 ${clamp(VW * 0.02, 12, 17)}px Nunito, sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#05040b'; c.fillStyle = '#fff'; const a = VW > VH ? ['Gerak & lompat dengan kayu. Senjata menghayun sendiri bila musuh dekat!'] : ['Gerak & lompat dengan kayu.', 'Senjata menghayun sendiri bila musuh dekat!', 'Pusing phone melintang untuk skrin lebih besar.']; a.forEach((s, i) => { const y = OY + 24 + i * 20; c.strokeText(s, VW / 2, y); c.fillText(s, VW / 2, y); }); }
}
function hud() {
  const seen = cfg.fmt === '2v2' ? [A.f[0], A.f[2]] : A.f;
  $('arScore').innerHTML = seen.map(f => `<span class="${f.dead && cfg.fmt !== '2v2' ? 'out' : ''}" style="--c:${f.t.c}">${PL.chiefImg(f.t.id, 'cp')}<b>${cfg.fmt === '2v2' ? (f.team ? 'LAWAN' : 'KITA') : f.human ? f.name : tribe(f.t.id).name.replace('Puak ', '')}</b><i>${'●'.repeat(f.score)}${'○'.repeat(Math.max(0, cfg.goal - f.score))}</i></span>`).join('');
}
let last = performance.now(), acc = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (A && !A.paused && !A.over && !document.hidden && !A.manual) {
    readInput(); if (A.slow > 0) A.slow -= dt; acc += dt * (A.slow > 0 ? 0.3 : 1);
    while (acc >= H && A && !A.over) { acc -= H; step(); }
    if (A) draw();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ================= TETAPAN MENU ================= */
const seg = (id, key, num) => { const el = $(id), set = () => [...el.children].forEach(b => b.classList.toggle('on', b.dataset.v == cfg[key])); set(); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg[key] = num ? +b.dataset.v : b.dataset.v; saveCfg(); set(); p2box(); }; };
function p2box() {
  $('arP2').classList.toggle('hidden', cfg.humans !== 2);
  $('arP2Grid').innerHTML = TRIBES.map(t => `<button type="button" data-t="${t.id}" class="${t.id === cfg.p2 ? 'on' : ''}" style="--c:${t.c}">${PL.chiefImg(t.id, 'cp')}<b>${t.name.replace('Puak ', '')}</b></button>`).join('');
}
$('arP2Grid').onclick = e => { const b = e.target.closest('button'); if (b) { cfg.p2 = b.dataset.t; saveCfg(); p2box(); } };
seg('arHumans', 'humans', 1); seg('arFmt', 'fmt'); seg('arGoal', 'goal', 1); p2box();
PL.arena = { start, refresh: p2box };
window.__ar = { get A() { return A; }, step, draw, hud, MAPS, cfg, start, useSkill, ai };
})();
