/* Kebal! — lukisan, kawalan, bunyi. Peraturan game ada dalam core.js. */
(() => {
'use strict';
const K = window.Kebal, { W, H, DT } = K, $ = s => document.querySelector(s), INK = '#1d2433';
const app = $('#app'), cv = $('#cv'), main = cv.getContext('2d'), TC = ['#ff5a4f', '#2f9bff', '#3fc46b', '#b673f5'], TD = ['#c93a3a', '#1c6fd0', '#26934a', '#8747c9'], TN = ['Merah', 'Biru', 'Hijau', 'Ungu'];
let c = main;
const KEY = 'mycozyworld_kebal_v1';
let save = { lv: 0, mute: false, shot: false, n: 2, size: 3, ai: [false, true, true, true], squads: [0, 1, 2, 3].map(() => ['askar', 'tank', 'sniper', 'laju', 'medik', 'berat']) }; try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

// ---------- skrin ----------
let vw = 1, vh = 1, dpr = 1, sc = 1, ox = 0, oy = 0, rot = false;
function fit() {
  const w = innerWidth, h = innerHeight; rot = h > w; app.classList.toggle('rot', rot);
  vw = rot ? h : w; vh = rot ? w : h;
  app.style.width = vw + 'px'; app.style.height = vh + 'px'; app.style.transform = rot ? `translateX(${w}px) rotate(90deg)` : '';
  dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  sc = Math.min(vw / W, vh / 560); ox = (vw - W * sc) / 2; oy = vh - H * sc;
}
addEventListener('resize', fit); fit();
const local = e => rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
const world = p => ({ x: (p.x - ox) / sc, y: (p.y - oy) / sc });

// ---------- bunyi ----------
let ac, out, nbuf;
function audio() { if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) {} }
function tone(f0, f1, t, type, v, del) { if (!ac || save.mute) return; const n = ac.currentTime + (del || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(v || 0.2, n); g.gain.exponentialRampToValueAtTime(0.001, n + t); o.connect(g); g.connect(out); o.start(n); o.stop(n + t); }
function noise(f0, f1, t, v) { if (!ac || save.mute) return; const n = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.001, n + t); s.connect(f); f.connect(g); g.connect(out); s.start(n, Math.random() * 0.3, t); }

// ---------- tema ----------
const THEMES = [
  { sky: ['#ffb27a', '#ff8a70'], far: '#e86f68', near: '#c4545f', land: '#6f3b52', top: '#ffd166', dirt: '#5a2e44', water: '#3d2440', dot: '#ffe0b0' },
  { sky: ['#8fdcf0', '#c8f0ea'], far: '#93cfc4', near: '#6db59d', land: '#8a5a3c', top: '#7ccf4f', dirt: '#6f452d', water: '#2f86b8', dot: '#ffffff' },
  { sky: ['#20386b', '#37598f'], far: '#2f4d80', near: '#2a4270', land: '#7f9cc4', top: '#f4fbff', dirt: '#6582ad', water: '#142547', dot: '#ffffff' },
  { sky: ['#123a3f', '#1d5a55'], far: '#1b514f', near: '#184744', land: '#2f8a63', top: '#b6e05a', dirt: '#226b4d', water: '#0b2629', dot: '#d9f7a0' },
];
let S = null, th = THEMES[1], TS = 2, land = document.createElement('canvas'), stars = [];
function paintLand() {
  land.width = W * TS; land.height = H * TS; const g = land.getContext('2d'); g.scale(TS, TS); g.clearRect(0, 0, W, H);
  const line = off => { g.beginPath(); let on = false; for (let x = 0; x < W; x++) { const y = S.surf[x]; if (y > H) continue; if (!on) { g.moveTo(x, H + 20); on = true; } g.lineTo(x, y + off(x)); } g.lineTo(W - 34, H + 20); g.closePath(); };
  line(() => 0); g.fillStyle = th.top; g.fill();
  g.globalCompositeOperation = 'source-atop'; line(x => 11 + 3 * Math.sin(x / 14)); g.fillStyle = th.land; g.fill();
  line(x => 74 + 16 * Math.sin(x / 90 + 2)); g.fillStyle = th.dirt; g.fill(); g.globalCompositeOperation = 'source-over';
  for (const p of S.plats) { g.save(); g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI); g.closePath(); g.clip(); g.fillStyle = th.land; g.fillRect(p.x - p.rx, p.y, p.rx * 2, p.ry); g.fillStyle = th.top; g.fillRect(p.x - p.rx, p.y, p.rx * 2, 9); g.restore(); }
}
function carve(e) { const g = land.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = INK; g.globalAlpha = 0.45; g.beginPath(); g.arc(e.x, e.y, e.r + 6, 0, 7); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }

// ---------- keadaan ----------
let mode = 'demo', acc = 0, last = 0, clock = 0, slow = 0, stop = 0, shake = 0, parts = [], rings = [], nums = [], drag = null, held = 0, paused = false, wins = [0, 0, 0, 0], first = 0, telePt = null, wepKey = '', strikeX = null, overT = 0, lastTick = 0;
const isAI = t => mode === 'demo' || save.ai[t], myTurn = () => S && mode !== 'demo' && S.phase === 'aim' && !isAI(S.team) && !paused;
const canMove = () => S && mode !== 'demo' && (S.phase === 'aim' || S.phase === 'retreat') && !isAI(S.team) && !paused;
const humans = () => save.ai.slice(0, save.n).filter(a => !a).length;
const nameOf = t => isAI(t) ? 'AI ' + TN[t] : humans() === 1 ? 'Kau' : TN[t];
const randType = cls => { const q = K.TYPES.filter(k => !cls || K.UNITS[k].cls === cls); return q[Math.random() * q.length | 0]; };
function squadsFor() {   // AI dapat bilangan tank yang sama dengan pemain pertama, jenis je rawak
  const h = Math.max(0, save.ai.slice(0, save.n).indexOf(false)), ref = save.squads[h].slice(0, save.size);
  return Array.from({ length: save.n }, (_, t) => save.ai[t] ? ref.map(k => randType(K.UNITS[k].cls)) : save.squads[t].slice(0, save.size));
}
function begin(m) {
  mode = m; S = K.create(m === 'demo' ? { squads: [0, 1].map(() => [randType('askar'), randType('tank'), randType('askar'), randType('tank')]) } : { first: first % save.n, squads: squadsFor() }); th = THEMES[Math.random() * 4 | 0]; paintLand();
  stars = Array.from({ length: 22 }, () => [Math.random() * 1.4 - 0.2, Math.random(), 1.5 + Math.random() * 2.5]);
  parts = []; rings = []; nums = []; drag = null; held = 0; slow = stop = shake = acc = 0; overT = 0; paused = false; strikeX = telePt = null; wepKey = '';
  for (const id of ['menu', 'how', 'pause', 'over', 'setup', 'arsenal']) $('#' + id).classList.add('hidden');
  $('#hud').classList.toggle('hidden', m === 'demo'); if (m === 'demo') { $('#menu').classList.remove('hidden'); $('#banner').classList.remove('go'); return; }
  const side = t => `<div class="side"><b>${nameOf(t)}</b><div class="bar"><i id="h${t}" style="background:${TC[t]}"></i></div><span id="w${t}">${wins[t]}</span></div>`, half = Math.ceil(S.teams / 2);
  $('#topbar').className = 'n' + S.teams; $('#topbar').innerHTML = Array.from({ length: S.teams }, (_, t) => (t === half ? '<div id="clock"></div>' : '') + side(t)).join('');
  S.full = Array.from({ length: S.teams }, (_, t) => S.units.reduce((a, u) => a + (u.team === t ? u.max : 0), 0)); banner('Giliran ' + nameOf(S.team).replace('Kau', 'kau'));
}
function banner(t) { if (mode === 'demo') return; const b = $('#banner'); b.textContent = t; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
function puff(x, y, n, sp, cols, sz, g, life) { for (let i = 0; i < n && parts.length < 260; i++) { const a = Math.random() * 6.28, v = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.4, r: sz * (0.5 + Math.random()), c: cols[Math.random() * cols.length | 0], t: 0, l: life * (0.6 + Math.random() * 0.7), g }); } }
function handle(e) {
  const quiet = mode === 'demo';
  if (e.type === 'dig') carve(e);
  else if (e.type === 'boom') { rings.push({ x: e.x, y: e.y, r: e.r, t: 0 }); puff(e.x, e.y, 16, 190, ['#ffc531', '#ff7a3d', '#fff6e3'], 7, 200, 0.6); puff(e.x, e.y, 10, 230, [th.land, th.top, th.dirt], 5, 700, 0.9); shake = Math.min(16, shake + e.r * 0.2); if (!quiet) { noise(1500, 70, 0.55, 0.9); tone(130, 34, 0.4, 'sine', 0.7); if (navigator.vibrate && e.r > 40) try { navigator.vibrate(35); } catch (x) {} } }
  else if (e.type === 'hurt') nums.push({ x: e.x, y: e.y - 14, t: 0, s: '-' + e.d });
  else if (e.type === 'die') { if (!quiet) { slow = 0.75; stop = 0.07; } if (e.how === 'water') { puff(e.x, S.water, 18, 170, ['#fff', '#bfe8ff'], 5, 500, 0.8); if (!quiet) noise(900, 300, 0.4, 0.4); } else { puff(e.x, e.y - 14, 18, 260, [TC[e.u.team], TD[e.u.team], INK], 7, 600, 1.1); parts.push({ x: e.x, y: e.y - 26, vx: (Math.random() - 0.5) * 160, vy: -330, r: e.u.def.cls === 'tank' ? 15 : 8, c: TC[e.u.team], t: 0, l: 1.8, g: 520, helm: 1, a: 0, team: e.u.team }); } }
  else if (e.type === 'fire') { puff(e.x, e.y, 7, 90, ['#fff6e3', '#ffc531'], 5, 0, 0.3); if (!quiet) { e.kind === 'grenade' ? tone(300, 700, 0.12, 'triangle', 0.25) : e.kind === 'snipe' || e.kind === 'shotgun' ? (noise(5000, 600, 0.16, 0.7), tone(700, 80, 0.09, 'square', 0.25)) : (noise(2600, 300, 0.18, 0.5), tone(300, 60, 0.18, 'square', 0.25)); } shake += e.kind === 'grenade' ? 0 : 3; }
  else if (e.type === 'splash') { puff(e.x, e.y, 8, 120, ['#fff', '#bfe8ff'], 4, 500, 0.5); }
  else if (e.type === 'flood') banner('Air makin naik!');
  else if (e.type === 'turn') { drag = null; strikeX = null; lastTick = 0; if (!quiet) { banner('Giliran ' + nameOf(S.team).replace('Kau', 'kau')); hud(); } }
  else if (e.type === 'over') { overT = 1.3; if (e.winner >= 0) wins[e.winner]++; first++; }
  else if (e.type === 'crate') { if (!quiet) { tone(660, 880, 0.12, 'triangle', 0.2); tone(880, 1100, 0.14, 'triangle', 0.2, 0.12); } }
  else if (e.type === 'loot') { const t = e.heal ? '+' + e.heal + ' darah' : '+' + e.n + ' ' + K.WEAPONS[e.wep].name; nums.push({ x: e.x, y: e.y - 26, t: -0.8, s: t, c: e.heal ? '#7dff9a' : '#ffc531' }); puff(e.x, e.y + 14, 14, 130, ['#ffc531', '#fff'], 5, 100, 0.7); wepKey = ''; if (!quiet) [660, 880, 1175].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.22, i * 0.08)); }
  else if (e.type === 'retreat') { if (!quiet && !isAI(S.team)) banner('Lari!'); }
  else if (e.type === 'heal') { nums.push({ x: e.x, y: e.y - 14, t: 0, s: '+' + e.d, c: '#7dff9a' }); puff(e.x, e.y + 14, 12, 90, ['#7dff9a', '#fff'], 5, -120, 0.8); if (!quiet) { tone(520, 780, 0.15, 'triangle', 0.25); tone(780, 1040, 0.2, 'triangle', 0.25, 0.13); } }
  else if (e.type === 'tele') { puff(e.x, e.y, 16, 150, ['#8ff0ff', '#fff'], 6, 0, 0.5); puff(e.x2, e.y2, 16, 150, ['#8ff0ff', '#fff'], 6, 0, 0.5); if (!quiet) tone(300, 1500, 0.3, 'sine', 0.25); }
  else if (e.type === 'bat') { puff(e.x, e.y, 9, 170, ['#fff6e3', '#ffc531'], 5, 0, 0.3); shake += 4; if (!quiet) { noise(3000, 500, 0.09, 0.8); tone(220, 90, 0.1, 'square', 0.3); } }
  else if (e.type === 'gerudi') { puff(e.x, e.y, 2, 120, [th.land, th.top], 5, 500, 0.5); if (!quiet) tone(170, 120, 0.05, 'sawtooth', 0.12); }
  else if (!quiet) {
    if (e.type === 'bounce') tone(420, 240, 0.06, 'triangle', 0.2); else if (e.type === 'beep') { tone(1300, 1300, 0.07, 'square', 0.18); tone(1300, 1300, 0.07, 'square', 0.18, 0.14); tone(1600, 1600, 0.07, 'square', 0.18, 0.28); }
    else if (e.type === 'jump') tone(260, 560, 0.13, 'triangle', 0.2); else if (e.type === 'jet') noise(700, 2600, 1.2, 0.35); else if (e.type === 'drop') tone(1500, 500, 0.5, 'sine', 0.08); else if (e.type === 'split') tone(800, 1400, 0.1, 'square', 0.12); else if (e.type === 'plant') tone(500, 300, 0.1, 'square', 0.15); else if (e.type === 'select') tone(600, 900, 0.08, 'triangle', 0.2); else if (e.type === 'timeout') banner('Masa tamat');
  }
}
function finish() {
  const w = S.winner, me = humans() === 1; $('#oT').textContent = w < 0 ? 'Seri!' : nameOf(w) + ' menang!';
  $('#oP').textContent = w < 0 ? 'Semua habis serentak.' : `${S.alive(w).length} unit masih hidup selepas ${S.turn} giliran.`;
  for (let t = 0; t < S.teams; t++) $('#w' + t).textContent = wins[t]; $('#over').classList.remove('hidden');
  if (me && (w < 0 || isAI(w))) [440, 370, 300].forEach((f, i) => tone(f, f * 0.95, 0.25, 'triangle', 0.3, i * 0.2)); else [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.3, i * 0.13));
}

// ---------- HUD ----------
const s0 = `fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ICON = {
  shell: `<path ${s0} style="fill:#ff8a3d" d="M6 11h11q8 1 10 5-2 4-10 5H6z"/><path ${s0} d="M12 11v10"/>`,
  grenade: `<path ${s0} d="M14 8V4h7l3 5"/><rect ${s0} style="fill:#69b34c" x="8" y="9" width="15" height="19" rx="7"/><path ${s0} d="M8 18h15"/>`,
  cluster: `<g ${s0} style="fill:#ff8a3d"><circle cx="16" cy="8" r="5"/><circle cx="7" cy="19" r="4.5"/><circle cx="25" cy="19" r="4.5"/><circle cx="16" cy="26" r="4"/></g>`,
  mine: `<path ${s0} d="M8 12 5 7m19 5 3-5M16 10V5"/><path ${s0} style="fill:#8c97a8" d="M4 23q2-12 12-12t12 12z"/><circle cx="16" cy="18" r="3" fill="#ff5a4f"/>`,
  air: `<path ${s0} style="fill:#7fb7e8" d="M3 14l5 1 4-1L8 5h4l8 8h6q4 1 4 3t-4 3h-6l-8 8H8l4-9-4-1-5 1 2-3z"/>`,
  snipe: `<path ${s0} style="fill:#8c97a8" d="M3 20h17l9-6 1 3-9 7H3z"/><path ${s0} d="M11 14h9"/>`,
  shotgun: `<path ${s0} style="fill:#c98a4b" d="M3 22l8-6h18v5H14l-7 7z"/><path ${s0} d="M14 18.500h15"/>`,
  bat: `<path ${s0} style="fill:#d9a066" d="M4 27 20 7q4-4 7-1t-1 7L7 29z"/>`,
  lantun: `<path ${s0} stroke-dasharray="3 5" d="M3 27q4-14 8 0 4-20 9-9"/><circle ${s0} style="fill:#ff7ac0" cx="23" cy="12" r="6"/>`,
  drill: `<path ${s0} style="fill:#aab4c4" d="M6 7h20l-2 7H8zM9 14h14l-3 7h-8zM13 21h6l-3 8z"/>`,
  napalm: `<path ${s0} style="fill:#ff7a3d" d="M16 3q9 8 9 16a9 9 0 0 1-18 0q0-5 4-8 1 4 3 4 3-5 2-12z"/><circle cx="16" cy="21" r="4" fill="#ffc531"/>`,
  mega: `<path ${s0} style="fill:#5b6579" d="M11 4h10l-2 5H13z"/><path ${s0} style="fill:#ff5a4f" d="M9 9h14v10q-1 8-7 10-6-2-7-10z"/><path ${s0} d="M9 16h14"/>`,
  dinamit: `<path ${s0} d="M20 8q1-5 6-4"/><rect ${s0} style="fill:#ff5a4f" x="6" y="9" width="7" height="19" rx="2"/><rect ${s0} style="fill:#ff5a4f" x="13" y="9" width="7" height="19" rx="2"/><path ${s0} d="M6 18h14"/>`,
  medkit: `<rect ${s0} style="fill:#fff" x="4" y="9" width="24" height="18" rx="4"/><path stroke="#ff5a4f" stroke-width="5" d="M16 12v12M10 18h12"/><path ${s0} d="M12 9V5h8v4"/>`,
  teleport: `<circle ${s0} style="fill:#8ff0ff" cx="16" cy="16" r="11"/><path ${s0} d="M16 24V9m-5 5 5-6 5 6"/>`,
};
const wName = (k, u) => k === 'shell' && u.def.cls === 'askar' ? 'Bazuka' : K.WEAPONS[k].name;
function hud() {
  if (mode === 'demo' || !S) return;
  const my = canMove() && !drag; $('#hud').classList.toggle('wait', !my); $('#hud').classList.toggle('run', S.phase === 'retreat');
  for (let t = 0; t < S.teams; t++) { const b = $('#h' + t); b.style.width = S.units.reduce((a, u) => a + (u.team === t && !u.dead ? u.hp : 0), 0) / S.full[t] * 100 + '%'; b.closest('.side').classList.toggle('now', t === S.team); }
  const s = Math.max(0, Math.ceil(S.timer)), ck = $('#clock'); ck.textContent = S.phase === 'aim' || S.phase === 'retreat' ? s : '···'; ck.classList.toggle('low', S.phase === 'aim' && s <= 8);
  if (myTurn() && s <= 5 && s !== lastTick) { lastTick = s; tone(900, 900, 0.05, 'square', 0.1); }
  const w = S.wind; $('#wind').textContent = w ? (w < 0 ? '◀'.repeat(-w) + ' ' : '') + 'Angin' + (w > 0 ? ' ' + '▶'.repeat(w) : '') : 'Tiada angin';
  const u = S.cur; $('#fuel').style.width = Math.max(0, u.fuel / u.def.fuel * 100) + '%'; $('#bJ').classList.toggle('hidden', u.def.cls !== 'askar');
  const W0 = K.WEAPONS[S.weapon], pat = S.weapon === 'medkit' ? S.patient(u) : null; $('#bPlant').classList.toggle('hidden', W0.mode !== 'place'); if (W0.mode === 'place') { $('#bPlant').textContent = W0.verb; $('#bPlant').disabled = S.weapon === 'medkit' && !pat; }
  const key = u.id + S.weapon + S.turn + K.ORDER.map(k => S.ammo[S.team][k]).join();
  if (key !== wepKey) {
    wepKey = key; const num = k => { const n = S.count(u, k); return n === Infinity ? '∞' : n; };
    $('#bWep').innerHTML = `<svg viewBox="0 0 32 32">${ICON[S.weapon]}</svg><span>${wName(S.weapon, u)}</span><em>${num(S.weapon)}</em>`;
    $('#grid').innerHTML = K.ORDER.filter(k => S.has(u, k)).map(k => `<button type="button" data-k="${k}" class="${k === S.weapon ? 'on' : ''}" ${S.canUse(u, k) ? '' : 'disabled'}><svg viewBox="0 0 32 32">${ICON[k]}</svg><span>${wName(k, u)}</span><em>${S.lock(k) ? '+' + S.lock(k) : num(k)}</em></button>`).join('');
  }
  if (!myTurn()) $('#arsenal').classList.add('hidden');
  $('#hint').textContent = S.phase === 'retreat' && canMove() ? 'Cepat, jauhkan diri!' : !myTurn() ? '' : drag ? (drag.pow < 0.1 ? 'Lepas sekarang untuk batal' : '') : S.weapon === 'air' ? 'Tekan tempat nak bom, lepas untuk panggil jet' : S.weapon === 'teleport' ? 'Tekan tempat nak pergi, lepas untuk teleport' : S.weapon === 'medkit' ? (pat ? '' : 'Tak ada kawan cedera yang dekat') : S.weapon === 'bat' ? 'Tarik untuk pilih arah, lepas untuk pukul' : !save.shot ? 'Tarik jari ke belakang macam lastik, lepas untuk tembak' : '';
}

// ---------- kawalan ----------
cv.addEventListener('pointerdown', e => {
  audio(); if (!myTurn() || drag || strikeX != null || S.cur.air) return; e.preventDefault(); const p = local(e), w = world(p);
  try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  if (K.WEAPONS[S.weapon].mode === 'point') { strikeX = w.x; telePt = w; cv.dataset.pid = e.pointerId; return; }
  if (K.WEAPONS[S.weapon].mode === 'place') { pick(w); return; }
  drag = { id: e.pointerId, x: p.x, y: p.y, w, pow: 0, ang: S.cur.aim, a0: S.cur.aim, f0: S.cur.face };
});
const pick = w => { let b = null, bd = 44; for (const u of S.alive(S.team)) { const d = Math.hypot(u.x - w.x, u.y - 16 - w.y); if (d < bd) { bd = d; b = u; } } if (b) S.select(b); };
cv.addEventListener('pointermove', e => {
  const p = local(e); if (strikeX != null && +cv.dataset.pid === e.pointerId) { telePt = world(p); strikeX = telePt.x; return; }
  if (!drag || drag.id !== e.pointerId || !myTurn()) return; const dx = drag.x - p.x, dy = drag.y - p.y, l = Math.hypot(dx, dy);
  drag.pow = Math.min(1, Math.max(0, (l - 12) / Math.min(170, vh * 0.42))); if (l > 6) { drag.ang = Math.atan2(dy, dx); S.cur.aim = drag.ang; S.cur.face = dx < 0 ? -1 : 1; }
});
function up(e) {
  if (strikeX != null && +cv.dataset.pid === e.pointerId) { const x = strikeX; strikeX = null; if (e.type === 'pointerup' && myTurn()) { if (S.weapon === 'teleport') { if (!S.teleport(telePt.x, telePt.y)) tone(200, 140, 0.15, 'square', 0.15); } else S.strike(x); } return; }
  if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (!myTurn()) return;
  if (e.type === 'pointerup' && d.pow >= 0.1) { if (S.fire(d.ang, d.pow) && !save.shot) { save.shot = true; store(); } } else { S.cur.aim = d.a0; S.cur.face = d.f0; if (d.pow === 0 && e.type === 'pointerup') pick(d.w); }
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
for (const [id, d] of [['#bL', -1], ['#bR', 1]]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); held = d; try { b.setPointerCapture(e.pointerId); } catch (x) {} }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (held === d) held = 0; }); }
$('#bJ').addEventListener('pointerdown', e => { e.preventDefault(); if (canMove()) S.jump(); });
$('#bWep').onclick = () => { if (myTurn()) $('#arsenal').classList.toggle('hidden'); };
$('#arsenal').onclick = e => { const b = e.target.closest('button'); if (b && myTurn() && S.setWeapon(b.dataset.k)) tone(500, 700, 0.06, 'triangle', 0.15); $('#arsenal').classList.add('hidden'); };
$('#bPlant').onclick = () => { if (myTurn()) S.place(); };
addEventListener('keydown', e => { if (e.repeat || mode === 'demo') return; const k = e.key.toLowerCase(); if (k === 'a' || k === 'arrowleft') held = -1; else if (k === 'd' || k === 'arrowright') held = 1; else if (k === ' ' && canMove()) { e.preventDefault(); S.jump(); } else if (k === 'escape') setPause(!paused); else if (+k >= 1 && myTurn()) { const q = K.ORDER.filter(x => S.has(S.cur, x)); if (q[k - 1]) S.setWeapon(q[k - 1]); } });
addEventListener('keyup', e => { if (['a', 'd', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) held = 0; });
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
function setPause(v) { if (mode === 'demo' || S.phase === 'over') return; paused = v; drag = null; strikeX = null; held = 0; $('#pause').classList.toggle('hidden', !v); }
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });
$('#bPause').onclick = () => setPause(true); $('#pGo').onclick = () => setPause(false);
const toMenu = () => { wins = [0, 0, 0, 0]; first = 0; begin('demo'); }; $('#pQuit').onclick = $('#oQuit').onclick = toMenu;
$('#oGo').onclick = () => begin('main');
// ---------- pilih pasukan ----------
let tab = 0, slot = 0;
function openSetup(ai1) { audio(); save.ai = [false, ai1, true, true]; tab = slot = 0; $('#menu').classList.add('hidden'); $('#setup').classList.remove('hidden'); setupUI(); }
$('#goAI').onclick = () => openSetup(true); $('#go2P').onclick = () => openSetup(false); $('#sBack').onclick = () => { $('#setup').classList.add('hidden'); $('#menu').classList.remove('hidden'); };
$('#sGo').onclick = () => { store(); wins = [0, 0, 0, 0]; first = 0; begin('main'); };
const icons = {};
function icon(type, t) {
  const id = type + t; if (icons[id]) return icons[id]; const k = document.createElement('canvas'), d = K.UNITS[type], z = d.cls === 'tank' ? 1.75 : 2.3; k.width = 168; k.height = 132; c = k.getContext('2d'); c.setTransform(z, 0, 0, z, 80, 118);
  try { drawBody({ type, def: d, team: t, x: 0, y: 0, face: 1, aim: -0.5, air: true, tilt: 0, walk: 0 }, false); } finally { c = main; } return icons[id] = k.toDataURL();
}
function setupUI() {
  save.size = Math.min(save.size, K.MAX_UNITS[save.n]); if (tab >= save.n || save.ai[tab]) tab = Math.max(0, save.ai.slice(0, save.n).indexOf(false)); slot = Math.min(slot, save.size - 1);
  const none = !humans(); document.querySelectorAll('#sN button').forEach(b => b.classList.toggle('on', +b.dataset.v === save.n));
  $('#sWho').innerHTML = Array.from({ length: save.n }, (_, t) => `<button type="button" data-t="${t}" style="background:${TC[t]}">${TN[t]}<small>${save.ai[t] ? 'AI' : 'Orang'}</small></button>`).join('');
  $('#sSize').textContent = save.size; $('#lv').classList.toggle('off', humans() === save.n); lvUI();
  $('#sTabs').innerHTML = none ? '<span>Semua AI: duduk tengok je</span>' : Array.from({ length: save.n }, (_, t) => save.ai[t] ? '' : `<button type="button" data-t="${t}" class="${t === tab ? 'on' : ''}" style="--c:${TC[t]}">${TN[t]}</button>`).join('') + '<button type="button" data-r="1">Rawak</button>';
  $('#sSlots').innerHTML = none ? '' : save.squads[tab].slice(0, save.size).map((k, i) => `<button type="button" data-i="${i}" class="${i === slot ? 'on' : ''}" aria-label="Tempat ${i + 1}: ${K.UNITS[k].name}"><img src="${icon(k, tab)}" alt=""></button>`).join('');
  const cur = save.squads[tab][slot]; $('#sPal').innerHTML = none ? '' : K.TYPES.map(k => `<button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}"><img src="${icon(k, tab)}" alt=""><span>${K.UNITS[k].name}</span><small>♥ ${K.UNITS[k].hp}</small></button>`).join('');
  $('#sInfo').textContent = none ? '' : `${K.UNITS[cur].name}: ${K.UNITS[cur].info}.`;
}
$('#setup').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, box = b.parentElement.id;
  if (box === 'sN') save.n = +d.v; else if (box === 'sWho') { save.ai[d.t] = !save.ai[d.t]; if (!save.ai[d.t]) { tab = +d.t; slot = 0; } }
  else if (d.d) save.size = Math.max(1, Math.min(K.MAX_UNITS[save.n], save.size + +d.d));
  else if (d.r) save.squads[tab] = save.squads[tab].map(() => randType()); else if (box === 'sTabs') { tab = +d.t; slot = 0; } else if (d.i) slot = +d.i;
  else if (d.k) save.squads[tab][slot] = d.k; else return;
  tone(500, 700, 0.05, 'triangle', 0.12); setupUI(); store();
});
$('#goHow').onclick = () => { $('#menu').classList.add('hidden'); $('#how').classList.remove('hidden'); }; $('#howX').onclick = () => { $('#how').classList.add('hidden'); $('#menu').classList.remove('hidden'); };
const lvUI = () => document.querySelectorAll('#lv button').forEach(b => { const on = +b.dataset.v === save.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
$('#lv').onclick = e => { const b = e.target.closest('button'); if (b) { save.lv = +b.dataset.v; store(); lvUI(); } }; lvUI();
const muteUI = () => document.querySelectorAll('.mute').forEach(b => b.textContent = save.mute ? 'Bunyi: tutup' : 'Bunyi: buka'); document.querySelectorAll('.mute').forEach(b => b.onclick = () => { save.mute = !save.mute; store(); muteUI(); audio(); tone(600, 900, 0.1, 'triangle', 0.2); }); muteUI();

// ---------- lukis ----------
const poly = (p, f, lw) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); ink(f, lw); };
const ink = (f, lw) => { c.lineJoin = 'round'; if (lw !== 0) { c.strokeStyle = INK; c.lineWidth = lw || 5; c.stroke(); } c.fillStyle = f; c.fill(); };
const rr = (x, y, w, h, r, f, lw) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); ink(f, lw); };
const circ = (x, y, r, f, lw) => { c.beginPath(); c.arc(x, y, r, 0, 7); ink(f, lw); };
function slope(u) { if (u.air) return u.tilt || 0; const f = u.face, a = S.top(u.x - 15, u.y - 26), b = S.top(u.x + 15, u.y - 26), t = Math.abs(a - b) > 44 || a > H || b > H ? 0 : Math.atan2(b - a, 30); u.tilt = (u.tilt || 0) + (t - (u.tilt || 0)) * 0.25; return u.tilt; }
function drawBody(u, on) {
  const col = TC[u.team], dk = TD[u.team], f = u.face, ty = u.type, B = u.def.barrel;
  c.save(); c.translate(u.x, u.y + 1);
  if (u.def.cls === 'tank') {
    const a = slope(u), z = ty === 'berat' ? 1.14 : ty === 'laju' ? 0.86 : 1; c.rotate(a);
    c.save(); c.translate(0, -u.def.h * 0.68); c.rotate(u.aim - a);
    if (ty === 'berat') { rr(4, -8, B - 4, 7, 2, '#dfe5ee', 4); rr(4, 1, B - 4, 7, 2, '#dfe5ee', 4); rr(B - 5, -9, 7, 18, 2, '#aab4c4', 4); }
    else if (ty === 'laju') rr(6, -2.5, B - 6, 5, 1, '#dfe5ee', 4);
    else if (ty === 'artileri') { rr(-8, -5, B + 4, 10, 2, '#dfe5ee'); rr(B - 9, -7, 10, 14, 2, '#aab4c4'); rr(4, -6.5, 8, 13, 2, dk, 4); }
    else { rr(6, -4, B - 6, 8, 2, '#dfe5ee'); rr(B - 5, -5.5, 8, 11, 2, '#aab4c4'); }
    c.restore(); c.scale(f * z, z);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-15, -20); c.lineTo(-19, -45); c.stroke(); poly([[-19, -46], [-33, -42 + Math.sin(clock * 6) * 1.5], [-18, -37]], col, 3);
    if (ty === 'artileri') poly([[-12, -18], [-4, -30], [6, -18]], dk);
    else if (ty === 'laju') poly([[-15, -18], [-7, -29], [6, -29], [17, -18]], col);
    else { poly([[-14, -18], [-10, -32], [7, -32], [15, -18]], col); rr(-7, -37, 11, 5, 2, dk, 3); }
    poly(ty === 'laju' ? [[-27, -10], [-25, -18], [10, -18], [32, -9]] : [[-27, -10], [-24, -19], [15, -19], [29, -10]], col); c.fillStyle = dk; c.fillRect(-24, -13, 48, 4);
    if (ty === 'berat') for (const x of [-14, -2, 10]) circ(x, -15.5, 1.8, INK, 0);
    rr(-28, -11, 56, 12, 6, '#4b5568'); const w = ty === 'laju' ? 3 : ty === 'berat' ? 5 : 4; for (let i = 0; i < w; i++) circ(-19.5 + i * 39 / (w - 1), -5, ty === 'laju' ? 4.4 : 3.6, '#c9d2df', 0);
  } else {
    const run = on && held && !u.air ? Math.sin(u.walk * 0.35) * 5 : 0, W0 = on ? S.weapon : u.def.main;
    c.save(); c.scale(f, 1); if (ty === 'jurubom') rr(-14, -21, 9, 15, 2, '#ff8a3d', 4);
    rr(-6 + run, -7, 6, 8, 2, '#4b5568', 4); rr(1 - run, -7, 6, 8, 2, '#4b5568', 4); rr(-7, -19, 14, 14, 4, col, 4);
    circ(1, -23, 7, '#ffd9b0', 4); c.beginPath();
    if (ty === 'sniper') { c.ellipse(0, -28, 11, 5, -0.15, 0, 7); ink(dk, 4); }
    else { c.arc(0, -25, 9, Math.PI, 0); c.lineTo(11, -23); c.lineTo(-9, -23); c.closePath(); ink(ty === 'medik' ? '#fff' : dk, 4); }
    if (ty === 'medik') { c.fillStyle = '#ff3b30'; c.fillRect(-1.5, -33, 3, 8); c.fillRect(-4, -30.5, 8, 3); } if (ty === 'jurubom') { c.fillStyle = '#ffc531'; c.fillRect(-8, -28, 16, 3); }
    c.fillStyle = INK; c.fillRect(3, -22, 2.5, 4); c.restore();
    c.save(); c.translate(0, -14); c.rotate(u.aim); if (Math.cos(u.aim) < 0) c.scale(1, -1);
    if (W0 === 'grenade') circ(12, 0, 5, '#69b34c', 3.5); else if (W0 === 'mine') circ(12, 0, 5, '#8c97a8', 3.5); else if (W0 === 'dinamit') rr(8, -6, 7, 12, 2, '#ff5a4f', 3.5); else if (W0 === 'medkit') { rr(7, -6, 13, 11, 2, '#fff', 3.5); c.fillStyle = '#ff3b30'; c.fillRect(12, -4, 3, 7); c.fillRect(10, -2, 7, 3); }
    else if (W0 === 'bat') poly([[4, -2], [27, -5], [27, 5], [4, 2]], '#d9a066', 3.5); else if (W0 === 'teleport' || W0 === 'air') rr(8, -6, 8, 11, 2, '#4b5568', 3.5);
    else if (W0 === 'snipe') { rr(-4, -2.5, 32, 5, 1, '#8c97a8', 3.5); rr(5, -7, 9, 3, 1, INK, 0); } else if (W0 === 'shotgun') rr(-4, -3, 24, 6, 1, '#c98a4b', 3.5); else rr(-6, -3.5, 24, 7, 2, '#dfe5ee', 4);
    c.restore();
  }
  c.restore();
}
function drawUnit(u) {
  const col = TC[u.team], tank = u.def.cls === 'tank', on = u === S.cur && (S.phase === 'aim' || S.phase === 'retreat'); drawBody(u, on);
  // panjang bar ikut darah penuh, jadi tank memang nampak lagi tebal daripada askar
  const w = 14 + u.max * 0.33, y = u.y - u.def.h - (tank ? u.type === 'berat' ? 31 : 27 : 17); u.shown = u.shown == null ? u.hp : u.shown + (u.hp - u.shown) * 0.08;
  rr(u.x - w / 2, y, w, 7, 3, '#0007', 4); if (u.shown > 0.5) { c.fillStyle = '#fff'; c.fillRect(u.x - w / 2, y, w * Math.min(1, u.shown / u.max), 7); c.fillStyle = col; c.fillRect(u.x - w / 2, y, w * u.hp / u.max, 7); }
  c.textAlign = 'center'; c.font = '17px "Lilita One",sans-serif'; c.lineWidth = 4.5; c.strokeStyle = INK; c.strokeText(u.hp, u.x, y - 5); c.fillStyle = '#fff'; c.fillText(u.hp, u.x, y - 5);
  if (on) { const b = Math.sin(clock * 6) * 4 - 17; poly([[u.x - 9, y - 24 + b], [u.x + 9, y - 24 + b], [u.x, y - 11 + b]], '#ffc531', 4); }
}
function drawCrate(k) {
  c.save(); c.translate(k.x, k.y + 1);
  if (!k.land) { c.rotate(Math.sin(clock * 2.5 + k.x) * 0.08); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); for (const x of [-22, 0, 22]) { c.moveTo(x, -52); c.lineTo(x * 0.4, -24); } c.stroke(); c.beginPath(); c.arc(0, -52, 25, Math.PI, 0); c.quadraticCurveTo(12, -58, 0, -52); c.quadraticCurveTo(-12, -58, -25, -52); ink(k.kind === 'darah' ? '#ff8f8f' : '#ffc531', 4); }
  if (k.kind === 'darah') { rr(-13, -24, 26, 24, 5, '#fff', 4.5); c.fillStyle = '#ff3b30'; c.fillRect(-2.5, -20, 5, 16); c.fillRect(-8, -14.5, 16, 5); }
  else { rr(-13, -24, 26, 24, 4, '#d9a066', 4.5); c.fillStyle = '#a86f3c'; c.fillRect(-13, -20, 26, 3); c.fillRect(-13, -7, 26, 3); c.textAlign = 'center'; c.font = '15px "Lilita One",sans-serif'; c.fillStyle = INK; c.fillText('?', 0, -7); }
  c.restore();
}
function drawProj(p) {
  if (p.y < -oy / sc + 10) { const y = -oy / sc + 16; poly([[p.x, y], [p.x - 9, y + 14], [p.x + 9, y + 14]], '#ffc531', 4); return; }
  c.save(); c.translate(p.x, p.y);
  if (p.bouncy) { c.rotate(p.x / 9); if (p.kind === 'dinamit') rr(-5, -8, 10, 16, 2, '#ff5a4f', 4); else rr(-5, -6, 10, 12, 4, '#69b34c', 4); c.rotate(-p.x / 9); c.font = '20px "Lilita One",sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = INK; const n = Math.max(1, Math.ceil(p.fuse - p.t)); c.strokeText(n, 0, -14); c.fillStyle = '#fff'; c.fillText(n, 0, -14); }
  else if (p.kind === 'api') circ(0, 0, 5, '#ff7a3d', 0);
  else if (p.flat) { c.rotate(Math.atan2(p.vy, p.vx)); rr(-10, -1.5, 18, 3, 1.5, '#fff', 2); }
  else if (p.kind === 'lantun') circ(0, 0, 7, '#ff7ac0', 4);
  else { c.rotate(Math.atan2(p.vy, p.vx)); const b = p.kind === 'mega' ? 1.9 : p.kind === 'bomblet' ? 0.65 : p.owner && p.owner.def.cls === 'askar' ? 0.8 : 1; c.scale(b, b); poly([[-9, -5], [3, -5], [11, 0], [3, 5], [-9, 5]], p.kind === 'shell' ? '#fff6e3' : p.kind === 'drill' ? '#aab4c4' : p.kind === 'mega' ? '#ff5a4f' : '#ff8a3d', 4); }
  c.restore();
}
function draw(dt) {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); const g = c.createLinearGradient(0, 0, 0, vh); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]); c.fillStyle = g; c.fillRect(0, 0, vw, vh);
  c.fillStyle = th.dot; c.globalAlpha = 0.6; for (const s of stars) { s[0] += dt * 0.004 * (S.wind + (s[2] - 2) * 0.4); if (s[0] > 1.05) s[0] -= 1.1; if (s[0] < -0.05) s[0] += 1.1; c.beginPath(); c.arc(s[0] * vw, s[1] * vh * 0.6, s[2], 0, 7); c.fill(); } c.globalAlpha = 1;
  const sx = shake ? (Math.random() - 0.5) * shake : 0, sy = shake ? (Math.random() - 0.5) * shake : 0;
  c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (ox + sx * sc), dpr * (oy + sy * sc));
  const L = -ox / sc - 20, R = W + ox / sc + 20;
  for (const [col, b, a, f, k] of [[th.far, 330, 50, 150, 0], [th.near, 400, 36, 95, 2]]) { c.fillStyle = col; c.beginPath(); c.moveTo(L, H + 30); for (let x = L; x <= R + 20; x += 20) c.lineTo(x, b + a * Math.sin(x / f + k) + a * 0.4 * Math.sin(x / f * 2.3)); c.lineTo(R, H + 30); c.fill(); }
  c.drawImage(land, 0, 0, W, H);
  for (const m of S.mines) { const l = m.fuse ? clock * 20 % 2 < 1 : clock * 1.5 % 2 < 0.3; c.beginPath(); c.arc(m.x, m.y + 1, 8, Math.PI, 0); c.closePath(); ink('#8c97a8', 4); circ(m.x, m.y - 6, 2.6, l ? '#ff5a4f' : TC[m.team], 0); }
  for (const k of S.crates) drawCrate(k);
  for (const u of S.units) if (!u.dead) drawUnit(u);
  for (const f of S.fires) { const k = Math.min(1, Math.max(0, 1.8 - f.t) * 3), h = (17 + Math.sin(clock * 17 + f.x) * 5) * k; c.fillStyle = '#ff7a3d'; c.beginPath(); c.moveTo(f.x - 9, f.y + 3); c.quadraticCurveTo(f.x - 8, f.y - h * 0.6, f.x, f.y - h); c.quadraticCurveTo(f.x + 8, f.y - h * 0.6, f.x + 9, f.y + 3); c.fill(); c.fillStyle = '#ffc531'; c.beginPath(); c.arc(f.x, f.y - 2, 4.5 * k, 0, 7); c.fill(); }
  if (S.jet) { c.save(); c.translate(S.jet.x, S.jet.y); c.scale(S.jet.d, 1); poly([[-46, -16], [-34, -16], [-24, -4], [30, -5], [50, 2], [28, 9], [-40, 8]], '#dfe5ee'); poly([[-14, 2], [10, 2], [-18, 18], [-28, 18]], '#aab4c4', 4); c.restore(); }
  for (const p of S.proj) { if (dt && !p.bouncy && parts.length < 200) parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, r: 4, c: '#fff6e3', t: 0, l: 0.35, g: 0 }); drawProj(p); }
  const w = S.water; c.fillStyle = th.water; c.beginPath(); c.moveTo(L, H + 40); for (let x = L; x <= R + 16; x += 16) c.lineTo(x, w + Math.sin(x / 34 + clock * 2) * 3); c.lineTo(R, H + 40); c.fill();
  for (const r of rings) { r.t += dt; const k = r.t / 0.28; if (k < 1) { circ(r.x, r.y, r.r * (0.5 + 0.6 * k), k < 0.35 ? '#fff' : '#ffc531', 0); circ(r.x, r.y, r.r * 0.75 * (1 - k), '#ff7a3d', 0); } } rings = rings.filter(r => r.t < 0.28);
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.l; if (k <= 0) continue; if (p.helm) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 9); c.beginPath(); c.arc(0, 4, p.r, Math.PI, 0); c.closePath(); ink(TD[p.team], 4); c.restore(); } else circ(p.x, p.y, p.r * k, p.c, 0); } parts = parts.filter(p => p.t < p.l);
  c.textAlign = 'center'; c.font = '24px "Lilita One",sans-serif'; for (const n of nums) { n.t += dt; const y = n.y - 34 * Math.min(1, Math.max(0, n.t) * 2.5); c.globalAlpha = Math.min(1, (1.3 - n.t) * 3); c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(n.s, n.x, y); c.fillStyle = n.c || '#fff'; c.fillText(n.s, n.x, y); } c.globalAlpha = 1; nums = nums.filter(n => n.t < 1.25);
  if (S.phase === 'aim' && mode !== 'demo') {
    const u = S.cur, pow = drag ? drag.pow : isAI(S.team) ? u.power : 0;
    if (drag && pow >= 0.1) S.preview(u, S.weapon, drag.ang, pow, humans() < S.teams ? [0.95, 0.6, 0.38][save.lv] : 0.6).forEach(([x, y], i, a) => circ(x, y, 4.5 - 2.5 * i / a.length, '#fff', 3));
    if (pow > 0.02 && !K.WEAPONS[S.weapon].flat && S.weapon !== 'bat') { const x = u.x - 26, y = u.y + 12; rr(x, y, 52, 9, 4, '#0007', 4); c.fillStyle = pow > 0.8 ? '#ff5a4f' : '#ffc531'; c.fillRect(x, y, 52 * pow, 9); }
    if (strikeX != null && S.weapon === 'teleport') { const q = S.teleSpot(telePt.x, telePt.y); if (q) { c.globalAlpha = 0.55; drawBody({ ...u, x: q.x, y: q.y }, true); c.globalAlpha = 1; } else { c.lineWidth = 6; c.strokeStyle = '#ff5a4f'; c.beginPath(); c.moveTo(telePt.x - 12, telePt.y - 12); c.lineTo(telePt.x + 12, telePt.y + 12); c.moveTo(telePt.x + 12, telePt.y - 12); c.lineTo(telePt.x - 12, telePt.y + 12); c.stroke(); } }
    else if (strikeX != null) { c.strokeStyle = '#ff5a4f'; c.lineWidth = 3; c.setLineDash([10, 8]); for (let i = -2; i <= 2; i++) { const x = strikeX + i * 38, y = Math.min(S.top(x, 0), S.water); c.beginPath(); c.moveTo(x, -oy / sc); c.lineTo(x, y); c.stroke(); } c.setLineDash([]); }
  }
  if (drag && drag.pow > 0) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); c.arc(drag.x, drag.y, 13, 0, 7); c.strokeStyle = '#fff9'; c.lineWidth = 3; c.stroke(); }
}
function frame(now) {
  requestAnimationFrame(frame); const real = Math.min(0.05, (now - last) / 1000 || 0); last = now; tick(real);
}
function tick(real) {
  let dt = paused ? 0 : real; clock += dt; if (stop > 0) { stop -= dt; dt = 0; } else if (slow > 0) { slow -= dt; dt *= 0.3; }
  shake = shake < 0.3 ? 0 : shake * Math.pow(0.004, dt); acc += dt;
  while (acc >= DT) {
    acc -= DT; if (S.phase !== 'over') { if (isAI(S.team)) S.aiStep(mode === 'demo' ? 1 : save.lv); else if (canMove() && held && !drag) S.walk(held); }
    S.step(); const ev = S.events.splice(0); ev.forEach(handle);
  }
  if (overT > 0 && (overT -= real) <= 0) mode === 'demo' ? begin('demo') : finish();
  hud(); draw(dt);
}
begin('demo'); requestAnimationFrame(frame);
window.KebalUI = { get S() { return S; }, tick, begin, setTheme(i) { th = THEMES[i]; paintLand(); }, set paused(v) { paused = v; } };
})();
