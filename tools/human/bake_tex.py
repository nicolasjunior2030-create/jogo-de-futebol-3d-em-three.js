import sys
from mh import *; from geo import *
import pickle
from PIL import Image, ImageFilter
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
h=pickle.load(open(SP+'h2.pkl','rb')); S=h['SKIN']; V=h['V']; P,UV,F=S['P'],S['UV'],S['F']
OUTD=RAIZ+'assets/'
def raster(P,UV,F,x0,x1,y0,y1,Wd,Ht):
    """posição 3D por texel; v para cima"""
    img=np.full((Ht,Wd,3),np.nan,np.float32); X=np.c_[(UV[:,0]-x0)/(x1-x0)*Wd,(y1-UV[:,1])/(y1-y0)*Ht]
    for f in F:
        a,b,c=X[f]; lo=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int); hi=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int)
        lo=np.maximum(lo,0); hi=np.minimum(hi,[Wd-1,Ht-1]); 
        if (hi<=lo).any(): continue
        xs,ys=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5); d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        l0=((b[1]-c[1])*(xs-c[0])+(c[0]-b[0])*(ys-c[1]))/d; l1=((c[1]-a[1])*(xs-c[0])+(a[0]-c[0])*(ys-c[1]))/d; l2=1-l0-l1
        m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if m.any(): iy,ix=(ys[m]-.5).astype(int),(xs[m]-.5).astype(int); img[iy,ix]=l0[m][:,None]*P[f[0]]+l1[m][:,None]*P[f[1]]+l2[m][:,None]*P[f[2]]
    return img
# ---- região visível
full=raster(P,UV,F,0,1,0,1,1024,1024); vis=~np.isnan(full[...,0]); vis=ndi.binary_dilation(vis,iterations=7)
visB=np.array(Image.fromarray((vis*255).astype(np.uint8)).resize((2048,2048),Image.NEAREST))>0
for src,name in(('young_lightskinned_male_diffuse','skinL'),('young_darkskinned_male_diffuse','skinD')):
    im=np.array(Image.open(X+f'skins/textures/{src}.png').convert('RGB')).astype(np.float32); hr=np.array(Image.open(X+'skins/textures/young_darkskinned_male_diffuse.png').convert('L')).astype(np.float32)
    im[~visB]=np.median(im[visB],0)
    Image.fromarray(im.astype(np.uint8)).save(OUTD+name+'.webp',quality=80,method=6); print(name,os.path.getsize(OUTD+name+'.webp')//1024,'KB')
# ---- máscaras da cabeça (recorte)
x0,x1,y0,y1=.63,1.0,.13,.87; Wd,Ht=1024,1536
R=raster(P[:],UV,F,x0,x1,y0,y1,Wd,Ht); ok=~np.isnan(R[...,0]); Q=R[ok]
# sobrancelha
b=load_mhclo(X+'eyebrows/eyebrow012/eyebrow012'); bV=fit(b,V); al=np.array(Image.open(X+'eyebrows/eyebrow012/eyebrow012.png').convert('RGBA'))[...,3].astype(np.float32)/255
T3=np.concatenate([b['F'][:,[0,1,2]],b['F'][:,[0,2,3]]]); TT=np.concatenate([b['FT'][:,[0,1,2]],b['FT'][:,[0,2,3]]]); rng=np.random.default_rng(1)
n=500000; f=rng.integers(0,len(T3),n); u=rng.random((n,2)); m=u.sum(1)>1; u[m]=1-u[m]; w=np.c_[1-u.sum(1),u]
bp=(bV[T3[f]]*w[...,None]).sum(1); bu=(b['VT'][TT[f]]*w[...,None]).sum(1); ba=al[np.clip(((1-bu[:,1])*512).astype(int),0,511),np.clip((bu[:,0]*512).astype(int),0,511)]
near=(Q[:,1]>1.655)&(Q[:,1]<1.70)&(Q[:,2]>.08); d,i=cKDTree(bp).query(Q[near],k=3); brow=np.zeros(len(Q)); brow[near]=ba[i].mean(1)*(d[:,0]<.006)
# barba
x,y,zc=Q[:,0],Q[:,1],Q[:,2]; ax=np.abs(x)
top=1.596+ss(.030,.078,ax)*.050; low=1.538+ss(.13,.03,zc)*.052; beard=ss(0,.016,top-y)*ss(low,low+.018,y)*ss(.012,.04,zc)
lips=np.hypot(x/.0275,(y-1.5885)/.0135); beard*=ss(.92,1.25,lips)
lt=1.5985-(ax/.027)**2*.0075; mus=ss(-.001,.0025,y-lt)*ss(.0125,.006,y-lt)*ss(.036,.026,ax)*(zc>.10); beard=np.maximum(beard,mus*(.55+.45*ss(.0,.005,ax)))
side=ss(.055,.068,ax)*ss(1.598,1.61,y)*ss(1.665,1.645,y)*ss(.028,.040,zc)*ss(.078,.062,zc); beard=np.maximum(beard,side*.9)
# couro cabeludo pela textura escura (linha do cabelo natural)
hd=np.array(Image.open(X+'skins/textures/young_darkskinned_male_diffuse.png').convert('L')).astype(np.float32); hd=ndi.gaussian_filter(hd,5.0)
crop=Image.fromarray(hd).crop((int(x0*2048),int((1-y1)*2048),2048,int((1-y0)*2048))).resize((Wd,Ht),Image.BICUBIC); hc=np.array(crop)[ok]
sc=1-np.clip((hc-26)/(52-26),0,1); reg=np.maximum(ss(1.60,1.615,y),ss(.062,.045,zc)*ss(1.555,1.57,y)); sc=sc*reg*(1-ss(.070,.092,zc)*ss(1.716,1.698,y))
out=np.zeros((Ht,Wd,3),np.float32); out[ok]=np.c_[brow,beard,sc]
# dilata para não vazar nas costuras
for c in range(3):
    o=out[...,c]; idx=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); out[...,c]=o[idx[0],idx[1]]
out[...,2]=ndi.gaussian_filter(out[...,2],3); out[...,1]=ndi.gaussian_filter(out[...,1],3)
from scipy import ndimage as _nd   # sobrancelha mais cheia: dilata, suaviza e reforça o canal R
_y,_x=np.mgrid[-3:4,-3:4]; out[...,0]=np.clip(_nd.gaussian_filter(_nd.grey_dilation(np.clip(out[...,0],0,1),footprint=(_x**2/9.+_y**2/4.)<=1.05),1.1)*1.75,0,1)
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(OUTD+'mask.webp',quality=88,method=6); print('mask',os.path.getsize(OUTD+'mask.webp')//1024,'KB')
# ---- normal da camisa/calção (v>.29)
nm=Image.open(X+'clothes/male_casualsuit06/male_casualsuit06_normal.png').convert('RGB'); H0=int((1-.985)*2048); H1=int((1-.29)*2048); nm=nm.crop((0,H0,2048,H1)).resize((1024,int(1024*(H1-H0)/2048)),Image.LANCZOS); print('normal',nm.size,(H0/2048,H1/2048)); nm.save(OUTD+'clothN.webp',quality=86,method=6); print(os.path.getsize(OUTD+'clothN.webp')//1024,'KB')
la=Image.open(X+'eyelashes/eyelashes01/eyelashes01.png').convert('RGBA').split()[3].resize((256,256),Image.LANCZOS); la.save(OUTD+'lash.png',optimize=True); print('lash',os.path.getsize(OUTD+'lash.png')//1024,'KB')
# salva pontos do couro cabeludo p/ checagem
if __name__=='__main__':
    from preview import preview
    L=np.array(Image.open(OUTD+'skinL.webp').convert('RGB')).astype(np.float32)/255; Dk=np.array(Image.open(OUTD+'skinD.webp').convert('RGB')).astype(np.float32)/255; A=L*.55+Dk*.45
    mk=np.array(Image.open(OUTD+'mask.webp').convert('RGB').resize((2048-int(x0*2048),int((1-y0)*2048)-int((1-y1)*2048)))).astype(np.float32)/255
    sl=(slice(int((1-y1)*2048),int((1-y0)*2048)),slice(int(x0*2048),2048)); s=A[sl]; k=1-(1-mk[...,:1]*.92)*(1-mk[...,1:2]*.6)*(1-mk[...,2:]*.7); A[sl]=s*(1-k)+np.array([.05,.035,.03])*k
    Image.fromarray((A*255).astype(np.uint8)).save(SP+'t/s3.png')
    parts=[dict(V=P,UV=UV,F=F,tex='s3.png',N=S['N'],rough=.5)]
    preview(parts,SP+'mask.png',[dict(pos=[0,1.66,1.6],at=[0,1.64,.05],fov=10),dict(pos=[1.1,1.68,1.1],at=[0,1.64,.05],fov=10),dict(pos=[1.6,1.68,.05],at=[0,1.64,.04],fov=10),dict(pos=[-.9,1.75,-1.3],at=[0,1.64,.05],fov=10)],w=520,h=560)
