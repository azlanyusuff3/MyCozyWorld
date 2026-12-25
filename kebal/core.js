/* Kebal! — enjin tulen (tiada DOM). Semua nombor rasa/balance ada kat UNITS, WEAPONS dan AI_LV. */
(function (root) {
'use strict';
const W = 1280, H = 600, G = 520, DT = 1 / 60;
// cls = kelas (tank/askar), main = senjata mula, sr/sd = jejari & damage tembakan utama
const T = { cls: 'tank', climb: 2, h: 36, rad: 20, main: 'shell', pv: 27 }, A = { cls: 'askar', climb: 3, hw: 10, h: 38, pv: 16, rad: 13, barrel: 22, main: 'shell', hp: 100, speed: 92, fuel: 170, jump: 300, vmax: 720, sr: 36, sd: 34 };
const UNITS = {
  // Askar: darah dan senjata asas sama semua, beza satu kelebihan kecil je.
  askar:    { ...A, name: 'Askar', info: 'Lari paling jauh dan lompat paling tinggi', fuel: 230, jump: 345 },
  sniper:   { ...A, name: 'Sniper', info: 'Peluru senapang tak pernah habis', main: 'snipe' },
  jurubom:  { ...A, name: 'Jurubom', info: 'Bom tangan 20% lagi kuat', main: 'grenade' },
  medik:    { ...A, name: 'Medik', info: 'Boleh rawat diri dan kawan yang dekat' },
  // Tank: kenderaan. hp = perisai, asing daripada darah askar yang naik.
  tank:     { ...T, name: 'Tank', hp: 90, hw: 27, speed: 60, fuel: 130, vmax: 900, barrel: 34, sr: 48, sd: 48 },
  berat:    { ...T, name: 'Tank Berat', hp: 125, hw: 31, h: 42, pv: 31, rad: 21, speed: 42, fuel: 90, vmax: 800, barrel: 36, sr: 46, sd: 46 },
  laju:     { ...T, name: 'Tank Laju', hp: 75, hw: 25, h: 30, pv: 23, rad: 17, speed: 115, fuel: 270, climb: 3, vmax: 900, barrel: 30, sr: 44, sd: 44 },
  artileri: { ...T, name: 'Artileri', hp: 75, hw: 28, pv: 33, speed: 45, fuel: 80, vmax: 1080, barrel: 46, sr: 58, sd: 54 },
};
// mode: aim = tarik & lepas, place = tekan butang, point = tekan atas map. cost = AI sayang peluru ni banyak mana.
const WEAPONS = {
  shell:    { name: 'Meriam', mode: 'aim', who: 'both', ammo: Infinity, wind: 1 },
  snipe:    { name: 'Senapang', mode: 'aim', who: 'askar', ammo: 2, free: 'sniper', flat: 1900, life: 1.2, r: 9, dmg: 36 },
  grenade:  { name: 'Bom tangan', mode: 'aim', who: 'askar', ammo: Infinity, vmax: 600, r: 50, dmg: 44, fuse: 3, bouncy: 1 },
  shotgun:  { name: 'Shotgun', mode: 'aim', who: 'askar', ammo: 3, flat: 1100, life: 0.3, r: 11, dmg: 11, cost: 4 },
  bat:      { name: 'Pemukul', mode: 'aim', who: 'askar', ammo: Infinity, dmg: 15 },
  lantun:   { name: 'Bom lantun', mode: 'aim', who: 'both', ammo: 2, wind: 1, r: 36, dmg: 27, hops: 2, cost: 5 },
  cluster:  { name: 'Bom kluster', mode: 'aim', who: 'tank', ammo: 2, wind: 1, r: 30, dmg: 20, cost: 6 },
  drill:    { name: 'Bom gerudi', mode: 'aim', who: 'tank', ammo: 2, wind: 1, r: 54, dmg: 52, drill: 130, cost: 9 },
  napalm:   { name: 'Bom api', mode: 'aim', who: 'both', ammo: 2, wind: 1, r: 24, dmg: 14, cost: 7 },
  mega:     { name: 'Bom mega', mode: 'aim', who: 'tank', ammo: 1, wind: 1, r: 95, dmg: 72, cost: 34, delay: 3 },
  mine:     { name: 'Periuk api', mode: 'place', verb: 'Tanam', who: 'askar', ammo: 2, r: 52, dmg: 46 },
  dinamit:  { name: 'Dinamit', mode: 'place', verb: 'Letak', who: 'askar', ammo: 1, r: 80, dmg: 75, fuse: 4, bouncy: 1 },
  medkit:   { name: 'Rawat', mode: 'place', verb: 'Rawat', who: u => u === 'medik', ammo: 3, heal: 40, range: 95 },
  teleport: { name: 'Teleport', mode: 'point', who: 'both', ammo: 1 },
  air:      { name: 'Airstrike', mode: 'point', who: 'both', ammo: 1, delay: 2, r: 40, dmg: 28 },
};
const AI_LV = [
  { ang: 0.15, pow: 0.10, think: 1.1 },
  { ang: 0.055, pow: 0.045, think: 0.9 },
  { ang: 0.015, pow: 0.014, think: 0.7 },
];
const TURN_TIME = 45, RETREAT = 3.7, MAX_UNITS = { 2: 6, 3: 5, 4: 4 };
const ORDER = Object.keys(WEAPONS), TYPES = Object.keys(UNITS).filter(k => UNITS[k].cls === 'askar'), TANKS = Object.keys(UNITS).filter(k => UNITS[k].cls === 'tank');

function rngOf(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function create(opt) {
  opt = opt || {};
  const rnd = rngOf(opt.seed == null ? Math.random() * 2 ** 32 : opt.seed);
  const squads = opt.squads || [['askar', 'sniper', 'medik'], ['askar', 'sniper', 'medik']], NT = squads.length, FLOOD_TURN = Math.round(12 + 1.7 * squads.flat().length);
  const S = {
    teams: NT, fires: [], crates: [], cars: [],
    W, H, rnd, units: [], proj: [], mines: [], events: [], ammo: squads.map(() => ({})), turn: 0, team: opt.first || 0, phase: 'aim', t: 0,
    timer: TURN_TIME, wind: 0, water: H - 20, winner: null, jet: null, weapon: 'shell', idx: squads.map(() => -1), cur: null, wait: 0,
  };
  const ev = (type, o) => S.events.push(Object.assign({ type }, o));

  // ---------- tanah ----------
  const mask = S.mask = new Uint8Array(W * H), surf = S.surf = new Float32Array(W); S.plats = [];
  const p1 = rnd() * 6.3, p2 = rnd() * 6.3, p3 = rnd() * 6.3, kind = S.kind = Math.floor(rnd() * 4);
  for (let x = 0; x < W; x++) {
    let y = 390 + 38 * Math.sin(x / 190 + p1) + 20 * Math.sin(x / 83 + p2) + 7 * Math.sin(x / 37 + p3);
    const m = (x - W / 2) / 130, hump = Math.exp(-m * m);
    if (kind === 1) y -= 130 * hump;                 // bukit tengah
    if (kind === 2) y += 120 * hump;                 // lembah tengah
    const e = Math.min(x - 34, W - 34 - x);          // tepi pulau
    y = e < 0 ? H + 9 : clamp(y, 215, 520) + (e < 26 ? (26 - e) * (26 - e) * 0.12 : 0);
    surf[x] = y;
    for (let j = Math.max(0, Math.ceil(y)); j < H; j++) mask[j * W + x] = 1;
  }
  if (kind === 3) for (const px of [W * 0.5]) S.plats.push({ x: px, y: 225, rx: 120, ry: 26 });
  for (const p of S.plats) for (let y = Math.floor(p.y); y < p.y + p.ry; y++) for (let x = Math.floor(p.x - p.rx); x < p.x + p.rx; x++) { const a = (x - p.x) / p.rx, b = (y - p.y) / p.ry; if (a * a + b * b <= 1) mask[y * W + x] = 1; }
  const solid = S.solid = (x, y) => { x |= 0; y |= 0; return x >= 0 && x < W && y >= 0 && y < H && mask[y * W + x] === 1; };
  const top = S.top = (x, y0) => { for (let y = Math.max(0, y0 | 0); y < H; y++) if (solid(x, y)) return y; return H + 50; };
  function dig(cx, cy, r) {
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, cy + r); y++) {
      const s = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
      for (let x = Math.max(0, Math.ceil(cx - s)); x <= Math.min(W - 1, cx + s); x++) mask[y * W + x] = 0;
    }
    ev('dig', { x: cx, y: cy, r });
  }

  // ---------- unit ----------
  // 2 pasukan: sebelah menyebelah. 3-4 pasukan: berselang-seli supaya tak ada siapa tersepit kat tengah.
  const order = [], size = Math.max(...squads.map(q => q.length));
  if (NT === 2) { squads[0].forEach((_, i) => order.push([0, i])); for (let i = squads[1].length - 1; i >= 0; i--) order.push([1, i]); }
  else for (let i = 0; i < size; i++) for (let j = 0; j < NT; j++) { const t = (j + i) % NT; if (squads[t][i]) order.push([t, i]); }
  const n0 = order.length;
  order.forEach(([t, i], j) => {
    let f = n0 < 2 ? 0.5 : j / (n0 - 1); if (NT === 2) f = f < 0.5 ? f * 0.86 : 1 - (1 - f) * 0.86;
    const type = squads[t][i], u = UNITS[type], x = Math.round(W * (0.085 + 0.83 * f) + (rnd() - 0.5) * 22), face = x < W / 2 ? 1 : -1;
    S.units.push({ team: t, slot: i, type, base: type, armor: 0, armorMax: 0, x, y: top(x, 0) - 1, vx: 0, vy: 0, air: false, face, aim: face < 0 ? Math.PI + 0.7 : -0.7, power: 0, hp: u.hp, max: u.hp, fuel: u.fuel, dead: false, walk: 0, def: u, wep: u.main });
  });
  S.units.sort((a, b) => a.team - b.team || a.slot - b.slot).forEach((u, i) => { u.id = i; });
  for (let t = 0; t < NT; t++) for (const k of ORDER) S.ammo[t][k] = WEAPONS[k].ammo;
  const alive = S.alive = t => S.units.filter(u => !u.dead && (t == null || u.team === t));
  const foes = t => S.units.filter(u => !u.dead && u.team !== t), left = () => S.ammo.map((_, t) => t).filter(t => alive(t).length), live = () => S.phase === 'aim' || S.phase === 'retreat';
  const mid = u => ({ x: u.x, y: u.y - u.def.h * 0.5 });

  function hurt(u, d) {
    d = Math.round(d); if (u.dead || d <= 0) return;
    if (u.armor > 0) {   // perisai tank serap semua; lebihan tak kena askar
      u.armor = Math.max(0, u.armor - d); if (!u.armor) u.eject = true; ev('hurt', { u, d, armor: true, x: u.x, y: u.y - u.def.h }); if (u === S.cur && live()) endAct(); return;
    }
    u.hp = Math.max(0, u.hp - d); ev('hurt', { u, d, x: u.x, y: u.y - u.def.h });
    if (u === S.cur && live()) endAct();
    if (u.hp <= 0) u.dying = 0.35;
  }
  function kill(u, how) {
    if (u.dead) return; u.dead = true; u.hp = 0; ev('die', { u, x: u.x, y: u.y, how });
    if (u === S.cur && live()) endAct();
  }
  const dmgAt = S.dmgAt = (u, x, y, r, dmg) => { const m = mid(u), d = Math.max(0, Math.hypot(m.x - x, m.y - y) - u.def.rad), R = r * 1.25; return d >= R ? 0 : dmg * (1 - 0.75 * d / R); };
  function morph(u, type) { const f = u.fuel / u.def.fuel; u.type = type; u.def = UNITS[type]; u.fuel = u.def.fuel * f; if (u === S.cur && !S.canUse(u, S.weapon)) S.weapon = u.def.main; u.wep = S.canUse(u, u.wep) ? u.wep : u.def.main; }
  function eject(u) {
    u.eject = false; u.armor = u.armorMax = 0; const x = u.x, y = u.y; morph(u, u.base); u.y -= 14; u.vx = (rnd() - 0.5) * 160; u.vy = -330; u.air = true; ev('eject', { u, x, y });
    blast(x, y - 10, 40, 20, u);
  }
  function blast(x, y, r, dmg, skip) {
    dig(x, y, r); ev('boom', { x, y, r });
    for (const u of S.units) {
      if (u.dead || u === skip) continue; const d = dmgAt(u, x, y, r, dmg); if (!d) continue;
      const m = mid(u), dx = m.x - x, dy = m.y - y - 8, l = Math.hypot(dx, dy) || 1, k = (u.def.cls === 'tank' ? 3.2 : 6.5) * Math.min(d, 60);
      u.vx += dx / l * k; u.vy += Math.min(dy / l * k, 0) - k * 0.45; u.air = true; hurt(u, d);
    }
    for (const v of S.cars) { const d = dmgAt(v, x, y, r, dmg); if (d) { v.armor = Math.max(0, v.armor - Math.round(d)); ev('hurt', { u: v, d: Math.round(d), armor: true, x: v.x, y: v.y - v.def.h }); if (!v.armor && !v.fuse) v.fuse = 0.2; } }
    for (const k of S.crates) if (!k.fuse && Math.hypot(k.x - x, k.y - 12 - y) < r * 1.1 + 8) k.fuse = 0.18;
    for (const m of S.mines) if (!m.fuse && Math.hypot(m.x - x, m.y - y) < r * 1.2) m.fuse = 0.15;
  }
  function land(u) {
    if (u.vy > 430) hurt(u, (u.vy - 430) * 0.12);
    if (u.vy > 160) ev('land', { x: u.x, y: u.y });
    u.vx = u.vy = 0; u.air = false;
  }
  function stepUnit(u) {
    if (u.dead) return;
    if (u.eject) eject(u);
    if (!u.air && !solid(u.x, u.y + 1)) u.air = true;
    if (u.air) {
      u.vy = Math.min(u.vy + G * DT, 900);
      const n = Math.ceil(Math.max(Math.abs(u.vx), Math.abs(u.vy)) * DT) || 1, sx = u.vx * DT / n, sy = u.vy * DT / n;
      for (let i = 0; i < n; i++) {
        if (solid(u.x + sx + Math.sign(sx) * 6, u.y - u.def.h * 0.5)) { u.vx = Math.abs(u.vx) < 20 ? 0 : u.vx * -0.3; } else u.x += sx;
        if (u.vy < 0 && solid(u.x, u.y + sy - u.def.h)) { u.vy = 0; break; }
        u.y += sy;
        if (u.vy >= 0 && solid(u.x, u.y + 1)) { while (solid(u.x, u.y)) u.y--; land(u); break; }
      }
    }
    if (u.y > S.water + 8) return kill(u, 'water');
    if (u.dying != null && (u.dying -= DT) <= 0) kill(u, 'boom');
  }

  const targets = () => S.cars.length ? S.units.concat(S.cars) : S.units;
  // ---------- peluru ----------
  // Dipakai oleh game DAN oleh AI, jadi apa yang AI kira memang sama dengan apa yang jadi.
  function stepProj(p, units) {
    p.t += DT; p.vx += (p.wind || 0) * DT; p.vy += p.flat ? 0 : G * DT;
    if (p.life && p.t > p.life) return 'gone';
    const n = Math.ceil(Math.hypot(p.vx, p.vy) * DT / 4) || 1, sx = p.vx * DT / n, sy = p.vy * DT / n;
    for (let i = 0; i < n; i++) {
      const nx = p.x + sx, ny = p.y + sy;
      if (p.drill > 0 && (p.inside || solid(nx, ny))) {   // gerudi: tembus tanah dulu, baru meletup
        p.inside = true; p.drill -= Math.hypot(sx, sy); p.x = nx; p.y = ny; if (p.holes) p.holes.push([nx, ny]);
        if (p.drill <= 0 || !solid(nx, ny) && !solid(nx + sx * 3, ny + sy * 3)) return 'boom'; if (ny > S.water) return 'gone'; continue;
      }
      if (solid(nx, ny)) {
        if (!p.bouncy) { p.x = nx; p.y = ny; return 'boom'; }
        let ax = 0, ay = 0; for (let a = 0; a < 16; a++) { const c = Math.cos(a * 0.3927), s = Math.sin(a * 0.3927); if (solid(nx + c * 7, ny + s * 7)) { ax -= c; ay -= s; } }
        const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l; const dot = p.vx * ax + p.vy * ay;
        if (dot < 0) { p.vx = (p.vx - 1.45 * dot * ax) * 0.8; p.vy = (p.vy - 1.45 * dot * ay) * 0.8; }
        if (Math.hypot(p.vx, p.vy) < 28) p.vx = p.vy = 0; p.bounce = -dot; break;
      }
      p.x = nx; p.y = ny;
      if (!p.bouncy) for (const u of units) if (!u.dead && (u !== p.owner || p.t > 0.4) && Math.abs(p.x - u.x) < u.def.hw && p.y < u.y + 2 && p.y > u.y - u.def.h) return 'boom';
    }
    if (p.bouncy && p.t >= p.fuse) return 'boom';
    if (p.kind === 'cluster' && p.vy > 60 && p.t > 0.35) return 'split';
    if (p.y > S.water || p.x < -500 || p.x > W + 500) return 'gone';
    return null;
  }
  function shot(u, wep, ang, pow) {
    const w = WEAPONS[wep], v = w.flat || Math.min(w.vmax || 1e9, u.def.vmax) * (0.12 + 0.88 * pow), cx = u.x, cy = u.y - u.def.pv;
    let x = cx + Math.cos(ang) * u.def.barrel, y = cy + Math.sin(ang) * u.def.barrel; if (solid(x, y)) { x = cx; y = cy; }
    const boost = wep === 'grenade' && u.type === 'jurubom' ? 1.2 : 1;
    return { kind: wep, x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: 0, r: wep === 'shell' ? u.def.sr : w.r * boost, dmg: wep === 'shell' ? u.def.sd : w.dmg * boost, fuse: w.fuse, bouncy: w.bouncy, flat: !!w.flat, life: w.life, drill: w.drill, hops: w.hops, wind: S.wind * 14 * (w.wind || 0), owner: u };
  }
  S.preview = (u, wep, ang, pow, secs) => {
    const w = WEAPONS[wep], out = []; if (w.flat || wep === 'bat') { const m = wep === 'bat' ? 55 : 200; for (let d = u.def.barrel + 8; d < m; d += 17) out.push([u.x + Math.cos(ang) * d, u.y - u.def.pv + Math.sin(ang) * d]); return out; }
    const p = shot(u, wep, ang, pow); for (let i = 0; i < secs * 60; i++) { if (stepProj(p, [])) break; if (i % 4 === 3) out.push([p.x, p.y]); } return out;
  };

  // ---------- giliran ----------
  S.has = (u, k) => { const w = WEAPONS[k].who; return typeof w === 'function' ? w(u.type) : w === 'both' || w === u.def.cls; };
  S.count = (u, k) => WEAPONS[k].free === u.type ? Infinity : S.ammo[u.team][k];
  S.lock = k => Math.max(0, (WEAPONS[k].delay || 0) - Math.floor((S.turn - 1) / NT));   // senjata besar kunci dulu beberapa pusingan
  // peti: jatuh guna payung terjun, siapa sentuh dia dapat, kena bom dia meletup
  function dropCar() {   // tank pertama mesti jatuh pusingan kedua; tempat dia jauh sikit dari pasukan yang tengah main
    const n = S.cars.length + S.units.filter(u => !u.dead && u.armor > 0).length; if (n >= Math.max(1, NT - 1) || !(S.turn === NT + 1 || S.turn > NT + 1 && rnd() < 0.16)) return;
    let best = null; for (let i = 0; i < 30; i++) { const x = Math.round(130 + rnd() * (W - 260)), g = top(x, 0); if (g > S.water - 40 || S.units.some(u => !u.dead && Math.abs(u.x - x) < 50)) continue; const d = Math.min(...alive(S.team).map(u => Math.abs(u.x - x))), sc = Math.min(d, 210) - Math.abs(x - W / 2) * 0.12; if (!best || sc > best.sc) best = { x, sc }; }
    if (!best) return; const type = TANKS[Math.floor(rnd() * TANKS.length)], d = UNITS[type];
    S.cars.push({ x: best.x, y: -30, type, def: d, armor: d.hp, armorMax: d.hp, face: rnd() < 0.5 ? 1 : -1, land: false, fuse: 0 }); ev('crate', { car: true });
  }
  S.nearCar = u => u.def.cls === 'askar' && !u.air && S.cars.find(v => v.land && !v.fuse && v.armor > 0 && Math.abs(v.x - u.x) < 38 && Math.abs(v.y - u.y) < 36) || null;
  S.board = () => {
    const u = S.cur, v = S.phase === 'aim' && S.nearCar(u); if (!v) return false;
    v.gone = true; S.cars = S.cars.filter(k => k !== v); u.x = v.x; u.y = v.y; u.armor = v.armor; u.armorMax = v.armorMax; morph(u, v.type); S.moved = true; ev('board', { u, x: u.x, y: u.y }); return true;
  };
  S.leave = () => {
    const u = S.cur; if (S.phase !== 'aim' || u.air || !(u.armor > 0)) return false;
    S.cars.push({ x: u.x, y: u.y, type: u.type, def: u.def, armor: u.armor, armorMax: u.armorMax, face: u.face, land: true, fuse: 0 }); u.armor = u.armorMax = 0; morph(u, u.base); u.vy = -190; u.vx = -u.face * 60; u.air = true; S.moved = true; ev('jump', { x: u.x, y: u.y }); return true;
  };
  function dropCrate() {
    if (S.turn <= NT || S.crates.length >= 3 || rnd() > 0.5) return;
    for (let i = 0; i < 20; i++) { const x = Math.round(80 + rnd() * (W - 160)); if (top(x, 0) > S.water - 20 || S.units.some(u => !u.dead && Math.abs(u.x - x) < 45)) continue; S.crates.push({ x, y: -20, kind: rnd() < 0.4 ? 'darah' : 'senjata', fuse: 0, land: false }); ev('crate', {}); return; }
  }
  const LOOT = ORDER.filter(k => WEAPONS[k].ammo !== Infinity);
  function open(k, u) {
    k.gone = true;
    if (k.kind === 'darah') { const h = 40; u.hp += h; u.max = Math.max(u.max, u.hp); u.dying = null; return ev('loot', { u, x: u.x, y: u.y - u.def.h, heal: h }); }
    const q = LOOT.filter(w => S.has(u, w) && WEAPONS[w].free !== u.type), w = q[Math.floor(rnd() * q.length)], n = WEAPONS[w].ammo > 1 ? 2 : 1; S.ammo[u.team][w] += n; ev('loot', { u, x: u.x, y: u.y - u.def.h, wep: w, n });
  }
  S.canUse = (u, k) => S.has(u, k) && S.count(u, k) > 0 && !S.lock(k);
  S.setWeapon = k => { if (S.phase === 'aim' && S.canUse(S.cur, k)) { S.weapon = k; S.cur.wep = k; return true; } return false; };
  function focus(u) { S.cur = u; u.fuel = u.def.fuel; S.weapon = S.canUse(u, u.wep) ? u.wep : u.def.main; }
  S.select = u => { if (S.phase !== 'aim' || u.dead || u.dying != null || u.team !== S.team || S.moved || u === S.cur) return false; S.idx[S.team] = u.slot; focus(u); ev('select', { u }); return true; };
  function startTurn() {
    S.busy = 0; S.phase = 'aim'; S.timer = TURN_TIME; S.moved = false; S.turn++;
    if (S.turn > 1) S.wind = clamp(Math.round((S.rnd() * 2 - 1) * 5), -5, 5);   // turn pertama tiada angin
    const q = S.units.filter(u => u.team === S.team); for (let i = 0; i < q.length; i++) { S.idx[S.team] = (S.idx[S.team] + 1) % q.length; const u = q[S.idx[S.team]]; if (!u.dead) { focus(u); break; } }
    ev('turn', { team: S.team });
  }
  function nextTeam() { do S.team = (S.team + 1) % NT; while (!alive(S.team).length); startTurn(); dropCar(); dropCrate(); }
  function retreat() { S.phase = 'retreat'; S.timer = RETREAT; S.cur.fuel = Math.max(S.cur.fuel, 160); ev('retreat', {}); }
  function endAct() { if (live()) { S.phase = 'act'; S.wait = 0; } }
  const spend = k => { if (WEAPONS[k].free !== S.cur.type) S.ammo[S.team][k]--; };
  S.walk = dir => {
    const u = S.cur; if (!live() || u.air || u.dead || !dir) return;
    if (u.face !== dir) { u.face = dir; u.aim = Math.PI - u.aim; }
    if (u.fuel <= 0) return;
    let d = u.def.speed * DT; S.moved = true; u.walk += d;
    while (d > 0) {
      const st = Math.min(1, d), nx = u.x + dir * st; d -= 1;
      if (solid(nx, u.y - u.def.climb) || solid(nx, u.y - u.def.h)) return;
      let y = u.y - u.def.climb; while (y < u.y + 6 && !solid(nx, y + 1)) y++;
      u.x = nx; u.fuel -= st;
      if (y >= u.y + 6) { u.air = true; u.vx = dir * u.def.speed; u.vy = 0; return; }
      u.y = y;
    }
  };
  S.jump = () => { const u = S.cur; if (!live() || u.def.cls !== 'askar' || u.air || u.fuel < 30) return false; u.fuel -= 30; u.vy = -u.def.jump; u.vx = u.face * 130; u.air = true; S.moved = true; ev('jump', { x: u.x, y: u.y }); return true; };
  S.fire = (ang, pow) => {
    const u = S.cur, k = S.weapon, w = WEAPONS[k]; if (S.phase !== 'aim' || u.air || w.mode !== 'aim' || !S.canUse(u, k)) return false;
    u.aim = ang; u.face = Math.cos(ang) < 0 ? -1 : 1; spend(k);
    if (k === 'bat') {
      ev('bat', { x: u.x + Math.cos(ang) * 24, y: u.y - 18 + Math.sin(ang) * 24, ang });
      for (const e of batHits(u, ang)) { e.vx = Math.cos(ang) * (e.def.cls === 'tank' ? 190 : 430); e.vy = Math.min(Math.sin(ang), -0.25) * (e.def.cls === 'tank' ? 190 : 430); e.air = true; hurt(e, w.dmg); }
    } else if (k === 'shotgun') for (let i = -2; i <= 2; i++) S.proj.push(shot(u, k, ang + i * 0.06, 1));
    else { const p = shot(u, k, ang, clamp(pow, 0, 1)); if (p.drill) p.holes = []; S.proj.push(p); }
    if (k !== 'bat') ev('fire', { x: u.x + Math.cos(ang) * u.def.barrel, y: u.y - u.def.pv + Math.sin(ang) * u.def.barrel, ang, kind: k, u });
    endAct(); return true;
  };
  function batHits(u, ang) { const x = u.x + Math.cos(ang) * 24, y = u.y - 18 + Math.sin(ang) * 24; return S.units.filter(e => !e.dead && e !== u && Math.abs(e.x - x) < e.def.hw + 14 && Math.abs(e.y - 16 - y) < 32); }
  S.patient = u => { const w = WEAPONS.medkit; return alive(u.team).filter(a => a.hp < a.max && Math.hypot(a.x - u.x, a.y - u.y) < w.range).sort((a, b) => (b.max - b.hp) - (a.max - a.hp))[0] || null; };
  S.place = () => {
    const u = S.cur, k = S.weapon, w = WEAPONS[k]; if (S.phase !== 'aim' || u.air || w.mode !== 'place' || !S.canUse(u, k)) return false;
    if (k === 'medkit') { const a = S.patient(u); if (!a) return false; const h = Math.min(w.heal, a.max - a.hp); a.hp += h; a.dying = null; spend(k); ev('heal', { u: a, d: h, x: a.x, y: a.y - a.def.h }); endAct(); return true; }
    if (k === 'mine') S.mines.push({ x: u.x, y: u.y, vy: 0, team: u.team, fuse: 0 });
    else S.proj.push({ kind: k, x: u.x + u.face * 8, y: u.y - 9, vx: 0, vy: 0, t: 0, r: w.r, dmg: w.dmg, fuse: w.fuse, bouncy: 1, wind: 0, owner: u });
    spend(k); ev('plant', { x: u.x, y: u.y }); retreat(); return true;
  };
  S.teleSpot = (x, y) => { x = clamp(x, 45, W - 45); if (solid(x, y)) { let k = y; while (k > 0 && solid(x, k)) k--; y = k; } const g = top(x, y) - 1; return g < S.water - 6 ? { x, y: g } : null; };
  S.teleport = (x, y) => { const u = S.cur; if (S.phase !== 'aim' || u.air || !S.canUse(u, 'teleport')) return false; const q = S.teleSpot(x, y); if (!q) return false; ev('tele', { x: u.x, y: u.y - 16, x2: q.x, y2: q.y - 16 }); u.x = q.x; u.y = q.y; spend('teleport'); endAct(); return true; };
  S.strike = x => { if (S.phase !== 'aim' || !S.canUse(S.cur, 'air')) return false; x = clamp(x, 40, W - 40); const d = S.cur.face; S.jet = { x: d > 0 ? -160 : W + 160, y: 46, d, tx: x, n: 0 }; spend('air'); ev('jet', {}); endAct(); return true; };

  S.step = () => {
    S.t += DT;
    for (const u of S.units) stepUnit(u);
    for (const m of S.mines) {
      if (!solid(m.x, m.y + 1)) { m.vy += G * DT; let n = Math.ceil(m.vy * DT); while (n-- > 0 && !solid(m.x, m.y + 1)) m.y++; } else m.vy = 0;
      if (m.fuse) { m.fuse -= DT; if (m.fuse <= 0) { m.gone = true; blast(m.x, m.y - 4, WEAPONS.mine.r, WEAPONS.mine.dmg); } }
      else for (const u of S.units) if (!u.dead && u.team !== m.team && Math.abs(u.x - m.x) < u.def.hw * 0.5 + 12 && Math.abs(u.y - m.y) < 26) { m.fuse = 0.45; ev('beep', { x: m.x, y: m.y }); break; }
      if (m.y > S.water) m.gone = true;
    }
    S.mines = S.mines.filter(m => !m.gone);
    for (const v of S.cars) {
      if (v.fuse && (v.fuse -= DT) <= 0) { v.gone = true; ev('carboom', { x: v.x, y: v.y }); blast(v.x, v.y - 12, 44, 24); continue; }
      if (!solid(v.x, v.y + 1)) { let n = v.land ? 5 : 3; while (n-- > 0 && !solid(v.x, v.y + 1)) v.y++; } else v.land = true;
      if (v.y > S.water + 8) { v.gone = true; ev('splash', { x: v.x, y: S.water }); }
    }
    S.cars = S.cars.filter(v => !v.gone);
    for (const k of S.crates) {
      if (k.fuse && (k.fuse -= DT) <= 0) { k.gone = true; blast(k.x, k.y - 10, 40, 26); continue; }
      if (!solid(k.x, k.y + 1)) { let n = k.land ? 4 : 2; while (n-- > 0 && !solid(k.x, k.y + 1)) k.y++; } else k.land = true;
      if (k.y > S.water + 6) { k.gone = true; ev('splash', { x: k.x, y: S.water }); continue; }
      if (!k.fuse) for (const u of S.units) if (!u.dead && Math.abs(u.x - k.x) < u.def.hw + 12 && k.y > u.y - u.def.h - 4 && k.y - 24 < u.y) { open(k, u); break; }
    }
    S.crates = S.crates.filter(k => !k.gone);
    for (const f of S.fires) {
      f.t += DT; if (!solid(f.x, f.y + 1)) f.y += 3; f.tick -= DT;
      if (f.y > S.water) f.t = 9;
    }
    if (S.fires.length && (S.burn = (S.burn || 0) - DT) <= 0) { S.burn = 0.4; for (const u of S.units) if (!u.dead && S.fires.some(f => Math.abs(f.x - u.x) < u.def.hw + 7 && Math.abs(f.y - u.y) < 26)) hurt(u, 6); }
    S.fires = S.fires.filter(f => f.t < 1.8);
    if (S.jet) {
      const j = S.jet; j.x += j.d * 900 * DT;
      while (j.n < 5 && (j.x - (j.tx + j.d * (j.n - 2) * 38)) * j.d >= 0) { S.proj.push({ kind: 'bomb', x: j.tx + j.d * (j.n - 2) * 38, y: j.y + 12, vx: 0, vy: 120, t: 0, r: WEAPONS.air.r, dmg: WEAPONS.air.dmg, wind: 0 }); j.n++; ev('drop', {}); }
      if (j.x < -300 || j.x > W + 300) S.jet = null;
    }
    const list = S.proj; S.proj = [];
    for (const p of list) {
      const r = stepProj(p, targets());
      if (p.bounce > 40) ev('bounce', { x: p.x, y: p.y }); p.bounce = 0;
      if (p.holes && p.holes.length) { p.holes.forEach(([x, y], i) => { if (i % 2 === 0) dig(x, y, 8); }); p.holes = []; ev('gerudi', { x: p.x, y: p.y }); }
      if (r === 'boom' && p.kind === 'api') S.fires.push({ x: p.x, y: p.y - 2, t: rnd() * 0.3 });
      else if (r === 'boom') {
        blast(p.x, p.y, p.r, p.dmg);
        if (p.kind === 'napalm') for (let i = 0; i < 9; i++) S.proj.push({ kind: 'api', x: p.x, y: p.y - 5, vx: (i - 4) * 36 + (rnd() - 0.5) * 20, vy: -110 - rnd() * 110, t: -9, r: 0, dmg: 0, wind: 0 });
        if (p.hops > 0) S.proj.push({ ...p, y: p.y - 4, vx: p.vx * 0.7, vy: -Math.max(220, Math.abs(p.vy) * 0.6), hops: p.hops - 1, t: 0.05 });
      }
      else if (r === 'split') { ev('split', { x: p.x, y: p.y }); for (let i = -2; i <= 2; i++) S.proj.push({ kind: 'bomblet', x: p.x, y: p.y, vx: p.vx + i * 42, vy: p.vy - 60 + Math.abs(i) * 14, t: 0, r: p.r, dmg: p.dmg, wind: p.wind, owner: p.owner }); }
      else if (r === 'gone') { if (p.y > S.water && p.x > 0 && p.x < W) ev('splash', { x: p.x, y: S.water }); }
      else S.proj.push(p);
    }
    if (live()) { S.timer -= DT; if (S.timer <= 0) { if (S.phase === 'aim') ev('timeout', {}); endAct(); } }
    else if (S.phase === 'act') {
      const busy = S.proj.length || S.jet || S.fires.length || S.mines.some(m => m.fuse) || S.crates.some(k => k.fuse) || S.cars.some(v => v.fuse || !v.land && S.phase !== 'aim') || S.units.some(u => u.eject) || S.units.some(u => !u.dead && (u.air || u.dying != null));
      S.busy = (S.busy || 0) + DT; if (S.busy > 20) { S.proj = []; S.jet = null; S.fires = []; }   // pengaman: giliran mesti habis
      S.wait = busy ? 0 : S.wait + DT;
      if (S.wait > 0.9) {
        const a = left();
        if (a.length < 2) { S.phase = 'over'; S.winner = a.length ? a[0] : -1; ev('over', { winner: S.winner }); }
        else {
          if (S.turn === FLOOD_TURN) ev('flood', {});
          if (S.turn >= FLOOD_TURN) { S.water -= 14; S.wait = -0.9; S.phase = 'flood'; } else nextTeam();
        }
      }
    } else if (S.phase === 'flood') {   // bagi masa siapa yang tenggelam untuk tenggelam
      S.wait += DT; if (S.wait >= 0) { if (left().length < 2) { S.phase = 'act'; S.wait = 0.9; } else nextTeam(); }
    }
  };

  // ---------- AI ----------
  // Kiraan dipecah ikut frame (generator) supaya phone lama tak tersangkut masa AI berfikir.
  const ai = { st: 'think', t: 0 };
  const sum = (team, x, y, r, dmg) => { let s = 0; for (const u of S.units) { if (u.dead) continue; const hp = u.armor || u.hp, d = Math.min(hp, dmgAt(u, x, y, r, dmg)); if (d) s += (u.team === team ? -1.4 : 1) * (d + (d >= hp ? u.armor ? 12 : (u.team === team && alive(team).length === 1 ? 120 : 30) : 0)); } return s; };
  function evalShot(u, k, a, p) {
    const w = WEAPONS[k], q = shot(u, k, a, p), all = targets(); let r = null;
    for (let i = 0; i < 420; i++) { r = stepProj(q, all); if (r === 'split') { q.kind = 'bomblet'; r = null; } if (r) break; }
    if (r !== 'boom') return -99;
    const [R, D] = k === 'cluster' ? [60, 46] : k === 'napalm' ? [58, 36] : k === 'shotgun' ? [14, 38] : [q.r, q.dmg];
    let near = 1e9; for (const e of foes(u.team)) near = Math.min(near, Math.hypot(e.x - q.x, e.y - q.y));
    return sum(u.team, q.x, q.y, R, D) - (w.cost || 0) - near * 0.01;
  }
  function* plan(u) {
    let best = { s: -1e9, k: u.def.main, a: u.aim, p: 0.6 }, n = 0;
    const tryIt = (k, a, p) => { const s = evalShot(u, k, a, p); if (s > best.s) best = { s, k, a, p }; };
    for (const k of ORDER) {
      const w = WEAPONS[k]; if (w.mode !== 'aim' || k === 'bat' || !S.canUse(u, k)) continue;
      if (w.flat) { for (const e of foes(u.team)) for (const o of [0.3, 0.5, 0.8]) { tryIt(k, Math.atan2(e.y - e.def.h * o - (u.y - u.def.pv), e.x - u.x), 1); } yield; continue; }
      for (let i = 0; i <= 28; i++) for (let j = 2; j <= 12; j++) { tryIt(k, -Math.PI + 0.12 + i * (Math.PI - 0.24) / 28, j / 12); if (++n % 45 === 0) yield; }
    }
    if (!WEAPONS[best.k].flat) for (let st = 0.05; st > 0.004; st /= 2) { for (const [da, dp] of [[st, 0], [-st, 0], [0, st], [0, -st]]) tryIt(best.k, best.a + da, clamp(best.p + dp, 0, 1)); yield; }
    if (S.canUse(u, 'air')) for (const e of foes(u.team)) { let s = -14; for (let i = -2; i <= 2; i++) { const x = e.x + i * 38; let y = top(x, 0); if (Math.abs(x - e.x) < e.def.hw) y = Math.min(y, e.y - e.def.h); s += sum(u.team, x, y, WEAPONS.air.r, WEAPONS.air.dmg); } if (s > best.s && s > 45) best = { s, k: 'air', x: e.x }; }
    if (S.canUse(u, 'medkit')) { const m = S.patient(u); if (m && m.max - m.hp >= 30 && best.s < 45) best = { s: 45, k: 'medkit' }; }
    if (S.canUse(u, 'dinamit')) { const s = sum(u.team, u.x, u.y - 9, 80, 75) + 1.4 * 75; if (foes(u.team).some(e => Math.hypot(e.x - u.x, e.y - u.y) < 60) && s > best.s + 10) best = { s, k: 'dinamit' }; }
    if (S.has(u, 'bat')) for (const f of [1, -1]) { const a = f > 0 ? -0.6 : Math.PI + 0.6, h = batHits(u, a); if (!h.length || h.some(e => e.team === u.team)) continue; const edge = h.some(e => e.def.cls === 'askar' && (f > 0 ? W - e.x : e.x) < 300); const s = edge ? 80 : 16; if (s > best.s) best = { s, k: 'bat', a, p: 1 }; }
    return best;
  }
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.4;
  S.aiStep = lv => {
    if (S.phase === 'retreat') { const m = S.proj[0] || S.mines[S.mines.length - 1]; if (m && !S.cur.air) { ai.run = ai.run || (S.cur.x > W - 200 ? -1 : S.cur.x < 200 ? 1 : foes(S.team).some(e => Math.abs(e.x - S.cur.x - 60) < 70) ? -1 : 1); const ahead = top(S.cur.x + ai.run * 22, S.cur.y - 40); if (Math.abs(S.cur.x - m.x) < 170 && ahead < S.water - 10) { const x = S.cur.x; S.walk(ai.run); if (S.cur.x === x) S.jump(); } } return; }
    if (S.phase !== 'aim') { ai.st = 'think'; ai.t = 0; ai.gen = ai.done = null; ai.run = 0; ai.sought = false; return; }
    const L = AI_LV[lv], u = S.cur; ai.t += DT;
    if (u.air) return;
    if (ai.st === 'think' && !ai.sought && ai.t > 0.4) {   // kejar peti yang sempat dicapai
      ai.sought = true; const g = S.crates.concat(u.armor ? [] : S.cars.filter(v => v.armor > 25 && !v.fuse)).filter(k => Math.abs(k.x - u.x) < Math.min(u.fuel - 15, 190) && Math.abs((k.land ? k.y : top(k.x, 0)) - u.y) < 90).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0];
      if (g) { ai.st = 'peti'; ai.goal = g; ai.t = 0; ai.gen = ai.done = null; }
    }
    if (ai.st === 'peti') {
      const g = ai.goal, d = Math.sign(g.x - u.x) || 1, ahead = top(u.x + d * 22, u.y - 40), near = Math.abs(g.x - u.x) < 6;
      if (g.def && S.nearCar(u) === g) { S.board(); ai.st = 'think'; ai.t = 0; return; }
      if (g.gone || ai.t > 5 || u.fuel <= 0 || !near && ahead > Math.min(u.y + 75, S.water - 10) || S.mines.some(m => m.team !== u.team && Math.abs(m.x - (u.x + d * 25)) < 35)) { ai.st = 'think'; ai.t = 0; return; }
      if (!near) { const x = u.x; S.walk(d); if (u.x === x && !S.jump()) ai.t = 9; } return;
    }
    if (ai.st === 'think') {
      ai.gen = ai.gen || plan(u); if (!ai.done) { const r = ai.gen.next(); if (r.done) ai.done = r.value; return; }
      if (ai.t < L.think) return;
      ai.plan = ai.done; ai.done = ai.gen = null; ai.t = 0;
      if (ai.plan.s < 8 && u.fuel > 20 && !ai.walked) { ai.st = 'walk'; let e = foes(u.team).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0]; ai.dir = Math.sign(e.x - u.x) || 1; } else ai.st = 'aim';
    } else if (ai.st === 'walk') {
      const ahead = top(u.x + ai.dir * 22, u.y - 40), mine = S.mines.some(m => m.team !== u.team && Math.abs(m.x - (u.x + ai.dir * 30)) < 40);
      if (ai.t > 1.6 || ahead > Math.min(u.y + 70, S.water - 10) || mine || u.fuel <= 0) { ai.walked = true; ai.st = 'think'; ai.t = 0; return; }
      const x = u.x; S.walk(ai.dir); if (u.x === x && !S.jump()) ai.t = 9;
    } else if (ai.st === 'aim') {
      const p = ai.plan; S.setWeapon(p.k);
      if (WEAPONS[p.k].mode === 'place') { if (ai.t > 0.7) { ai.walked = false; if (!S.place()) ai.st = 'think'; } return; }
      if (p.k === 'air') { if (ai.t > 0.7) { ai.walked = false; S.strike(p.x + gauss() * L.ang * 400); } return; }
      if (p.fa == null) { p.fa = p.a + gauss() * L.ang; p.fp = clamp(p.p + gauss() * L.pow, 0.05, 1); p.a0 = u.aim; if (Math.cos(p.fa) < 0 !== u.face < 0) { u.face *= -1; p.a0 = Math.PI - p.a0; } p.a0 = p.fa + Math.atan2(Math.sin(p.a0 - p.fa), Math.cos(p.a0 - p.fa)); }
      const k = clamp(ai.t / 0.9, 0, 1), e = k * k * (3 - 2 * k); u.aim = p.a0 + (p.fa - p.a0) * e; u.power = p.fp * e;
      if (ai.t > 1.15) { u.power = 0; ai.walked = false; S.fire(p.fa, p.fp); }
    }
  };
  startTurn();
  return S;
}
const api = { create, UNITS, WEAPONS, ORDER, TYPES, TANKS, MAX_UNITS, W, H, DT, TURN_TIME };
if (typeof module !== 'undefined') module.exports = api; else root.Kebal = api;
})(this);
