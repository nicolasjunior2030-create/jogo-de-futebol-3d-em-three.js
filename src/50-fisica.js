// CAMADA 7b: física da bola — gravidade, arrasto, efeito Magnus, quique com atrito, rolagem na grama seca ou molhada, traves e rede.
const FIS={g:9.81,kd:.0125,km:.0042,cr:.012,rola:m=>1.35-.42*m,quica:m=>.6-.1*m};
function passoBola(b,dt,m,ev){
  const p=b.p,v=b.v,w=b.w,n=Math.max(1,Math.ceil(Math.max(dt*110,Math.hypot(v.x,v.y,v.z)*dt/.16))),h=dt/n;
  for(let i=0;i<n;i++){
    if(p.y>RB+.002||v.y>.2){
      const k=FIS.kd*Math.hypot(v.x,v.y,v.z),M=FIS.km,ax=-k*v.x+M*(w.y*v.z-w.z*v.y),ay=-FIS.g-k*v.y+M*(w.z*v.x-w.x*v.z),az=-k*v.z+M*(w.x*v.y-w.y*v.x);
      p.x+=(v.x+ax*h*.5)*h;p.y+=(v.y+ay*h*.5)*h;p.z+=(v.z+az*h*.5)*h;v.x+=ax*h;v.y+=ay*h;v.z+=az*h;const q=Math.exp(-.22*h);w.x*=q;w.y*=q;w.z*=q;
    }else{
      const s=Math.hypot(v.x,v.z),ns=Math.max(0,s-(FIS.rola(m)+FIS.cr*s*s)*h),q=s>0?ns/s:0;v.x*=q;v.z*=q;v.y=0;p.y=RB;p.x+=v.x*h;p.z+=v.z*h;const g=1-Math.exp(-9*h);w.x+=(v.z/RB-w.x)*g;w.z+=(-v.x/RB-w.z)*g;w.y*=1-g*.3;
    }
    if(p.y<RB){p.y=RB;if(v.y<0){const I=-v.y,e=FIS.quica(m);v.y=I>1.1?I*e:0;const sx=v.x+w.z*RB,sz=v.z-w.x*RB,s=Math.hypot(sx,sz);if(s>.01){const f=.4*Math.min(1,(.55-.2*m)*(1+e)*I/(.4*s));v.x-=sx*f;v.z-=sz*f;w.x+=1.5*sz*f/RB;w.z-=1.5*sx*f/RB}if(I>1.6&&ev)ev('quique',I)}}
    if(p.x>51.8||p.x<-51.8)traves(b,ev);
  }
}
const GX=CAMPO.mx+.06,GZ=CAMPO.golZ+.06,GY=CAMPO.golY+.06,fundoGol=y=>lerp(CAMPO.mx+CAMPO.golProf,CAMPO.mx+1.45,lim(y/2.42,0,1));
function traves(b,ev){
  const p=b.p,v=b.v,s=p.x>0?1:-1,x=p.x*s,az=Math.abs(p.z),R=RB+.06;
  const bate=(nx,ny,nz,d)=>{const vn=v.x*nx+v.y*ny+v.z*nz;p.x+=nx*(R-d);p.y+=ny*(R-d);p.z+=nz*(R-d);if(vn<0){v.x-=1.68*vn*nx;v.y-=1.68*vn*ny;v.z-=1.68*vn*nz;if(ev&&vn<-2)ev('trave',-vn)}};
  if(!b.dentro){
    if(p.y<GY+.06){const dx=x-GX,dz=az-GZ,d=Math.hypot(dx,dz);if(d<R&&d>0)bate(dx/d*s,0,dz/d*Math.sign(p.z),d)}
    if(az<GZ){const dx=x-GX,dy=p.y-GY,d=Math.hypot(dx,dy);if(d<R&&d>0)bate(dx/d*s,dy/d,0,d)}
    if(x>GX+.02&&az<GZ-.04&&p.y<GY-.04&&(b.xa??0)*s<=GX+.05)b.dentro=s;
    // rede por fora
    else if(x>GX+.1&&x<fundoGol(p.y)&&p.y<GY-.1&&az<GZ+RB&&az>GZ-.35){p.z=Math.sign(p.z)*(GZ+RB);v.z=Math.abs(v.z)*.25*Math.sign(p.z);v.x*=.6;if(ev)ev('redeFora',3)}
  }else{
    const f=fundoGol(p.y)-RB*.7;if(x>f){const I=Math.abs(v.x);p.x=f*s;v.x*=-.1;v.z*=.55;v.y*=.6;if(ev&&I>1.5)ev('rede',I)}if(az>GZ-RB-.02){const I=Math.abs(v.z);p.z=Math.sign(p.z)*(GZ-RB-.02);v.z*=-.12;v.x*=.7;if(ev&&I>1.5)ev('rede',I)}if(p.y>GY-.2){p.y=GY-.2;v.y*=-.1;v.x*=.8}if(x<GX-.3)b.dentro=0;
  }
  b.xa=p.x;
}
// trajetória futura (passos de 0,05 s) para jogadores e goleiro anteciparem a jogada
const Futuro={n:64,dt:.05,x:new Float32Array(64),y:new Float32Array(64),z:new Float32Array(64),b:{p:{x:0,y:0,z:0},v:{x:0,y:0,z:0},w:{x:0,y:0,z:0}},
  calcula(b,m){const c=this.b;for(const k of['p','v','w']){c[k].x=b[k].x;c[k].y=b[k].y;c[k].z=b[k].z}c.dentro=b.dentro;c.xa=b.xa;for(let i=0;i<this.n;i++){this.x[i]=c.p.x;this.y[i]=c.p.y;this.z[i]=c.p.z;passoBola(c,this.dt,m,null)}},
  copia(){return{x:this.x.slice(),y:this.y.slice(),z:this.z.slice()}}};
// passe rasteiro: velocidade inicial para chegar a D com ve; e tempo de percurso
const velPasse=(D,ve,m)=>{const q=FIS.rola(m)/FIS.cr;return Math.sqrt((ve*ve+q)*Math.exp(2*FIS.cr*D)-q)};
const tempoPasse=(D,v0,m)=>{const a=FIS.rola(m),c=FIS.cr,q=a/c,v2=(v0*v0+q)*Math.exp(-2*c*D)-q;if(v2<=0)return 9;const r=Math.sqrt(c/a);return(Math.atan(v0*r)-Math.atan(Math.sqrt(v2)*r))/Math.sqrt(a*c)};
// velocidade inicial para a bola passar por 'alvo' depois de T segundos, já com arrasto e efeito (corrige o erro simulando)
function lancamento(p,alvo,T,w){
  const v={x:(alvo.x-p.x)/T,y:(alvo.y-p.y)/T+FIS.g*T/2,z:(alvo.z-p.z)/T};
  for(let k=0;k<5;k++){const c={p:{x:p.x,y:Math.max(p.y,RB+.01),z:p.z},v:{...v},w:{...w}};let t=T;while(t>0){const h=Math.min(.02,t),V=c.v,W=c.w,K=FIS.kd*Math.hypot(V.x,V.y,V.z),M=FIS.km,ax=-K*V.x+M*(W.y*V.z-W.z*V.y),ay=-FIS.g-K*V.y+M*(W.z*V.x-W.x*V.z),az=-K*V.z+M*(W.x*V.y-W.y*V.x);c.p.x+=(V.x+ax*h*.5)*h;c.p.y+=(V.y+ay*h*.5)*h;c.p.z+=(V.z+az*h*.5)*h;V.x+=ax*h;V.y+=ay*h;V.z+=az*h;const q=Math.exp(-.22*h);W.x*=q;W.y*=q;W.z*=q;t-=h}
    v.x+=(alvo.x-c.p.x)/T;v.y+=(alvo.y-c.p.y)/T;v.z+=(alvo.z-c.p.z)/T}
  return v;
}
const tempoChute=(D,V)=>(Math.exp(FIS.kd*D)-1)/(FIS.kd*V);
