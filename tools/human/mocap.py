import sys
from mh import *; from geo import *
import pickle
h3=pickle.load(open(SP+'h3.pkl','rb')); h2=pickle.load(open(SP+'h2.pkl','rb')); PIV=h2['PIV']; PAR=h2['PAR']; NAMES=h2['NAMES']; V=h2['V']; SOLE=h2['SOLE']
V0,_,F0,_,G0=load_obj(D+'3dobjs/base.obj'); J=joints(V,F0,G0)
CM=SP+'vendor/cmu-mocap/data/'
def euler(order,a):
    a=np.radians(a); T=len(a); R=np.tile(np.eye(3),(T,1,1))
    for k,o in enumerate(order):
        c,s=np.cos(a[:,k]),np.sin(a[:,k]); M=np.zeros((T,3,3))
        if o=='X': M[:,0,0]=1;M[:,1,1]=c;M[:,1,2]=-s;M[:,2,1]=s;M[:,2,2]=c
        if o=='Y': M[:,1,1]=1;M[:,0,0]=c;M[:,0,2]=s;M[:,2,0]=-s;M[:,2,2]=c
        if o=='Z': M[:,2,2]=1;M[:,0,0]=c;M[:,0,1]=-s;M[:,1,0]=s;M[:,1,1]=c
        R=R@M
    return R
def bvh(name):
    L=open(CM+f"{int(name.split('_')[0]):03d}/{name}.bvh").read().split('\n'); js=[];st=[];i=0;chn=0
    while not L[i].startswith('MOTION'):
        p=L[i].split()
        if p:
            if p[0] in('ROOT','JOINT'): js.append(dict(n=p[1],p=st[-1] if st else -1,ch=[],off=None)); cur=len(js)-1
            elif p[0]=='End': cur=-9
            elif p[0]=='{': st.append(cur)
            elif p[0]=='}': st.pop()
            elif p[0]=='OFFSET' and st[-1]>=0: js[st[-1]]['off']=np.array([float(x) for x in p[1:4]])
            elif p[0]=='CHANNELS': js[st[-1]]['ch']=p[2:]; js[st[-1]]['c0']=chn; chn+=int(p[1])
        i+=1
    n=int(L[i+1].split()[1]); dt=float(L[i+2].split()[2]); A=np.array([[float(x) for x in l.split()] for l in L[i+3:i+3+n] if l.strip()])
    R={};Pp={}
    for k,j in enumerate(js):
        c=j['c0']; rc=[q for q,x in enumerate(j['ch']) if 'rot' in x]; lr=euler([j['ch'][q][0] for q in rc],A[:,[c+q for q in rc]])
        if j['p']<0: Rg=lr; pg=A[:,c:c+3]+j['off']
        else: pr=js[j['p']]['n']; Rg=R[pr]@lr; pg=Pp[pr]+(R[pr]@j['off'])
        R[j['n']]=Rg;Pp[j['n']]=pg
    return R,Pp,dt
def frame(d,s):
    d=d/np.linalg.norm(d); s=s-d*(s@d); s=s/np.linalg.norm(s); return np.stack([d,s,np.cross(d,s)],1)
MAP={'pelvis':'Hips','spine':'Spine','chest':'Spine1','head':'Head','armL':'LeftArm','foreL':'LeftForeArm','handL':'LeftHand','armR':'RightArm','foreR':'RightForeArm','handR':'RightHand','thighL':'LeftUpLeg','shinL':'LeftLeg','footL':'LeftFoot','thighR':'RightUpLeg','shinR':'RightLeg','footR':'RightFoot'}
AL={}
def align(P):
    X_=np.array([1.,0,0]);Y=np.array([0,1.,0]);Zz=np.array([0,0,1.])
    for n in NAMES: AL[n]=np.eye(3)
    for S,sg,s in(('L',1,'l'),('R',-1,'r')):
        a,b,c=PIV[NAMES.index('arm'+S)],PIV[NAMES.index('fore'+S)],PIV[NAMES.index('hand'+S)]
        hin=np.cross(b-a,c-b); T=lambda o,q:(P[o][0]-P[q][0])
        bn={'L':'Left','R':'Right'}[S]
        AL['arm'+S]=frame(T(bn+'ForeArm',bn+'Arm'),-Y*sg)@frame(b-a,hin).T
        AL['fore'+S]=frame(T(bn+'Hand',bn+'ForeArm'),-Y*sg)@frame(c-b,hin).T
        hd=J[f'{s}-finger-3-1']-J[f'{s}-hand']; ac=J[f'{s}-finger-2-1']-J[f'{s}-finger-5-1']
        AL['hand'+S]=frame(X_*sg,Zz)@frame(hd,ac).T
        a,b,c=PIV[NAMES.index('thigh'+S)],PIV[NAMES.index('shin'+S)],PIV[NAMES.index('foot'+S)]
        AL['thigh'+S]=frame(T(bn+'Leg',bn+'UpLeg'),Zz)@frame(b-a,Zz).T; AL['shin'+S]=frame(T(bn+'Foot',bn+'Leg'),Zz)@frame(c-b,Zz).T
def retarget(name,fps=30,t0=None,t1=None,mirror=False):
    R,P,dt=bvh(name); align(P); T=len(R['Hips']); st=max(1,int(round(1/fps/dt)))
    G=np.zeros((T,16,3,3))
    for k,n in enumerate(NAMES): G[:,k]=R[MAP[n]]@R[MAP[n]][0].T@AL[n]
    leg=np.linalg.norm(P['LeftLeg'][0]-P['LeftUpLeg'][0])+np.linalg.norm(P['LeftFoot'][0]-P['LeftLeg'][0]); my=np.linalg.norm(PIV[11]-PIV[10])+np.linalg.norm(PIV[12]-PIV[11]); s=my/leg
    root=P['Hips']*s
    G,root=G[1::st],root[1::st]   # descarta a pose T
    if t0 is not None: G,root=G[int(t0*fps):int(t1*fps)],root[int(t0*fps):int(t1*fps)]
    if mirror:
        M=np.diag([-1.,1,1]); G=M@G@M; ix=[0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12]; G=G[:,ix]; root=root*[-1,1,1]
    return G,root
def fk(G,root):
    T=len(G); P=np.zeros((T,16,3)); P[:,0]=root
    for k in range(1,16): p=PAR[k]; P[:,k]=P[:,p]+(G[:,p]@(PIV[k]-PIV[p]))
    return P
def ground(G,root):
    """alinha a sola ao chão pelo percentil da altura dos pés"""
    P=fk(G,root); m=[]
    for k,off in((12,np.array([0,0,.13])),(15,np.array([0,0,.13]))):
        for o in(np.array([0,SOLE+.012-PIV[12][1],.13]),np.array([0,SOLE+.012-PIV[12][1],-.05])): m.append((P[:,k]+G[:,k]@o)[:,1])
    return np.min(m,0)
def skin(G,P,lod='b',cloth=True):
    l=h3['lods'][lod]; F=np.concatenate([l['skin'],l['cloth'],l['hard']]).astype(int); u=np.unique(F); mp=np.zeros(len(h3['P']),int); mp[u]=np.arange(len(u)); X0=h3['P'][u]; W=h3['W'][u]; out=[]
    for t in range(len(G)):
        Y=np.zeros_like(X0)
        for k in range(16): Y+=W[:,k:k+1]*((X0-PIV[k])@G[t,k].T+P[t,k])
        out.append(Y)
    return np.array(out),mp[F],u
def sheet(name,t0,t1,n=12,out=None,rot=0,fps=30,lod='b',w=190,h=300,Gr=None,cam=None):
    from preview import preview
    G,root=Gr if Gr is not None else retarget(name,fps); 
    a,b=int(t0*fps),min(int((t1 or 1e6)*fps),len(G)-1); ix=np.linspace(a,b,n).astype(int); g=ground(G,root); root=root.copy(); root[:,1]-=np.percentile(g[a:b+1],3)
    P=fk(G,root); c=np.cos(rot);s=np.sin(rot); Ry=np.array([[c,0,s],[0,1,0],[-s,0,c]])
    parts=[];part=np.round(h3['AUX'][:,0]).astype(int); base=np.array([[.62,.40,.28],[.70,.02,.03],[.92,.92,.92],[.70,.02,.03],[.95,.95,.95],[1,.72,.04],[.9,.9,.9],[.02,.02,.02],[.9,.88,.8]])
    Y,F,u=skin(G[ix],P[ix],lod); C=base[part[u]]*(.3+.7*h3['AUX'][u,3:4])
    for i in range(n):
        q=Y[i]-[root[ix[i]][0],0,root[ix[i]][2]]; q=q@Ry.T+[i*4.,0,0]; parts.append(dict(V=q,F=F,C=C,color=0xffffff,rough=.7,double=True))
        parts.append(dict(V=np.array([[-.8,0,-.8],[-.8,0,.8],[.8,0,.8],[.8,0,-.8]])+[i*4.,0,0],F=[[0,1,2,3]],color=0x2f6b35))
    preview(parts,out or SP+'sheet.png',[dict(pos=[i*4+(cam or 0),1.2,9],at=[i*4,.92,0],fov=14.5) for i in range(n)],w=w,h=h,cols=n)
    print(name,'dur',len(G)/fps,'frames',ix.tolist())
def info(name,fps=30):
    G,root=retarget(name,fps); v=np.linalg.norm(np.diff(root[:,[0,2]],axis=0),axis=1)*fps; fw=G[:,0][:,:,2]; yaw=np.unwrap(np.arctan2(fw[:,0],fw[:,2]))
    return f"{name}: {len(G)/fps:.2f}s vel {v.mean():.1f} max {v.max():.1f} m/s, y {root[:,1].min():.2f}-{root[:,1].max():.2f}, giro {np.degrees(yaw[-1]-yaw[0]):.0f}"
if __name__=='__main__':
    for n in ['10_01','10_02','10_03','10_05','10_06','11_01','09_01','09_06','127_03','127_06','141_01','104_37','104_04','35_17','35_22','16_35','102_10','35_01','08_01','143_39','140_06','139_02','102_27','102_28','102_18','102_19','102_11','102_15','127_29','127_31','128_04','128_09','143_36','142_09','142_06','88_01','140_01','140_08','139_16','16_01','141_04','143_22','141_10','127_05','127_15','127_16']:
        try: print(info(n))
        except Exception as e: print(n,'ERR',e)
