import sys
from mh import *; from preview import preview
V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')
def body(race,muscle=.8,extra=[]):
    a=1-abs(muscle-.5)*2; m=(muscle-.5)*2
    mix=[(f'macrodetails/{r}-male-young',w) for r,w in race.items()]
    mix+=[('macrodetails/universal-male-young-averagemuscle-averageweight',a),('macrodetails/universal-male-young-maxmuscle-averageweight',m)]
    mix+=[('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',a*.8),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',m*.8)]
    return apply(V0,mix+extra)
V=body({'caucasian':.45,'african':.42,'asian':.13})*.1
y0=V[:13380,1].min(); V[:,1]-=y0
print('altura',V[:13380,1].max())
parts=[dict(V=V,F=[f for f,g in zip(F,G) if g=='body'],color=0xc98d66)]
cols=[0xcc2222,0x3355cc,0x33cc66,0xddaa22,0xaa33aa]
for name,dx in [('male_casualsuit04',0),('shoes05',0)]:
    cl=load_mhclo(X+f'clothes/{name}/{name}'); P=fit(cl,V)
    c=components(cl['F'],cl['N'])
    ids=np.unique(c)
    print(name,len(ids),'comps')
    for k,i in enumerate(sorted(ids,key=lambda i:-(c==i).sum())[:6]):
        s=c==i; ff=[f for f in cl['F'] if s[f[0]]]
        print('  comp',k,'v',s.sum(),'f',len(ff),'y',P[s][:,1].min().round(3),P[s][:,1].max().round(3))
        parts.append(dict(V=P,F=ff,color=cols[k%5],double=True))
H=[f for f,g in zip(F,G) if g=='helper-tights']
preview(parts,SP+'body2.png',[dict(pos=[0,1,8.5],at=[0,.9,0],fov=13),dict(pos=[6,1.2,6],at=[0,.9,0],fov=13),dict(pos=[0,1.2,-8.5],at=[0,.9,0],fov=13),dict(pos=[1.6,.35,1.6],at=[.12,.06,.05],fov=16)],w=480,h=700)
