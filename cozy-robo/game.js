/* Cozy Robo — paparan, kawalan, bunyi dan menu. Peraturan ada dalam core.js, lukisan robot dalam bots.js. */
(() => {
  const $ = id => document.getElementById(id), cv = $('cv'), c = cv.getContext('2d'), { SLOTS, AIM, PART, W } = CR, KEY = 'cozyrobo_v1';
  const NAMA = { kepala: 'Kepala', badan: 'Badan', tangan: 'Tangan', senjata: 'Senjata', kaki: 'Kaki' };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, m => '&#' + m.charCodeAt(0) + ';'), pn = p => PART[p.k][p.s].n;

  /* ---------- Simpanan ---------- */
  function load() {
    const n = CR.newSave(); let s; try { s = JSON.parse(get(KEY)); } catch (e) {} if (!s || typeof s !== 'object') return n; const ok = (k, p) => p && PART[k] && PART[k][p.s] && p.lv > 0;
    const o = Object.assign(n, s); for (const k of SLOTS) if (!o.parts || !ok(k, o.parts[k])) return CR.newSave();
    o.cap = clamp(+o.cap || 2, 2, CR.RULE.slotMax); o.bag = (Array.isArray(o.bag) ? o.bag : []).filter(p => p && ok(p.k, p)).slice(0, o.cap);
    const fok = f => f && f.parts && SLOTS.every(k => ok(k, f.parts[k])); if (!fok(o.rival)) o.rival = null; if (!Array.isArray(o.foes) || !o.foes.every(fok)) o.foes = null; else if (o.rival) o.foes = o.foes.map(f => f.stolen ? o.rival : f); return o;
  }
  let S = load(); const save = () => put(KEY, JSON.stringify(S));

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
    win() { [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.28, 0.16, 'triangle', i * 0.12)); }, lose() { [330, 294, 247].forEach((f, i) => tone(f, f * 0.98, 0.3, 0.16, 'triangle', i * 0.16)); }, equip() { clang(420, 0.25); clang(840, 0.2, 0.09); noise(900, 2600, 0.1, 0.2); },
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
  let shake = 0, flash = 0, banner = null, parts = [], rings = [], texts = [], fly = [], coach = {}, vis = [], pullT = 0;
  const cam = { x: W / 2, s: 1, z: 0 }; let VW = 0, VH = 0, dpr = 1, port = true, floorY = 0;
  function resize() { dpr = Math.min(2, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * dpr; cv.height = VH * dpr; port = VH > VW; floorY = port ? VH * 0.61 : VH * 0.83; cam.s = baseS(); }
  const baseS = () => port ? VW / 500 : Math.min(VW / 840, VH / 400);
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
  const SHEETS = ['menu', 'foes', 'shop', 'win', 'full', 'how', 'pause'], show = id => { SHEETS.forEach(s => $(s).classList.toggle('hidden', s !== id)); if (id) $(id).scrollTop = 0; }, play = on => document.querySelectorAll('.play').forEach(e => e.classList.toggle('hidden', !on));

  /* ---------- Menu & skrin ---------- */
  const me = () => ({ parts: S.parts });
  function toMenu() { mode = 'menu'; paused = false; CR.upkeep(S); save(); play(false); show('menu'); vis = [newVis()]; $('rec').textContent = S.win + S.lose ? `Menang ${S.win} · Rekod berturut ${S.best} · ${S.torn} part dicabut` : 'Robot kau baru siap dari besi buruk. Pergi curi part yang lagi elok.'; $('goFight').textContent = S.rival ? 'Rampas balik part!' : 'Cari lawan'; }
  document.querySelectorAll('.toMenu').forEach(b => b.onclick = toMenu); $('goHow').onclick = () => show('how'); $('goShop').onclick = () => { sel = -1; shop(); show('shop'); };
  $('goFight').onclick = $('wGo').onclick = () => { audio(); CR.upkeep(S); foes(); show('foes'); }; $('wMenu').onclick = toMenu;
  const row = (k, p) => `<div class="row"><img src="${BOT.icon(k, p.s)}" alt=""><b>${pn({ k, s: p.s })}</b><i>LV ${p.lv}</i><span>${PART[k][p.s].info}</span></div>`;
  const cell = (p, i, on) => `<button type="button" class="cell${on ? ' on' : ''}" data-i="${i}"><i>LV ${p.lv}</i><img src="${BOT.icon(p.k, p.s)}" alt="">${pn(p)}</button>`;
  function thumb(el, bot) { const x = el.getContext('2d'); el.width = 312; el.height = 372; x.scale(1.5, 1.5); x.translate(88, 236); x.scale(1.02, 1.02); BOT.draw(x, bot, BOT.REST, 20); }
  function foes() {
    const l = CR.offers(S); save(); $('foeL').innerHTML = l.map((f, i) => { const t = f.stolen ? `Dia curi ${pn(f.stolen)} kau!` : f.slot ? 'Lawan Slot. Menang = tambah 1 slot simpanan.' : ['Senang', 'Seimbang', 'Susah, part lagi tinggi'][f.k] + ' · ' + CR.SIFAT[f.sifat].n; return `<button type="button" class="foeC${f.stolen ? ' riv' : f.slot ? ' slot' : ''}" data-i="${i}"><canvas></canvas><b>${esc(f.n)} · LV ${f.lv}</b><small>${t}</small><div class="mini">${SLOTS.map(k => `<img class="${f.stolen && f.stolen.k === k ? 'st' : ''}" src="${BOT.icon(k, f.parts[k].s)}" alt="${pn({ k, s: f.parts[k].s })}">`).join('')}</div></button>`; }).join('');
    $('foeL').querySelectorAll('.foeC').forEach((b, i) => { thumb(b.querySelector('canvas'), l[i]); b.onclick = () => begin(l[i]); });
  }
  let sel = -1;
  function shop() {
    $('worn').innerHTML = SLOTS.map(k => row(k, S.parts[k])).join(''); $('bagT').textContent = `Simpanan ${S.bag.length}/${S.cap}`;
    $('bag').innerHTML = S.bag.map((p, i) => cell(p, i, i === sel)).join('') + '<div class="cell nil">Kosong</div>'.repeat(S.cap - S.bag.length); const p = S.bag[sel];
    $('pickd').innerHTML = p ? `${row(p.k, p)}<div class="two"><button type="button" class="big" id="pOn">Pasang</button><button type="button" class="alt" id="pX">Buang</button></div>` : '';
    $('bag').querySelectorAll('button').forEach(b => b.onclick = () => { sel = sel === +b.dataset.i ? -1 : +b.dataset.i; shop(); if (sel >= 0) $('pickd').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); if (!p) return;
    $('pOn').onclick = () => { audio(); SFX.equip(); const o = S.parts[p.k]; S.parts[p.k] = { s: p.s, lv: p.lv }; if (o.s === 'asas') S.bag.splice(sel, 1); else S.bag[sel] = { k: p.k, s: o.s, lv: o.lv }; sel = -1; save(); shop(); };
    let sure = 0; $('pX').onclick = () => { if (!sure) { sure = 1; $('pX').textContent = 'Betul buang?'; return; } S.bag.splice(sel, 1); sel = -1; save(); shop(); };
  }
  // Masukkan part dalam simpanan; kalau penuh, tanya nak buang yang mana
  function stash(p, done) {
    if (S.bag.length < S.cap) { S.bag.push(p); save(); return done(); }
    $('fP').textContent = `Nak simpan ${pn(p)} LV ${p.lv}? Pilih satu untuk dibuang.`; $('fG').innerHTML = S.bag.map((q, i) => cell(q, i)).join(''); $('fX').textContent = `Buang ${pn(p)} je`;
    $('fG').querySelectorAll('button').forEach(b => b.onclick = () => { S.bag[+b.dataset.i] = p; save(); show('win'); done(); }); $('fX').onclick = () => { save(); show('win'); done(); }; show('full');
  }
  const busy = on => ['wGo', 'wMenu'].forEach(i => $(i).classList.toggle('hidden', on)); // masa pilih part, sorok butang lain supaya part tak terlepas
  function result() {
    busy(false);
    play(false); const w = g.winner === 0, L = $('loot'), D = $('lootD'); L.innerHTML = D.innerHTML = ''; mode = 'result';
    if (!w) {
      const had = !!S.rival, basic = SLOTS.every(k => S.parts[k].s === 'asas'), st = CR.lost(S, foe, g.f[1].loot); save(); SFX.lose(); $('wT').textContent = 'Robot kau kalah'; $('wGo').textContent = st ? 'Cari dia balik' : 'Cuba lagi';
      $('wP').textContent = st ? `${foe.n} curi ${pn(st)} LV ${st.lv} kau! Dia tunggu dalam senarai lawan. Buat masa ni kau pakai part besi buruk.` : foe.stolen ? `${foe.n} masih pegang ${pn(foe.stolen)} kau. Kalau susah, lawan yang lain dulu.` : basic ? 'Part besi buruk tak ada orang nak curi. Cuba lagi.' : had ? 'Nasib baik, kali ni tak ada part dicuri.' : 'Cuba lagi.'; return show('win');
    }
    const r = CR.won(S, foe, g.f[0].loot, g.f[0].stat.tear); let msg = r.slot ? `Slot simpanan bertambah jadi ${S.cap}! ` : ''; SFX.win(); $('wT').textContent = 'Menang!'; $('wGo').textContent = 'Lawan lagi';
    const loot = r.loot.filter(p => !r.back || p.k !== r.back.k), end = t => { L.innerHTML = D.innerHTML = ''; $('wP').textContent = t; busy(false); };
    const choose = () => {
      if (!loot.length) return end(msg + (r.back ? 'Part kau dah balik.' : 'Tapi tak ada part yang tercabut elok. Longgarkan dulu, lepas tu HENTAM.'));
      $('wP').textContent = msg + 'Pilih satu part untuk dibawa balik.'; busy(true); let s = -1;
      const draw = () => { L.innerHTML = loot.map((p, i) => cell(p, i, i === s)).join(''); L.querySelectorAll('button').forEach(b => b.onclick = () => { s = +b.dataset.i; draw(); }); const p = loot[s]; if (!p) return D.innerHTML = '<button type="button" class="alt" id="lN">Tak nak semua</button>', $('lN').onclick = () => end('Kau tinggalkan je. Mungkin lain kali.');
        const o = S.parts[p.k]; D.innerHTML = `${row(p.k, p)}<p>Sekarang kau pakai ${pn({ k: p.k, s: o.s })} LV ${o.lv}</p><div class="two"><button type="button" class="big" id="lOn">Pasang</button><button type="button" class="alt" id="lBag">Simpan</button></div>`;
        $('lOn').onclick = () => { SFX.equip(); S.parts[p.k] = { s: p.s, lv: p.lv }; save(); const fin = () => end(`${pn(p)} LV ${p.lv} dah dipasang.`); o.s === 'asas' ? fin() : stash({ k: p.k, s: o.s, lv: o.lv }, fin); }; $('lBag').onclick = () => stash(p, () => end(S.bag.includes(p) ? `${pn(p)} masuk simpanan. Boleh tukar di Bengkel.` : `${pn(p)} dibuang.`)); D.scrollIntoView({ block: 'nearest' }); };
      draw();
    };
    save(); show('win'); if (r.back) { const o = S.parts[r.back.k], b = r.back; S.parts[b.k] = { s: b.s, lv: b.lv }; msg += `${pn(b)} kau dah dirampas balik! `; save(); if (o.s !== 'asas') return stash({ k: b.k, s: o.s, lv: o.lv }, choose); } choose();
  }
  function pause(on) { if (mode !== 'fight' || g.phase === 'over') return; paused = on; clearIn(); $('snd').textContent = 'Bunyi: ' + (mute ? 'OFF' : 'ON'); $('mus').textContent = 'Muzik: ' + (musOn ? 'ON' : 'OFF'); show(on ? 'pause' : null); }
  $('bPause').onclick = () => pause(true); $('resume').onclick = () => pause(false); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  $('snd').onclick = () => { mute = !mute; put('cr_mute', mute ? '1' : '0'); if (out) out.gain.value = mute ? 0 : 0.8; pause(true); }; $('mus').onclick = () => { musOn = !musOn; put('cr_mus', musOn ? '1' : '0'); if (mus) mus.on = musOn; pause(true); };
  $('quit').onclick = () => { paused = false; if (g.phase === 'ko' || g.phase === 'over') return show(null); g.winner = 1; g.phase = 'over'; result(); };

  /* ---------- Mula lawan ---------- */
  const hud = [];
  function begin(f) {
    audio(); foe = f; mode = 'fight'; resize(); paused = false; g = new CR.Game(me(), f, { buffB: CR.foeBuff(f.k) }); ai = new CR.AI(CR.foeQ(S, f.k), f.sifat); vis = [newVis(), newVis()]; parts = []; rings = []; texts = []; fly = []; coach = { n: S.win < 2 ? 1 : 0, t: 0 }; slow = flash = shake = acc = pullT = 0; cam.x = W / 2; cam.z = 0; clearIn(); say(f.stolen ? 'RAMPAS BALIK!' : f.slot ? 'LAWAN SLOT!' : 'SEDIA...', 65);
    document.querySelectorAll('.side').forEach((e, i) => { const bot = i ? f : me(); e.querySelector('.nm').textContent = i ? f.n : 'Robot kau'; const ps = e.querySelector('.ps'); ps.innerHTML = AIM.map(k => `<button type="button" data-k="${k}" aria-label="${i ? 'Sasar ' : ''}${NAMA[k]}"><img src="${BOT.icon(k, bot.parts[k].s)}" alt=""><u><i></i></u></button>`).join(''); hud[i] = { core: e.querySelector('.core i'), b: {} }; ps.querySelectorAll('button').forEach(b => { hud[i].b[b.dataset.k] = [b, b.querySelector('u i')]; if (i) b.addEventListener('pointerdown', () => { inp.pick = b.dataset.k; }); }); });
    for (const [b, k] of [['bL', 'tangan'], ['bH', 'senjata'], ['bS', 'kepala'], ['bU', 'kaki']]) B[b].querySelector('img').src = BOT.icon(k, S.parts[k].s); hudUp(); show(null); play(true);
  }
  function hudUp() {
    g.f.forEach((f, i) => { const h = hud[i]; h.core.style.transform = `scaleX(${f.hp / f.max})`; for (const k of AIM) { const [b, bar] = h.b[k], p = f.p[k]; bar.style.transform = `scaleX(${p ? p.on ? p.hp / p.max : 0 : f.hp / f.max})`; b.className = (p ? !p.on ? 'gone' : p.loose ? 'loose' : '' : '') + (i && g.f[0].tgt === k ? ' aim' : ''); } });
    const f = g.f[0], o = g.f[1]; B.bS.style.setProperty('--m', Math.min(100, f.meter * 2) + '%'); B.bS.classList.toggle('rdy', f.meter >= CR.COST && f.p.kepala.on); for (const [b, k] of [['bL', 'tangan'], ['bH', 'senjata'], ['bS', 'kepala'], ['bU', 'kaki']]) B[b].classList.toggle('off', !f.p[k].on); B.bH.classList.toggle('go', f.tgt !== 'badan' && o.p[f.tgt].on && o.p[f.tgt].loose && g.phase === 'fight'); $('clock').textContent = Math.max(0, Math.ceil(g.time / 60)); tip();
  }
  function tip() { // jurulatih untuk dua lawan pertama
    if (!coach.n) { if ($('hint').textContent) $('hint').textContent = ''; return; } const f = g.f[0], o = g.f[1], L = AIM.find(k => k !== 'badan' && o.p[k].on && o.p[k].loose); let t = '';
    if (g.phase === 'fight') { if (f.loot.length) t = coach.done ? '' : 'Dapat satu! Cabut lagi, atau pukul Badan sampai dia tumbang.'; else if (f.tgt === 'badan') t = 'Leret pad ▲ atau ▼ untuk pilih part yang kau nak'; else if (o.p[f.tgt].loose) t = `${NAMA[f.tgt]} dah longgar. Tekan HENTAM untuk cabut!`; else if (L) t = `${NAMA[L]} dah longgar. Sasar situ!`; else t = `Pukul ${NAMA[f.tgt].toLowerCase()} dia sampai longgar`; if (f.loot.length && ++coach.t > 240) coach.done = 1; }
    if ($('hint').textContent !== t) $('hint').textContent = t;
  }

  /* ---------- Pose ---------- */
  const newVis = () => ({ hip: [0, -62], fa: [-20, 0], fb: [20, 0], hl: [22, 16], hw: [60, -6], wa: -0.5, lean: 0, rot: 0, head: 0, ha: 0, dy: 0, roll: 0, px: 0, sq: 0, ph: 0 });
  const ez = t => t * t * (3 - 2 * t);
  function pose(f, v, t) { // v dikejar perlahan ke arah pose sasaran, jadi semua peralihan licin
    const P = f.bot.parts, on = k => !f.p || f.p[k].on, ls = P.kaki.s, q = { hip: [0, on('kaki') ? -62 : -22], fa: [-20, 0], fb: [20, 0], hl: [22, 16], hw: [60, -6], wa: -0.5, lean: 0, rot: 0, head: 0, ha: 0, dy: 0 }; let k = 0.32; v.act = '';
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
          else if (s === 'gerudi') { if (wind) { q.hw = [2, 8]; q.wa = ay * 0.006; q.lean = -0.2; q.hip[0] = -9; } else { q.hw = mixp(q.hw, [64, ay * 0.75], rec); q.wa = -0.5 + (0.5 + ay * 0.009) * rec; q.lean = 0.26 * rec; q.hip[0] = 15 * rec; } }
          else if (s === 'magnet') { if (wind) { q.hw = [-14, -34]; q.wa = -2; q.lean = -0.22; } else { q.hw = mixp(q.hw, [72, ay * 0.6], rec); q.wa = -0.5 + 0.6 * rec; q.lean = 0.26 * rec; } }
          else if (wind) { q.hw = [-2, -66]; q.wa = -2.25; q.lean = -0.28; q.hip[0] = -7; } else { q.hw = mixp(q.hw, [62, ay * 0.7 - 4], rec); q.wa = -0.5 + (0.65 + ay * 0.008) * rec; q.lean = 0.32 * rec; q.hip[0] = 15 * rec; q.hip[1] += 7 * rec; }
          q.fb = [36, 0]; q.fa = [-28, 0];
        } else if (id === 'A') { q.fb = hot ? [66, -36] : [16, -36]; q.fa = [-8, -30]; q.lean = -0.22; q.hl = [4, -14]; }
        else { const s = P.kepala.s; if (s === 'gerudi') { q.lean = wind ? -0.25 : 1.08 * rec; q.head = 9 * rec; q.ha = wind ? 0 : 0.36 * rec; q.hip[1] += 9; q.hl = [-12, 18]; q.hw = [6, 26]; } else if (s === 'asas') { q.lean = wind ? -0.38 : 0.72 * rec; q.head = wind ? -7 : 14 * rec; } else if (s === 'spring') { if (n < 8) { q.hip[1] += 24; } else if (f.y > 0) { q.fa = [-17, -34]; q.fb = [17, -38]; q.hl = [22, -40]; q.hw = [38, -44]; q.wa = -1.2; } else { q.hip[1] += 22 * rec; q.lean = 0.3 * rec; q.hl = [38, 26]; } } else { q.lean = wind ? 0.12 : -0.2; q.ha = wind ? 0.12 : -0.12; q.hl = [36, -36]; q.hw = [46, -30]; q.wa = -1; if (!wind) q.head = Math.sin(t) * 2; } }
      }
    }
    for (const a of ['hip', 'fa', 'fb', 'hl', 'hw']) for (const i of [0, 1]) v[a][i] += (q[a][i] - v[a][i]) * k; for (const a of ['wa', 'lean', 'rot', 'head', 'ha', 'dy']) v[a] += (q[a] - v[a]) * k; v.sq *= 0.82; v.bob = clamp(-v.lean * 14, -8, 8);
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
        case 'tear': SFX.tear(); buzz([40, 30, 60]); shake = 18; flash = 0.5; slow = 34; cam.z = 1; say(e.clean ? NAMA[e.k].toUpperCase() + ' TERCABUT!' : NAMA[e.k].toUpperCase() + ' HANCUR!', 62, e.i ? '#ffc83d' : '#ff6f61'); spark(e.x, e.y, 34, '#ffd66b', 14); spark(e.x, e.y, 14, '#6fd8ff', 11); rings.push({ x: e.x, y: e.y, r: 14, v: 13, l: 1.2, col: '#ffc83d' }); if (e.clean) fly.push({ k: e.k, s: e.s, x: e.x, y: e.y, vx: e.d * (3 + Math.random() * 3), vy: 14, a: 0, va: e.d * 0.23, face: g.f[e.i].face, me: !e.i }); else shards(e.x, e.y, e.s, 18); break;
        case 'parry': SFX.parry(); rings.push({ x: e.x, y: e.y, r: 10, v: 10, l: 1, col: '#6fd8ff' }); texts.push({ x: e.x, y: e.y + 45, t: 'TEPAT!', l: 1.3, s: 24, col: '#6fd8ff' }); break;
        case 'crush': SFX.tear(); shake = 12; texts.push({ x: e.x, y: 170, t: 'GUARD PECAH', l: 1.5, s: 23, col: '#ff9c94' }); break; case 'comboEnd': if (!e.i || e.n < 3) break; texts.push({ x: g.f[0].x, y: 195, t: e.n + ' COMBO', l: 1.4, s: 24, col: '#ffc83d' }); break;
        case 'disc': SFX.disc(); break; case 'pull': SFX.pull(); pullT = 14; pullI = e.i; break; case 'no': if (!e.i) SFX.no(); break; case 'aim': if (!e.i) SFX.aim(); break; case 'wall': SFX.thud(); shake = 10; spark(e.x, e.y, 10, '#fff', 8); break; case 'catch': SFX.block(); break;
        case 'ko': SFX.ko(); buzz(120); shake = 22; flash = 0.8; slow = 70; cam.z = 1; say(e.up ? 'MASA TAMAT' : 'TUMBANG!', 110, e.w ? '#ff6f61' : '#ffc83d'); { const o = g.f[1 - e.w]; if (!e.up) { spark(o.x, o.y + 80, 40, '#ffb526', 15); shards(o.x, o.y + 80, o.bot.parts.badan.s, 14); } } break;
        case 'over': result(); break;
      }
    } g.ev = [];
  }
  let pullI = 0;

  /* ---------- Gelanggang (dilukis sekali ke kanvas simpanan) ---------- */
  let far = null, near = null; const LW = 1500, LH = 560;
  function layer(fn) { const k = document.createElement('canvas'), z = 1.4; k.width = LW * z; k.height = LH * z; const x = k.getContext('2d'); x.scale(z, z); x.translate(0, LH - 40); fn(x); return k; }
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function scenery() {
    far = layer(x => {
      const r = rnd(7); x.fillStyle = '#3a3a6b'; x.beginPath(); x.moveTo(0, 40); for (let i = 0; i <= 30; i++) x.lineTo(i * 50, -120 - Math.sin(i * 0.9) * 40 - r() * 46); x.lineTo(LW, 40); x.fill();
      x.fillStyle = '#30315d'; x.strokeStyle = '#30315d'; x.lineWidth = 13; x.beginPath(); x.moveTo(1080, 0); x.lineTo(1080, -390); x.lineTo(800, -430); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(1080, -450); x.lineTo(850, -424); x.moveTo(1080, -450); x.lineTo(1080, -380); x.moveTo(830, -426); x.lineTo(830, -285); x.stroke(); x.beginPath(); x.arc(830, -258, 30, Math.PI, 0); x.fill(); x.fillRect(800, -260, 19, 27); x.fillRect(841, -260, 19, 27); // kren magnet
      for (const [px, h] of [[210, 300], [285, 240], [1330, 280]]) { x.strokeStyle = '#30315d'; x.lineWidth = 11; x.beginPath(); x.moveTo(px, 0); x.quadraticCurveTo(px + 26, -h / 2, px + 8, -h); x.stroke(); x.lineWidth = 9; for (let i = 0; i < 7; i++) { const a = -Math.PI * (i / 6); x.beginPath(); x.moveTo(px + 8, -h); x.quadraticCurveTo(px + 8 + Math.cos(a) * 50, -h + Math.sin(a) * 46, px + 8 + Math.cos(a) * 88, -h + Math.sin(a) * 34 + 32); x.stroke(); } } // pokok kelapa
    });
    near = layer(x => {
      const r = rnd(42), box = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
      const car = (a, b, w, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b - 34, w, 34, 7); x.fill(); x.beginPath(); x.moveTo(a + w * 0.2, b - 32); x.lineTo(a + w * 0.3, b - 56); x.lineTo(a + w * 0.68, b - 56); x.lineTo(a + w * 0.84, b - 32); x.fill(); x.fillStyle = '#1b1d3a'; x.beginPath(); x.moveTo(a + w * 0.27, b - 34); x.lineTo(a + w * 0.34, b - 50); x.lineTo(a + w * 0.64, b - 50); x.lineTo(a + w * 0.75, b - 34); x.fill(); x.fillStyle = '#ffffff1c'; x.fillRect(a + 5, b - 31, w - 10, 4); };
      const cols = ['#7b4b5e', '#4f6a82', '#85693f', '#4c7269', '#6b4f83']; for (const [bx, n] of [[20, 4], [178, 3], [1130, 4], [1290, 3], [980, 2]]) for (let i = 0; i < n; i++) car(bx + (r() - 0.5) * 22, -i * 55, 146, cols[Math.floor(r() * 5)]);
      // bengkel atap zink
      box(455, -238, 430, 238, '#4b5578'); for (let i = 0; i < 27; i++) box(455 + i * 16, -238, 5, 238, '#414a6c'); x.fillStyle = '#b36a52'; x.beginPath(); x.moveTo(425, -232); x.lineTo(500, -306); x.lineTo(845, -306); x.lineTo(915, -232); x.fill(); x.strokeStyle = '#8d4e40'; x.lineWidth = 5; for (let i = 0; i < 19; i++) { x.beginPath(); x.moveTo(505 + i * 18.5, -304); x.lineTo(436 + i * 26, -234); x.stroke(); }
      box(505, -172, 176, 172, '#ffcf73'); const gl = x.createLinearGradient(0, -172, 0, 0); gl.addColorStop(0, '#fff2bf'); gl.addColorStop(1, '#f09a45'); x.fillStyle = gl; x.fillRect(505, -172, 176, 172); for (let i = 0; i < 5; i++) box(505, -172 + i * 9, 176, 6, '#7c86a8'); x.strokeStyle = '#8a4a2c'; x.lineWidth = 5; x.beginPath(); x.moveTo(525, -78); x.lineTo(660, -78); x.stroke(); for (let i = 0; i < 6; i++) box(533 + i * 21, -76, 6, 18 + r() * 20, '#8a4a2c'); // alat bergantung
      box(728, -168, 122, 82, '#ffd98a'); x.strokeStyle = '#363d5c'; x.lineWidth = 7; x.strokeRect(728, -168, 122, 82); x.beginPath(); x.moveTo(789, -168); x.lineTo(789, -86); x.stroke();
      x.fillStyle = '#262c4d'; x.beginPath(); x.roundRect(560, -284, 226, 44, 8); x.fill(); x.fillStyle = '#ffc83d'; x.font = '400 29px "Lilita One",sans-serif'; x.textAlign = 'center'; x.fillText('BENGKEL ROBO', 673, -252);
      for (const [a, n] of [[400, 3], [906, 4]]) for (let i = 0; i < n; i++) { x.fillStyle = '#232545'; x.beginPath(); x.ellipse(a + (i % 2) * 5, -10 - i * 19, 33, 13, 0, 0, 7); x.fill(); x.strokeStyle = '#454978'; x.lineWidth = 3; x.stroke(); } // tayar
      x.strokeStyle = '#22264a'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, -335); x.quadraticCurveTo(270, -250, 495, -308); x.moveTo(850, -308); x.quadraticCurveTo(1110, -245, 1400, -345); x.stroke();
    });
  }
  const bulbs = []; for (let i = 1; i < 8; i++) { const t = i / 8, q = (a, b, d) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * d; bulbs.push([q(60, 270, 495), q(-335, -250, -308)], [q(850, 1110, 1400), q(-308, -245, -345)]); }
  const crowd = Array.from({ length: 24 }, (_, i) => ({ x: 20 + i * 63 + (i * 37) % 24, h: 38 + (i * 29) % 21, w: 34 + (i * 17) % 13, p: i * 1.7, c: ['#ffd66b', '#6fd8ff', '#b8ff7a', '#ff9c94'][i % 4], t: i % 3 }));
  function arena(cx, s) {
    const sky = c.createLinearGradient(0, 0, 0, floorY); sky.addColorStop(0, '#1d2350'); sky.addColorStop(0.55, '#5a4684'); sky.addColorStop(1, '#e08a72'); c.fillStyle = sky; c.fillRect(0, 0, VW, floorY + 2);
    const mx = VW * 0.72 - (cx - W / 2) * 0.06, my = floorY - 415 * s; c.fillStyle = '#ffe9b826'; c.beginPath(); c.arc(mx, my, 66 * s, 0, 7); c.fill(); c.fillStyle = '#ffeec7'; c.beginPath(); c.arc(mx, my, 40 * s, 0, 7); c.fill();
    const lay = (im, p) => { const x = VW / 2 - (LW / 2 + (cx - W / 2) * p) * s; c.drawImage(im, x, floorY - (LH - 40) * s, LW * s, LH * s); return x; }; lay(far, 0.35); const nx = lay(near, 0.8);
    for (const [bx, by] of bulbs) { const X = nx + bx * s, Y = floorY + by * s; c.fillStyle = '#ffd66b33'; c.beginPath(); c.arc(X, Y + 6 * s, 13 * s, 0, 7); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(X, Y + 6 * s, 5 * s, 0, 7); c.fill(); }
    const hype = mode === 'fight' && (slow > 0 || g.phase === 'ko'); // penonton robot kecil
    for (const k of crowd) { const X = nx + k.x * s, b = Math.abs(Math.sin(T * (hype ? 0.22 : 0.05) + k.p)) * (hype ? 20 : 4), Y = floorY - (k.h + b) * s; c.fillStyle = '#23254a'; c.beginPath(); c.roundRect(X, Y, k.w * s, (k.h + 30) * s, (k.t === 1 ? 16 : 7) * s); c.fill(); if (k.t === 0) c.fillRect(X + (k.w / 2 - 2) * s, Y - 11 * s, 4 * s, 12 * s); c.fillStyle = k.c; c.fillRect(X + k.w * 0.25 * s, Y + 10 * s, 5 * s, 6 * s); c.fillRect(X + k.w * 0.6 * s, Y + 10 * s, 5 * s, 6 * s); }
    const gr = c.createLinearGradient(0, floorY, 0, VH); gr.addColorStop(0, '#8d6a63'); gr.addColorStop(0.14, '#6b4f5c'); gr.addColorStop(1, '#2a2444'); c.fillStyle = gr; c.fillRect(0, floorY - 6 * s, VW, VH); c.fillStyle = '#d9a07a'; c.fillRect(0, floorY - 6 * s, VW, 3 * s);
    for (let i = 0; i < 13; i++) { const X = VW / 2 + (i * 107 - 60 - cx) * s, Y = floorY + (13 + (i * 53) % 74) * s; c.fillStyle = i % 3 ? '#4a3a5233' : '#ffffff14'; c.beginPath(); c.ellipse(X, Y, (24 + (i * 31) % 40) * s, 5 * s, 0, 0, 7); c.fill(); }
    for (const e of [CR.WALL - 62, W - CR.WALL + 62]) { const X = VW / 2 + (e - cx) * s; for (let i = 0; i < 3; i++) { c.fillStyle = '#262342'; c.beginPath(); c.ellipse(X, floorY - (4 + i * 21) * s, 31 * s, 14 * s, 0, 0, 7); c.fill(); c.lineWidth = 4 * s; c.strokeStyle = i === 1 ? '#ffc83d' : '#ef4a5b'; c.stroke(); } }
  }

  /* ---------- Lukis ---------- */
  const F = s => `400 ${s}px "Lilita One",system-ui,sans-serif`;
  function label(t, x, y, s, col) { c.font = F(s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(4, s * 0.24); c.strokeStyle = '#1b1726'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }
  function mood(f) { return f.hp <= 0 ? 'ko' : f.st === 'win' ? 'win' : f.st === 'dizzy' ? 'dizzy' : ['hurt', 'air', 'down'].includes(f.st) ? 'hurt' : f.st === 'atk' || f.hp < f.max * 0.3 ? 'mad' : ''; }
  function drawBot(f, v, face, i) {
    c.save(); c.translate(f.x, -f.y); c.fillStyle = '#1b172655'; c.beginPath(); c.ellipse(0, f.y + 3, 54 - Math.min(26, f.y * 0.12), 9, 0, 0, 7); c.fill(); c.scale(face * (1 + v.sq * 0.7), 1 - v.sq * 0.6); c.translate(0, v.dy - 75); c.rotate(v.rot); c.translate(0, 75);
    BOT.draw(c, f.bot, v, T, { mood: mood(f), on: k => k === 'badan' || !f.p || f.p[k].on, disc: f.disc, look: k => f.p && f.p[k] && f.p[k].on && f.p[k].loose ? { dx: Math.sin(T * 1.7) * 2.4, dy: Math.cos(T * 2.3) * 2 } : null }); c.restore();
    if (f.p) for (const k in f.p) if (f.p[k].on && f.p[k].loose && Math.random() < 0.07) { const [x, y] = spot(f, k); spark(x, y, 2, '#ffe48a', 4); } if (f.hp > 0 && f.hp < f.max * 0.3 && T % 9 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y + 110, vx: 0, vy: 2, l: 0.6, d: 0.014, r: 9, col: '#4b4766', k: 1 });
  }
  const spot = (f, k) => { const lg = f.p.kaki.on ? 0 : 38, [x, y] = { kepala: [6, 158], tangan: [8, 98], badan: [2, 100], senjata: [62, 102], kaki: [0, 26] }[k]; if (f.st === 'down' || f.st === 'air') return [f.x, f.y + 45]; return [f.x + f.face * x, f.y + Math.max(20, y - lg)]; };
  function reticle() { const f = g.f[0], o = g.f[1]; if (g.phase !== 'fight' || o.st === 'down') return; const [x, y] = spot(o, f.tgt), l = f.tgt !== 'badan' && o.p[f.tgt].loose, r = (f.tgt === 'badan' ? 31 : 28) + Math.sin(T * (l ? 0.5 : 0.12)) * (l ? 6 : 2.5); c.save(); c.translate(x, -y); c.rotate(l ? T * 0.08 : 0.785); c.lineCap = 'round'; for (const [w, col] of [[9, '#1b1726'], [4.6, l ? '#ff5a4d' : '#ffc83d']]) { c.lineWidth = w; c.strokeStyle = col; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * 1.571 - 0.42, i * 1.571 + 0.42); c.stroke(); } } c.restore(); }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const jx = (Math.random() - 0.5) * shake, jy = (Math.random() - 0.5) * shake;
    if (mode !== 'fight') { // menu: robot kau berdiri depan bengkel
      const r = $('stage').getBoundingClientRect(), s = baseS(); if (mode === 'menu' && r.height) floorY = r.bottom - 14; arena(W / 2, s); if (mode !== 'menu' || !vis[0] || !r.height) return; const z = Math.min(r.height / 215, 1.75), f = menuBot; f.bot = me(); c.save(); c.translate(VW / 2 - 12 * z, floorY); c.scale(z, z); c.translate(-f.x, 0); drawBot(f, vis[0], 1, 0); c.restore(); return;
    }
    const s = cam.s * (1 + cam.z * 0.14); c.save(); c.translate(jx, jy); arena(cam.x, s); c.translate(VW / 2, floorY); c.scale(s, s); c.translate(-cam.x, 0);
    for (const p of fly) { c.save(); c.translate(p.x, -p.y); c.rotate(p.a); c.scale(p.face * 0.85, 0.85); BOT.part(c, p.k, p.s, T); c.restore(); }
    const ord = g.f[0].st === 'atk' ? [1, 0] : [0, 1]; for (const i of ord) drawBot(g.f[i], vis[i], g.f[i].face, i);
    for (const p of g.pr) { c.save(); c.translate(p.x, -p.y); BOT.disc(c, T * 3); c.restore(); }
    if (pullT > 0) { const a = g.f[pullI], b = g.f[1 - pullI], n = a.face; c.save(); c.globalAlpha = pullT / 14; c.strokeStyle = '#6fd8ff'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { const d = 50 + ((i * 62 - T * 9) % 370 + 370) % 370; c.beginPath(); c.arc(a.x + n * d, -115, 14 + d * 0.1, n > 0 ? -1.1 : 2.04, n > 0 ? 1.1 : 4.24); c.stroke(); } c.restore(); }
    reticle();
    for (const r of rings) { c.globalAlpha = clamp(r.l, 0, 1); if (r.star) { c.fillStyle = r.col; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + r.x, q = (i % 2 ? 0.42 : 1) * r.star * r.l * 1.3; c.lineTo(r.x + Math.cos(a) * q, -r.y + Math.sin(a) * q); } c.fill(); } c.strokeStyle = r.col; c.lineWidth = 8 * r.l + 1; c.beginPath(); c.ellipse(r.x, -r.y, r.r, r.r * (r.f ? 0.2 : 1), 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (const p of parts) { c.globalAlpha = clamp(p.l, 0, 1); c.fillStyle = p.col; if (p.k === 2) { c.save(); c.translate(p.x, -p.y); c.rotate(p.a); c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.strokeStyle = '#1b1726'; c.lineWidth = 2.4; c.strokeRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.restore(); } else { c.beginPath(); c.arc(p.x, -p.y, p.r * (p.k ? 1.4 - p.l * 0.5 : p.l), 0, 7); c.fill(); } } c.globalAlpha = 1;
    for (const t of texts) { c.globalAlpha = clamp(t.l * 2, 0, 1); label(t.t, t.x, -t.y, t.s, t.col); } c.globalAlpha = 1; c.restore();
    if (!g.f[0].p.kepala.on && g.phase === 'fight') { c.fillStyle = '#0b0a1838'; for (let y = T % 6; y < VH; y += 6) c.fillRect(0, y, VW, 2); } // kepala hilang: skrin kabur
    if (flash > 0) { c.fillStyle = `rgba(255,246,220,${flash})`; c.fillRect(0, 0, VW, VH); }
    if (banner) { const k = banner.m - banner.n, z = k < 9 ? 1.25 - k * 0.028 : 1; c.globalAlpha = clamp(banner.n / 12, 0, 1); let fs = Math.min(port ? 50 : 58, VW / 8); c.font = F(fs); const w = c.measureText(banner.t).width; if (w > VW * 0.9) fs *= VW * 0.9 / w; label(banner.t, VW / 2, Math.max(port ? 200 : 135, floorY - 265 * cam.s), fs * z, banner.col); c.globalAlpha = 1; }
  }
  const menuBot = { x: 0, y: 0, st: 'idle', t: 0, hp: 1, max: 1, face: 1 };
  function tick() { // satu langkah 60Hz
    T++; if (mode === 'menu') { menuBot.bot = me(); menuBot.st = T % 420 > 340 ? 'win' : 'idle'; pose(menuBot, vis[0], T); return; } if (mode !== 'fight' || paused) return;
    if (slow > 0) { slow--; rate = 0.35; } else rate = 1; const a = auto ? auto.think(g, 0) : read(); g.step([a, ai.think(g, 1)]); if (g.phase === 'ko' && g.pt > 60) { const w = g.f[g.winner]; if (w.y <= 0) w.st = 'win'; }
    events(); if (mode !== 'fight') return; g.f.forEach((f, i) => { f.off = i * 2; if (!(g.stop > 0) || f.st === 'atk') pose(f, vis[i], T); else { vis[i].sq *= 0.9; } });
    const step = p => { p.x += p.vx; p.y += p.vy; if (p.k !== 1) p.vy -= 0.55; p.l -= p.d; if (p.k === 2) { p.a += p.va; if (p.y < 5) { p.y = 5; p.vy *= -0.4; p.vx *= 0.6; p.va *= 0.5; } } return p.l > 0; }; parts = parts.filter(step); rings = rings.filter(r => (r.r += r.v, (r.l -= 0.055) > 0)); texts = texts.filter(t => (t.y += 0.75, (t.l -= 0.022) > 0));
    for (const p of fly) { p.x += p.vx; p.y += p.vy; p.vy -= 0.6; p.a += p.va; if (p.y < 26) { p.y = 26; if (p.vy < -3) SFX.thud(); p.vy *= -0.42; p.vx *= 0.62; p.va *= 0.5; if (Math.abs(p.vy) < 1) p.vy = 0; } p.x = clamp(p.x, 70, W - 70); }
    shake *= 0.86; if (shake < 0.4) shake = 0; flash = Math.max(0, flash - (slow ? 0.15 : 0.06)); if (pullT > 0) pullT--; if (banner && --banner.n <= 0) banner = null; if (!slow) cam.z *= 0.92;
    const half = VW / 2 / cam.s, mid = (g.f[0].x + g.f[1].x) / 2, tx = half * 2 > W + 100 + (port ? 0 : 340) ? W / 2 : clamp(mid, half - (port ? 60 : 230), W - half + (port ? 60 : 230)); cam.x += (tx - cam.x) * 0.13; const gap = Math.abs(g.f[0].x - g.f[1].x) + 250; cam.s += (Math.min(baseS(), VW / gap) - cam.s) * 0.08; hudUp();
  }
  function frame(t) { const d = Math.min(50, t - last || 16); last = t; acc += d * rate; let n = 0; while (acc >= 16.6 && n++ < 4) { acc -= 16.667; tick(); } if (acc > 50) acc = 0; draw(); if (mus) mus.tick(paused || document.hidden ? null : mode === 'fight' ? g.phase === 'ko' ? null : 'fight' : 'menu'); requestAnimationFrame(frame); }
  resize(); scenery(); if (document.fonts) document.fonts.load('400 29px "Lilita One"').then(scenery).catch(() => {}); addEventListener('pointerdown', audio, { once: true }); show(null); $('rec').textContent = ''; const boot = () => { $('load').remove(); toMenu(); requestAnimationFrame(frame); }; BOT.ready.then(boot, () => { $('load').textContent = 'Gambar robot tak dapat dimuat. Semak internet, lepas tu buka semula.'; });
  window.CRG = { get g() { return g; }, get S() { return S; }, get mode() { return mode; }, get vis() { return vis; }, set auto(v) { auto = v; } }; // auto: untuk ujian, AI pegang robot kau
})();
