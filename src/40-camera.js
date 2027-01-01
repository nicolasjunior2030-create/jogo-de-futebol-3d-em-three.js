// CAMADA 5b: câmeras — acompanhamento cinematográfico, transmissão, atrás do jogador, tática e planos de replay, gol e abertura.
const CAMERAS={cine:'Cinematográfica',tv:'Transmissão',pro:'Atrás do jogador',tatica:'Tática'};
class Cinegrafista{
  constructor(C){this.C=C;this.modo='cine';this.p=new THREE.Vector3(-12,2.3,16);this.a=new THREE.Vector3(0,1.2,0);this.v=new THREE.Vector3();this.fov=38;this.ab=8;this.foco=12;this.folga=.1;this.yaw=0;this.yp=null;this.corta=true;this.cena=null;this.t=0;this.altura=1;this.zoom=1;this.trem=0;this.alcance=26}
  // sequência de planos: [{dur, f(u,t) → {p,a,fov,ab,foco,folga}}]
  toca(planos,fim){this.cena={planos,i:0,t:0,fim};this.corta=true}
  para(){const f=this.cena?.fim;this.cena=null;this.corta=true;if(f)f()}
  // direção do direcional (x direita, y frente) no gramado
  mundo(x,y){const s=Math.sin(this.yaw),c=Math.cos(this.yaw);return[s*y-c*x,c*y+s*x]}
  passo(dt,P){
    this.t+=dt;const C=this.C,asp=C.aspect;let q=null,kp=3.4,ka=6;
    if(this.cena){const S=this.cena,k=S.planos[S.i];S.t+=dt;if(S.t>=k.dur){S.i++;S.t=0;this.corta=true;if(S.i>=S.planos.length){this.para();return this.passo(0,P)}}const n=S.planos[S.i];q=n.f(lim(S.t/n.dur,0,1),S.t,dt);kp=n.kp??1e3;ka=n.ka??1e3}
    else if(P){[q,kp,ka]=this.jogo(dt,P)}
    if(!q)return;
    const ap=this.corta?1:1-Math.exp(-kp*dt),aa=this.corta?1:1-Math.exp(-ka*dt),af=this.corta?1:1-Math.exp(-3.2*dt),px=this.p.x,py=this.p.y,pz=this.p.z;
    this.p.x=lerp(this.p.x,q.p[0],ap);this.p.y=lerp(this.p.y,q.p[1],ap);this.p.z=lerp(this.p.z,q.p[2],ap);this.a.x=lerp(this.a.x,q.a[0],aa);this.a.y=lerp(this.a.y,q.a[1],aa);this.a.z=lerp(this.a.z,q.a[2],aa);
    if(!this.corta&&dt>0)this.v.set((this.p.x-px)/dt,(this.p.y-py)/dt,(this.p.z-pz)/dt);else this.v.set(0,0,0);
    // em telas estreitas abre o ângulo para não perder a largura
    let fov=q.fov;if(asp<1.5)fov=2*Math.atan(Math.tan(fov*PI/360)*Math.min(1.75,Math.pow(1.5/asp,.72)))*180/PI;
    this.fov=lerp(this.fov,fov,af);this.ab=lerp(this.ab,q.ab,af);this.folga=lerp(this.folga,q.folga??.1,af);this.foco=lerp(this.foco,q.fj?ateCab(q.fj,this.p.x,this.p.z):q.foco??this.p.distanceTo(this.a),this.corta||q.fj?1:1-Math.exp(-7*dt));this.corta=false;
    // respiração de câmera na mão e tremor de impacto
    this.trem=Math.max(0,this.trem-dt*1.8);const m=(q.mao??1)*.006+this.trem*.03,t=this.t,D=this.p.distanceTo(this.a);
    C.position.copy(this.p);C.lookAt(this.a.x+(Math.sin(t*1.7)+Math.sin(t*2.9+1)*.6)*m*D*.5,this.a.y+(Math.sin(t*2.1+2)+Math.sin(t*3.7)*.5)*m*D*.5,this.a.z);
    if(Math.abs(C.fov-this.fov)>.01||C.near!==(this.fov<20?1:.12)){C.fov=this.fov;C.near=this.fov<20?1:.12;C.updateProjectionMatrix()}
  }
  jogo(dt,P){
    const b=P.b.p,h=P.humano>=0,j=P.ctrl&&!P.ctrl.fora?P.ctrl:P.dono||P.ultimo||P.T[0].j[9]||P.J[0],d=h?P.T[P.humano].dir:1,z_=this.zoom;
    const cob=P.fase==='cobranca'?P.cob:null;
    // segura o enquadramento do pênalti até a bola entrar ou sair
    if(!cob&&this.pen&&this.modo!=='tatica'){const k=this.pen;if((this.t-k.t<2.1||P.disputa&&P.fase!=='fim')&&P.fase!=='gol'&&!this.corta){const u=passo(0,.5,this.t-k.t)*.45;return[{...k.q,a:[lerp(k.q.a[0],b.x,u),lerp(k.q.a[1],Math.max(.8,b.y),u),lerp(k.q.a[2],b.z,u)]},4,6]}this.pen=null}
    // bola parada decisiva: câmera atrás da bola
    if(cob&&(h&&cob.t===P.humano&&cob.j===P.ctrl||!h||cob.tipo==='penalti')&&cob.tipo!=='saida'&&this.modo!=='tatica'){
      const dd=P.T[cob.t].dir;let a=P.mira?P.mira.a:Math.atan2(dd,0);if(cob.tipo==='penalti')a=Math.atan2(dd*CAMPO.mx-cob.x,(P.mira?.z||0)*.35-cob.z);const s=Math.sin(a),c=Math.cos(a),pe=cob.tipo==='penalti',G=Math.hypot(dd*CAMPO.mx-cob.x,cob.z),fa=cob.tipo==='falta'&&G<34,L=pe?8.2:fa?7.6:cob.tipo==='tiro'?9:6.8,y=pe?2.15:fa?2.75:cob.tipo==='escanteio'?3:2.5,ld=pe?2.5:fa?2.3:1.1;
      this.yaw=a;const x=lim(cob.x-s*L+c*ld,-56.4,56.4),z=lim(cob.z-c*L-s*ld,-37.4,37.4);const q=pe?{p:[x,y,z],a:[cob.x+s*8,1.1,cob.z+c*8],fov:36,ab:4.5,foco:L+5,folga:.42}:fa?{p:[x,y,z],a:[cob.x+s*9,1.25,cob.z+c*9],fov:37,ab:4.5,foco:L+G*.55,folga:.5}:{p:[x,y,z],a:[cob.x+s*6,1.05,cob.z+c*6],fov:41,ab:6,foco:Math.hypot(cob.x-x,cob.z-z)+2.5,folga:.22};this.pen=pe?{q,t:this.t}:null;return[q,3.2,4.5]}
    if(this.modo==='tv'||!h&&this.modo==='pro'){this.yaw=PI;const x=lim(b.x*.8,-40,40),D=Math.hypot(x-b.x,55-b.z);this.alcance=38;return[{p:[x,14.6*this.altura,55],a:[b.x*.97,.6,b.z*.62-1.2],fov:lim(1450/D/z_,18,36),ab:2.4,foco:D,folga:.2,mao:.12},2.1,3.4]}
    if(this.modo==='tatica'){this.yaw=PI;this.alcance=46;const x=lim(b.x*.9,-42,42);return[{p:[x,31*this.altura,lim(b.z*.5,-14,14)+31],a:[x,0,lim(b.z*.6,-16,16)-1],fov:38/z_,ab:1,foco:42,folga:.4,mao:.05},2.2,2.6]}
    const tem=P.dono===j||P.maos===j,vx=j.vx,vz=j.vz,sep=Math.hypot(b.x-j.x,b.z-j.z);
    if(this.modo==='pro'){
      let y=tem||sep<3?Math.atan2(d*46-j.x,-j.z*.7):Math.atan2(b.x-j.x,b.z-j.z);const g=Math.atan2(d,0),e=lim(angDif(g,y),-1.15,1.15);y=g+e;this.yp=this.yp===null||this.corta?y:this.yp+angDif(this.yp,y)*(1-Math.exp(-1.7*dt));this.yaw=this.yp;const s=Math.sin(this.yp),c=Math.cos(this.yp),D=(7.8+lim(sep*.12,0,3))/z_;this.alcance=26;
      return[{p:[lim(j.x-s*D,-56.6,56.6),(2.9+D*.05)*this.altura,lim(j.z-c*D,-37.5,37.5)],a:[j.x+s*3.4+vx*.12,1.15,j.z+c*3.4+vz*.12],fov:46,ab:5,foco:D,folga:.16},5,7]}
    // cinematográfica: três quartos por trás, ângulo levemente baixo, enquadrando jogador e bola
    const alvoB=d>0?.74:.74,be=lerp(alvoB,.5,passo(14,30,j.z)),fx=d*Math.cos(be),fz=-Math.sin(be),rx=-fz,rz=fx;this.yaw=Math.atan2(fx,fz);
    const w=tem?.18:lim(.32+sep*.012,.32,.62),Fx=lerp(j.x,b.x,w)+vx*(tem?.34:.15),Fz=lerp(j.z,b.z,w)+vz*(tem?.34:.15);let mr=0,mf=0;for(const o of[j,b]){const x=o.x-Fx,z=o.z-Fz;mr=Math.max(mr,Math.abs(x*rx+z*rz));mf=Math.max(mf,-(x*fx+z*fz))}
    const larg=.46*Math.min(1,Math.max(.55,this.C.aspect/1.78)),D0=lim(Math.max(tem?9.2:10.4,mr/larg,mf+6.4)/z_,7,24);this.D=this.corta||this.D===undefined?D0:amort(this.D,D0,D0>this.D?3:1.1,dt);const D=this.D;this.alcance=lerp(22,34,passo(9,22,D));
    const x=Fx-fx*D,z=Fz-fz*D,xc=lim(x,-56.5,56.5),zc=lim(z,-37.4,37.4),fora=Math.hypot(x-xc,z-zc),y=(1.95+(D-9)*.29+fora*.3)*this.altura;
    return[{p:[xc,y,zc],a:[Fx+fx*1.6,1.02+(D-9)*.012,Fz+fz*1.6],fov:37,ab:lerp(9,5.5,passo(9,20,D)),foco:Math.hypot((tem?j.x:lerp(j.x,b.x,.35))-xc,(tem?j.z:lerp(j.z,b.z,.35))-zc,y-1),folga:lerp(.13,.2,passo(9,18,D))},3.6,6];
  }
}
const ateCab=(j,x,z)=>Math.hypot(x-j.at.P[9],z-j.at.P[11])-.09;
// planos prontos: cada função devolve um plano para Cinegrafista.toca
const PLANOS={
  // voo de abertura do canto do estádio até o centro
  voo:(dur=5)=>({dur,f:u=>{const k=u*u*(3-2*u),a=-2.5+k*.95,r=lerp(58,33,k);return{p:[Math.cos(a)*r,lerp(23,7,k),-Math.sin(a)*r*.62],a:[0,lerp(7,1.5,k),0],fov:lerp(52,40,k),ab:2,foco:r,folga:.3,mao:.1}}}),
  // travelling baixo diante de uma linha de jogadores
  fila:(P,t,dur=4.6)=>({dur,f:u=>{const L=P.T[t].j.filter(j=>!j.fora&&j.i>0).sort((a,b)=>a.z-b.z),d=P.T[t].dir,z=lerp(L[1].z,L[L.length-3].z,u),j=L.reduce((m,o)=>Math.abs(o.z-z)<Math.abs(m.z-z)?o:m);const x=j.x+d*4.1;return{p:[x,1.55,z+1],a:[j.x,1.5,z-.4],fov:33,ab:12,fj:j,folga:.09}},kp:4,ka:3}),
  // rosto de um jogador, com leve órbita
  rosto:(j,dur=3.4,lado=1,r=1.9)=>({dur,f:u=>{const a=j.yaw+lado*lerp(.62,.32,u),x=j.x+Math.sin(a)*r,z=j.z+Math.cos(a)*r,e=j.at.esc;return{p:[x,1.55*e,z],a:[j.x,1.52*e,j.z],fov:26,ab:12,fj:j,folga:.09}},kp:7,ka:7}),
  // comemoração: de baixo, recuando à frente de quem fez o gol
  festa:(j,dur=6,lado=1)=>({dur,f:u=>{const a=j.yaw+lado*lerp(.75,.25,u),r=lerp(4.4,6.2,u);return{p:[lim(j.x+Math.sin(a)*r,-56.6,56.6),lerp(.75,1.35,u),lim(j.z+Math.cos(a)*r,-37.4,37.4)],a:[j.x,1.05,j.z],fov:40,ab:10,fj:j,folga:.14}},kp:7,ka:8}),
  // replay lateral em teleobjetiva
  tele:(alvo,lado,dur)=>({dur,f:()=>{const b=alvo();return{p:[b.x*.75+lado*4,3.1,37.2],a:[b.x,1,b.z],fov:lim(560/Math.hypot(37-b.z,6),13,30),ab:10,foco:Math.hypot(b.x*.25-lado*4,37.2-b.z),folga:.08}},kp:3,ka:7}),
  // replay de dentro do gol, atrás da rede
  gol:(alvo,s,dur)=>({dur,f:()=>{const b=alvo();return{p:[s*55.9,1.45,-2.6*Math.sign(b.z||1)],a:[lerp(s*44,b.x,.55),1.05,b.z*.55],fov:44,ab:7,foco:lim(Math.abs(s*55.9-b.x),3,18),folga:.18}},kp:3,ka:5}),
  // replay acompanhando o chute por trás do jogador
  tras:(alvo,j,s,dur)=>({dur,f:()=>{const b=alvo(),a=Math.atan2(s*CAMPO.mx-j.x,-j.z);return{p:[lim(j.x-Math.sin(a)*5.2+Math.cos(a)*1.8,-56,56),1.05,lim(j.z-Math.cos(a)*5.2-Math.sin(a)*1.8,-37,37)],a:[lerp(j.x,b.x,.5),1.1,lerp(j.z,b.z,.5)],fov:40,ab:9,foco:Math.hypot(b.x-j.x,b.z-j.z)<4?5.4:lim(Math.hypot(b.x-j.x,b.z-j.z)+4,5,26),folga:.12}},kp:4,ka:6}),
  // órbita aberta em volta do campo
  orbita:(dur=12,a0=0)=>({dur,f:u=>{const a=a0+u*1.1;return{p:[Math.cos(a)*40,8.5,Math.sin(a)*29],a:[0,2,0],fov:40,ab:2.4,foco:44,folga:.3,mao:.2}}})
};
