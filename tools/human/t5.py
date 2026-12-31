import sys; sys.path.insert(0,'.')
from mh import *; from preview import preview
from PIL import Image
V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')
BF=[(f,t) for f,t,g in zip(F,FT,G) if g=='body']
def unw(P,F,FT,VT):
    m={};PV=[];UV=[];FF=[]
    for f,ft in zip(F,FT):
        q=[]
        for a,b in zip(f,ft):
            k=(a,b)
            if k not in m: m[k]=len(PV);PV.append(P[a]);UV.append(VT[b])
            q.append(m[k])
        FF.append(q)
    return np.array(PV),np.array(UV),FF
l=Image.open(X+'skins/textures/young_lightskinned_male_diffuse.png').convert('RGB'); d=Image.open(X+'skins/textures/young_darkskinned_male_diffuse.png').convert('RGB')
Image.blend(l,d,.0).save(SP+'t/s0.png'); Image.blend(l,d,.45).save(SP+'t/s1.png'); Image.blend(l,d,1.).save(SP+'t/s2.png')
def macro(race,muscle):
    a=1-abs(muscle-.5)*2; m=(muscle-.5)*2
    mix=[(f'macrodetails/{r}-male-young',w) for r,w in race.items()]
    mix+=[('macrodetails/universal-male-young-averagemuscle-averageweight',a),('macrodetails/universal-male-young-maxmuscle-averageweight',m)]
    mix+=[('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',a*.8),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',m*.8)]
    return mix
def two(n,w): return [(n.replace('*','l'),w),(n.replace('*','r'),w)]
faces={
 'hero':(macro({'caucasian':.5,'african':.38,'asian':.12},.8)+two('cheek/*-cheek-bones-incr',.35)+two('cheek/*-cheek-volume-decr',.35)+[('chin/chin-width-incr',.25),('chin/chin-prominent-incr',.2),('head/head-fat-decr',.35),('head/head-age-decr',.25),('head/head-rectangular',.2),('neck/neck-scale-horiz-incr',.15)],'s1.png'),
 'b':(macro({'african':.9,'caucasian':.1},.8)+two('cheek/*-cheek-bones-incr',.3)+[('head/head-fat-decr',.3),('chin/chin-width-incr',.2)],'s2.png'),
 'c':(macro({'caucasian':.95,'asian':.05},.8)+[('head/head-fat-decr',.3),('chin/chin-width-incr',.3),('head/head-oval',.3)],'s0.png'),
}
parts=[];views=[]
eye=load_mhclo(X+'eyes/high-poly/high-poly') 
import shutil; shutil.copy(X+'eyes/materials/brown_eye.png',SP+'t/eye.png')
for k,(n,(mix,tex)) in enumerate(faces.items()):
    V=apply(V0,mix)*.1; V[:,1]-=V[:13380,1].min(); top=V[:13380,1].max(); print(n,top)
    PV,UV,FF=unw(V,[f for f,_ in BF],[t for _,t in BF],VT); x=k*3
    parts.append(dict(V=PV+[x,0,0],F=FF,UV=UV,tex=tex,rough=.5))
    E=fit(eye,V); ev,eu,ef=unw(E,eye['F'],eye['FT'],eye['VT']); parts.append(dict(V=ev+[x,0,0],F=ef,UV=eu,tex='eye.png',rough=.15,alpha=1))
    h=top-.115
    views+= [dict(pos=[x,h+.02,1.9],at=[x,h,0.03],fov=9.5),dict(pos=[x-1.3,h+.05,1.4],at=[x,h,0.03],fov=9.5)]
preview(parts,SP+'face1.png',views,w=420,h=520,cols=6)
