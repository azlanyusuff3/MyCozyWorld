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
PI = np.pi; F = lambda x, y: (o + x, o + y)
def muka(j, set='biasa'):   # j: 0 buka, 1 nganga, 2 pening, 3 pejam
    c = Clay(); q = '#f3ece0' if set in ('panda', 'cermin', 'gelap') else INK
    if set == 'ninja': c.poli([F(-60, -165), F(105, -172), F(128, -90), F(136, 0), F(128, 90), F(105, 172), F(-60, 165), F(-40, 0)], '#f2c9a0', 16, 22, 12)
    if set == 'robot':
        c.poli([F(-30, -150), F(105, -140), F(120, 0), F(105, 140), F(-30, 150)], '#2b3440', 18, 18, 14)
        for s in (-1, 1):
            if j == 2: [c.tali([F(38 - 28, s * 78 - 28 * k), F(38 + 28, s * 78 + 28 * k)], 15, '#ff7d6b') for k in (-1, 1)]
            elif j == 3: c.tali([F(38, s * 78 - 34), F(38, s * 78 + 34)], 15, '#6fe3f0')
            else: c.bulat(*F(38, s * 78), 37, '#6fe3f0', 16, 24); c.bulat(*F(28, s * 78 - 10), 11, '#ffffff', 6)
        if j == 1: c.bulat(*F(160, 0), 26, '#2b3440', 8, 9, 44)
        else: [c.bulat(*F(162, y), 9, '#2b3440', 7) for y in (-28, 0, 28)]
        return c.siap(1, .4, .38, .35)
    for s in (-1, 1):
        ex, ey = o + .24 * R, o + s * .42 * R
        if set == 'panda': c.bulat(ex - 6, ey, 78, '#45414a', 16, 26, 68)
        if set == 'cermin' and j != 2:
            s == -1 and c.tali([F(50, -60), F(50, 60)], 20, '#2c2a33'); c.tali([(ex - 20, ey + s * 50), (ex - 85, ey + s * 92)], 17, '#2c2a33'); c.bulat(ex, ey, 70, '#2c2a33', 26, 30, 66); c.tali([(ex - 34, ey - 22), (ex - 12, ey - 42)], 13, '#8f96b8')
        elif j in (0, 1):
            if set == 'lentik': [c.tali([(ex - 48 * np.cos(t), ey + s * 48 * np.sin(t)), (ex - 82 * np.cos(t), ey + s * 82 * np.sin(t))], 12, INK) for t in (.35, .85, 1.35)]
            c.bulat(ex, ey, 58, '#fffaf0', 24, 40); c.bulat(ex + 9, ey, 41, INK, 20, 32); c.bulat(ex + 1, ey - 15, 13, '#ffffff', 8); c.bulat(ex + 24, ey + 13, 6, '#ffffff', 5)
            if set == 'garang': c.tali([(ex - 28, ey + s * 58), (ex - 36, ey - s * 2), (ex - 14, ey - s * 52)], 24, INK)
        elif j == 2: c.tali([(ex + np.cos(t) * (4 + t * 3.6), ey + np.sin(t) * (4 + t * 3.6)) for t in np.arange(0, 13, .15)], 15, q if set != 'cermin' else INK)
        else: c.tali([(ex - 22 + 44 * np.cos(t), ey + 44 * np.sin(t)) for t in np.arange(-1.15, 1.16, .05)], 17, q)
        if set == 'misai': [c.tali([F(118, s * 88 + k * 16), F(150 - abs(k) * 6, s * 150 + k * 30)], 9, '#fffaf0') for k in (-1, 0, 1)]
        elif set != 'ninja': c.bulat(o + .6 * R, o + s * .62 * R, 27, '#ff8f8a', 11, 18)
    if set == 'ninja': c.poli([F(112, -175), F(190, -90), F(208, 0), F(190, 90), F(112, 175), F(136, 90), F(146, 0), F(136, -90)], '#3b3b47', 16, 20, 8); return c.siap(2, .5, .38, .3)
    m = INK if set != 'gelap' else '#f3ece0'
    if j == 1: c.bulat(o + .76 * R, o, 34, '#8e2f3c', 7, 9, 50); c.bulat(o + .7 * R, o, 16, '#ff9a96', 9, 14, 28)
    else: c.tali([(o + .73 * R + 13 * abs(np.sin(t)), o + t * 9.6) for t in np.arange(-PI, PI + .1, .1)], 13, m)
    if set == 'misai': c.bulat(*F(128, 0), 15, '#ff8f8a', 11, None, 21)
    if set == 'garang': [c.poli([F(163, s * 24), F(166, s * 44), F(192, s * 33)], '#fffaf0', 10, 8, 3) for s in (-1, 1)]
    return c.siap(2, .5, .38, .3)
MUKA = ['biasa', 'panda', 'garang', 'cermin', 'ninja', 'robot', 'lentik', 'misai', 'gelap']

# --- permukaan bola
def bola(w, f=None, spek=.16): c = Clay().bulat(o, o, 236, w, 150); f and f(c); return c.siap(6, 1.15, .62, spek)
def taburan(n, r=205, m=0.): return [(o + np.cos(i * 2.4 + m) * r * np.sqrt((i + .5) / n), o + np.sin(i * 2.4 + m) * r * np.sqrt((i + .5) / n), i) for i in range(n)]
def biji(w, n, a, b, h=10): return lambda c: [c.bulat(x, y, a, w, h, None, b, np.degrees(np.arctan2(y - o, x - o))) for x, y, i in taburan(n)]
def batang(W, n=22, p=26, t=14): return lambda c: [c.tali([(x, y), (x + p * np.cos(i * 1.7), y + p * np.sin(i * 1.7))], t, W[i % len(W)]) for x, y, i in taburan(n, 196)]
def belang(w, n=5, t=24):   # belang melengkung ikut bola
    def f(c):
        for k in np.linspace(-.78, .78, n): h = 222 * np.sqrt(1 - k * k); c.tali([(o + k * 225 + 13 * np.sin(u * 7 + k * 9), o + u * h) for u in np.linspace(-1, 1, 40)], t, w)
    return f
def loreng(w):   # loreng harimau/kucing: dari tepi ke dalam, tirus
    def f(c):
        for t in np.arange(0, 6.2, .5236): u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]]); L = 105 if round(t / .5236) % 2 else 70; c.poli([np.array([o, o]) + u * 228 + v * 21, np.array([o, o]) + u * (228 - L) + v * 6, np.array([o, o]) + u * 228 - v * 21], w, 9, 12, 5)
    return f
def tompokan(w, L): return lambda c: [c.poli([(o + x + np.cos(k) * r * (1 + .2 * np.sin(3 * k + x)), o + y + np.sin(k) * r * (.85 + .15 * np.cos(2 * k + y))) for k in np.arange(0, 6.28, .1)], w, 9, 14, 4) for x, y, r in L]
def duri(w): return lambda c: [(c.bulat(x, y, 34, w, 40, 34)) for x, y, i in taburan(30, 212)]
def bintang(W, n=9): return lambda c: [c.poli([(x + np.cos(k * PI / 5 + i) * (9 if k % 2 else 22) * s, y + np.sin(k * PI / 5 + i) * (9 if k % 2 else 22) * s) for k in range(10)], W[i % len(W)], 10, 9, 2) if i % 3 else c.bulat(x, y, 9, W[i % len(W)], 8) for x, y, i in taburan(n * 2, 200) for s in [1 + .35 * (i % 2)]]
def petak(w):   # corak nanas
    def f(c):
        for d in (-1, 1): [c.tali([(o + k + d * u, o + u) for u in range(-230, 231, 20) if (k + d * u) ** 2 + u * u < 224 ** 2], 11, w) for k in range(-300, 301, 86)]
        [c.bulat(o + x, o + y, 12, '#8a5a22', 10) for i in range(-3, 4) for j in range(-6, 7) for x, y in [(i * 86 + (j % 2) * 43, j * 43)] if x * x + y * y < 200 ** 2]
    return f
def paku(c): [c.bulat(o + np.cos(t) * 170, o + np.sin(t) * 170, 19, '#8d98a6', 14) for t in np.arange(.4, 6.6, .785)]; c.tali([(o + np.cos(t) * 112, o + np.sin(t) * 112) for t in np.arange(0, 6.4, .1)], 11, '#9aa5b3')
def lingkar(w): return lambda c: c.tali([(o + np.cos(t) * t * 11.5, o + np.sin(t) * t * 11.5) for t in np.arange(1, 18.5, .1)], 26, w)

# --- telinga (bawah kepala) dan topi (atas kepala, belakang mata)
def dua(f): return lambda c: [f(c, s) for s in (-1, 1)]
daun = lambda c, s: c.poli([F(-185, 0), F(-235, s * 66), F(-306, s * 76), F(-262, s * 22)], '#4e9a3a', 18, 22)
def daun1(c): c.poli([F(-185, 12), F(-235, 24), F(-306, -50), F(-240, -56), F(-190, -20)], '#4e9a3a', 18, 22)
def sesungut(a, b): return dua(lambda c, s: (c.tali([F(-150, s * 60), F(-215, s * 78), F(-262, s * 62)], 18, b), c.bulat(*F(-268, s * 60), 27, a)))
def gebu(w): return lambda c: ([c.bulat(*F(-215, s * 42), 46, w, 28) for s in (-1, 1)], c.bulat(*F(-248, 0), 50, w, 34))
def sirip(w): return dua(lambda c, s: [c.bulat(*F(-26 + k * 40, s * (226 + (k == 0) * 26)), 33, w, 22) for k in (-1, 1, 0)])
def bulatT(a, b=None): return dua(lambda c, s: (c.bulat(*F(-156, s * 156), 70, a, 38, 46), b and c.bulat(*F(-166, s * 164), 38, b, 14, 20)))
def tanduk(w): return dua(lambda c, s: c.poli([F(-130, s * 90), F(-190, s * 150), F(-296, s * 128), F(-236, s * 104), F(-190, s * 50)], w, 26, 26))
def runcing(a, b): return dua(lambda c, s: (c.poli([F(-70, s * 185), F(-185, s * 262), F(-205, s * 70)], a, 34, 34, 9), c.poli([F(-105, s * 188), F(-176, s * 236), F(-186, s * 130)], b, 10, 14, 6)))
def panjangT(a, b): return dua(lambda c, s: (c.bulat(*F(-225, s * 92), 92, a, 34, 36, 40, s * -14), c.bulat(*F(-232, s * 95), 66, b, 10, 14, 19, s * -14)))
def lembuT(c): dua(lambda c, s: (c.bulat(*F(-95, s * 222), 40, '#45414a', 24, 28, 62, s * 22), c.poli([F(-165, s * 105), F(-262, s * 128), F(-282, s * 76), F(-236, s * 92), F(-190, s * 60)], '#f0dcb4', 26, 24)))(c)
def zirafahT(c): dua(lambda c, s: (c.bulat(*F(-110, s * 215), 34, '#f0c053', 22, 26, 56, s * 25), c.tali([F(-180, s * 62), F(-262, s * 72)], 26, '#f0c053'), c.bulat(*F(-270, s * 73), 27, '#8a5230')))(c)
def nanasT(c): [c.poli([F(-170 * np.cos(t) + 22 * np.sin(t), 170 * np.sin(t) + 22 * np.cos(t)), F(-L * np.cos(t), L * np.sin(t)), F(-170 * np.cos(t) - 22 * np.sin(t), 170 * np.sin(t) - 22 * np.cos(t))], w, 26, 20, 3) for t, L, w in [(-.62, 280, '#4e9a3a'), (.62, 280, '#4e9a3a'), (-.32, 305, '#5dab47'), (.32, 305, '#5dab47'), (0, 316, '#6dbb55')]]
def ikat(c): [c.poli([F(-190, s * 8), F(-250, s * 60 - 12), F(-308, s * 52 + 14), F(-296, s * 16 + 14), F(-240, s * 14)], '#d8403f', 18, 18, 5) for s in (-1, 1)]; c.bulat(*F(-208, 0), 30, '#c23434', 26)
def antena(c): c.tali([F(-190, 0), F(-262, 0)], 20, '#8d98a6'); c.bulat(*F(-276, 0), 32, '#f0564a'); [c.bulat(*F(-10, s * 218), 42, '#8d98a6', 24, 20, 26) for s in (-1, 1)]
def unikornT(c): dua(lambda c, s: c.poli([F(-90, s * 175), F(-190, s * 245), F(-185, s * 90)], '#f7f2ec', 28, 30, 8))(c); [c.bulat(*F(-215 - 12 * (i % 2), y), 44, w, 30) for i, (y, w) in enumerate([(-70, '#f7a8bd'), (0, '#c4a8e8'), (70, '#9fd9d0')])]
def mahkotaDaun(w, n=5, L=128, x0=-118): return lambda c: ([c.poli([F(x0 + 26 * np.cos(t - .9), 26 * np.sin(t - .9)), F(x0 + L * .62 * np.cos(t - .28), L * .62 * np.sin(t - .28)), F(x0 + L * np.cos(t), L * np.sin(t)), F(x0 + L * .62 * np.cos(t + .28), L * .62 * np.sin(t + .28)), F(x0 + 26 * np.cos(t + .9), 26 * np.sin(t + .9))], w, 16, 18, 4) for t in np.arange(n) * 2 * PI / n + PI], c.bulat(*F(x0, 0), 20, w, 24))
def tangkai(c): c.tali([F(-110 + 52 * np.cos(t) * (1 - t / 13), 52 * np.sin(t) * (1 - t / 13)) for t in np.arange(0, 9, .15)], 20, '#4e9a3a')
def ceri(c): c.bulat(*F(-105, 0), 74, '#fff6e6', 22, 30); [c.bulat(*F(-105 + 60 * np.cos(t), 60 * np.sin(t)), 26, '#fff6e6', 18) for t in np.arange(0, 6.2, .785)]; c.bulat(*F(-105, 0), 44, '#d8303f', 44); c.tali([F(-112, -10), F(-150, -48), F(-196, -50)], 11, '#4e7a34')
def tandukUni(c): c.poli([F(-60, -40), F(-60, 40), F(-226, 0)], '#f7cf5a', 40, 34, 6); [c.tali([F(-78 - i * 32, -34 + i * 7), F(-94 - i * 32, 34 - i * 7)], 9, '#e0a52e') for i in range(4)]
def butir(c): batang(['#fff6e0', '#ffd34f', '#6fc0e4', '#8fd07a'], 9, 26, 15)(type('G', (), {'tali': lambda s, p, t, w: c.tali([(x * .42 + o * .58 - 105, y * .62 + o * .38) for x, y in p], t, w)})())
def tompokTopi(w): return lambda c: c.poli([F(-190, -60), F(-120, -128), F(-40, -110), F(-62, -40), F(-120, -10)], w, 10, 16, 10)
def loregTopi(w): return lambda c: [c.poli([F(-60 - i * 44, -52 + i * 6), F(-78 - i * 44, 0), F(-60 - i * 44, 52 - i * 6), F(-44 - i * 44, 0)], w, 11, 12, 5) for i in range(3)]
def antenaKumbang(c): c.tali([F(-205, 0), F(-40, 0)], 13, '#3a333c')

# nama: (senarai bola, telinga, topi). Bola pertama juga jadi kepala. Corak badan, muka dan syarat buka ada dalam game.js (KULIT)
B = bola
ULAR = {
    'pandan': (lambda: [B('#7fbf4d'), B('#cfe39a')], dua(daun), None), 'oren': (lambda: [B('#ee8b35'), B('#f8c793')], daun1, None),
    'lebah': (lambda: [B('#f0bd35'), B('#70472f')], sesungut('#f0bd35', '#70472f'), None), 'awan': (lambda: [B('#79b9e3'), B('#f3f1ea')], gebu('#f3f1ea'), None),
    'laut': (lambda: [B('#35b3a8'), B('#a8ddd0')], sirip('#a8ddd0'), None), 'koko': (lambda: [B('#94613f'), B('#ecd2ab')], bulatT('#94613f', '#ecd2ab'), None),
    'panda': (lambda: [B('#f1ede4'), B('#45414a')], bulatT('#45414a'), None), 'naga': (lambda: [B('#d8483f'), B('#efb23c')], tanduk('#efb23c'), None),
    'tembikai': (lambda: [B('#79bf55', belang('#2f7a3c')), B('#e8564f', biji('#3a2a2a', 15, 13, 8)), B('#eef0c8')], None, tangkai),
    'strawberi': (lambda: [B('#e0434b', biji('#ffe08a', 20, 11, 7)), B('#f9c3c6')], None, mahkotaDaun('#4e9a3a')),
    'nanas': (lambda: [B('#f2bd38', petak('#d99526')), B('#f8dc86')], nanasT, None),
    'manggis': (lambda: [B('#7a3a63'), B('#f6efe2', belang('#e6dac6', 4, 16))], None, mahkotaDaun('#7fae4c', 4, 118)),
    'durian': (lambda: [B('#a3b545', duri('#b5c552')), B('#f6d873')], daun1, None),
    'donat': (lambda: [B('#f49db0', batang(['#fff6e0', '#ffd34f', '#6fc0e4', '#8fd07a'])), B('#dca268')], None, butir),
    'onde': (lambda: [B('#74b04a', batang(['#fdf8ea'], 34, 22, 12)), B('#8a5230')], None, None),
    'aiskrim': (lambda: [B('#f6a9b8'), B('#fbeecb'), B('#8a5a3f')], None, ceri), 'lapis': (lambda: [B('#f08aa2'), B('#fbf3e6'), B('#8ccb78')], None, None),
    'kucing': (lambda: [B('#a9a6ab', loreng('#77747d')), B('#f4eee4')], runcing('#a9a6ab', '#f7b0b0'), loregTopi('#77747d')),
    'arnab': (lambda: [B('#f7f2ea'), B('#f9c6cc')], panjangT('#f7f2ea', '#f7a9b2'), None),
    'lembu': (lambda: [B('#f5f0e6', tompokan('#45414a', [(-120, -90, 74), (110, -140, 52), (130, 80, 78), (-90, 130, 62), (10, 10, 34)])), B('#f5f0e6', tompokan('#45414a', [(-150, 40, 60), (40, -150, 66), (60, 130, 70), (160, -30, 48)]))], lembuT, tompokTopi('#45414a')),
    'kumbang': (lambda: [B('#dc3f3a', tompokan('#3a333c', [(-120, -100, 44), (110, -120, 40), (-130, 90, 40), (120, 110, 46), (0, 0, 40), (0, -190, 30), (0, 190, 30)])), B('#3a333c')], sesungut('#3a333c', '#3a333c'), antenaKumbang),
    'zirafah': (lambda: [B('#f0c053', tompokan('#9a5f36', [(-130, -80, 56), (-20, -150, 46), (110, -100, 58), (-10, -20, 46), (150, 30, 46), (-140, 70, 50), (-30, 110, 54), (90, 130, 52)])), B('#f7dc9a')], zirafahT, None),
    'harimau': (lambda: [B('#ef8f35', loreng('#3a2f33')), B('#f9e6c8')], bulatT('#ef8f35', '#f9e6c8'), loregTopi('#3a2f33')),
    'pelangi': (lambda: [B(w) for w in ('#e5544d', '#f0903c', '#f3cc45', '#76bf5a', '#4fa3dc', '#9a76d0')], gebu('#fbf6ee'), None),
    'unikorn': (lambda: [B('#f7f2ec'), B('#f7a8bd'), B('#c4a8e8'), B('#9fd9d0')], unikornT, tandukUni),
    'robot': (lambda: [B('#bcc6d1', paku, .34), B('#4f8fc4', None, .3)], antena, None), 'ninja': (lambda: [B('#3b3b47'), B('#d8403f')], ikat, None),
    'hantu': (lambda: [B('#f4f2f8'), B('#cfc6ea')], gebu('#cfc6ea'), None),
    'galaksi': (lambda: [B('#343a78', bintang(['#ffe58a', '#ffffff', '#9fd4ff'])), B('#7450a8', bintang(['#ffc2dc', '#ffffff'], 7))], sesungut('#ffe58a', '#7450a8'), None),
    'emas': (lambda: [B('#f2b92e', None, .5), B('#fbe08a', lingkar('#f0c04a'), .45)], None, None),
}
def lapis(f): c = Clay(); f and f(c); return c.siap(1, .7, .45)
def ular(n): b, t, a = ULAR[n]; simpan([lapis(t), lapis(a), *b()], 'ular_' + n, 256)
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
    import sys
    from multiprocessing import Pool
    with Pool(2) as P: P.map(ular, sys.argv[1:] or list(ULAR), 1)   # beri nama ular untuk buat semula yang itu sahaja
    for m in MUKA: simpan([muka(j, m) for j in range(4)], 'muka_' + m, 256)
    if sys.argv[1:]: sys.exit()
    dekat = lambda L: [a[45:-45, 45:-45] for a in L]; simpan(dekat(makan_besar()), 'makan_besar', 256); simpan(dekat(makan_kecil()), 'makan_kecil', 256); simpan(hiasan(), 'hiasan', 256); tanah(); pagar(); mahkota(); tekstur(); logo()
    l = [*('muka_' + m for m in MUKA), *('ular_' + n for n in ULAR), 'makan_besar', 'makan_kecil', 'hiasan', 'tanah', 'luar', 'pagar', 'mahkota'] + (['logo'] if os.path.exists(D + 'logo.webp') else []); json.dump(l, open(D + 'list.json', 'w')); print(len(l), 'siap')
