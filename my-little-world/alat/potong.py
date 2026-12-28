"""Potong art ChatGPT:  python3 my-little-world/alat/potong.py
art-asal/*.png (latar magenta #FF00FF atau hijau #00FF00) -> art/*.webp + art/senarai.js"""
from PIL import Image, ImageFilter
import numpy as np, glob, os, json, sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ASAL=R+'/art-asal/'; ART=R+'/art/'
LEBAR=dict(mall=196,rumah_1=170,sekolah=250,warung=172,kedai=176)
def kunci(im):
    c=np.asarray(im.convert('RGB')).astype(np.float32); s=np.concatenate([c[:6,:6],c[:6,-6:],c[-6:,:6],c[-6:,-6:]]).reshape(-1,3).mean(0)
    hijau=s[1]>s[0]
    if min(abs(s-[0,255,0]).max(),abs(s-[255,0,255]).max())>70: raise ValueError('latar bukan magenta atau hijau rata')
    m=(c[...,1]-np.maximum(c[...,0],c[...,2])) if hijau else (np.minimum(c[...,0],c[...,2])-c[...,1])
    a=1-np.clip((m-45)/170,0,1)
    dk=np.asarray(Image.fromarray(((m>190)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0; a=np.where(dk,a,1)  # warna baju di dalam badan tak disentuh
    rgb=(c-(1-a[...,None])*(np.array([0,255,0]) if hijau else np.array([255,0,255])))/np.maximum(a[...,None],.05)
    tepi=np.asarray(Image.fromarray(((a<.98)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0
    if hijau: rgb[...,1]=np.where(tepi,np.minimum(rgb[...,1],np.maximum(rgb[...,0],rgb[...,2])),rgb[...,1])
    else: x=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1],0,255)*tepi; rgb[...,0]-=x*.6; rgb[...,2]-=x
    o=np.dstack([rgb,a*255]).clip(0,255).astype('uint8'); o[a<.03]=0
    return Image.fromarray(o)
def kecil(im,k):
    p=np.asarray(im).astype(np.float32); p[...,:3]*=p[...,3:]/255; sz=(max(1,round(im.width*k)),max(1,round(im.height*k)))
    ch=[np.asarray(Image.fromarray(p[...,i]).resize(sz,Image.LANCZOS)) for i in range(4)]; A=np.clip(ch[3],0,255)
    return Image.fromarray(np.dstack([np.where(A>0,ch[i]*255/np.maximum(A,1),0) for i in range(3)]+[A]).clip(0,255).astype('uint8'))
def jalur(ok,n,paksi):
    """cari n kumpulan berasingan; pulang [(mula, akhir)]"""
    v=np.where(ok)[0]; g=np.split(v,np.where(np.diff(v)>4)[0]+1); g=[(x[0],x[-1]+1) for x in g if x[-1]-x[0]>18]
    if len(g)!=n: raise ValueError(f'jumpa {len(g)} {paksi}, sepatutnya {n}')
    return g
def jalan(im,n):
    a=np.asarray(im.getchannel('A'))>60; kucing=n=='jalan_oyen'; S=[]
    for y0,y1 in jalur(a.any(1),2,'baris'):
        try: L=jalur(a[y0:y1].any(0),5,'lajur')
        except ValueError as e: print('  amaran',n,e,'- guna lajur sama lebar'); L=[(round(i*im.width/5),round((i+1)*im.width/5)) for i in range(5)]
        S.append([im.crop((x0,y0,x1,y1)) for x0,x1 in L])
    S=[[x.crop(x.getchannel('A').point(lambda v:255*(v>60)).getbbox()) for x in b] for b in S]
    W,H=(360,300) if kucing else (330,450); T=H*.96; o=Image.new('RGBA',(W*5,H*2))
    for b in (0,1):
        rujuk=np.median([x.height for x in S[b]])                    # ralat saiz kecil antara pose diratakan ikut barisan
        for c,x in enumerate(S[b]):
            k=T/rujuk
            if not kucing and abs(x.height/rujuk-1)>.03: k=T/x.height
            x=kecil(x,k); al=np.asarray(x.getchannel('A'))>60; ks=np.where(al[:round(T*.35)].any(0))[0]
            cx=x.width//2 if kucing else (ks[0]+ks[-1])//2             # kepala sentiasa di tengah: badan tak bergegar
            px=min(max(W//2-cx,0),W-x.width) if x.width<=W else 0; o.alpha_composite(x.crop((0,max(0,x.height-H),min(W,x.width),x.height)),(c*W+px,b*H+max(0,H-x.height)))
    return [(n,o)]
def muka(im,n):
    a=np.asarray(im.getchannel('A'))>60; L=[im.crop((x0,0,x1,im.height)) for x0,x1 in jalur(a.any(0),3,'muka')]
    L=[x.crop(x.getchannel('A').point(lambda v:255*(v>60)).getbbox()) for x in L]; return [(f'{n}_{i}',kecil(x,400/x.height)) for i,x in enumerate(L)]
def satu(im,n):
    im=im.crop(im.getchannel('A').point(lambda v:255*(v>60)).getbbox()); return [(n,kecil(im,min(1,LEBAR.get(n,180)*2.8/im.width)))]
if __name__=='__main__':
    siap=[];gagal=0
    for f in sorted(glob.glob(ASAL+'*.png')):
        n=os.path.basename(f)[:-4]
        if n=='lia_badan' or n.rstrip('0123456789') in ('gaun','atas','luar','bawah','kasut','rambut','aksesori','beg'):continue  # patung kertas: lihat patung.py
        try:
            im=Image.open(f);im.load()
            if n.startswith('bilik_'): im.convert('RGB').resize((1672,round(1672*im.height/im.width)),Image.LANCZOS).save(f'{R}/{dict(bilik_mandi="bath",bilik_tidur="bed")[n]}.webp',quality=86,method=6);print('OK',n);continue
            im=kunci(im); h=jalan(im,n) if n.startswith('jalan_') else muka(im,n) if n.startswith('muka_') else satu(im,n)
        except Exception as e: print('GAGAL',n,'-',e);gagal=1;continue
        for m,x in h: x.save(f'{ART}{m}.webp',quality=88,method=6);siap.append(m)
        print('OK',n)
    open(ART+'senarai.js','w').write('// dijana oleh alat/potong.py: art baru yang dah siap dipotong\nconst ART='+json.dumps(siap)+'\n'); sys.exit(gagal)
