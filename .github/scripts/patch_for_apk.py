"""Ubah suai fail web untuk APK (Capacitor).
Capacitor tak auto-bukak index.html dalam folder: link 'cozy-chess/' akan
jatuh balik ke index.html utama. Jadi tambah 'index.html' pada semua link folder.
Service worker pula tak perlu dalam APK (semua fail dah ada dalam APK)."""
import pathlib, re, sys
www = pathlib.Path(sys.argv[1])
pat = re.compile(r'href=(["\'])((?:\.\./|\./)?(?:[A-Za-z0-9_-]+/)*)\1')
def fix(m):
    v = m.group(2)
    if not v: return m.group(0)
    if not v.endswith('/'): return m.group(0)
    return f'href={m.group(1)}{v}index.html{m.group(1)}'
n = 0
for f in www.rglob('*'):
    if f.suffix not in ('.html', '.js') or f.name == 'sw.js': continue
    s = f.read_text(encoding='utf-8')
    t = pat.sub(fix, s)
    if t != s:
        f.write_text(t, encoding='utf-8'); n += 1; print('patched', f.relative_to(www))
sw = www / 'sw.js'
ver = re.search(r"^.*VERSION\s*=.*$", sw.read_text(encoding='utf-8'), re.M)
sw.write_text((ver.group(0) + '\n' if ver else '') +
  "self.addEventListener('install',()=>self.skipWaiting());\n"
  "self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>self.clients.claim())));\n",
  encoding='utf-8')
print('files patched:', n)
