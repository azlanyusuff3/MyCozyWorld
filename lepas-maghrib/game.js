/* Lepas Maghrib - skrin, sentuhan dan bunyi. Peraturan: core.js. Dunia 3D: dunia.js. */
import { Dunia, V } from './dunia.js';
const L = window.LM, $ = i => document.getElementById(i), KEY = 'mycozyworld_lepas_maghrib_v2'; let S, N = null, jeda = false, senyap = false, diam = 0;
try { S = JSON.parse(localStorage.getItem(KEY)); senyap = localStorage.getItem(KEY + '_senyap') === '1'; } catch (e) { } if (!S || S.v !== 2) S = L.baru();
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
let D; try { D = new Dunia($('dunia')); } catch (e) { console.error(e); $('rumah').innerHTML = '<div class="kad">Browser ini tak dapat buka 3D. Cuba Chrome atau Safari terbaru.</div>'; throw e; }

let ac, hj = null; const audio = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; };
function nada(f, d, j, v, w, ke) { if (senyap || !audio()) return; const t = ac.currentTime + (w || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = j || 'sine'; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + d); g.gain.setValueAtTime(v || .1, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
function desis(d, f, v, ulang) { if (senyap || !audio()) return null; const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (ulang ? 1 : 1 - i / c.length); const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = !!ulang; l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; s.connect(l).connect(g).connect(ac.destination); s.start(); return s; }
const B = { tuang: () => desis(.55, 3200, .13), inti: () => [520, 640, 780].forEach((f, i) => nada(f, .06, 'triangle', .09, i * .045)), masak: () => { nada(880, .12, 'sine', .1); nada(1175, .16, 'sine', .1, .09); }, duit: c => { nada(1100 + c * 60, .09, 'square', .035); nada(1500 + c * 60, .18, 'square', .035, .07); }, lipat: () => nada(300, .16, 'triangle', .14, 0, 720), lari: () => nada(420, .35, 'triangle', .11, 0, 150), hangus: () => desis(.4, 900, .16), laung: () => [392, 494, 587, 494].forEach((f, i) => nada(f, .17, 'sawtooth', .05, i * .13)), guruh: () => desis(1.3, 110, .8), menang: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, .25, 'triangle', .12, i * .11)), tap: () => nada(420, .06, 'triangle', .1) };
const hujanB = on => { if (hj) { try { hj.stop(); } catch (e) { } hj = null; } if (on) hj = desis(2, 1500, .07, true); };
let tb; const berita = (s, ms) => { const e = $('berita'); e.textContent = s; e.classList.add('on'); clearTimeout(tb); tb = setTimeout(() => e.classList.remove('on'), ms || 2200); };
const lapis = (h, jernih) => { $('lapis').innerHTML = `<div class="kad">${h}</div>`; $('lapis').className = jernih ? 'jernih' : ''; }, tutupL = () => $('lapis').className = 'sorok', tunjuk = (id, ya) => $(id).classList.toggle('sorok', !ya);
/* gambar order: sama macam apam dalam kuali */
const gambar = j => { const w = j === 'campur' ? ['#8e4d22', '#ffd21f'] : j === 'jagung' ? ['#ffd21f'] : ['#8e4d22']; let t = ''; for (let i = 0; i < 17; i++) { const q = i * 2.4, r = Math.sqrt((i + .5) / 17) * 25; t += `<circle cx="${(36 + Math.cos(q) * r).toFixed(1)}" cy="${(33 + Math.sin(q) * r * .86).toFixed(1)}" r="4.9" fill="${w[i % w.length]}" stroke="#4a2414" stroke-width="1.5"/>`; } return `<svg viewBox="0 0 72 68" role="img" aria-label="${j}"><ellipse cx="36" cy="37" rx="33" ry="28.5" fill="#b9702a" stroke="#4a2414" stroke-width="3"/><ellipse cx="36" cy="33" rx="33" ry="28.5" fill="#f0ae50" stroke="#4a2414" stroke-width="3"/>${t}</svg>`; };

function rumah() {
  N = null; hujanB(false); D.sedia(S, L.JADUAL[(S.hari - 1) % 7]); D.arah('rumah'); tunjuk('hud'); tunjuk('masa'); tunjuk('aksi'); tunjuk('tangan'); $('buih').innerHTML = ''; tunjuk('rumah', true); const h = L.HARI[(S.hari - 1) % 7], boleh = Object.keys(L.UPGRADE).some(k => !S.up[k] && S.duit >= L.UPGRADE[k].harga);
  $('rumah').innerHTML = `<div class="atas"><a href="../">‹ Games</a><button type="button" data-a="senyap" aria-label="Bunyi">${senyap ? '🔇' : '🔊'}</button></div><h1>Lepas<br>Maghrib<small>${h} malam · ${L.TAPAK[L.JADUAL[(S.hari - 1) % 7]]}</small></h1><div class="bw"><div class="r"><span>🌙 Malam ${S.hari}</span><span>💰 RM${S.duit}</span><span>⭐ ${S.bintang}</span></div><button class="btn besar" type="button" data-a="mula">BUKA GERAI</button>${S.hari > 1 ? `<button class="btn" type="button" data-a="kedai">Upgrade gerai${boleh ? ' 🔴' : ''}</button>` : ''}</div>`;
}
const IK = { kuali: '🍳', api: '🔥', lampu: '💡', kerusi: '🪑', kanopi: '⛱️', van: '🚐' };
const kedai = () => lapis(`<h2>Upgrade gerai</h2><p>Duit bank: <b>RM${S.duit}</b></p><div class="up">${Object.entries(L.UPGRADE).map(([k, u]) => `<button type="button" data-a="beli" data-v="${k}" class="${S.up[k] ? 'ada' : ''}" ${S.up[k] || S.duit < u.harga ? 'disabled' : ''}><span>${IK[k]}</span><div>${u.nama}<small>${u.info}</small></div><b class="h">${S.up[k] ? 'Ada' : 'RM' + u.harga}</b></button>`).join('')}</div><button class="btn" type="button" data-a="rumah">Siap</button>`);

function mula() {
  audio(); tunjuk('rumah'); tutupL(); N = L.buka(S); jeda = false; diam = 0; D.sedia(S, N.tapak); D.arah('niaga'); tunjuk('hud', true); tunjuk('masa', true); $('buih').innerHTML = [0, 1, 2].map(() => '<div class="pes sorok"></div>').join(''); [...$('sasar').querySelectorAll('span')].forEach((e, i) => { e.className = ''; e.style.left = N.sasar[i] / N.sasar[2] * 96 + '%'; });
  const b = L.BARU[S.hari]; if (b) { jeda = true; lapis(`<h2>${b[0]}</h2>${S.hari === 2 ? gambar('jagung').replace('<svg', '<svg style="width:150px;margin:auto"') : S.hari === 4 ? gambar('campur').replace('<svg', '<svg style="width:150px;margin:auto"') : ''}<p>${b[1]}</p><button class="btn besar" type="button" data-a="sambung">Jom</button>`); }
}
const elP = i => $('buih').children[i];
function peristiwa() {
  for (const e of N.ev.splice(0)) {
    if (e.k === 'datang') { if (!N.orang[e.i]) continue; D.datang(e.i, N.orang[e.i].rupa); const p = elP(e.i); p.dataset.k = ''; }
    else if (e.k === 'hidang') { B.lipat(); D.terbang(e.dari, e.i, e.j); }
    else if (e.k === 'bayar') { D.lepas(e.i, true); setTimeout(() => { if (!N) return; B.duit(e.combo); duit(e); }, 330); if (e.combo === 4) berita('Laju! 4 lagi jadi VIRAL!'); }
    else if (e.k === 'lari') { D.lepas(e.i, false); B.lari(); berita(e.sebab === 'tawar' ? 'Dia merajuk, terus blah!' : 'Alamak, dia dah penat tunggu!'); }
    else if (e.k === 'masak') B.masak(); else if (e.k === 'hangus') { B.hangus(); berita('Hangus! Tap untuk buang.'); }
    else if (e.k === 'viral') { B.menang(); berita('GERAI VIRAL! Duit x2!', 3500); } else if (e.k === 'mendung') { B.guruh(); if (S.up.kanopi) berita('Hujan nak turun. Kanopi dah buka!'); } else if (e.k === 'hujan') hujanB(true); else if (e.k === 'reda') { hujanB(false); berita('Hujan dah berhenti!'); } else if (e.k === 'promo') { B.laung(); berita('Gerai sebelah tarik orang!'); }
  }
}
function duit(e) { const d = document.createElement('div'), [x, y] = D.skrin(D.slot(e.i).add(V(0, 1.35, 0))); d.className = 'wang'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = `+RM${e.n}${e.laju ? '<small>Laju!</small>' : ''}`; $('buih').append(d); setTimeout(() => d.remove(), 1000); }
function hud() {
  const t = 'RM' + N.kutip; if ($('duit').textContent !== t) $('duit').textContent = t; $('sasar').firstChild.style.width = Math.min(100, N.kutip / N.sasar[2] * 96) + '%'; const b = L.bintang(N); [...$('sasar').querySelectorAll('span')].forEach((e, i) => { if (i < b && !e.className) { e.className = 'on'; B.masak(); } }); $('masa').firstChild.style.width = 100 - N.t / L.MALAM * 100 + '%';
  N.orang.forEach((o, i) => { const p = elP(i); p.classList.toggle('sorok', !o); if (!o) return; const k = [o.id, o.qty - o.dapat, !!o.tawar, o.kurang].join(); if (p.dataset.k !== k) { p.dataset.k = k; p.innerHTML = `<div class="k">${gambar(o.jenis)}${o.qty - o.dapat > 1 ? `<span class="n">x${o.qty - o.dapat}</span>` : ''}<div class="s"><i></i></div></div>${o.tawar ? `<div class="tw">${o.masam ? '😠' : '😊'} Kurang RM1?<div><button type="button" data-t="1" data-i="${i}" aria-label="Boleh">👍</button><button type="button" data-t="0" data-i="${i}" aria-label="Tak boleh">👎</button></div></div>` : ''}`; } const h = o.sabar / o.maks, s = p.querySelector('.s'); s.className = 's' + (h < .28 ? ' c' : h < .55 ? ' b' : ''); s.firstChild.style.width = h * 100 + '%'; const g = D.orangs[i]; if (g) { const [x, y] = D.skrin(V(g.position.x, 1.95, g.position.z)); p.style.transform = `translate(${Math.max(46, Math.min(innerWidth - 46, x))}px,${Math.max(innerHeight < 500 ? 168 : 250, y)}px) translateY(-88px)`; } });
  const a = N.langit !== 'cerah' && !L.lindung(N) ? 'tarik' : N.promo > 0 ? 'laung' : ''; tunjuk('aksi', !!a); $('aksi').dataset.a2 = a; const tx = a === 'tarik' ? `TARIK KANOPI! ${L.PERLU - N.tarik}` : 'LAUNG! 📢'; if (a && $('aksi').textContent !== tx) $('aksi').textContent = tx;
  const p = a ? null : L.petunjuk(N), ada = p && (S.hari === 1 ? N.jual < 6 || diam > 2.5 : S.hari < 5 ? N.jual < 1 || diam > 3 : diam > 5); tunjuk('tangan', !!ada); if (ada) { const q = p.apa === 'kuali' ? D.kuali[p.i].position.clone() : D.inti[p.inti].position.clone().add(V(0, .2, 0)), [x, y] = D.skrin(q); $('tangan').style.left = x + 'px'; $('tangan').style.top = y + 'px'; }
}
/* sentuhan: pilih benda paling dekat dengan jari, jadi tak perlu tepat */
function sentuh(x, y) {
  const c = []; N.kuali.forEach((_, i) => c.push(['kuali', i, D.skrin(D.kuali[i].position.clone())])); c.push(['inti', 'kacang', D.skrin(D.inti.kacang.position.clone().add(V(0, .15, 0)))]); if (S.hari > 1) c.push(['inti', 'jagung', D.skrin(D.inti.jagung.position.clone().add(V(0, .15, 0)))]);
  const a = D.skrin(V(0, 1, 1.62)), b = D.skrin(V(1.02, 1, 1.62)), had = (b[0] - a[0]) * .85; let m = null, md = had; for (const q of c) { const d = Math.hypot(q[2][0] - x, q[2][1] - y); if (d < md) { md = d; m = q; } } if (!m) return; diam = 0;
  if (m[0] === 'kuali') { const r = L.tapKuali(S, N, m[1]); D.ketip(D.kuali[m[1]]); if (r === 'tuang') B.tuang(); else if (r === 'buang') B.hangus(); else if (r === 'inti') { B.tap(); berita(S.hari > 1 ? 'Pilih inti ikut gambar order' : 'Letak kacang dulu'); } else if (r === 'tunggu') B.tap(); else if (r === 'simpan') { B.lipat(); berita('Simpan dulu, nanti ada yang nak'); } else if (r === 'penuh') { B.tap(); berita('Tunggu pelanggan seterusnya'); } }
  else { const i = L.tapInti(N, m[1]); D.ketip(D.inti[m[1]]); if (i >= 0) { B.inti(); D.tabur(m[1], i); } else { B.tap(); berita('Tap kuali kosong dulu'); } }
}
$('dunia').addEventListener('pointerdown', e => { if (N && !N.tamat && !jeda) sentuh(e.clientX, e.clientY); });
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || !N || N.tamat || jeda) return;
  if (b.dataset.t) { const r = L.tawar(N, +b.dataset.i, b.dataset.t === '1'); B.tap(); if (r === 'akur') berita('Dia ok je bayar harga biasa!'); diam = 0; } else if (b.id === 'aksi') { if (b.dataset.a2 === 'tarik') { L.tarik(N); nada(260 + N.tarik * 70, .09, 'triangle', .14); if (L.lindung(N)) berita('Kanopi siap!'); } else if (L.laung(N)) { B.laung(); berita('"Apam balik panas-panas!"'); } }
});
function rehat() { if (!N || N.tamat || jeda) return; jeda = true; hujanB(false); lapis('<h2>Rehat kejap</h2><button class="btn besar" type="button" data-a="sambung">SAMBUNG</button><button class="btn" type="button" data-a="rumah">Balik menu</button>'); }
document.addEventListener('visibilitychange', () => { if (document.hidden) rehat(); }); addEventListener('contextmenu', e => e.preventDefault());

let hasil; function habis() {
  peristiwa(); hujanB(false); const m = N; hasil = { ...L.tutup(S, N), kutip: m.kutip, jual: m.jual, asal: S.duit - m.kutip }; simpan(); N = null; for (const i of ['hud', 'masa', 'aksi', 'tangan']) tunjuk(i); $('buih').innerHTML = ''; if (hasil.b) B.menang();
  lapis(`<h2>${hasil.rekod ? 'Rekod baru!' : hasil.b === 3 ? 'Habis licin!' : hasil.b ? 'Gerai tutup!' : 'Esok cuba lagi!'}</h2><div class="bt">${[1, 2, 3].map(i => `<i class="${i <= hasil.b ? 'on' : ''}">⭐</i>`).join('')}</div><div class="jml">RM${hasil.kutip}</div><p>${hasil.jual} apam terjual</p><button class="btn besar" type="button" data-a="${hasil.kutip ? 'atm' : 'rumah'}">${hasil.kutip ? 'PERGI ATM' : 'BALIK'}</button>`);
}
function atm() { D.arah('atm'); lapis(`<h2>Bank Tabung Ayam</h2><p>Baki</p><div class="jml" id="baki">RM${hasil.asal}</div><button class="btn besar" type="button" data-a="masuk">MASUKKAN RM${hasil.kutip}</button>`, true); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (a !== 'masuk') B.tap();
  if (a === 'mula') mula(); else if (a === 'kedai') kedai(); else if (a === 'rumah') { tutupL(); rumah(); } else if (a === 'sambung') { tutupL(); jeda = false; if (N && N.langit === 'hujan') hujanB(true); }
  else if (a === 'beli') { if (L.beli(S, b.dataset.v)) { simpan(); B.menang(); D.sedia(S, L.JADUAL[(S.hari - 1) % 7]); } kedai(); } else if (a === 'senyap') { senyap = !senyap; try { localStorage.setItem(KEY + '_senyap', senyap ? '1' : '0'); } catch (x) { } rumah(); }
  else if (a === 'atm') atm(); else if (a === 'masuk') { b.style.visibility = 'hidden'; D.masukNota(t => { $('baki').textContent = 'RM' + Math.round(hasil.asal + hasil.kutip * t); nada(700 + t * 700, .08, 'square', .035); if (t >= 1) { B.menang(); b.textContent = 'BALIK RUMAH'; b.dataset.a = 'rumah'; b.style.visibility = ''; } }); }
});
$('jeda').onclick = rehat; addEventListener('resize', () => { D.ubahSaiz(); if (N) D.arah('niaga'); });
let dulu = performance.now(); function gelung(t) { requestAnimationFrame(gelung); const dt = Math.min(.1, Math.max(0, (t - dulu) / 1000)); dulu = t; if (N && !jeda) { diam += dt; for (let a = dt; a > 0 && !N.tamat; a -= .05) L.step(S, N, Math.min(a, .05)); peristiwa(); D.segerak(N, L, dt); hud(); if (N.tamat) habis(); } D.lukis(N && jeda ? 0 : dt); }
window.LMUI = { D, get S() { return S; }, get N() { return N; }, sentuh, rumah }; rumah(); requestAnimationFrame(gelung);
