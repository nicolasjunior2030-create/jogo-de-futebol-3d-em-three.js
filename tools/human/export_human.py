import sys
from mh import *; from geo import *
import pickle, subprocess, io, zlib, base64
from PIL import Image, ImageFilter
h=pickle.load(open(SP+'h2.pkl','rb')); O={o['name']:o for o in h['OUT']}; S=h['SKIN']; PIV=h['PIV']
WD=SP+'hx/'; os.makedirs(WD,exist_ok=True)
# ---- junta tudo: conjunto "cabeça" primeiro (pele cabeça, olhos, cílios, dentes)
nh=S['NH']; NM=len(S['M'])
def eyesM():
    e=O['eyes']; r=[]
    for k in range(NM):
        d=np.zeros_like(e['P'])
        if k<4:
            half=len(d)//2; d[:half]=h['EM'][k][0]; d[half:]=h['EM'][k][1]
        r.append(d)
    return r
blocks=[]; 
def B(P,N,UV,W,aux,M=None): blocks.append((P,N,UV,W,aux,M)); return sum(len(b[0]) for b in blocks[:-1])
z=lambda n:np.zeros((n,4))
skaux=np.zeros((len(S['P']),4))
o_sh=B(S['P'][:nh],S['N'][:nh],S['UV'][:nh],S['W'][:nh],skaux[:nh],[m[:nh] for m in S['M']])
o_ey=B(O['eyes']['P'],O['eyes']['N'],O['eyes']['UV'],O['eyes']['W'],O['eyes']['aux'],eyesM())
o_la=B(O['lash']['P'],O['lash']['N'],O['lash']['UV'],O['lash']['W'],O['lash']['aux'],h['LM'])
o_te=B(O['teeth']['P'],O['teeth']['N'],O['teeth']['UV'],O['teeth']['W'],O['teeth']['aux'],h['TM'])
HEADN=sum(len(b[0]) for b in blocks)
o_sb=B(S['P'][nh:],S['N'][nh:],S['UV'][nh:],S['W'][nh:],skaux[nh:])
skF=S['F'].copy(); skF=np.where(skF<nh,skF+o_sh,skF-nh+o_sb)
o_so=B(O['socks']['P'],O['socks']['N'],O['socks']['UV'],O['socks']['W'],O['socks']['aux'])
o_co=B(O['collar']['P'],O['collar']['N'],O['collar']['UV'],O['collar']['W'],O['collar']['aux'])
o_bo=B(O['boots']['P'],O['boots']['N'],O['boots']['UV'],O['boots']['W'],O['boots']['aux'])
s=h['shirt']; pr,sq=unweld(s['F'],s['T']); a=pr[:,0]
dmin=np.minimum(s['gH'],s['gS']); arm=(np.abs(s['P'][:,0])>.2)
# folga máxima do tecido (m): gola 0 -> barra 9cm, mangas 4.5cm
slack=np.clip((s['gN']-.05)/.45,0,1)**1.3*.085; sl2=ss(.17,.0,s['gS'])*.045; slack=np.where(s['W'][:,[4,5,7,8]].sum(1)>.5,sl2+.004,slack)
s['slack']=slack
typ=np.where(s['gS']<s['gH'],1,0)
o_cs=B(s['P'][a],normals(s['P'],s['F'])[a],s['U'][pr[:,1]],s['W'][a],np.c_[np.full(len(a),1),np.clip(dmin/.06,0,1)[a],(slack/.1)[a],np.zeros(len(a))])
sq=sq+o_cs
p=h['shorts']; pr,pq=unweld(p['F'],p['T']); a=pr[:,0]
sk2=ss(.03,.30,p['gT'])*.055; p['slack']=sk2
o_cp=B(p['P'][a],normals(p['P'],p['F'])[a],p['U'][pr[:,1]],p['W'][a],np.c_[np.full(len(a),2),np.clip(p['gB']/.06,0,1)[a],(sk2/.1)[a],np.zeros(len(a))]); pq=pq+o_cp
P=np.concatenate([b[0] for b in blocks]);N=np.concatenate([b[1] for b in blocks]);UV=np.concatenate([b[2] for b in blocks]);W=np.concatenate([b[3] for b in blocks]);AUX=np.concatenate([b[4] for b in blocks])
M=np.zeros((NM,HEADN,3)); o=0
for b in blocks[:4]:
    n=len(b[0])
    for k in range(NM): M[k,o:o+n]=b[5][k]
    o+=n
allF=np.concatenate([skF,O['eyes']['F']+o_ey,O['socks']['F']+o_so,O['collar']['F']+o_co,O['boots']['F']+o_bo,tris(sq),tris(pq)])
print('verts',len(P),'cabeça',HEADN,'tri total bruto',len(allF))
# ---- oclusão ambiente por projeção de profundidade
rng=np.random.default_rng(3)
def ao(P,N,F,nd=150,R=640):
    A,Bv,C=P[F[:,0]],P[F[:,1]],P[F[:,2]]; ar=np.linalg.norm(np.cross(Bv-A,C-A),axis=1); 
    n=1500000; f=rng.choice(len(F),n,p=ar/ar.sum()); u=rng.random((n,2)); m=u.sum(1)>1; u[m]=1-u[m]; Q=A[f]+(Bv[f]-A[f])*u[:,:1]+(C[f]-A[f])*u[:,1:]
    occ=np.zeros(len(P));tot=np.zeros(len(P)); g=(1+5**.5)/2
    for k in range(nd):
        zz=1-2*(k+.5)/nd; r=np.sqrt(1-zz*zz); t=2*np.pi*k/g; d=np.array([r*np.cos(t),zz,r*np.sin(t)])
        up=np.array([0,1,0]) if abs(zz)<.9 else np.array([1,0,0]); x=np.cross(up,d);x/=np.linalg.norm(x);y=np.cross(d,x)
        sc=R/2.2; iu=((Q@x+1.1)*sc).astype(int); iv=(((Q-[0,.88,0])@y+1.1)*sc).astype(int); dz=Q@d
        Z=np.full(R*R,-9.); np.maximum.at(Z,iv*R+iu,dz)
        w=np.clip(N@d,0,1); q=P+N*.0035; ju=((q@x+1.1)*sc).astype(int); jv=(((q-[0,.88,0])@y+1.1)*sc).astype(int)
        dd=Z[jv*R+ju]-(q@d); v=1-np.clip((dd-.004)/.006,0,1)*np.clip(1-(dd-.0)/.45,0.0,1)
        occ+=w*v; tot+=w
    return occ/np.maximum(tot,1e-6)
AO=np.clip(ao(P,N,allF),0,1); AO=np.clip((AO-.08)/.80,0,1); print('AO',AO.min(),AO.mean()); AUX[:,3]=AO
# ---- LODs via meshoptimizer
def dump(name,a,t): np.ascontiguousarray(a.astype(t)).tofile(WD+name)
dump('pos.bin',P,np.float32); 
eyeC=np.array([e[0] for e in h['EC']])
face=np.exp(-(np.min(np.linalg.norm(P[:,None]-eyeC[None],axis=2),1)/.030)**2)*2.2+np.exp(-(np.linalg.norm(P-[0,1.592,.165],axis=1)/.030)**2)*1.6+np.exp(-(np.linalg.norm(P-[0,1.618,.165],axis=1)/.022)**2)*1.0
imp=1+face*(np.arange(len(P))<HEADN)
attr=np.c_[N*imp[:,None],UV*1.0,W[:,[3,4,5,6,7,8,9]]*.3]; dump('attr.bin',attr,np.float32)
F_={'skin':skF,'eyes':O['eyes']['F']+o_ey,'lash':O['lash']['F']+o_la,'teeth':O['teeth']['F']+o_te,'socks':O['socks']['F']+o_so,'collar':O['collar']['F']+o_co,'boots':O['boots']['F']+o_bo,'shirt':tris(sq),'shorts':tris(pq)}
for k,v in F_.items(): dump('f_'+k+'.bin',v,np.uint32)
fixed=len(F_['eyes'])+len(F_['lash'])+len(F_['teeth'])+len(F_['socks'])+len(F_['collar'])+len(F_['boots'])
hero_cloth=len(sq)*8+len(pq)*2; skin_t=44000-fixed-hero_cloth; print('herói: tecido',hero_cloth,'fixo',fixed,'-> pele',skin_t)
plan={'nattr':attr.shape[1],'steps':{
 'skin':[skin_t,4200,1500,380],'eyes':[0,200,80,0],'lash':[0,0,0,0],'teeth':[0,0,0,0],'socks':[0,700,320,90],'collar':[0,420,170,40],'boots':[0,1500,460,90],'shirt':[0,2900,1100,260],'shorts':[0,1200,460,120]}}
json.dump(plan,open(WD+'plan.json','w'))
print(subprocess.run(['node',AQUI+'simplify.mjs',WD],capture_output=True,text=True))
L={}
for k in F_:
    L[k]=[np.fromfile(WD+f'o_{k}_{i}.bin',np.uint32).reshape(-1,3) for i in range(4)]
groups={'skin':['skin','teeth'],'cloth':['shirt','shorts','socks','collar'],'hard':['boots','eyes'],'lash':['lash']}
lods={}
hero={'skin':np.concatenate([L['skin'][0],F_['teeth']]),'cloth':np.concatenate([F_['socks'],F_['collar']]),'hard':np.concatenate([F_['boots'],F_['eyes']]),'lash':F_['lash']}
lods['hero']=hero
for i,n in((1,'a'),(2,'b'),(3,'c')):
    lods[n]={g:np.concatenate([L[k][i] for k in ks if len(L[k][i])] or [np.zeros((0,3),np.uint32)]) for g,ks in groups.items()}
print('triângulos herói:',sum(len(v) for v in hero.values())+hero_cloth,{k:len(v) for k,v in hero.items()}); 
for n in 'abc': print('LOD',n,sum(len(v) for v in lods[n].values()),{k:len(v) for k,v in lods[n].items()})
# ---- compacta vértices usados (cabeça continua primeiro)
used=np.zeros(len(P),bool)
for l in lods.values():
    for v in l.values(): used[v.ravel()]=True
used[sq.ravel()]=True; used[pq.ravel()]=True
keep=np.where(used)[0]; mp=-np.ones(len(P),int); mp[keep]=np.arange(len(keep)); HN=int((keep<HEADN).sum())
print('verts finais',len(keep),'cabeça',HN)
P,N,UV,W,AUX=P[keep],N[keep],UV[keep],W[keep],AUX[keep]; M=M[:,keep[:HN]]
top=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,top,1); w4/=w4.sum(1,keepdims=True); w8=np.round(w4*255).astype(int); w8[:,0]+=255-w8.sum(1); top=np.where(w8>0,top,0)
bmin,bmax=P.min(0)-1e-4,P.max(0)+1e-4
buf=bytearray(); hd={}
def put(name,a,t):
    a=np.ascontiguousarray(a.astype(t)); 
    while len(buf)%4: buf.append(0)
    hd[name]=[len(buf),int(a.size),np.dtype(t).name]; buf.extend(a.tobytes())
def planar(a): return a.T   # canais separados comprimem melhor
put('pos',planar(np.round((P-bmin)/(bmax-bmin)*65535)),np.uint16)
def octa(n):
    n=n/np.abs(n).sum(1,keepdims=True); x,y=n[:,0].copy(),n[:,1].copy(); m=n[:,2]<0
    ox=(1-np.abs(y))*np.where(x>=0,1,-1); oy=(1-np.abs(x))*np.where(y>=0,1,-1); x[m]=ox[m];y[m]=oy[m]; return np.c_[x,y]
put('nor',planar(np.round(octa(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9))*32767)),np.int16)
put('uv',planar(np.round(np.clip(UV,0,1)*65535)),np.uint16)
put('ski',planar(top),np.uint8); put('skw',planar(w8),np.uint8)
a8=AUX.copy(); a8[:,0]=a8[:,0]/255; put('aux',planar(np.round(np.clip(a8,0,1)*255)),np.uint8)
ms=np.abs(M).max((1,2)); put('morph',np.transpose(np.round(M/ms[:,None,None]*127),(0,2,1)),np.int8)
for n,l in lods.items():
    for g,v in l.items(): put(f'i_{n}_{g}',mp[v],np.uint16)
put('q_shirt',mp[sq],np.uint16); put('q_shorts',mp[pq],np.uint16)
meta=dict(nv=len(P),nh=HN,bmin=bmin.tolist(),bmax=bmax.tolist(),ms=ms.tolist(),nm=NM,piv=PIV.round(5).tolist(),par=h['PAR'],names=h['NAMES'],eye=[[*e[0].round(5).tolist(),round(float(e[1]),5)] for e in h['EC']],sole=round(float(h['SOLE']),5),arr=hd)
# caixas UV frente/costas (ajuste afim u=a*x+b, v=c*y+d)
def aff(sel):
    x=np.c_[P[sel,0],np.ones(sel.sum())]; y=np.c_[P[sel,1],np.ones(sel.sum())]
    return [*np.linalg.lstsq(x,UV[sel,0],rcond=None)[0].round(5).tolist(),*np.linalg.lstsq(y,UV[sel,1],rcond=None)[0].round(5).tolist()]
part=np.round(AUX[:,0]).astype(int)
fr=(part==1)&(UV[:,0]<.36)&(np.abs(P[:,0])<.11)&(P[:,1]>1.0)&(P[:,1]<1.42); bk=(part==1)&(UV[:,0]>.40)&(UV[:,0]<.68)&(np.abs(P[:,0])<.11)&(P[:,1]>1.0)&(P[:,1]<1.42)
meta['uvFront']=aff(fr); meta['uvBack']=aff(bk); print('uv frente',meta['uvFront'],'z médio',P[fr][:,2].mean(),' costas',meta['uvBack'],P[bk][:,2].mean())
sp=part==2; print('uv calção',UV[sp].min(0),UV[sp].max(0)); print('uv camisa',UV[part==1].min(0),UV[part==1].max(0))
meta['uvShorts']=[UV[sp].min(0).round(4).tolist(),UV[sp].max(0).round(4).tolist()]
co=zlib.compressobj(9,zlib.DEFLATED,-15); raw=co.compress(bytes(buf))+co.flush(); print('bruto',len(buf),'deflate',len(raw))
open(RAIZ+'assets/human.raw','wb').write(raw); json.dump(meta,open(RAIZ+'assets/human.json','w')); pickle.dump(dict(P=P,N=N,UV=UV,W=W,AUX=AUX,M=M,lods={n:{g:mp[v] for g,v in l.items()} for n,l in lods.items()},sq=mp[sq],pq=mp[pq],HN=HN),open(SP+'h3.pkl','wb'))
