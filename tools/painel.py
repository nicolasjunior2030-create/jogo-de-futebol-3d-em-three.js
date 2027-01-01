"""monta fotos em uma folha: python3 tools/painel.py saida.png colunas largura foto1.png foto2.png ..."""
import sys,os
from PIL import Image
s,c,l=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=[f for f in sys.argv[4:] if os.path.exists(f)]
falta=[f for f in sys.argv[4:] if not os.path.exists(f)]
I=[Image.open(f).convert('RGB') for f in F]
if not I: print('nenhuma foto');sys.exit(1)
h=int(I[0].height*l/I[0].width);n=(len(I)+c-1)//c;W=Image.new('RGB',(c*l,n*h))
for i,x in enumerate(I): W.paste(x.resize((l,h),Image.LANCZOS),((i%c)*l,(i//c)*h))
W.save(s);print(s,W.size,('faltou '+' '.join(falta)) if falta else '')
