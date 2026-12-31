import numpy as np
def unweld(F,FT):
    """índices únicos (vértice, uv) -> devolve lista de pares e faces"""
    m={};pairs=[];FF=[]
    for f,ft in zip(F,FT):
        q=[]
        for a,b in zip(f,ft):
            k=(int(a),int(b))
            if k not in m: m[k]=len(pairs);pairs.append(k)
            q.append(m[k])
        FF.append(q)
    return np.array(pairs),np.array(FF)

def catmull(P,F,UV=None,FT=None):
    """Catmull-Clark em quads. P (n,k) qualquer nº de canais. UV interpola linear."""
    F=np.asarray(F,int); n=len(P)
    fp=P[F].mean(1)
    E={};ef=[];ev=[]
    fe=np.zeros_like(F)
    for i,f in enumerate(F):
        for k in range(4):
            a,b=f[k],f[(k+1)%4]; key=(a,b) if a<b else (b,a)
            if key not in E: E[key]=len(ev); ev.append(key); ef.append([])
            e=E[key]; ef[e].append(i); fe[i,k]=e
    ev=np.array(ev); ne=len(ev)
    mid=P[ev].mean(1); ep=mid.copy()
    two=np.array([len(x)==2 for x in ef])
    A=np.array([x[0] for x in ef]); B=np.array([x[-1] for x in ef])
    ep[two]=(mid[two]*2+fp[A[two]]+fp[B[two]])/4
    # vértices
    nF=np.zeros(n);Fa=np.zeros_like(P)
    for k in range(4): np.add.at(nF,F[:,k],1); np.add.at(Fa,F[:,k],fp)
    nE=np.zeros(n);Ea=np.zeros_like(P)
    for k in range(2): np.add.at(nE,ev[:,k],1); np.add.at(Ea,ev[:,k],mid)
    bnd=np.zeros(n,bool); bnd[ev[~two].ravel()]=True
    vp=P.copy(); ok=(nF>0)&~bnd; m=nF[ok][:,None]
    vp[ok]=(Fa[ok]/m+2*Ea[ok]/nE[ok][:,None]+(m-3)*P[ok])/m
    Ba=np.zeros_like(P);nb=np.zeros(n)
    for a,b in ev[~two]: Ba[a]+=P[b];Ba[b]+=P[a];nb[a]+=1;nb[b]+=1
    c=bnd&(nb==2); vp[c]=.75*P[c]+.125*Ba[c]
    NP=np.concatenate([vp,ep,fp]); oe=n; of=n+ne
    NF=np.concatenate([np.stack([F[:,k],oe+fe[:,k],of+np.arange(len(F)),oe+fe[:,(k-1)%4]],1) for k in range(4)])
    if UV is None: return NP,NF
    FT=np.asarray(FT,int); nu=len(UV); E2={};mu=[];te=np.zeros_like(FT)
    for i,f in enumerate(FT):
        for k in range(4):
            a,b=f[k],f[(k+1)%4]; key=(a,b) if a<b else (b,a)
            if key not in E2: E2[key]=len(mu); mu.append((UV[a]+UV[b])/2)
            te[i,k]=E2[key]
    NU=np.concatenate([UV,np.array(mu),UV[FT].mean(1)]); oe=nu; of=nu+len(mu)
    NT=np.concatenate([np.stack([FT[:,k],oe+te[:,k],of+np.arange(len(FT)),oe+te[:,(k-1)%4]],1) for k in range(4)])
    return NP,NF,NU,NT

def tris(F):
    F=np.asarray(F,int)
    return F if F.shape[1]==3 else np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])

def normals(P,F):
    T=tris(F); n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P)
    for k in range(3): np.add.at(N,T[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)

def neighbors(F,n):
    nb=[set() for _ in range(n)]
    for f in F:
        k=len(f)
        for i in range(k): nb[f[i]].add(f[(i+1)%k]); nb[f[(i+1)%k]].add(f[i])
    return [list(s) for s in nb]

def smooth(A,nb,it=1,lam=.5,mask=None):
    A=A.copy()
    for _ in range(it):
        B=np.array([A[s].mean(0) if s else A[i] for i,s in enumerate(nb)])
        D=(B-A)*lam
        if mask is not None: D*=mask[:,None] if A.ndim>1 else mask
        A=A+D
    return A

def boundary_loops(F):
    cnt={}
    for f in F:
        k=len(f)
        for i in range(k):
            a,b=int(f[i]),int(f[(i+1)%k]); key=(min(a,b),max(a,b)); cnt.setdefault(key,[]).append((a,b))
    nx={}
    for k,v in cnt.items():
        if len(v)==1: nx[v[0][0]]=v[0][1]
    loops=[];seen=set()
    for s in list(nx):
        if s in seen: continue
        l=[s];seen.add(s);c=nx[s]
        while c!=s and c in nx and c not in seen: l.append(c);seen.add(c);c=nx[c]
        loops.append(l)
    return loops
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
