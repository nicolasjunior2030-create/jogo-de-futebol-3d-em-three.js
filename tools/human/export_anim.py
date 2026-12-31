"""capturas CMU -> assets/anim.raw + anim.json
ciclos: meio ciclo + espelho (simétrico, sem emenda), fase 0 = pé esquerdo mais à frente
avulsos: trecho com direção normalizada e o instante de contato/ápice"""
import json, zlib
from mocap import *
from scipy.spatial.transform import Rotation as Rt, Slerp
FPS=30; M=np.diag([-1.,1,1]); IX=[0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12]
def q(G): return Rt.from_matrix(G.reshape(-1,3,3)).as_quat().reshape(G.shape[:-2]+(4,))
def mat(Q): return Rt.from_quat(Q.reshape(-1,4)).as_matrix().reshape(Q.shape[:-1]+(3,3))
def mir(G,r): return (M@G@M)[:,IX], r*[-1,1,1]
def ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def turn(G,r,a): R=ry(a); return R@G, r@R.T
def resample(G,r,t):
    """amostra a sequência (quadros) nos instantes fracionários t"""
    n=len(G); t=np.clip(t,0,n-1); i=np.minimum(t.astype(int),n-2); f=(t-i)[:,None]; Q=q(G); a=Q[i];b=Q[i+1]; s=np.sign((a*b).sum(-1,keepdims=True)); s[s==0]=1
    o=a*(1-f[:,None])+b*s*f[:,None]; o/=np.linalg.norm(o,axis=-1,keepdims=True); return mat(o), r[i]*(1-f)+r[i+1]*f
def mix(A,B,w):
    a=q(A);b=q(B);s=np.sign((a*b).sum(-1,keepdims=True)); s[s==0]=1; o=a*(1-w)+b*s*w; return mat(o/np.linalg.norm(o,axis=-1,keepdims=True))
def heading(G,r,travel):
    d=(r[-1]-r[0])[[0,2]] if travel else G[:,0][:,:,2].mean(0)[[0,2]]; return np.arctan2(d[0],d[1])
def sola(G,r): return ground(G,r)
def ciclo(name,t0,t1,lo,hi,N,back=False):
    """meio ciclo + espelho. lo/hi: duração plausível do ciclo completo (s)"""
    G,r=retarget(name,FPS,t0,t1); a=heading(G,r,True)+(np.pi if back else 0); G,r=turn(G,r,-a); r=r-[r[0][0],0,r[0][2]]
    T=len(G); v=(r[-1]-r[0])/(T-1); Gm,rm=mir(G,r); best=(9e9,0,0)
    for h2 in range(int(lo*FPS),int(hi*FPS)+1):
        h=h2/2
        for i in range(0,int(T-h)-1):
            A,_=resample(Gm,rm,np.array([i,i+.5])); B,_=resample(G,r,np.array([i+h,i+h+.5])); e=((A-B)**2).sum()
            if e<best[0]: best=(e,i,h)
    e,i,h=best; H=N//2; t=i+np.arange(H)*h/H; A,ra=resample(G,r,t); u=min(5,H//3)
    # funde o fim do meio ciclo com o começo espelhado para fechar sem salto
    tb=t[-u:]-h; ok=tb>=0; w=(np.arange(1,u+1)/(u+1))[:,None,None]*.5
    if ok.all():
        Bm,rb=resample(Gm,rm,tb); A[-u:]=mix(A[-u:],Bm,w); ra[-u:,1]=ra[-u:,1]*(1-w[:,0,0])+rb[:,1]*w[:,0,0]
    s=np.linalg.norm(v)*FPS*(-1 if back else 1); vy=ra.copy(); base=np.linspace(0,1,H,endpoint=False)[:,None]; d=(resample(G,r,np.array([i+h,i+h]))[1][0]-ra[0]); vy=ra-ra[0]-base*d
    y=ra[:,1]; y=y-base[:,0]*(y[-1]+(y[-1]-y[-2])-y[0]); x=vy[:,0]; z=vy[:,2]; x=x-x.mean()
    Gh,rh=A,np.stack([x,y,z],1); G2,r2=mir(Gh,rh); G=np.concatenate([Gh,G2]); r=np.concatenate([rh,r2])
    P=fk(G,r); f=P[:,12,2]-P[:,15,2]; ph=np.angle(np.fft.fft(f)[1]); sh=int(round(-ph/(2*np.pi)*N)); G=np.roll(G,-sh%N,0) if False else np.roll(G,-int(round((-ph)%(2*np.pi)/(2*np.pi)*N)),0); r=np.roll(r,-int(round((-ph)%(2*np.pi)/(2*np.pi)*N)),0)
    r[:,1]-=np.percentile(sola(G,r),2); P=fk(G,r); f=P[:,12,2]-P[:,15,2]
    print(f"{name:7} erro {e:.3f} ciclo {2*h/FPS:.2f}s vel {s:.2f} m/s passada {abs(s)*2*h/FPS:.2f} m, pé esq. à frente no quadro {f.argmax()}"); return dict(G=G,r=r,dur=2*h/FPS,vel=s,loop=1)
def parado(name,t0,t1,N,u=10):
    G,r=retarget(name,FPS,t0,t1); G,r=turn(G,r,-heading(G,r,False)); r=r-[r[:,0].mean(),0,r[:,2].mean()]; T=len(G)-u; A,ra=G[:T].copy(),r[:T].copy(); w=np.linspace(1,0,u)[:,None]
    A[:u]=mix(A[:u],G[T:],w[:,:,None]); ra[:u]=ra[:u]*(1-w)+r[T:]*w; A,ra=resample(np.concatenate([A,A[:1]]),np.concatenate([ra,ra[:1]]),np.arange(N)*T/N); ra[:,1]-=np.percentile(sola(A,ra),5); return dict(G=A,r=ra,dur=T/FPS,vel=0,loop=1)
def avulso(name,t0,t1,ev=None,mirror=False,face=None,travel=False,pc=3):
    G,r=retarget(name,FPS,t0,t1,mirror); G,r=turn(G,r,-(heading(G,r,True) if travel else np.arctan2(*G[0 if face is None else int((face-t0)*FPS),0][[0,2],2]))); r=r-[r[0][0],0,r[0][2]]; r[:,1]-=np.percentile(sola(G,r),pc); P=fk(G,r); o=dict(G=G,r=r,dur=len(G)/FPS,vel=0,loop=0); e=0
    if ev=='chute':
        toe=lambda k: P[:,k]+G[:,k]@np.array([0,-.04,.14]); s=[np.linalg.norm(np.diff(toe(k),axis=0),axis=1)*FPS for k in(12,15)]; k=int(s[1].max()>s[0].max()); e=int(s[k].argmax()); tp=toe((12,15)[k]); d=tp[e+1]-tp[e-1]; G,r=turn(G,r,-np.arctan2(d[0],d[2])); r=r-[r[0][0],0,r[0][2]]; P=fk(G,r); p=toe((12,15)[k])[e]; o.update(G=G,r=r,pe='LR'[k]); print(f"{name:7} chute pé {'LR'[k]} pico {s[k].max():.1f} m/s em {e/FPS:.2f}s de {len(G)/FPS:.2f}, pé em {np.round(p-r[e]*[1,0,1],2)}, corpo andou {np.round(r[e]-r[0],2)}")
    elif ev=='apice': e=int(r[:,1].argmax()); print(f"{name:7} ápice {r[e,1]-r[0,1]:.2f} m em {e/FPS:.2f}s de {len(G)/FPS:.2f}")
    else: print(f"{name:7} {len(G)/FPS:.2f}s deslocou {np.round(r[-1]-r[0],2)}")
    o['ev']=e/FPS; return o
def lado(name,t0,t1,lo,hi,N):
    """passada lateral: ciclo inteiro, sempre para a esquerda do jogador (+X)"""
    G,r=retarget(name,FPS,t0,t1); G,r=turn(G,r,-heading(G,r,False)); T=len(G); best=(9e9,0,0)
    for h in range(int(lo*FPS),int(hi*FPS)+1):
        for i in range(1,T-h-1):
            dx=(r[i+h]-r[i])*FPS/h
            if abs(dx[0])<1.5 or abs(dx[2])>.7*abs(dx[0]): continue
            e=((G[i:i+2]-G[i+h:i+h+2])**2).sum()
            if e<best[0]: best=(e,i,h,dx[0])
    e,i,h,vx=best; A,ra=resample(G,r,i+np.arange(N)*h/N); u=5; B,rb=resample(G,r,np.maximum(i+np.arange(N-u,N)*h/N-h,0)); w=(np.arange(1,u+1)/(u+1))[:,None]*.6
    if i-h*u/N>=0: A[-u:]=mix(A[-u:],B,w[:,:,None])
    ln=np.arange(N)[:,None]/N; y=ra-ra[0]-ln*(r[i+h]-r[i]); y[:,1]+=ra[0,1]; y[:,0]-=y[:,0].mean(); y[:,2]-=y[:,2].mean()
    if vx<0: A,y=mir(A,y)
    y[:,1]-=np.percentile(sola(A,y),4); print(f"{name:7} lateral erro {e:.3f} ciclo {h/FPS:.2f}s vel {abs(vx):.2f} m/s"); return dict(G=A,r=y,dur=h/FPS,vel=abs(vx),loop=1)
# ---------- poses por quadros-chave ----------
X=np.array([1.,0,0]);Yv=np.array([0,1.,0]);Zv=np.array([0,0,1.])
CH={4:5,5:6,7:8,8:9,10:11,11:12,13:14,14:15}
def eul(p=0,y=0,z=0): return Rt.from_euler('YXZ',[y,p,z],degrees=True).as_matrix()   # p: inclina à frente, y: gira, z: tomba (+ = para a direita)
def membro(k,d,pole):
    rest=PIV[CH[k]]-PIV[k]; rp=Zv if k>=10 else -Zv; return frame(np.array(d,float),np.array(pole,float))@frame(rest,rp).T
def pose(y,pelve=(0,0,0),esp=(0,0,0),peito=(0,0,0),cab=(0,0,0),aL=((.35,-.94,0),(.25,-.95,.2)),aR=None,tL=((.06,-1,.03),(.02,-1,-.03)),tR=None,pL=0,pR=0,x=0,z=0,cL=(0,0,-1),cR=None,kL=(0,0,1),kR=None,mundo=False):
    """aL/aR: direção do braço e do antebraço; tL/tR: coxa e canela (no referencial do tronco/pelve); c*: para onde aponta o cotovelo; k*: o joelho; p*: ponta do pé"""
    m=lambda v:(-v[0],v[1],v[2]); base=eul(y=pelve[1]) if mundo else None; aR=aR or (m(aL[0]),m(aL[1])); tR=tR or (m(tL[0]),m(tL[1])); cR=cR or m(cL); kR=kR or m(kL)
    G=np.zeros((16,3,3)); G[0]=eul(*pelve); G[1]=G[0]@eul(*esp); G[2]=G[1]@eul(*peito); G[3]=G[2]@eul(*cab)
    for a,(u,f),c in((4,aL,cL),(7,aR,cR)): G[a]=G[2]@membro(a,u,c); G[a+1]=G[2]@membro(a+1,f,c); G[a+2]=G[a+1]
    for a,(u,f),kk,pf in((10,tL,kL,pL),(13,tR,kR,pR)): L0=G[0] if base is None else base; G[a]=L0@membro(a,u,kk); G[a+1]=L0@membro(a+1,f,kk); G[a+2]=G[a+1]@eul(pf)
    return G,np.array([x,y,z],float)
from scipy.interpolate import PchipInterpolator
def chaves(K,ev=0,chao=None):
    """K: [(t,pose)]. chao: intervalos de tempo em que a malha encosta no gramado"""
    t=np.array([k[0] for k in K]); n=int(round(t[-1]*FPS))+1; ts=np.arange(n)/FPS; Q=q(np.stack([k[1][0] for k in K]))
    for i in range(1,len(Q)): s=np.sign((Q[i]*Q[i-1]).sum(-1,keepdims=True)); s[s==0]=1; Q[i]*=s
    o=PchipInterpolator(t,Q,axis=0)(ts); o/=np.linalg.norm(o,axis=-1,keepdims=True); G=mat(o); r=PchipInterpolator(t,np.stack([k[1][1] for k in K]),axis=0)(ts)
    if chao: r=assenta(G,r,chao)
    return dict(G=G,r=r,dur=n/FPS,vel=0,loop=0,ev=ev)
def assenta(G,r,chao,folga=.0):
    r=r.copy(); m=np.concatenate([skin(G[i:i+40],fk(G[i:i+40],r[i:i+40]),'c')[0][:,:,1].min(1) for i in range(0,len(G),40)]); t=np.arange(len(G))/FPS; w=np.zeros(len(G))
    for a,b in chao: w=np.maximum(w,np.clip(np.minimum((t-a)/.1+1,(b-t)/.1+1),0,1))
    d=(m-folga)*w; d=np.convolve(np.pad(d,2,'edge'),[.1,.2,.4,.2,.1],'valid'); r[:,1]-=d; return r
def cola(A,B,u):
    """emenda dois trechos com fusão de u quadros; B continua de onde A parou"""
    GA,ra=A['G'],A['r']; GB,rb=B['G'],B['r'].copy(); rb[:,[0,2]]+=ra[-u][[0,2]]-rb[0][[0,2]]; w=(np.arange(1,u+1)/(u+1)); w=(w*w*(3-2*w))[:,None]
    G=np.concatenate([GA[:-u],mix(GA[-u:],GB[:u],w[:,:,None]),GB[u:]]); r=np.concatenate([ra[:-u],ra[-u:]*(1-w)+rb[:u]*w,rb[u:]]); return dict(A,G=G,r=r,dur=len(G)/FPS)
def corta(o,a,b): i,j=int(a*FPS),int(b*FPS); r=o['r'][i:j]; return dict(o,G=o['G'][i:j],r=r-[r[0][0],0,r[0][2]],dur=(j-i)/FPS,ev=max(0,o.get('ev',0)-a))
def em_volta(o,a,b): c=corta(o,o['ev']-a,o['ev']+b); return c
def monta():
    C={}
    C['anda']=ciclo('35_01',0,3.0,.9,1.3,32); C['trota']=ciclo('35_22',0,1.4,.6,.9,24); C['corre']=c=ciclo('102_10',0,.84,.5,.8,22); C['costas']=ciclo('143_39',.2,2.2,.8,1.5,32,back=True); C['lado']=lado('102_28',.6,5.6,.45,1.1,24)
    # pique: a corrida com amplitude maior e tronco mais inclinado
    G=c['G']; L=G.copy()
    for k in range(1,16): L[:,k]=np.swapaxes(G[:,PAR[k]],1,2)@G[:,k]
    Q=Rt.from_matrix(L.reshape(-1,3,3)); med=np.stack([Rt.from_matrix(L[:,k]).mean().as_matrix() for k in range(16)]); amp=np.array([1.1,1.1,1.1,.8]+[1.2,1.05,1]*2+[1.16,1.1,1.1]*2)
    D=Rt.from_matrix((np.swapaxes(med,1,2)[None]@L).reshape(-1,3,3)).as_rotvec().reshape(-1,16,3)*amp[None,:,None]; L=med[None]@Rt.from_rotvec(D.reshape(-1,3)).as_matrix().reshape(-1,16,3,3); L[:,0]=eul(5)@L[:,0]; L[:,3]=L[:,3]@eul(-4)
    G=L.copy()
    for k in range(1,16): G[:,k]=G[:,PAR[k]]@L[:,k]
    r=c['r'].copy(); r[:,1]-=np.percentile(sola(G,r),2); C['pique']=dict(G=G,r=r,dur=.44,vel=8.1,loop=1)
    C['parado']=parado('139_02',1,7,90); C['base']=parado('140_06',8,12,60)
    C['chute']=em_volta(avulso('10_03',.4,2.6,'chute'),.42,.8); C['bomba']=em_volta(avulso('11_01',1.5,5,'chute'),.42,.95); C['passe']=em_volta(avulso('10_01',0,6.7,'chute'),.36,.7)
    j=avulso('16_01',0,4,'apice'); C['salto']=em_volta(j,.5,.6)
    # cabeceio: mesmo salto, com o tronco armando e batendo no ápice
    h=dict(C['salto'],G=C['salto']['G'].copy()); t=np.arange(len(h['G']))/FPS-h['ev']; a=-16*np.exp(-((t+.16)/.09)**2)+26*np.exp(-((t-.02)/.09)**2)
    for i,x in enumerate(a):
        R=[h['G'][i,0]@eul(x*f)@h['G'][i,0].T for f in(.4,.8,1.7)]
        for k,f in((1,0),(2,1),(3,2),(4,1),(5,1),(6,1),(7,1),(8,1),(9,1)): h['G'][i,k]=R[f]@h['G'][i,k]
    C['cabeca']=h
    # defesa alta: salto com os dois braços para cima
    d=dict(C['salto'],G=C['salto']['G'].copy()); up,_=pose(1,aL=((.16,1,.18),(-.04,1,.2)),cL=(1,0,-.4)); w=np.clip(1-np.abs(np.arange(len(d['G']))/FPS-d['ev'])/.45,0,1); w=np.clip(w*1.8,0,1)[:,None,None]
    for k in range(4,10): d['G'][:,k]=mix(d['G'][:,k:k+1],(d['G'][:,2]@up[k])[:,None],w)[:,0]
    C['alta']=d
    sobe=avulso('140_08',0,60); G_,r_=turn(sobe['G'],sobe['r'],-np.arctan2(*sobe['G'][-1,0][[0,2],2])); sobe.update(G=G_,r=r_); sobe['r']=assenta(sobe['G'],sobe['r'],[(0,99)]); C['_sobe']=sobe
    prono=avulso('139_16',0,60,travel=False); prono['r']=assenta(prono['G'],prono['r'],[(0,99)]); C['_prono']=prono
    for n,cl,a,b in(('giro','102_11',0,None),('finta','102_18',0,None),('mortal','88_01',0,1.7),('aviao','143_36',.8,6),('alegria','142_09',0,None),('apanha','143_22',0,None)): C[n]=avulso(cl,a,b or 60)
    return C
def acelera(o,a,b,k):
    n=int((b-a)*FPS/k); G,r=resample(o['G'],o['r'],a*FPS+np.arange(n)*k); return dict(o,G=G,r=r-[r[0][0],0,r[0][2]],dur=n/FPS)
def criadas(C):
    P=pose; corre=(C['corre']['G'][0],C['corre']['r'][0]); solto=((.3,-.9,.25),(.1,-.7,.7)); base=(C['base']['G'][0],C['base']['r'][0])
    # carrinho: perna direita estendida, esquerda dobrada por baixo, mão esquerda no chão
    A=P(.66,(-22,10,-6),(4,0,0),(4,0,0),(14,0,0),aL=((.6,-.75,-.3),(.35,-.85,-.35)),aR=((-.75,.05,.5),(-.35,.35,.85)),tL=((.2,-.8,.55),(.05,-.75,-.65)),tR=((-.04,-.72,.7),(-.02,-.6,.8)),z=.75,mundo=True)
    B=P(.24,(-50,14,-10),(9,0,0),(9,0,0),(26,0,0),aL=((.7,-.55,-.5),(.45,-.75,-.5)),aR=((-.75,.3,.5),(-.3,.55,.8)),tL=((.55,.06,.83),(-.62,-.22,-.72)),tR=((-.06,.0,1),(-.03,-.05,1)),kL=(1,.3,.5),pR=-20,z=2.0,mundo=True)
    B2=P(.22,(-44,16,-9),(10,0,0),(10,0,0),(24,0,0),aL=((.7,-.6,-.45),(.45,-.8,-.4)),aR=((-.8,.1,.45),(-.35,.3,.85)),tL=((.58,.1,.8),(-.66,-.22,-.7)),tR=((-.08,.08,1),(-.03,-.1,1)),kL=(1,.3,.5),pR=-14,z=3.3,mundo=True)
    D=P(.21,(-20,10,-4),(12,0,0),(12,0,0),(6,0,0),aL=((.55,-.7,-.45),(.3,-.9,-.1)),aR=((-.4,-.75,.4),(-.1,-.5,.85)),tL=((.5,.35,.8),(-.3,-.75,-.4)),tR=((-.12,.5,.88),(-.05,-.8,.6)),kL=(.8,.5,.4),z=3.9,mundo=True)
    sl=chaves([(0,corre),(.17,A),(.36,B),(.78,B2),(1.08,D)],ev=.36,chao=[(.3,2)]); C['carrinho']=cola(sl,acelera(C['_sobe'],2.75,5.5,2.1),7)
    # mergulho do goleiro para a esquerda (+X): à meia altura e rasteiro
    ag=P(.80,(24,0,-10),(8,0,0),(6,0,0),(-22,0,0),aL=((.55,-.6,.55),(.35,-.1,.9)),tL=((.35,-.72,.6),(.12,-.85,-.5)),tR=((-.25,-.7,.66),(-.2,-.85,-.5)),x=.12)
    sai=P(1.0,(8,0,-46),(2,0,-8),(2,0,-8),(-4,0,10),aL=((.5,.8,.35),(.25,.92,.3)),aR=((-.12,.9,.42),(.12,.95,.28)),cL=(1,0,-.3),tL=((.25,-.75,.6),(.1,-.8,-.6)),tR=((-.12,-1,-.02),(-.06,-1,-.1)),x=.75,pR=28)
    voo=P(1.12,(2,0,-84),(0,0,-3),(0,0,-3),(-6,0,14),aL=((.2,.98,.1),(.08,1,.08)),aR=((-.06,1,.16),(.1,.99,.1)),cL=(1,0,-.2),tL=((.12,-.86,.5),(.04,-.75,-.66)),tR=((-.1,-1,-.06),(-.05,-1,-.18)),x=1.75,pR=30,pL=20)
    cai=P(.34,(8,0,-97),(3,0,4),(3,0,4),(0,0,14),aL=((.25,.95,.2),(.1,.95,.3)),aR=((-.05,.92,.4),(.15,.95,.25)),cL=(1,0,-.2),tL=((.1,-.75,.66),(.04,-.7,-.7)),tR=((-.12,-.95,.25),(-.05,-1,-.1)),x=2.75)
    fim=P(.2,(40,0,-96),(4,0,2),(4,0,2),(-10,0,8),aL=((.35,.8,.5),(.1,.75,.65)),aR=((-.2,.75,.6),(.1,.6,.8)),cL=(1,0,-.2),tL=((.12,-.7,.7),(.05,-.6,-.8)),tR=((-.12,-.9,.4),(-.05,-.95,-.3)),x=2.95)
    lev=acelera(C['_prono'],1.45,3.75,1.7); G,r=turn(lev['G'],lev['r'],-np.arctan2(*lev['G'][-1,0][[0,2],2])); lev=dict(lev,G=G,r=r)
    m=chaves([(0,base),(.16,ag),(.33,sai),(.56,voo),(.86,cai),(1.2,fim),(1.5,fim)],ev=.56,chao=[(.84,3)]); C['mergulho']=cola(m,lev,9)
    vb=P(.42,(10,0,-78),(2,0,-4),(2,0,-4),(-4,0,14),aL=((.3,.93,.25),(.1,.95,.25)),aR=((-.05,.93,.35),(.12,.95,.25)),cL=(1,0,-.2),tL=((.15,-.72,.68),(.05,-.7,-.7)),tR=((-.12,-1,.05),(-.05,-1,-.1)),x=1.35,pR=28)
    sb=P(.70,(16,0,-42),(4,0,-8),(4,0,-8),(-8,0,8),aL=((.55,.35,.75),(.3,.4,.85)),aR=((-.1,.3,.95),(.15,.4,.9)),cL=(1,0,-.3),tL=((.35,-.55,.75),(.15,-.75,-.65)),tR=((-.15,-1,.1),(-.06,-1,-.1)),x=.6,pR=26)
    cb=(cai[0],np.array([1.85,.24,0])); fb=(fim[0],np.array([2.0,.2,0]))
    m=chaves([(0,base),(.12,ag),(.27,sb),(.46,vb),(.66,cb),(.95,fb),(1.2,fb)],ev=.46,chao=[(.6,3)]); C['rasteiro']=cola(m,lev,9)
    # arremesso lateral: ev = soltura
    par=(C['parado']['G'][0],C['parado']['r'][0]); y0=par[1][1]; mao=lambda a,f:dict(aL=(a,f),cL=(1,0,-.35))
    l0=P(y0-.01,(2,0,0),(2,0,0),(2,0,0),(6,0,0),**mao((.32,-.45,.83),(-.2,.25,.95)))
    l1=P(y0-.02,(-7,0,0),(-8,0,0),(-8,0,0),(10,0,0),**mao((.34,.92,.1),(-.12,.35,-.93)),tL=((.05,-1,.18),(.02,-1,-.1)),tR=((-.05,-1,-.12),(-.02,-.97,-.28)))
    l2=P(y0-.03,(8,0,0),(10,0,0),(10,0,0),(-12,0,0),**mao((.3,.72,.66),(-.12,.75,.66)),tL=((.05,-.98,.3),(.02,-1,-.02)),tR=((-.05,-.95,-.32),(-.02,-.9,-.44)),pR=24,z=.1)
    l3=P(y0-.05,(14,0,0),(12,0,0),(10,0,0),(-14,0,0),**mao((.3,-.1,.95),(-.05,-.2,.98)),tL=((.05,-.96,.32),(.02,-1,-.04)),tR=((-.05,-.93,-.38),(-.02,-.85,-.55)),pR=30,z=.16)
    C['lateral']=chaves([(0,l0),(.38,l1),(.6,l1),(.76,l2),(.92,l3),(1.35,par)],ev=.76)
    # queda para a frente e levantada
    q1=P(.72,(38,0,4),(6,0,0),(4,0,0),(-20,0,0),aL=((.6,-.2,.8),(.3,-.1,.95)),tL=((.1,-.85,.5),(.05,-.55,-.83)),tR=((-.1,-.95,-.3),(-.05,-.6,-.8)),z=.8)
    q2=P(.32,(76,0,4),(2,0,0),(-4,0,0),(-26,0,0),aL=((.7,.35,.65),(.25,.6,.75)),cL=(1,-.3,0),tL=((.12,-1,-.02),(.05,-.85,-.5)),tR=((-.14,-1,-.06),(-.05,-.8,-.6)),z=1.6)
    q3=P(.18,(86,0,2),(0,0,0),(-6,0,0),(-18,0,0),aL=((.8,.4,.35),(.15,.9,.35)),cL=(1,-.3,0),tL=((.13,-1,0),(.05,-1,-.1)),tR=((-.15,-1,-.02),(-.05,-1,-.12)),z=2.3)
    qd=chaves([(0,corre),(.2,q1),(.42,q2),(.75,q3),(1.1,q3)],chao=[(.4,3)]); C['queda']=cola(qd,lev,9)
    # comemorações: joelhos no gramado, mãos na cabeça (lamento), braços ao alto
    kj=dict(tL=((.2,-.96,.2),(.1,-.13,-.98)),pL=62,mundo=True)
    j1=P(.74,(-2,0,0),(-2,0,0),(-2,0,0),(0,0,0),aL=((.7,-.4,.3),(.5,-.1,.8)),tL=((.14,-.8,.6),(.06,-.6,-.8)),pL=20,z=.7,mundo=True)
    j2=P(.52,(-14,0,0),(-6,0,0),(-6,0,0),(-10,0,0),aL=((.9,.25,.2),(.72,.68,.1)),cL=(0,-1,-.2),z=1.9,**kj)
    kk=dict(kj,tL=((.22,-.9,.38),(.1,-.13,-.98)))
    j3=P(.49,(-24,0,0),(-8,0,0),(-8,0,0),(-16,0,0),aL=((.85,.45,.1),(.55,.83,0)),cL=(0,-1,-.2),z=3.6,**kk)
    j4=P(.51,(-10,0,0),(-2,0,0),(0,0,0),(-6,0,0),aL=((.75,.62,.15),(.3,.95,.05)),cL=(0,-1,-.2),z=3.8,**kj)
    C['joelhos']=chaves([(0,corre),(.22,j1),(.5,j2),(1.25,j3),(2.1,j4),(2.9,j3),(3.5,j4)],ev=.5,chao=[(.45,9)]); C['joelhos']['r'][:,1]+=.0
    m1=P(y0-.03,(6,0,0),(6,0,0),(4,0,0),(10,0,0),aL=((.72,.45,.45),(-.62,.62,.1)),cL=(1,.2,-.2)); m2=P(y0-.05,(12,0,0),(10,0,0),(8,0,0),(22,0,0),aL=((.72,.42,.5),(-.62,.64,.16)),cL=(1,.2,-.2))
    C['lamenta']=chaves([(0,par),(.4,m1),(1.1,m2),(1.9,m1),(2.6,m2),(3.1,par)])
    # goleiro com a bola nos braços; pose única usada como sobreposição
    C['segura']=chaves([(0,P(y0,aL=((.38,-.86,.35),(-.45,.12,.88)))),(.1,P(y0,aL=((.38,-.86,.35),(-.45,.12,.88))))])
    # torcida: 12 poses para o atlas
    s=lambda **k:P(y0,**k); T=[par,s(aL=((.45,-.8,.35),(-.1,.55,.8))),s(aL=((.7,.35,.4),(.25,.95,.15)),cL=(1,0,-.3)),s(aL=((.42,.9,.1),(.3,.95,0)),cL=(1,0,-.3),pelve=(-4,0,0),cab=(-8,0,0)),
       s(aL=((.35,-.6,.7),(-.62,.45,.62))),s(aL=((.3,-.35,.88),(-.5,.5,.7)),pelve=(3,0,0)),s(aL=((.25,-.95,.1),(.05,-.9,.4)),aR=((-.4,.85,.3),(-.05,1,.05)),cR=(-1,0,-.3)),s(aL=((.75,.5,.2),(.05,1,.1)),aR=((-.75,.5,.2),(-.05,1,.1)),cL=(1,-.2,0)),
       s(aL=((.72,.45,.45),(-.62,.62,.1)),cL=(1,.2,-.2),cab=(8,0,0)),s(aL=((.85,.45,.15),(.6,.78,.1)),pelve=(0,0,8),esp=(0,0,-8)),s(aL=((.4,-.8,.45),(-.75,.1,.62)),pelve=(0,14,0)),s(aL=((.95,.2,.2),(.8,.55,.2)),aR=((-.95,.2,.2),(-.8,.55,.2)),pelve=(-3,-10,-4))]
    C['torcida']=dict(G=np.stack([t[0] for t in T]),r=np.stack([t[1] for t in T]),dur=len(T)/FPS,vel=0,loop=0,ev=0)
    # recortes: apanhar a bola do chão e repor com a mão
    ap=C.pop('apanha'); C['encaixe']=acelera(ap,1.0,1.95,1.25); C['encaixe']['ev']=.36; c=acelera(ap,2.05,3.35,1.35); h=fk(c['G'],c['r'])[:,[6,9],1].min(1); c['ev']=float(h.argmin()/FPS); C['apanha']=c; print('apanha ev',c['ev']); jo=acelera(ap,4.4,5.8,1.25); pp=fk(jo['G'],jo['r']); v=[np.linalg.norm(np.diff(pp[:,k],axis=0),axis=1) for k in(6,9)]; k=int(v[1].max()>v[0].max()); jo['ev']=float(v[k].argmax()/FPS); C['joga']=jo; print('joga mão','LR'[k],jo['ev'])
    C['alegria']=corta(C['alegria'],11.4,14.0); C['aviao']=corta(C['aviao'],.3,4.6); C.pop('_sobe'); C.pop('_prono'); return C
LENTOS={'parado','base','lamenta','joelhos','aviao','segura'}   # guardados a 15 quadros/s
def exporta(C):
    raw=bytearray(); J={}
    for n,c in C.items():
        G,r=c['G'],c['r']; fps=FPS
        if n in LENTOS and n!='segura': G,r=G[::2],r[::2]; fps=15
        if n=='segura': G,r=G[:1],r[:1]
        T=len(G); L=G.copy()
        for k in range(1,16): L[:,k]=np.swapaxes(G[:,PAR[k]],1,2)@G[:,k]
        Q=q(L); Q*=np.where(Q[...,3:]<0,-1,1); A=np.concatenate([np.round(Q[...,:3]*32767).reshape(T,48),np.round(r*4096)],1).astype(np.int64)
        d=np.diff(A,axis=0,prepend=np.zeros((1,51),np.int64)); d=((d+32768)%65536-32768).astype(np.int16).T   # delta por canal
        J[n]=dict(o=len(raw)//2,n=T,fps=fps,vel=round(float(c['vel']),3),ev=round(float(c.get('ev',0)),3),loop=c['loop'],dur=round(float(c['dur']),4)); raw+=d.tobytes()
    b=np.frombuffer(bytes(raw),np.uint8).reshape(-1,2).T.tobytes(); z=zlib.compressobj(9,zlib.DEFLATED,-15); o=z.compress(b)+z.flush()   # bytes baixos e altos separados
    open(RAIZ+'assets/anim.raw','wb').write(o); json.dump(dict(nb=len(raw)//2,clips=J),open(RAIZ+'assets/anim.json','w'),separators=(',',':')); print('anim bruto',len(raw),'deflate',len(o))
if __name__=='__main__':
    C=criadas(monta()); pickle.dump(C,open(SP+'an1.pkl','wb')); exporta(C)
    for n,c in C.items(): print(f"{n}:{len(c['G'])}",end=' ')
    print('\nquadros',sum(len(c['G']) for c in C.values()))
