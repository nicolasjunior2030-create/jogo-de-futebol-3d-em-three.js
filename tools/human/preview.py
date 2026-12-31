import numpy as np, json, subprocess, os, shutil
from mh import SP, AQUI, RAIZ
T=SP+'t/%d/'%os.getpid()   # um diretório por processo: dá para rodar em paralelo
def prepara():
    os.makedirs(T,exist_ok=True); shutil.copy(AQUI+'visualizador/view.html',T)
    v=SP+'t/vendor.js'
    if not os.path.exists(v):
        subprocess.run(['npx','esbuild','tools/vendor-entry.js','--bundle','--minify','--format=iife','--global-name=V','--target=es2022','--legal-comments=none','--outfile='+v],cwd=RAIZ,check=True)
    if not os.path.exists(T+'vendor.js'): os.symlink(v,T+'vendor.js')
def tri(F):
    F=[list(f) for f in F]
    o=[]
    for f in F:
        for k in range(1,len(f)-1): o.append([f[0],f[k],f[k+1]])
    return np.array(o,np.uint32)
def preview(parts,out,views,w=480,h=640,cols=None):
    prepara(); b=bytearray();P=[]
    def put(a):
        a=np.ascontiguousarray(a); o=len(b); b.extend(a.tobytes()); 
        while len(b)%4: b.append(0)
        return [o,int(a.size)]
    for p in parts:
        q={k:v for k,v in p.items() if k not in('V','F','UV','C','N')}
        q['pos']=put(np.asarray(p['V'],np.float32)); F=p['F']; F=np.asarray(F,np.uint32) if isinstance(F,np.ndarray) and F.shape[1]==3 else tri(F)
        q['idx']=put(F.astype(np.uint32))
        if p.get('UV') is not None: q['uv']=put(np.asarray(p['UV'],np.float32))
        if p.get('C') is not None: q['col']=put(np.asarray(p['C'],np.float32))
        if p.get('N') is not None: q['nor']=put(np.asarray(p['N'],np.float32))
        P.append(q)
    open(T+'model.bin','wb').write(b); json.dump(dict(parts=P,views=views,w=w,h=h,cols=cols or len(views)),open(T+'model.json','w'))
    print(subprocess.run(['node',AQUI+'visualizador/view.mjs',T,out],capture_output=True,text=True,timeout=120))
