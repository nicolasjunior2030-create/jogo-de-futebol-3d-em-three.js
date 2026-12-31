import sys
from build_human import *
from PIL import Image, ImageFilter
from scipy.spatial import cKDTree
rng=np.random.default_rng(7)
PART=dict(skin=0,shirt=1,shorts=2,socks=3,collar=4,boots=5,eyes=6,lash=7,teeth=8)
OUT=[]  # peças: P,N,UV,W,aux(4),F(tri)
def add(name,P,N,UV,W,aux,F): OUT.append(dict(name=name,P=P,N=N,UV=UV,W=W,aux=aux,F=tris(F))); print(f'{name:7s} v={len(P)} tri={len(tris(F))}')

# ===== empurra camisa para fora do calção e do corpo
def nearest_push(P,Q,QN,dmin,rad=.06,it=2,mask=None):
    T=cKDTree(Q)
    for _ in range(it):
        d,i=T.query(P,k=4); 
        sd=((P[:,None]-Q[i])*QN[i]).sum(2).mean(1); n=QN[i].mean(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        k=np.clip(dmin-sd,0,.05)*(d[:,0]<rad)
        if mask is not None: k*=mask
        P=P+n*k[:,None]
    return P
bN=normals(V[:NB],BQ)
sP=nearest_push(sP,V[:NB],bN,.007,mask=(np.abs(sP[:,0])<.45)*1.)
wz=pP[:,1]>.955; k=ss(.93,1.0,pP[:,1]); 
pN=normals(pP,pF); pP=pP-pN*(k*.004)[:,None]
sP=nearest_push(sP,pP,normals(pP,pF),.012,rad=.05,it=3,mask=(sP[:,1]<1.05)*1.)
sP=smooth(sP,snb,2,.35,mask=ss(1.10,1.0,sP[:,1])*ss(.0,.015,gH))
# corta topo do calção escondido
def cutfaces(P,W,F,U,T,keep):
    F=F[keep];T=T[keep]; u=np.unique(F); mp=-np.ones(len(P),int); mp[u]=np.arange(len(u)); ut=np.unique(T); um=-np.ones(len(U),int); um[ut]=np.arange(len(ut))
    return P[u],W[u],mp[F],U[ut],um[T],u
pP,pW,pF,pU,pT,u=cutfaces(pP,pW,pF,pU,pT,pP[pF].mean(1)[:,1]<.985); gB=gB[u]; gT=gT[u]
# ===== meião: topo plano + punho dobrado
ml=boundary_loops(mF); ml.sort(key=lambda l:-mP[l][:,1].mean()); mnb=neighbors(mF,len(mP))
for l in ml[:2]:
    mP[l,1]=mP[l][:,1].mean()
mP=mP+normals(mP,mF)*(.0035*ss(.045,.0,geod(mP,mnb,ml[0]+ml[1])))[:,None]
TOP=mP[ml[0]][:,1].mean(); mU[:,1]=mP[:,1]/TOP
# borda dobrada para dentro
def lip(P,F,W,U,l,dx,dy):
    n=len(l); c=P[l].mean(0); r=P[l]-c; r[:,1]=0; r/=np.linalg.norm(r,axis=1,keepdims=True)
    b=len(P); P=np.concatenate([P,P[l]-r*dx+[0,dy,0],P[l]-r*dx*1.3+[0,-.012,0]]); W=np.concatenate([W,W[l],W[l]]); U=np.concatenate([U,U[l],U[l]])
    f=[]
    for i in range(n):
        j=(i+1)%n; f.append([l[j],l[i],b+i,b+j]); f.append([b+j,b+i,b+n+i,b+n+j])
    return P,np.concatenate([F,np.array(f)]),W,U
for l in ml[:2]: mP,mF,mW,mU=lip(mP,mF,mW,mU,l,.004,.0015)
_k=ss(.115,.080,mP[:,1]); mP=mP-normals(mP,mF)*(_k*.0085)[:,None]
add('socks',mP,normals(mP,mF),mU,mW,np.c_[np.full(len(mP),3),np.zeros(len(mP)),np.zeros(len(mP)),np.zeros(len(mP))],mF)

# ===== chuteiras
sh=load_mhclo(X+'clothes/shoes05/shoes05'); hP=fit(sh,V); hc=components(sh['F'],sh['N'])
ids=sorted(np.unique(hc),key=lambda i:-(hc==i).sum())[:2]
allb=[]
for i in ids:
    s=np.where(hc==i)[0]; mp=-np.ones(len(hc),int); mp[s]=np.arange(len(s)); P=hP[s].copy(); Fs=mp[np.array([f for f in sh['F'] if hc[f[0]]==i])]
    side=1 if P[:,0].mean()>0 else -1; an=PIV[12 if side>0 else 15]; c=P.mean(0)
    # eixo do pé
    toe=P[np.argmax(P[:,2])]; heel=P[np.argmin(P[:,2])]; dirz=np.array([toe[0]-heel[0],0,toe[2]-heel[2]]); LEN=np.linalg.norm(dirz); dirz/=LEN; dirx=np.array([dirz[2],0,-dirz[0]])*side
    q=P-heel; lz=q@dirz; lx=q@dirx; ly=P[:,1].copy(); mid=np.median(lx)
    f=lz/LEN
    lx2=mid+(lx-mid)*(.90-.05*ss(.6,1.,f)); ly2=ly.copy()
    ly2=np.where(ly<.02,.02+(ly-.02)*.76,ly)            # sola baixa
    ly2-=ss(.70,1.,f)*np.clip(ly-.02,0,1)*.16            # bico mais fino
    ly2+=ss(.80,1.,f)*.006*(ly<.02)                       # leve subida no bico
    P=heel+np.outer(lz,dirz)+np.outer(lx2,dirx); P[:,1]=ly2
    N=normals(P,Fs); reg=np.where((N[:,1]<-.35)&(P[:,1]<.02),0.,1.); 
    U=np.c_[f,np.clip((P[:,1]+.013)/.115,0,1)]; W=np.zeros((len(P),16)); W[:,12 if side>0 else 15]=1
    # flexão do cano com a canela
    k=ss(.075,.10,P[:,1])*.25; W[:,12 if side>0 else 15]-=k; W[:,11 if side>0 else 14]+=k
    lat=np.clip(.5+(lx2-mid)/.09,0,1)
    aux=np.c_[np.full(len(P),5),reg,lat,np.zeros(len(P))]
    parts_=[(P,N,U,W,aux,tris(Fs))]
    # travas
    base=P[:,1].min()
    spots=[(.88,.018),(.80,-.026),(.80,.030),(.68,-.030),(.68,.030),(.56,-.022),(.56,.026),(.20,-.018),(.20,.020),(.09,-.016),(.09,.018)]
    for (fz,dx) in spots:
        o=heel+dirz*fz*LEN+dirx*(mid+dx*.92); 
        T=cKDTree(P[:,[0,2]]); d,ii=T.query([o[0],o[2]],k=12); yb=P[ii][P[ii][:,1]<.03][:,1]; yb=yb.min() if len(yb) else base
        r0,r1,hh=.0068,.0040,.0115; K=7; a=np.arange(K)/K*2*np.pi
        ring0=np.c_[o[0]+np.cos(a)*r0,np.full(K,yb+.002),o[2]+np.sin(a)*r0]; ring1=np.c_[o[0]+np.cos(a)*r1,np.full(K,yb-hh),o[2]+np.sin(a)*r1]
        SP3=np.r_[ring0,ring1,[[o[0],yb-hh-.0006,o[2]]]]; Fk=[]
        for q in range(K): j=(q+1)%K; Fk+=[[q,j,K+j],[q,K+j,K+q],[K+q,K+j,2*K]]
        Fk=np.array(Fk); Ns=normals(SP3,Fk); 
        if (Ns[:K]*np.c_[np.cos(a),np.zeros(K),np.sin(a)]).sum()<0: Fk=Fk[:,::-1]; Ns=-Ns
        w=np.zeros((len(SP3),16)); w[:,12 if side>0 else 15]=1
        parts_.append((SP3,Ns,np.c_[np.full(len(SP3),fz),np.zeros(len(SP3))],w,np.c_[np.full(len(SP3),5),np.full(len(SP3),.66),np.zeros((len(SP3),2))],Fk))
    # cadarços
    T=cKDTree(P); 
    for q in range(5):
        fz=.60-q*.055; pts=[]
        for e in np.linspace(-1,1,6):
            o=heel+dirz*(fz+.018*(1-abs(e))*(1 if q%2 else -1))*LEN+dirx*(mid+e*.020*(1+.12*q)); o[1]=.14; 
            m=(P[:,1]>.03); cand=np.where(m)[0]; dd=np.hypot(P[cand,0]-o[0],P[cand,2]-o[2]); ii=cand[np.argsort(dd)[:4]]; wq=1/(dd[np.argsort(dd)[:4]]+.002); y=(P[ii,1]*wq).sum()/wq.sum(); nn=(N[ii]*wq[:,None]).sum(0); nn/=np.linalg.norm(nn)
            pts.append((np.array([o[0],y,o[2]])+nn*.0036,nn))
        R=.0021; ring=[];Nr=[]
        for z,(p0,nn) in enumerate(pts):
            t=pts[min(z+1,5)][0]-pts[max(z-1,0)][0]; t/=np.linalg.norm(t); b=np.cross(t,nn); b/=np.linalg.norm(b); n2=np.cross(b,t)
            for a in (0,1,2,3): v=np.cos(a*np.pi/2+np.pi/4)*b*1.5+np.sin(a*np.pi/2+np.pi/4)*n2*.7; ring.append(p0+v*R); Nr.append(v/np.linalg.norm(v))
        ring=np.array(ring);Nr=np.array(Nr);Fk=[]
        for z in range(5):
            for a in range(4): b=(a+1)%4; i0=z*4; Fk+=[[i0+a,i0+b,i0+4+b],[i0+a,i0+4+b,i0+4+a]]
        Fk=np.array(Fk); fn=np.cross(ring[Fk[:,1]]-ring[Fk[:,0]],ring[Fk[:,2]]-ring[Fk[:,0]])
        if (fn*Nr[Fk[:,0]]).sum()<0: Fk=Fk[:,::-1]
        w=np.zeros((len(ring),16)); w[:,12 if side>0 else 15]=1
        parts_.append((ring,Nr,np.c_[np.full(len(ring),fz),np.ones(len(ring))],w,np.c_[np.full(len(ring),5),np.full(len(ring),.33),np.zeros((len(ring),2))],Fk))
    # junta
    o=0;A=[[],[],[],[],[],[]]
    for p in parts_:
        for z in range(5): A[z].append(p[z])
        A[5].append(p[5]+o); o+=len(p[0])
    allb.append([np.concatenate(a) for a in A])
o=0;A=[[] for _ in range(6)]
for p in allb:
    for z in range(5): A[z].append(p[z])
    A[5].append(p[5]+o); o+=len(p[0])
A=[np.concatenate(a) for a in A]; add('boots',*A)
SOLE=A[0][:,1].min(); print('base das travas y=',SOLE)

# ===== colarinho branco dobrado (gola polo curta)
sN=normals(sP,sF); L=neck; Q=sP[L]; ctr=Q.mean(0); n=len(L)
Q=np.array([Q[(i-1)%n]*.25+Q[i]*.5+Q[(i+1)%n]*.25 for i in range(n)])
# reamostra laço em 56 pontos
def resample(Q,W,m):
    q=np.r_[Q,Q[:1]]; w=np.r_[W,W[:1]]; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; t=np.linspace(0,d[-1],m,endpoint=False)
    return np.c_[[np.interp(t,d,q[:,k]) for k in range(3)]].T,np.c_[[np.interp(t,d,w[:,k]) for k in range(16)]].T
st=np.argmax(Q[:,2]); L=L[st:]+L[:st]; Q=np.r_[Q[st:],Q[:st]]; M=56
CQ,CW=resample(Q,sW[L],M)
tree=cKDTree(sP); nk=cKDTree(V[:NB])
an=np.arctan2(CQ[:,0]-ctr[0],CQ[:,2]-ctr[2]); front=np.abs(an)
out=np.c_[np.sin(an),np.zeros(M),np.cos(an)]
prof=[];
def surf(p,off):
    d,i=tree.query(p,k=5); w=1/(d+.004); w/=w.sum(1,keepdims=True); q=(sP[i]*w[...,None]).sum(1); nn=(sN[i]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); h=((p-q)*nn).sum(1,keepdims=True); return p+nn*(off-h)
flap=.034*(1-.0*front)*(ss(.02,.20,front))*(1+.42*np.exp(-((front-.36)/.22)**2)); flap=np.maximum(flap,.001)
up=np.array([0,1,0])
stand=.017+.007*(1-np.cos(an))*.5
prof.append(CQ-out*.0045-up*.012)
prof.append(CQ-out*.0055+up*(stand*.55)[:,None])
prof.append(CQ-out*.0040+up*stand[:,None])
prof.append(CQ+out*.0020+up*(stand*.80)[:,None])
for e in(.35,.7,1.): 
    p=CQ+out*(flap*e*.80)[:,None]-up*(flap*e*.62)[:,None]+up*(stand*.5*(1-e))[:,None]; prof.append(surf(p,np.full((M,1),.0055+.004*(1-e))))
prof.append(surf(CQ+out*(flap*.96)[:,None]*.80-up*(flap*.96*.62)[:,None],np.full((M,1),.0020)))
R=len(prof); CP=np.concatenate(prof); CWW=np.tile(CW,(R,1)); CF=[]
for r in range(R-1):
    for i in range(M):
        j=(i+1)%M; CF.append([r*M+i,r*M+j,(r+1)*M+j,(r+1)*M+i])
CF=np.array(CF); CN=normals(CP,CF)
if (CN[2*M:3*M]*up).sum()<0: CF=CF[:,::-1]; CN=-CN
CU=np.c_[np.tile(np.arange(M)/M,R),np.repeat(np.linspace(0,1,R),M)]
add('collar',CP,CN,CU,CWW,np.c_[np.full(len(CP),4),np.ones(len(CP)),np.zeros((len(CP),2))],CF)

# ===== olhos (esfera com córnea), cílios e dentes
eye=load_mhclo(X+'eyes/high-poly/high-poly'); eP=fit(eye,V); EC=[]
for side in(1,-1):
    q=eP[eP[:,0]*side>0]; A_=np.c_[2*q,np.ones(len(q))]; b=(q**2).sum(1)
    # ajusta esfera só na metade de trás (sem córnea)
    zc=np.median(q[:,2]); m=q[:,2]<zc+.004; s=np.linalg.lstsq(A_[m],b[m],rcond=None)[0]; r=np.sqrt(s[3]+(s[:3]**2).sum()); EC.append((s[:3],r)); print('olho',s[:3].round(4),r.round(4),'frente z',q[:,2].max().round(4))
nu,nv=18,9; eps=[]
for (c0,r) in EC:
    P=[];U=[]
    for j in range(nv+1):
        th=j/nv*1.75
        for i in range(nu): a=i/nu*2*np.pi; d=np.array([np.sin(th)*np.cos(a),np.sin(th)*np.sin(a),np.cos(th)]); bul=.0011*np.exp(-(th/.42)**4); P.append(c0+d*(r+bul)); U.append([.5+.5*np.sin(th)*np.cos(a)*th/1.75,.5+.5*np.sin(th)*np.sin(a)*th/1.75])
    f=[]
    for j in range(nv):
        for i in range(nu): k=(i+1)%nu; f.append([j*nu+i,(j+1)*nu+i,(j+1)*nu+k,j*nu+k])
    P=np.array(P); f=np.array(f); 
    if (normals(P,f)*(P-c0)).sum()<0: f=f[:,::-1]
    eps.append((P,(P-c0)/np.linalg.norm(P-c0,axis=1,keepdims=True),np.array(U),f))
P=np.concatenate([e[0] for e in eps]); F2=np.concatenate([eps[0][3],eps[1][3]+len(eps[0][0])]); wh=np.zeros((len(P),16)); wh[:,3]=1
add('eyes',P,np.concatenate([e[1] for e in eps]),np.concatenate([e[2] for e in eps]),wh,np.c_[np.full(len(P),6),np.r_[np.zeros(len(eps[0][0])),np.ones(len(eps[1][0]))],np.zeros((len(P),2))],F2)
la=load_mhclo(X+'eyelashes/eyelashes01/eyelashes01'); lP=fit(la,V); pr,ff=unweld(la['F'],la['FT']); wh=np.zeros((len(pr),16)); wh[:,3]=1
nl=normals(lP,la['F'])
lashU=la['VT'][pr[:,1]]; lash_sel=(la['F'],la['FT'])
add('lash',lP[pr[:,0]],nl[pr[:,0]],lashU,wh,np.c_[np.full(len(pr),7),np.zeros((len(pr),3))],ff)
tf=[(f,g) for f,g in zip(F,G) if g in('helper-upper-teeth','helper-lower-teeth')]; tF=np.array([f for f,_ in tf]); tu=np.unique(tF); tm=-np.ones(len(V),int); tm[tu]=np.arange(len(tu)); tP=V[tu]; tF=tm[tF]; up_=np.array([any(1 for f,g in tf[:0])]) 
low=np.zeros(len(tu)); 
for f,g in tf:
    if g=='helper-lower-teeth': low[tm[f]]=1
wh=np.zeros((len(tP),16)); wh[:,3]=1
add('teeth',tP,normals(tP,tF),np.c_[(tP[:,0]+.035)/.07,(tP[:,1]-tP[:,1].min())/(np.ptp(tP[:,1]))],wh,np.c_[np.full(len(tP),8),low,np.zeros((len(tP),2))],tF)

# ===== pele com morphs (identidades + expressões) no mesmo estêncil
def morph_body(mix_or_V): return catmull(np.concatenate([mix_or_V[:NB]],1),BQ)[0]
headW=None
def head_delta(V2):
    """alinha a cabeça alternativa à do herói (translação pela base do pescoço)"""
    j2=joints(V2,F,G); d=V2-V; off=PIV[3]-np.array([0,j2['neck'][1]+.012,j2['neck'][2]-.004]); return d+off
def face(mix):
    V2=apply(V0,mix)*.1; V2[:,1]-=YMIN; return head_delta(V2)
IDS=[
 macro({'african':1.0},.82)+[('head/head-fat-decr',.25),('chin/chin-width-incr',.15)],
 macro({'caucasian':1.0},.82)+[('head/head-fat-decr',.3),('chin/chin-width-incr',.35),('head/head-oval',.3)],
 macro({'asian':.9,'caucasian':.1},.82)+[('head/head-square',.3)],
 macro({'caucasian':.7,'african':.3},.82)+[('head/head-age-incr',.5),('head/head-square',.6),('nose/nose-hump-incr',.6),('nose/nose-scale-depth-incr',.4),('chin/chin-cleft-incr',.5)]+two('cheek/*-cheek-bones-incr',.6),
]
EXP='expression/units/caucasian/'
EXPR=[[(EXP+'eye-left-closure',1),(EXP+'eye-right-closure',1)],[(EXP+'mouth-open',1)],[(EXP+'mouth-corner-puller',1),(EXP+'mouth-upward-retraction',.5)],[(EXP+'eyebrows-left-down',1),(EXP+'eyebrows-right-down',1),(EXP+'nose-compression',.5)],[(EXP+'eyebrows-left-up',1),(EXP+'eyebrows-right-up',1)]]
hw=np.clip(W16[:,3],0,1); fade=ss(1.475,1.545,V[:,1])[:,None]*(hw>.02)[:,None]
MD=[]
for m in IDS: MD.append(face(m)*fade)
Z=np.zeros_like(V)
for m in EXPR: MD.append(apply(Z,m)*.1)
MDs=[catmull(d[:NB],BQ)[0] for d in MD]
# morphs também nos olhos/cílios/dentes
def carry(cl,d): return fit({**cl,'sc':cl['sc']},V+d)-fit(cl,V)
# ===== exporta para o simplificador
pr,ff=unweld(kF,kT); bN2=normals(bP,bF)
skinv=pr[:,0]; isHead=(bW[skinv,3]>.02)&(bP[skinv,1]>1.45)
order=np.argsort(~isHead,kind='stable'); inv=np.empty_like(order); inv[order]=np.arange(len(order)); skinv=skinv[order]; suv=bU[pr[order,1]]; ff=inv[ff]
NH=int(isHead.sum()); print('verts cabeça',NH,'verts pele',len(skinv))
SKIN=dict(P=bP[skinv],N=bN2[skinv],UV=suv,W=bW[skinv],F=tris(ff),NH=NH,M=[d[skinv] for d in MDs])
EM=[]
for d in MD[:4]:
    e2=eP+carry(eye,d); r=[]
    for side in(1,-1):
        a=eP[:,0]*side>0; r.append((e2[a]-eP[a]).mean(0))
    EM.append(r)
LM=[carry(la,d)[pr2] for pr2 in [unweld(la['F'],la['FT'])[0][:,0]] for d in MD]
TM=[d[tu] for d in MD]
pr,ff=unweld(sF,sT)
sh=dict(P=sP,F=sF,W=sW,U=sU,T=sT,gN=geod(sP,snb,neck),gH=geod(sP,snb,hem),gS=geod(sP,snb,slv[0]+slv[1]))
pnb=neighbors(pF,len(pP)); pl=boundary_loops(pF); pl.sort(key=lambda l:-pP[l][:,1].mean())
po=dict(P=pP,F=pF,W=pW,U=pU,T=pT,gT=geod(pP,pnb,pl[0]),gB=geod(pP,pnb,pl[1]+pl[2]))
print('camisa v',len(sP),'quads',len(sF),' calção v',len(pP),'quads',len(pF))
pickle.dump(dict(OUT=OUT,SKIN=SKIN,EM=EM,EC=EC,LM=LM,TM=TM,shirt=sh,shorts=po,PIV=PIV,PAR=PAR,NAMES=NAMES,SOLE=SOLE,V=V,TOP=TOP),open(SP+'h2.pkl','wb'))
if __name__=='__main__':
    from preview import preview
    parts=[dict(V=SKIN['P'],UV=SKIN['UV'],F=SKIN['F'],tex='s1.png',N=SKIN['N'],rough=.5)]
    parts.append(dict(V=sP,F=sF,color=0xb81420,double=True,N=normals(sP,sF))); parts.append(dict(V=pP,F=pF,color=0xf2f2f2,double=True))
    col=dict(socks=0xb81420,boots=0xffcc12,collar=0xf5f5f5,eyes=0xffffff,lash=0x111111,teeth=0xf0ead8)
    for o in OUT:
        q=dict(V=o['P'],F=o['F'],N=o['N'],color=col[o['name']],double=o['name'] in('lash','collar'))
        if o['name']=='boots': q['C']=np.where(o['aux'][:,1:2]==0,[[.05,.05,.05]],np.where(o['aux'][:,1:2]>.9,[[1,.62,.02]],np.where(o['aux'][:,1:2]>.5,[[.8,.8,.8]],[[.95,.95,.95]]))); q['color']=0xffffff
        if o['name']=='lash':
            Image.open(X+'eyelashes/eyelashes01/eyelashes01.png').save(SP+'t/lash.png'); q.update(UV=o['UV'],tex='lash.png',alpha=1,color=0xffffff)
        parts.append(q)
    preview(parts,SP+'h2.png',[dict(pos=[0,1,8.5],at=[0,.9,0],fov=13),dict(pos=[6,1.2,6],at=[0,.9,0],fov=13),dict(pos=[0,1.2,-8.5],at=[0,.9,0],fov=13),dict(pos=[.6,1.72,1.7],at=[0,1.56,0.04],fov=13),dict(pos=[1.2,.45,.9],at=[.2,.06,.08],fov=15),dict(pos=[1.3,1.2,1.2],at=[.5,1.05,.22],fov=11)],w=500,h=640,cols=6)
