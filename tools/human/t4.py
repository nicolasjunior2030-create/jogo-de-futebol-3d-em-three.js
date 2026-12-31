import sys; sys.path.insert(0,'.')
from mh import *; from preview import preview
V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')
exec(open('t2.py').read().split("V=body(")[0].split("V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')")[1])
V=body({'caucasian':.45,'african':.42,'asian':.13})*.1
V[:,1]-=V[:13380,1].min()
cl=load_mhclo(X+'clothes/male_casualsuit06/male_casualsuit06'); P=fit(cl,V); c=components(cl['F'],cl['N'])
ids=sorted(np.unique(c),key=lambda i:-(c==i).sum()); print([( (c==i).sum(), P[c==i][:,1].min().round(3),P[c==i][:,1].max().round(3)) for i in ids])
print('uv range', cl['VT'].min(0),cl['VT'].max(0))
from PIL import Image
im=Image.open(X+'clothes/male_casualsuit06/male_casualsuit06_ao.png').convert('RGB').resize((1024,1024)); im.save(SP+'t/ao.png')
# desdobra uv por canto
def unw(P,F,FT,VT):
    m={};PV=[];UV=[];FF=[]
    for f,ft in zip(F,FT):
        q=[]
        for a,b in zip(f,ft):
            k=(a,b)
            if k not in m: m[k]=len(PV);PV.append(P[a]);UV.append([VT[b][0],1-VT[b][1]] if False else VT[b])
            q.append(m[k])
        FF.append(q)
    return np.array(PV),np.array(UV),FF
PV,UV,FF=unw(P,cl['F'],cl['FT'],cl['VT'])
parts=[dict(V=V,F=[f for f,g in zip(F,G) if g=='body'],color=0xc98d66),dict(V=PV,F=FF,UV=UV,tex='ao.png',color=0xffffff,double=True)]
preview(parts,SP+'body3.png',[dict(pos=[0,1,8.5],at=[0,.9,0],fov=13),dict(pos=[6,1.2,6],at=[0,.9,0],fov=13),dict(pos=[0,1.2,-8.5],at=[0,.9,0],fov=13),dict(pos=[8.5,1.2,0],at=[0,.9,0],fov=13)],w=480,h=700)
