/* Cozy Robo — paparan, kawalan, bunyi dan menu. Peraturan ada dalam core.js, lukisan robot dalam bots.js. */
(() => {
  const $ = id => document.getElementById(id), cv = $('cv'), c = cv.getContext('2d'), { SLOTS, AIM, PART, W } = CR, KEY = 'cozyrobo_v1';
  const SETN = { asas: 'Prototaip', gerudi: 'Gerudi', spring: 'Spring', magnet: 'Magnet', api: 'Api', ais: 'Ais', elektrik: 'Elektrik', minyak: 'Minyak', hantu: 'Hantu' };
  const NAMA = { kepala: 'Kepala', badan: 'Badan', tangan: 'Tangan', senjata: 'Senjata', kaki: 'Kaki' };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, m => '&#' + m.charCodeAt(0) + ';'), pn = p => PART[p.k][p.s].n;

  /* ---------- Simpanan ---------- */
  function load() {
    const n = CR.newSave(); let s; try { s = JSON.parse(get(KEY)); } catch (e) {} if (!s || typeof s !== 'object') return n; const ok = (k, p) => p && PART[k] && PART[k][p.s] && p.lv > 0;
    const o = Object.assign(n, s); for (const k of SLOTS) if (!o.parts || !ok(k, o.parts[k])) return CR.newSave();
    if (!s.g5) o.cap = (+s.cap || 2) + 3; o.g5 = 1; o.cap = clamp(+o.cap || 5, 5, CR.RULE.slotMax); const lp = a => (Array.isArray(a) ? a : []).filter(p => p && ok(p.k, p)); o.bag = lp(o.bag).concat(lp(o.pend)).slice(0, 80); o.pend = null; const got = {}; for (const k of SLOTS) for (const q of CR.SETS) { const v = +((o.got || {})[k + '_' + q] || (o.got || {})[k + q]) || 0; if (v) got[k + '_' + q] = v; } o.got = got;
    const fok = f => f && f.parts && SLOTS.every(k => ok(k, f.parts[k])); if (!fok(o.rival)) o.rival = null; if (!Array.isArray(o.foes) || !o.foes.every(fok)) o.foes = null; else if (o.rival) o.foes = o.foes.map(f => f.stolen ? o.rival : f); return o;
  }
  let S = load(); const save = () => { for (const k of SLOTS) CR.note(S, k, S.parts[k].s, S.parts[k].lv); for (const p of S.bag.concat(S.pend || [])) CR.note(S, p.k, p.s, p.lv); put(KEY, JSON.stringify(S)); };

  /* ---------- Bunyi ---------- */
  let ac = null, out = null, nb = null, mus = null, mute = get('cr_mute') === '1', musOn = get('cr_mus') !== '0';
  function audio() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); const k = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.8; out.connect(k); k.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; mus = CR_MUSIC(ac, out, nb); mus.on = musOn;
  }
  function tone(f0, f1, dur, vol, type, at = 0) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); }
  function noise(f0, f1, dur, vol, type, q, at = 0) { if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = type || 'bandpass'; b.Q.value = q || 1; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.4, dur + 0.05); }
  const clang = (f, v, at = 0) => { for (const [k, d] of [[1, 0.35], [2.76, 0.22], [5.4, 0.12]]) tone(f * k, f * k * 0.985, d, v / k, 'triangle', at); };
  const SFX = {
    swing: h => noise(h ? 450 : 1100, h ? 1500 : 3200, h ? 0.2 : 0.1, 0.15, 'bandpass', 2),
    hit(l) { noise(2600, 500, 0.07, 0.5, 'bandpass', 0.8); tone(l ? 180 : 230, l ? 38 : 70, l ? 0.3 : 0.13, l ? 0.9 : 0.55); clang(l ? 310 : 520 + Math.random() * 120, l ? 0.3 : 0.17); },
    tear() { noise(5200, 300, 0.5, 0.75, 'bandpass', 0.7); clang(240, 0.5); clang(660, 0.3, 0.05); tone(120, 30, 0.6, 0.95); tone(900, 180, 0.35, 0.14, 'sawtooth', 0.04); },
    loose() { for (let i = 0; i < 3; i++) clang(880 + i * 160, 0.13, i * 0.06); }, block() { clang(380, 0.2); noise(3000, 1200, 0.07, 0.25); }, parry() { clang(1250, 0.32); noise(6000, 3000, 0.08, 0.3); },
    jump() { noise(500, 1500, 0.12, 0.1); tone(190, 420, 0.12, 0.13, 'triangle'); }, dash() { noise(1800, 500, 0.16, 0.14); }, thud() { tone(120, 38, 0.18, 0.6); noise(500, 120, 0.14, 0.3, 'lowpass'); clang(170, 0.12); },
    special() { tone(160, 950, 0.35, 0.17, 'sawtooth'); noise(400, 5000, 0.4, 0.14); }, no() { tone(180, 140, 0.12, 0.13, 'square'); }, aim() { tone(780, 1100, 0.05, 0.08, 'square'); }, disc() { noise(1500, 4200, 0.3, 0.15, 'bandpass', 4); }, pull() { tone(90, 320, 0.4, 0.3, 'sawtooth'); },
    ko() { tone(130, 24, 1.1, 1); noise(1400, 50, 1, 0.8, 'lowpass'); clang(150, 0.5); }, go() { tone(392, 392, 0.12, 0.17, 'square'); tone(587, 587, 0.3, 0.17, 'square', 0.12); },
    win() { [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.28, 0.16, 'triangle', i * 0.12)); }, lose() { [330, 294, 247].forEach((f, i) => tone(f, f * 0.98, 0.3, 0.16, 'triangle', i * 0.16)); }, ghost() { tone(300, 900, 0.4, 0.13, 'sine'); tone(620, 180, 0.5, 0.1, 'triangle', 0.08); noise(900, 3000, 0.35, 0.09); }, zap(b) { noise(7000, 300, b ? 0.5 : 0.14, b ? 0.7 : 0.25, 'lowpass', 1); tone(b ? 130 : 420, 34, b ? 0.5 : 0.12, b ? 0.7 : 0.2, 'sawtooth'); }, pop() { tone(160, 520, 0.12, 0.35, 'sine'); }, splat() { noise(900, 150, 0.22, 0.5, 'lowpass', 1); tone(240, 70, 0.16, 0.3); }, slip() { tone(500, 1500, 0.18, 0.15, 'sine'); tone(1500, 300, 0.25, 0.12, 'sine', 0.16); }, fire() { noise(500, 2400, 0.25, 0.35, 'bandpass', 1.1); noise(240, 90, 0.3, 0.25, 'lowpass', 1); }, ice(b) { [1900, 2600, 3300].forEach((f, i) => tone(f, f * 1.03, b ? 0.45 : 0.2, 0.09, 'triangle', i * 0.05)); if (b) noise(6500, 2500, 0.3, 0.3); }, equip() { clang(420, 0.25); clang(840, 0.2, 0.09); noise(900, 2600, 0.1, 0.2); },
  };
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  /* ---------- Kawalan ---------- */
  const inp = { l: 0, h: 0, s: 0, up: 0, aim: 0, pick: null, x: 0 }, key = {}, pad = document.querySelector('.pad'), nub = pad.querySelector('.nub'), pq = n => pad.querySelector(n); let pid = null, armed = true;
  const padUi = () => { pq('.l').classList.toggle('on', inp.x < 0); pq('.r').classList.toggle('on', inp.x > 0); };
  const padMv = e => {
    const r = pad.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; const vert = Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx) * 1.15;
    if (vert && armed) { armed = false; inp.aim = Math.sign(dy); const a = pq(dy < 0 ? '.u' : '.d'); a.classList.add('on'); setTimeout(() => a.classList.remove('on'), 160); } if (Math.abs(dy) < 22) armed = true;
    inp.x = Math.abs(dx) < 14 ? 0 : Math.sign(dx); nub.style.transform = `translate(${clamp(dx, -56, 56)}px,${clamp(dy, -50, 50)}px)`; padUi();
  };
  const padUp = e => { if (e && e.pointerId !== pid) return; pid = null; armed = true; inp.x = 0; nub.style.transform = ''; padUi(); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { pad.setPointerCapture(pid); } catch (x) {} padMv(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) padMv(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => pad.addEventListener(n, padUp));
  const B = {}; for (const [k, n] of [['bL', 'l'], ['bH', 'h'], ['bS', 's'], ['bU', 'up']]) { const b = B[k] = document.querySelector('.' + k); b.addEventListener('pointerdown', e => { e.preventDefault(); inp[n] = 1; b.classList.add('on'); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(v => b.addEventListener(v, () => b.classList.remove('on'))); }
  document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest('.sheet')) e.preventDefault(); }, { passive: false });
  const KM = { KeyJ: 'l', KeyK: 'h', KeyL: 's', Space: 'up' };
  addEventListener('keydown', e => { if (mode !== 'fight') return; if (e.code === 'Escape') return pause(!paused); if (paused || e.repeat) return; key[e.code] = 1; if (KM[e.code]) { inp[KM[e.code]] = 1; e.preventDefault(); } if (e.code === 'KeyW' || e.code === 'ArrowUp') inp.aim = -1; if (e.code === 'KeyS' || e.code === 'ArrowDown') inp.aim = 1; });
  addEventListener('keyup', e => { key[e.code] = 0; });
  const clearIn = () => { for (const k in key) key[k] = 0; inp.l = inp.h = inp.s = inp.up = inp.aim = 0; inp.pick = null; padUp({ pointerId: pid }); };
  function read() { const kx = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), n = { x: kx || inp.x, l: inp.l, h: inp.h, s: inp.s, up: inp.up, aim: inp.aim, pick: inp.pick }; inp.l = inp.h = inp.s = inp.up = inp.aim = 0; inp.pick = null; return n; }

  /* ---------- Keadaan ---------- */
  let mode = 'menu', paused = false, g = null, ai = null, foe = null, T = 0, acc = 0, last = 0, slow = 0, rate = 1, auto = null;
  let shake = 0, flash = 0, banner = null, parts = [], rings = [], texts = [], fly = [], bolts = [], coach = {}, vis = [], pullT = 0;
  const cam = { x: W / 2, s: 1, z: 0 }; let VW = 0, VH = 0, dpr = 1, port = true, floorY = 0;
  function resize() { dpr = Math.min(2, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * dpr; cv.height = VH * dpr; port = VH > VW; floorY = port ? VH * 0.61 : VH * 0.83; cam.s = baseS(); }
  const baseS = () => port ? VW / 500 : Math.min(VW / 840, VH / 400);
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
  const SHEETS = ['menu', 'foes', 'shop', 'win', 'how', 'pause'], show = id => { SHEETS.forEach(s => $(s).classList.toggle('hidden', s !== id)); if (id) $(id).scrollTop = 0; }, play = on => document.querySelectorAll('.play').forEach(e => e.classList.toggle('hidden', !on));

  /* ---------- Menu & skrin ---------- */
  const me = () => ({ parts: S.parts });
  function toMenu() { if (!$('shop').classList.contains('hidden') && over()) return shop(); mode = 'menu'; stage = 'bengkel'; paused = false; CR.upkeep(S); save(); play(false); show('menu'); vis = [newVis()]; $('rec').textContent = S.win + S.lose ? `Menang ${S.win} · Rekod berturut ${S.best} · Koleksi ${Object.keys(S.got).length}/${5 * (CR.SETS.length - 1)} part` : 'Prototaip kau dah siap. Pergi cabut part robot lain!'; $('goFight').textContent = S.rival ? 'Rampas balik part!' : 'Cari lawan'; }
  document.querySelectorAll('.toMenu').forEach(b => b.onclick = toMenu); $('goHow').onclick = () => show('how'); $('goShop').onclick = () => openShop();
  $('goFight').onclick = $('wGo').onclick = $('sGo').onclick = () => { audio(); if (over()) return openShop(); CR.upkeep(S); foes(); show('foes'); }; $('wMenu').onclick = toMenu;
  const row = (k, p) => `<div class="row"><img src="${BOT.icon(k, p.s, p.lv)}" alt=""><b>${pn({ k, s: p.s })}</b><i class="t${CR.tier(p.lv)}">${CR.TAHAP[CR.tier(p.lv)]} · LV ${p.lv}</i><span>${PART[k][p.s].info}</span></div>`;
  const cell = (p, i, on) => `<button type="button" class="cell${on ? ' on' : ''}" data-i="${i}"><i>LV ${p.lv}</i><img src="${BOT.icon(p.k, p.s, p.lv)}" alt="">${pn(p)}</button>`;
  function thumb(el, bot) { const x = el.getContext('2d'); el.width = 312; el.height = 372; x.scale(1.5, 1.5); x.translate(88, 238); x.scale(0.98, 0.98); BOT.draw(x, bot, BOT.REST, 20); }
  function foes() {
    const l = CR.offers(S); l.forEach((f, i) => { f.arena = f.arena || SK[(S.win + i) % 3]; loadStage(f.arena); }); save(); $('foeL').innerHTML = l.map((f, i) => { const t = f.stolen ? `Dia curi ${pn(f.stolen)} kau!` : f.slot ? 'Lawan Slot. Menang = tambah 1 slot gudang.' : ['Senang', 'Seimbang', 'Susah, part lagi tinggi'][f.k] + ' · ' + CR.SIFAT[f.sifat].n; return `<button type="button" class="foeC${f.stolen ? ' riv' : f.slot ? ' slot' : ''}" data-i="${i}"><canvas></canvas><b>${esc(f.n)} · LV ${f.lv}</b><small>${t}</small><div class="mini">${SLOTS.map(k => `<img class="${f.stolen && f.stolen.k === k ? 'st' : !S.got[k + '_' + f.parts[k].s] && f.parts[k].s !== 'asas' ? 'nw' : ''}" src="${BOT.icon(k, f.parts[k].s, f.parts[k].lv)}" alt="${pn({ k, s: f.parts[k].s })}">`).join('')}</div></button>`; }).join('');
    $('foeL').querySelectorAll('.foeC').forEach((b, i) => { thumb(b.querySelector('canvas'), l[i]); b.onclick = () => begin(l[i]); });
  }
  /* ---------- Bengkel & gudang: seret part ke robot, ke gudang, atau ke tong buang ---------- */
  let sel = null, undo = null, note = ''; const over = () => S.bag.length > S.cap;
  function openShop(m) { mode = 'menu'; stage = 'bengkel'; vis = [newVis()]; CR.upkeep(S); sel = undo = null; note = m || ''; save(); play(false); shop(); show('shop'); }
  const slotH = k => { const p = S.parts[k]; return `<button type="button" class="cell slot${sel && sel.k === k && sel.w ? ' on' : ''}" data-k="${k}" data-d="w${k}"><i>LV ${p.lv}</i><img src="${BOT.icon(k, p.s, p.lv)}" alt="" draggable="false">${NAMA[k]}</button>`; };
  function shop() {
    $('rigL').innerHTML = ['kepala', 'tangan', 'kaki'].map(slotH).join(''); $('rigR').innerHTML = ['badan', 'senjata'].map(slotH).join('') + '<div class="cell trash" id="trash" data-drop="trash"><b>Tong<br>buang</b></div>';
    $('bagT').textContent = `Gudang ${S.bag.length}/${S.cap}`; $('bagT').classList.toggle('bad', over()); { const q = CR.setOf(S.parts); $('bonus').innerHTML = q ? `<b>Bonus set ${SETN[q]}:</b> ${CR.BONUS[q]}` : 'Pakai 3 part set sama untuk dapat bonus set.'; }
    $('bag').innerHTML = S.bag.map((p, i) => `<button type="button" class="cell${sel && !sel.w && sel.i === i ? ' on' : ''}${i >= S.cap ? ' ov' : ''}" data-d="b${i}"><i class="t${CR.tier(p.lv)}">LV ${p.lv}</i><img src="${BOT.icon(p.k, p.s, p.lv)}" alt="" draggable="false">${pn(p)}</button>`).join('') + '<div class="cell nil">Kosong</div>'.repeat(Math.max(0, S.cap - S.bag.length));
    const q = sel && (sel.w ? { k: sel.k, ...S.parts[sel.k] } : S.bag[sel.i]), n = over() ? `Gudang penuh. Buang atau pasang ${S.bag.length - S.cap} part dulu.` : note;
    $('gmsg').innerHTML = (n ? `<p class="${over() ? 'bad' : ''}">${esc(n)}</p>` : '') + (undo ? '<button type="button" class="alt" id="undo">Batal buang</button>' : '');
    $('pickd').innerHTML = q ? `${row(q.k, q)}<div class="two">${q.s === 'asas' ? '' : sel.w ? '<button type="button" class="alt" id="pOff">Simpan ke gudang</button>' : '<button type="button" class="big" id="pOn">Pasang</button>'}${q.s === 'asas' && sel.w ? '' : '<button type="button" class="alt" id="pX">Buang</button>'}<button type="button" class="alt" id="pC">Tutup</button></div>` : ''; $('pickd').classList.toggle('pop', !!q); $('tipS').textContent = S.bag.length ? 'Seret part ke robot, atau tekan part lepas tu tekan Pasang.' : 'Gudang kosong. Menang lawan dulu untuk dapat part.';
    if ($('undo')) $('undo').onclick = () => { S.bag.push(undo); undo = null; note = ''; sel = null; save(); shop(); }; const go = to => { const f = sel; sel = null; moveP(f, to); }; if (!q) return;
    $('pC').onclick = () => { sel = null; shop(); }; if ($('pOn')) $('pOn').onclick = () => go('rig'); if ($('pOff')) $('pOff').onclick = () => go('bag'); if ($('pX')) $('pX').onclick = () => go('trash');
  }
  function moveP(f, to) { // f = {w:1,k} dari robot atau {i} dari gudang
    note = ''; undo = null; audio(); const bare = k => ({ s: 'asas', lv: CR.baseLv(S) });
    if (f.w) { const p = { k: f.k, ...S.parts[f.k] }; if (to === 'rig') return shop(); if (p.s === 'asas') { note = `${pn(p)} ialah part asal, jadi dia kekal pada robot. Pasang part lain untuk gantikan dia.`; SFX.no(); return shop(); } S.parts[f.k] = bare(f.k); if (to === 'bag') S.bag.push(p); else { undo = p; note = `${pn(p)} dibuang.`; } }
    else { const p = S.bag[f.i]; if (!p || to === 'bag') return shop(); if (to === 'rig') { const o = S.parts[p.k]; S.parts[p.k] = { s: p.s, lv: p.lv }; if (o.s === 'asas') S.bag.splice(f.i, 1); else S.bag[f.i] = { k: p.k, s: o.s, lv: o.lv }; note = `${pn(p)} dipasang.`; } else { S.bag.splice(f.i, 1); undo = p; note = `${pn(p)} dibuang.`; } }
    SFX[to === 'trash' ? 'thud' : 'equip'](); save(); shop();
  }
  { // seret guna pointer (jari atau tetikus). Tekan tanpa gerak = pilih.
    let d = null; const el = $('shop'), src = s => s[0] === 'w' ? { w: 1, k: s.slice(1) } : { i: +s.slice(1) }, at = e => { // betul-betul bawah jari, atau zon paling dekat (tak perlu tepat)
      const x = document.elementFromPoint(e.clientX, e.clientY), z = x && x.closest('[data-drop]'); if (z) return z; let b = null, m = 90; el.querySelectorAll('[data-drop]').forEach(q => { const r = q.getBoundingClientRect(), n = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (n < m) { m = n; b = q; } }); return b; };
    const hot = z => el.querySelectorAll('[data-drop]').forEach(q => q.classList.toggle('hot', q === z)), end = () => { if (!d) return; if (d.g) d.g.remove(); el.querySelectorAll('.want,.lift').forEach(q => q.classList.remove('want', 'lift')); hot(null); d = null; };
    el.addEventListener('pointerdown', e => { const b = e.target.closest('.cell[data-d],.cell[data-k]'); if (!b || d || e.button) return; d = { b, id: e.pointerId, x: e.clientX, y: e.clientY, f: b.dataset.d ? src(b.dataset.d) : { w: 1, k: b.dataset.k }, can: !!b.dataset.d }; });
    addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; if (!d.g) { if (!d.can || Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return; e.preventDefault(); $('pickd').classList.remove('pop'); d.g = d.b.querySelector('img').cloneNode(); d.g.className = 'ghost'; document.body.appendChild(d.g); d.b.classList.add('lift'); const k = d.f.w ? null : S.bag[d.f.i].k; if (k) el.querySelector(`.slot[data-k="${k}"]`).classList.add('want'); buzz(10); } d.g.style.transform = `translate(${e.clientX - 46}px,${e.clientY - 70}px)`; if (e.clientY < 70) el.scrollTop -= 9; if (e.clientY > innerHeight - 70) el.scrollTop += 9; hot(at(e)); }, { passive: false });
    addEventListener('pointerup', e => { if (!d || e.pointerId !== d.id) return; const q = d, z = q.g && at(e); end(); if (!q.g) { if (sel && !sel.w && q.f.w && S.bag[sel.i].k === q.f.k) { const f = sel; sel = null; return moveP(f, 'rig'); } const same = sel && (q.f.w ? sel.w && sel.k === q.f.k : !sel.w && sel.i === q.f.i); sel = same ? null : q.f; note = ''; return shop(); } sel = null; if (z) moveP(q.f, z.dataset.drop); }); addEventListener('pointercancel', e => { if (d && e.pointerId === d.id) end(); });
  }
  const busy = on => ['wGo', 'wMenu'].forEach(i => $(i).classList.toggle('hidden', on)); // masa pilih part, sorok butang lain supaya part tak terlepas
  function result() {
    busy(false); play(false); const w = g.winner === 0, L = $('loot'), D = $('lootD'); L.innerHTML = D.innerHTML = ''; mode = 'result';
    if (!w) {
      const had = !!S.rival, basic = SLOTS.every(k => S.parts[k].s === 'asas'), st = CR.lost(S, foe, g.f[1].loot); save(); SFX.lose(); $('wT').textContent = 'Robot kau kalah'; $('wGo').textContent = st ? 'Cari dia balik' : 'Cuba lagi';
      $('wP').textContent = st ? `${foe.n} curi ${pn(st)} LV ${st.lv} kau! Dia tunggu dalam senarai lawan. Buat masa ni kau pakai part prototaip.` : foe.stolen ? `${foe.n} masih pegang ${pn(foe.stolen)} kau. Kalau susah, lawan yang lain dulu.` : basic ? 'Part prototaip tak ada orang nak curi. Cuba lagi.' : had ? 'Nasib baik, kali ni tak ada part dicuri.' : 'Cuba lagi.'; return show('win');
    }
    const r = CR.won(S, foe, g.f[0].loot, g.f[0].stat.tear), baru = CR.SETS.find(q => CR.BUKA[q] === S.win && S.win); let msg = (baru ? `Set ${SETN[baru]} dah muncul dalam liga! ` : '') + (r.slot ? `Slot gudang bertambah jadi ${S.cap}! ` : ''); SFX.win(); $('wT').textContent = 'Menang!'; $('wGo').textContent = 'Lawan lagi';
    if (r.back) { const b = r.back, o = S.parts[b.k]; S.parts[b.k] = { s: b.s, lv: b.lv }; if (o.s !== 'asas') S.bag.push({ k: b.k, s: o.s, lv: o.lv }); msg += `${pn(b)} kau dah dirampas balik! `; }
    const loot = r.loot.filter(p => p.s !== 'asas' && !(r.back && p.k === r.back.k)); S.pend = loot; save(); show('win'); // pend: kalau app tertutup, part tak hilang
    if (!loot.length) { $('wP').textContent = msg + (r.back ? '' : r.loot.length ? 'Yang tercabut cuma part prototaip, kau dah ada.' : 'Tapi tak ada part yang tercabut elok. Longgarkan dulu, lepas tu HENTAM.'); return; }
    busy(true); const on = loot.map(() => true); $('wP').textContent = msg + 'Ambil mana yang kau nak. Tekan untuk pilih atau tinggal.';
    const draw = () => { const n = on.filter(Boolean).length; L.innerHTML = loot.map((p, i) => cell(p, i, on[i])).join(''); L.querySelectorAll('button').forEach(b => b.onclick = () => { on[+b.dataset.i] = !on[+b.dataset.i]; draw(); }); D.innerHTML = `<button type="button" class="big" id="lOk">${n ? `Masuk gudang (${n})` : 'Tinggalkan semua'}</button>`; $('lOk').onclick = () => { const q = loot.filter((p, i) => on[i]); S.bag.push(...q); S.pend = null; if (q.length) SFX.equip(); openShop(q.length ? `${q.length} part masuk gudang.` : ''); }; };
    draw();
  }
  function pause(on) { if (mode !== 'fight' || g.phase === 'over') return; paused = on; clearIn(); $('snd').textContent = 'Bunyi: ' + (mute ? 'OFF' : 'ON'); $('mus').textContent = 'Muzik: ' + (musOn ? 'ON' : 'OFF'); show(on ? 'pause' : null); }
  $('bPause').onclick = () => pause(true); $('resume').onclick = () => pause(false); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  $('snd').onclick = () => { mute = !mute; put('cr_mute', mute ? '1' : '0'); if (out) out.gain.value = mute ? 0 : 0.8; pause(true); }; $('mus').onclick = () => { musOn = !musOn; put('cr_mus', musOn ? '1' : '0'); if (mus) mus.on = musOn; pause(true); };
  $('quit').onclick = () => { paused = false; if (g.phase === 'ko' || g.phase === 'over') return show(null); g.winner = 1; g.phase = 'over'; result(); };

  /* ---------- Mula lawan ---------- */
  const hud = [];
  function begin(f) {
    audio(); foe = f; mode = 'fight'; resize(); stage = f.arena || 'bengkel'; loadStage(stage); paused = false; g = new CR.Game(me(), f, { buffB: CR.foeBuff(f.k, S.win) }); ai = new CR.AI(CR.foeQ(S, f.k), f.sifat); vis = [newVis(), newVis()]; parts = []; rings = []; texts = []; fly = []; bolts = []; coach = { n: S.win < 2 ? 1 : 0, t: 0 }; slow = flash = shake = acc = pullT = 0; cam.x = W / 2; cam.z = 0; clearIn(); say(f.stolen ? 'RAMPAS BALIK!' : f.slot ? 'LAWAN SLOT!' : 'SEDIA...', 65);
    document.querySelectorAll('.side').forEach((e, i) => { const bot = i ? f : me(); e.querySelector('.nm').textContent = i ? f.n : 'Robot kau'; const ps = e.querySelector('.ps'); ps.innerHTML = AIM.map(k => `<button type="button" data-k="${k}" aria-label="${i ? 'Sasar ' : ''}${NAMA[k]}"><img src="${BOT.icon(k, bot.parts[k].s, bot.parts[k].lv)}" alt=""><u><i></i></u></button>`).join(''); hud[i] = { core: e.querySelector('.core i'), b: {} }; ps.querySelectorAll('button').forEach(b => { hud[i].b[b.dataset.k] = [b, b.querySelector('u i')]; if (i) b.addEventListener('pointerdown', () => { inp.pick = b.dataset.k; }); }); });
    for (const [b, k] of [['bL', 'tangan'], ['bH', 'senjata'], ['bS', 'kepala'], ['bU', 'kaki']]) B[b].querySelector('img').src = BOT.icon(k, S.parts[k].s, S.parts[k].lv); hudUp(); show(null); play(true);
  }
  function hudUp() {
    g.f.forEach((f, i) => { const h = hud[i]; h.core.style.transform = `scaleX(${f.hp / f.max})`; for (const k of AIM) { const [b, bar] = h.b[k], p = f.p[k]; bar.style.transform = `scaleX(${p ? p.on ? p.hp / p.max : 0 : f.hp / f.max})`; b.className = (p ? !p.on ? 'gone' : p.loose ? 'loose' : '' : '') + (i && g.f[0].tgt === k ? ' aim' : ''); } });
    const f = g.f[0], o = g.f[1]; B.bS.style.setProperty('--m', Math.min(100, f.meter * 2) + '%'); B.bS.classList.toggle('rdy', f.meter >= CR.COST && f.p.kepala.on); for (const [b, k] of [['bL', 'tangan'], ['bH', 'senjata'], ['bS', 'kepala'], ['bU', 'kaki']]) B[b].classList.toggle('off', !f.p[k].on); B.bH.classList.toggle('go', f.tgt !== 'badan' && o.p[f.tgt].on && o.p[f.tgt].loose && g.phase === 'fight'); tip();
  }
  function tip() { // jurulatih untuk dua lawan pertama
    if (!coach.n) { if ($('hint').textContent) $('hint').textContent = ''; return; } const f = g.f[0], o = g.f[1], L = AIM.find(k => k !== 'badan' && o.p[k].on && o.p[k].loose); let t = '';
    if (g.phase === 'fight') { if (f.loot.length) t = coach.done ? '' : 'Dapat satu! Cabut lagi, atau pukul Badan sampai dia tumbang.'; else if (f.tgt === 'badan') t = 'Leret pad ▲ atau ▼ untuk pilih part yang kau nak'; else if (o.p[f.tgt].loose) t = `${NAMA[f.tgt]} dah longgar. Tekan HENTAM untuk cabut!`; else if (L) t = `${NAMA[L]} dah longgar. Sasar situ!`; else t = `Pukul ${NAMA[f.tgt].toLowerCase()} dia sampai longgar`; if (f.loot.length && ++coach.t > 240) coach.done = 1; }
    if ($('hint').textContent !== t) $('hint').textContent = t;
  }

  /* ---------- Pose ---------- */
  const newVis = () => ({ hip: [0, -72], fa: [-25, 0], fb: [25, 0], hl: [20, 20], hw: [66, -6], wa: -0.5, lean: 0, rot: 0, head: 0, ha: 0, dy: 0, roll: 0, px: 0, sq: 0, ph: 0 });
  const ez = t => t * t * (3 - 2 * t);
  function pose(f, v, t) { // v dikejar perlahan ke arah pose sasaran, jadi semua peralihan licin
    const P = f.bot.parts, on = k => !f.p || f.p[k].on, ls = P.kaki.s, q = { hip: [0, on('kaki') ? -72 : -26], fa: [-25, 0], fb: [25, 0], hl: [20, 20], hw: [66, -6], wa: -0.5, lean: 0, rot: 0, head: 0, ha: 0, dy: 0 }; let k = 0.32; v.act = '';
    const br = Math.sin(t * 0.075 + (f.off || 0)); q.hip[1] += br * 1.6; q.hl[1] += br * 2; q.hw[1] -= br * 2; if (ls === 'magnet' && on('kaki')) { q.hip[1] -= 5; q.fa[1] = -5 - br * 2; q.fb[1] = -5 + br * 2; }
    const mvx = f.x - v.px; v.px = f.x; v.roll += mvx * f.face; const ay = f.tgt ? { kepala: -54, tangan: -20, badan: -10, senjata: -12, kaki: 56 }[f.tgt] + (on('kaki') ? 0 : -36) : 0;
    switch (f.st) {
      case 'walk': { v.ph += mvx * f.face * 0.055; const s = Math.sin(v.ph), cs = Math.cos(v.ph); if (ls !== 'magnet') { q.fa = [s * 26 - 2, -Math.max(0, cs) * 15]; q.fb = [-s * 26 + 2, -Math.max(0, -cs) * 15]; q.hip[1] += Math.abs(s) * 4; } q.lean = Math.sign(mvx * f.face) * 0.09; if (!on('kaki')) q.hip[1] -= Math.abs(s) * 7; k = 0.5; break; }
      case 'dash': q.lean = f.dashDir === f.face ? 0.36 : -0.28; q.fa = [-34, -7]; q.fb = [26, -4]; q.hl = [-14, 10]; k = 0.5; break;
      case 'jump': q.fa = [-15, -20]; q.fb = [17, -31]; q.lean = 0.07; q.hl = [38, -18]; break;
      case 'block': q.hl = [30, -20]; q.hw = [34, 12]; q.wa = -1.35; q.lean = -0.1; q.hip[1] += 7; k = 0.6; break;
      case 'hurt': q.lean = -0.36; q.head = -7; q.ha = -0.22; q.hl = [8, -22]; q.hw = [36, -12]; q.fa = [-28, 0]; k = 0.6; break;
      case 'air': q.rot = clamp(-0.5 - (12 - f.vy) * 0.06, -1.5, -0.3); q.fa = [-6, -20]; q.fb = [28, -14]; q.hl = [10, -38]; q.hw = [38, -34]; q.dy = 10; break;
      case 'down': q.rot = -1.52; q.dy = 38; q.hl = [-6, -36]; q.hw = [28, -34]; k = 0.5; break;
      case 'getup': q.hip[1] += 18; q.lean = 0.25; break;
      case 'dizzy': q.lean = Math.sin(t * 0.1) * 0.17; q.ha = Math.sin(t * 0.1 + 1) * 0.28; q.hl = [16, 24]; q.hw = [30, 24]; q.wa = 0.6; break;
      case 'win': q.hw = [30, -62]; q.wa = -1.1; q.hl = [22, -40 - Math.abs(Math.sin(t * 0.13)) * 14]; q.hip[1] -= Math.abs(Math.sin(t * 0.13)) * 6; break;
      case 'atk': {
        const m = f.mv, n = f.t, wind = n < m.s, hot = n >= m.s && n < m.s + m.a, rec = !wind && !hot ? 1 - ez(clamp((n - m.s - m.a) / m.r, 0, 1)) : 1, id = f.mvId, mixp = (a, b, r) => [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]; k = wind ? 0.4 : hot ? 0.85 : 0.6; v.act = wind || hot ? id[0] : ''; v.front = !wind;
        if (id[0] === 'L') { if (on('tangan')) { const st = [m.rg - 38, ay]; if (wind) { q.hl = id === 'L2' ? [-6, 30] : [-30, -6]; q.lean = -0.12; } else { q.hl = mixp(q.hl, st, rec); q.lean = (id === 'L3' ? 0.34 : 0.18) * rec; q.hip[0] = 22 * rec; } } else { q.lean = wind ? -0.3 : 0.5 * rec; q.head = wind ? -6 : 14 * rec; } q.fb = [30, 0]; }
        else if (id === 'H') {
          const s = P.senjata.s; if (!on('senjata')) { q.lean = wind ? -0.34 : 0.55 * rec; q.hip[0] = wind ? -9 : 24 * rec; }
          else if (s === 'gerudi' || s === 'elektrik') { if (wind) { q.hw = [2, 8]; q.wa = ay * 0.006; q.lean = -0.2; q.hip[0] = -9; } else { q.hw = mixp(q.hw, [64, ay * 0.75], rec); q.wa = -0.5 + (0.5 + ay * 0.009) * rec; q.lean = 0.26 * rec; q.hip[0] = 15 * rec; } }
          else if (s === 'api' || s === 'minyak') { q.hw = wind ? [52, -14 + ay * 0.3] : [30 + 16 * (1 - rec), -16]; q.lean = wind ? 0.06 : -0.26 * rec; q.hip[0] = wind ? 0 : -10 * rec; }
          else if (s === 'magnet') { if (wind) { q.hw = [-14, -34]; q.wa = -2; q.lean = -0.22; } else { q.hw = mixp(q.hw, [72, ay * 0.6], rec); q.wa = -0.5 + 0.6 * rec; q.lean = 0.26 * rec; } }
          else if (wind) { q.hw = [-2, -66]; q.wa = -2.25; q.lean = -0.28; q.hip[0] = -7; } else { q.hw = mixp(q.hw, [62, ay * 0.7 - 4], rec); q.wa = -0.5 + (0.65 + ay * 0.008) * rec; q.lean = 0.32 * rec; q.hip[0] = 15 * rec; q.hip[1] += 7 * rec; }
          q.fb = [36, 0]; q.fa = [-28, 0];
        } else if (id === 'A') { q.fb = hot ? [66, -36] : [16, -36]; q.fa = [-8, -30]; q.lean = -0.22; q.hl = [4, -14]; }
        else { const s = P.kepala.s; if (s === 'gerudi') { q.lean = wind ? -0.25 : 1.08 * rec; q.head = 9 * rec; q.ha = wind ? 0 : 0.36 * rec; q.hip[1] += 9; q.hl = [-12, 18]; q.hw = [6, 26]; } else if (s === 'asas') { q.lean = wind ? -0.38 : 0.72 * rec; q.head = wind ? -7 : 14 * rec; } else if (s === 'spring') { if (n < 8) { q.hip[1] += 24; } else if (f.y > 0) { q.fa = [-17, -34]; q.fb = [17, -38]; q.hl = [22, -40]; q.hw = [38, -44]; q.wa = -1.2; } else { q.hip[1] += 22 * rec; q.lean = 0.3 * rec; q.hl = [38, 26]; } } else if (s === 'hantu') { if (wind) { q.hl = [14, -26]; q.hw = [26, -30]; q.lean = -0.1; } else { q.hl = [70 * rec + 22 * (1 - rec), -14]; q.hw = [60, -30 + 34 * rec]; q.lean = 0.3 * rec; q.hip[0] = 14 * rec; } } else if (s === 'api' || s === 'minyak') { q.lean = wind ? -0.28 : 0.3 * rec; q.head = wind ? -6 : 9 * rec; q.ha = wind ? -0.2 : 0.1 * rec; q.hl = [-6, 14]; if (hot) for (let i = 0; i < 3; i++) parts.push({ x: f.x + f.face * 42, y: f.y + 128 - 34 * 0.3, vx: f.face * (9 + Math.random() * 8), vy: (Math.random() - 0.5) * 4, l: 1, d: 0.06, r: 11 + Math.random() * 8, col: (s === 'api' ? ['#ff5a1e', '#ff9a2a', '#ffe06a'] : ['#23201f', '#3a3426', '#a8d62a'])[i], k: 0 }); } else { if (s === 'ais' && hot) for (let i = 0; i < 4; i++) parts.push({ x: f.x + f.face * 40, y: f.y + 60 + Math.random() * 90, vx: f.face * (6 + Math.random() * 9), vy: (Math.random() - 0.5) * 3, l: 1, d: 0.05, r: 4 + Math.random() * 6, col: i % 2 ? '#dff8ff' : '#8fdcff', k: 0 }); q.lean = wind ? 0.12 : -0.2; q.ha = wind ? 0.12 : -0.12; q.hl = [36, -36]; q.hw = [46, -30]; q.wa = -1; if (!wind) q.head = Math.sin(t) * 2; } }
      }
    }
    for (const a of ['hip', 'fa', 'fb', 'hl', 'hw']) for (const i of [0, 1]) v[a][i] += (q[a][i] - v[a][i]) * k; for (const a of ['wa', 'lean', 'rot', 'head', 'ha', 'dy']) v[a] += (q[a] - v[a]) * k; v.sway = (v.sway || 0) * 0.85 - clamp(mvx * f.face, -14, 14) * 0.008; v.sq *= 0.82; v.bob = clamp(-v.lean * 14, -8, 8);
  }

  /* ---------- Peristiwa → kesan ---------- */
  const say = (t, n, col) => { banner = { t, n, m: n, col: col || '#ffc83d' }; };
  function spark(x, y, n, col, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (0.3 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, l: 1, d: 0.03 + Math.random() * 0.04, r: 2 + Math.random() * 3.5, col, k: 0 }); } if (parts.length > 200) parts.splice(0, parts.length - 200); }
  const dust = (x, n) => { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * 50, y: 4, vx: (Math.random() - 0.5) * 5, vy: Math.random() * 1.5, l: 0.7, d: 0.028, r: 8 + Math.random() * 10, col: '#8d86a8', k: 1 }); };
  function shards(x, y, s, n) { const P = BOT.PAL[s]; for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 15, vy: 3 + Math.random() * 10, l: 1.4, d: 0.018, r: 5 + Math.random() * 7, col: [P.a, P.b, P.m][i % 3], k: 2, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.5 }); }
  function events() {
    for (const e of g.ev) {
      const v = vis[e.i]; switch (e.t) {
        case 'go': say('LAWAN!', 36); SFX.go(); break;
        case 'swing': SFX.swing(e.id === 'H'); break; case 'special': SFX.special(); { const f = g.f[e.i]; rings.push({ x: f.x, y: f.y + 90, r: 14, v: 9, l: 1, col: BOT.PAL[f.bot.parts.kepala.s].glow }); } break;
        case 'jump': SFX.jump(); dust(e.x, 5); break; case 'dash': SFX.dash(); dust(e.x, 5); break; case 'land': if (e.hard) { SFX.thud(); shake = Math.max(shake, 5); dust(e.x, 9); } else dust(e.x, 4); break;
        case 'slam': SFX.thud(); shake = 13; dust(e.x, 16); rings.push({ x: e.x, y: 3, r: 20, v: 12, l: 1, col: '#fff3d9', f: 1 }); break;
        case 'hit': if (e.blocked) { SFX.block(); spark(e.x, e.y, 6, '#9fd8ff', 5); break; } if (e.armor) { SFX.block(); spark(e.x, e.y, 6, '#c9d2dc', 5); break; }
          SFX.hit(e.heavy); spark(e.x, e.y, e.heavy ? 20 : 9, '#ffd66b', e.heavy ? 11 : 7); spark(e.x, e.y, 4, '#fff', 8); rings.push({ x: e.x, y: e.y, r: 8, v: e.heavy ? 9 : 5, l: 0.8, col: '#fff', star: e.heavy ? 40 : 25 }); vis[1 - e.i].sq = e.heavy ? 0.2 : 0.1; shake = Math.max(shake, e.heavy ? 9 : 3); texts.push({ x: e.x, y: e.y + 26, t: e.dmg, l: 1, s: e.heavy ? 26 : 18, col: e.i ? '#ff9c94' : '#fff' }); if (e.counter) texts.push({ x: e.x, y: e.y + 58, t: 'COUNTER', l: 1.2, s: 19, col: '#6fd8ff' }); if (e.i || e.heavy) buzz(e.heavy ? 30 : 12); break;
        case 'loose': SFX.loose(); texts.push({ x: e.x, y: e.y + 40, t: 'LONGGAR!', l: 1.6, s: 25, col: '#ffc83d' }); spark(e.x, e.y, 10, '#ffc83d', 8); break;
        case 'tear': SFX.tear(); buzz([40, 30, 60]); shake = 18; flash = 0.5; slow = 34; cam.z = 1; say(e.clean ? NAMA[e.k].toUpperCase() + ' TERCABUT!' : NAMA[e.k].toUpperCase() + ' HANCUR!', 62, e.i ? '#ffc83d' : '#ff6f61'); spark(e.x, e.y, 34, '#ffd66b', 14); spark(e.x, e.y, 14, '#6fd8ff', 11); rings.push({ x: e.x, y: e.y, r: 14, v: 13, l: 1.2, col: '#ffc83d' }); if (e.clean) fly.push({ k: e.k, s: e.s, lv: g.f[e.i].bot.parts[e.k].lv, x: e.x, y: e.y, vx: e.d * (3 + Math.random() * 3), vy: 14, a: 0, va: e.d * 0.23, face: g.f[e.i].face, me: !e.i }); else shards(e.x, e.y, e.s, 18); break;
        case 'parry': SFX.parry(); rings.push({ x: e.x, y: e.y, r: 10, v: 10, l: 1, col: '#6fd8ff' }); texts.push({ x: e.x, y: e.y + 45, t: 'TEPAT!', l: 1.3, s: 24, col: '#6fd8ff' }); break;
        case 'crush': SFX.tear(); shake = 12; texts.push({ x: e.x, y: 170, t: 'GUARD PECAH', l: 1.5, s: 23, col: '#ff9c94' }); break; case 'comboEnd': if (!e.i || e.n < 3) break; texts.push({ x: g.f[0].x, y: 195, t: e.n + ' COMBO', l: 1.4, s: 24, col: '#ffc83d' }); break;
        case 'disc': SFX.disc(); break; case 'rocket': SFX.special(); SFX.dash(); break; case 'boom': SFX.ko(); shake = Math.max(shake, 14); spark(e.x, e.y, 26, '#ff8a2a', 12); spark(e.x, e.y, 12, '#ffe48a', 9); for (let i = 0; i < 7; i++) parts.push({ x: e.x + (Math.random() - 0.5) * 50, y: e.y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 2, l: 1, d: 0.03, r: 18, col: '#4b4358', k: 1 }); rings.push({ x: e.x, y: e.y, r: 12, v: 12, l: 1, col: '#ffb84a', star: 46 }); break;
        case 'vanish': SFX.ghost(); for (let i = 0; i < 16; i++) parts.push({ x: e.x + (Math.random() - 0.5) * 70, y: e.y + 20 + Math.random() * 130, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 2, l: 1, d: 0.035, r: 12, col: i % 3 ? '#4a1f58' : '#ff6fe0', k: 1 }); break; case 'revive': SFX.ghost(); SFX.win(); flash = 0.4; shake = 12; say('BANGKIT SEMULA!', 70, '#ff8fe8'); rings.push({ x: e.x, y: e.y, r: 10, v: 13, l: 1.3, col: '#ff6fe0' }); break; case 'leech': { const f = g.f[e.i], o = g.f[1 - e.i]; for (let i = 0; i < 4; i++) parts.push({ x: o.x, y: o.y + 80 + Math.random() * 30, vx: (f.x - o.x) / 16, vy: 6 + Math.random() * 3, l: 1, d: 0.05, r: 5, col: '#ff6fe0', k: 0 }); } break;
        case 'warn': SFX.aim(); rings.push({ x: e.x, y: 4, r: 60, v: -3, l: 0.9, col: '#fff27a', f: 1 }); break; case 'bolt': SFX.zap(1); shake = 14; flash = 0.35; bolts.push({ x: e.x, y: 0, x2: e.x + (Math.random() - 0.5) * 120, y2: 640, l: 1, w: 9 }); spark(e.x, 20, 18, '#fff27a', 11); break; case 'zapback': SFX.zap(0); spark(e.x, e.y, 9, '#fff27a', 8); break; case 'blink': SFX.zap(0); bolts.push({ x: e.x, y: e.y + 80, x2: e.x2, y2: e.y + 80, l: 0.9, w: 6 }); spark(e.x2, e.y + 80, 10, '#fff27a', 7); break;
        case 'arc': { const o = g.f[e.i], [ax, ay] = spot(o, e.a); SFX.zap(0); for (const k of e.b) { const [bx, by] = spot(o, k); bolts.push({ x: ax, y: ay, x2: bx, y2: by, l: 0.8, w: 4 }); spark(bx, by, 4, '#fff27a', 5); } } break;
        case 'gob': SFX.pop(); break; case 'splat': SFX.splat(); spark(e.x, e.y, 14, '#a8d62a', 8); spark(e.x, e.y, 8, '#23201f', 7); break; case 'spill': SFX.splat(); break; case 'oil': break; case 'poison': texts.push({ x: g.f[e.i].x, y: 185, t: 'KENA RACUN', l: 1.3, s: 20, col: '#c6ff2e' }); break; case 'slipped': SFX.slip(); texts.push({ x: e.x, y: 165, t: 'TERGELINCIR!', l: 1.5, s: 24, col: '#c6ff2e' }); break; case 'oilfire': texts.push({ x: g.f[e.i].x, y: 215, t: 'MINYAK MELETUP!', l: 1.6, s: 25, col: '#ff8a2a' }); break; case 'shrug': SFX.slip(); texts.push({ x: e.x, y: e.y + 35, t: 'LICIN!', l: 1.1, s: 19, col: '#c6ff2e' }); spark(e.x, e.y, 5, '#23201f', 5); break;
        case 'burn': SFX.fire(); texts.push({ x: g.f[e.i].x, y: 185, t: 'TERBAKAR', l: 1.3, s: 20, col: '#ff8a2a' }); break; case 'cold': SFX.ice(0); texts.push({ x: g.f[e.i].x, y: 185, t: 'SEJUK', l: 1.2, s: 20, col: '#9defff' }); break; case 'freeze': SFX.ice(1); spark(e.x, e.y, 22, '#d6f6ff', 9); texts.push({ x: e.x, y: e.y + 115, t: 'BEKU!', l: 1.6, s: 27, col: '#9defff' }); break;
        case 'jet': SFX.fire(); SFX.dash(); for (let i = 0; i < 12; i++) parts.push({ x: e.x + (Math.random() - 0.5) * 30, y: e.y + 12, vx: (Math.random() - 0.5) * 4, vy: -3 - Math.random() * 4, l: 0.9, d: 0.05, r: 9, col: i % 2 ? '#ff8a2a' : '#ffe48a', k: 0 }); break; case 'slamhit': shake = 14; texts.push({ x: e.x, y: e.y + 60, t: 'HEMPAS ' + e.dmg, l: 1.5, s: 23, col: '#ffc83d' }); break; case 'heal': texts.push({ x: e.x, y: e.y, t: '+' + e.n, l: 1.4, s: 22, col: '#8dff9a' }); break; case 'pull': SFX.pull(); pullT = 14; pullI = e.i; break; case 'no': if (!e.i) SFX.no(); break; case 'aim': if (!e.i) SFX.aim(); break; case 'wall': SFX.thud(); shake = 10; spark(e.x, e.y, 10, '#fff', 8); break; case 'catch': SFX.block(); break;
        case 'ko': SFX.ko(); buzz(120); shake = 22; flash = 0.8; slow = 70; cam.z = 1; say('TUMBANG!', 110, e.w ? '#ff6f61' : '#ffc83d'); { const o = g.f[1 - e.w]; { spark(o.x, o.y + 80, 40, '#ffb526', 15); shards(o.x, o.y + 80, o.bot.parts.badan.s, 14); } } break;
        case 'over': result(); break;
      }
    } g.ev = [];
  }
  let pullI = 0;

  /* ---------- Gelanggang (lukisan ChatGPT, lantai bermula y=717 daripada 1024) ---------- */
  const STAGE = {}, SK = ['bengkel', 'pelabuhan', 'kilang'], FY = 717; let stage = 'bengkel';
  const loadStage = k => { if (STAGE[k]) return; const i = STAGE[k] = new Image(); i.src = `ui/arena_${k}.webp`; };
  function arena(cx, s) {
    const i = STAGE[stage], b = baseS(), z = Math.max(VW / 1536, b * Math.pow(s / b, 0.4)), w = 1536 * z, x = clamp(VW / 2 - w / 2 - (cx - W / 2) * 0.72 * z, VW - w, 0), y = floorY - (FY + 9) * z; c.fillStyle = '#1c1838'; c.fillRect(0, 0, VW, VH); if (!i.complete || !i.naturalWidth) return;
    if (y > 0) c.drawImage(i, 0, 0, 1536, 3, x, 0, w, y + 2); c.drawImage(i, x, y, w, 1024 * z); const e = y + 1024 * z; if (e < VH) c.drawImage(i, 0, 1019, 1536, 3, x, e - 2, w, VH - e + 4);
    const g0 = c.createLinearGradient(0, floorY + 40 * z, 0, Math.max(e, floorY + 90 * z)); g0.addColorStop(0, '#14102400'); g0.addColorStop(1, '#141024e6'); c.fillStyle = g0; c.fillRect(0, floorY + 40 * z, VW, VH);
  }

  /* ---------- Lukis ---------- */
  const F = s => `400 ${s}px "Lilita One",system-ui,sans-serif`;
  function label(t, x, y, s, col) { c.font = F(s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(4, s * 0.24); c.strokeStyle = '#1b1726'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }
  function mood(f) { return f.hp <= 0 ? 'ko' : f.st === 'win' ? 'win' : f.st === 'dizzy' ? 'dizzy' : ['hurt', 'air', 'down'].includes(f.st) ? 'hurt' : f.st === 'atk' || f.hp < f.max * 0.3 ? 'mad' : ''; }
  function drawBot(f, v, face, i) {
    c.save(); c.translate(f.x, -f.y); c.fillStyle = '#1b172655'; c.beginPath(); c.ellipse(0, f.y + 3, 54 - Math.min(26, f.y * 0.12), 9, 0, 0, 7); c.fill(); c.scale(face * (1 + v.sq * 0.7), 1 - v.sq * 0.6); if (f.ghost > 0) c.globalAlpha = 0.16 + 0.1 * Math.sin(T * 0.5); c.translate(0, v.dy - 75); c.rotate(v.rot); c.translate(0, 75);
    BOT.draw(c, f.bot, v, T, { mood: mood(f), on: k => k === 'badan' || !f.p || f.p[k].on, disc: f.disc, look: k => f.p && f.p[k] && f.p[k].on && f.p[k].loose ? { dx: Math.sin(T * 1.7) * 2.4, dy: Math.cos(T * 2.3) * 2 } : null }); c.restore();
    if (f.psn > 0 && T % 6 === 0 && !paused) parts.push({ x: f.x + (Math.random() - 0.5) * 60, y: f.y + 30 + Math.random() * 100, vx: 0, vy: 1.6, l: 0.9, d: 0.03, r: 5, col: '#b7f02e', k: 0 });
    if (f.burn > 0 && T % 3 === 0 && !paused) parts.push({ x: f.x + (Math.random() - 0.5) * 62, y: f.y + 20 + Math.random() * 105, vx: 0, vy: 3, l: 0.9, d: 0.06, r: 6 + Math.random() * 6, col: Math.random() < 0.5 ? '#ff7a1e' : '#ffd04a', k: 0 }); if (f.cold > 0 && T % 7 === 0 && !paused) parts.push({ x: f.x + (Math.random() - 0.5) * 80, y: f.y + 90 + Math.random() * 60, vx: Math.sin(T) * 0.6, vy: 0.4, l: 0.9, d: 0.03, r: 3.4, col: '#dff8ff', k: 0 });
    if (f.ice > 0 && f.st === 'hurt') { const h = f.p.kepala.on ? 182 : 138; c.save(); c.translate(f.x, -f.y); c.beginPath(); [[-50, 0], [-60, -h * 0.35], [-46, -h * 0.8], [-18, -h - 4], [22, -h + 4], [50, -h * 0.75], [60, -h * 0.3], [52, 0]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = '#8fdcff66'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e4faffcc'; c.stroke(); c.fillStyle = '#ffffff70'; c.beginPath(); c.moveTo(-40, -h * 0.72); c.lineTo(-26, -h * 0.86); c.lineTo(-34, -h * 0.3); c.lineTo(-44, -h * 0.3); c.fill(); c.restore(); }
    if (f.p) for (const k in f.p) if (f.p[k].on && f.p[k].loose && Math.random() < 0.07) { const [x, y] = spot(f, k); spark(x, y, 2, '#ffe48a', 4); } if (f.hp > 0 && f.hp < f.max * 0.3 && T % 9 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y + 110, vx: 0, vy: 2, l: 0.6, d: 0.014, r: 9, col: '#4b4766', k: 1 });
  }
  const spot = (f, k) => { const lg = f.p.kaki.on ? 0 : 38, [x, y] = { kepala: [5, 166], tangan: [6, 104], badan: [4, 114], senjata: [66, 112], kaki: [0, 28] }[k]; if (f.st === 'down' || f.st === 'air') return [f.x, f.y + 45]; return [f.x + f.face * x, f.y + Math.max(20, y - lg)]; };
  function reticle() { const f = g.f[0], o = g.f[1]; if (g.phase !== 'fight' || o.st === 'down') return; const [x, y] = spot(o, f.tgt), l = f.tgt !== 'badan' && o.p[f.tgt].loose, r = (f.tgt === 'badan' ? 31 : 28) + Math.sin(T * (l ? 0.5 : 0.12)) * (l ? 6 : 2.5); c.save(); c.translate(x, -y); c.rotate(l ? T * 0.08 : 0.785); c.lineCap = 'round'; for (const [w, col] of [[9, '#1b1726'], [4.6, l ? '#ff5a4d' : '#ffc83d']]) { c.lineWidth = w; c.strokeStyle = col; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * 1.571 - 0.42, i * 1.571 + 0.42); c.stroke(); } } c.restore(); }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const jx = (Math.random() - 0.5) * shake, jy = (Math.random() - 0.5) * shake;
    if (mode !== 'fight') { // menu: robot kau berdiri depan bengkel
      const r = $('stage').getBoundingClientRect(), s = baseS(); if (mode === 'menu' && r.height) floorY = r.bottom - 14; arena(W / 2, s); if (mode !== 'menu' || !vis[0] || !r.height) return; const z = Math.min(r.height / 215, 1.75), f = menuBot; f.bot = me(); c.save(); c.translate(VW / 2 - 12 * z, floorY); c.scale(z, z); c.translate(-f.x, 0); drawBot(f, vis[0], 1, 0); c.restore(); return;
    }
    const s = cam.s * (1 + cam.z * 0.14); c.save(); c.translate(jx, jy); arena(cam.x, s); c.translate(VW / 2, floorY); c.scale(s, s); c.translate(-cam.x, 0);
    for (const q of g.pd) { const a = clamp(q.t / 40, 0, 1), r = q.r * (0.85 + 0.15 * a); c.globalAlpha = a; c.fillStyle = '#100d14'; c.beginPath(); c.ellipse(q.x, 7, r, 10 + r * 0.07, 0, 0, 7); c.fill(); c.fillStyle = q.i ? '#4a2a35' : '#39431a'; c.beginPath(); c.ellipse(q.x, 6, r * 0.9, 7 + r * 0.05, 0, 0, 7); c.fill(); c.strokeStyle = q.i ? '#ff9c94aa' : '#d4ff5aaa'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(q.x - r * 0.1, 4, r * 0.62, 4, 0, 3.5, 5.4); c.stroke(); c.globalAlpha = 1; }
    for (const p of fly) { c.save(); c.translate(p.x, -p.y); c.rotate(p.a); c.scale(p.face * 0.85, 0.85); BOT.part(c, p.k, p.s, T, p.lv); c.restore(); }
    const ord = g.f[0].st === 'atk' ? [1, 0] : [0, 1]; for (const i of ord) drawBot(g.f[i], vis[i], g.f[i].face, i);
    for (const p of g.pr) { c.save(); c.translate(p.x, -p.y); if (p.m.gob) { c.fillStyle = '#15121f'; c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill(); c.fillStyle = '#86a01f'; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill(); c.fillStyle = '#e4ff8a'; c.beginPath(); c.arc(-4, -4, 4, 0, 7); c.fill(); if (T % 3 === 0) parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, l: 0.8, d: 0.05, r: 6, col: '#a8d62a', k: 0 }); } else if (p.m.rk) { c.scale(p.face, 1); BOT.shot(c, 'roket', g.f[p.i].bot.parts.senjata.lv, 1.571); c.fillStyle = T % 4 < 2 ? '#ffe48a' : '#ff8a2a'; c.beginPath(); c.moveTo(-10, -6); c.lineTo(-34 - T % 5 * 3, 0); c.lineTo(-10, 6); c.fill(); if (T % 2) parts.push({ x: p.x - p.face * 26, y: p.y, vx: 0, vy: 0.4, l: 0.7, d: 0.04, r: 9, col: '#6b6478', k: 1 }); } else BOT.disc(c, T * 3); c.restore(); }
    if (pullT > 0) { const a = g.f[pullI], b = g.f[1 - pullI], n = a.face; c.save(); c.globalAlpha = pullT / 14; c.strokeStyle = '#6fd8ff'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { const d = 50 + ((i * 62 - T * 9) % 370 + 370) % 370; c.beginPath(); c.arc(a.x + n * d, -115, 14 + d * 0.1, n > 0 ? -1.1 : 2.04, n > 0 ? 1.1 : 4.24); c.stroke(); } c.restore(); }
    reticle();
    for (const r of rings) { c.globalAlpha = clamp(r.l, 0, 1); if (r.star) { c.fillStyle = r.col; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + r.x, q = (i % 2 ? 0.42 : 1) * r.star * r.l * 1.3; c.lineTo(r.x + Math.cos(a) * q, -r.y + Math.sin(a) * q); } c.fill(); } c.strokeStyle = r.col; c.lineWidth = 8 * r.l + 1; c.beginPath(); c.ellipse(r.x, -r.y, r.r, r.r * (r.f ? 0.2 : 1), 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (const p of parts) { c.globalAlpha = clamp(p.l, 0, 1); c.fillStyle = p.col; if (p.k === 2) { c.save(); c.translate(p.x, -p.y); c.rotate(p.a); c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.strokeStyle = '#1b1726'; c.lineWidth = 2.4; c.strokeRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.restore(); } else { c.beginPath(); c.arc(p.x, -p.y, p.r * (p.k ? 1.4 - p.l * 0.5 : p.l), 0, 7); c.fill(); } } c.globalAlpha = 1;
    for (const b of bolts) { const n = 7, dx = (b.x2 - b.x) / n, dy = (b.y2 - b.y) / n, L = Math.hypot(dx, dy); c.lineJoin = 'round'; c.globalAlpha = clamp(b.l * 1.4, 0, 1); for (const [w, col] of [[b.w * 2.4, '#8f7bff88'], [b.w, '#fff27a'], [b.w * 0.4, '#fff']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(b.x, -b.y); for (let i = 1; i < n; i++) { const j = Math.sin(i * 12.9 + Math.floor(b.l * 9) * 4.1) * L * 0.45; c.lineTo(b.x + dx * i + dy / L * j, -(b.y + dy * i - dx / L * j)); } c.lineTo(b.x2, -b.y2); c.stroke(); } } c.globalAlpha = 1;
    for (const t of texts) { c.globalAlpha = clamp(t.l * 2, 0, 1); label(t.t, t.x, -t.y, t.s, t.col); } c.globalAlpha = 1; c.restore();
    if (!g.f[0].p.kepala.on && g.phase === 'fight') { c.fillStyle = '#0b0a1838'; for (let y = T % 6; y < VH; y += 6) c.fillRect(0, y, VW, 2); } // kepala hilang: skrin kabur
    if (flash > 0) { c.fillStyle = `rgba(255,246,220,${flash})`; c.fillRect(0, 0, VW, VH); }
    if (banner) { const k = banner.m - banner.n, z = k < 9 ? 1.25 - k * 0.028 : 1; c.globalAlpha = clamp(banner.n / 12, 0, 1); let fs = Math.min(port ? 50 : 58, VW / 8); c.font = F(fs); const w = c.measureText(banner.t).width; if (w > VW * 0.9) fs *= VW * 0.9 / w; label(banner.t, VW / 2, Math.max(port ? 200 : 135, floorY - 265 * cam.s), fs * z, banner.col); c.globalAlpha = 1; }
  }
  function rig() { const v = $('rigC'), r = v.getBoundingClientRect(); if (!r.height || !vis[0]) return; const q = dpr; if (v.width !== Math.round(r.width * q)) { v.width = Math.round(r.width * q); v.height = Math.round(r.height * q); } const o = c, x = v.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, r.width, r.height); const z = Math.min(r.height / 205, r.width / 165); x.translate(r.width / 2 - 12 * z, r.height - 12); x.scale(z, z); x.fillStyle = '#0005'; x.beginPath(); x.ellipse(0, 2, 56, 9, 0, 0, 7); x.fill(); BOT.draw(x, me(), vis[0], T, { mood: menuBot.st === 'win' ? 'win' : '' }); }
  const menuBot = { x: 0, y: 0, st: 'idle', t: 0, hp: 1, max: 1, face: 1 };
  function tick() { // satu langkah 60Hz
    T++; if (mode === 'menu') { menuBot.bot = me(); menuBot.st = T % 420 > 340 ? 'win' : 'idle'; pose(menuBot, vis[0], T); return; } if (mode !== 'fight' || paused) return;
    if (slow > 0) { slow--; rate = 0.35; } else rate = 1; const a = auto ? auto.think(g, 0) : read(); g.step([a, ai.think(g, 1)]); if (g.phase === 'ko' && g.pt > 60) { const w = g.f[g.winner]; if (w.y <= 0) w.st = 'win'; }
    events(); if (mode !== 'fight') return; g.f.forEach((f, i) => { f.off = i * 2; if (!(g.stop > 0) || f.st === 'atk') pose(f, vis[i], T); else { vis[i].sq *= 0.9; } });
    const step = p => { p.x += p.vx; p.y += p.vy; if (p.k !== 1) p.vy -= 0.55; p.l -= p.d; if (p.k === 2) { p.a += p.va; if (p.y < 5) { p.y = 5; p.vy *= -0.4; p.vx *= 0.6; p.va *= 0.5; } } return p.l > 0; }; parts = parts.filter(step); rings = rings.filter(r => (r.r += r.v, (r.l -= 0.055) > 0)); bolts = bolts.filter(b => (b.l -= 0.07) > 0); texts = texts.filter(t => (t.y += 0.75, (t.l -= 0.022) > 0));
    for (const p of fly) { p.x += p.vx; p.y += p.vy; p.vy -= 0.6; p.a += p.va; if (p.y < 26) { p.y = 26; if (p.vy < -3) SFX.thud(); p.vy *= -0.42; p.vx *= 0.62; p.va *= 0.5; if (Math.abs(p.vy) < 1) p.vy = 0; } p.x = clamp(p.x, 70, W - 70); }
    shake *= 0.86; if (shake < 0.4) shake = 0; flash = Math.max(0, flash - (slow ? 0.15 : 0.06)); if (pullT > 0) pullT--; if (banner && --banner.n <= 0) banner = null; if (!slow) cam.z *= 0.92;
    const half = VW / 2 / cam.s, mid = (g.f[0].x + g.f[1].x) / 2, tx = half * 2 > W + 100 + (port ? 0 : 340) ? W / 2 : clamp(mid, half - (port ? 60 : 230), W - half + (port ? 60 : 230)); cam.x += (tx - cam.x) * 0.13; const gap = Math.abs(g.f[0].x - g.f[1].x) + 250; cam.s += (Math.min(baseS(), VW / gap) - cam.s) * 0.08; hudUp();
  }
  function frame(t) { const d = Math.min(50, t - last || 16); last = t; acc += d * rate; let n = 0; while (acc >= 16.6 && n++ < 4) { acc -= 16.667; tick(); } if (acc > 50) acc = 0; draw(); if (!$('shop').classList.contains('hidden')) rig(); if (mus) mus.tick(paused || document.hidden ? null : mode === 'fight' ? g.phase === 'ko' ? null : 'fight' : 'menu'); requestAnimationFrame(frame); }
  resize(); loadStage('bengkel'); addEventListener('pointerdown', audio, { once: true }); show(null); $('rec').textContent = ''; const boot = () => { $('load').remove(); toMenu(); requestAnimationFrame(frame); }; BOT.ready.then(boot, () => { $('load').textContent = 'Gambar robot tak dapat dimuat. Semak internet, lepas tu buka semula.'; });
  window.CRG = { get g() { return g; }, get S() { return S; }, get mode() { return mode; }, get vis() { return vis; }, set auto(v) { auto = v; } }; // auto: untuk ujian, AI pegang robot kau
})();
