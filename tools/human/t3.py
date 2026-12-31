import sys; sys.path.insert(0,'.')
from mh import *
V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')
exec(open('t2.py').read().split("V=body(")[0].split("V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')")[1])
V=body({'caucasian':.45,'african':.42,'asian':.13})*.1
V[:,1]-=V[:13380,1].min()
J=joints(V,F,G)
for k in ['pelvis','spine-4','spine-3','spine-2','spine-1','neck','head','head-2','jaw','mouth','l-eye','l-clavicle','l-scapula','l-shoulder','l-elbow','l-hand','l-hand-2','l-hand-3','l-upper-leg','l-knee','l-ankle','l-foot-1','l-foot-2']: print(k,J[k].round(3))
B=np.array([f for f,g in zip(F,G) if g=='body'])
c=V[B].mean(1)
print('cabeca y>1.45',(c[:,1]>1.45).sum(),' >1.52',(c[:,1]>1.52).sum())
armx=np.abs(c[:,0]); 
print('mao',((armx>.55)).sum(),' antebraco+',(armx>.33).sum())
leg=(c[:,1]<.7)&(armx<.4); print('pernas y<.7',leg.sum(),' pe y<.1',((c[:,1]<.1)&leg).sum(),' joelho .40-.66',((c[:,1]<.66)&(c[:,1]>.40)&leg).sum())
print('componentes corpo'); cc=components(B,13380); import collections; print(collections.Counter(cc[B[:,0]]).most_common(8))
