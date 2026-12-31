// CAMADA 2b: animação esquelética — trechos de captura, mistura por velocidade, ações avulsas e olhar.
const Anim={c:{}};
const RAIZ_SOLTA=new Set(['carrinho','mergulho','rasteiro','queda','joelhos','giro','finta','aviao','mortal','alegria']);   // o próprio trecho desloca o jogador
async function carregaAnim(){
  const J=lerJson('anim.json'),b=await infla('anim.raw'),n=J.nb,v=new Int16Array(n);for(let i=0;i<n;i++)v[i]=b[i]|b[n+i]<<8;
  for(const k in J.clips){const c=J.clips[k],T=c.n,Q_=new Float32Array(T*64),R=new Float32Array(T*3);
    for(let ch=0;ch<51;ch++){let s=0;for(let f=0;f<T;f++){s=(s+v[c.o+ch*T+f])<<16>>16;if(ch<48)Q_[f*64+(ch/3|0)*4+ch%3]=s/32767;else R[f*3+ch-48]=s/4096}}
    for(let i=0;i<T*16;i++){const x=Q_[i*4],y=Q_[i*4+1],z=Q_[i*4+2];Q_[i*4+3]=Math.sqrt(Math.max(0,1-x*x-y*y-z*z))}
    if(!c.loop&&!RAIZ_SOLTA.has(k)&&T>1){const x0=R[0],z0=R[2],dx=R[T*3-3]-x0,dz=R[T*3-1]-z0;for(let f=0;f<T;f++){R[f*3]-=x0+dx*f/(T-1);R[f*3+2]-=z0+dz*f/(T-1)}}
    Anim.c[k]={...c,nome:k,Q:Q_,R,passada:Math.abs(c.vel)*c.dur,solta:RAIZ_SOLTA.has(k)}}
}
const novaPose=()=>({q:new Float32Array(64),r:new Float32Array(3)});
// amostra: ciclos recebem fase 0..1; avulsos recebem segundos
function amostra(c,t,o){
  const T=c.n;let f=c.loop?(t-Math.floor(t))*T:lim(t*c.fps,0,T-1);const i=Math.min(f|0,T-1),j=c.loop?(i+1)%T:Math.min(i+1,T-1),w=f-i,A=c.Q,a=i*64,b=j*64,q=o.q;
  for(let k=0;k<64;k+=4){const s=A[a+k]*A[b+k]+A[a+k+1]*A[b+k+1]+A[a+k+2]*A[b+k+2]+A[a+k+3]*A[b+k+3]<0?-w:w,u=1-w;q[k]=A[a+k]*u+A[b+k]*s;q[k+1]=A[a+k+1]*u+A[b+k+1]*s;q[k+2]=A[a+k+2]*u+A[b+k+2]*s;q[k+3]=A[a+k+3]*u+A[b+k+3]*s}
  for(let k=0;k<3;k++)o.r[k]=c.R[i*3+k]*(1-w)+c.R[j*3+k]*w;return o;
}
// mistura b em a com peso w; masc limita às articulações com bit ligado
function mistura(a,b,w,masc=0xffff){
  if(w<=0)return a;const p=a.q,q=b.q;for(let j=0,k=0;j<16;j++,k+=4){if(!(masc>>j&1))continue;const s=p[k]*q[k]+p[k+1]*q[k+1]+p[k+2]*q[k+2]+p[k+3]*q[k+3]<0?-w:w,u=1-w;let x=p[k]*u+q[k]*s,y=p[k+1]*u+q[k+1]*s,z=p[k+2]*u+q[k+2]*s,h=p[k+3]*u+q[k+3]*s;const l=1/Math.sqrt(x*x+y*y+z*z+h*h);p[k]=x*l;p[k+1]=y*l;p[k+2]=z*l;p[k+3]=h*l}
  if(masc&1)for(let k=0;k<3;k++)a.r[k]=a.r[k]*(1-w)+b.r[k]*w;return a;
}
const _troca=[0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12];
function espelha(p,o){for(let j=0;j<16;j++){const a=_troca[j]*4,k=j*4;o.q[k]=p.q[a];o.q[k+1]=-p.q[a+1];o.q[k+2]=-p.q[a+2];o.q[k+3]=p.q[a+3]}o.r[0]=-p.r[0];o.r[1]=p.r[1];o.r[2]=p.r[2];return o}
const mulQ=(o,k,a,i,b,j)=>{const x=a[i],y=a[i+1],z=a[i+2],w=a[i+3],X=b[j],Y=b[j+1],Z=b[j+2],W=b[j+3];o[k]=w*X+x*W+y*Z-z*Y;o[k+1]=w*Y-x*Z+y*W+z*X;o[k+2]=w*Z+x*Y-y*X+z*W;o[k+3]=w*W-x*X-y*Y-z*Z};
const _p1=novaPose(),_p2=novaPose(),_p3=novaPose(),_qa=new Float32Array(4),_qb=new Float32Array(4),_qc=new Float32Array(4);
const euQ=(o,x,y,z)=>{const a=Math.cos(x/2),b=Math.sin(x/2),c=Math.cos(y/2),d=Math.sin(y/2),e=Math.cos(z/2),f=Math.sin(z/2);o[0]=b*c*e+a*d*f;o[1]=a*d*e-b*c*f;o[2]=a*c*f-b*d*e;o[3]=a*c*e+b*d*f;return o};   // ordem YXZ
const _v3a={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this}},_v3b={..._v3a};
const MASC_BRACOS=0b1111110000,MASC_TRONCO=0b1111111110;

class Ator{
  constructor(id,alt=1){this.id=id;this.esc=alt;this.x=0;this.y=0;this.z=0;this.yaw=0;this.vx=0;this.vz=0;this.fase=Math.random();this.t=Math.random()*9;this.pose=novaPose();this.ac=null;this.saindo=null;this.inc=0;this.arf=0;this.cabY=0;this.cabP=0;this.alvo=null;this.pronto=0;this.segura=0;this.vOld=0;this.yOld=0;
    this.G=new Float32Array(64);this.P=new Float32Array(48);this.dx=0;this.dz=0;this.pisca=1+Math.random()*4;this.expr=[0,0,0,0];this.exprA=[0,0,0,0];this.esf=0;this.vis=true}
  acao(nome,op={}){const c=Anim.c[nome];if(!c)return null;if(this.ac)this.saindo={...this.ac,w0:this.ac.w,s:0};this.ac={c,t:op.de||0,vel:op.vel||1,esp:!!op.esp,ent:op.entrada??.12,sai:op.saida??.22,ate:op.ate??c.dur-.03,w:0,masc:op.masc||0xffff,ex:op.ex??1,ez:op.ez??1,rx:null,rz:0,trava:!!op.trava,teto:op.teto??1,py:op.py||0};return this.ac}
  solta(f=.2){if(this.ac){this.ac.ate=Math.min(this.ac.ate,this.ac.t);this.ac.sai=f}}
  get tEv(){return this.ac?this.ac.c.ev-this.ac.t:0}
  atualiza(dt){
    const C=Anim.c,sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),vf=this.vx*sy+this.vz*cy,vl=this.vx*cy-this.vz*sy,v=Math.hypot(vf,vl);this.t+=dt;this.dx=this.dz=0;
    // ---- locomoção: ciclos sincronizados pela fase dos pés ----
    const p=this.pose,af=Math.abs(vf),al=Math.abs(vl);let A,B,w,pas;
    if(vf>=-.05){if(af<1.31){A=C.anda;B=null;w=0;pas=C.anda.passada*(.55+.45*af/1.31)}else if(af<3.4){A=C.anda;B=C.trota;w=(af-1.31)/2.09;pas=lerp(A.passada,B.passada,w)}else if(af<5.13){A=C.trota;B=C.corre;w=(af-3.4)/1.73;pas=lerp(A.passada,B.passada,w)}else{A=C.corre;B=C.pique;w=lim((af-5.13)/2.6,0,1);pas=lerp(A.passada,3.62,w)}}
    else{w=passo(.7,2.2,af);A=C.costas;B=C.trota;pas=-lerp(.85,1.75,w)}
    this.fase+=dt*(af>.02?af/pas:0)*(al>af*1.4?0:1);amostra(A,A===C.costas?-this.fase:this.fase,p);if(B&&w>0)mistura(p,amostra(B,this.fase,_p1),w);
    if(al>.25&&v<5){const l=al/(al+af);this.fase+=dt*al/C.lado.passada*(l>.58?1:0);amostra(C.lado,this.fase,_p1);if(vl<0)espelha(_p1,_p2);mistura(p,vl<0?_p2:_p1,passo(.35,.8,l))}
    const pw=1-passo(.12,1.0,v);if(pw>0){amostra(C.parado,this.t/C.parado.dur,_p1);if(this.pronto>0){amostra(C.base,this.t/C.base.dur,_p2);mistura(_p1,_p2,this.pronto)}mistura(p,_p1,pw)}
    if(this.segura>0){amostra(C.segura,0,_p1);mistura(p,_p1,this.segura,MASC_BRACOS)}
    // ---- ações avulsas, com entrada e saída suaves ----
    let livre=1;const faz=(a,peso)=>{amostra(a.c,a.t,_p1);let q=_p1;if(a.esp)q=espelha(_p1,_p2);if(a.c.solta){const f=Math.min(a.t*a.c.fps,a.c.n-1),i=f|0,j=Math.min(i+1,a.c.n-1),u=f-i,R=a.c.R,rx=(R[i*3]*(1-u)+R[j*3]*u)*(a.esp?-1:1)*a.ex,rz=(R[i*3+2]*(1-u)+R[j*3+2]*u)*a.ez;if(a===this.ac){if(a.rx!==null){const ddx=rx-a.rx,ddz=rz-a.rz;this.dx=ddx*cy+ddz*sy;this.dz=-ddx*sy+ddz*cy}a.rx=rx;a.rz=rz}q.r[0]=0;q.r[2]=0}mistura(p,q,peso,a.masc)};
    if(this.saindo){const s=this.saindo;s.s+=dt;const k=1-passo(0,.16,s.s);if(k<=0)this.saindo=null;else{s.t+=dt*s.vel;faz(s,k*s.w0);livre=Math.min(livre,1-k*s.w0)}}
    if(this.ac){const a=this.ac;a.t+=dt*a.vel;const e=a.ent>0?passo(0,a.ent,a.t/a.vel-0):1,s=a.trava?1:1-passo(a.ate,a.ate+a.sai,a.t);a.w=Math.min(e,s)*a.teto;if(a.t>a.ate+a.sai&&!a.trava)this.ac=null;else{faz(a,a.w);livre=Math.min(livre,1-a.w*(a.masc===0xffff?1:.3))}}
    // ---- inclinação na curva e na arrancada ----
    const gi=angDif(this.yOld,this.yaw)/Math.max(dt,.004),ac=(v-this.vOld)/Math.max(dt,.004);this.yOld=this.yaw;this.vOld=v;this.inc=amort(this.inc,lim(-gi*v*.02,-.3,.3)*livre,8,dt);this.arf=amort(this.arf,lim(ac*.018,-.17,.2)*livre,5,dt);
    // ---- olhar: cabeça e tronco buscam o alvo ----
    let ty=0,tp=0;if(this.alvo){const X=this.alvo.x-this.x,Y=this.alvo.y-1.6*this.esc,Z=this.alvo.z-this.z,lx=X*cy-Z*sy,lz=X*sy+Z*cy;ty=Math.atan2(lx,lz);const lo=Math.abs(ty)>2.2;ty=lo?0:lim(ty,-1.15,1.15);tp=lo?0:lim(Math.atan2(Y,Math.hypot(lx,lz)),-.62,.7)}
    this.cabY=amort(this.cabY,ty,7,dt);this.cabP=amort(this.cabP,tp,7,dt);
    // ---- cinemática direta ----
    const s=this.esc,G=this.G,P=this.P,V=Corpo.piv,pai=Corpo.pai;
    euQ(_qa,this.arf,this.yaw,0);euQ(_qb,0,0,this.inc);mulQ(_qc,0,_qa,0,_qb,0);mulQ(G,0,_qc,0,p.q,0);
    P[0]=this.x+(p.r[0]*cy+p.r[2]*sy)*s;P[1]=this.y+p.r[1]*s;P[2]=this.z+(-p.r[0]*sy+p.r[2]*cy)*s;
    for(let k=1;k<16;k++){const a=pai[k],i=k*4,j=a*4;mulQ(G,i,G,j,p.q,i);
      if(k===2&&livre>.05){euQ(_qa,0,this.cabY*.22*livre,0);mulQ(_qb,0,G,i,_qa,0);G.set(_qb,i)}
      if(k===3){euQ(_qa,-this.cabP,this.yaw+this.cabY,0);const w=(this.alvo?.82:.35)*livre,g=G[i]*_qa[0]+G[i+1]*_qa[1]+G[i+2]*_qa[2]+G[i+3]*_qa[3]<0?-w:w;let l=0;for(let c=0;c<4;c++){G[i+c]=G[i+c]*(1-w)+_qa[c]*g;l+=G[i+c]**2}l=1/Math.sqrt(l);for(let c=0;c<4;c++)G[i+c]*=l}
      const ox=(V[k][0]-V[a][0])*s,oy=(V[k][1]-V[a][1])*s,oz=(V[k][2]-V[a][2])*s,x=G[j],y=G[j+1],z=G[j+2],w=G[j+3],tx=2*(y*oz-z*oy),ty_=2*(z*ox-x*oz),tz=2*(x*oy-y*ox);
      P[k*3]=P[a*3]+ox+w*tx+y*tz-z*ty_;P[k*3+1]=P[a*3+1]+oy+w*ty_+z*tx-x*tz;P[k*3+2]=P[a*3+2]+oz+w*tz+x*ty_-y*tx}
    this.escreve();
    // ---- rosto: piscar, esforço e expressão ----
    this.pisca-=dt;if(this.pisca<-.16)this.pisca=1.4+Math.random()*3.8;const bl=this.pisca<0?Math.sin(PI*lim(-this.pisca/.16,0,1)):0,ex=this.exprA;for(let i=0;i<4;i++)ex[i]=amort(ex[i],this.expr[i],6,dt);
    const F=TEX.jog.image.data,f=this.id*LJOG*4;F[f+8]=bl;F[f+9]=ex[0]+this.esf*(.22+.13*Math.sin(this.t*5.2));F[f+10]=ex[1];F[f+11]=ex[2]+this.esf*.35;F[f+12]=ex[3];
    F[f+Ficha.vento*4]=this.vx;F[f+Ficha.vento*4+1]=0;F[f+Ficha.vento*4+2]=this.vz;F[f+Ficha.vento*4+3]=.22+Math.min(1,v/6);F[f+Ficha.olhar*4]=lim(ty-this.cabY,-.5,.5);F[f+Ficha.olhar*4+1]=lim(tp-this.cabP,-.35,.35);
  }
  // rotações e posições dos ossos -> matrizes na textura lida pela placa de vídeo
  escreve(){
    const s=this.esc,G=this.G,P=this.P,V=Corpo.piv,D=TEX.ossos.image.data,o0=this.id*NOSSOS*12;
    for(let k=0;k<16;k++){const i=k*4,x=G[i],y=G[i+1],z=G[i+2],w=G[i+3],v=V[k],o=o0+k*12;
      const a0=(1-2*(y*y+z*z))*s,b0=2*(x*y-w*z)*s,c0=2*(x*z+w*y)*s,a1=2*(x*y+w*z)*s,b1=(1-2*(x*x+z*z))*s,c1=2*(y*z-w*x)*s,a2=2*(x*z-w*y)*s,b2=2*(y*z+w*x)*s,c2=(1-2*(x*x+y*y))*s;
      D[o]=a0;D[o+1]=b0;D[o+2]=c0;D[o+3]=P[k*3]-(a0*v[0]+b0*v[1]+c0*v[2]);D[o+4]=a1;D[o+5]=b1;D[o+6]=c1;D[o+7]=P[k*3+1]-(a1*v[0]+b1*v[1]+c1*v[2]);D[o+8]=a2;D[o+9]=b2;D[o+10]=c2;D[o+11]=P[k*3+2]-(a2*v[0]+b2*v[1]+c2*v[2])}
  }
  osso(k,o){o.set(this.P[k*3],this.P[k*3+1],this.P[k*3+2]);return o}
  // centro da bola quando segurada: meio das palmas, um pouco à frente
  maos(o){const a=_v3a,b=_v3b;this.ponto(OSSO.maoE,.035,-.075,.045,a);this.ponto(OSSO.maoD,-.035,-.075,.045,b);return o.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)}
  // ponto preso a um osso: deslocamento em metros no referencial do osso
  ponto(k,x,y,z,o){const G=this.G,i=k*4,a=G[i],b=G[i+1],c=G[i+2],w=G[i+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o.set(this.P[k*3]+x+w*tx+b*tz-c*ty,this.P[k*3+1]+y+w*ty+c*tx-a*tz,this.P[k*3+2]+z+w*tz+a*ty-b*tx);return o}
}
// ponto de contato de cada trecho no instante do evento, no referencial do jogador (x = esquerda dele, z = frente)
function calibraAnim(){
  const a=new Ator(MAXJ-1),v={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this}},mede=(nome,f)=>{const c=Anim.c[nome];a.ac=a.saindo=null;a.cabY=a.cabP=0;a.acao(nome,{de:c.ev,vel:0,entrada:0,trava:true});a.atualiza(1e-4);c.toque=f()};
  for(const n of['chute','bomba','passe'])mede(n,()=>{a.ponto(OSSO.peD,-.01,-.035,.10,v);return[v.x,v.y,v.z]});
  for(const n of['cabeca','salto','alta'])mede(n,()=>{a.ponto(OSSO.cabeca,0,.17,.11,v);return[v.x,v.y,v.z]});
  const maos=()=>{a.maos(v);return[v.x,v.y,v.z]};for(const n of['mergulho','rasteiro','encaixe','apanha','joga','lateral','segura','alta'])if(Anim.c[n].ev||n==='segura'){const t=Anim.c[n].toque;mede(n,maos);if(n==='alta')Anim.c[n].cab=t}
  for(const n of['mergulho','rasteiro','carrinho']){const c=Anim.c[n],i=Math.min(c.n-1,Math.round(c.ev*c.fps)),R=c.R;c.alc=[R[i*3]-R[0],R[i*3+2]-R[2]];c.fim=[R[c.n*3-3]-R[0],R[c.n*3-1]-R[2]]}
}
