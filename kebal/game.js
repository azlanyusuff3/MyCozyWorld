/* Kebal! — lukisan, kawalan, bunyi. Peraturan game ada dalam core.js. */
(() => {
'use strict';
const K = window.Kebal, { DT } = K, $ = s => document.querySelector(s), INK = '#1d2433';
const app = $('#app'), cv = $('#cv'), main = cv.getContext('2d'), TC = [], TD = [], TN = [];
// warna pasukan. s0-3 ada dalam atlas; yang lain diwarnakan masa main dari sprite merah [hue, tepu, terang]
const COLORS = [['Merah', '#ff5a4f', '#c93a3a'], ['Biru', '#2f9bff', '#1c6fd0'], ['Hijau', '#3fc46b', '#26934a'], ['Ungu', '#b673f5', '#8747c9'], ['Oren', '#ff9a2e', '#d06f12', [32, 0.95, 1]], ['Teal', '#22c7c0', '#138f8a', [177, 0.85, 0.85]], ['Pink', '#ff7fc0', '#d14e93', [327, 0.55, 1]], ['Hitam', '#5b6579', '#343c4d', [220, 0.28, 0.42]]];
const HATS = [['tiada', 'Asal'], ['koboi', 'Koboi'], ['chef', 'Chef'], ['ayam', 'Ayam'], ['sihir', 'Sihir'], ['mahkota', 'Mahkota']];
const REWARDS = [[1, 'topi', 1], [3, 'warna', 4], [5, 'topi', 2], [8, 'warna', 5], [11, 'topi', 3], [15, 'warna', 6], [20, 'topi', 4], [26, 'warna', 7], [33, 'topi', 5]];   // [bintang, jenis, nombor]
let W = 1280, H = 600, VS = 1, LS = 1;   // saiz map semasa; VS = besarkan badan, LS = besarkan tulisan bila map besar
let c = main;
const KEY = 'mycozyworld_kebal_v1';
let save = { lv: 0, mute: false, shot: false, n: 2, size: 3, ai: [false, true, true, true], map: -1, stars: 0, lang: 'ms', music: true, colors: [0, 1, 2, 3], names: [0, 1, 2, 3].map(() => ['', '', '', '', '', '']), hats: [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0, 0]), squads: [0, 1, 2, 3].map(() => ['askar', 'sniper', 'jurubom', 'medik', 'askar', 'sniper']) }; try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
save.squads = save.squads.map(q => q.map(k => K.TYPES.includes(k) ? k : 'askar'));   // simpanan lama ada tank dalam pasukan
const need = (kind, i) => { const r = REWARDS.find(r => r[1] === kind && r[2] === i); return r ? r[0] : 0; }, unlocked = (kind, i) => save.stars >= need(kind, i);
// T('ayat BM {0}', nilai): pulangkan ikut bahasa pilihan
function T(k, ...a) { let r = k; if (save.lang === 'en') { r = window.KebalLang[k]; if (r == null) { (window.KebalMiss = window.KebalMiss || new Set()).add(k); r = k; } } return a.length ? r.replace(/\{(\d)\}/g, (_, i) => a[i]) : r; }
function setColors() { save.colors.forEach((k, t) => { [TN[t], TC[t], TD[t]] = COLORS[k]; TN[t] = T(TN[t]); }); }
setColors();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

// ---------- skrin ----------
let vw = 1, vh = 1, dpr = 1, sc = 1, ox = 0, oy = 0, rot = false;
function fit() {
  const w = innerWidth, h = innerHeight; rot = h > w; app.classList.toggle('rot', rot);
  vw = rot ? h : w; vh = rot ? w : h;
  app.style.width = vw + 'px'; app.style.height = vh + 'px'; app.style.transform = rot ? `translateX(${w}px) rotate(90deg)` : '';
  dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  sc = Math.min(vw / W, vh / (H * 0.933)); ox = (vw - W * sc) / 2; oy = vh - H * sc;
}
addEventListener('resize', fit); fit(); document.addEventListener('pointerdown', () => audio(), { capture: true, once: true });
const local = e => rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
const world = p => ({ x: (p.x - ox) / sc, y: (p.y - oy) / sc });

// ---------- bunyi ----------
let ac, out, nbuf;
function audio() { if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; KebalMusic.init(ac, nbuf, ac.destination); KebalMusic.enable(save.music && !save.mute); } catch (e) {} }
function tone(f0, f1, t, type, v, del) { if (!ac || save.mute) return; const n = ac.currentTime + (del || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(v || 0.2, n); g.gain.exponentialRampToValueAtTime(0.001, n + t); o.connect(g); g.connect(out); o.start(n); o.stop(n + t); }
function noise(f0, f1, t, v) { if (!ac || save.mute) return; const n = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.001, n + t); s.connect(f); f.connect(g); g.connect(out); s.start(n, Math.random() * 0.3, t); }

// ---------- sprite ----------
const AT = window.KEBAL_ATLAS, atlas = new Image(), bgs = ['sunset', 'green', 'snow', 'night', 'volcano', 'city', 'space', 'beach'].map(n => { const i = new Image(); i.src = `sprites/bg_${n}.webp`; return i; });
// ax, ay = titik sauh (0..1); w = lebar dalam unit dunia
const skins = {}, resolved = {};
function tint(i) {   // buat salinan sprite merah dalam warna baru, sekali je
  if (skins[i]) return skins[i]; const [h, st, v] = COLORS[i][3], k = document.createElement('canvas'); k.width = atlas.naturalWidth; k.height = atlas.naturalHeight; const g = k.getContext('2d', { willReadFrequently: true });
  const hr = h / 60, f = hr % 1, sec = Math.floor(hr);
  for (const n in AT) { if (!/^([blsja]_[a-z]+|helmet)0$/.test(n)) continue; const [x, y, w, hh] = AT[n]; g.drawImage(atlas, x, y, w, hh, x, y, w, hh); const im = g.getImageData(x, y, w, hh), d = im.data;
    for (let p = 0; p < d.length; p += 4) { const r = d[p], G = d[p + 1], b = d[p + 2], M = Math.max(r, G, b), m = Math.min(r, G, b), S0 = M ? (M - m) / M : 0; if (r !== M || S0 < 0.37) continue; let hue = M === m ? 0 : 60 * (G - b) / (M - m); const far = Math.abs(hue - 3); if (far > 16) continue;
      const a = Math.min(1, (16 - far) / 4) * Math.min(1, (S0 - 0.37) * 6), V = M * v, s2 = Math.min(1, S0 * st * 1.25), P = V * (1 - s2), Q = V * (1 - s2 * f), T = V * (1 - s2 * (1 - f)), c3 = [[V, T, P], [Q, V, P], [P, V, T], [P, Q, V], [T, P, V], [V, P, Q]][sec % 6];
      d[p] = r + (c3[0] - r) * a; d[p + 1] = G + (c3[1] - G) * a; d[p + 2] = b + (c3[2] - b) * a; }
    g.putImageData(im, x, y); }
  return skins[i] = k;
}
function find(n) { if (resolved[n]) return resolved[n]; const m = /^([blsja]_[a-z]+|helmet)([0-3])$/.exec(n), k = m ? save.colors[+m[2]] : -1; return resolved[n] = m ? k < 4 ? [atlas, AT[m[1] + k]] : [tint(k), AT[m[1] + '0']] : [atlas, AT[n]]; }
function recolor() { setColors(); for (const k in resolved) delete resolved[k]; for (const k in icons) delete icons[k]; }
function spr(n, w, ax, ay) { const [im, q] = find(n), h = w * q[3] / q[2]; c.drawImage(im, q[0], q[1], q[2], q[3], -w * ax, -h * ay, w, h); }
const urls = {};
function sprURL(n) {
  if (urls[n]) return urls[n]; const k = document.createElement('canvas');
  if (!AT[n]) { k.width = 150; k.height = 90; c = k.getContext('2d'); c.translate(66, 45); c.scale(3.6, 3.6); try { gunTali(); } finally { c = main; } return urls[n] = k.toDataURL(); }
  const q = AT[n]; k.width = q[2]; k.height = q[3]; k.getContext('2d').drawImage(atlas, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); return urls[n] = k.toDataURL();
}
// ---------- tema ----------
const THEMES = [
  { sky: ['#ffb27a', '#ff8a70'], far: '#e86f68', near: '#c4545f', land: '#6f3b52', top: '#ffd166', dirt: '#5a2e44', stone: '#a8667a', water: ['#45b9e6', '#1767ad'], dot: '#ffe0b0' },
  { sky: ['#8fdcf0', '#c8f0ea'], far: '#93cfc4', near: '#6db59d', land: '#8a5a3c', top: '#7ccf4f', dirt: '#6f452d', stone: '#b7a48f', water: ['#4cc4f2', '#1b74c4'], dot: '#ffffff' },
  { sky: ['#20386b', '#37598f'], far: '#2f4d80', near: '#2a4270', land: '#7f9cc4', top: '#f4fbff', dirt: '#6582ad', stone: '#dbe7f7', water: ['#5fb4f5', '#1d56a8'], dot: '#ffffff' },
  { sky: ['#123a3f', '#1d5a55'], far: '#1b514f', near: '#184744', land: '#2f8a63', top: '#b6e05a', dirt: '#226b4d', stone: '#6fae8f', water: ['#35b0d8', '#0f5a94'], dot: '#d9f7a0' },
  { sky: ['#8a2a30', '#e0703c'], land: '#54363f', top: '#ff9a3d', dirt: '#3c252e', stone: '#8d6a72', water: ['#45b0e0', '#155f9e'], dot: '#ffb066' },
  { sky: ['#ecc07a', '#fbd98c'], land: '#7b6a5f', top: '#93b353', dirt: '#5d4f48', stone: '#c2b3a3', water: ['#4cbfe8', '#1a6fb8'], dot: '#fff0c4' },
  { sky: ['#343a8c', '#8f8ee8'], land: '#2d7c86', top: '#8cf5d2', dirt: '#205c68', stone: '#7fc4c8', water: ['#5aa8ff', '#2a4fb8'], dot: '#ffffff' },
  { sky: ['#7fe8ea', '#d6faf2'], land: '#d8a45f', top: '#ffe7a3', dirt: '#b57f46', stone: '#f0d3a0', water: ['#3fcfe0', '#1588bd'], dot: '#ffffff' },
];
const SKY = [['#ffc58f', '#ff9d78'], ['#9fe0fb', '#e2f6ee'], ['#3c5698', '#7f9fe0'], ['#0c4f63', '#1f7e86'], ...[4, 5, 6, 7].map(i => THEMES[i].sky)];
const nextTheme = () => { let t; do t = THEMES[Math.random() * THEMES.length | 0]; while (t === th); return t; };   // jangan sama dua kali berturut
let S = null, th = THEMES[1], TS = 2, land = document.createElement('canvas'), stars = [];
// Garis luar tanah dari mask (marching squares, langkah 2 px) lalu dilicinkan; jadi gua dan lubang pun ada tepi cantik.
function outline() {
  const q = 2, gw = W / q + 2, gh = H / q + 12, at = (i, j) => { const x = (i - 1) * q, y = (j - 1) * q; if (x < 0 || x >= W || y < 0) return 0; return y >= H ? (j < gh - 2 && S.mask[(H - 1) * W + x]) : S.mask[y * W + x]; };
  const next = new Map(), id = (x, y) => y * 4000 + x, add = (x1, y1, x2, y2) => { const k = id(x1, y1), e = next.get(k); if (e) e.push([x2, y2]); else next.set(k, [[x2, y2]]); };
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { if (!at(i, j)) continue; if (!at(i, j - 1)) add(i, j, i + 1, j); if (!at(i + 1, j)) add(i + 1, j, i + 1, j + 1); if (!at(i, j + 1)) add(i + 1, j + 1, i, j + 1); if (!at(i - 1, j)) add(i, j + 1, i, j); }
  const path = new Path2D();
  while (next.size) {
    const k0 = next.keys().next().value; let x = k0 % 4000, y = (k0 - x) / 4000, pts = [];
    for (;;) { const k = id(x, y), e = next.get(k); if (!e) break; pts.push([(x - 1) * q, (y - 1) * q]); const n = e.pop(); if (!e.length) next.delete(k); x = n[0]; y = n[1]; }
    const n = pts.length; if (n < 24) continue; for (let r = 0; r < 3; r++) pts = pts.map((p, i) => { const a = pts[(i + n - 2) % n], b = pts[(i + n - 1) % n], c1 = pts[(i + 1) % n], d = pts[(i + 2) % n]; return [(a[0] + b[0] + p[0] + c1[0] + d[0]) / 5, (a[1] + b[1] + p[1] + c1[1] + d[1]) / 5]; });
    pts.forEach((p, i) => { if (i % 2 === 0) i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]); }); path.closePath();
  }
  return path;
}
function paintLand() {
  land.width = W * TS; land.height = H * TS; const g = land.getContext('2d'); g.setTransform(TS, 0, 0, TS, 0, 0); g.lineJoin = 'round'; const P = outline();
  const drop = (d, col, al) => { g.save(); g.translate(0, d); g.globalAlpha = al || 1; g.fillStyle = col; g.fill(P); g.restore(); };
  g.fillStyle = th.top; g.fill(P); g.globalCompositeOperation = 'source-atop'; drop(18, th.land); drop(80, th.dirt); drop(150, INK, 0.12);
  for (let i = 0; i < 230 * S.size * S.size; i++) {   // batu dan tompok tanah
    const x = 45 + Math.random() * (W - 90), y = 120 + Math.random() * (H - 120), r = 3 + Math.random() * 7; if (!S.solid(x, y) || !S.solid(x, y - 32) || !S.solid(x - 12, y - 12) || !S.solid(x + 12, y - 12)) continue;
    g.globalAlpha = 0.16; g.fillStyle = i % 3 ? INK : '#fff'; g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, 7); g.fill();
    if (i % 5 === 0) { g.globalAlpha = 0.9; g.fillStyle = th.stone; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - r * 1.5, y + r); g.lineTo(x - r, y - r * 0.8); g.lineTo(x + r * 0.7, y - r); g.lineTo(x + r * 1.6, y + r * 0.7); g.closePath(); g.stroke(); g.fill(); }
  }
  g.globalAlpha = 1;
  for (let x = 4; x < W; x += 11) for (let y = 1; y < H; y++) if (S.mask[y * W + x] && !S.mask[(y - 1) * W + x] && S.solid(x, y + 24)) { g.fillStyle = INK; g.globalAlpha = 0.25; g.beginPath(); g.arc(x, y + 18, 6.5, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = th.top; g.beginPath(); g.arc(x, y + 14.5, 6.5, 0, 7); g.fill(); }
  g.save(); g.translate(0, 5); g.strokeStyle = '#ffffff55'; g.lineWidth = 2.5; g.stroke(P); g.restore(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(P); g.globalCompositeOperation = 'source-over';
}
function carve(e) { const g = land.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = INK; g.globalAlpha = 0.3; g.beginPath(); g.arc(e.x, e.y, e.r + 11, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(e.x, e.y, e.r + 3, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }

// ---------- keadaan ----------
let mode = 'demo', acc = 0, last = 0, clock = 0, slow = 0, stop = 0, shake = 0, parts = [], rings = [], nums = [], drag = null, held = 0, paused = false, wins = [0, 0, 0, 0], first = 0, telePt = null, strikeP = null, reel = 0, wepKey = '', strikeX = null, overT = 0, lastTick = 0;
const isAI = t => mode === 'demo' || save.ai[t], myTurn = () => S && mode !== 'demo' && S.phase === 'aim' && !isAI(S.team) && !paused;
const canMove = () => S && mode !== 'demo' && (S.phase === 'aim' || S.phase === 'retreat') && !isAI(S.team) && !paused;
const humans = () => save.ai.slice(0, save.n).filter(a => !a).length;
const nameOf = t => isAI(t) ? 'AI ' + TN[t] : humans() === 1 ? T('Kau') : TN[t], turnOf = t => !isAI(t) && humans() === 1 ? T('Giliran kau') : T('Giliran {0}', nameOf(t));
const randType = () => K.TYPES[Math.random() * K.TYPES.length | 0];
const RANKS = ['Prebet', 'Koperal', 'Sarjan', 'Kapten', 'Mejar'], NAMES = 'Din Mat Zul Hadi Jaki Wan Bob Daud Amri Zack Leman Samad Kamal Farid Azim Haris Rizal Hamid Razak Idris Johan Nizam Malik Faris'.split(' ');
const SAY = { hurt: ['Aduh!', 'Woi!', 'Sakit la!', 'Eh eh!', 'Adoi!', 'Main kasar!'], fire: ['Amik kau!', 'Rasakan!', 'Tepi sikit!', 'Hehe...', 'Bye bye!'], die: ['Alamak...', 'Jaga anak aku...', 'Kalah pun hensem', 'Aku balik dulu'], board: ['Vroom!', 'Tank aku!'], loot: ['Rezeki!', 'Yes!'], eject: ['Tank aku...', 'Panas panas!'], bat: ['Homerun!'], over: ['Senang je!', 'Menang!', 'Yeay!'] };
let talks = [];
function say(u, k, p) { if (mode === 'demo' || Math.random() > (p || 1) || talks.some(t => t.u === u && t.t < 0.5)) return; const q = SAY[k]; talks = talks.filter(t => t.u !== u).slice(-3); talks.push({ u, s: T(q[Math.random() * q.length | 0]), t: 0, x: u.x, y: u.y }); const f = 330 + (u.id * 67) % 260; for (let i = 0; i < 3; i++) tone(f * (1 + Math.random() * 0.5), f * (0.8 + Math.random() * 0.5), 0.07, 'triangle', 0.16, 0.05 + i * 0.075); }
function squadsFor() { return Array.from({ length: save.n }, (_, t) => save.ai[t] ? Array.from({ length: save.size }, randType) : save.squads[t].slice(0, save.size)); }
let introduced = {}, gained = null; const TRAIT = { pendendam: 'Pendendam', pemburu: 'Pemburu tank', gila: 'Gila bom', licik: 'Licik' };
let bag = [];   // rawak tanpa ulang sampai semua map dah keluar
const nextMap = () => { if (!bag.length) bag = K.MAPS.map((_, i) => i).sort(() => Math.random() - 0.5); return bag.pop(); };
function begin(m) {
  mode = m; S = K.create(m === 'demo' ? { map: Math.random() * K.MAPS.length | 0, squads: [0, 1].map(() => [randType(), randType(), randType()]) } : { map: save.map < 0 ? nextMap() : save.map, first: first % save.n, squads: squadsFor() }); W = S.W; H = S.H; VS = 1 + (S.size - 1) * 0.5; LS = 1 + (S.size - 1) * 0.85; TS = S.size > 1.2 ? 1.6 : 2; fit(); th = nextTheme(); paintLand();
  { const q = NAMES.slice(), R0 = () => T(RANKS[Math.random() * RANKS.length | 0]); S.units.forEach(u => { const own = m !== 'demo' && !save.ai[u.team], r = R0() + ' ' + q.splice(Math.random() * q.length | 0, 1)[0]; u.name = own && save.names[u.team][u.slot] || r; u.hat = own ? save.hats[u.team][u.slot] : Math.random() < 0.3 ? 1 + (Math.random() * (HATS.length - 1) | 0) : 0; }); } talks = [];
  introduced = {}; KebalMusic.set(m === 'demo' ? 'menu' : 'perang'); KebalMusic.tempo(1);
  stars = Array.from({ length: 22 }, () => [Math.random() * 1.4 - 0.2, Math.random(), 1.5 + Math.random() * 2.5]);
  parts = []; rings = []; nums = []; drag = null; held = 0; slow = stop = shake = acc = 0; overT = 0; paused = false; strikeX = telePt = null; wepKey = '';
  for (const id of ['menu', 'how', 'pause', 'over', 'setup', 'maps', 'arsenal']) $('#' + id).classList.add('hidden');
  $('#hud').classList.toggle('hidden', m === 'demo'); if (m === 'demo') { $('#menu').classList.remove('hidden'); $('#banner').classList.remove('go'); return; }
  const side = t => `<div class="side"><b>${nameOf(t)}</b><div class="bar"><i id="h${t}" style="background:${TC[t]}"></i></div><span id="w${t}">${wins[t]}</span></div>`, half = Math.ceil(S.teams / 2);
  $('#topbar').className = 'n' + S.teams; $('#topbar').innerHTML = Array.from({ length: S.teams }, (_, t) => (t === half ? '<div id="clock"></div>' : '') + side(t)).join('');
  S.full = Array.from({ length: S.teams }, (_, t) => S.units.reduce((a, u) => a + (u.team === t ? u.max : 0), 0)); turnBanner('Map: ' + K.MAPS[S.map]);
}
function turnBanner(sub) { const t = S.team, ai1 = isAI(t) && !introduced[t]; if (ai1 && S.turn > 1) introduced[t] = 1; banner(turnOf(t), sub || (S.turn === 1 ? T('Map: {0}', T(K.MAPS[S.map])) : ai1 ? T('Perangai: {0}', T(TRAIT[S.persona[t]])) : ''), TC[t]); }
function banner(t, sub, col) { if (mode === 'demo') return; const b = $('#banner'), m = document.createElement('small'); b.textContent = t; b.style.color = col || '#fff'; m.textContent = sub || ''; b.append(m); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
function puff(x, y, n, sp, cols, sz, g, life) { for (let i = 0; i < n && parts.length < 260; i++) { const a = Math.random() * 6.28, v = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.4, r: sz * (0.5 + Math.random()), c: cols[Math.random() * cols.length | 0], t: 0, l: life * (0.6 + Math.random() * 0.7), g }); } }
function handle(e) {
  const quiet = mode === 'demo';
  if (e.type === 'dig') carve(e);
  else if (e.type === 'boom') { rings.push({ x: e.x, y: e.y, r: e.r, t: 0 }); puff(e.x, e.y, 8, 210, ['#ffc531', '#ff7a3d', '#fff6e3'], 7, 200, 0.6); puff(e.x, e.y, 10, 230, [th.land, th.top, th.dirt], 5, 700, 0.9); shake = Math.min(16, shake + e.r * 0.2); if (!quiet) { noise(1500, 70, 0.55, 0.9); tone(130, 34, 0.4, 'sine', 0.7); if (navigator.vibrate && e.r > 40) try { navigator.vibrate(35); } catch (x) {} } }
  else if (e.type === 'hurt') { nums.push({ x: e.x, y: e.y - 14, t: 0, s: '-' + e.d, c: e.armor ? '#cfd8e6' : 0 }); if (e.u.name && e.d > 8) say(e.u, 'hurt', 0.75); if (e.armor && !quiet) tone(900, 500, 0.12, 'square', 0.12); }
  else if (e.type === 'die') { say(e.u, 'die'); if (!quiet) { slow = 0.75; stop = 0.07; } if (e.how === 'water') { puff(e.x, S.water, 18, 170, ['#fff', '#bfe8ff'], 5, 500, 0.8); if (!quiet) noise(900, 300, 0.4, 0.4); } else { puff(e.x, e.y - 14, 18, 260, [TC[e.u.team], TD[e.u.team], INK], 7, 600, 1.1); parts.push({ x: e.x, y: e.y - 26, vx: (Math.random() - 0.5) * 160, vy: -330, r: e.u.def.cls === 'tank' ? 15 : 9, c: TC[e.u.team], t: 0, l: 1.8, g: 520, helm: 1, a: 0, team: e.u.team }); } }
  else if (e.type === 'fire') { say(e.u, 'fire', 0.45); puff(e.x, e.y, 7, 90, ['#fff6e3', '#ffc531'], 5, 0, 0.3); if (!quiet) { e.kind === 'grenade' ? tone(300, 700, 0.12, 'triangle', 0.25) : e.kind === 'snipe' || e.kind === 'shotgun' ? (noise(5000, 600, 0.16, 0.7), tone(700, 80, 0.09, 'square', 0.25)) : (noise(2600, 300, 0.18, 0.5), tone(300, 60, 0.18, 'square', 0.25)); } shake += e.kind === 'grenade' ? 0 : 3; }
  else if (e.type === 'hook') { puff(e.x, e.y, 6, 80, [th.land, '#fff'], 4, 300, 0.4); if (!quiet) { tone(1200, 500, 0.08, 'square', 0.15); noise(3000, 900, 0.06, 0.4); } }
  else if (e.type === 'miss') { if (!quiet) { tone(400, 180, 0.15, 'triangle', 0.2); $('#hint').textContent = ''; nums.push({ x: e.x, y: e.y - 50, t: 0, s: T('Tak sampai!') }); } }
  else if (e.type === 'splash') { if (!quiet) noise(1200, 250, 0.3, 0.35); puff(e.x, e.y, 8, 120, ['#fff', '#bfe8ff'], 4, 500, 0.5); }
  else if (e.type === 'flood') { banner(T('Air makin naik!')); if (!quiet) KebalMusic.tempo(1.28); }
  else if (e.type === 'turn') { drag = null; strikeX = null; lastTick = 0; if (!quiet) { turnBanner(); hud(); } }
  else if (e.type === 'over') { if (e.winner >= 0) { const q = S.alive(e.winner); say(q[Math.random() * q.length | 0], 'over'); } overT = 1.3; if (e.winner >= 0) wins[e.winner]++; first++; gained = null; if (mode !== 'demo') { KebalMusic.set(null); if (e.winner >= 0 && !isAI(e.winner)) { const n = humans() < S.teams ? save.lv + 1 : 1, a = save.stars; save.stars += n; store(); gained = { n, got: REWARDS.filter(r => r[0] > a && r[0] <= save.stars) }; } } }
  else if (e.type === 'board') { say(e.u, 'board'); puff(e.x, e.y - 10, 10, 90, ['#fff', '#cfd8e6'], 5, 0, 0.5); wepKey = ''; if (!quiet) { tone(70, 150, 0.5, 'sawtooth', 0.22); noise(500, 200, 0.4, 0.3); } }
  else if (e.type === 'eject' || e.type === 'carboom') { puff(e.x, e.y - 14, 18, 260, ['#cfd8e6', '#8c97a8', INK], 7, 600, 1.1); wepKey = ''; if (e.u) say(e.u, 'eject'); }
  else if (e.type === 'crate') { if (e.car && !quiet) { if (S.phase === 'aim') turnBanner(T('Tank jatuh!')); else banner(T('Tank jatuh!')); } if (!quiet) { tone(660, 880, 0.12, 'triangle', 0.2); tone(880, 1100, 0.14, 'triangle', 0.2, 0.12); } }
  else if (e.type === 'loot') { say(e.u, 'loot'); const t = e.heal ? T('+{0} darah', e.heal) : '+' + e.n + ' ' + T(K.WEAPONS[e.wep].name); nums.push({ x: e.x, y: e.y - 26, t: -0.8, s: t, c: e.heal ? '#7dff9a' : '#ffc531' }); puff(e.x, e.y + 14, 14, 130, ['#ffc531', '#fff'], 5, 100, 0.7); wepKey = ''; if (!quiet) [660, 880, 1175].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.22, i * 0.08)); }
  else if (e.type === 'retreat') { if (!quiet && !isAI(S.team) && !e.soft) banner(T('Lari!')); }
  else if (e.type === 'heal') { nums.push({ x: e.x, y: e.y - 14, t: 0, s: '+' + e.d, c: '#7dff9a' }); puff(e.x, e.y + 14, 12, 90, ['#7dff9a', '#fff'], 5, -120, 0.8); if (!quiet) { tone(520, 780, 0.15, 'triangle', 0.25); tone(780, 1040, 0.2, 'triangle', 0.25, 0.13); } }
  else if (e.type === 'tele') { puff(e.x, e.y, 16, 150, ['#8ff0ff', '#fff'], 6, 0, 0.5); puff(e.x2, e.y2, 16, 150, ['#8ff0ff', '#fff'], 6, 0, 0.5); if (!quiet) tone(300, 1500, 0.3, 'sine', 0.25); }
  else if (e.type === 'bat') { say(S.cur, 'bat', 0.6); puff(e.x, e.y, 9, 170, ['#fff6e3', '#ffc531'], 5, 0, 0.3); shake += 4; if (!quiet) { noise(3000, 500, 0.09, 0.8); tone(220, 90, 0.1, 'square', 0.3); } }
  else if (e.type === 'gerudi') { puff(e.x, e.y, 2, 120, [th.land, th.top], 5, 500, 0.5); if (!quiet) tone(170, 120, 0.05, 'sawtooth', 0.12); }
  else if (!quiet) {
    if (e.type === 'bounce') tone(420, 240, 0.06, 'triangle', 0.2); else if (e.type === 'beep') { tone(1300, 1300, 0.07, 'square', 0.18); tone(1300, 1300, 0.07, 'square', 0.18, 0.14); tone(1600, 1600, 0.07, 'square', 0.18, 0.28); }
    else if (e.type === 'jump') tone(260, 560, 0.13, 'triangle', 0.2); else if (e.type === 'jet') noise(700, 2600, 1.2, 0.35); else if (e.type === 'drop') tone(1500, 500, 0.5, 'sine', 0.08); else if (e.type === 'split') tone(800, 1400, 0.1, 'square', 0.12); else if (e.type === 'plant') tone(500, 300, 0.1, 'square', 0.15); else if (e.type === 'select') tone(600, 900, 0.08, 'triangle', 0.2); else if (e.type === 'timeout') banner(T('Masa tamat'));
  }
}
function finish() {
  const w = S.winner, me = humans() === 1; $('#oT').textContent = w < 0 ? T('Seri!') : me && !isAI(w) ? T('Kau menang!') : T('{0} menang!', nameOf(w));
  $('#oP').textContent = w < 0 ? T('Semua habis serentak.') : T('{0} unit masih hidup selepas {1} giliran.', S.alive(w).length, S.turn);
  const nx = REWARDS.find(r => r[0] > save.stars), nm = r => (r[1] === 'topi' ? T('Topi {0}', T(HATS[r[2]][1])) : T('Warna {0}', T(COLORS[r[2]][0])));
  $('#oStar').textContent = !gained ? '' : `+${gained.n} ★  ` + (gained.got.length ? T('Terbuka: {0}!', gained.got.map(nm).join(', ')) : nx ? T('{0} ★ lagi untuk {1}', nx[0] - save.stars, nm(nx)) : T('Semua ganjaran dah terbuka!'));
  for (let t = 0; t < S.teams; t++) $('#w' + t).textContent = wins[t]; $('#over').classList.remove('hidden');
  if (me && (w < 0 || isAI(w))) [440, 370, 300].forEach((f, i) => tone(f, f * 0.95, 0.25, 'triangle', 0.3, i * 0.2)); else [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.3, i * 0.13));
}

// ---------- HUD ----------
const wIcon = (k, u) => `<img src="${sprURL('w_' + (k === 'shell' && u.def.cls === 'askar' ? 'bazuka' : k))}" alt="">`;
const wName = (k, u) => k === 'shell' && u.def.cls === 'askar' ? T('Bazuka') : T(K.WEAPONS[k].name);
function hud() {
  if (mode === 'demo' || !S) return;
  const my = canMove() && !drag; $('#hud').classList.toggle('wait', !my); $('#hud').classList.toggle('run', S.phase === 'retreat');
  for (let t = 0; t < S.teams; t++) { const b = $('#h' + t); b.style.width = S.units.reduce((a, u) => a + (u.team === t && !u.dead ? u.hp : 0), 0) / S.full[t] * 100 + '%'; b.closest('.side').classList.toggle('now', t === S.team); }
  const s = Math.max(0, Math.ceil(S.timer)), ck = $('#clock'); ck.textContent = S.phase === 'aim' || S.phase === 'retreat' ? s : '···'; ck.classList.toggle('low', S.phase === 'aim' && s <= 8);
  if (myTurn() && s <= 5 && s !== lastTick) { lastTick = s; tone(900, 900, 0.05, 'square', 0.1); }
  const w = S.wind; $('#wind').textContent = w ? (w < 0 ? '◀'.repeat(-w) + ' ' : '') + T('Angin') + (w > 0 ? ' ' + '▶'.repeat(w) : '') : T('Tiada angin');
  const u = S.cur; $('#bJ').classList.toggle('hidden', u.def.cls !== 'askar'); { const r = !!u.rope && canMove(), j = T(r ? 'Lepas' : 'Lompat'); $('#hud').classList.toggle('rope', r); if ($('#bJ').textContent !== j) $('#bJ').textContent = j; } { const r = u.armor > 0 ? T('Turun') : S.nearCar(u) ? T('Naik tank') : '', b = $('#bRide'); b.classList.toggle('hidden', !r || S.phase !== 'aim'); if (b.textContent !== r) b.textContent = r; }
  const W0 = K.WEAPONS[S.weapon], pat = S.weapon === 'medkit' ? S.patient(u) : null; $('#bPlant').classList.toggle('hidden', W0.mode !== 'place'); if (W0.mode === 'place') { $('#bPlant').textContent = T(W0.verb); $('#bPlant').disabled = S.weapon === 'medkit' && !pat; }
  const key = u.id + u.type + S.weapon + S.turn + K.ORDER.map(k => S.ammo[S.team][k]).join();
  if (key !== wepKey) {
    wepKey = key; const num = k => { const n = S.count(u, k); return n === Infinity ? '∞' : n; };
    $('#bWep').innerHTML = `${wIcon(S.weapon, u)}<span>${wName(S.weapon, u)}</span><em>${num(S.weapon)}</em>`;
    $('#grid').innerHTML = K.ORDER.filter(k => S.has(u, k)).map(k => `<button type="button" data-k="${k}" class="${k === S.weapon ? 'on' : ''}" ${S.canUse(u, k) ? '' : 'disabled'}>${wIcon(k, u)}<span>${wName(k, u)}</span><em>${S.lock(k) ? '+' + S.lock(k) : num(k)}</em></button>`).join('');
  }
  if (!myTurn()) $('#arsenal').classList.add('hidden');
  const W1 = S.weapon, tip = S.phase === 'retreat' && canMove() ? S.soft ? 'Sempat lari! Gerak sekarang' : 'Cepat, jauhkan diri!' : !myTurn() ? '' : drag ? (drag.pow < 0.1 ? 'Lepas sekarang untuk batal' : '') : W1 === 'air' ? 'Tekan tempat nak bom, lepas untuk panggil jet' : W1 === 'teleport' ? 'Tekan tempat nak pergi, lepas untuk teleport' : W1 === 'medkit' ? (pat ? '' : 'Tak ada kawan cedera yang dekat') : W1 === 'tali' ? (u.rope ? 'Ayun ◀ ▶, tekan Lepas untuk terbang' : S.hooks ? 'Tarik untuk cangkuk lagi ({0}), atau tukar senjata' : 'Tarik untuk pilih arah cangkuk, lepas untuk tembak tali') : W1 === 'bat' ? 'Tarik untuk pilih arah, lepas untuk pukul' : !save.shot ? 'Tarik jari ke belakang macam lastik, lepas untuk tembak' : '';
  $('#hint').textContent = tip && T(tip, S.hooks);
}

// ---------- kawalan ----------
cv.addEventListener('pointerdown', e => {
  audio(); if (!myTurn() || drag || strikeX != null || S.cur.air && !(S.weapon === 'tali' && S.hooks)) return; e.preventDefault(); const p = local(e), w = world(p);
  try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  if (K.WEAPONS[S.weapon].mode === 'point') { strikeX = w.x; telePt = w; strikeP = p; cv.dataset.pid = e.pointerId; return; }
  if (K.WEAPONS[S.weapon].mode === 'place') { pick(w); return; }
  drag = { id: e.pointerId, x: p.x, y: p.y, w, pow: 0, ang: S.cur.aim, a0: S.cur.aim, f0: S.cur.face };
});
const pick = w => { let b = null, bd = 44 * LS; for (const u of S.alive(S.team)) { const d = Math.hypot(u.x - w.x, u.y - 16 - w.y); if (d < bd) { bd = d; b = u; } } if (b) S.select(b); };
cv.addEventListener('pointermove', e => {
  const p = local(e); if (strikeX != null && +cv.dataset.pid === e.pointerId) { strikeP = p; return; }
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
$('#bJ').addEventListener('pointerdown', e => { e.preventDefault(); if (canMove()) S.cur.rope ? S.drop() : S.jump(); });
for (const [id, d] of [['#bUp', -1], ['#bDn', 1]]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); reel = d; try { b.setPointerCapture(e.pointerId); } catch (x) {} }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (reel === d) reel = 0; }); }
$('#bWep').onclick = () => { if (myTurn()) { $('#banner').classList.remove('go'); $('#arsenal').classList.toggle('hidden'); } };
$('#arsenal').onclick = e => { const b = e.target.closest('button'); if (b && myTurn() && S.setWeapon(b.dataset.k)) tone(500, 700, 0.06, 'triangle', 0.15); $('#arsenal').classList.add('hidden'); };
$('#bRide').onclick = () => { if (myTurn()) S.cur.armor > 0 ? S.leave() : S.board(); wepKey = ''; };
$('#bPlant').onclick = () => { if (myTurn()) S.place(); };
addEventListener('keydown', e => { if (e.repeat || mode === 'demo') return; const k = e.key.toLowerCase(); if (k === 'a' || k === 'arrowleft') held = -1; else if (k === 'd' || k === 'arrowright') held = 1; else if (k === 'w' || k === 'arrowup') reel = -1; else if (k === 's' || k === 'arrowdown') reel = 1; else if (k === ' ' && canMove()) { e.preventDefault(); S.cur.rope ? S.drop() : S.jump(); } else if (k === 'escape') setPause(!paused); else if (k === 'e' && myTurn()) { S.cur.armor > 0 ? S.leave() : S.board(); } else if (+k >= 1 && myTurn()) { const q = K.ORDER.filter(x => S.has(S.cur, x)); if (q[k - 1]) S.setWeapon(q[k - 1]); } });
addEventListener('keyup', e => { if (['a', 'd', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) held = 0; if (['w', 's', 'arrowup', 'arrowdown'].includes(e.key.toLowerCase())) reel = 0; });
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
function setPause(v) { if (mode === 'demo' || S.phase === 'over') return; paused = v; drag = null; strikeX = null; held = reel = 0; KebalMusic.set(v ? null : 'perang'); if (!v && S.water < H - 39) KebalMusic.tempo(1.28); $('#pause').classList.toggle('hidden', !v); }
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });
$('#bPause').onclick = () => setPause(true); $('#pGo').onclick = () => setPause(false);
const toMenu = () => { wins = [0, 0, 0, 0]; first = 0; begin('demo'); }; $('#pQuit').onclick = $('#oQuit').onclick = toMenu;
$('#oGo').onclick = () => begin('main');
// ---------- pilih pasukan ----------
let tab = 0, slot = 0, style = false; const esc = t => t.replace(/[&<>"]/g, x => `&#${x.charCodeAt(0)};`);
function openSetup(ai1) { audio(); save.ai = [false, ai1, true, true]; tab = slot = 0; $('#menu').classList.add('hidden'); $('#setup').classList.remove('hidden'); setupUI(); }
$('#goAI').onclick = () => openSetup(true); $('#go2P').onclick = () => openSetup(false); $('#sBack').onclick = () => { $('#setup').classList.add('hidden'); $('#menu').classList.remove('hidden'); };
$('#sGo').onclick = () => { store(); wins = [0, 0, 0, 0]; first = 0; begin('main'); };
const icons = {};
function icon(type, t, hat) {
  const id = type + t + '_' + (hat || 0); if (icons[id]) return icons[id]; const k = document.createElement('canvas'), d = K.UNITS[type], z = hat ? 2 : d.cls === 'tank' ? 2 : 2.6; k.width = 168; k.height = 132; c = k.getContext('2d'); c.setTransform(z, 0, 0, z, d.cls === 'tank' ? 72 : 76, 126);
  try { drawBody({ type, def: d, team: t, x: 0, y: 0, face: 1, aim: -0.35, air: true, icon: true, tilt: 0, walk: 0, hat }, false); } finally { c = main; } return icons[id] = k.toDataURL();
}
function setupUI() {
  save.size = Math.min(save.size, K.MAX_UNITS[save.n]); if (tab >= save.n || save.ai[tab]) tab = Math.max(0, save.ai.slice(0, save.n).indexOf(false)); slot = Math.min(slot, save.size - 1);
  const none = !humans(); document.querySelectorAll('#sN button').forEach(b => b.classList.toggle('on', +b.dataset.v === save.n));
  $('#sWho').innerHTML = Array.from({ length: save.n }, (_, t) => `<button type="button" data-t="${t}" style="background:${TC[t]}">${TN[t]}<small>${save.ai[t] ? 'AI' : T('Orang')}</small></button>`).join('');
  $('#sSize').textContent = save.size; if (save.map >= K.MAPS.length) save.map = -1; $('#sMap').textContent = T(save.map < 0 ? 'Rawak' : K.MAPS[save.map]); $('#sThumb').classList.toggle('hidden', save.map < 0); if (save.map >= 0) $('#sThumb').src = thumb(save.map); $('#lv').classList.toggle('off', humans() === save.n); lvUI();
  $('#sTabs').innerHTML = none ? '<span>' + T('Semua AI: duduk tengok je') + '</span>' : Array.from({ length: save.n }, (_, t) => save.ai[t] ? '' : `<button type="button" data-t="${t}" class="${t === tab ? 'on' : ''}" style="--c:${TC[t]}">${TN[t]}</button>`).join('') + `<i></i><button type="button" data-g="1" class="${style ? 'on' : ''}" style="--c:#e0a100">${T('Gaya')}</button><button type="button" data-r="1">${T('Rawak')}</button>`;
  $('#sSlots').innerHTML = none ? '' : save.squads[tab].slice(0, save.size).map((k, i) => `<button type="button" data-i="${i}" class="${i === slot ? 'on' : ''}" aria-label="${T('Tempat {0}: {1}', i + 1, T(K.UNITS[k].name))}"><img src="${icon(k, tab, save.hats[tab][i])}" alt=""></button>`).join('');
  const cur = save.squads[tab][slot]; $('#sPal').innerHTML = none ? '' : K.TYPES.map(k => `<button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}"><img src="${icon(k, tab)}" alt=""><span>${T(K.UNITS[k].name)}</span><small>${T(K.UNITS[k].info)}</small></button>`).join('');
  $('#sPal').classList.toggle('style', style && !none);
  if (style && !none) {
    const nm = save.names[tab][slot], lock = (k, i) => unlocked(k, i) ? '' : `<em>${need(k, i)} ★</em>`;
    $('#sPal').innerHTML = `<div class="nm"><span>${T('Nama')}</span><button type="button" data-nm="1">${nm ? esc(nm) : T('Rawak')} ✎</button><b>${save.stars} ★</b></div><div class="hats">${HATS.map((h, i) => `<button type="button" data-h="${i}" class="${save.hats[tab][slot] === i ? 'on' : ''}" ${unlocked('topi', i) ? '' : 'disabled'}><img src="${icon(cur, tab, i)}" alt=""><span>${T(h[1])}</span>${lock('topi', i)}</button>`).join('')}</div><div class="cols8">${COLORS.map((q, i) => { const o = save.colors.indexOf(i), busy = o >= 0 && o < save.n && o !== tab; return `<button type="button" data-c="${i}" class="${save.colors[tab] === i ? 'on' : ''}" ${unlocked('warna', i) && !busy ? '' : 'disabled'} style="background:${q[1]}" aria-label="${T(q[0])}">${lock('warna', i)}</button>`; }).join('')}</div>`;
    $('#sInfo').textContent = T('Menang untuk dapat ★. Mudah 1, Sedang 2, Susah 3.'); return;
  }
  $('#sInfo').textContent = none ? '' : T('Semua askar ada 100 darah dan senjata asas yang sama. Tank jatuh dari langit, siapa cepat dia dapat.');
}
// ---------- pilih map ----------
let page = 0; const PER = 8, thumbs = {};
function thumb(i) {   // lukis kecil dari mask sebenar, warna ikut tema
  if (thumbs[i]) return thumbs[i]; const { mask, w, h } = K.mapMask(i), t = THEMES[i * 5 % 8], k = document.createElement('canvas'), q = 8; k.width = w / q * 2; k.height = h / q * 2; const g = k.getContext('2d'); g.scale(2, 2);
  const sky = g.createLinearGradient(0, 0, 0, h / q); sky.addColorStop(0, SKY[i * 5 % 8][0]); sky.addColorStop(1, SKY[i * 5 % 8][1]); g.fillStyle = sky; g.fillRect(0, 0, k.width, k.height);
  for (let x = 0; x < w / q; x += 0.5) { let air = 0; for (let y = 0; y < h / q; y += 0.5) { if (!mask[(y * q | 0) * w + (x * q | 0)]) { air = 0; continue; } air += 0.5; g.fillStyle = air <= 2.2 ? t.top : air < 9 ? t.land : t.dirt; g.fillRect(x, y, 0.55, 0.55); } }
  g.fillStyle = t.water[0]; g.fillRect(0, h / q - 4.5, w / q, 5); return thumbs[i] = k.toDataURL();
}
function openMaps() { page = save.map < 0 ? 0 : save.map / PER | 0; $('#setup').classList.add('hidden'); $('#maps').classList.remove('hidden'); mapsUI(); }
function mapsUI() {
  const n = Math.ceil(K.MAPS.length / PER), ids = K.MAPS.map((_, i) => i).slice(page * PER, page * PER + PER); $('#mPage').textContent = `${page + 1} / ${n}`; $('#mRand').classList.toggle('on', save.map < 0);
  $('#mGrid').innerHTML = ids.map(i => `<button type="button" data-i="${i}" class="${i === save.map ? 'on' : ''}"><img alt="" ${thumbs[i] ? `src="${thumbs[i]}"` : ''}><span>${T(K.MAPS[i])}</span></button>`).join('');
  const todo = ids.filter(i => !thumbs[i]), go = () => { const i = todo.shift(); if (i == null) return; const u = thumb(i), e = $(`#mGrid [data-i="${i}"] img`); if (e) e.src = u; requestAnimationFrame(go); }; requestAnimationFrame(go);   // satu setiap frame, tak tersekat
}
const closeMaps = () => { $('#maps').classList.add('hidden'); $('#setup').classList.remove('hidden'); setupUI(); };
$('#maps').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = Math.ceil(K.MAPS.length / PER); tone(500, 700, 0.05, 'triangle', 0.12); if (b.id === 'mBack') closeMaps(); else if (b.id === 'mRand') { save.map = -1; store(); closeMaps(); } else if (b.dataset.p) { page = (page + +b.dataset.p + n) % n; mapsUI(); } else if (b.dataset.i) { save.map = +b.dataset.i; store(); closeMaps(); } });
$('#sMapBtn').onclick = () => { tone(500, 700, 0.05, 'triangle', 0.12); openMaps(); };
$('#setup').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, box = b.parentElement.id;
  if (box === 'sN') save.n = +d.v; else if (box === 'sWho') { save.ai[d.t] = !save.ai[d.t]; if (!save.ai[d.t]) { tab = +d.t; slot = 0; } }
  else if (d.d) save.size = Math.max(1, Math.min(K.MAX_UNITS[save.n], save.size + +d.d));
  else if (d.g) style = !style;
  else if (d.nm) { const v = prompt(T('Nama askar (kosongkan untuk rawak)'), save.names[tab][slot]); if (v == null) return; save.names[tab][slot] = v.trim().slice(0, 14); }
  else if (d.h) save.hats[tab][slot] = +d.h;
  else if (d.c) { const i = +d.c, o = save.colors.indexOf(i); if (o >= 0) save.colors[o] = save.colors[tab]; save.colors[tab] = i; recolor(); }
  else if (d.r) save.squads[tab] = save.squads[tab].map(() => randType()); else if (box === 'sTabs') { tab = +d.t; slot = 0; } else if (d.i) slot = +d.i;
  else if (d.k) save.squads[tab][slot] = d.k; else return;
  tone(500, 700, 0.05, 'triangle', 0.12); setupUI(); store();
});
$('#goHow').onclick = () => { $('#menu').classList.add('hidden'); $('#how').classList.remove('hidden'); }; $('#howX').onclick = () => { $('#how').classList.add('hidden'); $('#menu').classList.remove('hidden'); };
const lvUI = () => document.querySelectorAll('#lv button').forEach(b => { const on = +b.dataset.v === save.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
$('#lv').onclick = e => { const b = e.target.closest('button'); if (b) { save.lv = +b.dataset.v; store(); lvUI(); } }; lvUI();
const muteUI = () => document.querySelectorAll('.mute').forEach(b => b.textContent = T(save.mute ? 'Bunyi: tutup' : 'Bunyi: buka')); document.querySelectorAll('.mute').forEach(b => b.onclick = () => { save.mute = !save.mute; store(); muteUI(); audio(); KebalMusic.enable(save.music && !save.mute); tone(600, 900, 0.1, 'triangle', 0.2); }); muteUI();
const optUI = () => { document.querySelectorAll('.mus').forEach(b => b.textContent = T(save.music ? 'Muzik: buka' : 'Muzik: tutup')); };
document.querySelectorAll('.mus').forEach(b => b.onclick = () => { save.music = !save.music; store(); optUI(); audio(); KebalMusic.enable(save.music && !save.mute); }); optUI();

// ---------- bahasa ----------
const words = [];   // ayat tetap dalam HTML: simpan BM asal, tukar ikut pilihan
{ const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); for (let n; n = w.nextNode();) { const k = n.data.trim(); if (window.KebalLang[k] != null) words.push(() => { n.data = n.data.replace(n.data.trim(), T(k)); }); } }
app.querySelectorAll('[aria-label]').forEach(e => { const k = e.getAttribute('aria-label'); if (window.KebalLang[k] != null) words.push(() => e.setAttribute('aria-label', T(k))); });
function langUI() { document.documentElement.lang = save.lang; words.forEach(f => f()); setColors(); wepKey = ''; muteUI(); optUI(); $('#bLang').textContent = save.lang === 'en' ? 'Bahasa Melayu' : 'English'; }
$('#bLang').onclick = () => { save.lang = save.lang === 'en' ? 'ms' : 'en'; store(); langUI(); audio(); tone(600, 900, 0.08, 'triangle', 0.15); }; langUI();

// ---------- lukis ----------
const poly = (p, f, lw) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); ink(f, lw); };
const ink = (f, lw) => { c.lineJoin = 'round'; if (lw !== 0) { c.strokeStyle = INK; c.lineWidth = lw || 5; c.stroke(); } c.fillStyle = f; c.fill(); };
const rr = (x, y, w, h, r, f, lw) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); ink(f, lw); };
const circ = (x, y, r, f, lw) => { c.beginPath(); c.arc(x, y, r, 0, 7); ink(f, lw); };
function slope(u) { if (u.air) return u.tilt || 0; const f = u.face, a = S.top(u.x - 15, u.y - 26), b = S.top(u.x + 15, u.y - 26), t = Math.abs(a - b) > 44 || a > H || b > H ? 0 : Math.atan2(b - a, 30); u.tilt = (u.tilt || 0) + (t - (u.tilt || 0)) * 0.25; return u.tilt; }
// w = lebar badan; px = tempat laras melekat; lw = panjang laras
const ART = { tank: { w: 62, px: 1, lw: 36 }, berat: { w: 70, px: 3, lw: 38 }, laju: { w: 56, px: 3, lw: 32 }, artileri: { w: 64, px: 7, lw: 46 } };
const HOLD = { snipe: [36, 0.36], shotgun: [27, 0.35], bat: [27, 0.1], grenade: [13, 0.2], dinamit: [12, 0.2], mine: [17, 0.25], medkit: [17, 0.25], teleport: [19, 0.25], air: [12, 0.2] };
// Topi: guna sprite h_<nama> kalau ada dalam atlas, kalau tak lukis sendiri. Titik (0, -27) = garis dahi.
function drawHat(i) {
  if (!i) return; const n = HATS[i][0]; c.save(); c.translate(0, -27);
  if (AT['h_' + n]) { c.translate(-1, -4.5); spr('h_' + n, n === 'koboi' ? 42 : n === 'mahkota' ? 31 : 35, 0.5, 0.94); c.restore(); return; }
  const p = (d, f, lw) => { c.beginPath(); d(); ink(f, lw || 3.5); };
  if (n === 'koboi') { p(() => { c.moveTo(-10, -2); c.bezierCurveTo(-13, -22, -5, -20, 0, -16); c.bezierCurveTo(5, -20, 13, -22, 10, -2); c.closePath(); }, '#b8743a'); p(() => { c.moveTo(-21, -6); c.quadraticCurveTo(0, 8, 21, -6); c.quadraticCurveTo(14, 5, 0, 5); c.quadraticCurveTo(-14, 5, -21, -6); }, '#b8743a'); c.fillStyle = '#5f3a1c'; c.fillRect(-10, -6, 20, 3.5); }
  else if (n === 'chef') { p(() => { c.arc(-8, -16, 8, 0, 7); }, '#fff'); p(() => { c.arc(8, -16, 8, 0, 7); }, '#fff'); p(() => { c.arc(0, -20, 9, 0, 7); }, '#fff'); c.fillStyle = '#fff'; c.fillRect(-9, -18, 18, 9); rr(-13, -10, 26, 12, 3, '#fff', 3.5); }
  else if (n === 'ayam') { for (const x of [-6, 0, 6]) circ(x, -19 + Math.abs(x) * 0.4, 4.5, '#ff4a3d', 3); p(() => { c.arc(0, -4, 15, Math.PI, 0); c.lineTo(15, 2); c.lineTo(-15, 2); c.closePath(); }, '#fff'); poly([[13, -8], [25, -3], [13, 1]], '#ffb02e', 3); circ(6, -8, 2.6, INK, 0); }
  else if (n === 'sihir') { poly([[-12, 0], [-3, -34], [-9, -40], [6, -33], [12, 0]], '#5a45b8', 3.5); p(() => { c.ellipse(0, 1, 20, 5.5, 0, 0, 7); }, '#5a45b8'); circ(1, -13, 2.6, '#ffc531', 0); circ(-3, -23, 1.9, '#ffc531', 0); circ(5, -6, 1.7, '#ffc531', 0); }
  else { poly([[-14, 2], [-16, -17], [-7, -8], [0, -21], [7, -8], [16, -17], [14, 2]], '#ffc531', 3.5); circ(0, -4, 2.8, '#ff5a4f', 0); circ(-8, -3, 2, '#2f9bff', 0); circ(8, -3, 2, '#2f9bff', 0); }
  c.restore();
}
function gunTali() { if (AT.w_tali) return spr('w_tali', 32, 0.4, 0.5); rr(-9, -4, 18, 8, 3, '#8c97a8', 3.5); rr(-6, 2, 6, 8, 2, '#5f3a1c', 3); circ(-1, 0, 4, '#e8c489', 2.5); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; const h = () => { c.beginPath(); c.moveTo(9, 0); c.lineTo(17, 0); c.moveTo(13, -6); c.quadraticCurveTo(20, -6, 20, 0); c.quadraticCurveTo(20, 6, 13, 6); c.stroke(); }; h(); c.strokeStyle = '#dfe5ee'; c.lineWidth = 2.6; h(); c.lineCap = 'butt'; }
function drawBody(u, on) {
  const t = u.team, f = u.face, ty = u.type;
  if (u.rope) { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(u.x, u.y - 19); c.lineTo(u.rope.x, u.rope.y); c.stroke(); c.strokeStyle = '#e8c489'; c.lineWidth = 2.2; c.stroke(); circ(u.rope.x, u.rope.y, 4, '#cfd8e6', 3); }
  c.save(); c.translate(u.x, u.y + 2); if (!u.icon) c.scale(VS, VS);
  if (u.def.cls === 'tank') {
    const a = slope(u), A = ART[ty]; c.rotate(a);
    const gun = () => { c.save(); c.translate(A.px * f, -u.def.pv); c.rotate(u.aim - a); if (f < 0) c.scale(1, -1); c.translate(u.def.barrel + 4 - A.lw, 0); spr('l_' + ty + t, A.lw, 0, 0.5); c.restore(); };
    if (u.base) { const q = AT['s_' + u.base + t]; c.save(); c.scale(f, 1); c.translate(ty === 'artileri' ? -13 : -5, -u.def.h + (ty === 'artileri' ? 20 : 21)); spr('s_' + u.base + t, 36 * q[2] / q[3], 0.5, 1); c.scale(36 / 42, 36 / 42); drawHat(u.hat); c.restore(); }
    if (ty !== 'artileri') gun();
    c.save(); c.scale(f, 1); if (on && held) c.translate(0, Math.sin(u.walk * 0.8) * 0.8); spr('b_' + ty + t, A.w, 0.5, 1); c.restore();
    if (ty === 'artileri') gun();
  } else {
    const moving = on && held && !u.air, W0 = on ? S.weapon : u.def.main, st = Math.sin(u.walk * 0.33);
    const n = (u.air && !u.icon ? 'a_' : moving && st > 0 ? 'j_' : 's_') + ty + t, q = AT[n];
    c.save(); c.scale(f, 1); if (moving) c.translate(0, -Math.abs(st) * 2.5); spr(n, 42 * q[2] / q[3], 0.5, 1); drawHat(u.hat); c.restore();
    if (u.rope) { c.restore(); return; }
    const H0 = HOLD[W0] || [30, 0.42], k = W0 === 'shell' || !HOLD[W0] ? 'bazuka' : W0;
    c.save(); c.translate(2 * f, -u.def.pv + 2); c.rotate(u.aim); if (f < 0) c.scale(1, -1); if (H0[1] <= 0.25 && k !== 'bat') { c.translate(9, 0); c.rotate(f < 0 ? u.aim - Math.PI : -u.aim); } W0 === 'tali' ? gunTali() : spr('w_' + k, H0[0], H0[1], 0.5); c.restore();
  }
  c.restore();
}
function armorBar(u, y) { rr(u.x - 21, y, 42, 6, 3, '#0007', 4); c.fillStyle = '#cfd8e6'; c.fillRect(u.x - 21, y, 42 * u.armor / u.armorMax, 6); }
function drawCar(v) {
  if (!v.land) { c.save(); c.translate(v.x, v.y - v.def.h + 6); c.rotate(Math.sin(clock * 2.2) * 0.05); spr('payung', 92, 0.5, 1); c.restore(); }
  v.aim = v.face > 0 ? -0.15 : Math.PI + 0.15; v.walk = 0; v.team = 4; v.air = !v.land; drawBody(v, false); v.team = null; armorBar(v, v.y - v.def.h - 14);
}
function drawTalk(t) {
  const u = t.u, x = Math.max(60, Math.min(W - 60, u.dead ? t.x : u.x)), y = (u.dead ? t.y : u.y) - u.def.h - (u.name ? 66 : 40); c.font = '800 17px Nunito,sans-serif'; const w = c.measureText(t.s).width + 18, k = Math.min(1, t.t * 9);
  c.save(); c.translate(x, y - 40 * (LS - 1)); c.scale(k * LS, k * LS); rr(-w / 2, -15, w, 27, 11, '#fff', 4.5); c.beginPath(); c.moveTo(-6, 10); c.lineTo(0, 21); c.lineTo(7, 10); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(t.s, 0, 5); c.restore();
}
function drawUnit(u) {
  const col = TC[u.team], tank = u.def.cls === 'tank', on = u === S.cur && (S.phase === 'aim' || S.phase === 'retreat'); drawBody(u, on); c.save(); { const h = u.y - u.def.h * VS - 4; c.translate(u.x, h); c.scale(LS, LS); c.translate(-u.x, -h - (u.def.h * (VS - 1)) ); }
  const w = 42, ride = u.armor > 0, y = u.y - u.def.h - (tank ? 30 : 15) - (u.hat ? 9 : 0); u.shown = u.shown == null ? u.hp : u.shown + (u.hp - u.shown) * 0.08;
  rr(u.x - w / 2, y, w, 7, 3, '#0007', 4); if (u.shown > 0.5) { c.fillStyle = '#fff'; c.fillRect(u.x - w / 2, y, w * Math.min(1, u.shown / u.max), 7); c.fillStyle = col; c.fillRect(u.x - w / 2, y, w * u.hp / u.max, 7); }
  if (ride) armorBar(u, y + 10);
  c.textAlign = 'center'; c.font = '17px "Lilita One",sans-serif'; c.lineWidth = 4.5; c.strokeStyle = INK; c.strokeText(u.hp, u.x, y - 5); c.fillStyle = '#fff'; c.fillText(u.hp, u.x, y - 5);
  const nm = u.name && (on || S.units.length <= 8); if (nm) { c.font = '800 14px Nunito,sans-serif'; c.strokeText(u.name, u.x, y - 21); c.fillStyle = on ? '#ffc531' : '#fff'; c.fillText(u.name, u.x, y - 21); }
  if (on) { const b = Math.sin(clock * 6) * 4 - 31; poly([[u.x - 9, y - 24 + b], [u.x + 9, y - 24 + b], [u.x, y - 11 + b]], '#ffc531', 4); }
  c.restore();
}
function drawGrave(g) {   // batu nisan + helmet arwah, naik dari tanah
  const k = Math.min(1, g.t * 3); c.save(); c.translate(g.x, g.y + 2); c.scale(VS, VS * k);
  c.beginPath(); c.moveTo(-10, 1); c.lineTo(-10, -15); c.quadraticCurveTo(-10, -26, 0, -26); c.quadraticCurveTo(10, -26, 10, -15); c.lineTo(10, 1); c.closePath(); ink('#aab4c4', 4);
  c.fillStyle = '#ffffff66'; c.beginPath(); c.moveTo(-7, -3); c.lineTo(-7, -15); c.quadraticCurveTo(-7, -22, -1, -23); c.lineTo(-3, -3); c.fill();
  c.strokeStyle = '#6b7688'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -14); c.lineTo(6, -14); c.moveTo(-3, -9.5); c.lineTo(5, -9.5); c.stroke();
  c.beginPath(); c.ellipse(0, 1, 15, 4, 0, Math.PI, 0); c.closePath(); ink(th.top, 3);
  c.translate(-1, -26); c.rotate(-0.16); spr('helmet' + g.team, 21, 0.5, 0.6); c.restore();
}
function drawCrate(k) {
  c.save(); c.translate(k.x, k.y + 1);
  if (!k.land) { c.rotate(Math.sin(clock * 2.5 + k.x) * 0.08); c.save(); c.translate(0, -22); spr('payung', 56, 0.5, 1); c.restore(); }
  spr(k.kind === 'darah' ? 'darah' : 'peti', 30, 0.5, 1);
  c.restore();
}
function drawProj(p) {
  if (p.y < -oy / sc + 10) { const y = -oy / sc + 16; poly([[p.x, y], [p.x - 9, y + 14], [p.x + 9, y + 14]], '#ffc531', 4); return; }
  c.save(); c.translate(p.x, p.y);
  if (p.bouncy) { c.save(); c.rotate(p.x / 9); spr('w_' + p.kind, p.kind === 'dinamit' ? 14 : 15, 0.5, 0.5); c.restore(); c.font = '20px "Lilita One",sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = INK; const n = Math.max(1, Math.ceil(p.fuse - p.t)); c.strokeText(n, 0, -14); c.fillStyle = '#fff'; c.fillText(n, 0, -14); }
  else if (p.kind === 'api') circ(0, 0, 5, '#ff7a3d', 0);
  else if (p.flat) { c.rotate(Math.atan2(p.vy, p.vx)); rr(-10, -1.5, 18, 3, 1.5, '#fff', 2); }
  else if (p.kind === 'lantun') { c.rotate(p.x / 12); spr('w_lantun', 18, 0.5, 0.5); }
  else { c.rotate(Math.atan2(p.vy, p.vx)); const k = p.kind, small = k === 'shell' && p.owner && p.owner.def.cls === 'askar'; if (Math.abs(p.vx) > 1 && p.vx < 0) c.scale(1, -1); spr('w_' + (k === 'bomb' || k === 'bomblet' ? 'bomblet' : k), k === 'mega' ? 46 : k === 'bomblet' ? 17 : k === 'shell' ? small ? 17 : 23 : k === 'cluster' ? 30 : 28, 0.5, 0.5); }
  c.restore();
}
function draw(dt) {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = bgs[THEMES.indexOf(th)];
  if (bg.complete && bg.naturalWidth) { const k = Math.max(vw / 1536, vh / 1024); c.drawImage(bg, (vw - 1536 * k) / 2, vh - 1024 * k, 1536 * k, 1024 * k); } else { c.fillStyle = th.sky[0]; c.fillRect(0, 0, vw, vh); }
  c.fillStyle = th.dot; c.globalAlpha = 0.5; for (const s of stars) { s[0] += dt * 0.012 * (S.wind + (s[2] - 2) * 0.4); if (s[0] > 1.05) s[0] -= 1.1; if (s[0] < -0.05) s[0] += 1.1; c.beginPath(); c.arc(s[0] * vw, s[1] * vh * 0.6, s[2] * 0.8, 0, 7); c.fill(); } c.globalAlpha = 1;
  const sx = shake ? (Math.random() - 0.5) * shake : 0, sy = shake ? (Math.random() - 0.5) * shake : 0;
  c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (ox + sx * sc), dpr * (oy + sy * sc));
  const L = -ox / sc - 20, R = (vw - ox) / sc + 20;
  c.drawImage(land, 0, 0, W, H);
  for (const m of S.mines) { const l = m.fuse ? clock * 20 % 2 < 1 : clock * 1.5 % 2 < 0.3; c.save(); c.translate(m.x, m.y + 3); spr('w_mine', 22, 0.5, 1); c.restore(); circ(m.x, m.y - 4, 2.8, l ? '#ff5a4f' : TC[m.team], 0); }
  for (const g of S.graves) drawGrave(g);
  for (const v of S.cars) drawCar(v);
  for (const k of S.crates) drawCrate(k);
  for (const u of S.units) if (!u.dead) drawUnit(u);
  for (const f of S.fires) { const k = Math.min(1, Math.max(0, 1.8 - f.t) * 3), h = (17 + Math.sin(clock * 17 + f.x) * 5) * k; c.fillStyle = '#ff7a3d'; c.beginPath(); c.moveTo(f.x - 9, f.y + 3); c.quadraticCurveTo(f.x - 8, f.y - h * 0.6, f.x, f.y - h); c.quadraticCurveTo(f.x + 8, f.y - h * 0.6, f.x + 9, f.y + 3); c.fill(); c.fillStyle = '#ffc531'; c.beginPath(); c.arc(f.x, f.y - 2, 4.5 * k, 0, 7); c.fill(); }
  if (S.jet) { c.save(); c.translate(S.jet.x, S.jet.y); c.scale(S.jet.d, 1); spr('w_jet', 110, 0.5, 0.5); c.restore(); }
  for (const p of S.proj) { if (dt && !p.bouncy && parts.length < 200) parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, r: 4, c: '#fff6e3', t: 0, l: 0.35, g: 0 }); drawProj(p); }
  const w = S.water; const wave = (o, a, f, sp) => { c.beginPath(); c.moveTo(L, H + 40); for (let x = L; x <= R + 12; x += 12) c.lineTo(x, w + o + Math.sin(x / f + clock * sp) * a); c.lineTo(R + 12, H + 40); };
  wave(-5, 3.5, 47, -1.3); c.globalAlpha = 0.55; c.fillStyle = th.water[0]; c.fill(); c.globalAlpha = 1;
  { const g = c.createLinearGradient(0, w - 2, 0, Math.max(H, w + 60)); g.addColorStop(0, th.water[0]); g.addColorStop(1, th.water[1]); c.globalAlpha = 0.88; wave(0, 3, 34, 2); c.fillStyle = g; c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = '#ffffffd9'; c.lineWidth = 2.6; c.beginPath(); for (let x = L; x <= R + 12; x += 12) c.lineTo(x, w + Math.sin(x / 34 + clock * 2) * 3); c.stroke();
  c.strokeStyle = '#ffffff70'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); for (let y = w + 12, r = 0; y < H + 6; y += 13, r++) for (let x = L + (r * 47) % 90 + Math.sin(clock * 0.8 + r) * 9; x < R; x += 104) { c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 4, x + 18, y); } c.stroke(); c.lineCap = 'butt';
  for (const r of rings) { r.t += dt; const k = Math.min(5, r.t / 0.5 * 6 | 0); if (r.t < 0.1) { c.globalAlpha = 0.55; circ(r.x, r.y, r.r * 1.15, '#fff', 0); c.globalAlpha = 1; } c.save(); c.translate(r.x, r.y - (k > 3 ? (r.t - 0.33) * 60 : 0)); c.rotate(r.x % 1.2 - 0.6); spr('x_' + k, r.r * 2.7, 0.5, 0.5); c.restore(); } rings = rings.filter(r => r.t < 0.5);
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.l; if (k <= 0) continue; if (p.helm) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 9); spr('helmet' + p.team, p.r * 2.4, 0.5, 0.5); c.restore(); } else circ(p.x, p.y, p.r * k, p.c, 0); } parts = parts.filter(p => p.t < p.l);
  for (const t of talks) { t.t += dt; drawTalk(t); } talks = talks.filter(t => t.t < 1.5);
  c.textAlign = 'center'; c.font = '24px "Lilita One",sans-serif'; for (const n of nums) { n.t += dt; const y = n.y - 34 * Math.min(1, Math.max(0, n.t) * 2.5); c.globalAlpha = Math.min(1, (1.3 - n.t) * 3); c.save(); c.translate(n.x, y); c.scale(LS, LS); c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(n.s, 0, 0); c.fillStyle = n.c || '#fff'; c.fillText(n.s, 0, 0); c.restore(); } c.globalAlpha = 1; nums = nums.filter(n => n.t < 1.25);
  if (S.phase === 'aim' && mode !== 'demo') {
    const u = S.cur, pow = drag ? drag.pow : isAI(S.team) ? u.power : 0;
    if (drag && pow >= 0.1) S.preview(u, S.weapon, drag.ang, pow, humans() < S.teams ? [0.95, 0.6, 0.38][save.lv] : 0.6).forEach(([x, y], i, a) => circ(x, y, S.weapon === 'tali' ? 3 : 4.5 - 2.5 * i / a.length, S.weapon === 'tali' && !a.hit ? '#ff8f86' : '#fff', 3)); if (drag && S.weapon === 'tali') { const h = S.hookAt(u, drag.ang); if (h) circ(h.x, h.y, 7, '#7dff9a', 4); }
    if (pow > 0.02 && !K.WEAPONS[S.weapon].flat && S.weapon !== 'bat' && S.weapon !== 'tali') { const x = u.x - 26, y = u.y + 12; rr(x, y, 52, 9, 4, '#0007', 4); c.fillStyle = pow > 0.8 ? '#ff5a4f' : '#ffc531'; c.fillRect(x, y, 52 * pow, 9); }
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
    acc -= DT; if (S.phase !== 'over') { if (isAI(S.team)) S.aiStep(mode === 'demo' ? 1 : save.lv); else if (canMove() && held && (!drag || S.cur.rope)) S.walk(held); S.reel = canMove() ? reel : 0; }
    S.step(); const ev = S.events.splice(0); ev.forEach(handle);
  }
  if (overT > 0 && (overT -= real) <= 0) mode === 'demo' ? begin('demo') : finish();
  if (strikeX != null && strikeP) { telePt = world(strikeP); strikeX = telePt.x; } hud(); draw(dt);
}
atlas.onload = () => { begin('demo'); requestAnimationFrame(frame); }; atlas.src = 'sprites/atlas.webp';
window.KebalUI = { save, recolor, setMap(i) { save.map = i; }, get S() { return S; }, tick, begin, setTheme(i) { th = THEMES[i]; paintLand(); }, set paused(v) { paused = v; } };
})();
