import sys; sys.path.insert(0,'.')
from mh import *; from geo import *; from preview import preview
import pickle
h=pickle.load(open(SP+'h3.pkl','rb')); P,N,UV,A=h['P'],h['N'],h['UV'],h['AUX']
part=np.round(A[:,0]).astype(int); base=np.array([[.62,.40,.28],[.70,.02,.03],[.92,.92,.92],[.70,.02,.03],[.95,.95,.95],[1,.72,.04],[.9,.9,.9],[.02,.02,.02],[.9,.88,.8]])[part]
C=base*(.25+.75*A[:,3:4])
parts=[]; x=0
def addp(F,dx,off=None,**k): parts.append(dict(V=P+[dx,0,0]+(0 if off is None else off),F=F,N=N,C=C,color=0xffffff,rough=.6,**k))
H=h['lods']['hero']; addp(np.concatenate([H['skin'],H['cloth'],H['hard'],tris(h['sq']),tris(h['pq'])]),-1.8)
for i,n in enumerate('abc'):
    l=h['lods'][n]; addp(np.concatenate([l['skin'],l['cloth'],l['hard']]).astype(int),-.6+i*1.2)
v=[dict(pos=[0,1.0,9],at=[0,.88,0],fov=24),dict(pos=[-1.8+.45,1.70,1.3],at=[-1.8,1.60,.05],fov=16),dict(pos=[-.6+.45,1.70,1.3],at=[-.6,1.60,.05],fov=16),dict(pos=[.6+.45,1.70,1.3],at=[.6,1.60,.05],fov=16)]
preview(parts,SP+'h3.png',v[:1],w=1500,h=620); 
preview(parts,SP+'h3b.png',v[1:],w=560,h=560)
# morphs: expressões
M=h['M']; hn=h['HN']; parts=[]
import itertools
for i in range(9):
    d=np.zeros_like(P); d[:hn]=M[i]; F=np.concatenate([H['skin'],H['hard']]); parts.append(dict(V=P+d+[i*.6,0,0],F=F,C=C,color=0xffffff,rough=.55))
preview(parts,SP+'h3c.png',[dict(pos=[i*.6+.25,1.66,1.2],at=[i*.6,1.63,.05],fov=13) for i in range(9)],w=330,h=400,cols=9)
