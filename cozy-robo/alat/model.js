/* Cozy Robo — model 3D setiap part (cara sama macam Gempur: alat/m3d/kit.js). Dirender oleh render.py ke atlas.webp.
   Unit = unit dunia game (robot lebih kurang 170 tinggi). Robot hadap +x, y atas, +z = sisi dekat kamera.
   Anggota tergantung: sendi di (0,0,0), menghala ke bawah (-y). Asal gambar = sendi. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const PI = Math.PI, YAW = 0.70, EL = 0.10, SS = 6, U = 1 / 100;
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
const S = new T.Scene(); S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const mk = (c, i) => { const l = new T.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .006; Object.assign(l.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .1, far: 20 }); S.add(l); return l; };
const sun = mk(0xfff0d6, 3.5), sky = mk(0xdfe8f4, 1.7), rim = mk(0x9fb8ff, 1.5);
// cat: variasi halus, calar di tepi, kotor sikit di celah. w = tahap lusuh, rust = karat
const M = (c, r, m, k = {}) => {
  const o = new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: k.env ?? .55, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); if (k.em) { o.emissive = new T.Color(c); o.emissiveIntensity = k.em; }
  o.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vQ;varying vec3 vNo;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}`).replace('#include <color_fragment>', `#include <color_fragment>
{float a=fb(vQ*8.+20.),b=fb(vQ*34.+40.),st=fb(vec3(vQ.x*60.,vQ.y*8.,vQ.z*60.)+60.);float W=${(k.w ?? .5).toFixed(2)};
diffuseColor.rgb*=.9+.2*a;diffuseColor.rgb*=.95+.1*b;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.05,.03),W*.45*smoothstep(.56,.74,st)*(1.-abs(vNo.y)));
float ch=smoothstep(.7,.74,fb(vQ*52.+90.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.44),ch*.55*W);
${k.rust ? 'float ru=smoothstep(.46,.62,fb(vQ*13.+11.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.105,.04)*(.7+.7*b),ru*.75);' : ''}}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=.85+.35*fb(vQ*30.);');
  }; o.customProgramCacheKey = () => JSON.stringify(k); return o;
};
const m = {
  dk: M(0x2c2f3b, .55, .55), dk2: M(0x474c5e, .5, .6), st: M(0xb9c0cb, .3, .85, { env: 1 }), rub: M(0x1d1c22, .9, 0, { w: .2 }), blk: M(0x08090d, .85, 0, { w: 0 }), gl: M(0x0b1020, .08, .4, { w: 0, env: 1.5 }), cu: M(0xf08a3c, .34, .45, { env: 1, w: .1 }), gold: M(0xffc23c, .3, .45, { env: 1, w: .1 }), haz: M(0x23222a, .6, .1),
  a0: M(0xa9634a, .7, .25, { rust: 1, w: 1 }), a1: M(0x7f8288, .55, .6, { rust: 1, w: 1 }), a2: M(0xc9b48c, .7, .1, { w: 1 }), aL: M(0xffc24a, .4, 0, { em: 1.6, w: 0 }),
  g0: M(0xffa400, .38, .12), g1: M(0xd45f10, .42, .15), g2: M(0xf1ece0, .5, .1), gL: M(0xff6a1a, .4, 0, { em: 1.7, w: 0 }),
  s0: M(0x14ad84, .32, .1), s1: M(0x0b6a66, .4, .15), s2: M(0xfff1d0, .42, .05), s3: M(0xff5240, .45, .02, { w: .25 }), sL: M(0x9dff4a, .4, 0, { em: 1.4, w: 0 }),
  m0: M(0xe3202f, .3, .15), m1: M(0x8c1230, .38, .2), m2: M(0xeef2fa, .32, .1), m3: M(0x5d6f9c, .4, .5), mL: M(0x45ccff, .4, 0, { em: 1.7, w: 0 }),
};
let P = {}; const E3 = (x, y, z) => new T.Euler(x, y, z);
function go(mt, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { let q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(E3(rx, ry, rz)), new T.Vector3(1, 1, 1))); q.scale(U, U, U); q.computeBoundingBox(); for (const a in q.attributes) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a); if (cur) q.applyMatrix4(cur); (P[mt] ??= []).push(q); }
let cur = null; const di = (x, y, z, rx, ry, rz, fn) => { const o = cur, n = new T.Matrix4().compose(new T.Vector3(x * U, y * U, z * U), new T.Quaternion().setFromEuler(E3(rx, ry, rz)), new T.Vector3(1, 1, 1)); cur = o ? o.clone().multiply(n) : n; fn(); cur = o; };
const bx = (k, w, h, d, x, y, z, r = 2, rz = 0, ry = 0, rx = 0) => go(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), x, y, z, rx, ry, rz);
const cy = (k, a, b, h, x, y, z, ax = 'y', s = 28) => go(k, new T.CylinderGeometry(a, b, h, s), x, y, z, ax === 'z' ? PI / 2 : 0, 0, ax === 'x' ? -PI / 2 : 0);
const to = (k, r, t, x, y, z, ax = 'y', sx = 1, sz = 1) => { const g = new T.TorusGeometry(r, t, 10, 40); g.rotateX(PI / 2); g.scale(sx, 1, sz); go(k, g, x, y, z, ax === 'z' ? PI / 2 : 0, 0, ax === 'x' ? -PI / 2 : 0); };
const sp = (k, r, x, y, z, sx = 1, sy = 1, sz = 1, t0 = 0, t1 = PI) => { const g = new T.SphereGeometry(r, 36, 22, 0, PI * 2, t0, t1 - t0); g.scale(sx, sy, sz); go(k, g, x, y, z); };
const la = (k, p, x = 0, y = 0, z = 0, sx = 1, sz = 1, rx = 0, rz = 0) => { if (p[0][1] > p[p.length - 1][1]) p = p.slice().reverse(); const g = new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 40); g.scale(sx, 1, sz); go(k, g, x, y, z, rx, 0, rz); };
const shp = p => { const s = new T.Shape(); p.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); return s; };
const ex = (k, p, w, z = 0, b = 2, x = 0, y = 0) => go(k, new T.ExtrudeGeometry(shp(p), { depth: Math.max(.1, w - 2 * b), bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 3 }), x, y, z - w / 2 + b);
const lb = (k, a, b, r1, r2 = r1, s = 14) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), q = new T.CylinderGeometry(r2, r1, d.length(), s); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); const c = A.add(B).multiplyScalar(.5); go(k, q, c.x, c.y, c.z); };
const tu = (k, pts, r) => go(k, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, r, 10));
const bo = (x, y, z, ax = 'z', r = 1.5) => { cy('dk', r * 1.25, r * 1.25, .8, x, y, z, ax, 14); cy('st', r, r, 1.8, x, y, z, ax, 6); };
const spr = (k, r, t, h, n, x = 0, y = 0, z = 0) => { const pts = []; for (let i = 0; i <= n * 18; i++) { const a = i / 18 * PI * 2; pts.push(new T.Vector3(Math.cos(a) * r, -h * i / (n * 18), Math.sin(a) * r)); } go(k, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 22, t, 9), x, y, z); };
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
function fin() { const g = new T.Group(), E = []; for (const k in P) { const e = new T.Mesh(mergeGeometries(P[k]), m[k]); e.castShadow = e.receiveShadow = true; g.add(e); if (!/L$|rub/.test(k)) for (const a of P[k]) E.push(new T.EdgesGeometry(a, 40)); } if (E.length) g.add(new T.LineSegments(mergeGeometries(E), new T.LineBasicMaterial({ color: 0x0c0a14, transparent: true, opacity: .5 }))); return g; }
// sendi bulat dengan penutup dan skru
const sendi = (r, y = 0, k = 'dk') => { sp(k, r, 0, y, 0); cy('st', r * .62, r * .62, r * 1.9, 0, y, 0, 'z'); cy('dk', r * .4, r * .4, r * 2.05, 0, y, 0, 'z', 6); };
const piston = (a, b, r) => { const q = a.map((v, i) => v + (b[i] - v) * .55); lb('dk2', a, q, r); lb('st', q, b, r * .6); };
const visor = (x, y, w, h, d, r = 6) => bx('gl', d, h, w, x, y, 0, r);

/* ===================== KEPALA (leher di 0,0,0) ===================== */
const leher = () => { cy('dk', 7, 8, 12, 0, 1, 0); for (const y of [-2, 2, 6]) to('dk2', 7.6, 1.3, 0, y, 0); };
const KEPALA = {
  asas() { leher(); la('a1', [[0, 55], [9, 54], [18, 49], [23, 41], [25, 31], [25, 26]], 0, 0, 0, 1.04, .98); la('a0', [[25, 27], [27.5, 26.5], [28, 24], [27.5, 21], [25, 20.5]], 0, 0, 0, 1.04, .98); // topi periuk + bibir
    la('a1', [[25, 21], [24.5, 14], [21, 9], [13, 7], [0, 7]], -1, 0, 0, 1, .95); visor(14, 21, 39, 15, 24, 7); bx('a0', 9, 7, 30, 20, 9, 0, 3); for (const z of [-9, -3, 3, 9]) bx('blk', 2, 4.4, 2.6, 24.4, 9, z, .8);
    for (const s of [1, -1]) { cy('dk2', 9, 9, 7, -2, 24, s * 25, 'z'); cy('a0', 7, 7.6, 5, -2, 24, s * 29, 'z'); bo(-2, 24, s * 32, 'z', 2.4); for (let i = 0; i < 6; i++) { const a = i * PI / 3; bo(-2 + Math.cos(a) * 5.2, 24 + Math.sin(a) * 5.2, s * 31.4, 'z', .8); } }
    lb('st', [-4, 26, 29], [-9, 60, 31], 1.1); sp('aL', 3.2, -9, 62, 31); ex('a2', [[-13, 40], [3, 43], [2, 33], [-14, 31]], 3, 24, .8); for (const q of [[-11, 38], [0, 40], [-1, 35], [-12, 33]]) bo(q[0], q[1], 25.8, 'z', .9); cy('dk', 4, 5, 4, 0, 56, 0); tu('dk', [[-22, 24, 10], [-30, 16, 8], [-22, 4, 5]], 2); },
  gerudi() { leher(); ex('g0', [[-25, 20], [-27, 34], [-20, 48], [-4, 55], [12, 52], [23, 43], [27, 32], [18, 30], [-10, 30], [-14, 18]], 46, 0, 7); ex('g1', [[-20, 47], [-4, 56], [12, 53], [21, 45], [20, 40], [-20, 42]], 15, 0, 3); // helmet tebal + rabung
    visor(12, 25, 40, 17, 24, 6); ex('dk', [[4, 19], [21, 19], [19, 4], [4, 4]], 36, 0, 3); ex('g2', [[6, 17], [22.5, 18], [23.5, 13], [19, 2], [8, 1]], 26, 0, 2.4); for (const s of [1, -1]) { ex('g1', [[2, 19], [20, 19], [15, 5], [2, 7]], 6, s * 16.5, 1.6); } for (const y of [14.4, 11, 7.6]) bx('blk', 3, 1.8, 14, 22.6 - (14.4 - y) * .32, y, 0, .6, -.3); // rahang bergril
    for (const s of [1, -1]) { ex('g0', [[-19, 36], [2, 34], [10, 20], [2, 9], [-14, 10], [-22, 22]], 7, s * 25, 2.4); cy('dk', 7, 7, 4, -7, 23, s * 29, 'z'); cy('st', 4.6, 4.6, 5, -7, 23, s * 30, 'z', 6); bo(2, 29, s * 29, 'z', 1.3); bo(-14, 14, s * 29, 'z', 1.3); for (const q of [0, 1, 2]) bx('haz', 2.6, 6.5, .9, -15 + q * 5, 32, s * 28.8, .3, .5); }
    di(17, 46, 0, 0, 0, -.62, () => { cy('dk', 9.5, 11, 7, 0, 2, 0); cy('st', 8.5, 8.5, 4, 0, 7, 0); mata(30, 8, 9, 2.2, 0); }); }, // tanduk gerudi
  spring() { leher(); sp('s0', 26, -1, 29, 0, 1.02, .94, .98); la('s2', [[25, 1.6], [27, 0], [25.4, -1.8]], -1, 22, 0, 1.02, .98); visor(14, 28, 40, 18, 22, 9); sp('s2', 15, 9.5, 14, 0, .85, .62, 1.2); for (const z of [-6, 0, 6]) bx('blk', 3, 1.8, 3.8, 21.4 - Math.abs(z) * .1, 14, z, .8);
    for (const s of [1, -1]) { cy('s1', 9.5, 10.5, 6, -4, 28, s * 24, 'z'); cy('s2', 7, 8, 4, -4, 28, s * 28, 'z'); to('dk', 7.2, 1, -4, 28, s * 29.6, 'z'); bo(-4, 28, s * 30.4, 'z', 2.4); di(-6, 45, s * 14, s * .42, 0, .34, () => { cy('s1', 5, 6.4, 6, 0, 3, 0); spr('st', 3.6, 1.05, -15, 4, 0, 6, 0); sp('s3', 5.8, 0, 24, 0); }); } ex('s1', [[-22, 40], [-8, 53], [8, 53], [17, 45], [14, 43], [6, 49], [-8, 49], [-20, 37]], 9, 0, 2); },
  magnet() { leher(); ex('m2', [[-24, 18], [-25, 36], [-15, 49], [4, 52], [19, 45], [24, 34], [12, 32], [-8, 32], [-14, 16]], 42, 0, 7); visor(11, 26, 39, 16, 23, 5); ex('m3', [[2, 20], [20, 20], [18, 5], [2, 5]], 36, 0, 3); ex('m2', [[8, 18], [22, 20], [24, 14], [18, 0], [10, 2]], 20, 0, 2.6); ex('m0', [[21, 20], [25.4, 14], [19, -1], [16, 2], [21, 14]], 7, 0, 1.2); for (const s of [1, -1]) for (const y of [14, 10, 6]) bx('blk', 9, 1.5, 1.2, 15 - (14 - y) * .3, y, s * 10.2, .4, .25);
    for (const s of [1, -1]) { ex('m3', [[-20, 34], [0, 34], [10, 22], [0, 8], [-14, 10]], 6, s * 23, 2); cy('m0', 9, 9.6, 6, -6, 24, s * 27, 'z'); cy('dk', 6, 6, 7, -6, 24, s * 27.6, 'z'); cy('mL', 3.6, 3.6, 8, -6, 24, s * 27.8, 'z'); // tanduk magnet
      tu('m0', [[-4, 46, s * 7], [-7, 55, s * 17], [-6, 66, s * 21], [-3, 75, s * 20]], 5.6); di(-2.6, 76, s * 19.8, -s * .08, 0, -.18, () => { cy('m2', 5.9, 5.9, 11, 0, 4, 0); cy('st', 5.2, 5.2, 1, 0, 10, 0); }); } ex('m0', [[-8, 53], [6, 53], [21, 44], [25, 36], [19, 38], [4, 46], [-8, 47]], 15, 0, 2.4); cy('gold', 3.6, 3.6, 3, 21, 42, 0, 'x'); },
};
// mata gerudi menghala +y (dari y0), kon berpilin
function mata(h, r, y0, pt, ph) { cy('st', .7, r, h, 0, y0 + h / 2, 0, 'y', 30); const tn = 4, pts = arc(tn * 20, t => { const q = r * (1 - t) + 1, a = t * tn * PI * 2 + ph; return new T.Vector3(Math.cos(a) * q, y0 + t * (h - 1.5), Math.sin(a) * q); }); go('dk2', new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, pt, 7)); }

/* ===================== BADAN (pusat 0,0,0; pinggang -34, leher +34) ===================== */
const perut = () => { cy('dk', 13, 11, 22, 0, -23, 0); for (const y of [-32, -26, -20]) to('dk2', 12.5, 2, 0, y, 0); for (const s of [1, -1]) { piston([4, -34, s * 11], [6, -8, s * 15], 2.2); } cy('dk', 11, 13, 8, 0, 33, 0); };
const bahuDok = (k) => { for (const s of [1, -1]) { cy('dk', 9, 11, 9, 0, 18, s * 28, 'z'); to(k, 10.4, 1.8, 0, 18, s * 31, 'z'); } };
const BADAN = {
  asas() { perut(); la('a0', [[0, 34], [12, 34], [21, 30], [26, 22], [27, 8], [25, -6], [18, -15], [0, -16]], 0, 0, 0, 1, 1.08); for (const y of [22, -3]) la('a1', [[26, 2.4], [28.6, 1.8], [28.6, -1.8], [26, -2.4]], 0, y, 0, 1, 1.08); bahuDok('a1');
    cy('a1', 11.5, 12.5, 7, 24, 10, 0, 'x'); cy('a2', 9.6, 9.6, 8, 24.6, 10, 0, 'x'); bx('blk', .8, 7, 1.4, 29, 12, -1.5, .3, 0, 0, .7); cy('dk', 1.6, 1.6, 1.6, 29, 10, 0, 'x'); for (let i = 0; i < 7; i++) { const a = -.6 + i * .72; bx('dk', .7, 1.8, .7, 29, 10 + Math.sin(a) * 7.4, Math.cos(a) * 7.4, .2, 0, 0, 0); }
    ex('a2', [[-11, 19], [5, 18], [6, 3], [-10, 1]], 4, 29, 1); for (const q of [[-8, 16], [3, 15], [3, 6], [-8, 4]]) bo(q[0], q[1], 31, 'z', 1); for (const z of [-11, 11]) { lb('dk2', [-24, 6, z], [-26, 40, z], 3.8); cy('dk', 4.8, 4.8, 4, -26, 40, z); } tu('cu', [[22, 24, 14], [31, 16, 20], [25, 2, 21], [18, -10, 14]], 2.1); },
  gerudi() { perut(); ex('g0', [[-22, 32], [10, 34], [27, 26], [34, 12], [27, -6], [12, -15], [-16, -14], [-26, 0]], 44, 0, 6); ex('g1', [[2, 34], [15, 36], [31, 25], [27, 20], [12, 27], [0, 28]], 52, 0, 3); bahuDok('g1'); bx('dk', 14, 17, 24, 25, 9, 0, 3, -.12); for (let i = 0; i < 5; i++) bx('g2', 3.4, 1.7, 21, 31.6 - i * .4, 15 - i * 3.3, 0, .6, -.12);
    for (const s of [1, -1]) { ex('g0', [[2, 30], [20, 26], [27, 12], [22, -4], [6, -10], [-2, 8]], 11, s * 21, 3); cy('dk', 5.6, 6.2, 5, 27, 21, s * 19, 'x'); cy('gL', 4.2, 4.2, 5.6, 27.6, 21, s * 19, 'x'); bo(10, 22, s * 27, 'z', 1.5); bo(16, -1, s * 27, 'z', 1.5); for (let i = 0; i < 4; i++) bx('haz', 3, 8.4, 1, 5 + i * 5, 8 - i * .4, s * 26.6, .3, -.55); lb('st', [-22, 8, s * 13], [-29, 43, s * 14], 3.6); cy('dk', 4.8, 4.8, 9, -27, 34, s * 14); cy('blk', 2.9, 2.9, .6, -29.3, 44, s * 14); }
    bx('dk2', 12, 32, 32, -23, 8, 0, 3); for (let i = 0; i < 5; i++) bx('blk', 13, 1.6, 25, -23.4, 19 - i * 5, 0, .5); },
  spring() { perut(); sp('s0', 28, 0, 9, 0, .98, .88, 1.12); bahuDok('s2'); for (const [y, r] of [[20, 24.6], [9, 28.6], [-3, 25.6]]) { to('rub', r - .4, 3.1, 0, y, 0, 'y', .98, 1.12); to('s2', r + .8, 2.2, 0, y, 0, 'y', .98, 1.12); } cy('s1', 12, 13, 8, 24, 11, 0, 'x'); cy('s2', 9.5, 10, 9, 25, 11, 0, 'x'); cy('s3', 6.6, 7.4, 11, 25.2, 11, 0, 'x'); bo(31, 11, 0, 'x', 2.4); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .5; bo(28.3, 11 + Math.sin(a) * 11, Math.cos(a) * 11, 'x', 1.1); }
    ex('s1', [[-14, 33], [10, 33], [20, 26], [12, 25], [-12, 27]], 36, 0, 2.6); for (const s of [1, -1]) { spr('st', 5.4, 1.5, 24, 5, -22, 22, s * 12); cy('s1', 7, 7, 4, -22, 24, s * 12); cy('s1', 7, 7, 4, -22, -4, s * 12); } },
  magnet() { perut(); ex('m2', [[-20, 32], [8, 33], [22, 27], [32, 13], [25, -5], [9, -15], [-15, -13], [-24, 4]], 42, 0, 6); bahuDok('m0'); ex('m0', [[0, 33], [13, 35], [27, 25], [32, 14], [27, 13], [19, 22], [8, 27], [-2, 26]], 50, 0, 2.6); // teras dinamo
    cy('dk', 13.4, 14.6, 8, 26, 6, 0, 'x'); to('cu', 11, 2.5, 30, 6, 0, 'x'); for (let i = 0; i < 12; i++) { const a = i * PI / 6; bx('cu', 5, 2.4, 3.2, 30, 6 + Math.sin(a) * 11, Math.cos(a) * 11, .9, 0, 0, -a); } cy('mL', 7.2, 7.2, 7, 28, 6, 0, 'x'); sp('m2', 3.4, 32, 6, 0);
    for (const s of [1, -1]) { ex('m3', [[-10, 24], [12, 22], [18, 8], [10, -8], [-8, -8], [-14, 8]], 7, s * 22, 2.4); bx('mL', 12, 2, 1.6, 0, 11, s * 25.6, .7, -.1); bx('mL', 9, 2, 1.6, 0, 5, s * 25.6, .7, -.1); bo(-7, 18, s * 25.8, 'z', 1.3); bo(8, -3, s * 25.8, 'z', 1.3); ex('m0', [[-18, 26], [-36, 42], [-40, 36], [-30, 14], [-20, 6]], 5, s * 13, 1.8); tu('dk', [[-18, 0, s * 18], [-14, -20, s * 21], [0, -31, s * 13]], 2.2); } },
};

/* ===================== BAHU / LENGAN ATAS (30) / LENGAN BAWAH (30) / HUJUNG ===================== */
const atas = (k, k2) => () => { sendi(8.4); cy('dk', 5.2, 5.2, 24, 0, -15, 0); la(k, [[6.6, 9], [8.6, 7], [8.2, -6], [6.2, -9]], 0, -15, 0); la(k2, [[8.6, 1.8], [9.6, 1.2], [9.6, -1.2], [8.6, -1.8]], 0, -12, 0); lb('st', [-6, -5, 4], [-6, -27, 4], 1.3); sendi(7.4, -30); };
const BAHU = {
  asas() { sp('a0', 15, 0, 1, 2, 1, .95, .95, 0, PI * .62); la('a1', [[14, 1.6], [15.8, 1], [15.8, -1.2], [14, -1.8]], 0, -4, 2, 1, .95); cy('dk2', 6, 7, 5, 0, 3, 14, 'z'); bo(0, 3, 17, 'z', 2.8); for (let i = 0; i < 5; i++) { const a = i * PI / 4; bo(Math.cos(a) * 13, -4, 2 + Math.sin(a) * 13, 'y', 1); } },
  gerudi() { ex('g0', [[-17, -6], [-19, 8], [-9, 19], [8, 19], [18, 8], [16, -6], [8, -11], [-9, -11]], 22, 4, 5); ex('g1', [[-12, 14], [-7, 21], [7, 21], [12, 14]], 25, 4, 2); cy('dk', 8, 8.6, 4, 0, 3, 15, 'z'); cy('st', 5, 5, 5, 0, 3, 15.6, 'z', 6); for (const q of [[-12, -4], [12, -4]]) bo(q[0], q[1], 15, 'z', 1.6); for (let i = 0; i < 3; i++) bx('haz', 3, 5.6, 1, -5 + i * 5, -7, 15, .3, .5); },
  spring() { sp('s0', 16, 0, 2, 2, 1, 1, .95); to('s2', 15.2, 2.2, 0, 0, 2, 'y', 1, .95); cy('s1', 8, 9, 4, 0, 4, 16, 'z'); cy('s3', 5, 5.8, 5, 0, 4, 17, 'z'); bo(0, 4, 20, 'z', 1.8); },
  magnet() { ex('m0', [[-15, -8], [-21, 6], [-14, 18], [2, 22], [17, 15], [19, 2], [11, -9]], 20, 4, 5); ex('m2', [[-21, 7], [-14, 19], [2, 23], [18, 16], [15, 12], [1, 17], [-11, 14], [-17, 5]], 23, 4, 2); cy('dk', 7.4, 8, 4, 0, 3, 14, 'z'); cy('mL', 4.4, 4.4, 5, 0, 3, 14.4, 'z'); to('st', 6, 1, 0, 3, 16, 'z'); },
};
const FORE = { // siku 0 → pergelangan -30
  asasT() { cy('dk', 5, 5, 26, 0, -14, 0); la('a0', [[5, 11], [9.5, 9], [11, 0], [9, -10], [6, -12]], 0, -15, 0); la('a1', [[10.8, 2], [12, 1.4], [12, -1.4], [10.8, -2]], 0, -13, 0); ex('a2', [[-5, -9], [5, -9], [6, -21], [-4, -22]], 3, 10.5, .8); for (const y of [-11, -19]) bo(0, y, 12.2, 'z', 1); tu('cu', [[-6, -2, 6], [-13, -12, 6], [-8, -26, 4]], 1.6); cy('dk2', 7.4, 7.4, 5, 0, -29, 0); },
  gerudiT() { cy('dk', 6, 6, 26, 0, -13, 0); ex('g0', [[-12, -2], [10, 0], [14, -9], [13, -24], [8, -29], [-10, -29], [-14, -18]], 24, 0, 5); ex('g1', [[9, 0], [16, -8], [15, -22], [10, -20], [10, -8]], 15, 0, 1.8); for (const s of [1, -1]) { for (let i = 0; i < 3; i++) bx('blk', 12, 1.7, 1.4, 0, -9 - i * 4, s * 12, .5); bo(-7, -24, s * 12, 'z', 1.4); bo(7, -24, s * 12, 'z', 1.4); } cy('dk2', 9.6, 9.6, 6, 0, -30, 0); to('st', 9, 1.2, 0, -33, 0); },
  springT() { cy('dk', 5.4, 5.4, 20, 0, -11, 0); la('s0', [[5, 14], [10, 11], [13, 0], [13.6, -13], [11, -14], [10, -10]], 0, -16, 0); la('s2', [[13.4, 2.4], [15, 1.8], [15, -1.8], [13.4, -2.4]], 0, -28, 0); cy('blk', 10, 10, 1, 0, -29, 0); cy('s1', 5, 5.6, 4, 0, -13, 11.4, 'z'); bo(0, -13, 14, 'z', 1.8); },
  magnetT() { cy('dk', 5.4, 5.4, 26, 0, -13, 0); ex('m2', [[-9, -2], [9, -1], [13, -12], [11, -27], [-9, -28], [-13, -15]], 20, 0, 4.5); ex('m0', [[8, 0], [15, -11], [13, -27], [8, -25], [10, -12]], 24, 0, 1.8); for (const s of [1, -1]) { bx('mL', 2, 13, 1.4, 1, -15, s * 10.2, .6); bo(-6, -8, s * 10.2, 'z', 1.2); bo(-6, -23, s * 10.2, 'z', 1.2); } for (const y of [-30, -33]) to('cu', 7.4, 1.7, 0, y, 0); },
  asasS() { cy('dk', 5, 5, 26, 0, -14, 0); la('a1', [[5, 12], [10, 10], [11.6, 2], [11, -12], [7, -13]], 0, -15, 0); for (const y of [-7, -22]) la('a0', [[11, 1.8], [12.8, 1.2], [12.8, -1.2], [11, -1.8]], 0, y, 0); cy('dk2', 5, 5, 4, 0, -14, 11, 'z'); bo(0, -14, 13.4, 'z', 2.2); bx('dk', 13, 7, 13, 0, -30, 0, 2); },
  gerudiS() { cy('dk', 7, 7, 22, 0, -11, 0); la('g0', [[6, 16], [12, 13], [16, 4], [16.6, -10], [14, -13]], 0, -16, 0); la('g1', [[16, 3], [17.8, 2.2], [17.8, -2.2], [16, -3]], 0, -17, 0); for (let i = 0; i < 10; i++) { const a = i * PI / 5; bx('haz', 2.8, 6, .9, Math.cos(a) * 16.6, -24.5, Math.sin(a) * 16.6, .3, 0, -a + PI / 2, .5); } cy('dk', 15.4, 16, 5, 0, -31, 0); for (let i = 0; i < 10; i++) { const a = i * PI / 5; bo(Math.cos(a) * 15.8, -31, Math.sin(a) * 15.8, Math.abs(Math.sin(a)) > .7 ? 'z' : 'x', 1); } tu('rub', [[-10, 0, 8], [-19, -10, 9], [-15, -28, 7]], 2.2); },
  springS() { cy('dk', 6, 6, 22, 0, -12, 0); la('s1', [[5, 14], [11, 11], [13, 2], [12, -12], [8, -13]], 0, -15, 0); la('s2', [[12.8, 2.2], [14.4, 1.6], [14.4, -1.6], [12.8, -2.2]], 0, -10, 0); cy('dk2', 9.6, 9.6, 6, 0, -29, 0); for (const s of [1, -1]) { piston([4, -5, s * 10], [5, -28, s * 8], 2.2); } },
  magnetS() { cy('dk', 5.6, 5.6, 24, 0, -12, 0); ex('m0', [[-10, -1], [9, -1], [14, -12], [12, -28], [-10, -28], [-14, -14]], 22, 0, 5); ex('m2', [[-14, -14], [-10, -29], [-5, -29], [-8, -14], [-5, -1], [-10, 0]], 25, 0, 1.8); for (const s of [1, -1]) { cy('dk', 6, 6, 3, 3, -14, s * 11, 'z'); cy('mL', 3.6, 3.6, 4, 3, -14, s * 11.2, 'z'); } cy('dk', 7, 6, 9, 0, -31, 0); for (const y of [-28.6, -32]) to('cu', 7, 1.4, 0, y, 0); },
};
const jari = (k, x, z, w, y0 = -8) => { bx(k, 8.5, 6.5, w, x, y0 - 5, z, 2.4); bx(k, 7.5, 6, w, x - 1.8, y0 - 10.5, z, 2.4); };
const HUJUNG = { // pergelangan 0 → bawah
  asasT() { sendi(6, -2, 'dk2'); bx('a1', 13, 9, 14, 0, -8, 0, 3); bo(0, -8, 7.6, 'z', 2.2); for (const s of [1, -1]) { ex('a1', [[s * 3, -11], [s * 13, -14], [s * 15, -25], [s * 5, -34], [s * 3, -31], [s * 8.5, -24], [s * 6, -17]].map(q => q), 11, 0, 1.6); for (const y of [-22, -26]) bx('dk', 2.6, 1.4, 9, s * 8.4, y, 0, .4); } },
  gerudiT() { cy('st', 5, 5, 12, 0, 1, 0); bx('dk', 21, 8, 21, 0, -7, 0, 2.6); for (const z of [-7.5, 0, 7.5]) { bx('st', 20, 13, 6.4, 0, -16, z, 1.8); bx('dk2', 21.4, 3, 6.8, 0, -13, z, .8); } bx('g0', 7, 13, 19, -11, -11, 0, 2.6); bx('g0', 22, 5, 5, 0, -7, 12, 1.8); },
  springT() { cy('s2', 9.5, 10.5, 6, 0, 0, 0); to('s1', 10, 1.4, 0, -2, 0); sp('s3', 17, 1, -16, 0, 1.02, .98, 1); sp('s3', 9.5, 9, -9, 7, 1.25, .92, .8); to('s2', 14.4, 1, 0, -7, 0, 'y', 1, 1); bx('s2', 1.6, 7, 10, 17.6, -18, 0, .7); },
  magnetT() { cy('dk', 7.4, 8, 6, 0, -1, 0); const p = [...arc(14, t => { const a = PI - t * PI; return [Math.cos(a) * 15, -14 + Math.sin(a) * 10]; }), [15, -29], [6, -29], ...arc(10, t => { const a = t * PI; return [Math.cos(a) * 6, -16 + Math.sin(a) * 4]; }), [-6, -29], [-15, -29]]; ex('m0', p, 14, 0, 2); for (const s of [1, -1]) { bx('m2', 9.4, 9, 14.4, s * 10.5, -31, 0, 1.4); bx('st', 8, 1.4, 12.4, s * 10.5, -36, 0, .4); } cy('dk', 4, 4, 15.4, 0, -9, 0, 'z'); bo(0, -9, 8, 'z', 2); },
  asasS() { ex('a1', [[-6, 2], [6, 2], [5, -36], [14, -46], [14, -60], [6, -64], [6, -52], [-3, -50], [-6, -58], [-13, -54], [-13, -43], [-5, -36]], 9, 0, 1.8); ex('dk', [[-2.4, -6], [2.4, -6], [2, -32], [-2, -32]], 10, 0, .6); la('a0', [[8, 2], [9.4, 1.4], [9.4, -1.4], [8, -2]], 0, -2, 0); cy('dk2', 3.6, 3.6, 10.6, 0, -43, 0, 'z', 6); },
  springS() { cy('st', 5, 5, 8, 0, 0, 0); bx('dk', 14, 6, 14, 0, -5, 0, 2); di(0, -22, 0, 0, 0, 0, () => { cy('s0', 14.6, 14.6, 34, 0, 0, 0, 'x'); for (const s of [1, -1]) { cy('s2', 18, 18, 12, s * 22, 0, 0, 'x'); cy('s3', 13.6, 14.6, 4, s * 29, 0, 0, 'x'); cy('s1', 15.4, 15.4, 2.6, s * 14, 0, 0, 'x'); } cy('s1', 7, 7, 3, 0, 0, 14, 'z'); bo(0, 0, 16, 'z', 2.6); bx('s2', 18, 3, 1.4, 0, 8, 12.4, .6, 0, 0, -.55); }); },
  magnetS() { cy('dk', 6, 6, 6, 0, 1, 0); for (const s of [1, -1]) { ex('m0', [[s * 3, 2], [s * 10, -2], [s * 11, -14], [s * 7, -18], [s * 5.4, -8]], 8, 0, 1.4); } },
};
function cakera(ph = 0) { di(0, 0, 0, PI / 2, 0, 0, () => { const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + ph; p.push([Math.cos(a) * 21, Math.sin(a) * 21], [Math.cos(a + .1) * 29, Math.sin(a + .1) * 29], [Math.cos(a + .32) * 24, Math.sin(a + .32) * 24]); } go('st', new T.ExtrudeGeometry(shp(p), { depth: 2, bevelSize: .8, bevelThickness: 1, bevelSegments: 2 }), 0, 0, 0, PI / 2); cy('m0', 17, 17, 6, 0, -1, 0); to('m2', 14, 1.8, 0, 2.6, 0); cy('dk', 9, 9, 8, 0, -.6, 0); cy('mL', 5.4, 5.4, 9, 0, -.4, 0); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + ph; bo(Math.cos(a) * 14, 3.4, Math.sin(a) * 14, 'y', 1.3); } }); }

/* ===================== KAKI: pinggul / paha (27) / betis (27) / tapak ===================== */
const PINGGUL = {
  asas() { cy('dk', 9, 9, 34, 0, -2, 0, 'z'); la('a1', [[8, 9], [16, 7], [17, 0], [11, -8], [0, -9]], 0, 2, 0, .9, 1.05); bx('a0', 6, 15, 14, 14, -2, 0, 2.6); bo(17.4, -2, 0, 'x', 2.2); },
  gerudi() { cy('dk', 12, 13, 26, 0, -8, 0); cy('g1', 17, 19, 7, 0, 1, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; bo(Math.cos(a) * 15, 5, Math.sin(a) * 15, 'y', 1.4); } for (const s of [1, -1]) piston([8, -22, s * 10], [11, 2, s * 9], 2.6); },
  spring() { cy('dk', 9, 9, 36, 0, -2, 0, 'z'); sp('s0', 17, 0, 1, 0, .95, .66, 1.05); to('s2', 16.6, 1.8, 0, 2, 0, 'y', .95, 1.05); cy('s3', 5, 6, 5, 15, 0, 0, 'x'); },
  magnet() { cy('dk', 8.6, 8.6, 34, 0, -2, 0, 'z'); ex('m2', [[-13, 8], [12, 9], [17, 0], [8, -11], [-7, -10], [-15, 0]], 24, 0, 3.6); ex('m0', [[10, 10], [19, 1], [10, -14], [7, -10], [12, 0]], 13, 0, 1.6); bx('mL', 1.6, 6, 3, 17.6, 0, 0, .6); },
};
const PAHA = {
  asas() { sendi(8); cy('dk', 5, 5, 22, 0, -13, 0); la('a0', [[6, 9], [9, 7], [8.6, -6], [6.4, -9]], 0, -13, 0); lb('st', [-6, -4, 4], [-6, -24, 4], 1.4); bo(0, -12, 8.6, 'z', 1.4); },
  spring() { sendi(8.6); cy('dk', 5.4, 5.4, 22, 0, -13, 0); sp('s0', 11.5, 0, -12, 0, 1, 1.12, 1); to('s2', 11.2, 1.5, 0, -13, 0); bo(0, -8, 11, 'z', 1.6); },
  magnet() { sendi(8); cy('dk', 5, 5, 22, 0, -13, 0); ex('m2', [[-8, -3], [8, -3], [11, -12], [7, -22], [-6, -22], [-9, -12]], 17, 0, 3.6); ex('m3', [[6, -3], [12, -12], [8, -22], [5, -20], [8, -12]], 11, 0, 1.2); bx('mL', 2, 8, 1.4, 0, -12, 8.8, .6); },
};
const BETIS = {
  asas() { sendi(7.6); cy('dk', 5, 5, 24, 0, -13, 0); la('a1', [[6, 11], [10, 8], [11.4, -2], [9.6, -11], [7, -12]], 0, -15, 0); sp('a0', 8.6, 5, 0, 0, .8, 1, 1); bo(12, 0, 0, 'x', 1.6); la('a0', [[11, 1.8], [12.8, 1.2], [12.8, -1.2], [11, -1.8]], 0, -20, 0); },
  spring() { sendi(8.4, 0, 'dk'); sp('s2', 9, 4, 1, 0, .85, 1, 1); cy('s1', 9, 9, 5, 0, -7, 0); cy('st', 4, 4, 22, 0, -14, 0); spr('st', 8, 2, 16, 4, 0, -8, 0); cy('s1', 9, 9, 4, 0, -25, 0); },
  magnet() { sendi(7.6); ex('m0', [[4, 7], [13, 1], [14, -8], [8, -6], [2, 0]], 13, 0, 2.4); la('m2', [[6, 13], [10, 10], [13, 0], [18, -13], [18.6, -20], [15, -21]], 0, -16, 0, 1, .92); la('m0', [[18.4, 2.6], [20.4, 2], [20.4, -2.4], [18, -3]], 0, -34, 0, 1, .92); cy('blk', 14.6, 14.6, 1, 0, -37, 0); cy('mL', 11, 9, 2.4, 0, -37.6, 0); for (const s of [1, -1]) { bx('mL', 2.2, 12, 1.4, 3, -19, s * 12.8, .6, 0, 0, -s * .3); bo(-5, -12, s * 11, 'z', 1.3); ex('m3', [[-10, -18], [-24, -31], [-22, -38], [-14, -33]], 4, s * 6, 1.4); } for (const y of [-30.6]) to('cu', 17.4, 1.3, 0, y, 0, 'y', 1, .92); },
};
const TAPAK = { // buku lali 0 → lantai -11
  asas() { sendi(6.4); ex('a0', [[-14, -11], [-15, -4], [-8, 4], [7, 3], [19, -3], [23, -8], [23, -11]], 23, 0, 3); bx('dk', 39, 3, 24, 4, -11, 0, 1); bx('a1', 9, 7, 21, 19, -7, 0, 3); for (const s of [1, -1]) { bo(-6, -3, s * 11.6, 'z', 1.6); bo(6, -4, s * 11.6, 'z', 1.2); } },
  spring() { sendi(6.4); sp('s3', 17, 5, -10, 0, 1.45, .85, .8, 0, PI / 2); bx('s2', 48, 4.4, 27, 5, -10, 0, 2); bx('rub', 47, 2, 26, 5, -12.4, 0, .8); to('s2', 8.4, 2, 0, -1, 0); for (const x of [13, 18, 23]) bx('s2', 1.8, 2, 15, x, 3.2 - (x - 13) * .45, 0, .8, -.4); },
};
function rantai(ph) { // kaki rantai: dua track penuh pautan
  bx('dk', 58, 16, 34, 0, 21, 0, 4); ex('g0', [[-32, 21], [-26, 37], [22, 38], [36, 29], [36, 21]], 30, 0, 4); ex('g1', [[20, 39], [38, 29], [38, 22], [32, 23], [18, 33]], 24, 0, 1.6); cy('dk', 15, 16, 6, 0, 38, 0);
  for (const s of [1, -1]) {
    const Z = s * 26, w = 21, A = [34, 19], B = [-34, 19], r = 16, pts = []; for (let i = 0; i <= 12; i++) { const a = PI / 2 - i / 12 * PI; pts.push([A[0] + Math.cos(a) * r, A[1] + Math.sin(a) * r]); } for (let i = 0; i <= 12; i++) { const a = -PI / 2 - i / 12 * PI; pts.push([B[0] + Math.cos(a) * r, B[1] + Math.sin(a) * r]); }
    const L = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), tot = L.reduce((a, b) => a + b), N = 30; for (let j = 0; j < N; j++) { let d = ((j + ph) / N * tot) % tot, i = 0; while (d > L[i]) { d -= L[i]; i++; } const p = pts[i], q = pts[(i + 1) % pts.length], t = d / L[i], a = Math.atan2(q[1] - p[1], q[0] - p[0]), x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; bx('dk2', tot / N * .84, 2.4, w, x, y, Z, .6, a); bx('rub', tot / N * .42, 4.6, w * .8, x, y, Z, .8, a); }
    const o = Z + s * (w / 2 - 2); for (const [x, y, q] of [[34, 19, 12], [-34, 19, 12], [-12, 12, 8], [12, 12, 8]]) { cy('rub', q, q, w - 5, x, y, Z, 'z'); cy('g0', q * .74, q * .74, 3, x, y, o, 'z'); to('dk', q * .6, .9, x, y, o + s * 1.6, 'z'); cy('st', q * .28, q * .3, 5, x, y, o, 'z', 12); for (let i = 0; i < 5; i++) { const a = i * PI * .4 + ph * .5; bo(x + Math.cos(a) * q * .48, y + Math.sin(a) * q * .48, o + s * 1.8, 'z', .9); } }
    ex('g0', [[-29, 37], [29, 37], [41, 32], [41, 28], [27, 31], [-27, 31], [-40, 28], [-40, 32]], 23, Z, 1.6); ex('g1', [[-20, 30], [20, 30], [15, 23], [-15, 23]], 3, o + s * 1.5, .8); for (let i = 0; i < 4; i++) bx('haz', 3, 6, .8, -9 + i * 6, 27, o + s * 3.2, .3, -.5);
  }
}

/* ===================== SENARAI ===================== [fn, sudut pose biasa] sudut 0 = tergantung, PI/2 = menghala kanan */
const D = {}, reg = (n, f, a = 0) => { D[n] = [f, a]; }, ST = ['asas', 'gerudi', 'spring', 'magnet'], WAR = { asas: ['a0', 'a1'], gerudi: ['g0', 'g1'], spring: ['s0', 's2'], magnet: ['m2', 'm0'] };
for (const s of ST) {
  reg(`${s}_kepala`, KEPALA[s]); reg(`${s}_badan`, BADAN[s]); reg(`${s}_bahu`, BAHU[s]); reg(`${s}_atas`, atas(...WAR[s]), .2); for (const k of 'TS') { reg(`${s}_fore${k}`, FORE[s + k], 1.25); if (HUJUNG[s + k]) reg(`${s}_hujung${k}`, HUJUNG[s + k], 1.35); }
  reg(`${s}_pinggul`, PINGGUL[s]); if (PAHA[s]) { reg(`${s}_paha`, PAHA[s], .3); reg(`${s}_betis`, BETIS[s], -.1); } if (TAPAK[s]) reg(`${s}_tapak`, TAPAK[s]);
}
for (let i = 0; i < 6; i++) reg('mata_' + i, () => { cy('dk', 14, 15, 5, 0, 0, 0); cy('st', 12.5, 13.5, 4, 0, -3.5, 0); di(0, -4, 0, PI, 0, 0, () => mata(46, 13, 0, 2.6, i / 6 * PI * 2)); }, 1.35);
for (let i = 0; i < 4; i++) reg('rantai_' + i, () => rantai(i / 4));
reg('cakera', () => cakera(), 0); reg('coil', () => spr('st', 7.4, 1.9, 40, 5), 1.35); reg('rod', () => { cy('st', 5, 5, 40, 0, -20, 0); for (const y of [-6, -20, -34]) to('dk2', 5, .8, 0, y, 0); }, 1.35);
export const NAMA = Object.keys(D); window.NAMA = NAMA;
// titik mata pada skrin (untuk mimik muka yang dilukis dalam game)
const view = new T.Vector3(Math.sin(YAW) * Math.cos(EL), Math.sin(EL), Math.cos(YAW) * Math.cos(EL)); // kamera
const cv = document.createElement('canvas'), c2 = cv.getContext('2d', { willReadFrequently: true });
window.snap = (n, px, NS = 14) => {
  const [f, ang] = D[n]; P = {}; cur = null; f(); const g = fin(); g.rotateOnWorldAxis(view, ang); S.add(g); R.setSize(px, px, false); const h = px / SS / 2 * U, cam = new T.OrthographicCamera(-h, h, h, -h, .1, 40); cam.position.copy(view).multiplyScalar(10); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), at = (l, a, b, c) => l.position.copy(right).multiplyScalar(a).addScaledVector(up, b).addScaledVector(view, c).multiplyScalar(6);
  at(rim, 1.2, .25, -.55); const gl = R.getContext(), N = px * px * 4, buf = new Uint8Array(N), A = new Float32Array(N), shot = () => { R.render(S, cam); gl.readPixels(0, 0, px, px, gl.RGBA, gl.UNSIGNED_BYTE, buf); };
  shot(); const mask = new Uint8Array(px * px); for (let i = 0; i < mask.length; i++) mask[i] = buf[i * 4 + 3];
  for (let i = 0; i < NS; i++) { const u = (i + .5) / NS, a = ((i * .61803) % 1) * PI * 2, q = Math.sqrt(u); at(sky, Math.cos(a) * q * .9, .55 + Math.sin(a) * q * .5, .7); at(sun, -.75 + .12 * Math.cos(a) * q, 1.05 + .12 * Math.sin(a) * q, .85); cam.setViewOffset(px, px, ((i * .7549) % 1) - .5, ((i * .5698) % 1) - .5, px, px); shot(); for (let k = 0; k < N; k++) A[k] += buf[k]; }
  S.remove(g); g.traverse(o => o.geometry && o.geometry.dispose()); cv.width = cv.height = px; const im = c2.createImageData(px, px), I = im.data, rr = 5.2, ri = Math.ceil(rr); // garisan tepi tebal, gaya kartun
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const s = (px - 1 - y) * px + x, d = (y * px + x) * 4; let al = A[s * 4 + 3] / NS, r = A[s * 4] / NS, gg = A[s * 4 + 1] / NS, b = A[s * 4 + 2] / NS; if (mask[s] < 250) { let k = 0; for (let v = -ri; v <= ri && k < 255; v++) for (let u = -ri; u <= ri; u++) { const dd = u * u + v * v; if (dd > rr * rr) continue; const X = x + u, Y = px - 1 - y + v; if (X >= 0 && Y >= 0 && X < px && Y < px) k = Math.max(k, mask[Y * px + X] * Math.min(1, rr - Math.sqrt(dd))); } k = k / 255 * (1 - mask[s] / 255); r = r * (1 - k) + 20 * k; gg = gg * (1 - k) + 16 * k; b = b * (1 - k) + 30 * k; al = al * (1 - k) + 255 * k; } if (al > 0) { I[d] = Math.min(255, r * 255 / al); I[d + 1] = Math.min(255, gg * 255 / al); I[d + 2] = Math.min(255, b * 255 / al); I[d + 3] = al; } }
  c2.putImageData(im, 0, 0); return [cv.toDataURL('image/png'), ang];
};
