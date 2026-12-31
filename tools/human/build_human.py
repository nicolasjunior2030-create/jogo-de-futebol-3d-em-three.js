import sys
from mh import *; from geo import *
import pickle
V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')
NB=13380
def macro(race,muscle=.8):
    a=1-abs(muscle-.5)*2; m=(muscle-.5)*2
    mix=[(f'macrodetails/{r}-male-young',w) for r,w in race.items()]
    mix+=[('macrodetails/universal-male-young-averagemuscle-averageweight',a),('macrodetails/universal-male-young-maxmuscle-averageweight',m)]
    mix+=[('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',a*.8),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',m*.8)]
    return mix
def two(n,w): return [(n.replace('*','l'),w),(n.replace('*','r'),w)]
HERO=macro({'caucasian':.5,'african':.38,'asian':.12},.82)+two('cheek/*-cheek-bones-incr',.3)+two('cheek/*-cheek-volume-decr',.3)+[('chin/chin-width-incr',.25),('chin/chin-prominent-incr',.2),('head/head-fat-decr',.3),('head/head-age-decr',.25),('head/head-rectangular',.15),('neck/neck-scale-horiz-incr',.2)]
# ombros mais estreitos e fortes: pernas de jogador
HERO+=two('armslegs/*-upperleg-muscle-incr',.45)+two('armslegs/*-lowerleg-muscle-incr',.5)
V=apply(V0,HERO)*.1; YMIN=V[:NB,1].min(); V[:,1]-=YMIN
BQ=np.array([f for f,g in zip(F,G) if g=='body']); BT=np.array([f for f,g in zip(FT,G) if g=='body'])

# ---------- pesos -> 16 articulações
NAMES=['pelvis','spine','chest','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR']
W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
def jmap(b):
    s='L' if b.endswith('.L') else 'R' if b.endswith('.R') else ''
    c=b[:-2] if s else b
    if c in('root','pelvis','spine05'): return [('pelvis',1)]
    if c=='spine04': return [('pelvis',.45),('spine',.55)]
    if c=='spine03': return [('spine',1)]
    if c=='spine02': return [('spine',.35),('chest',.65)]
    if c in('spine01','breast'): return [('chest',1)]
    if c=='clavicle': return [('chest',.85),('arm'+s,.15)]
    if c=='shoulder01': return [('chest',.4),('arm'+s,.6)]
    if c.startswith('upperarm'): return [('arm'+s,1)]
    if c.startswith('lowerarm'): return [('fore'+s,1)]
    if c.startswith(('wrist','metacarpal','finger')): return [('hand'+s,1)]
    if c.startswith('upperleg'): return [('thigh'+s,1)]
    if c.startswith('lowerleg'): return [('shin'+s,1)]
    if c.startswith(('foot','toe')): return [('foot'+s,1)]
    if c=='neck01': return [('chest',.7),('head',.3)]
    if c=='neck02': return [('chest',.32),('head',.68)]
    return [('head',1)]
W16=np.zeros((len(V),16))
for b,lst in W.items():
    for n,k in jmap(b):
        for i,w in lst: W16[int(i),NAMES.index(n)]+=w*k
nb=neighbors(F,len(V))
W16=smooth(W16,nb,2,.5)
W16/=np.maximum(W16.sum(1,keepdims=True),1e-9)

# ---------- dedos relaxados (pose assada na malha)
J=joints(V,F,G)
def rot(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def curl(V,J,amount=1.0):
    P=V.copy()
    for s,S in(('l','L'),('r','R')):
        i1,p1,m1=J[f'{s}-finger-2-1'],J[f'{s}-finger-5-1'],J[f'{s}-finger-3-1']; wr=J[f'{s}-hand']
        nrm=np.cross(p1-i1,m1-wr); nrm/=np.linalg.norm(nrm)
        acc=np.zeros_like(V);tot=np.zeros(len(V))
        for k in range(1,6):
            js=[J[f'{s}-finger-{k}-{q}'] for q in range(1,5)]
            d=js[3]-js[0]; ax=np.cross(d,nrm)
            sg=1 if s=='l' else -1
            ang=np.array([18,34,22]) if k>1 else np.array([6,14,12])
            ang=(ang+(k-2)*np.array([4,5,3]) if k>1 else ang)*np.pi/180*amount
            # garante que dobra para a palma
            T=np.eye(4)
            def M(R,c): m=np.eye(4);m[:3,:3]=R;m[:3,3]=c-R@c;return m
            for q in range(3):
                b=f'finger{k}-{q+1}.{S}'
                T=T@M(rot(ax,ang[q]*FL[s]),js[q])
                ids=np.array([int(i) for i,w in W[b]]); ws=np.array([w for i,w in W[b]])
                np.add.at(acc,ids,((V[ids]@T[:3,:3].T+T[:3,3])-V[ids])*ws[:,None])
        P+=acc
    return P
FL={'l':1,'r':1}
def palm_ok(P):
    # distância ponta do dedo médio -> base do polegar deve diminuir
    return {s:np.linalg.norm(P[NB:][0:0].sum(0)) for s in 'lr'}
def tipdist(P):
    JJ=joints(P,F,G); r={}
    for s in 'lr':
        ids=[int(i) for i,w in W[f'finger3-3.{s.upper()}'] if w>.8]; th=[int(i) for i,w in W[f'wrist.{s.upper()}'] if w>.8]
        pal=np.cross(J[f'{s}-finger-5-1']-J[f'{s}-finger-2-1'],J[f'{s}-finger-3-1']-J[f'{s}-hand'])
        r[s]=np.dot(P[ids].mean(0)-J[f'{s}-finger-3-1'],pal/np.linalg.norm(pal))
    return r
FL={'l':1,'r':1}; a=tipdist(curl(V,J)); 
# palma: lado para onde o polegar aponta em relação ao plano
for s in 'lr':
    pal=np.cross(J[f'{s}-finger-5-1']-J[f'{s}-finger-2-1'],J[f'{s}-finger-3-1']-J[f'{s}-hand']); pal/=np.linalg.norm(pal)
    th=np.dot(J[f'{s}-finger-1-4']-J[f'{s}-finger-2-1'],pal)
    if np.sign(th)!=np.sign(a[s]-tipdist(V)[s]): FL[s]=-1
print('dobra dos dedos',FL)
Vc=curl(V,J)

# ---------- pivôs das 16 articulações
PIV=np.array([ [0,J['pelvis'][1]-.005,J['l-upper-leg'][2]], J['spine-4'], J['spine-2'], [0,J['neck'][1]+.012,J['neck'][2]-.004],
 J['l-shoulder'],J['l-elbow'],J['l-hand'],J['r-shoulder'],J['r-elbow'],J['r-hand'],
 J['l-upper-leg'],J['l-knee'],J['l-ankle'],J['r-upper-leg'],J['r-knee'],J['r-ankle']])
PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14]
print('altura',V[:NB,1].max()); print(dict(zip(NAMES,PIV.round(3).tolist())))

def fitw(cl):
    O=np.zeros((cl['N'],16))
    for k,r in enumerate(cl['rows']):
        if len(r)==1: O[k]=W16[int(r[0])]
        else:
            for q in range(3): O[k]+=W16[int(r[q])]*max(r[3+q],0)
    return O/np.maximum(O.sum(1,keepdims=True),1e-9)

# ---------- camisa
suit=load_mhclo(X+'clothes/male_casualsuit06/male_casualsuit06'); SP_=fit(suit,V); SW=fitw(suit); comp=components(suit['F'],suit['N'])
ids=np.unique(comp); big=ids[np.argmax([(comp==i).sum() for i in ids])]
def sub(cl,P,W,mask):
    keep=np.where(mask)[0]; mp=-np.ones(len(mask),int); mp[keep]=np.arange(len(keep))
    fs=[k for k,f in enumerate(cl['F']) if mask[f].all()]
    FF=mp[cl['F'][fs]]; T=cl['FT'][fs]; ut=np.unique(T); um=-np.ones(len(cl['VT']),int); um[ut]=np.arange(len(ut))
    return P[keep],FF,W[keep],cl['VT'][ut],um[T]
sP,sF,sW,sU,sT=sub(suit,SP_,SW,comp==big)
def arm_t(P,side):
    a,b=PIV[4 if side>0 else 7],PIV[5 if side>0 else 8]; d=b-a; L=np.linalg.norm(d); d/=L
    t=(P-a)@d; return t/L,d,a,L
snb=neighbors(sF,len(sP))
# mangas mais compridas e largas
for side in(1,-1):
    t,d,a,L=arm_t(sP,side); m=(sP[:,0]*side>.1)&(sW[:,4 if side>0 else 7]>.3)
    k=ss(.2,.62,t)*m
    sP+=np.outer(k*.17*L,d)
    c=a+np.outer((sP-a)@d,d); r=sP-c; 
    sP+=r*(k*.20)[:,None]
# barra mais comprida e solta
y=sP[:,1]; k=ss(1.16,.93,y)*(np.abs(sP[:,0])<.26)
ctr=np.array([0,0,PIV[1][2]+.03])
rad=sP-ctr; rad[:,1]=0
sP+=rad*(k*.07)[:,None]; sP[:,1]-=k*.045
loops=boundary_loops(sF); loops.sort(key=lambda l:-sP[l][:,1].mean())
neck=loops[0]; hem=[l for l in loops if abs(sP[l][:,0].mean())<.05 and l is not neck][0]; slv=[l for l in loops if l is not neck and l is not hem]
print('laços camisa: gola',len(neck),sP[neck][:,1].mean().round(3),'barra',len(hem),sP[hem][:,1].mean().round(3),'mangas',[ (len(l),sP[l].mean(0).round(3).tolist()) for l in slv])
# regulariza bordas
for l in [hem]+slv:
    Q=sP[l]; Q2=Q.copy(); n=len(l)
    for _ in range(6): Q2=.5*Q2+.25*(np.roll(Q2,1,0)+np.roll(Q2,-1,0))
    sP[l]=Q2
# distância geodésica (arestas) a cada borda
import heapq
def geod(P,nb,src):
    d=np.full(len(P),9.);h=[]
    for s in src: d[s]=0; heapq.heappush(h,(0.,int(s)))
    while h:
        x,i=heapq.heappop(h)
        if x>d[i]: continue
        for j in nb[i]:
            y=x+np.linalg.norm(P[i]-P[j])
            if y<d[j]: d[j]=y; heapq.heappush(h,(y,j))
    return d
gN=geod(sP,snb,neck); gH=geod(sP,snb,hem); gS=geod(sP,snb,slv[0]+slv[1])

# ---------- calção (recorte da calça + caimento)
pm=(comp!=big); pP,pF,pW,pU,pT=sub(suit,SP_,SW,pm)
pP2,pF2,pU2,pT2=catmull(np.concatenate([pP,pW],1),pF,pU,pT); pP,pW=pP2[:,:3],pP2[:,3:]; pF,pU,pT=pF2,pU2,pT2
cy=.612
def cut(P,W,F,U,T,ycut,ytop):
    c=P[F][:,:,1]; keep=(c.mean(1)>ycut)&(c.mean(1)<ytop)
    F=F[keep];T=T[keep]; u=np.unique(F); mp=-np.ones(len(P),int); mp[u]=np.arange(len(u)); ut=np.unique(T); um=-np.ones(len(U),int); um[ut]=np.arange(len(ut))
    return P[u],W[u],mp[F],U[ut],um[T]
pP,pW,pF,pU,pT=cut(pP,pW,pF,pU,pT,cy,1.03)
pl=boundary_loops(pF); pl.sort(key=lambda l:-pP[l][:,1].mean()); print('laços calção',[(len(l),pP[l].mean(0).round(3).tolist()) for l in pl])
for l in pl[1:]:
    pP[l,1]=cy+.004
for l in pl[:1]: pP[l,1]=pP[l][:,1].mean()
for side in(1,-1):
    hip,kn=PIV[10 if side>0 else 13],PIV[11 if side>0 else 14]
    m=(pP[:,0]*side>0.0); t=np.clip((hip[1]-pP[:,1])/(hip[1]-kn[1]),0,1.2)
    ax=hip+np.outer(t,(kn-hip)); r=pP-ax; r[:,1]=0
    inner=np.clip(-r[:,0]*side/.09,0,1)
    k=ss(-.02,.75,t)*m
    L=np.linalg.norm(r,axis=1,keepdims=True)+1e-9
    want=(.030+.022*k)*(1-.62*inner)
    pP+=r/L*(want*k+ .006*m)[:,None]
    pP[:,2]+=k*.004
# vincos naturais do calção (ondas verticais leves)
for side in(1,-1):
    hip,kn=PIV[10 if side>0 else 13],PIV[11 if side>0 else 14]; m=(pP[:,0]*side>0.02); t=np.clip((hip[1]-pP[:,1])/(hip[1]-kn[1]),0,1.2)
    ax=hip+np.outer(t,(kn-hip)); r=pP-ax; an=np.arctan2(r[:,2],r[:,0]*side)
    L=np.linalg.norm(r[:,[0,2]],axis=1)+1e-9
    w=(.0055*np.sin(an*5+1.3*side)+.0035*np.sin(an*9+t*4))*ss(.15,.8,t)*m
    pP[:,0]+=r[:,0]/L*w; pP[:,2]+=r[:,2]/L*w
pnb=neighbors(pF,len(pP)); pW=smooth(pW,pnb,3,.5); pW/=pW.sum(1,keepdims=True)
pl=boundary_loops(pF); pl.sort(key=lambda l:-pP[l][:,1].mean())
gT=geod(pP,pnb,pl[0]); gB=geod(pP,pnb,pl[1]+pl[2])

# ---------- pele: subdivide e recorta
def subdiv_body(Vx): return catmull(Vx[:NB],BQ)
S0=np.concatenate([Vc[:NB],W16[:NB]],1)
bP,bF,bU,bT=catmull(S0,BQ,VT,BT); bW=bP[:,3:]; bP=bP[:,:3]
c=bP[bF].mean(1); wc=bW[bF].mean(1)
hide=np.zeros(len(bF),bool)
torso=wc[:,[0,1,2]].sum(1)
ta1=arm_t(c,1)[0]; ta2=arm_t(c,-1)[0]; arm1=(c[:,0]>.1)&(wc[:,4]+wc[:,5]>.25); arm2=(c[:,0]<-.1)&(wc[:,7]+wc[:,8]>.25)
slen=min(arm_t(sP[slv[0]],np.sign(sP[slv[0]][:,0].mean()))[0].min(),arm_t(sP[slv[1]],np.sign(sP[slv[1]][:,0].mean()))[0].min()); print('fim da manga t=',slen)
ny=sP[neck][:,1]; nz=sP[neck]
from math import atan2
# corte da gola: plano ajustado ao laço da gola
A=np.c_[nz[:,2],np.ones(len(nz))]; sol=np.linalg.lstsq(A,nz[:,1],rcond=None)[0]
neckplane=c[:,2]*sol[0]+sol[1]
rn=np.hypot(c[:,0],c[:,2]-nz[:,2].mean())
hide|=(c[:,1]<neckplane-.028)&(c[:,1]>.70)&~((arm1&(ta1>slen-.10))|(arm2&(ta2>slen-.10)))&(wc[:,[5,6,8,9]].sum(1)<.35)
hide|=(c[:,1]>.655)&(c[:,1]<=.72)&(np.abs(c[:,0])<.35)
hide|=(c[:,1]<.425)&(np.abs(c[:,0])<.42)&(wc[:,[11,12,14,15]].sum(1)>.4)
# cavidade interna da boca fica (dentes), orelhas idem
print('pele visível quads',(~hide).sum())
kF,kT=bF[~hide],bT[~hide]

# ---------- meiões: da perna, com espessura
lc=(c[:,1]<.462)&(c[:,1]>.055)&(wc[:,[10,11,12,13,14,15]].sum(1)>.6)&(np.abs(c[:,0])<.42)
mF=BQ[(V[BQ].mean(1)[:,1]<.475)&(V[BQ].mean(1)[:,1]>.05)&(np.abs(V[BQ].mean(1)[:,0])<.42)]
mu=np.unique(mF); mm=-np.ones(NB,int); mm[mu]=np.arange(len(mu)); mP=V[mu].copy(); mW=W16[mu].copy(); mF=mm[mF]
mN=normals(mP,mF); mnb=neighbors(mF,len(mP))
sh=ss(.13,.22,mP[:,1])*ss(.40,.33,mP[:,1])*np.clip(mN[:,2],0,1)
mP=smooth(mP,mnb,2,.4)+mN*(.0045+.0075*sh)[:,None]
ml=boundary_loops(mF); ml.sort(key=lambda l:-mP[l][:,1].mean()); print('laços meia',[(len(l),mP[l].mean(0).round(3).tolist()) for l in ml])
SOCK=.452
for l in ml[:2]:
    mP[l,1]=SOCK
# uv cilíndrico
mU=np.zeros((len(mP),2))
for side in(1,-1):
    s=mP[:,0]*side>0; kn,an=PIV[11 if side>0 else 14],PIV[12 if side>0 else 15]; t=(mP[:,1]-an[1])/(kn[1]-an[1]); ax=an+np.outer(t,kn-an)
    mU[s,0]=(np.arctan2(mP[s,0]*side-ax[s,0]*side,mP[s,2]-ax[s,2])/(2*np.pi))+.5
mU[:,1]=mP[:,1]/SOCK

pickle.dump(dict(V=V,Vc=Vc,W16=W16,PIV=PIV,PAR=PAR,NAMES=NAMES,s=(sP,sF,sW,sU,sT,gN,gH,gS,neck,hem,slv),p=(pP,pF,pW,pU,pT,gT,gB,pl),b=(bP,bW,kF,bU,kT),m=(mP,mF,mW,mU),HERO=HERO,YMIN=YMIN,sol=sol),open(SP+'h1.pkl','wb'))
if __name__=='__main__':
    from preview import preview
    from PIL import Image
    pr,ff=unweld(kF,kT)
    parts=[dict(V=bP[pr[:,0]],UV=bU[pr[:,1]],F=ff,tex='s1.png',N=normals(bP,bF)[pr[:,0]])]
    pr,ff=unweld(sF,sT); parts.append(dict(V=sP[pr[:,0]],F=ff,color=0xb81420,double=True,N=normals(sP,sF)[pr[:,0]]))
    parts.append(dict(V=pP,F=pF,color=0xf2f2f2,double=True)); parts.append(dict(V=mP,F=mF,color=0xb81420,double=True))
    preview(parts,SP+'h1.png',[dict(pos=[0,1,8.5],at=[0,.9,0],fov=13),dict(pos=[6,1.2,6],at=[0,.9,0],fov=13),dict(pos=[0,1.2,-8.5],at=[0,.9,0],fov=13),dict(pos=[8.5,1.2,0],at=[0,.9,0],fov=13)],w=500,h=760)
