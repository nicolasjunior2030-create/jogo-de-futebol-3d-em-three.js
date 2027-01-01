// CAMADA 10: placar, fôlego em pontos coloridos, velocímetro, radar, força do chute, avisos, abertura, replay, pausa e toque.
const tinta=(a,b,t)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>Math.round(lerp(p>>s&255,q>>s&255,t));return`rgb(${f(16)},${f(8)},${f(0)})`};
const corFolego=t=>t<.5?tinta('#ffffff','#ffd400',t*2):tinta('#ffd400','#25d05a',t*2-1),NDOT=14;
const svg=(w,h,s)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox',`0 0 ${w} ${h}`);e.setAttribute('aria-hidden','true');e.innerHTML=s;return e};
const relogioTxt=([m,e])=>{const s=Math.floor(m%1*60);return String(Math.floor(m)).padStart(2,'0')+':'+String(s).padStart(2,'0')+(e?' +'+e:'')};
const nomeJ=n=>n?(n.apelido||sobrenome(n)):'';
Object.assign(Tela,{
  hudMonta(){
    const H=this.H={},arco='M14 84 A54 54 0 1 1 110 84';
    H.pl=el('div',{cls:'placar','aria-live':'off'},H.a=el('span',{cls:'t'}),H.g=el('span',{cls:'g'}),H.b=el('span',{cls:'t'}),H.r=el('span',{cls:'r'}));H.pen=el('div',{cls:'pens',hidden:true});
    H.dots=el('div',{cls:'dots',role:'img','aria-label':'Fôlego'},Array.from({length:NDOT},()=>el('i')));H.jog=el('div',{cls:'jog'},H.nu=el('span',{cls:'nu'}),H.no=el('span',{cls:'no'}),H.dots);
    H.vel=el('div',{cls:'vel'},svg(124,92,`<path d="${arco}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="7"/><path d="${arco}" fill="none" stroke="#fff" stroke-width="7" pathLength="100" stroke-dasharray="0 100"/>`),H.vn=el('b',{},'0'),el('span',{},'km/h'));H.va=H.vel.querySelectorAll('path')[1];
    H.radar=el('canvas',{cls:'radar',width:372,height:244,'aria-hidden':'true'});H.forca=el('div',{cls:'forca',hidden:true},H.fi=el('i'));H.seta=el('div',{cls:'fora-tela',hidden:true},svg(34,34,'<circle cx="17" cy="17" r="8" fill="#fff"/><path d="M27 10l7 7-7 7z" fill="#fff"/>'));
    H.aviso=el('div',{cls:'aviso',role:'status',hidden:true});H.ajuda=el('div',{cls:'ajuda',hidden:true});H.pausa=el('button',{type:'button',cls:'pausa-bt','aria-label':'Pausar',onclick:()=>Jogo.pausa(true)});H.rep=el('div',{cls:'rep',hidden:true},'Replay');
    H.jogo=el('div',{},H.pl,H.pen,H.jog,H.vel,H.radar,H.forca,H.seta,H.ajuda,H.pausa);H.raiz=el('div',{cls:'hud',hidden:true},H.jogo,H.aviso,H.rep);this.raiz.append(H.raiz);this.toqueMonta();
  },
  hud0(v){this.H.raiz.hidden=!v;this.toqueEl.hidden=!(v&&this.toque_);document.body.classList.toggle('com-toque',!!(v&&this.toque_));if(!v){this.H.faixa?.remove();this.H.abre?.remove();this.H.faixa=this.H.abre=null}},
  // ---------- controles de toque ----------
  toqueMonta(){
    const T=Entrada.toque,m=el('div',{cls:'manche'},el('i')),i=m.firstChild;let id=null,cx=0,cy=0;const fim=e=>{if(e.pointerId!==id)return;id=null;T.x=T.y=0;i.style.setProperty('--x','0px');i.style.setProperty('--y','0px');i.style.left=i.style.top=i.style.transform=i.style.bottom=''};
    m.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{m.setPointerCapture(id)}catch(_){}const r=m.getBoundingClientRect();cx=e.clientX;cy=e.clientY;i.style.left=cx-r.left+'px';i.style.top=cy-r.top+'px';i.style.bottom='auto';i.style.transform='none';e.preventDefault()});
    m.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let x=(e.clientX-cx)/46,y=(e.clientY-cy)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}T.x=x;T.y=-y;i.style.setProperty('--x',x*44+'px');i.style.setProperty('--y',y*44+'px')});for(const k of['pointerup','pointercancel','lostpointercapture'])m.addEventListener(k,fim);
    const B=[['corre',0,0],['passe',84,0],['chute',168,34],['cruza',22,78],['enfia',98,84],['drible',174,118]],b=el('div',{cls:'bts'});this.tb={};
    for(const [a,x,y] of B){const q=el('button',{type:'button',estilo:{left:x+'px',bottom:y+'px'}});const liga=v=>e=>{e.preventDefault();q.classList.toggle('on',v);const k=q.dataset.a||a;if(a==='corre')T.corre=v;else if(v){T.bt[k]=true;q.dataset.u=k}else T.bt[q.dataset.u||k]=false};q.addEventListener('pointerdown',e=>{try{q.setPointerCapture(e.pointerId)}catch(_){}liga(true)(e)});for(const k of['pointerup','pointercancel'])q.addEventListener(k,liga(false));this.tb[a]=q;b.append(q)}
    this.toqueEl=el('div',{cls:'toque',hidden:true},m,b);this.raiz.append(this.toqueEl);this.toque_=matchMedia('(pointer:coarse)').matches;addEventListener('pointerdown',e=>{const t=e.pointerType==='touch';if(t!==this.toque_&&Jogo.estado==='jogo'&&(t||e.pointerType==='mouse')){this.toque_=t;if(!this.H.raiz.hidden)this.hud0(true)}},true);this.rotulosToque('ataque');
  },
  rotulosToque(m){if(this.rt===m)return;this.rt=m;const L=m==='ataque'?{corre:'Correr',passe:'Passe',chute:'Chute',cruza:'Cruzar',enfia:'Enfiar',drible:'Drible'}:{corre:'Correr',passe:'Roubar',chute:'Carrinho',cruza:'Cercar',enfia:'Goleiro',drible:'Trocar'};const so=m!=='ataque'&&Jogo.P&&Jogo.P.soEu>=0;for(const k in L){this.tb[k].textContent=L[k];this.tb[k].hidden=so&&(k==='cruza'||k==='enfia'||k==='drible')}if(m==='ataque')delete this.tb.drible.dataset.a;else this.tb.drible.dataset.a='troca'},
  // ---------- partida ----------
  jogo(P,o){
    this.limpa();this.pilha=[];this.raizPausa=false;this.fecha();const H=this.H,cor=(e,c)=>{e.textContent=c.sigla;e.style.background=c.c1;e.style.color=lumCor(c.c1)>.56?'#101216':'#fff'};cor(H.a,P.T[0].c);cor(H.b,P.T[1].c);const m=P.T[Math.max(0,P.humano)].c;this.tema(m);
    this.vt=0;this.dica=0;this.ajT='';H.ajuda.hidden=true;H.aviso.hidden=true;H.rep.hidden=true;H.pen.hidden=true;this.fila=[];this.semReplay=false;H.jog.hidden=H.vel.hidden=P.humano<0;H.jogo.hidden=false;H.pl.hidden=!!o.treino;H.radar.hidden=!!o.treino||!Conf.radar;Jogo.palco.marcador=Conf.marc;this.hud0(true);if(this.toque_&&innerWidth<innerHeight)setTimeout(()=>this.aviso('Vire o aparelho para ver mais campo'),7e3);document.activeElement?.blur?.();
  },
  abertura(v,o){
    const H=this.H;H.abre?.remove();H.abre=null;H.jogo.hidden=v;if(!v)return;const a=o.casa,b=o.fora,l=c=>el('div',{estilo:{display:'flex','align-items':'center',gap:'14px'}},escudo(c,innerWidth<700?54:84),el('h2',{},innerWidth<700?c.sigla:c.curto));
    H.abre=el('div',{},el('div',{cls:'abre'},l(a),el('div',{cls:'meio'},el('div',{},o.nome||'Partida amistosa'),el('div',{},a.estadio)),l(b)),el('button',{type:'button',cls:'pula',onclick:()=>Jogo.pula=true},'Pular'));this.raiz.append(H.abre);
  },
  replay(v){this.H.rep.hidden=!v;this.H.jogo.hidden=v;this.H.faixa?.remove();this.H.faixa=null;if(v){this.H.pu=el('button',{type:'button',cls:'pula',estilo:{top:'auto',bottom:'24px'},onclick:()=>Jogo.pula=true},'Pular');this.raiz.append(this.H.pu)}else{this.H.pu?.remove();this.H.pu=null}},
  aviso(t,cor,s=2.4){this.fila.push([t,cor,s]);if(this.fila.length>3)this.fila.shift()},
  evento(k,d,P){
    if(!P)return;const H=this.H,s=t=>P.T[t].c;
    if(k==='gol'){this.fila=[];H.aviso.hidden=true;const c=s(d.t),cl=lumCor(c.c1)>.56;H.faixa?.remove();H.faixa=el('div',{cls:'faixa-gol',estilo:{'--g1':c.c1,'--g2':cl?'#101216':'#fff'}},escudo(c,innerWidth<700?64:116),el('b',{},'Gol!'),el('span',{},d.contra?'Contra, de '+nomeJ(d.n):nomeJ(d.n),el('br'),`${d.min}'  ${c.curto}`));this.raiz.append(H.faixa);this.fxT=3.4}
    else if(k==='falta'){if(d.cartao)this.aviso(`${d.cartao==='vermelho'?'Expulso':'Cartão amarelo'}: ${nomeJ(d.j.n)}`,d.cartao==='vermelho'?'#e3122b':'#ffd400',3);else this.aviso(d.pen?'Pênalti!':'Falta de '+nomeJ(d.j.n));if(d.pen&&d.cartao)this.aviso('Pênalti!')}
    else if(k==='impedimento')this.aviso('Impedimento de '+nomeJ(d.j.n));else if(k==='apito'&&d.tipo==='escanteio')this.aviso('Escanteio para '+s(d.t).curto,null,1.8);else if(k==='acrescimo')this.aviso(d.n>1?`Mais ${d.n} minutos`:'Mais 1 minuto');else if(k==='trave')this.aviso('Na trave!',null,1.6);else if(k==='subst')this.aviso(`Entra ${nomeJ(d.entra)}, sai ${nomeJ(d.sai)}`,null,2.8);else if(k==='empate')this.aviso('Vai para os pênaltis',null,2.2);else if(k==='penGol')this.aviso('Gol de '+s(d.t).curto,null,1.7);else if(k==='penErro')this.aviso('Perdeu '+s(d.t).curto,null,1.7);
  },
  hud(dt,P,cam){
    const H=this.H;if(H.raiz.hidden)return;
    if(this.fxT>0){this.fxT-=dt;if(this.fxT<=0){H.faixa?.remove();H.faixa=null}}
    if(this.avT>0){this.avT-=dt;if(this.avT<=0)H.aviso.hidden=true}else if(this.fila.length&&!H.faixa){const [t,c,s]=this.fila.shift();H.aviso.replaceChildren(...(c?[el('i',{estilo:{background:c}})]:[]),t);H.aviso.hidden=false;this.avT=s}
    if(H.jogo.hidden)return;H.jogo.classList.toggle('so-placar',P.fase==='gol');H.raiz.classList.toggle('com-pens',!!P.disputa||!!P.treino);const tx=(e,v)=>{if(e._v!==v){e._v=v;e.textContent=v}};
    tx(H.g,P.T[0].gols+' - '+P.T[1].gols);tx(H.r,P.disputa?'Pênaltis':relogioTxt(P.relogio));
    if(P.disputa){const k=JSON.stringify(P.disputa.n);if(k!==this.pk){this.pk=k;H.pen.hidden=false;H.pen.replaceChildren(...P.disputa.n.map((L,t)=>el('span',{},Array.from({length:Math.max(5,P.disputa.n[0].length,P.disputa.n[1].length)},(_,i)=>el('i',{cls:L[i]===1?'g':L[i]===0?'n':''})))))}}
    const j=P.ctrl;if(P.humano>=0&&j){tx(H.nu,String(j.n.num));tx(H.no,nomeJ(j.n));const D=H.dots.children,g=j.gas*NDOT,m=j.teto*NDOT;for(let i=0;i<NDOT;i++){const l=lim(g-i,0,1),c=l>.02?corFolego((i+.5)/NDOT):i<m?'#ffffff40':'#ffffff14',k=c+(l>.02&&l<.98?l.toFixed(1):'');if(D[i]._v!==k){D[i]._v=k;D[i].style.background=c;D[i].style.opacity=l>.02&&l<.98?.35+.65*l:1}}
      const v=Math.hypot(j.vx,j.vz)*3.6;this.vs=amort(this.vs||0,v,9,dt);tx(H.vn,String(Math.round(this.vs)));const a=Math.round(lim(this.vs/36,0,1)*100);if(H.va._v!==a){H.va._v=a;H.va.setAttribute('stroke-dasharray',a+' 100');H.va.setAttribute('stroke',corFolego(lim(a/88,0,1)))}}
    // barra de força sobre a cabeça e seta para a bola fora do quadro
    const C=Jogo.C,W=innerWidth,Ht=innerHeight,q=P.carga;H.forca.hidden=!(q&&q.h>.03&&j);if(!H.forca.hidden){const p=j.at.P;_pj.set(p[9],p[10]+.34,p[11]).project(C);H.forca.style.transform=`translate(${((_pj.x+1)/2*W).toFixed(1)}px,${((1-_pj.y)/2*Ht).toFixed(1)}px)`;H.fi.style.width=Math.round(q.h*100)+'%'}
    const b=P.b.p;_pj.copy(b).project(C);const at=_pj.z>1,fora=(at||Math.abs(_pj.x)>.97||Math.abs(_pj.y)>.97)&&P.fase==='jogo'&&!cam.cena;H.seta.hidden=!fora;if(fora){let x=_pj.x*(at?-1:1),y=_pj.y*(at?-1:1);const k=1/Math.max(Math.abs(x)/.86,Math.abs(y)/(y>0?Math.min(.86,1-172/Ht):.86),.01);x*=k;y*=k;H.seta.style.transform=`translate(${((x+1)/2*W).toFixed(0)}px,${((1-y)/2*Ht).toFixed(0)}px) rotate(${Math.atan2(-y*Ht,x*W).toFixed(2)}rad)`}
    this.vt-=dt;if(this.vt<=0){this.vt=.08;if(!H.radar.hidden)this.radar(P);const nossa=P.posseDe()===P.humano;if(P.fase==='jogo')this.rotulosToque(nossa||P.humano<0?'ataque':'defesa');else if(P.fase==='cobranca')this.rotulosToque('ataque');this.ajudaPasso(P,nossa)}
  },
  radar(P){
    const c=this.H.radar,g=c.getContext('2d'),w=c.width,h=c.height,inv=Math.abs(Jogo.cam.yaw)>PI/2?1:-1,X=x=>w/2+x*inv/54*(w/2-8),Y=z=>h/2+z*inv/35.5*(h/2-8);g.clearRect(0,0,w,h);g.fillStyle='#05070d99';g.fillRect(0,0,w,h);g.strokeStyle='#ffffff70';g.lineWidth=2;g.strokeRect(X(-52.5*inv),Y(-34*inv),X(52.5*inv)-X(-52.5*inv),Y(34*inv)-Y(-34*inv));g.beginPath();g.moveTo(w/2,Y(-34*inv));g.lineTo(w/2,Y(34*inv));g.stroke();g.beginPath();g.arc(w/2,h/2,30,0,TAU);g.stroke();for(const s of[-1,1]){const a=X(s*52.5),b=X(s*36);g.strokeRect(Math.min(a,b),Y(-20),Math.abs(a-b),0);g.strokeRect(Math.min(a,b),Math.min(Y(-20.2),Y(20.2)),Math.abs(a-b),Math.abs(Y(20.2)-Y(-20.2)))}
    const K=Jogo.palco.kits;for(const j of P.J){if(j.fora)continue;g.beginPath();g.arc(X(j.x),Y(j.z),j===P.ctrl?9:6.5,0,TAU);g.fillStyle=j.i===0?K[j.t].gol.camisa:K[j.t].camisa;g.fill();g.lineWidth=j===P.ctrl?4:1.5;g.strokeStyle=j===P.ctrl?'#ffd400':lumCor(K[j.t].camisa)>.5?'#000':'#fff';g.stroke()}
    g.beginPath();g.arc(X(P.b.p.x),Y(P.b.p.z),5.5,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#000';g.stroke();
  },
  // lembrete dos comandos, só enquanto ajuda
  ajudaPasso(P,nossa){
    const H=this.H;if(!Conf.dicas||P.humano<0||this.toque_){H.ajuda.hidden=true;return}this.dica+=.08;const c=P.cob,meu=P.fase==='cobranca'&&c&&c.t===P.humano&&c.j===P.ctrl&&!c.vai&&!c.indo;let L=null;
    if(meu)L=c.tipo==='penalti'?[['←→','Canto'],['chute','Segure e solte']]:c.tipo==='saida'||c.tipo==='lateral'?[['passe','Tocar']]:[['←→','Mirar'],['passe','Curto'],['cruza','Cruzar'],...(c.tipo==='tiro'?[]:[['chute','Bater direto']])];
    else if(P.fase==='jogo'&&!P.treino&&this.dica<45)L=P.soEu>=0&&P.dono&&P.dono!==P.ctrl&&nossa?[['passe','Pedir a bola'],['corre','Correr']]:nossa?[['passe','Passe'],['chute','Chute'],['cruza','Cruzar'],['enfia','Enfiar'],['drible','Drible'],['corre','Correr']]:P.soEu>=0?[['passe','Roubar'],['chute','Carrinho'],['corre','Correr']]:[['passe','Roubar'],['chute','Carrinho'],['cruza','Chamar mais um'],['enfia','Goleiro sai'],['troca','Trocar']];
    const k=L?L.map(x=>x.join()).join('|')+Entrada.ultimo:'';if(k===this.ajT)return;this.ajT=k;H.ajuda.hidden=!L;if(L)H.ajuda.replaceChildren(...L.map(([a,t])=>el('span',{},el('kbd',{},a==='←→'?(Entrada.ultimo==='controle'?'Analógico':nomeTecla(Entrada.mapa().esq[0])+' '+nomeTecla(Entrada.mapa().dir[0])):Entrada.rotulo(a)),t)));
  },
  // ---------- pausa ----------
  pausa(v){this.fecha();this.limpa();this.pilha=[];this.raizPausa=v;this.H.raiz.hidden=v;this.toqueEl.hidden=v||!this.toque_;if(v)this.abre(telaPausa)},
  numeros(P){
    const e=P.T.map(t=>t.est),ps=Math.max(1,e[0].posse+e[1].posse),L=[['Posse de bola (%)',Math.round(e[0].posse/ps*100),100-Math.round(e[0].posse/ps*100)],['Finalizações',e[0].chutes,e[1].chutes],['No gol',e[0].noGol,e[1].noGol],['Passes certos (%)',Math.round(100*e[0].certos/Math.max(1,e[0].passes)),Math.round(100*e[1].certos/Math.max(1,e[1].passes))],['Desarmes',e[0].desarmes,e[1].desarmes],['Defesas do goleiro',e[0].defesas,e[1].defesas],['Escanteios',e[0].escanteios,e[1].escanteios],['Faltas',e[0].faltas,e[1].faltas],['Impedimentos',e[0].imped,e[1].imped]];
    return el('div',{cls:'est'},L.flatMap(([n,a,b])=>[el('b',{},String(a)),el('span',{},n),el('b',{},String(b)),el('span',{cls:'duo','aria-hidden':'true'},el('i',{estilo:{flex:String(a||.01)}}),el('i',{estilo:{flex:String(b||.01)}}))]));
  },
  resultado(P){const p=P.disputa&&P.disputa.n.map(a=>a.reduce((x,y)=>x+y,0)),l=t=>el('div',{cls:'lado'},escudo(P.T[t].c,innerWidth<520?64:92),el('h2',{},P.T[t].c.curto),el('p',{},P.lances.filter(g=>g.t===t).map(g=>`${nomeJ(g.n)}${g.contra?' (contra)':''} ${g.min}'`).join(', ')));return el('div',{cls:'res'},l(0),el('div',{},el('div',{cls:'pl'},P.T[0].gols+' - '+P.T[1].gols),p?el('p',{cls:'obs'},`Pênaltis: ${p[0]} a ${p[1]}`):null),l(1))},
  notas(P,t){const T=P.T[t],L=[...T.j.map(j=>({n:j.n,nota:j.nota,g:j.gols,a:j.assis,am:j.am,ex:j.expulso})),...(T.sairam||[]).map(s=>({n:s.n,nota:s.nota,g:s.gols,a:s.assis,am:s.am}))].map(x=>({...x,nota:lim(x.nota+(T.gols>P.T[1-t].gols?.35:T.gols<P.T[1-t].gols?-.25:.05),3.5,10)})).sort((a,b)=>b.nota-a.nota);
    return el('div',{cls:'rola'},el('table',{},el('thead',{},el('tr',{},el('th',{},T.c.curto),el('th',{cls:'n'},'Gols'),el('th',{cls:'n'},'Assist.'),el('th',{cls:'n'},'Nota'))),el('tbody',{},L.map(x=>el('tr',{cls:x.n.id==='EU'?'eu':''},el('td',{},`${x.n.num}  ${x.n.nome}`),el('td',{cls:'n'},String(x.g||0)),el('td',{cls:'n'},String(x.a||0)),el('td',{cls:'n'},el('b',{},x.nota.toFixed(1).replace('.',','))))))))},
  // painel de intervalo e de fim de jogo
  painel(P,fim){
    this.limpa();this.pilha=[];this.raizPausa=false;this.H.raiz.hidden=true;this.toqueEl.hidden=true;const f=op=>({titulo:fim?'Fim de jogo':'Intervalo',larg:'g',abas:[['num','Números'],['notas','Notas'],...(!fim&&P.humano>=0&&P.soEu<0?[['time','Trocas e tática']]:[])],aba:op.aba||'num',corpo:op.aba==='time'?corpoTime(P):[this.resultado(P),op.aba==='notas'?el('div',{cls:'d2 dn'},this.notas(P,0),this.notas(P,1)):this.numeros(P)],
      rodape:bt(fim?'Continuar':'Começar o segundo tempo',()=>{this.volta=Tela.__proto__?.volta||_voltaPadrao;this.limpa();this.pilha=[];if(fim){this.hud0(false);Jogo.corte(()=>{Jogo.cam.para();const c=Jogo.cfg;Jogo.P=null;(c.aoFim||(()=>Jogo.sai()))(P)})}else Jogo.corte(()=>{Jogo.cam.para();this.hud0(true);P.segundoTempo();Jogo.cam.corta=true;Jogo.cam.yp=null})},'p l',{'data-foco':'1'})});
    this.volta=()=>{if(this.dlg)this.fecha()};this.abre(f);this.atual.querySelector('.volta').hidden=true;
  }
});
const _voltaPadrao=Tela.volta,_pj=new THREE.Vector3();
const abreP=Tela.abre;Tela.abre=function(f,op,tr){const s=abreP.call(this,f,op,tr);if(this.volta!==_voltaPadrao)s.querySelector('.volta').hidden=true;return s};

function telaPausa(op){
  const P=Jogo.P,a=op.aba||'geral',tr=!!P.treino;let corpo;
  if(a==='geral')corpo=[tr?null:Tela.resultado(P),el('div',{cls:'lista grd'},[['Continuar',()=>Jogo.pausa(false)],['Configurações',()=>Tela.abre(telaConf)],['Rever os comandos',()=>Tela.abre(telaConf,{aba:'ctrl'})],[tr?'Encerrar o treino':'Sair da partida',()=>tr?Treino.acaba():Tela.caixa('Sair da partida?',el('p',{},Jogo.cfg.nome&&Jogo.cfg.aoFim&&Jogo.cfg.carreira?'Na carreira, sair agora conta como derrota por 3 a 0.':'O placar desta partida não será guardado.'),[['Sair',()=>{Jogo.pausado=false;const c=Jogo.cfg;Tela.limpa();Tela.hud0(false);Tela.raizPausa=false;if(c.aoSair)c.aoSair(P);else Jogo.sai()}],['Continuar jogando',()=>{}]])]].map(([t,f],i)=>el('button',{type:'button','data-foco':i?null:'1',onclick:()=>{Som.ui('ok');f()}},t)))];
  else if(a==='time')corpo=corpoTime(P);else corpo=a==='notas'?[Tela.notas(P,0),Tela.notas(P,1)]:Tela.numeros(P);
  return{titulo:'Pausa',larg:a==='geral'?'':'g',abas:tr?null:[['geral','Partida'],...(P.humano>=0&&P.soEu<0?[['time','Trocas e tática']]:[]),['num','Números'],['notas','Notas']],aba:a,corpo};
}
// substituições, formação e postura
function corpoTime(P){
  const T=P.T[P.humano],R=()=>Tela.redesenha(),q=Tela.sel_&&T.j.includes(Tela.sel_)&&!Tela.sel_.fora?Tela.sel_:null;
  const pode=P.fase!=='jogo'||Jogo.pausado,L=el('div',{cls:'d2 dn'},el('div',{},el('h3',{},'Em campo'),el('div',{cls:'lista'},[...T.j].sort((a,b)=>a.f[1]-b.f[1]).map(j=>el('button',{type:'button',disabled:j.fora||T.subs>=5||!pode,'aria-pressed':String(j===q),cls:j===q?'sel':'',onclick:()=>{Som.ui('foco');Tela.sel_=j===q?null:j;R()}},el('span',{cls:'num',estilo:{width:'32px'}},String(j.n.num)),el('span',{cls:'cresce'},nomeJ(j.n),el('small',{},j.fora?'Fora do jogo':`${j.f[0]}, geral ${notaPos(j.n,j.f[0])}`)),el('span',{estilo:{width:'76px'}},barra(j.teto*100,100,'v')))))),
    el('div',{},el('h3',{},`Banco (${T.subs} de 5 trocas)`),el('p',{cls:'obs'},q?`Quem entra no lugar de ${nomeJ(q.n)}?`:'Escolha primeiro quem sai.'),el('div',{cls:'lista'},[...T.banco].sort((a,b)=>q?notaPos(b,q.f[0])-notaPos(a,q.f[0]):b.geral-a.geral).map(n=>el('button',{type:'button',disabled:!q||(q.i===0)!==(n.pos==='GOL'),onclick:()=>{Som.ui('ok');P.substitui(q,n);Tela.sel_=null;R()}},el('span',{cls:'num',estilo:{width:'32px'}},String(n.num)),el('span',{cls:'cresce'},nomeJ(n),el('small',{},`${n.pos}, geral ${q?notaPos(n,q.f[0]):n.geral}`)))))));
  return[seg('Formação',Object.keys(FORMACOES).map(f=>[f,f]),T.form,f=>{P.mudaForma(P.humano,f);R()}),seg('Postura',[[-1,'Defensiva'],[0,'Equilibrada'],[1,'Ofensiva']],T.c.mental||0,v=>{T.c.mental=v}),L];
}
