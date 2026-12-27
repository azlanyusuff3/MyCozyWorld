# Render model.js -> cozy-robo/atlas<tahap>_<hash>.webp + atlas.js, dan kemas kini sw.js
#   sekali: mkdir -p /tmp/crbuild && cd /tmp/crbuild && npm i three@0.160 esbuild   (atau CRBUILD=folder lain)
#   python3 cozy-robo/alat/render.py [awalan]     awalan = render semula model tertentu sahaja, contohnya "gerudi_"
import base64,glob,hashlib,json,os,re,subprocess,sys
from multiprocessing import Pool
import numpy as np
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__));B=os.environ.get('CRBUILD','/tmp/crbuild');O=B+'/out';os.makedirs(O,exist_ok=True)
Z=3 # piksel atlas untuk setiap unit dunia (render 6, kecilkan 2x)
def kerja(L):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        w=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=w.new_page();g.set_default_timeout(580000)
        g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text[:500]) if m.type=='error' else 0);g.set_content('<body></body>');g.add_script_tag(path=B+'/m.js')
        if L is None:return g.evaluate('NAMA')
        for n,h in L:
            u,a=g.evaluate('a=>snap(...a)',[n,900 if n.startswith('rantai') else 1440 if 'senjata' in n else 1104 if 'kepala' in n or n=='garuda_badan' else 804,h]);open(f'{O}/{h}_{n}.png','wb').write(base64.b64decode(u.split(',')[1]));json.dump(a,open(f'{O}/{h}_{n}.a','w'))
def potong(n):
    p=np.asarray(Image.open(f'{O}/{n}.png')).astype(np.float32);h=p.shape[0];p[...,:3]*=p[...,3:]/255;p=p.reshape(h//2,2,h//2,2,4).mean((1,3));a=p[...,3:]
    q=Image.fromarray(np.dstack([p[...,:3]*255/np.maximum(a,1),a]).clip(0,255).astype('uint8'));r=q.convert('RGB').filter(ImageFilter.UnsharpMask(1.2,50,2));r.putalpha(q.getchannel('A'));b=r.getchannel('A').point(lambda v:255*(v>8)).getbbox()
    if min(b)<2 or max(b)>h//2-2:print('TERPOTONG',n,b)
    return r.crop(b),h//4-b[0],h//4-b[1]
if __name__=='__main__': # python3 render.py [sebahagian nama,...] [tahap 0/1/2]
    subprocess.run([B+'/node_modules/.bin/esbuild',D+'/model.js','--bundle','--minify','--outfile='+B+'/m.js','--log-level=error'],check=True,env={**os.environ,'NODE_PATH':B+'/node_modules'})
    aw=sys.argv[1] if len(sys.argv)>1 else '';H=[int(sys.argv[2])] if len(sys.argv)>2 else [0,1,2];N=kerja(None);K=[(n,h) for h in H for n in N if any(a in n for a in aw.split(','))];c=os.cpu_count() or 2
    with Pool(c) as P:P.map(kerja,[K[i::c] for i in range(c)])
    MM=[];F2=[];BY=[]
    for h in range(3): # satu atlas setiap tahap
        F=sorted([(n,*potong(f'{h}_{n}')) for n in N],key=lambda q:-q[1].height);W=2048;x=y=r=0;M={};S=Image.new('RGBA',(W,6000))
        for n,im,ax,ay in F:
            if x+im.width>W:x=0;y+=r+3;r=0
            S.paste(im,(x,y));M[n]=[x,y,im.width,im.height,ax,ay,round(json.load(open(f'{O}/{h}_{n}.a')),3)];x+=im.width+3;r=max(r,im.height)
        S=S.crop((0,0,W,y+r));f=f'{O}/a{h}.webp';S.save(f,quality=86,method=6,alpha_quality=90);MM.append(M);b=open(f,'rb').read();F2.append(f'atlas{h}_{hashlib.md5(b).hexdigest()[:8]}.webp');BY.append(b);print(h,S.size,len(b)//1024,'KB',len(M))
    open(D+'/../atlas.js','w').write('// Dijana oleh alat/render.py: nama -> [x, y, w, h, sendi x, sendi y, sudut], satu peta setiap tahap\nwindow.CR_ATLAS='+json.dumps({'z':Z,'f':F2,'m':MM},separators=(',',':'))+';\n')
    # nama fail ikut isi: gambar baru = nama baru, jadi cache lama tak mungkin bercampur dengan peta baru
    for f in glob.glob(D+'/../atlas*.webp'):os.remove(f)
    for f,b in zip(F2,BY):open(D+'/../'+f,'wb').write(b)
    s=open(D+'/../../sw.js').read();s=re.sub(r"(?:'cozy-robo/atlas[^']*\.webp', )+",''.join(f"'cozy-robo/{f}', " for f in F2),s);open(D+'/../../sw.js','w').write(s)
