"""Barang bilik: makanan dari helaian DesaKu (perlu salinan repo desaku) dan mainan yang dilukis dengan kod.
python3 my-little-world/alat/barang.py <folder desaku/kebun>"""
import sys,re,json,io,os
from PIL import Image
D=sys.argv[1];O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/art/barang/'
K=json.loads(re.search(r'KOTAK = (.*);',open(D+'/ikon.js').read()).group(1))
M={'ikanmentah':('ikan',0),'sup':('masakan',2),'jagungbakar':('masakan',3),'rojak':('masakan',4),'udang':('masakan',7),'jagung':('tanaman',11),'tembikai':('tanaman',15),'nanas':('tanaman',19),'telur':('ternak',0),'dadar':('ternak',3),'bahulu':('ternak',4)}
for n,(h,i) in M.items():
    x,y,w,t=K[h][i];im=Image.open(f'{D}/art/{h}.webp').convert('RGBA').crop((round(x),round(y),round(x+w),round(y+t)));im.save(f'{O}{n}.webp',quality=90,method=6)
S='stroke="#5a3524" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'
def g(i,a,b):return f'<radialGradient id="{i}" cx=".36" cy=".3" r=".85"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient>'
def p(d,c,s=S):return f'<path d="{d}" fill="{c}" {s}/>'
def e(x,y,a,b,c,s=S):return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{c}" {s}/>'
T={
'bola':g('a','#fff','#e9dccb')+e(80,80,66,66,'url(#a)')+p('M80 14Q46 50 60 80T80 146Q30 140 16 96Q10 40 80 14Z','#f0746c')+p('M80 14Q128 22 143 62Q118 74 92 70Q72 44 80 14Z','#f7c85a')+p('M80 146Q84 112 104 98Q126 92 144 98Q126 142 80 146Z','#74b8d8')+e(56,42,14,9,'#fff8','' ),
'teddy':g('b','#dda671','#b97843')+g('c','#f8dfba','#ecc797')+e(38,34,18,18,'url(#b)')+e(110,34,18,18,'url(#b)')+e(38,34,8,8,'#f3cfa6','')+e(110,34,8,8,'#f3cfa6','')+e(26,112,17,25,'url(#b)')+e(122,112,17,25,'url(#b)')+e(44,154,21,18,'url(#b)')+e(104,154,21,18,'url(#b)')+e(74,122,43,42,'url(#b)')+e(74,126,24,25,'url(#c)','')+e(74,58,47,43,'url(#b)')+e(74,72,20,15,'url(#c)','')+'<g fill="#4a2a1b"><circle cx="56" cy="54" r="5"/><circle cx="92" cy="54" r="5"/><ellipse cx="74" cy="65" rx="7" ry="5"/></g><path d="M66 76Q74 83 82 76" fill="none" stroke="#4a2a1b" stroke-width="3" stroke-linecap="round"/>'+p('M74 98L48 88V112ZM74 98L100 88V112Z','#ef7480')+e(74,99,7,7,'#f59ba3'),
'kereta':g('d','#ff9a86','#e0564e')+p('M14 98Q12 72 38 66L58 38Q64 30 76 30H126Q138 30 146 42L160 66Q188 68 188 92V104Q188 112 178 112H22Q14 112 14 98Z','url(#d)')+p('M66 64L80 44H104V64ZM114 44H128L142 64H114Z','#cfeaf4')+e(178,84,7,8,'#ffe08a')+e(54,112,22,22,'#5d4a45')+e(54,112,10,10,'#f3e4cf')+e(148,112,22,22,'#5d4a45')+e(148,112,10,10,'#f3e4cf')+p('M88 80H112','none')+'<path d="M36 76Q48 72 58 73" stroke="#fff9" stroke-width="6" stroke-linecap="round" fill="none"/>',
'belon':g('f','#ffc4d2','#ef7f9d')+'<path d="M62 146Q76 172 60 196T66 236" fill="none" stroke="#8a6a58" stroke-width="3.5"/>'+p('M62 138L52 150H72Z','#ef7f9d')+e(62,74,50,64,'url(#f)')+'<path d="M36 46Q42 30 56 26" stroke="#fffc" stroke-width="9" stroke-linecap="round" fill="none"/>',
'blok':''.join(p(f'M{x} {y}H{x+58}V{y+58}H{x}Z',c)+f'<path d="M{x+7} {y+8}H{x+50}" stroke="#fff8" stroke-width="5" stroke-linecap="round"/>' for x,y,c in((8,70,'#f7c85a'),(70,70,'#7cc3a4'),(40,8,'#8fb6e6')))+p('M37 82L42 94L54 95L45 103L48 115L37 108L26 115L29 103L20 95L32 94Z','#fff4d6')+e(99,99,15,15,'#fff4d6')+p('M69 52Q50 40 56 28Q64 20 69 31Q74 20 82 28Q88 40 69 52Z','#fff4d6'),
'buku':p('M12 26Q50 10 88 28Q126 10 164 26V126Q126 112 88 130Q50 112 12 126Z','#c9685f')+p('M20 20Q54 6 88 24V122Q54 106 20 118Z','#fff6e2')+p('M156 20Q122 6 88 24V122Q122 106 156 118Z','#fff6e2')+p('M36 46Q54 38 72 48V82Q54 72 36 80Z','#a9d8c4')+e(60,56,6,6,'#f7c85a','')+'<path d="M104 46Q122 38 140 44M104 62Q122 54 140 60M104 78Q122 70 140 76M104 94Q120 88 132 91" stroke="#b69c83" stroke-width="4" fill="none" stroke-linecap="round"/>',
'itik':g('h','#ffe98a','#f4bf35')+p('M20 92Q14 66 40 70Q50 74 58 70Q46 56 50 38Q56 14 82 16Q108 18 110 42Q110 58 100 68Q132 70 134 100Q134 132 84 132Q32 132 20 92Z','url(#h)')+p('M108 38L134 44L110 54Z','#f08a45')+'<circle cx="90" cy="38" r="5.5" fill="#4a2a1b"/>'+p('M62 92Q80 84 98 94Q92 114 74 110Q62 106 62 92Z','#f7cf55'),
'epal':g('i','#ff9b86','#d9483f')+p('M70 40Q38 22 18 52Q4 84 32 118Q50 138 70 126Q90 138 108 118Q136 84 122 52Q102 22 70 40Z','url(#i)')+p('M70 40Q68 22 78 10','none')+p('M76 24Q92 4 112 14Q104 34 76 24Z','#8cc06a')+'<path d="M32 60Q38 48 50 48" stroke="#fffb" stroke-width="8" fill="none" stroke-linecap="round"/>',
'susu':p('M28 44H92V146Q92 156 82 156H38Q28 156 28 146Z','#f3fbff')+p('M28 74H92V146Q92 156 82 156H38Q28 156 28 146Z','#fffdf5')+p('M40 90Q52 82 58 94T80 100Q82 122 62 118T40 90Z','#8a6a58','')+p('M52 44L68 6L82 10','none')+'<path d="M53 43L68 8L82 11" stroke="#ef7480" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
'aiskrim':p('M34 74L64 160L94 74Z','#e9b26d')+'<path d="M44 84L74 128M60 78L82 106M84 84L56 132M68 78L48 108" stroke="#b97c40" stroke-width="3.5"/>'+e(64,54,38,38,'#ffb9c8')+p('M27 62Q34 80 46 72Q54 84 64 74Q76 84 84 72Q96 80 101 60Q92 92 64 90Q36 92 27 62Z','#ffb9c8')+e(64,18,9,9,'#e5474f')+'<path d="M42 40Q48 28 58 27" stroke="#fffc" stroke-width="7" fill="none" stroke-linecap="round"/>',
}
from playwright.sync_api import sync_playwright
with sync_playwright() as q:
    pg=q.chromium.launch().new_page(viewport={'width':300,'height':300})
    for n,b in T.items():
        pg.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="-5 -5 260 260">{b}</svg>')
        im=Image.open(io.BytesIO(pg.screenshot(omit_background=True)));im.crop(im.getchannel('A').getbbox()).save(f'{O}{n}.webp',quality=92,method=6)
