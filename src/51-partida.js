// CAMADA 7c: a partida — elenco em campo, posse, passes, chutes, desarmes, faltas, impedimento, bolas paradas e cronômetro.
// posições no referencial do time: x de -1 (próprio gol) a +1 (gol adversário), z de -1 (esquerda) a +1 (direita)
const FORMACOES={
  '4-3-3':[['GOL',-1,0],['LD',-.56,.76],['ZAG',-.72,.26],['ZAG',-.72,-.26],['LE',-.56,-.76],['VOL',-.36,0],['MC',-.1,.38],['MC',-.1,-.38],['PD',.42,.78],['ATA',.56,0],['PE',.42,-.78]],
  '4-4-2':[['GOL',-1,0],['LD',-.56,.76],['ZAG',-.72,.26],['ZAG',-.72,-.26],['LE',-.56,-.76],['MD',-.02,.78],['VOL',-.28,.2],['MC',-.12,-.22],['ME',-.02,-.78],['ATA',.52,.2],['ATA',.46,-.22]],
  '4-2-3-1':[['GOL',-1,0],['LD',-.56,.76],['ZAG',-.72,.26],['ZAG',-.72,-.26],['LE',-.56,-.76],['VOL',-.36,.24],['VOL',-.32,-.24],['MD',.2,.76],['MEI',.14,0],['ME',.2,-.76],['ATA',.56,0]],
  '3-5-2':[['GOL',-1,0],['ZAG',-.68,.46],['ZAG',-.74,0],['ZAG',-.68,-.46],['AD',-.1,.88],['VOL',-.36,0],['MC',-.12,.34],['MEI',.12,-.24],['AE',-.1,-.88],['ATA',.54,.2],['ATA',.46,-.24]],
  '5-3-2':[['GOL',-1,0],['AD',-.5,.86],['ZAG',-.7,.42],['ZAG',-.76,0],['ZAG',-.7,-.42],['AE',-.5,-.86],['VOL',-.3,0],['MC',-.1,.36],['MC',-.1,-.36],['ATA',.5,.22],['ATA',.44,-.24]]};
const DEFENSORES=new Set(['GOL','LD','LE','ZAG','AD','AE']),ATACANTES=new Set(['ATA','PD','PE','MEI','MD','ME']);
const DIFIC=[{nome:'Iniciante',rea:.34,erro:1.9,pres:.55,gol:.72,vel:.90},{nome:'Amador',rea:.2,erro:1.35,pres:.8,gol:.88,vel:.95},{nome:'Profissional',rea:.1,erro:1,pres:1,gol:1,vel:1},{nome:'Lendário',rea:.03,erro:.72,pres:1.25,gol:1.1,vel:1.035}];
const gauss=()=>{let a=0;for(let i=0;i<4;i++)a+=Math.random();return(a-2)*1.732};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),acaso=(a,b)=>a+Math.random()*(b-a);

class Partida{
  constructor(o){
    Object.assign(this,{dif:1,humano:0,dur:180,mata:false,soEu:-1,ouve:()=>{},molhado:()=>0,treino:null,trocaAuto:true},o);
    this.b=o.bola;this.b.dentro=0;this.J=[];this.T=o.times.map((c,t)=>({c,t,dir:t?-1:1,gols:0,placares:[],form:FORMACOES[c.form]?c.form:'4-3-3',j:[],banco:c.banco||[],subs:0,est:{chutes:0,noGol:0,passes:0,certos:0,faltas:0,escanteios:0,defesas:0,posse:0,desarmes:0,imped:0},pressa:0}));
    for(let t=0;t<2;t++)for(let i=0;i<11;i++){const n=this.T[t].c.titulares[i];if(!n)continue;const id=t*11+i,j={id,t,i,n,A:n.atr,f:FORMACOES[this.T[t].form][i],at:o.atores[id],x:0,z:0,vx:0,vz:0,yaw:0,qx:0,qz:0,olha:null,gas:n.cond===undefined?1:.6+.4*n.cond,teto:n.cond===undefined?1:.6+.4*n.cond,cool:0,stun:0,ac:null,dec:0,corr:0,recebe:0,am:0,fora:false,gols:0,assis:0,nota:6,des:0,ox:0,oz:0,dt_:acaso(0,1)};j.at.esc=n.alt||1;this.J.push(j);this.T[t].j.push(j)}
    this.juiz={x:-4,z:9,vx:0,vz:0,yaw:0,at:o.atores[22]};this.bandeiras=[23,24].map((k,i)=>({x:i?-20:20,z:i?-35:35,vx:0,vz:0,yaw:i?0:PI,at:o.atores[k]}));
    this.dono=null;this.maos=null;this.ultimo=null;this.penult=null;this.passe=null;this.imp=null;this.ctrl=null;this.tempo=1;this.rel=0;this.acr=0;this.fase='pre';this.tf=0;this.cob=null;this.disputa=null;this.lances=[];this.ctl={x:0,z:0,corre:false,ap:{},seg:{},sol:{}};this.carga=null;this.pede=0;this.passoIA=0;this.tensao=0;
    this.saida(0);this.fase='pre';
  }
  get tempoJogo(){const b=(this.tempo-1)*45;return b+this.rel}
  get relogio(){const b=(this.tempo-1)*45,m=this.rel;return m>45?[b+45,Math.floor(m-45)+1]:[b+m,0]}
  ev(k,d={}){this.ouve(k,{...d,min:Math.min(90,Math.floor(this.tempoJogo)+1)})}
  posseDe(){return this.maos?this.maos.t:this.dono?this.dono.t:this.passe?this.passe.de.t:this.ultimo?this.ultimo.t:-1}
  vmax(j,corre){const d=this.humano===j.t||this.humano<0?1:DIFIC[this.dif].vel,g=.8+.2*passo(0,.35,j.gas);return(corre?(6.75+j.A.vel*.0265)*g:5.5)*(this.dono===j?.915:1)*d}
  // ---------- laço principal ----------
  passo(dt){
    this.tf+=dt;const b=this.b,m=this.molhado();
    for(const j of this.J){j.cool=Math.max(0,j.cool-dt);j.stun=Math.max(0,j.stun-dt);j.recebe=Math.max(0,j.recebe-dt);j.corr=Math.max(0,j.corr-dt);j.des=Math.max(0,j.des-dt);j.olha=null}
    const viva=this.fase==='jogo';
    if(viva){if(!this.disputa)this.rel+=dt*45/this.dur;const p=this.posseDe();if(p>=0)this.T[p].est.posse+=dt;this.tensao=amort(this.tensao,lim((Math.abs(b.p.x)-22)/28,0,1)*(p>=0&&b.p.x*this.T[p].dir>0?1:.3),1.2,dt)}
    Futuro.calcula(b,m);
    this.fases(dt);
    this.pensa(dt);
    if(this.humano>=0)this.comanda(dt);
    for(const j of this.J)if(!j.fora)this.move(j,dt);
    this.separa();
    for(const j of this.J)if(j.ac)this.executa(j,dt);
    this.bolaAnda(dt,m);
    if(viva){this.resolveDefesa();if(this.fase==='jogo'){this.contatos(dt);if(this.fase==='jogo')this.regras()}}
    if(this.fase==='entre'){for(const j of this.J)j.qx=j.qz=0;if(this.tf>2.2&&this.disputa&&this.disputa.espera){this.disputa.espera=false;if(this.disputa.fim){this.fase='fim';this.tf=0;this.ev('fim',{penaltis:true})}else{this.disputa.vez=1-this.disputa.vez;this.proxCob()}}}
    this.arbitragem(dt);
  }
  // ---------- movimento ----------
  move(j,dt){
    const a=j.ac;let qx=j.qx,qz=j.qz,A=9.5+j.A.vel*.03;if(j.stun>0||a&&a.trava){qx=qz=0;A=a&&a.freio!==undefined?a.freio:7}else if(a&&a.lento!==undefined){qx*=a.lento;qz*=a.lento}
    const dx=qx-j.vx,dz=qz-j.vz,d=Math.hypot(dx,dz),k=d>0?Math.min(1,A*dt/d):0;j.vx+=dx*k;j.vz+=dz*k;
    const at=j.at;let rx=0,rz=0;if(a&&a.raiz){rx=at.dx||0;rz=at.dz||0;at.dx=at.dz=0;const f=Math.exp(-6*dt);j.vx*=f;j.vz*=f}
    j.x+=j.vx*dt+rx;j.z+=j.vz*dt+rz;j.x=lim(j.x,-56.2,56.2);j.z=lim(j.z,-37.2,37.2);
    // não atravessa traves nem rede
    if(Math.abs(j.x)>52.2&&Math.abs(j.z)<4.1&&!a?.raiz){const s=Math.sign(j.x);if(j.i!==0||Math.abs(j.x)>53.4)j.x=s*52.2}
    const v=Math.hypot(j.vx,j.vz);let y=j.yaw,r=v>4?8.5:11;
    if(a&&a.yaw!==undefined){y=a.yaw;r=15}else if(j.olha!==null&&(v<4.6||j.i===0)){y=j.olha}else if(v>.45)y=Math.atan2(j.vx,j.vz);
    if(!(a&&a.raiz)){const g=angDif(j.yaw,y);j.yaw+=Math.sign(g)*Math.min(Math.abs(g),r*dt*(1-.35*Math.exp(-Math.abs(g)*4)))}
    // fôlego: curto (gas) e do jogo inteiro (teto)
    const e=v/8.6;j.gas=lim(j.gas+(v>6.1?-dt*(.052+.05*e)*(1.35-j.A.fis*.005):dt*(v<2?.085:.045)),0,j.teto);j.teto=Math.max(.45,j.teto-dt*45/this.dur*(.0014+.0052*e*e)*(1.4-j.A.fis*.006));
  }
  separa(){const J=this.J,n=J.length;for(let i=0;i<n;i++){const a=J[i];if(a.fora)continue;for(let k=i+1;k<n;k++){const b=J[k];if(b.fora)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<.72&&d>1e-4&&!(a.ac?.raiz||b.ac?.raiz)){const e=(.72-d)*.5/d*.55;const wa=this.dono===a?.6:1,wb=this.dono===b?.6:1;a.x-=dx*e*wa;a.z-=dz*e*wa;b.x+=dx*e*wb;b.z+=dz*e*wb}}}}
  vai(j,x,z,corre,folga=.35){const dx=x-j.x,dz=z-j.z,d=Math.hypot(dx,dz);if(d<folga){j.qx=j.qz=0;return d}const v=Math.min(this.vmax(j,corre),d*2.6+.4);j.qx=dx/d*v;j.qz=dz/d*v;return d}
  // ---------- bola ----------
  bolaAnda(dt,m){
    const b=this.b,p=b.p,v=b.v,w=b.w;
    if(this.maos){const g=this.maos;g.at.maos(_bm);p.x=_bm.x;p.y=Math.max(RB,_bm.y);p.z=_bm.z;v.set(g.vx,0,g.vz);w.set(0,0,0);return}
    if(this.fase==='cobranca'&&this.cob&&!this.cob.solta){if(this.cob.tipo==='lateral'){this.cob.j.at.maos(_bm);p.x=_bm.x;p.y=Math.max(RB,_bm.y);p.z=_bm.z}else p.set(this.cob.x,RB,this.cob.z);v.set(0,0,0);w.set(0,0,0);return}
    const j=this.dono;
    if(j){
      const s=Math.sin(j.yaw),c=Math.cos(j.yaw),sp=Math.hypot(j.vx,j.vz),a=j.ac;let lx=-.10,lz=.46+sp*.062;
      if(a&&a.bola&&!a.feito){const k=passo(0,a.ev,a.t),q=a.pe;lx=lerp(lx,(a.esp?-1:1)*q[0]*.42,k);lz=lerp(lz,q[2]+.13,k)}
      else if(a&&a.gira){const g=a.t/a.dur*TAU*a.lado;lx=Math.sin(g)*.42;lz=Math.cos(g)*.5}
      else{const f=j.at.fase*(sp>6?1:2),u=f-Math.floor(f);lz+=(.06+sp*.032)*Math.sin(u*PI)*(sp>1?1:0);lx+=Math.sin(j.at.fase*TAU)*.07}
      const tx=j.x+lx*c+lz*s,tz=j.z-lx*s+lz*c,k=13,vx=lim((tx-p.x)*k+j.vx,-16,16),vz=lim((tz-p.z)*k+j.vz,-16,16),q=1-Math.exp(-26*dt);v.x+=(vx-v.x)*q;v.z+=(vz-v.z)*q;if(p.y>RB+.01||v.y>0){v.y-=FIS.g*dt;p.y+=v.y*dt;if(p.y<RB){p.y=RB;v.y=v.y<-1.2?-v.y*.35:0}}else p.y=RB;
      p.x+=v.x*dt;p.z+=v.z*dt;const g=1-Math.exp(-12*dt);w.x+=(v.z/RB-w.x)*g;w.z+=(-v.x/RB-w.z)*g;w.y*=.95;b.xa=p.x;
      if(Math.hypot(p.x-j.x,p.z-j.z)>2.1)this.solta();return;
    }
    passoBola(b,dt,m,(k,I)=>this.ev(k,{I,x:p.x,y:p.y,z:p.z}));
  }
  solta(){if(this.dono){this.dono=null}}
  toca(j){if(this.ultimo!==j){this.penult=this.ultimo;this.ultimo=j}}
  domina(j){
    const P=this.passe;if(this.imp&&this.imp.has(j.id)&&this.impOn!==false){this.imp=null;this.T[j.t].est.imped++;this.ev('impedimento',{t:j.t,j});return this.marca('falta',1-j.t,j.x,j.z,{ind:true})}this.imp=null;
    if(P){if(P.de.t===j.t&&P.de!==j){this.T[j.t].est.certos++;P.de.nota+=.03;j.assisDe=P.de;j.assisT=this.tempoJogo}else if(P.de.t!==j.t){j.nota+=.06;P.de.nota-=.02;this.ev('corte',{j})}this.passe=null}
    else if(this.ultimo&&this.ultimo.t!==j.t&&this.donoAnt&&this.donoAnt.t!==j.t)this.T[j.t].est.desarmes++;
    this.dono=this.donoAnt=j;this.toca(j);j.recebe=0;j.corr=0;j.dec=acaso(.25,.6)+(j.t!==this.humano?DIFIC[this.dif].rea:.05);this.b.dentro=0;
    if(j.t===this.humano&&this.soEu<0&&this.ctrl!==j&&j.i!==0){this.ctrl=j;this.ev('troca',{j})}
    if(j.pre&&this.ctrl===j&&j.pre.v>this.tTot-.7){const p=j.pre;j.pre=null;this.acaoHumana(j,p.tipo,p.h,p.dx,p.dz)}
  }
  // ---------- ações com a bola ----------
  chuta(j,tipo,clip,dados,yaw,lead=.17){
    const c=Anim.c[clip],esq=j.n.pe==='E'?Math.random()<.85:Math.random()<.12;j.ac={tipo,clip,t:0,ev:lead,dur:lead+.34,bola:true,feito:false,d:dados,yaw,lento:.55,esp:esq,pe:c.toque};j.at.acao(clip,{de:Math.max(0,c.ev-lead),entrada:.07,esp:esq,ate:c.ev+.26,saida:.24});
  }
  alvoPasse(j,dx,dz,forca,tipo){
    let m=null,mel=9;const quer=forca>.14?lerp(5,tipo==='cruza'?50:34,forca):0,h=Math.atan2(dx,dz);
    for(const o of this.T[j.t].j){if(o===j||o.fora)continue;const D=dist(j,o);if(D<2)continue;const a=Math.abs(angDif(h,Math.atan2(o.x+o.vx*.4-j.x,o.z+o.vz*.4-j.z)));if(a>.95)continue;const c=a*1.7+(quer?Math.abs(D-quer)/quer*.42:D*.013)+(o.i===0?.5:0)+Math.max(0,1-this.livreLinha(j.t,j.x,j.z,o.x,o.z))*.18;if(c<mel){mel=c;m=o}}return m;
  }
  // calcula e aplica a velocidade no instante do contato
  passaPara(j,d){
    const b=this.b,m=this.molhado(),hum=j===this.ctrl,E=(hum?.75:j.t===this.humano?1:DIFIC[this.dif].erro)*(1.25-j.A.pas/100)*(1+.7*this.pressao(j)),T=this.T[j.t],dir=T.dir;let tx,tz,D,v0,t=0;const o=d.o,p=b.p;
    if(d.tipo==='rasteiro'||d.tipo==='enfia'){
      if(d.px!==undefined){tx=d.px;tz=d.pz;D=Math.max(2,Math.hypot(tx-p.x,tz-p.z));v0=Math.min(27,velPasse(D,4.6+D*.06,m));t=tempoPasse(D,v0,m)}
      else if(o){tx=o.x;tz=o.z;const ve=d.tipo==='enfia'?4.4:7.6;for(let k=0;k<5;k++){D=Math.max(2,Math.hypot(tx-p.x,tz-p.z));v0=Math.min(27,velPasse(D,ve+D*.07+(d.f||0)*2,m));t=tempoPasse(D,v0,m)+.02;if(d.tipo==='enfia'){const lx=lim(d.lx??dir*.94,-1,1),lz=d.lz??0,q=lim(7.4*t*.82,3.5,17);tx=lim(o.x+o.vx*t*.25+lx*q,-50.5,50.5);tz=lim(o.z+o.vz*t*.2+lz*q,-32,32)}else{tx=lim(o.x+o.vx*t*.92,-52,52);tz=lim(o.z+o.vz*t*.92,-33.4,33.4)}}}
      else{D=lerp(7,28,d.f||.3);tx=p.x+d.dx*D;tz=p.z+d.dz*D;v0=velPasse(D,3,m)}
      const a=Math.atan2(tx-p.x,tz-p.z)+gauss()*.045*E;v0*=1+gauss()*.05*E;b.v.set(Math.sin(a)*v0,.25+Math.random()*.4,Math.cos(a)*v0);b.w.set(b.v.z/RB*.6,0,-b.v.x/RB*.6);
    }else{ // pelo alto: lançamento, cruzamento ou tiro de meta
      if(o){tx=o.x;tz=o.z}else{D=lerp(16,48,d.f||.5);tx=lim(p.x+d.dx*D,-51,51);tz=lim(p.z+d.dz*D,-32,32)}if(d.px!==undefined){tx=d.px;tz=d.pz}
      for(let k=0;k<3;k++){D=Math.hypot(tx-p.x,tz-p.z);t=(d.tenso?.55:.85)+D*(d.tenso?.026:.031);if(o&&d.px===undefined){tx=lim(o.x+o.vx*t*.8+(d.tipo==='lanca'?dir*2.5:0),-51,51);tz=lim(o.z+o.vz*t*.8,-32.5,32.5)}}
      tx+=gauss()*D*.034*E;tz+=gauss()*D*.034*E;const s=d.curva||0,w={x:-(tz-p.z)/D*18,y:s*30,z:(tx-p.x)/D*18},v=lancamento(p,{x:tx,y:d.alt??1.75,z:tz},t,w);b.v.set(v.x,v.y,v.z);b.w.set(w.x,w.y,w.z);
    }
    if(o){o.recebe=t+1.1;if(d.tipo!=='enfia')o.corr=0;o.pra={x:tx,z:tz}}
    this.passe={de:j,para:o||null,tipo:d.tipo,x:tx,z:tz,T0:this.tTot};T.est.passes++;this.marcaImp(j,d.reposicao);
    if(o&&j.t===this.humano&&this.soEu<0&&o.i!==0){this.ctrl=o;this.ev('troca',{j:o})}
    this.ev('passe',{f:Math.hypot(b.v.x,b.v.y,b.v.z)});
  }
  marcaImp(j,livre){this.imp=null;if(livre||this.treino)return;const l=this.linhaImp(j.t),d=this.T[j.t].dir,s=new Set();for(const o of this.T[j.t].j)if(o!==j&&!o.fora&&o.x*d>l+.18)s.add(o.id);if(s.size)this.imp=s}
  // linha de impedimento no referencial de quem ataca
  linhaImp(t){const d=this.T[t].dir;let a=-99,b=-99;for(const o of this.T[1-t].j){if(o.fora)continue;const x=o.x*d;if(x>a){b=a;a=x}else if(x>b)b=x}return Math.max(b,0,this.b.p.x*d)}
  finaliza(j,d){
    const b=this.b,p=b.p,T=this.T[j.t],g=T.dir*CAMPO.mx,hum=j===this.ctrl,D=Math.hypot(g-p.x,p.z),f=d.f,chu=j.A.chu,press=this.pressao(j),E=(hum?1:j.t===this.humano?1:DIFIC[this.dif].erro*.92)*(1.28-chu/100)*(1+.65*press)*(1+.3*lim(Math.hypot(j.vx,j.vz)/8,0,1))*(j.ac?.esp!==(j.n.pe==='E')?1.35:1);
    const V=(d.cab?lerp(10.5,17,f):lerp(16.5,27.5+chu*.055,Math.pow(f,.8)))*(1+gauss()*.03);let ty=d.cab?acaso(.25,1.9):.22+2.05*Math.pow(f,1.7)+(f>.93?(f-.93)*22:0),tz=d.tz;
    tz+=gauss()*E*(.5+D*.072);ty=Math.max(.12,ty+gauss()*E*(.25+D*.036));if(ty<.3&&Math.random()<.5)ty=.12;
    const Tv=tempoChute(Math.max(1,D),V),cur=(d.curva??Math.sign(tz-p.z)*-.4)*lerp(26,10,f),w={x:0,y:cur,z:0};const L=Math.hypot(g-p.x,tz-p.z);w.x=-(tz-p.z)/L*lerp(20,4,f);w.z=(g-p.x)/L*lerp(20,4,f)*1;
    // falta direta: a força escolhe a altura sobre a barreira (9,2 m) e no gol; o giro para a frente faz a bola cair
    let Tv_=Tv;if(d.falta&&D>14){const u=9.2/D,yb=lerp(1.5,2.95,f);ty=Math.max(.2,lerp(.45,2.8,f)+gauss()*E*.5);tz=d.tz+gauss()*E*(.3+D*.04);Tv_=Math.sqrt(Math.max(.55,(yb-.11-u*(ty-.11))/(5.5*u*(1-u))));w.x=(tz-p.z)/L*14;w.z=-(g-p.x)/L*14}
    const v=lancamento(p,{x:g,y:ty,z:tz},Tv_,w);b.v.set(v.x,v.y,v.z);b.w.set(w.x,w.y,w.z);this.passe=null;this.imp=null;T.est.chutes++;this.chute={j,t:j.t,T0:this.tTot,D,noGol:Math.abs(tz)<CAMPO.golZ&&ty<CAMPO.golY,xg:this.xg(j.t,p.x,p.z)};if(this.chute.noGol)T.est.noGol++;j.nota+=.05;
    this.golFoi=null;for(const o of this.T[1-j.t].j)if(o.i===0){o.rea=this.tTot+acaso(.10,.17)+(1-o.A.gol/100)*.16+(o.t!==this.humano?DIFIC[this.dif].rea*.35:.02);o.plano=null}
    this.ev('chute',{f:V,j,D});
  }
  pressao(j){let m=9;for(const o of this.T[1-j.t].j)if(!o.fora){const d=dist(j,o);if(d<m)m=d}return lim((3-m)/2.4,0,1)}
  xg(t,x,z){const gx=CAMPO.mx-x*this.T[t].dir;if(gx<.4)return 0;return Math.pow(lim(Math.abs(Math.atan2(CAMPO.golZ-z,gx)-Math.atan2(-CAMPO.golZ-z,gx))/1.25,0,1),1.25)}
  bloqueio(j){const g={x:this.T[j.t].dir*CAMPO.mx,z:0};let k=1;for(const o of this.T[1-j.t].j){if(o.fora||o.i===0)continue;const dx=g.x-j.x,dz=g.z-j.z,L=dx*dx+dz*dz,u=((o.x-j.x)*dx+(o.z-j.z)*dz)/L;if(u<.02||u>.95)continue;const d=Math.hypot(o.x-j.x-dx*u,o.z-j.z-dz*u);if(d<.6+u*2)k*=.62}return k}
  livreLinha(t,x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,L2=dx*dx+dz*dz||1,L=Math.sqrt(L2);let m=6;for(const o of this.T[1-t].j){if(o.fora)continue;const u=((o.x-x0)*dx+(o.z-z0)*dz)/L2;if(u<.04||u>1.04)continue;const d=Math.hypot(o.x+o.vx*.25-x0-dx*u,o.z+o.vz*.25-z0-dz*u)-u*L*.085-(u*L<3.2?.3:0);if(d<m)m=d}return m}
  carrinho(j,yaw){if(j.ac||j.stun>0||this.dono===j)return;j.yaw=yaw;j.ac={tipo:'carrinho',t:0,ev:.3,dur:1.5,raiz:true,trava:true,feito:false,freio:3};const v=Math.hypot(j.vx,j.vz);j.at.acao('carrinho',{de:.04,entrada:.08,ez:lerp(.55,1.05,lim(v/8,0,1)),vel:1.12});j.cool=0;this.ev('carrinho',{j})}
  desarme(j){if(j.ac||j.stun>0||j.des>0)return;const b=this.b.p;j.des=.75;j.ac={tipo:'desarme',t:0,ev:.14,dur:.42,feito:false,lento:.8,yaw:Math.atan2(b.x-j.x,b.z-j.z)};j.at.acao('passe',{de:Anim.c.passe.ev-.16,vel:1,entrada:.06,ate:Anim.c.passe.ev+.1,saida:.2})}
  dribla(j,lado){
    if(j.ac)return;const v=Math.hypot(j.vx,j.vz),gira=v<5.4;let o=null,m=2.6;for(const q of this.T[1-j.t].j){const d=dist(q,j);if(!q.fora&&d<m){m=d;o=q}}
    if(gira){j.ac={tipo:'giro',t:0,ev:9,dur:.86,gira:true,lado:lado||1,feito:true,lento:.75};j.at.acao('giro',{vel:1.6,ex:0,ez:0,entrada:.08,ate:1.36,esp:lado<0})}
    else{j.ac={tipo:'finta',t:0,ev:9,dur:.55,feito:true};j.at.acao('finta',{vel:2.1,ex:0,ez:0,entrada:.08,ate:1.15,esp:lado<0});const s=Math.sin(j.yaw),c=Math.cos(j.yaw);j.vx+=c*2.6*(lado||1);j.vz-=s*2.6*(lado||1)}
    if(o&&!(o.ac&&o.ac.raiz)){const p=lim(.42+(j.A.dri-o.A.def)*.011,.1,.85);if(Math.random()<p){o.stun=acaso(.35,.6);o.des=1;j.nota+=.08}}this.ev('drible',{j});
  }
  executa(j,dt){
    const a=j.ac;a.t+=dt;const b=this.b;
    if(a.bola){ // encaixa o corpo ao lado da bola no instante do toque
      const s=Math.sin(j.yaw),c=Math.cos(j.yaw),k=a.t<a.ev?passo(0,a.ev,a.t):1-passo(a.ev+.04,a.dur,a.t),lx=(a.esp?-1:1)*a.pe[0],lz=a.pe[2],wx=lx*c+lz*s,wz=-lx*s+lz*c;if(a.t<a.ev){a.fx=lim(b.p.x-j.x-wx,-.6,.6);a.fz=lim(b.p.z-j.z-wz,-.6,.6)}j.ox=(a.fx||0)*k;j.oz=(a.fz||0)*k;
    }
    if(!a.feito&&a.t>=a.ev){a.feito=true;
      if(a.bola){const d=a.d;if(this.dono===j||this.cob&&this.cob.j===j||a.ar){this.dono=null;this.maos=null;j.cool=.45;this.toca(j);b.dentro=0;if(this.cob){this.cob.solta=true;this.cob=null;this.fase='jogo';this.tf=0}if(d.tipo==='chute')this.finaliza(j,d);else this.passaPara(j,d)}}
      else if(a.tipo==='cabeca')this.cabeceia(j,a);
      else if(a.tipo==='lateral'){this.cob=null;this.fase='jogo';this.tf=0;this.toca(j);j.cool=.6;const o=a.d.o,p=b.p;let tx=o?o.x+o.vx*.6:p.x+a.d.dx*10,tz=o?o.z+o.vz*.6:p.z+a.d.dz*10;const D=Math.hypot(tx-p.x,tz-p.z),k=Math.min(1,(16+j.A.fis*.08)/D);tx=p.x+(tx-p.x)*k;tz=p.z+(tz-p.z)*k;const v=lancamento(p,{x:tx,y:.5,z:lim(tz,-33,33)},.45+D*k*.036,{x:0,y:0,z:0});b.v.set(v.x,v.y,v.z);b.w.set(0,0,0);this.passe={de:j,para:o,tipo:'lateral',x:tx,z:tz};if(o){o.recebe=2.2;o.pra={x:tx,z:tz};if(j.t===this.humano&&this.soEu<0)this.ctrl=o}this.ev('passe',{f:8})}
      else if(a.tipo==='joga'){this.maos=null;this.toca(j);j.cool=.8;this.passaPara(j,{...a.d,reposicao:false})}
      else if(a.tipo==='desarme'){const D=this.dono,d=Math.hypot(b.p.x-j.x,b.p.z-j.z);if(D&&D.t!==j.t&&d<1.25&&b.p.y<.9)this.rouba(j,D,.62+(j.A.def-D.A.dri)*.0075,true);else if(!D&&d<1.2&&b.p.y<.9){this.domina(j)}}
    }
    if(a.tipo==='carrinho'&&a.t>.1&&a.t<.8&&this.fase==='jogo'){const s=Math.sin(j.yaw),c=Math.cos(j.yaw),px=j.x+s*.85,pz=j.z+c*.85,D=this.dono;
      if(!a.pegou&&!this.maos&&b.p.y<.7&&Math.hypot(b.p.x-px,b.p.z-pz)<.85){a.pegou=true;if(D){D.stun=.5;D.nota-=.05}this.dono=null;this.toca(j);j.cool=.5;const v=acaso(5,9);b.v.set(s*v+acaso(-2,2),acaso(.5,2.2),c*v+acaso(-2,2));j.nota+=.12;this.T[j.t].est.desarmes++;this.ev('desarme',{j,carrinho:true})}
      for(const o of this.T[1-j.t].j){if(o.fora||a.falta||o.stun>1||o.i===0&&this.maos===o)continue;if(Math.hypot(o.x-px,o.z-pz)<.62){a.falta=true;const tras=Math.cos(angDif(j.yaw,o.yaw))>.55,prox=Math.hypot(b.p.x-o.x,b.p.z-o.z)<4;if(!a.pegou||tras&&Math.random()<.5){o.stun=1.9;o.at.acao('queda',{entrada:.08,ex:.6,ez:.6});o.ac={tipo:'queda',t:0,ev:9,dur:1.9,feito:true,raiz:true,trava:true};if(this.dono===o)this.dono=null;this.falta(j,o,tras?.65:prox?.32:.18)}else{o.stun=Math.max(o.stun,.45)}}}}
    if(a.t>=a.dur){j.ac=null;j.ox=j.oz=0;if(a.tipo==='carrinho'||a.tipo==='mergulho')j.stun=Math.max(j.stun,.05)}
  }
  rouba(j,D,p,ativo){if(this.maos)return false;
    if(Math.random()<p){D.cool=.55;D.stun=Math.max(D.stun,.22);D.nota-=.04;j.nota+=.1;this.donoAnt=D;this.dono=null;this.ultimo=D;if(Math.random()<.68){this.domina(j)}else{const a=Math.atan2(this.b.p.x-j.x,this.b.p.z-j.z)+acaso(-.7,.7),v=acaso(3,6);this.b.v.set(Math.sin(a)*v,0,Math.cos(a)*v);this.toca(j);j.cool=.25;this.T[j.t].est.desarmes++}this.ev('desarme',{j});return true}
    if(ativo){j.stun=acaso(.25,.45);if(Math.random()<.085){D.stun=1.7;D.at.acao('queda',{entrada:.08,ex:.5,ez:.5});D.ac={tipo:'queda',t:0,ev:9,dur:1.7,feito:true,raiz:true,trava:true};if(this.dono===D)this.dono=null;this.falta(j,D,.1)}}return false}
  cabeceia(j,a){
    const b=this.b;j.at.ponto(OSSO.cabeca,0,.14,.1,_bm);const d=Math.hypot(b.p.x-_bm.x,b.p.y-_bm.y,b.p.z-_bm.z);if(d>.78||this.maos)return;this.dono=null;this.toca(j);j.cool=.4;const T=this.T[j.t],dir=T.dir,g=dir*CAMPO.mx;
    if(a.quer==='gol'){b.p.set(_bm.x+Math.sin(a.yaw)*.1,_bm.y,_bm.z+Math.cos(a.yaw)*.1);this.finaliza(j,{f:acaso(.35,.9),tz:a.tz??acaso(-3,3),cab:true,curva:0})}
    else if(a.quer==='passe'&&a.o){const o=a.o,D=Math.max(4,dist(j,o)),v=lancamento(b.p,{x:o.x+o.vx*.5,y:.2,z:o.z+o.vz*.5},.45+D*.04,{x:0,y:0,z:0});b.v.set(v.x,v.y,v.z);b.w.set(0,0,0);this.passe={de:j,para:o,tipo:'cabeca',x:o.x,z:o.z};o.recebe=1.8;o.pra={x:o.x+o.vx*.5,z:o.z+o.vz*.5};T.est.passes++;this.marcaImp(j)}
    else{const an=Math.atan2(dir,(Math.sign(j.z)||1)*acaso(.2,.9))+acaso(-.3,.3),v=acaso(9,13);b.v.set(Math.sin(an)*v,acaso(4,7),Math.cos(an)*v);b.w.set(0,0,0);this.passe=null;this.imp=null}
    this.ev('cabeca',{j});
  }
  // ---------- contato com bola solta ----------
  contatos(dt){
    const b=this.b,p=b.p;if(this.maos)return;
    if(this.dono){ // disputa: quem marca de perto pode roubar
      const D=this.dono;if(D.ac&&D.ac.bola)return;for(const o of this.T[1-D.t].j){if(o.fora||o.stun>0||o.des>0||o.ac||o.cool>0)continue;const d=Math.hypot(p.x-o.x,p.z-o.z);if(d>.95)continue;const fr=Math.cos(angDif(D.yaw,Math.atan2(o.x-D.x,o.z-D.z))),f=fr>.2?1:fr>-.4?.45:.12,hum=o===this.ctrl,ia=o.t!==this.humano?DIFIC[this.dif].pres:1;if(!hum&&fr<.1&&d<.8&&!this.treino&&Math.random()<dt*(this.naArea(o.t,p.x,p.z)?.03:.17)*ia){D.stun=1.7;D.at.acao('queda',{entrada:.08,ex:.5,ez:.5});D.ac={tipo:'queda',t:0,ev:9,dur:1.7,feito:true,raiz:true,trava:true};this.dono=null;this.falta(o,D,.12);return}if(o.i===0&&Math.abs(o.x)>36){if(Math.random()<dt*2.6*ia){this.pega(o);return}continue}
        if(!hum&&Math.random()<dt*(1.05+(o.A.def-D.A.dri)*.022)*f*ia){o.at.acao('passe',{de:Anim.c.passe.ev-.1,entrada:.05,ate:Anim.c.passe.ev+.08,saida:.2});this.rouba(o,D,.9,false);if(this.dono!==D)return;o.des=.7}}
      return}
    // goleiro primeiro, depois o mais próximo
    let mel=null,dm=9;for(const j of this.J){if(j.fora||j.cool>0||j.stun>.35||j.ac&&(j.ac.raiz||j.ac.tipo==='cabeca'||j.ac.bola))continue;const s=Math.sin(j.yaw),c=Math.cos(j.yaw),d=Math.hypot(p.x-j.x-s*.22,p.z-j.z-c*.22);if(d<dm){dm=d;mel=j}}
    if(!mel)return;const j=mel,rel=Math.hypot(b.v.x-j.vx,b.v.z-j.vz),P0=this.passe,rival=P0&&P0.de.t!==j.t&&!(j.i===0&&this.naArea(j.t,j.x,j.z)),novo=rival&&this.tTot-(P0.T0||0)<.36,al=j.i===0&&this.naArea(j.t,j.x,j.z)?1.05:novo?.4:rival?.64:.78;
    // cortar um passe depende de reflexo: bola rápida e à queima-roupa passa
    if(rival&&dm<al&&p.y<1.7&&rel>7.5&&!this.chute){const c=lim(1.22-rel*.052+(j.A.def-68)*.007-(novo?.3:0)-(j.t!==this.humano?(DIFIC[this.dif].rea-.1)*.8:0),.12,.97);if(Math.random()>c){j.cool=.34;return}}
    if(j.i===0&&this.naArea(j.t,j.x,j.z)&&dm<al&&p.y<2.2&&rel<17&&!(this.ultimo&&this.ultimo.t===j.t&&this.passe&&this.passe.tipo!=='cabeca')){this.pega(j);return}
    if(dm<al&&p.y<1.02){
      if(this.chute&&rel>15.5){if(dm<.46&&Math.random()<.8){this.toca(j);j.cool=.3;b.v.x*=Math.random()<.45?acaso(.3,.6):-acaso(.1,.35);b.v.z=b.v.z*.4+acaso(-7,7);b.v.y=acaso(1.5,6);this.ev('bloqueio',{j});this.chute=null;j.nota+=.1}return}
      const lim_=12.5+j.A.dri*.07+(this.passe&&this.passe.para===j?6:0);if(rel>lim_&&Math.random()<.75){this.toca(j);j.cool=.28;const k=.32;b.v.x=j.vx+(b.v.x-j.vx)*-.08+Math.sin(j.yaw)*acaso(2,4);b.v.z=j.vz+(b.v.z-j.vz)*-.08+Math.cos(j.yaw)*acaso(2,4);b.v.y=acaso(.5,2);void k;return}
      this.domina(j);
    }else if(dm<.56&&p.y>=1.02&&p.y<1.72&&b.v.y<3&&!novo){this.toca(j);const P=this.passe;if(P&&P.de.t!==j.t)this.passe=null;j.cool=.16;b.v.set(j.vx*.95+Math.sin(j.yaw)*1.5,Math.min(0,b.v.y*.1)-.4,j.vz*.95+Math.cos(j.yaw)*1.5);b.w.set(0,0,0);this.ev('peito',{j})}
  }
  naArea(t,x,z){return x*-this.T[t].dir>CAMPO.mx-CAMPO.area&&Math.abs(z)<CAMPO.areaZ}
  pega(g){if(this.passe&&this.passe.de.t===g.t&&this.passe.tipo==='rasteiro'){this.domina(g);return}this.dono=null;this.maos=g;this.toca(g);this.passe=null;this.imp=null;this.chute=null;g.tm=0;g.plano=null;this.b.dentro=0;this.b.v.set(0,0,0);if(g.t===this.humano&&this.soEu<0)this.ctrl=g;this.ev('segura',{j:g})}
  // ---------- regras ----------
  regras(){
    const b=this.b,p=b.p;if(this.maos&&Math.abs(p.x)<CAMPO.mx+.3)return;const s=p.x>0?1:-1;
    if(b.dentro){this.gol(s);return}
    if(Math.abs(p.x)>CAMPO.mx+RB){const de=this.T[0].dir===-s?0:1;if(this.disputa)return this.fimCobranca(false);if(this.chute&&this.chute.t!==de)this.ev('fora',{j:this.chute.j,perto:Math.abs(p.z)<6.5&&p.y<4});this.chute=null;const ult=this.ultimo?this.ultimo.t:1-de;if(ult===de)this.marca('escanteio',1-de,s*(CAMPO.mx-.25),Math.sign(p.z||1)*(CAMPO.mz-.25));else this.marca('tiro',de,s*(CAMPO.mx-5),Math.sign(p.z||1)*4.5);return}
    if(Math.abs(p.z)>CAMPO.mz+RB){const ult=this.ultimo?this.ultimo.t:0;this.chute=null;this.marca('lateral',1-ult,lim(p.x,-51.5,51.5),Math.sign(p.z)*(CAMPO.mz+.12))}
  }
  falta(j,o,duro){
    if(this.fase!=='jogo')return;const T=this.T[j.t];T.est.faltas++;j.nota-=.12;j.faltas=(j.faltas||0)+1;const pen=this.naArea(j.t,o.x,o.z);let cartao=null;const r=Math.random();if(r<duro*.1){cartao='vermelho'}else if(r<duro*.75||j.faltas>3&&Math.random()<.6){cartao='amarelo';j.am++;if(j.am>1)cartao='vermelho'}
    if(this.treino)cartao=null;this.ev('falta',{j,o,cartao,pen});if(cartao==='vermelho')j.expulso=true;
    if(pen)this.marca('penalti',o.t,this.T[o.t].dir*(CAMPO.mx-CAMPO.penal),0,{o});else this.marca('falta',o.t,o.x,o.z,{o});
  }
  gol(s){
    const b=this.b;if(this.disputa)return this.fimCobranca(true);const t=this.T[0].dir===s?0:1,T=this.T[t],u=this.ultimo;let autor=u&&u.t===t?u:this.penult&&this.penult.t===t&&this.chute&&this.chute.t===t?this.penult:u,contra=autor&&autor.t!==t;if(this.chute&&this.chute.t===t){autor=this.chute.j;contra=false}
    T.gols++;const as=!contra&&autor&&autor.assisDe&&autor.assisDe.t===t&&this.tempoJogo-(autor.assisT??-99)<7?autor.assisDe:null;if(autor&&!contra){autor.gols++;autor.nota+=1.1}if(as){as.assis++;as.nota+=.6}for(const j of this.T[1-t].j)if(j.i===0)j.nota-=.35;
    const g={t,j:autor,n:autor&&autor.n,asN:as&&as.n,as,contra,min:Math.min(this.tempo*45,Math.floor(this.tempoJogo)+1),V:this.chute?this.chute.V:0};this.lances.push(g);this.fase='gol';this.tf=0;this.golInfo=g;this.festa={j:autor&&!contra?autor:T.j.find(j=>j.f[0]==='ATA')||T.j[9],x:s*44,z:(b.p.z>=0?1:-1)*(CAMPO.mz-1.5),tipo:['joelhos','aviao','alegria','mortal','joelhos'][Math.random()*5|0],fez:false};this.dono=null;this.maos=null;this.chute=null;this.passe=null;this.ev('gol',g);
  }
  marca(tipo,t,x,z,extra={}){if(this.fase!=='jogo')return;this.fase='fora';this.tf=0;this.prox={tipo,t,x,z,...extra};this.dono=null;this.chute=null;this.passe=null;this.imp=null;if(tipo==='escanteio')this.T[t].est.escanteios++;this.ev('apito',{tipo,t})}
  // ---------- reposições ----------
  colo(j,x,z,yaw){j.x=lim(x,-55,55);j.z=lim(z,-36,36);j.vx=j.vz=j.qx=j.qz=0;j.yaw=yaw??Math.atan2(this.b.p.x-j.x,this.b.p.z-j.z);j.at.yOld=j.yaw;j.at.vOld=0;j.ac=null;j.stun=0;j.ox=j.oz=0;j.at.ac=j.at.saindo=null;j.cool=0;j.plano=null;j.corr=j.recebe=0;j.pre=null}
  limpa(){this.dono=this.maos=this.passe=this.chute=this.imp=this.cob=null;this.b.v.set(0,0,0);this.b.w.set(0,0,0);this.b.dentro=0;this.carga=null;this.b.xa=undefined}
  saida(t){
    this.limpa();this.b.p.set(0,RB,0);this.b.xa=0;for(const j of this.J){if(j.expulso)j.fora=true;if(j.fora)continue;const d=this.T[j.t].dir;let x=j.i===0?-49.5:Math.min(-1.2,j.f[1]*30-6.5),z=j.f[2]*27;if(j.t!==t&&Math.hypot(x,z)<10.2)x=-10.2;this.colo(j,x*d,z*d,Math.atan2(d,0))}
    const L=this.T[t].j.filter(j=>!j.fora&&j.i>0).sort((a,b)=>b.f[1]-a.f[1]),d=this.T[t].dir,a=L[0],c=L.find(j=>j!==a&&['MEI','MC','ATA','VOL'].includes(j.f[0]))||L[1];this.colo(a,-d*.75,-.15,Math.atan2(d*.4,1));if(c)this.colo(c,-d*6.5,d*3.2);
    this.mira={a:Math.atan2(-d,.2),z:0};this.cob={tipo:'saida',t,j:a,o:c,x:0,z:0,tm:0};this.fase='cobranca';this.tf=0;this.donoAnt=null;this.ultimo=null;if(this.humano>=0)this.ctrl=this.soEu>=0?this.J[this.soEu]:t===this.humano?a:this.T[this.humano].j.find(j=>!j.fora&&ATACANTES.has(j.f[0]))||this.T[this.humano].j[5];
  }
  // posiciona os dois times para a bola parada
  arruma(){
    const q=this.prox,{tipo,t,x,z}=q,T=this.T[t],O=this.T[1-t],d=T.dir,b=this.b;this.limpa();b.p.set(x,RB,z);b.xa=x;for(const j of this.J)if(j.expulso)j.fora=true;const V=j=>!j.fora,cx=(tipo==='tiro'?-d*8:x),pb={x:b.p.x,z:b.p.z};b.p.x=cx;for(const j of this.J)if(V(j)){const [hx,hz]=this.casa(j,t);this.colo(j,hx,hz)}b.p.x=pb.x;
    const perto=(L,x,z)=>L.filter(j=>V(j)&&j.i>0).sort((a,c)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(c.x-x,c.z-z)),afasta=(r)=>{for(const o of O.j){if(!V(o)||o.i===0)continue;const e=dist(o,{x,z});if(e<r){const a=Math.atan2(o.x-x||-d,o.z-z);this.colo(o,x+Math.sin(a)*r,lim(z+Math.cos(a)*r,-33,33))}}};let j;
    if(tipo==='lateral'){j=perto(T.j,x,z)[0];const s=Math.sign(z);this.colo(j,x,z+s*.2,s>0?PI:0);const m=perto(T.j,x,z).filter(o=>o!==j);if(m[0])this.colo(m[0],x+d*7,z-s*6);if(m[1])this.colo(m[1],x-d*6,z-s*8);const a=perto(O.j,x,z);if(a[0])this.colo(a[0],x+d*8.6,z-s*7.4);if(a[1])this.colo(a[1],x-d*2,z-s*10);j.at.segura=1}
    else if(tipo==='escanteio'){const L=T.j.filter(o=>V(o)&&o.i>0),s=Math.sign(z);L.sort((a,c)=>c.A.pas-a.A.pas);j=L.find(o=>!DEFENSORES.has(o.f[0]))||L[0];this.colo(j,x+d*.55,z+s*.45,Math.atan2(-d*.25,-s));const pt=[[46.4,s*2.6],[45.2,-s*1.6],[42.6,s*.8],[41.8,-s*5.2],[40.2,s*6],[47.6,-s*3.4],[34,-s*3],[33,s*9]],at=L.filter(o=>o!==j).sort((a,c)=>(c.A.fis+c.A.chu)-(a.A.fis+a.A.chu));pt.forEach(([px,pz],k)=>{if(at[k]&&k<at.length-2)this.colo(at[k],px*d,pz+acaso(-.6,.6))});const df=O.j.filter(o=>V(o)&&o.i>0);df.forEach((o,k)=>{const a=at[k];if(k<8&&a)this.colo(o,a.x+d*1.1,a.z+acaso(-.7,.7));else this.colo(o,d*(k%2?28:49.6),k%2?0:s*3.3)});const g=O.j[0];if(V(g))this.colo(g,d*51.6,-s*.4)}
    else if(tipo==='tiro'){j=T.j[0].fora?perto(T.j,x,z)[0]:T.j[0];this.colo(j,x-d*1.9,z*1.12,Math.atan2(d,0));const zg=T.j.filter(o=>V(o)&&o.f[0]==='ZAG');zg.slice(0,2).forEach((o,k)=>this.colo(o,-d*38,(k?-1:1)*15));for(const o of O.j)if(V(o)&&o.i>0&&o.x*-d>33)this.colo(o,-d*acaso(24,31),o.z)}
    else if(tipo==='penalti'){const L=T.j.filter(o=>V(o)&&o.i>0).sort((a,c)=>c.A.chu-a.A.chu);j=L[0];if(this.soEu>=0&&this.J[this.soEu].t===t&&V(this.J[this.soEu]))j=this.J[this.soEu];for(const o of this.J)if(V(o)&&o.i>0&&o!==j){const l=(o.i+o.t)%2?1:-1,k=o.i>>1;if(this.disputa)this.colo(o,acaso(-.5,.5),(o.t===t?1:-1)*(2.4+o.i*1.25));else this.colo(o,d*acaso(31.5,35.3),l*(8.2+k*2.1+(o.t?1:0)))}   // na disputa, todos na linha do meio; no jogo, fora do corredor da cobrança
      this.colo(j,x-d*2.6,-.5,Math.atan2(d,0));const g=O.j[0];if(V(g))this.colo(g,d*52.2,0,Math.atan2(-d,0));const k=T.j[0];if(V(k))this.colo(k,-d*40,0)}
    else{const L=perto(T.j,x,z),D=Math.hypot(d*CAMPO.mx-x,z);j=q.ind||D>34?L[0]:L.slice(0,7).sort((a,c)=>(c.A.chu+c.A.pas)-(a.A.chu+a.A.pas))[0];const a=Math.atan2(d*CAMPO.mx-x,-z);afasta(9.3);this.colo(j,x-Math.sin(a)*1.5,z-Math.cos(a)*1.5,a);if(D<32&&!q.ind){const n=D<24?4:3,w=perto(O.j,x,z).slice(0,n);w.forEach((o,k)=>{const u=(k-(n-1)/2)*.62-Math.sign(z||1)*.5;this.colo(o,x+Math.sin(a)*9.2+Math.cos(a)*u,z+Math.cos(a)*9.2-Math.sin(a)*u);o.barreira=true});const s=T.j.filter(o=>V(o)&&o!==j&&ATACANTES.has(o.f[0])).slice(0,4);s.forEach((o,k)=>this.colo(o,d*(41+k%2*2),[-6,-2,3,7][k]))}}
    this.b.p.set(x,RB,z);this.cob={tipo,t,j,x,z,tm:0,ind:q.ind};this.fase='cobranca';this.tf=0;if(this.humano>=0){if(this.soEu>=0)this.ctrl=this.J[this.soEu];else if(t===this.humano)this.ctrl=j;else this.ctrl=perto(this.T[this.humano].j,x,z)[tipo==='penalti'?0:1]||this.ctrl;if(tipo==='penalti'&&t!==this.humano&&this.soEu<0)this.ctrl=this.T[this.humano].j[0]}
    this.mira={a:Math.atan2(d*CAMPO.mx-x,-z),z:0};if(tipo==='lateral')this.mira.a=Math.atan2(d*.35,-Math.sign(z));if(tipo==='escanteio')this.mira.a=Math.atan2(d*43-x,-z);if(tipo==='tiro')this.mira.a=Math.atan2(d,0);this.ev('reposicao',{tipo,t,j});
  }
  cobraIA(){
    const c=this.cob,j=c.j,T=this.T[c.t],d=T.dir,mates=T.j.filter(o=>o!==j&&!o.fora&&o.i>0),melhor=(f)=>mates.map(o=>[f(o),o]).sort((a,b)=>b[0]-a[0])[0]?.[1];
    if(c.tipo==='saida')return this.executaCob({tipo:'rasteiro',o:c.o||mates[0]},'passe');
    if(c.tipo==='lateral')return this.lateral(j,{o:melhor(o=>{const D=dist(o,j);return(D>3&&D<20?0:-9)+this.livre(o)*.5+Math.random()})});
    if(c.tipo==='escanteio'){const o=mates.filter(o=>o.x*d>38).sort(()=>Math.random()-.5)[0];return this.executaCob(o?{tipo:'cruza',o,px:lim(o.x,-49,49),pz:o.z,alt:2.15,curva:Math.sign(c.z)*d*.5,reposicao:true}:{tipo:'cruza',dx:-.3*d,dz:-Math.sign(c.z),f:.6,reposicao:true},'chute')}
    if(c.tipo==='tiro'){const s=melhor(o=>DEFENSORES.has(o.f[0])?this.livre(o):-9);if(s&&this.livre(s)>9&&Math.random()<.6)return this.executaCob({tipo:'rasteiro',o:s,reposicao:true},'passe');const o=melhor(o=>(o.x*d>-12&&o.x*d<14?2:-4)+this.livre(o)*.2+o.A.fis*.02+Math.random()*2);return this.executaCob({tipo:'lanca',o,alt:1.9,reposicao:true},'bomba')}
    if(c.tipo==='penalti')return this.executaCob({tipo:'chute',f:acaso(.35,.8),tz:(Math.random()<.5?-1:1)*acaso(1.6,3.25)},'chute',.2);
    const D=Math.hypot(d*CAMPO.mx-c.x,c.z);if(D<29&&!c.ind&&Math.abs(c.z)<19)return this.executaCob({tipo:'chute',f:acaso(.55,.82),tz:-Math.sign(c.z||1)*acaso(1.2,3.1)*(Math.random()<.7?1:-1),curva:Math.sign(c.z||1)*d*1.1,falta:c.tipo==='falta'},'chute',.2);
    if(c.x*d>18){const o=mates.filter(o=>o.x*d>36).sort(()=>Math.random()-.5)[0];if(o)return this.executaCob({tipo:'cruza',o,alt:2.1},'chute')}
    const o=melhor(o=>{const D=dist(o,j);return(D>4&&D<32?0:-6)+this.livre(o)*.35+(o.x-j.x)*d*.05+this.livreLinha(j.t,j.x,j.z,o.x,o.z)*.5});this.executaCob({tipo:'rasteiro',o},'passe');
  }
  executaCob(d,clip,lead=.24){const c=this.cob,j=c.j;if(j.ac)return;let a=this.mira.a;if(d.tipo==='chute')a=Math.atan2(this.T[j.t].dir*CAMPO.mx-c.x,d.tz-c.z);else if(d.o)a=Math.atan2(d.o.x-c.x,d.o.z-c.z);else a=Math.atan2(d.dx,d.dz);c.corre=.34;c.vai={d,clip,lead,a}}
  lateral(j,d){if(j.ac)return;const o=d.o,a=o?Math.atan2(o.x-j.x,o.z-j.z):Math.atan2(d.dx,d.dz);j.at.segura=0;j.ac={tipo:'lateral',t:0,ev:.52,dur:.95,feito:false,d,yaw:a,trava:true};j.at.acao('lateral',{de:Anim.c.lateral.ev-.52,entrada:.16})}
  fases(dt){
    const f=this.fase;this.tTot=(this.tTot||0)+dt;
    if(f==='pre'){for(const j of this.J)j.qx=j.qz=0;return}
    if(f==='fora'){if(this.treino)return;if(this.tf>1.15&&!this.avisou){this.avisou=true;this.ev('corta',{})}if(this.tf>1.45){this.avisou=false;this.tecnico(0);this.tecnico(1);this.arruma()}return}
    if(f==='cobranca'){const c=this.cob;if(!c)return;c.tm+=dt;const j=c.j;
      if(c.vai){const v=c.vai;c.corre-=dt;const s=Math.sin(v.a),k=Math.cos(v.a),dx=c.x-s*.55-j.x,dz=c.z-k*.55-j.z,L=Math.hypot(dx,dz);j.olha=v.a;j.qx=dx*5;j.qz=dz*5;if(c.corre<=0||L<.28){this.dono=null;this.chuta(j,'cob',v.clip,v.d,v.a,v.lead);c.vai=null;c.indo=true}return}
      if(c.indo)return;const ia=c.t!==this.humano||this.soEu>=0&&this.J[this.soEu]!==j||this.humano<0;if(c.tm>(ia?(c.tipo==='penalti'?1.9:c.tipo==='saida'?1.1:1.35):this.treino?90:13)&&!j.ac)this.cobraIA();return}
    if(f==='gol'){this.comemora(dt);if(this.tf>6.2&&!this.golFim){this.golFim=true;this.ev('golFim',this.golInfo)}return}
    if(f==='intervalo'||f==='fim')for(const j of this.J){j.qx*=.96;j.qz*=.96}
    if(f==='jogo'&&this.rel>=45&&!this.treino&&!this.disputa){if(!this.acr){this.acr=1+Math.floor(Math.random()*2+this.lances.length*.4);this.ev('acrescimo',{n:this.acr})}const p=this.posseDe(),perigo=p>=0&&this.b.p.x*this.T[p].dir>26;if(this.rel>45+this.acr&&!perigo||this.rel>46.5+this.acr){this.fase=this.tempo<2?'intervalo':'fim';this.tf=0;this.dono=this.maos=null;for(const j of this.J){j.qx*=.3;j.qz*=.3}if(this.fase==='fim'&&this.mata&&this.T[0].gols===this.T[1].gols){this.fase='empate'}this.ev(this.fase,{})}}
  }
  depoisDoGol(){const t=this.golInfo.t;this.golFim=false;for(const j of this.J)j.gas=Math.min(j.teto,j.gas+.3);this.saida(1-t)}
  segundoTempo(){this.tempo=2;this.rel=0;this.acr=0;for(const T of this.T)T.dir*=-1;for(const j of this.J){j.gas=j.teto=Math.min(1,j.teto+.12)}this.saida(1)}
  comeca(){this.fase='cobranca';this.tf=0;this.ev('apito',{tipo:'inicio'})}
  comemora(dt){
    const F=this.festa,j=F.j;for(const o of this.J){o.qx=o.qz=0;if(o.fora)continue;if(o.t===j.t&&o!==j&&o.i>0&&this.tf>.7){let k=o.i*2.39,r=1.5+(o.i%3)*.6;
      // com a câmera na frente do autor do gol, os colegas chegam por trás e pelos lados
      if(F.cx!==undefined){const c=Math.atan2(F.cx-j.x,F.cz-j.z),e=angDif(c,Math.atan2(o.x-j.x,o.z-j.z)),D=dist(o,j);if(Math.abs(e)<1.05&&D>1.2){k=c+(e<0?-1:1)*1.45;r=Math.max(2.4,D*.8)}else k=c+PI+((o.i*.618)%1-.5)*3;k=PI/2-k}
      this.vai(o,j.x+Math.cos(k)*r,j.z+Math.sin(k)*r,true,.4);if(dist(o,j)<3){o.olha=Math.atan2(j.x-o.x,j.z-o.z);if(!o.at.ac&&this.tf>2.5&&Math.random()<dt*1.2)o.at.acao('alegria',{ex:0,ez:0,saida:.3,ate:1.8})}}else if(o.t!==j.t&&this.tf>.8&&!o.at.ac&&Math.random()<dt*.5&&o.i<9)o.at.acao('lamenta',{entrada:.3,saida:.4})}
    if(!j.ac){const d=this.vai(j,F.x,F.z,true,1.2);if(!F.fez&&(d<7||this.tf>2.4)){F.fez=true;const v=Math.hypot(j.vx,j.vz);if(F.tipo==='joelhos'&&v>4.5){j.ac={tipo:'festa',t:0,ev:99,dur:3.4,raiz:true,trava:true};j.at.acao('joelhos',{entrada:.14,saida:.3})}else if(F.tipo==='mortal'){j.ac={tipo:'festa',t:0,ev:99,dur:1.6,raiz:true,trava:true};j.at.acao('mortal',{entrada:.12})}else{j.ac={tipo:'festa',t:0,ev:99,dur:F.tipo==='aviao'?4.1:2.5,raiz:true,trava:true};j.at.acao(F.tipo==='joelhos'?'alegria':F.tipo,{entrada:.16,saida:.3})}}}
  }
  // ---------- disputa de pênaltis ----------
  abreDisputa(){this.disputa={n:[[],[]],vez:Math.random()<.5?0:1,k:[0,0]};this.T[0].dir=1;this.T[1].dir=-1;this.proxCob()}
  proxCob(){const D=this.disputa,t=D.vez,d=1;this.T[t].dir=d;this.T[1-t].dir=-d;this.fase='jogo';this.prox={tipo:'penalti',t,x:d*(CAMPO.mx-CAMPO.penal),z:0};this.arruma();const L=this.T[t].j.filter(o=>!o.fora&&o.i>0).sort((a,b)=>b.A.chu-a.A.chu),j=L[D.k[t]++%L.length],a=this.cob.j;if(j!==a){this.colo(a,j.x,j.z);this.colo(j,d*(CAMPO.mx-CAMPO.penal-2.6),-.5,Math.atan2(d,0));this.cob.j=j}if(t===this.humano)this.ctrl=j}
  fimCobranca(gol){const D=this.disputa;if(D.fim||D.espera)return;D.n[D.vez].push(gol?1:0);this.dono=this.maos=null;this.chute=null;this.fase='entre';this.tf=0;D.espera=true;this.ev(gol?'penGol':'penErro',{t:D.vez});const s=D.n.map(a=>a.reduce((x,y)=>x+y,0)),q=D.n.map(a=>a.length),r=q.map(x=>Math.max(0,5-x));let v=-1;if(q[0]>=5&&q[1]>=5){if(q[0]===q[1]&&s[0]!==s[1])v=s[0]>s[1]?0:1}else if(s[0]>s[1]+r[1])v=0;else if(s[1]>s[0]+r[0])v=1;if(v>=0){D.fim=true;D.venc=v}}
  // ---------- arbitragem ----------
  arbitragem(dt){
    const b=this.b.p,J=this.juiz,and=(o,x,z,vm)=>{const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),v=d<.5?0:Math.min(vm,d*1.3),k=1-Math.exp(-5*dt);o.vx+=((d?dx/d*v:0)-o.vx)*k;o.vz+=((d?dz/d*v:0)-o.vz)*k;o.x+=o.vx*dt;o.z+=o.vz*dt;const s=Math.hypot(o.vx,o.vz),y=s>1.4?Math.atan2(o.vx,o.vz):Math.atan2(b.x-o.x,b.z-o.z);o.yaw+=angDif(o.yaw,y)*(1-Math.exp(-7*dt))};
    and(J,lim(b.x*.86-6*Math.sign(b.x||1),-44,44),lim(b.z*.6+(b.z>0?-9:9),-28,28),6.6);
    this.bandeiras.forEach((o,i)=>{const s=i?-1:1,t=this.T[0].dir===s?0:1,l=this.linhaImp(t);and(o,s*lim(l,0,52),i?-35.1:35.1,7.4);if(Math.hypot(o.vx,o.vz)<2.8)o.yaw=amort(o.yaw,i?0:PI,8,dt)});
  }
}
const _bm=new THREE.Vector3();
