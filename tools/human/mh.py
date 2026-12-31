"""Leitura da malha base do MakeHuman (CC0) e aplicação dos morphs."""
import numpy as np, json, os
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'
RAIZ=os.path.abspath(AQUI+'../..')+'/'
# downloads e arquivos intermediários ficam fora do git
SP=os.environ.get('FUTEBOL_TRABALHO',RAIZ+'.trabalho').rstrip('/')+'/'
D=SP+'vendor/makehuman/makehuman/data/'
X=SP+'vendor/deb/x/usr/share/makehuman/data/'

def load_obj(path):
    V=[];VT=[];F=[];FT=[];G=[];g='';
    for line in open(path):
        p=line.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]
        elif p[0]=='f':
            a=[q.split('/') for q in p[1:]]
            F.append([int(q[0])-1 for q in a]); FT.append([int(q[1])-1 if len(q)>1 and q[1] else 0 for q in a]); G.append(g)
    return np.array(V),np.array(VT),F,FT,G

def target(path):
    idx=[];d=[]
    for line in open(D+'targets/'+path+'.target'):
        if line.startswith('#') or not line.strip(): continue
        p=line.split(); idx.append(int(p[0])); d.append([float(p[1]),float(p[2]),float(p[3])])
    return np.array(idx,int).reshape(-1),np.array(d).reshape(-1,3)

def apply(V,mix):
    V=V.copy()
    for name,w in mix:
        i,d=target(name)
        if len(i): V[i]+=d*w
    return V

def joints(V,F,G):
    """centro de cada cubo joint-*"""
    J={}
    acc={}
    for f,g in zip(F,G):
        if g.startswith('joint-'): acc.setdefault(g[6:],set()).update(f)
    for k,s in acc.items(): J[k]=V[list(s)].mean(0)
    return J

def load_mhclo(path):
    rows=[];sc={};on=False
    for line in open(path+'.mhclo'):
        p=line.split()
        if not p: continue
        if p[0] in('x_scale','y_scale','z_scale'): sc[p[0][0]]=(int(p[1]),int(p[2]),float(p[3]))
        elif p[0]=='verts': on=True; 
        elif on and p[0]!='#':
            if p[0].lstrip('-').isdigit(): rows.append([float(x) for x in p])
            elif rows: on=False
    z=np.load(path+'.npz',allow_pickle=True)
    return dict(rows=rows,sc=sc,F=z['fvert'].astype(int),FT=z['fuvs'].astype(int),VT=z['texco'],N=len(z['coord']))

def fit(cl,V):
    s=[abs(V[cl['sc'][a][0]][i]-V[cl['sc'][a][1]][i])/cl['sc'][a][2] if a in cl['sc'] else 1 for i,a in enumerate('xyz')]
    O=np.zeros((len(cl['rows']),3))
    for k,r in enumerate(cl['rows']):
        if len(r)==1: O[k]=V[int(r[0])]
        else:
            a,b,c=int(r[0]),int(r[1]),int(r[2])
            O[k]=V[a]*r[3]+V[b]*r[4]+V[c]*r[5]+np.array(r[6:9])*s
    return O

def components(F,n):
    p=list(range(n))
    def f(a):
        while p[a]!=a: p[a]=p[p[a]]; a=p[a]
        return a
    for q in F:
        r=f(q[0])
        for v in q[1:]: p[f(v)]=r
    return np.array([f(i) for i in range(n)])
