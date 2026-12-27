"""Buat art clay (plastisin) dalam clay/ terus guna code: python3 ular-buncit/sprites/clay.py
Setiap benda = susunan gumpalan tanah liat (topeng 2D jadi permukaan melengkung), ditambah cap jari, lampu lembut dan bayang. Susun kotak sama macam build.py."""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + '/clay/'; os.makedirs(D, exist_ok=True); rng = np.random.default_rng(7); N = 640
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def hingar(n, s): a = blur(rng.standard_normal((n, n)).astype(np.float32), s); return a / a.std()
def capjari(n, bil, j, f):   # tompok garis cap jari
    Y, X = np.mgrid[:n, :n].astype(np.float32); o = np.zeros((n, n), np.float32); w = hingar(n, n / 14) * 5
    for _ in range(bil): x, y = rng.uniform(.1, .9, 2) * n; a = rng.uniform(0, 6.3); u, v = x + np.cos(a) * j * .8, y + np.sin(a) * j * .8; o += np.sin((np.hypot(X - u, (Y - v) * 1.25) + w) * f) * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / j ** 2)
    return o
class Clay:
    def __init__(s, n=N): s.n = n; s.H = np.zeros((n, n), np.float32); s.C = np.zeros((n, n, 3), np.float32); s.A = np.zeros((n, n), np.float32)
    def topeng(s, f): m = np.zeros((s.n, s.n), np.uint8); f(m); return m
    def tambah(s, m, w, h, t, asas=None):   # m topeng 0/255, h tinggi, t lebar lengkung
        d = cv2.distanceTransform(m, cv2.DIST_L2, 5); k = np.clip(d / t, 0, 1); dome = h * np.sqrt(np.maximum(0, 1 - (1 - k) ** 2)); a = np.clip(d / 1.5, 0, 1); s.H = np.where(m > 0, (blur(s.H, 6) if asas is None else asas) + dome, s.H); c = hx(w) * (1 + .025 * hingar(s.n, 30)[..., None]); s.C = s.C * (1 - a[..., None]) + c * a[..., None]; s.A = np.maximum(s.A, a); return s
    def bulat(s, x, y, r, w, h=None, t=None, ry=None, sd=0): return s.tambah(s.topeng(lambda m: cv2.ellipse(m, (round(x), round(y)), (round(r), round(ry or r)), sd, 0, 360, 255, -1, cv2.LINE_8)), w, h or r * .8, t or min(r, ry or r))
    def poli(s, p, w, h, t, bujur=10): m = s.topeng(lambda m: cv2.fillPoly(m, [np.array(p, np.int32)], 255)); m = ((blur(m.astype(np.float32), bujur) > 127) * 255).astype(np.uint8); return s.tambah(m, w, h, t)
    def tali(s, p, tebal, w): return s.tambah(s.topeng(lambda m: cv2.polylines(m, [np.array(p, np.int32)], False, 255, round(tebal), cv2.LINE_8)), w, tebal * .5, tebal / 2)
    def siap(s, jari=5, kasar=1., bayang=.5, spek=.16, lampu=(-.42, -.56, .72)):
        H = blur(s.H, 1.6) + (hingar(s.n, 26) * 1.7 + hingar(s.n, 7) * .32 + capjari(s.n, jari, s.n * .12, .62) * .62) * kasar * np.clip(s.A * 2 - 1, 0, 1)
        gy, gx = np.gradient(H); nz = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * nz, -gy * nz; l = np.array(lampu); l = l / np.linalg.norm(l); df = nx * l[0] + ny * l[1] + nz * l[2]
        ao = np.clip((blur(s.H, 13) - s.H) / 26, 0, .55) + np.clip((blur(s.H, 34) - s.H) / 110, 0, .3); hv = l + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1)
        t = np.clip(.5 + .62 * (df * .75 + .25), .3, 1.14) * (1 - ao); C = np.clip(s.C, 0, 1); gelap = C ** 1.45 * np.array([.86, .8, .92]); k = np.clip((t - .42) / .55, 0, 1)[..., None]; c = (gelap * .72 * (1 - k) + C * k) * np.clip(t, .72, 1.12)[..., None] + (sp ** 26 * spek + sp ** 120 * spek * .5)[..., None]
        b = np.clip(cv2.warpAffine(blur(s.A, 11), np.float32([[1, 0, 6], [0, 1, 9]]), (s.n, s.n)) * bayang, 0, 1) * (1 - s.A); al = s.A + b; a = s.A[..., None] / np.maximum(al, 1e-4)[..., None]
        return np.dstack([np.clip(c, 0, 1) * a + np.array([.2, .24, .18]) * (1 - a), al])
def simpan(L, nama, z):
    j = Image.new('RGBA', (z * len(L), z)); [j.paste(Image.fromarray((a * 255).astype(np.uint8), 'RGBA').resize((z, z), Image.LANCZOS), (i * z, 0)) for i, a in enumerate(L)]; j.save(D + nama + '.webp', quality=88, method=6)
INK = '#33262e'; o = N / 2; R = 210
def muka(j, tompok=None):
    c = Clay(); q = '#f3ece0' if tompok else INK
    for s in (-1, 1):
        ex, ey = o + .24 * R, o + s * .42 * R
        if tompok: c.bulat(ex - 6, ey, 78, tompok, 16, 26, 68)
        if j in (0, 1): c.bulat(ex, ey, 58, '#fffaf0', 24, 40); c.bulat(ex + 9, ey, 41, INK, 20, 32); c.bulat(ex + 1, ey - 15, 13, '#ffffff', 8); c.bulat(ex + 24, ey + 13, 6, '#ffffff', 5)
        elif j == 2: c.tali([(ex + np.cos(t) * (4 + t * 3.6), ey + np.sin(t) * (4 + t * 3.6)) for t in np.arange(0, 13, .15)], 15, q)
        else: c.tali([(ex - 22 + 44 * np.cos(t), ey + 44 * np.sin(t)) for t in np.arange(-1.15, 1.16, .05)], 17, q)
        c.bulat(o + .6 * R, o + s * .62 * R, 27, '#ff8f8a', 11, 18)
    if j == 1: c.bulat(o + .76 * R, o, 34, '#8e2f3c', 7, 9, 50); c.bulat(o + .7 * R, o, 16, '#ff9a96', 9, 14, 28)
    else: c.tali([(o + .73 * R + 13 * abs(np.sin(t)), o + t * 9.6) for t in np.arange(-np.pi, np.pi + .1, .1)], 13, INK)
    return c.siap(2, .5, .38, .3)
def telinga(n, a, b):
    c = Clay(); x = o
    if n == 'pandan':
        for s in (-1, 1): c.poli([(x - 185, o), (x - 235, o + s * 66), (x - 306, o + s * 76), (x - 262, o + s * 22)], '#4e9a3a', 18, 22)
    if n == 'oren': c.poli([(x - 185, o + 12), (x - 235, o + 24), (x - 306, o - 50), (x - 240, o - 56), (x - 190, o - 20)], '#4e9a3a', 18, 22)
    for s in (-1, 1):
        if n == 'lebah': c.tali([(x - 150, o + s * 60), (x - 215, o + s * 78), (x - 262, o + s * 62)], 18, b); c.bulat(x - 268, o + s * 60, 27, a)
        if n == 'awan': c.bulat(x - 215, o + s * 42, 46, b, 28)
        if n == 'laut': [c.bulat(x - 26 + k * 40, o + s * (226 + (k == 0) * 26), 33, b, 22) for k in (-1, 1, 0)]
        if n in ('koko', 'panda'): c.bulat(x - 156, o + s * 156, 70, b if n == 'panda' else a, 38, 46); n == 'koko' and c.bulat(x - 166, o + s * 164, 38, b, 14, 20)
        if n == 'naga': c.poli([(x - 130, o + s * 90), (x - 190, o + s * 150), (x - 296, o + s * 128), (x - 236, o + s * 104), (x - 190, o + s * 50)], b, 26, 26)
    if n == 'awan': c.bulat(x - 248, o, 50, b, 34)
    return c.siap(1, .7, .45)
bola = lambda w: Clay().bulat(o, o, 236, w, 150).siap(6, 1.15, .62)
WARNA = {'pandan': ('#7fbf4d', '#cfe39a'), 'oren': ('#ee8b35', '#f8c793'), 'lebah': ('#f0bd35', '#70472f'), 'awan': ('#79b9e3', '#f3f1ea'), 'laut': ('#35b3a8', '#a8ddd0'), 'koko': ('#94613f', '#ecd2ab'), 'panda': ('#f1ede4', '#45414a'), 'naga': ('#d8483f', '#efb23c')}
star = lambda r1, r2: [(o + np.cos(i * np.pi / 5 - np.pi / 2) * (r2 if i % 2 else r1), o + 8 + np.sin(i * np.pi / 5 - np.pi / 2) * (r2 if i % 2 else r1)) for i in range(10)]
def wajah(c, y=0, s=1.): [c.bulat(o + k * 70 * s, o + y, 21 * s, INK, 13) and c.bulat(o + k * 70 * s - 6, o + y - 7, 6, '#ffffff', 4) for k in (-1, 1)]; [c.bulat(o + k * 112 * s, o + y + 38 * s, 20 * s, '#ff9a92', 7) for k in (-1, 1)]; return c.tali([(o + 26 * s * np.cos(t), o + y + 16 + 24 * s * np.sin(t)) for t in np.arange(.2, 3, .1)], 12, INK)
def makan_besar():
    a = Clay().poli([(o - 205, 220), (o - 120, 130), (o + 120, 130), (o + 205, 220), (o + 130, 440), (o, 590), (o - 130, 440)], '#dd4147', 95, 130, 34); [a.bulat(x, y, 9, '#ffe08a', 7, 9, 13) for x, y in [(190, 220), (320, 215), (450, 220), (160, 300), (478, 300), (230, 455), (320, 500), (405, 455)]]; a.poli([(o, 60), (o + 45, 130), (o + 165, 110), (o + 95, 195), (o + 45, 180), (o, 235), (o - 45, 180), (o - 95, 195), (o - 165, 110), (o - 45, 130)], '#5a9f41', 26, 26, 8); wajah(a, 25)
    b = Clay(); ring = lambda r, d: b.topeng(lambda m: (cv2.circle(m, (320, 320), r, 255, -1), cv2.circle(m, (320, 320), d, 0, -1))); b.tambah(ring(245, 72), '#d99a5b', 85, 80); m = ring(212, 100); b.tambah(m, '#f7a3b0', 22, 26); [b.tali([(320 + np.cos(t) * r, 320 + np.sin(t) * r), (320 + np.cos(t) * r + np.cos(t * 3) * 26, 320 + np.sin(t) * r + np.sin(t * 3) * 26)], 15, w) for t, r, w in [(i * .7, 135 + 40 * (i % 2), ['#fff6e0', '#ffd34f', '#6fc0e4'][i % 3]) for i in range(9)]]
    c = Clay().bulat(o, o, 240, '#d79c5c', 70, 90); [c.bulat(x, y, 30, '#5d3a27', 20) for x, y in [(190, 190), (320, 135), (455, 200), (150, 340), (500, 335), (230, 490), (400, 490)]]; wajah(c, -10, .85)
    d = Clay().poli([(320, 70), (590, 480), (320, 590), (50, 480)], '#4f9a45', 55, 40, 26).poli([(320, 80), (560, 455), (320, 555), (80, 455)], '#f4efd2', 14, 20, 24).poli([(320, 90), (530, 430), (320, 525), (110, 430)], '#e4524f', 20, 26, 24); wajah(d, 55, .8)
    e = Clay().bulat(o, o, 232, '#74b04a', 130); [e.tali([(x, y), (x + 24 * np.cos(t), y + 24 * np.sin(t))], 13, '#fdf8ea') for x, y, t in [(320 + np.cos(i * 2.4) * 15 * i ** .75, 320 + np.sin(i * 2.4) * 15 * i ** .75, i * 1.7) for i in range(4, 34)] if not (190 < x < 450 and 260 < y < 400)]; wajah(e, 0, .9)
    f = Clay(); [f.bulat(320 + np.cos(i * .4488) * 205, 320 + np.sin(i * .4488) * 205, 52, '#cf8f4a', 40) for i in range(14)]; f.bulat(o, o, 205, '#d99c55', 40, 40).bulat(o, o, 168, '#fbd052', 34, 60); wajah(f, -5, .85)
    return [k.siap(4) for k in (a, b, c, d, e, f)]
def makan_kecil():
    a = Clay(); [a.bulat(x, y, 82, '#cf3b4a', 60) for x, y in [(230, 250), (410, 250), (170, 370), (470, 370), (320, 290), (250, 440), (390, 440), (320, 400), (320, 500)]]; a.poli([(320, 90), (360, 170), (460, 170), (390, 235), (320, 215), (250, 235), (180, 170), (280, 170)], '#5a9f41', 24, 22, 8)
    return [k.siap(3, 1.2) for k in (a, Clay().poli(star(265, 150), '#f5c93c', 90, 95, 26), Clay().bulat(o, o, 225, '#4aa3dc', 140), Clay().tambah(Clay().topeng(lambda m: cv2.ellipse(m, (320, 420), (165, 150), 0, 195, 345, 255, 170)), '#a77bd6', 80, 84), Clay().poli(star(265, 150), '#ef8a3a', 90, 95, 26), Clay().poli([(120, 140), (520, 140), (520, 500), (120, 500)], '#fbf3e8', 80, 80, 40))]
def hiasan():
    def bunga(w, p, r, rr): c = Clay(); [c.bulat(o + np.cos(i * 6.2832 / p) * r, o + np.sin(i * 6.2832 / p) * r, rr[0], w, 34, None, rr[1], np.degrees(i * 6.2832 / p)) for i in range(p)]; return c.bulat(o, o, 68, '#f2b73a', 46)
    e = Clay().tali([(320, 330), (345, 470), (390, 580)], 28, '#5fae54'); [e.bulat(320 + np.cos(t) * 128, 300 + np.sin(t) * 128, 118, '#6dbb5c', 40) for t in (-1.57, .52, 2.62)]
    f = Clay().bulat(o, o, 240, '#e26a5e', 120); [f.bulat(x, y, r, '#fff3e2', 14, 16) for x, y, r in [(320, 310, 52), (180, 230, 38), (440, 190, 40), (200, 440, 40), (440, 440, 44)]]
    return [k.siap(3) for k in (bunga('#fbf4ea', 9, 170, (95, 50)), bunga('#f2928c', 5, 140, (112, 100)), bunga('#f8d766', 5, 140, (112, 100)), bunga('#bfa0e0', 5, 140, (112, 100)), e, f)]
def tompok(c, n, bil, W, r0, r1, h, t, jarak=None):   # kepingan clay nipis ditekan atas tapak
    ada = []
    while len(ada) < bil:
        x, y = rng.uniform(.04, .96, 2) * n; r = rng.uniform(r0, r1)
        if jarak and any(np.hypot(x - q[0], y - q[1]) < r + q[2] + jarak for q in ada): continue
        ada.append((x, y, r)); f = rng.uniform(0, 6.3, 3); p = [(x + np.cos(k) * r * (1 + .13 * np.sin(2 * k + f[0]) + .08 * np.sin(3 * k + f[1])), y + np.sin(k) * r * .85 * (1 + .1 * np.sin(2 * k + f[2]))) for k in np.arange(0, 6.28, .08)]
        c.poli(p, W[rng.integers(len(W))], h, t, 4)
def tanah():   # dua tapak: dalam arena (cerah, tenang) dan luar pagar (gelap)
    n = 1024; R_ = lambda c, s: Image.fromarray((c.siap(9, .38, 0, .05)[..., :3] * 255).astype(np.uint8)).save(D + s + '.webp', quality=82, method=6)
    c = Clay(n); c.H = hingar(n, 60) * 2; c.C[:] = hx('#c3e8a0'); c.A[:] = 1; tompok(c, n, 9, ['#caeca7', '#bce199', '#c7eaa4'], 55, 110, 3.2, 14, 40)
    for _ in range(9):
        x, y = rng.uniform(.06, .94, 2) * n
        for d in (-1, 0, 1): c.tali([(x + d * 5, y), (x + d * 17, y - 24 + abs(d) * 7)], 9, '#a5d280')
    R_(c, 'tanah')
    c = Clay(n); c.H = hingar(n, 50) * 4; c.C[:] = hx('#74b277'); c.A[:] = 1; tompok(c, n, 26, ['#7dbb7e', '#6aa86f', '#84c184'], 60, 140, 16, 20); R_(c, 'luar')
def pagar():   # 3 semak + 1 semak berbunga
    def semak(W, bunga=None):
        c = Clay().bulat(o, o, 205, W[0], 90); [c.bulat(o + np.cos(t) * 150, o + np.sin(t) * 150, 88, W[i % 2], 62) for i, t in enumerate(np.arange(0, 6.2, .698))]; [c.bulat(o + np.cos(t) * 72, o + np.sin(t) * 72, 82, W[(i + 1) % 2], 58) for i, t in enumerate(np.arange(.3, 6.4, 1.257))]
        for x, y in ([(250, 235), (415, 300), (290, 430)] if bunga else []): [c.bulat(x + np.cos(k) * 25, y + np.sin(k) * 25, 21, bunga, 15) for k in np.arange(0, 6.2, 1.257)]; c.bulat(x, y, 15, '#f2b73a', 12)
        return c.siap(3, 1.)
    simpan([semak(('#5fae5c', '#54a052')), semak(('#6dbb62', '#5fae5c')), semak(('#54a052', '#4a9450')), semak(('#5fae5c', '#54a052'), '#f7a3b0')], 'pagar', 256)
def mahkota():
    c = Clay().poli([(110, 470), (70, 220), (210, 335), (320, 130), (430, 335), (570, 220), (530, 470)], '#f3c03c', 55, 42, 9); [c.bulat(x, y, 34, '#f8d468', 28) for x, y in [(74, 215), (320, 125), (566, 215)]]; c.tali([(125, 480), (515, 480)], 62, '#e9ab2c')
    [c.bulat(x, 478, 22, w, 18) for x, w in [(210, '#4aa3dc'), (320, '#dd4147'), (430, '#4aa3dc')]]; simpan([c.siap(3, .8)], 'mahkota', 256)
def tekstur():   # permukaan clay lutsinar, ditindih atas warna butang dan panel dalam CSS
    n = 512; H = (hingar(n, 20) * 1.1 + hingar(n, 7) * .22 + capjari(n, 5, 70, .5) * .4); j = lambda a: (lambda w: a * (1 - w) + np.roll(a, n // 2, 1) * w)(np.abs(np.linspace(-1, 1, n))[None] ** 4); H = j(H); H = j(H.T.copy()).T; gy, gx = np.gradient(blur(H, 1)); v = np.clip(-(gx * .6 + gy * .8) * 1.5, -1, 1)
    im = np.dstack([np.where(v < 0, 255, 60)] * 3 + [np.abs(v) * 105]).astype(np.uint8); Image.fromarray(im, 'RGBA').resize((256, 256), Image.LANCZOS).save(D + 'tekstur.webp', quality=80, method=6)
def logo():
    from PIL import ImageDraw, ImageFont
    f = os.environ.get('LILITA'); 
    if not f: print('logo dilangkau (set LILITA=fail font Lilita One)'); return
    n = 1100; c = Clay(n); im = Image.new('L', (n, n)); d = ImageDraw.Draw(im); F = ImageFont.truetype(f, 285)
    G = [('ULAR', 300, ['#7fbf4d', '#f0bd35', '#ee8b35', '#79b9e3']), ('BUNCIT', 580, ['#d8483f', '#f0bd35', '#7fbf4d', '#35b3a8', '#ee8b35', '#a77bd6'])]
    plat = np.zeros((n, n), np.uint8); H = []
    for kata, y, W in G:
        L = [d.textlength(k, font=F) + 14 for k in kata]; x = (n - sum(L)) / 2
        for i, k in enumerate(kata): m = Image.new('L', (n, n)); ImageDraw.Draw(m).text((x + 7, y + (-1) ** i * 9), k, 255, font=F, anchor='ls' if 0 else 'lm'); m = m.rotate((-1) ** i * 4, Image.BICUBIC, center=(x + L[i] / 2, y)); m = ((np.asarray(m) > 128) * 255).astype(np.uint8); H.append((m, W[i])); plat |= m; x += L[i]
    c.tambah(cv2.dilate(plat, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))), '#fff3dc', 34, 24)
    for m, w in H: c.tambah(m, w, 40, 34)
    a = Image.fromarray((c.siap(16, .8, .5) * 255).astype(np.uint8), 'RGBA'); a = a.crop(a.getbbox()); a.thumbnail((900, 700), Image.LANCZOS); a.save(D + 'logo.webp', quality=88, method=6)
if __name__ == '__main__':
    M = [[muka(j) for j in range(4)], [muka(j, '#45414a') for j in range(4)]]
    for n, (a, b) in WARNA.items(): simpan([*M[n == 'panda'], bola(a), bola(b), telinga(n, a, b)], n, 320)
    dekat = lambda L: [a[45:-45, 45:-45] for a in L]; simpan(dekat(makan_besar()), 'makan_besar', 256); simpan(dekat(makan_kecil()), 'makan_kecil', 256); simpan(hiasan(), 'hiasan', 256); tanah(); pagar(); mahkota(); tekstur(); logo()
    l = [*WARNA, 'makan_besar', 'makan_kecil', 'hiasan', 'tanah', 'luar', 'pagar', 'mahkota'] + (['logo'] if os.path.exists(D + 'logo.webp') else []); json.dump(l, open(D + 'list.json', 'w')); print(len(l), 'siap')
