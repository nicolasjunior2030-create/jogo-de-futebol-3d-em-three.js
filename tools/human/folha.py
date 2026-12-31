"""folhas de contato: vários trechos de captura, um por linha"""
import sys, math
from mocap import *
from PIL import Image
def multi(lst,out,n=11):
    ims=[]
    for k,(c,a,b,r) in enumerate(lst):
        sheet(c,a,b,n=n,rot=r,out=SP+'_s.png',w=170,h=250); ims.append(Image.open(SP+'_s.png').convert('RGB'))
    W=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims))); y=0
    for i in ims: W.paste(i,(0,y)); y+=i.height
    W.save(SP+out)
