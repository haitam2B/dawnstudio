import numpy as np, json, sys
from PIL import Image, ImageFilter
R='/home/claude/f44/raw/';O='/home/claude/f44/out/'
def save(im,name,q=80):im.save(O+name,'WEBP',quality=q,method=6)
# photos / images
for src,name,w in [('i-001','f40_maranello',900),('i-002','enzo',520),('i-004','sf26_launch',1300),('i-006','lewis_podium',641),('i-007','helmet',494),('i-008','rencontre',533),('i-013','f44_render',1536),('i-010','d_nez',480),('i-011','d_flanc',523),('i-012','d_pont',496),('i-000','cover',1536)]:
    im=Image.open(R+src+'.jpg').convert('RGB')
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    save(im,name+'.webp',82)
# planches
boards={'f40':'i-003','sf26':'i-005','f44':'i-009'}
for k,src in boards.items():save(Image.open(R+src+'.jpg').convert('RGB'),k+'_board.webp',80)
# pièces détachées (coordonnées en px de l'image source) : x0,y0,x1,y1
P={
 'f40':[('aileron',80,250,540,410),('prise',330,350,440,500),('nez',880,380,1250,520),('ligne',270,495,700,565),('roue_ar',140,425,330,665),('roue_av',680,455,870,725)],
 'sf26':[('aile_ar',70,220,560,600),('ponton',560,250,1120,500),('aile_av',1110,290,1490,470),('roue_ar',465,385,795,725),('roue_av',1245,195,1425,430)],
 'f44':[('pont',70,40,620,175),('flanc',430,245,730,405),('nez',1170,185,1490,415),('roue_ar',190,185,445,445),('roue_av',950,180,1205,445)]}
meta={}
for k,src in boards.items():
    im=Image.open(R+src+'.jpg').convert('RGB');W,H=im.size;meta[k]={'w':W,'h':H,'p':[]}
    for (n,x0,y0,x1,y1) in P[k]:
        c=im.crop((x0,y0,x1,y1)).convert('RGBA');w,h=c.size;f=max(4,int(min(w,h)*.09))
        m=Image.new('L',(w,h),0);a=np.zeros((h,w),np.float32);a[f:h-f,f:w-f]=255
        mm=Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(f*.55));c.putalpha(mm)
        save(c,f'{k}_{n}.webp',82)
        meta[k]['p'].append({'n':n,'x':x0/W,'y':y0/H,'w':(x1-x0)/W,'h':(y1-y0)/H})
# tracés : line-art + ordre de dessin
def lineart(src,ink,key,N=2600):
    im=Image.open(R+src+'.jpg').convert('L');W,H=im.size
    a=np.asarray(im,np.float32)
    g1=np.asarray(im.filter(ImageFilter.GaussianBlur(1.1)),np.float32);g2=np.asarray(im.filter(ImageFilter.GaussianBlur(3.2)),np.float32)
    d=g1-g2;al=np.clip((-d-4)*14,0,255)
    al=np.maximum(al,np.clip((95-a)*3.2,0,255)*.85)
    rgba=np.zeros((H,W,4),np.uint8);rgba[...,0],rgba[...,1],rgba[...,2]=ink;rgba[...,3]=al.astype(np.uint8)
    save(Image.fromarray(rgba,'RGBA'),key+'_line.webp',80)
    # points ordonnés (plus proche voisin glouton)
    s=4;small=al[::s,::s];ys,xs=np.nonzero(small>140)
    rng=np.random.default_rng(7);idx=rng.choice(len(xs),min(N,len(xs)),replace=False)
    pts=np.stack([xs[idx]*s,ys[idx]*s],1).astype(np.float32)
    used=np.zeros(len(pts),bool);order=[];cur=int(np.argmin(pts[:,0]))
    for _ in range(len(pts)):
        used[cur]=True;order.append(cur)
        d2=((pts-pts[cur])**2).sum(1);d2[used]=1e18;nx=int(np.argmin(d2))
        if d2[nx]>=1e18:break
        cur=nx
    o=pts[order];return [int(v) for v in np.round(np.stack([o[:,0]/W*1000,o[:,1]/H*1000],1)).astype(int).ravel()]
meta['draw']={'cover':lineart('i-000',(74,44,23),'cover'),'f40':lineart('i-003',(74,44,23),'f40'),'sf26':lineart('i-005',(74,44,23),'sf26'),'f44':lineart('i-009',(40,30,30),'f44')}
# papier usé (tuilable)
rng=np.random.default_rng(3);S=768
def noise(scale):
    n=rng.standard_normal((S,S));F=np.fft.fft2(n);fy=np.fft.fftfreq(S)[:,None];fx=np.fft.fftfreq(S)[None,:];r=np.sqrt(fx*fx+fy*fy)
    F*=np.exp(-(r*scale)**2);x=np.real(np.fft.ifft2(F));return (x-x.mean())/x.std()
n=noise(18)*.55+noise(60)*.9+noise(4)*.25
fib=rng.standard_normal((S,S));fib=np.asarray(Image.fromarray(((fib*20+128).clip(0,255)).astype(np.uint8)).filter(ImageFilter.BoxBlur(1)),np.float32)/128-1
base=np.array([236,224,196],np.float32)
img=base[None,None,:]+n[...,None]*np.array([7,8,11])+fib[...,None]*3.5
st=noise(90);img-=np.clip(st-1.3,0,3)[...,None]*np.array([14,20,30])
save(Image.fromarray(img.clip(0,255).astype(np.uint8)),'paper.webp',76)
json.dump(meta,open(O+'meta.json','w'))
print({k:(v['w'],v['h'],len(v['p'])) for k,v in meta.items() if k!='draw'},{k:len(v)//2 for k,v in meta['draw'].items()})
