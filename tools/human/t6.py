import sys; sys.path.insert(0,'.')
from mh import *; from geo import *; from preview import preview
import pickle
h=pickle.load(open(SP+'h1.pkl','rb')); V=h['V']
parts=[];views=[]
for k,n in enumerate(['shoes05','shoes06','shoes02']):
    cl=load_mhclo(X+f'clothes/{n}/{n}'); P=fit(cl,V); c=components(cl['F'],cl['N'])
    ids=sorted(np.unique(c),key=lambda i:-(c==i).sum()); 
    for q,i in enumerate(ids):
        s=c==i
        if P[s][:,0].mean()<0: continue
        ff=[f for f in cl['F'] if s[f[0]]]; print(n,q,s.sum(),len(ff),P[s].min(0).round(3),P[s].max(0).round(3))
        parts.append(dict(V=P+[k,0,0],F=ff,color=[0xffd21a,0x222222,0x888888][q//2%3],double=True))
    x=.21+k; views+=[dict(pos=[x+1.1,.35,.5],at=[x,.05,.09],fov=16),dict(pos=[x,1.2,.1],at=[x,.05,.09],fov=16),dict(pos=[x+.9,-.6,.1],at=[x,.03,.09],fov=16)]
preview(parts,SP+'shoes.png',views,w=420,h=380,cols=3)
