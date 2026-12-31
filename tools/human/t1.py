import sys
from mh import *; from preview import preview
V0,VT,F,FT,G=load_obj(D+'3dobjs/base.obj')
def body(race,muscle=.8,extra=[]):
    a=1-abs(muscle-.5)*2 if muscle>=.5 else muscle*2
    m=(muscle-.5)*2 if muscle>=.5 else 0
    mix=[(f'macrodetails/{r}-male-young',w) for r,w in race.items()]
    mix+=[('macrodetails/universal-male-young-averagemuscle-averageweight',a),('macrodetails/universal-male-young-maxmuscle-averageweight',m)]
    mix+=[('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',a*.8),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',m*.8)]
    return apply(V0,mix+extra)
B=[f for f,g in zip(F,G) if g=='body']
parts=[]
for k,(race,x) in enumerate([({'caucasian':1},-1.2),({'african':1},0),({'asian':1},1.2)]):
    V=body(race)*.1
    J=joints(V,F,G)
    print(race, 'altura',V[:13380,1].max()-V[:13380,1].min(), 'min y',V[:13380,1].min())
    parts.append(dict(V=V+[x,-V[:13380,1].min(),0],F=B,color=0xd9a282))
preview(parts,SP+'body1.png',[dict(pos=[0,1,8.5],at=[0,.9,0],fov=14),dict(pos=[-6,1.2,6],at=[0,.9,0],fov=14)],w=900,h=640)
