/* Kebal! — enjin tulen (tiada DOM). Semua nombor rasa/balance ada kat UNITS, WEAPONS dan AI_LV. */
(function (root) {
'use strict';
const W = 1280, H = 600, G = 520, DT = 1 / 60;
const UNITS = {
  tank:   { hp: 100, hw: 27, h: 32, rad: 20, speed: 60, fuel: 120, climb: 2, vmax: 900, barrel: 34 },
  askar:  { hp: 50,  hw: 9,  h: 32, rad: 13, speed: 95, fuel: 190, climb: 3, vmax: 720, barrel: 22 },
};
const WEAPONS = {
  shell:   { name: 'Meriam',    who: 'both',  ammo: Infinity, wind: 1 },
  grenade: { name: 'Bom tangan', who: 'askar', ammo: Infinity, wind: 0, vmax: 600, r: 50, dmg: 44, fuse: 3 },
  cluster: { name: 'Bom kluster', who: 'tank', ammo: 2, wind: 1, r: 30, dmg: 20 },
  mine:    { name: 'Periuk api', who: 'askar', ammo: 2, r: 52, dmg: 46 },
  air:     { name: 'Airstrike', who: 'both',  ammo: 1, r: 40, dmg: 28 },
};
const SHELL = { tank: { r: 48, dmg: 48 }, askar: { r: 36, dmg: 34 } };
const AI_LV = [
  { ang: 0.15, pow: 0.10, think: 1.1 },
  { ang: 0.055, pow: 0.045, think: 0.9 },
  { ang: 0.015, pow: 0.014, think: 0.7 },
];
const TURN_TIME = 45, FLOOD_TURN = 24;
const ORDER = ['shell', 'grenade', 'cluster', 'mine', 'air'];

function rngOf(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function create(opt) {
  opt = opt || {};
  const rnd = rngOf(opt.seed == null ? Math.random() * 2 ** 32 : opt.seed);
  const S = {
    W, H, rnd, units: [], proj: [], mines: [], events: [], ammo: [{}, {}], turn: 0, team: opt.first || 0, phase: 'aim', t: 0,
    timer: TURN_TIME, wind: 0, water: H - 20, winner: null, jet: null, weapon: 'shell', idx: [-1, -1], cur: null, wait: 0, lastWeapon: ['shell', 'shell'],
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
  const spots = [[0.09, 'askar'], [0.2, 'tank'], [0.31, 'askar']];
  for (let t = 0; t < 2; t++) {
    spots.forEach(([f, type], i) => {
      const x = Math.round((t ? 1 - f : f) * W + (rnd() - 0.5) * 30), u = UNITS[type];
      S.units.push({ id: t * 3 + i, team: t, type, x, y: top(x, 0) - 1, vx: 0, vy: 0, air: false, face: t ? -1 : 1, aim: t ? Math.PI + 0.7 : -0.7, power: 0, hp: u.hp, max: u.hp, fuel: u.fuel, dead: false, walk: 0, def: u });
    });
    for (const k of ORDER) S.ammo[t][k] = WEAPONS[k].ammo;
  }
  const alive = S.alive = t => S.units.filter(u => !u.dead && (t == null || u.team === t));
  const mid = u => ({ x: u.x, y: u.y - u.def.h * 0.5 });

  function hurt(u, d) {
    d = Math.round(d); if (u.dead || d <= 0) return;
    u.hp = Math.max(0, u.hp - d); ev('hurt', { u, d, x: u.x, y: u.y - u.def.h });
    if (u === S.cur && S.phase === 'aim') endAct();
    if (u.hp <= 0) u.dying = 0.35;
  }
  function kill(u, how) {
    if (u.dead) return; u.dead = true; u.hp = 0; ev('die', { u, x: u.x, y: u.y, how });
    if (u === S.cur && S.phase === 'aim') endAct();
    if (how !== 'water' && u.type === 'tank') blast(u.x, u.y - 12, 42, 18);
  }
  const dmgAt = S.dmgAt = (u, x, y, r, dmg) => { const m = mid(u), d = Math.max(0, Math.hypot(m.x - x, m.y - y) - u.def.rad), R = r * 1.25; return d >= R ? 0 : dmg * (1 - 0.75 * d / R); };
  function blast(x, y, r, dmg) {
    dig(x, y, r); ev('boom', { x, y, r });
    for (const u of S.units) {
      if (u.dead) continue; const d = dmgAt(u, x, y, r, dmg); if (!d) continue;
      const m = mid(u), dx = m.x - x, dy = m.y - y - 8, l = Math.hypot(dx, dy) || 1, k = (u.type === 'tank' ? 3.2 : 6.5) * d;
      u.vx += dx / l * k; u.vy += Math.min(dy / l * k, 0) - k * 0.45; u.air = true; hurt(u, d);
    }
    for (const m of S.mines) if (!m.fuse && Math.hypot(m.x - x, m.y - y) < r * 1.2) m.fuse = 0.15;
  }
  function land(u) {
    if (u.vy > 430) hurt(u, (u.vy - 430) * 0.12);
    if (u.vy > 160) ev('land', { x: u.x, y: u.y });
    u.vx = u.vy = 0; u.air = false;
  }
  function stepUnit(u) {
    if (u.dead) return;
    if (!u.air && !solid(u.x, u.y + 1)) u.air = true;
    if (u.air) {
      u.vy = Math.min(u.vy + G * DT, 900);
      const n = Math.ceil(Math.max(Math.abs(u.vx), Math.abs(u.vy)) * DT) || 1, sx = u.vx * DT / n, sy = u.vy * DT / n;
      for (let i = 0; i < n; i++) {
        if (solid(u.x + sx + Math.sign(sx) * 6, u.y - u.def.h * 0.5)) { u.vx *= -0.3; break; }
        u.x += sx;
        if (u.vy < 0 && solid(u.x, u.y + sy - u.def.h)) { u.vy = 0; break; }
        u.y += sy;
        if (u.vy >= 0 && solid(u.x, u.y + 1)) { while (solid(u.x, u.y)) u.y--; land(u); break; }
      }
    }
    if (u.y > S.water + 8) return kill(u, 'water');
    if (u.dying != null && (u.dying -= DT) <= 0) kill(u, 'boom');
  }

  // ---------- peluru ----------
  // Dipakai oleh game DAN oleh AI, jadi apa yang AI kira memang sama dengan apa yang jadi.
  function stepProj(p, units) {
    p.t += DT; p.vx += (p.wind || 0) * DT; p.vy += G * DT;
    const n = Math.ceil(Math.hypot(p.vx, p.vy) * DT / 4) || 1, sx = p.vx * DT / n, sy = p.vy * DT / n;
    for (let i = 0; i < n; i++) {
      const nx = p.x + sx, ny = p.y + sy;
      if (solid(nx, ny)) {
        if (p.kind !== 'grenade') { p.x = nx; p.y = ny; return 'boom'; }
        let ax = 0, ay = 0; for (let a = 0; a < 16; a++) { const c = Math.cos(a * 0.3927), s = Math.sin(a * 0.3927); if (solid(nx + c * 7, ny + s * 7)) { ax -= c; ay -= s; } }
        const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l; const dot = p.vx * ax + p.vy * ay;
        if (dot < 0) { p.vx = (p.vx - 1.45 * dot * ax) * 0.8; p.vy = (p.vy - 1.45 * dot * ay) * 0.8; }
        if (Math.hypot(p.vx, p.vy) < 28) p.vx = p.vy = 0; p.bounce = -dot; break;
      }
      p.x = nx; p.y = ny;
      if (p.kind !== 'grenade') for (const u of units) if (!u.dead && (u !== p.owner || p.t > 0.4) && Math.abs(p.x - u.x) < u.def.hw && p.y < u.y + 2 && p.y > u.y - u.def.h) return 'boom';
    }
    if (p.kind === 'grenade' && p.t >= p.fuse) return 'boom';
    if (p.kind === 'cluster' && p.vy > 60 && p.t > 0.35) return 'split';
    if (p.y > S.water || p.x < -500 || p.x > W + 500) return 'gone';
    return null;
  }
  function shot(u, wep, ang, pow, x0, y0) {
    const w = WEAPONS[wep], vm = Math.min(w.vmax || 1e9, u.def.vmax), v = vm * (0.12 + 0.88 * pow);
    const cx = (x0 == null ? u.x : x0), cy = (y0 == null ? u.y : y0) - u.def.h * 0.68;
    let x = cx + Math.cos(ang) * u.def.barrel, y = cy + Math.sin(ang) * u.def.barrel; if (solid(x, y)) { x = cx; y = cy; }
    const s = wep === 'shell' ? SHELL[u.type] : w;
    return { kind: wep, x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: 0, r: s.r, dmg: s.dmg, fuse: w.fuse, wind: S.wind * 14 * (w.wind || 0), owner: u };
  }
  S.preview = (u, wep, ang, pow, secs) => { const p = shot(u, wep, ang, pow), out = []; for (let i = 0; i < secs * 60; i++) { if (stepProj(p, [])) break; if (i % 4 === 3) out.push([p.x, p.y]); } return out; };

  // ---------- giliran ----------
  S.canUse = (u, k) => (WEAPONS[k].who === 'both' || WEAPONS[k].who === u.type) && S.ammo[u.team][k] > 0;
  S.setWeapon = k => { if (S.phase === 'aim' && S.canUse(S.cur, k)) { S.weapon = k; S.lastWeapon[S.team] = k; return true; } return false; };
  function focus(u) { S.cur = u; u.fuel = u.def.fuel; S.weapon = S.canUse(u, S.lastWeapon[u.team]) ? S.lastWeapon[u.team] : 'shell'; }
  S.select = u => { if (S.phase !== 'aim' || u.dead || u.dying != null || u.team !== S.team || S.moved || u === S.cur) return false; S.idx[S.team] = u.id % 3; focus(u); ev('select', { u }); return true; };
  function startTurn() {
    S.phase = 'aim'; S.timer = TURN_TIME; S.moved = false; S.turn++;
    if (S.turn > 1) S.wind = clamp(Math.round((S.rnd() * 2 - 1) * 5), -5, 5);   // turn pertama tiada angin
    for (let i = 0; i < 3; i++) { S.idx[S.team] = (S.idx[S.team] + 1) % 3; const u = S.units[S.team * 3 + S.idx[S.team]]; if (!u.dead) { focus(u); break; } }
    ev('turn', { team: S.team });
  }
  function endAct() { if (S.phase === 'aim') { S.phase = 'act'; S.wait = 0; } }
  const spend = k => { S.ammo[S.team][k]--; };
  S.walk = dir => {
    const u = S.cur; if (S.phase !== 'aim' || u.air || u.dead || !dir) return;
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
  S.jump = () => { const u = S.cur; if (S.phase !== 'aim' || u.type !== 'askar' || u.air || u.fuel < 30) return false; u.fuel -= 30; u.vy = -300; u.vx = u.face * 130; u.air = true; S.moved = true; ev('jump', { x: u.x, y: u.y }); return true; };
  S.fire = (ang, pow) => {
    const u = S.cur, k = S.weapon; if (S.phase !== 'aim' || u.air || k === 'mine' || k === 'air' || !S.canUse(u, k)) return false;
    u.aim = ang; u.face = Math.cos(ang) < 0 ? -1 : 1; const p = shot(u, k, ang, clamp(pow, 0, 1)); S.proj.push(p); spend(k);
    ev('fire', { x: p.x, y: p.y, ang, kind: k, u }); endAct(); return true;
  };
  S.plant = () => { const u = S.cur; if (S.phase !== 'aim' || u.air || !S.canUse(u, 'mine')) return false; S.mines.push({ x: u.x, y: u.y, vy: 0, team: u.team, fuse: 0 }); spend('mine'); ev('plant', { x: u.x, y: u.y }); endAct(); return true; };
  S.strike = x => { if (S.phase !== 'aim' || !S.canUse(S.cur, 'air')) return false; x = clamp(x, 40, W - 40); const d = S.team ? -1 : 1; S.jet = { x: d > 0 ? -160 : W + 160, y: 46, d, tx: x, n: 0 }; spend('air'); ev('jet', {}); endAct(); return true; };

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
    if (S.jet) {
      const j = S.jet; j.x += j.d * 900 * DT;
      while (j.n < 5 && (j.x - (j.tx + j.d * (j.n - 2) * 38)) * j.d >= 0) { S.proj.push({ kind: 'bomb', x: j.tx + j.d * (j.n - 2) * 38, y: j.y + 12, vx: 0, vy: 120, t: 0, r: WEAPONS.air.r, dmg: WEAPONS.air.dmg, wind: 0 }); j.n++; ev('drop', {}); }
      if (j.x < -300 || j.x > W + 300) S.jet = null;
    }
    const list = S.proj; S.proj = [];
    for (const p of list) {
      const r = stepProj(p, S.units);
      if (p.bounce > 40) ev('bounce', { x: p.x, y: p.y }); p.bounce = 0;
      if (r === 'boom') blast(p.x, p.y, p.r, p.dmg);
      else if (r === 'split') { ev('split', { x: p.x, y: p.y }); for (let i = -2; i <= 2; i++) S.proj.push({ kind: 'bomblet', x: p.x, y: p.y, vx: p.vx + i * 42, vy: p.vy - 60 + Math.abs(i) * 14, t: 0, r: p.r, dmg: p.dmg, wind: p.wind, owner: p.owner }); }
      else if (r === 'gone') { if (p.y > S.water && p.x > 0 && p.x < W) ev('splash', { x: p.x, y: S.water }); }
      else S.proj.push(p);
    }
    if (S.phase === 'aim') { S.timer -= DT; if (S.timer <= 0) { ev('timeout', {}); endAct(); } }
    else if (S.phase === 'act') {
      const busy = S.proj.length || S.jet || S.mines.some(m => m.fuse) || S.units.some(u => !u.dead && (u.air || u.dying != null));
      S.wait = busy ? 0 : S.wait + DT;
      if (S.wait > 0.9) {
        const a = alive(0).length, b = alive(1).length;
        if (!a || !b) { S.phase = 'over'; S.winner = a ? 0 : b ? 1 : -1; ev('over', { winner: S.winner }); }
        else {
          if (S.turn === FLOOD_TURN) ev('flood', {});
          if (S.turn >= FLOOD_TURN) { S.water -= 14; S.wait = -0.9; S.phase = 'flood'; } else { S.team ^= 1; startTurn(); }
        }
      }
    } else if (S.phase === 'flood') {   // bagi masa siapa yang tenggelam untuk tenggelam
      S.wait += DT; if (S.wait >= 0) { if (!alive(0).length || !alive(1).length) { S.phase = 'act'; S.wait = 0.9; S.turn = Math.max(S.turn, 1); } else { S.team ^= 1; startTurn(); } }
    }
  };

  // ---------- AI ----------
  const ai = { st: 'think', t: 0 };
  const sum = (team, x, y, r, dmg, ox, o) => { let s = 0; for (const u of S.units) { if (u.dead) continue; const d = Math.min(u.hp, dmgAt(u === o ? Object.assign({}, u, { x: ox }) : u, x, y, r, dmg)); if (d) s += (u.team === team ? -1.4 : 1) * (d + (d >= u.hp ? 30 : 0)); } return s; };
  function trace(u, k, a, p) { const q = shot(u, k, a, p); for (let i = 0; i < 420; i++) { const r = stepProj(q, S.units); if (r === 'split') q.kind = 'bomblet'; else if (r === 'boom') return q; else if (r) return null; } return null; }
  function evalShot(u, k, a, p) {
    const q = trace(u, k, a, p); if (!q) return -99;
    let s = k === 'cluster' ? sum(u.team, q.x, q.y, 60, 46) - 6 : sum(u.team, q.x, q.y, q.r, q.dmg);
    let near = 1e9; for (const e of alive(u.team ^ 1)) near = Math.min(near, Math.hypot(e.x - q.x, e.y - q.y));
    return s - near * 0.01;
  }
  S.aiPlan = u => {
    let best = { s: -1e9, k: 'shell', a: u.aim, p: 0.6 };
    for (const k of ['shell', 'grenade', 'cluster']) {
      if (!S.canUse(u, k)) continue;
      for (let i = 0; i <= 30; i++) for (let j = 2; j <= 12; j++) { const a = -Math.PI + 0.12 + i * (Math.PI - 0.24) / 30, p = j / 12, s = evalShot(u, k, a, p); if (s > best.s) best = { s, k, a, p }; }
    }
    for (let step = 0.05; step > 0.004; step /= 2) for (const [da, dp] of [[step, 0], [-step, 0], [0, step], [0, -step]]) { const a = best.a + da, p = clamp(best.p + dp, 0, 1), s = evalShot(u, best.k, a, p); if (s > best.s) best = { s, k: best.k, a, p }; }
    if (S.canUse(u, 'air')) for (const e of alive(u.team ^ 1)) { let s = -14; for (let i = -2; i <= 2; i++) { const x = e.x + i * 38; let y = top(x, 0); if (Math.abs(x - e.x) < e.def.hw) y = Math.min(y, e.y - e.def.h); s += sum(u.team, x, y, WEAPONS.air.r, WEAPONS.air.dmg); } if (s > best.s && s > 45) best = { s, k: 'air', x: e.x }; }
    return best;
  };
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.4;
  S.aiStep = lv => {
    if (S.phase !== 'aim') { ai.st = 'think'; ai.t = 0; return; }
    const L = AI_LV[lv], u = S.cur; ai.t += DT;
    if (u.air) return;
    if (ai.st === 'think') {
      if (ai.t < L.think) return;
      ai.plan = S.aiPlan(u); ai.t = 0;
      if (ai.plan.s < 8 && u.fuel > 20 && !ai.walked) { ai.st = 'walk'; let e = alive(u.team ^ 1).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0]; ai.dir = Math.sign(e.x - u.x) || 1; } else ai.st = 'aim';
    } else if (ai.st === 'walk') {
      const ahead = top(u.x + ai.dir * 22, u.y - 40), mine = S.mines.some(m => m.team !== u.team && Math.abs(m.x - (u.x + ai.dir * 30)) < 40);
      if (ai.t > 1.6 || ahead > Math.min(u.y + 70, S.water - 10) || mine || u.fuel <= 0) { ai.walked = true; ai.st = 'think'; ai.t = 0; return; }
      const x = u.x; S.walk(ai.dir); if (u.x === x && !S.jump()) ai.t = 9;
    } else if (ai.st === 'aim') {
      const p = ai.plan; S.setWeapon(p.k);
      if (p.k === 'air') { if (ai.t > 0.7) { ai.walked = false; S.strike(p.x + gauss() * L.ang * 400); } return; }
      if (p.fa == null) { p.fa = p.a + gauss() * L.ang; p.fp = clamp(p.p + gauss() * L.pow, 0.05, 1); p.a0 = u.aim; if (Math.cos(p.fa) < 0 !== u.face < 0) { u.face *= -1; p.a0 = Math.PI - p.a0; } p.a0 = p.fa + Math.atan2(Math.sin(p.a0 - p.fa), Math.cos(p.a0 - p.fa)); }
      const k = clamp(ai.t / 0.9, 0, 1), e = k * k * (3 - 2 * k); u.aim = p.a0 + (p.fa - p.a0) * e; u.power = p.fp * e;
      if (ai.t > 1.15) { u.power = 0; ai.walked = false; S.fire(p.fa, p.fp); }
    }
  };
  startTurn();
  return S;
}
const api = { create, UNITS, WEAPONS, ORDER, W, H, DT, TURN_TIME };
if (typeof module !== 'undefined') module.exports = api; else root.Kebal = api;
})(this);
