#!/bin/bash
# constrói, fotografa e monta uma folha: tools/ver.sh roteiro.js saida [colunas] [opções do foto.mjs]
cd "$(dirname "$0")/.." && node tools/build.mjs >/dev/null || exit 1
R=$1;O=$2;N=${3:-2};shift 3;rm -f .trabalho/$O-*.png .trabalho/$O.png
node tools/foto.mjs .trabalho/$O.png --arq $R "$@" 2>&1 | grep -v "GPU stall\|No available adapters\|WebGPU is not available"
python3 - "$O" "$N" <<'P'
import sys,glob
from PIL import Image
o,n=sys.argv[1],int(sys.argv[2]); f=sorted(glob.glob(f'.trabalho/{o}-*.png'))
if f:
    I=[Image.open(x).convert('RGB') for x in f]; w,h=I[0].size; k=min(1,1920/(w*n)); w,h=int(w*k),int(h*k); W=Image.new('RGB',(w*n,h*((len(I)+n-1)//n)))
    for i,x in enumerate(I): W.paste(x.resize((w,h)),((i%n)*w,(i//n)*h))
    W.save(f'.trabalho/{o}.png')
P
