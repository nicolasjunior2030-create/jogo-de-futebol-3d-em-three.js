// Treino jogável: cinco cobranças de falta contra goleiro e barreira. O aproveitamento vale evolução em Finalização.
const Treino={
  N:5,
  // pos: distância até o gol e deslocamento lateral de cada cobrança
  comeca(c,cond,fim){const op=opComCraque(c,undefined,cond),adv=Clubes.find(k=>k.id!==c.id&&difCor(k.c1,c.c1)>.45)||Clubes[1],L=[[19,0],[22,-9],[21,10],[25,-4],[27,7]].map(([x,z])=>[x+(Math.random()-.5)*3,z+(Math.random()-.5)*4]);Jogo.novaPartida({casa:c,fora:adv,humano:0,opCasa:op,soEu:op.i,hora:'tarde',chuva:false,teto:c.teto,dur:20,nome:'Treino de cobranças',treino:{pos:L,r:[],st:'espera',t:0,fim}})},
  inicia(P){for(const j of P.J)j.fora=!(j.id===P.soEu||j.t===1&&(j.i===0||j.i>1&&j.i<6));const H=Tela.H;H.radar.hidden=true;Tela.dica=-1e3;this.pontos(P);this.proxima(P);return P},
  pontos(P){const H=Tela.H,T=P.treino;H.pen.hidden=false;H.pen.replaceChildren(el('span',{},Array.from({length:this.N},(_,i)=>el('i',{cls:T.r[i]===true?'g':T.r[i]===false?'n':''}))))},
  proxima(P){const T=P.treino,k=T.r.length;if(k>=this.N)return this.acaba();const [x,z]=T.pos[k],vai=()=>{if(Jogo.P!==P)return;P.fase='jogo';P.golFim=false;P.prox={tipo:'falta',t:0,x:CAMPO.mx-x,z};P.arruma();T.st='mira';Jogo.cam.para();Jogo.cam.corta=true;Jogo.cam.yp=null;Tela.aviso(`Cobrança ${k+1} de ${this.N}: ${Math.round(Math.hypot(x,z))} metros`,null,2.6)};if(k===0&&T.st==='espera')vai();else Jogo.corte(vai);T.st='mira'},
  passo(P,dt){
    const T=P.treino,b=P.b;T.t+=dt;if(T.st==='mira'&&P.fase==='jogo'){T.st='voo';T.t=0}
    else if(T.st==='voo'){const v=Math.hypot(b.v.x,b.v.z);let r=null;if(P.fase==='gol')r=true;else if(P.fase==='fora'||P.maos||T.t>4.5||T.t>.8&&v<1.2||P.dono&&P.dono.t===1)r=false;if(r!==null){T.r.push(r);T.st='fim';T.t=0;this.pontos(P);Tela.aviso(r?'Gol!':P.maos?'O goleiro pegou':'Não entrou',null,1.5)}}
    else if(T.st==='fim'&&T.t>(T.r[T.r.length-1]?2:1.5)){T.st='troca';this.proxima(P)}},
  evento(k,d,P){const J=Jogo;if(k==='gol'){J.tor.reage('gol',0);J.cam.trem=.7}else if(k==='trave'){J.cam.trem=.6}else if(k==='rede'||k==='redeFora'){const s=P.b.p.x>0?1:0;U.rede[s].value.set(Math.abs(d.x),d.y,d.z,k==='rede'?lim(d.I*.05,.05,.7):.12)}else if(k==='chute')Entrada.vibra(.5,120)},
  acaba(){const P=Jogo.P,T=P.treino,g=T.r.filter(Boolean).length;if(T.ok)return;T.ok=true;Jogo.pausado=false;Jogo.corte(()=>{Jogo.sai();T.fim(g,T.r.length)})}
};
