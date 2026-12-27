/* Bahan, cahaya dan bentuk halus. Tekstur semua dikira dalam shader, tiada fail gambar. */
import * as T from './lib/three.module.min.js';
import { RoundedBoxGeometry, mergeGeometries } from './lib/geo.min.js';
import { TINGGI, ULTRA } from './grafik.js';
export { T };
const NOIS = `varying vec3 vQ;varying vec3 vNo;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}`;
/* warna: ubah diffuseColor | kasar: ubah roughnessFactor | akhir: tambah cahaya tepi */
const JENIS = {
  biasa: { r: .55, m: 0, env: .55, w: 'diffuseColor.rgb*=.93+.14*fb(vQ*9.);', k: 'roughnessFactor*=.85+.3*fb(vQ*14.);' },
  kulit: { r: .52, m: 0, env: .5, w: 'diffuseColor.rgb*=.96+.08*fb(vQ*7.);', a: 'float rf=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.6);outgoingLight+=diffuseColor.rgb*vec3(1.,.5,.32)*rf*.55;' },
  kain: { r: .92, m: 0, env: .35, w: 'diffuseColor.rgb*=.84+.2*fb(vQ*7.)+.1*n3(vQ*vec3(60.,95.,60.));', a: 'float rf=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.2);outgoingLight+=(diffuseColor.rgb*.7+.05)*rf*.5;' },
  kayu: { r: .5, m: 0, env: .5, w: 'float g=fb(vec3(vQ.x*1.6,vQ.y*22.,vQ.z*22.)+4.);float ur=.5+.5*sin((vQ.y*30.+g*9.+vQ.z*18.));diffuseColor.rgb*=.62+.5*g+.16*ur;', k: 'roughnessFactor*=.75+.6*fb(vec3(vQ.x*2.,vQ.y*26.,vQ.z*26.));' },
  besi: { r: .3, m: .92, env: 1.15, w: 'diffuseColor.rgb*=.93+.12*fb(vec3(vQ.x*2.,vQ.y*60.,vQ.z*130.));', k: 'roughnessFactor*=.7+.75*fb(vec3(vQ.x*3.,vQ.y*40.,vQ.z*120.));' },
  licin: { r: .2, m: 0, env: .9, w: 'diffuseColor.rgb*=.97+.06*fb(vQ*6.);' },
  rambut: { r: .42, m: 0, env: .7, w: 'diffuseColor.rgb*=.75+.6*fb(vec3(atan(vQ.x,vQ.z)*16.,vQ.y*3.,1.));', a: 'float rf=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight+=vec3(.55,.33,.3)*rf*.35;' },
  jalan: { r: .82, m: 0, env: .45, w: 'diffuseColor.rgb*=.8+.2*fb(vQ*1.4)+.2*n3(vQ*22.)+.1*n3(vQ*60.);', k: 'roughnessFactor*=.45+.9*smoothstep(.2,.8,fb(vQ*.9+3.));' },
};
export function suntik(o, k) {
  o.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vNo=normal;');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOIS + (k.awal || '')); if (k.w) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n{' + k.w + '}'); if (k.k) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{' + k.k + '}'); if (k.a) f = f.replace('#include <opaque_fragment>', '{' + k.a + '}\n#include <opaque_fragment>'); s.fragmentShader = f; if (k.u) Object.assign(s.uniforms, k.u);
  }; o.customProgramCacheKey = () => (k.awal || '') + (k.w || '') + (k.k || '') + (k.a || ''); return o;
}
const M = {};
export const mat = (c, o = {}) => M[c + JSON.stringify(o)] ||= (() => { const { jenis, ...x } = o; if (!TINGGI) return new T.MeshLambertMaterial({ color: c, ...x }); const J = JENIS[jenis || 'biasa']; return suntik(new T.MeshStandardMaterial({ color: c, roughness: J.r, metalness: J.m, envMapIntensity: J.env, ...x }), J); })();
export const kaca = (c = '#ffffff', kuat = 1) => suntik(new T.MeshStandardMaterial({ color: c, roughness: .05, metalness: 0, envMapIntensity: 1.7 * kuat, transparent: true, depthWrite: false, side: T.DoubleSide }), { a: `float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);diffuseColor.a=clamp(.015+fr*.5+pow(max(dot(outgoingLight,vec3(.33))-.55,0.),1.5)*.9,0.,.95)*${ULTRA ? '.42' : '1.'};outgoingLight+=vec3(.8,.9,1.)*fr*.25;` });
export const kotak = (w, h, d, r = .03, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.05, h / 2.05, d / 2.05));
export const putar = (p, s = 48) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), s);
/* air dalam bekas tirus: tinggi dan lapisan warna dikawal uniform, jadi boleh diisi tanpa bina semula bentuk */
export function air(r0, r1, h) {
  const u = { uH: { value: h }, uB: { value: h * 9 }, uA: { value: new T.Color('#e8294f') }, uC: { value: new T.Color('#7fd04a') } }, awal = 'uniform float uH;uniform float uB;uniform vec3 uA;uniform vec3 uC;';
  const w = 'if(vQ.y>uH)discard;float sw=(fb(vQ*11.)-.5)*.07;vec3 cw=mix(uA,uC,smoothstep(uB-.035,uB+.035,vQ.y+sw));float dl=clamp(vQ.y/max(uH,.02),0.,1.);diffuseColor.rgb=cw*(.5+.6*dl);';
  const a = 'float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.);outgoingLight=outgoingLight*.5+diffuseColor.rgb*(.42+.5*fr);';
  const o = suntik(new T.MeshStandardMaterial({ roughness: .12, envMapIntensity: .8 }), { awal, w, a, u }); const g = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(r1, r0, h, 40, 12, true), o); b.geometry.translate(0, h / 2, 0); g.add(b);
  const mt = new T.MeshStandardMaterial({ roughness: .22, envMapIntensity: .3 }), t = new T.Mesh(new T.CircleGeometry(1, 40), mt); t.rotation.x = -Math.PI / 2; g.add(t); g.isi = (n, a1, a2) => { u.uH.value = n; u.uA.value.copy(a1); if (a2) { u.uC.value.copy(a2); u.uB.value = n / 2; } else u.uB.value = 99; t.position.y = n; t.scale.setScalar((r0 + (r1 - r0) * n / h) * .995); mt.color.copy(a2 || a1).multiplyScalar(.6); mt.emissive.copy(a2 || a1).multiplyScalar(.14); g.visible = n > .004; }; return g;
}
export const cahayaBulat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,240,200,.55)'); g.addColorStop(.5, 'rgba(255,200,120,.14)'); g.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const lembut = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(20,8,20,.62)'); g.addColorStop(.6, 'rgba(20,8,20,.25)'); g.addColorStop(1, 'rgba(20,8,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }); })();
export const tapakBayang = (ibu, x, y, z, r, rz) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), lembut); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(r * 2, (rz || r) * 2, 1); m.renderOrder = 1; ibu.add(m); return m; };
export function suasana(r) {   // pantulan: langit senja, deretan mentol dan gerai seberang
  const s = new T.Scene(), k = new T.Mesh(new T.SphereGeometry(12, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.82,.55,.4),vec3(.4,.32,.5),smoothstep(0.,.3,y));c=mix(c,vec3(.1,.1,.3),smoothstep(.3,.8,y));if(y<0.)c=mix(vec3(.3,.18,.16),vec3(.12,.08,.1),smoothstep(0.,-.5,y));gl_FragColor=vec4(c,1.);}' })); s.add(k);
  const l = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; for (let i = -4; i < 5; i++) l(i * 1.7, 5 + (i & 1), -6, .7, .5, '#ffd08a', 14); l(-5, 6, 4, 3, 1.6, '#ffe2b0', 9); l(6, 5, 3, 1.6, 3, '#fff0e0', 2.2); l(0, 9, 1, 5, .7, '#fff0d0', 7);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .025).texture; p.dispose(); return t;
}

/* cantum semua mesh pegun yang guna bahan sama jadi satu, supaya phone lukis lebih sikit benda */
export function padat(g, kecuali = []) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), K = new Map(), buang = []; const jalan = o => { for (const c of o.children) { if (kecuali.includes(c)) continue; if (c.isMesh && !c.isInstancedMesh && !c.userData.hidup) { const k = c.material.uuid + c.renderOrder + c.castShadow; if (!K.has(k)) K.set(k, []); K.get(k).push(c); } if (!c.userData.hidup) jalan(c); } }; jalan(g);
  for (const L of K.values()) { if (L.length < 2) continue; const q = L.map(c => { const e = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()); for (const a in e.attributes) if (a !== 'position' && a !== 'normal') e.deleteAttribute(a); return e.applyMatrix4(inv.clone().multiply(c.matrixWorld)); }); const m = new T.Mesh(mergeGeometries(q), L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.renderOrder = L[0].renderOrder; L.forEach(c => c.children.length ? (c.geometry = new T.BufferGeometry()) : c.removeFromParent()); g.add(m); } return g;
}

/* tudung: kain dari tepi muka ke belakang kepala, jatuh dan berlipat ke bahu */
export function tudung() {
  const U = 72, V2 = 22, p = [], ix = [], q = (u, v) => { const c = Math.cos(u), s = Math.sin(u), e = new T.Vector3(.72 * c, .74 * s + .02, .66).normalize(), b = new T.Vector3(0, .12, -1).normalize(), a = Math.acos(e.dot(b)), d = e.clone().multiplyScalar(Math.sin((1 - v) * a) / Math.sin(a)).add(b.clone().multiplyScalar(Math.sin(v * a) / Math.sin(a))), bw = Math.max(0, -s), k = Math.pow(Math.sin(Math.min(1, v * 1.15) * Math.PI), .7); d.set(d.x * .405, d.y * .4 + .03, d.z * .395 - .012); const lp = Math.sin(u * 13 + v * 5) * .007 * Math.min(1, v * 4) * (.35 + bw); d.x *= 1 + lp * 3 + bw * k * .16; d.y -= bw * k * .19 - lp; d.z *= 1 + bw * k * .12; return d; };
  for (let j = 0; j <= V2; j++) for (let i = 0; i <= U; i++) { const d = q(i / U * Math.PI * 2, j / V2 * .995); p.push(d.x, d.y, d.z); } for (let j = 0; j < V2; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const w = [], n = g.attributes.normal; for (let j = 0; j <= V2; j++) { const a = j * (U + 1), b = a + U; for (const k of ['X', 'Y', 'Z']) { const m = (n['get' + k](a) + n['get' + k](b)) / 2; n['set' + k](a, m); n['set' + k](b, m); } }
  for (let i = 0; i < 48; i++) w.push(q(i / 48 * Math.PI * 2, 0)); return [g, new T.TubeGeometry(new T.CatmullRomCurve3(w, true), 96, .015, 8, true)];
}
export function selendang() { const g = putar([[.16, .1], [.27, .04], [.345, -.05], [.385, -.17], [.37, -.235], [.33, -.25]], 72), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), y = a.getY(i), q = Math.atan2(x, z), k = 1 + Math.sin(q * 11 + y * 9) * .028 * Math.min(1, (.1 - y) * 5); a.setX(i, x * k); a.setZ(i, z * k); a.setY(i, y - Math.max(0, Math.cos(q)) * .05 * Math.max(0, -y * 4)); } g.computeVertexNormals(); return g; }
export const bintangTitik = () => { const p = []; for (let i = 0; i < 160; i++) { const a = (i * 2.39996) % (Math.PI * 2), y = .16 + (i * .618 % 1) * .8, r = Math.sqrt(1 - y * y); p.push(new T.Vector3(Math.sin(a) * r * 36, y * 36, -Math.abs(Math.cos(a)) * r * 36)); } return new T.Points(new T.BufferGeometry().setFromPoints(p), new T.PointsMaterial({ color: '#fff4dc', size: .55, map: cahayaBulat, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, fog: false })); };
export const sinar = (ibu, x, y, z, s, c, o = .5) => { const m = new T.Sprite(new T.SpriteMaterial({ map: cahayaBulat, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); ibu.add(m); return m; };
export const kolam = (ibu, x, y, z, w, d, c, o) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: cahayaBulat, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); ibu.add(m); return m; };
