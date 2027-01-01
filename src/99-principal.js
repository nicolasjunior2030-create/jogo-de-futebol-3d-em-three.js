// Partida do motor: monta o cenário, roda o laço principal e liga partida, câmera, palco, som e telas.
const NC=window.NC={pronto:false};
const CALMO=matchMedia('(prefers-reduced-motion: reduce)');
const Carga={txt:document.getElementById('carga-txt'),bar:document.querySelector('#carga .trilho i'),async passo(f,t){if(this.txt&&t)this.txt.textContent=t;if(this.bar)this.bar.style.width=Math.round(f*100)+'%';await new Promise(r=>setTimeout(r,0))},fim(){const e=document.getElementById('carga');if(!e)return;e.classList.add('fim');setTimeout(()=>e.remove(),600)},erro(m){if(this.txt)this.txt.textContent=m}};
// vista aérea do estádio, usada na aba Estádio e no visualizador de camadas
const _dir=new THREE.Vector3();
// celular em pé: altura de baixo, de cima e largura mínima de cada enquadramento (m)
const ENQ_RET={corpo:[-.05,1.98,.95],rosto:[1.37,1.93,.36],costas:[.6,1.8,.85],pes:[-.05,.5,.8],perfil:[1.32,1.95,.42],busto:[1.02,1.95,.8],longe:[-.5,2.6,1.6]};
function b_orbita(J,cam,t,dt,vis=false){const u=(CALMO.matches?.3:t*.012)%1,a=u*TAU+.9,C=J.C,P=J.palco;cam.cena=null;cam.p.set(Math.cos(a)*41,11.5,Math.sin(a)*28);cam.a.set(Math.cos(a+PI)*9,2.6,Math.sin(a+PI)*6);cam.v.set(0,0,0);cam.fov=C.aspect<1?62:46;cam.ab=1.6;cam.foco=46;cam.folga=.4;cam.alcance=46;C.position.copy(cam.p);C.lookAt(cam.a);C.fov=cam.fov;C.near=1;C.updateProjectionMatrix();J._m=null;P.vis[25]=vis;P.bola.oculta=!vis;P.visual(dt,cam)}
const Jogo={
  estado:'carga',P:null,tMenu:0,luzCfg:null,din:1,fps:60,med:[],festaT:0,ledT:0,telT:0,escuro:0,escAlvo:0,treinoT:null,foco:'corpo',
  async inicia(dados){
    await Carga.passo(.06,'Abrindo os portões');
    const R=this.R=new THREE.WebGPURenderer({canvas:document.getElementById('tela'),antialias:false,powerPreference:'high-performance'});await R.init();this.backend=R.backend.isWebGPUBackend?'webgpu':'webgl2';
    this.nivel=NIVEIS[Conf.qual]?Conf.qual:this.palpite();Q=NIVEIS[this.nivel];
    R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;const S=this.S=new THREE.Scene(),C=this.C=new THREE.PerspectiveCamera(38,1,.12,500);
    await Carga.passo(.14,'Cortando a grama');TEX.ruido=texturaRuido();const campo=this.campo=criaCampo(),est=this.est=criaEstadio();campo.laminas.forEach(m=>m.userData.semSonda=true);S.add(campo,est);campo.grama(...Q.grama);
    await Carga.passo(.34,'Aquecendo os jogadores');await Promise.all([carregaCorpo(),carregaAnim(),carregaFontes()]);criaEstampas();calibraAnim();
    await Carga.passo(.56,'Enchendo a arquibancada');this.tor=criaTorcida(R,S,est);
    await Carga.passo(.7,'Acendendo os refletores');this.luz=criaLuz(R,S,est,campo);this.cam=new Cinegrafista(C);this.palco=new Palco({R,S,est,campo});this.pos=criaPos(R,S,C,this.luz.cenaChuva);this.tamanho();addEventListener('resize',()=>this.tamanho());
    aplicaEdicoes();this.cenario({clube:Clube(Conf.time),hora:'noite',chuva:false});Object.assign(NC,{Jogo,THREE,U,Conf,Craque,Clubes,Clube,Entrada,Tela,Carreira:Carreira_,Loja,Treino,Som,PLANOS,R,S,C,TEX,Ficha,Anim,backend:this.backend,get P(){return Jogo.P}});
    await Carga.passo(.86,'Afinando a torcida');Entrada.liga();Som.prepara?.();Tela.monta();this.menu();this.ant=performance.now();this.quadro(this.ant,true);await Carga.passo(1);R.setAnimationLoop(t=>this.quadro(t));Carga.fim();NC.pronto=true;
    addEventListener('visibilitychange',()=>{if(document.hidden&&this.estado==='jogo')this.pausa(true)});if(dados&&dados.tela)Tela.volta?.(dados);
  },
  palpite(){const m=matchMedia('(pointer:coarse)').matches,mem=navigator.deviceMemory||8,n=navigator.hardwareConcurrency||8;return m?(mem<=4||n<=4?'baixa':'media'):(mem<=4||n<=2?'media':'alta')},
  // celular em pé: fração de cima da tela que o painel aberto deixa livre
  mede_(){const s=Tela.atual;this.livre=!s?1:s.classList.contains('folha')?lim(s.getBoundingClientRect().top/innerHeight,.18,1):.56},
  tamanho(){this.mede_();const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio||1,Q.escala)*this.din;this.R.setPixelRatio(pr);this.R.setSize(w,h,false);this.C.aspect=w/h;this.C.updateProjectionMatrix();this.H=h*pr},
  // troca o nível gráfico em plena execução
  qualidade(n){this.nivel=n;Q=NIVEIS[n];this.din=1;this.med=[];this.campo.grama(...Q.grama);this.rG=0;this.tor.densidade(Q.torcida);this.luz.gotas.count=Q.chuva;this.luz.respingos.count=Math.floor(Q.chuva*.16);Fios.cache={};this.palco.monta();this.pos.fim();this.pos=criaPos(this.R,this.S,this.C,this.luz.cenaChuva);this.cenario(this.luzCfg);this.tamanho()},
  // estádio com a identidade de um clube, hora do dia, chuva e teto
  cenario(o){
    const c=o.clube,v=o.visita,teto=o.teto||(Conf.teto==='clube'?c.teto:Conf.teto);this.luzCfg=o;U.clube1.value.set(c.c1);U.clube2.value.set(difCor(c.c1,c.c2)<.2?'#ffffff':c.c2);U.visit1.value.set(v?v.c1:c.c1);U.visit2.value.set(v?v.c2:c.c2);U.corte.value=o.corte??c.corte;
    this.luz.define(o.hora||'noite',!!o.chuva,teto);if(o.ja)U.molhado.value=o.chuva?1:0;this.tor.alvo=[.12,.1];
  },
  // ---------- menu: o craque no gramado, com a arquibancada desfocada ao fundo ----------
  menu(foco='corpo'){
    this.estado='menu';this.P=null;this.palco.esconde();this.foco=foco;this.cam.cena=null;this._cen='';this.vitrine(Clube(Conf.time));this.cam.corta=true;this.escuro=1;this.escAlvo=0;this.anda=null;Som.ambiente?.('menu');
  },
  // veste o craque e o estádio com um clube; não refaz nada se a chave for a mesma
  vitrine(c,o={}){const k=[c.id,c.corte,c.teto,o.chave,o.kit,o.hora,o.chuva,o.teto,o.visita&&o.visita.id,Craque.num].join();if(this._cen===k)return;this._cen=k;this.cenario({clube:c,visita:o.visita,hora:o.hora||'noite',chuva:!!o.chuva,teto:o.teto||c.teto,ja:true});this.modelo(c,kitsDe(c)[o.kit||0])},
  modelo(clube,kit){const P=this.palco,k=kit||kitsDe(clube)[0];estampaTime(0,{...marcaDe(clube),patro:clube.patro,num:k.num});P.veste(25,{...Craque,vis:Craque.vis,capitao:false},k,0,false);P.vis[25]=true;P.acessorios();const a=P.at[25];a.x=0;a.z=19;a.yaw=.32;a.vx=a.vz=0;for(const h of P.her)if(h.id===25)h.id=-1;this.clubeM=clube},
  modeloPasso(dt){
    const P=this.palco,a=P.at[25],cam=this.cam,t=this.tMenu+=dt,larg=this.C.aspect,ret=larg<.9;a.alvo={x:cam.p.x+(ret?0:.2),y:cam.p.y,z:cam.p.z};a.expr[1]=this.foco==='rosto'?.25+.2*Math.sin(t*.5):.12;a.pronto=0;
    if(this.corre){a.vx=0;a.vz=0;a.yaw=this.corre;const v=6.2;a.vx=Math.sin(a.yaw)*v;a.vz=Math.cos(a.yaw)*v}else{a.vx=a.vz=0;a.yaw=amort(a.yaw,this.giro??.32,5,dt)}
    if(this.foco==='estadio'){b_orbita(this,cam,t,dt);return}P.vis[25]=true;
    a.atualiza(dt);const m=CALMO.matches?0:Math.sin(t*.16)*.06,f=this.foco,F={corpo:[4.4,1.12,.98,30],rosto:[1.55,1.62,1.60,23],costas:[3.3,1.35,1.22,27],pes:[2.1,.42,.22,28],perfil:[2.6,1.5,1.42,25],busto:[2.5,1.5,1.36,26],longe:[9,1.7,1.5,34]}[f]||[4.4,1.12,.98,30];
    // desloca o enquadramento para o lado livre do painel
    let D=F[0],yA=F[2];
    if(ret){ // em pé: o assunto cabe inteiro na faixa livre acima do painel
      const lv=this._lv??.56,X=ENQ_RET[f==='corpo'&&lv<.3?'busto':f]||ENQ_RET.corpo,H=Math.max((X[1]-X[0])/(lv*.94),X[2]/larg);D=H/2/Math.tan(Math.min(58,F[3]*1.32)*PI/360);yA=(X[0]+X[1])/2}
    const yP=yA+F[1]-F[2],an=.12+m,px=Math.sin(an)*D,pz=19+Math.cos(an)*D,q=Math.tan(F[3]*PI/360)*D,dx=ret?0:-(this.desl??.44)*q*larg;
    cam.cena=null;const ap=cam.corta?1:1-Math.exp(-3.4*dt),c=Math.cos(an),s=Math.sin(an);const alvo=[px+c*dx,yP,pz-s*dx,c*dx,yA,19-s*dx,F[3],D];this._m=cam.corta||!this._m?alvo:this._m.map((v,i)=>lerp(v,alvo[i],ap));const M=this._m;cam.p.set(M[0],M[1],M[2]);cam.a.set(M[3],M[4],M[5]);cam.fov=M[6];cam.foco=M[7];cam.ab=f==='pes'?8:11;cam.folga=.1;cam.v.set(0,0,0);cam.alcance=9;cam.corta=false;
    const C=this.C;C.position.copy(cam.p);C.lookAt(cam.a);let fov=M[6];if(ret)fov=Math.min(58,fov*1.32);C.fov=fov;C.near=.12;C.updateProjectionMatrix();{const k=f==='pes'?36:9,d=C.getWorldDirection(_dir);cam.foco=(a.P[k]-C.position.x)*d.x+(a.P[k+1]-C.position.y)*d.y+(a.P[k+2]-C.position.z)*d.z-(f==='costas'||f==='pes'?0:.07)}const b=P.bola;b.oculta=f==='rosto'||!!this.corre;b.p.set(.42,RB,19.42);b.v.set(0,0,0);b.w.set(0,0,0);b.atualiza(dt);P.visual(dt,cam);
  },
  // ---------- partida ----------
  novaPartida(o){
    this.cfg=o;const kits=escolheKits(o.casa,o.fora),T=[timeDeJogo(o.casa,o.opCasa),timeDeJogo(o.fora,o.opFora)];this.cenario({clube:o.casa,visita:o.fora,hora:o.hora||Conf.hora,chuva:o.chuva??Conf.chuva==='chuva',teto:o.teto,ja:true});this.palco.esconde();
    const P=this.P=new Partida({times:T,bola:this.palco.bola,atores:this.palco.at,dif:o.dif??Conf.dif,humano:o.humano??0,dur:(o.dur??Conf.dur)*60,mata:!!o.mata,soEu:o.soEu??-1,treino:o.treino||null,trocaAuto:Conf.troca,molhado:()=>U.molhado.value,ouve:(k,d)=>this.evento(k,d)});P.tTot=0;for(const a of this.palco.at){a.ac=a.saindo=null;a.segura=0;a.expr=[0,0,0,0]}
    this.palco.arma(P,kits);this.palco.corM.value.set(difCor(kits[Math.max(0,P.humano)].camisa,'#ffd400')<.35?'#ffffff':'#ffd400');this.estado='jogo';this.pausado=false;this.dirInv=false;this.cam.modo=Conf.cam;this.cam.altura=Conf.alt;this.cam.zoom=Conf.zoom;this.cam.yp=null;this.cam.corta=true;this.luzCfg&&this.luz.sonda(true);Entrada.limpa();Entrada.ativo=true;if(!o.demo)Tela.jogo(P,o);Som.ambiente('jogo');
    this.demo=!!o.demo;this.escuro=1;this.escAlvo=0;if(o.treino)return Treino.inicia(P,o);
    if(o.semAbertura){P.comeca();return P}
    const e=P.ctrl||P.T[0].j[9];this.cam.toca([PLANOS.voo(5),PLANOS.fila(P,0,4.4),PLANOS.fila(P,1,4.4),PLANOS.rosto(e,3.2,1,2.1)],()=>{if(P.fase==='pre')P.comeca();Tela.abertura?.(false)});Tela.abertura?.(true,o);return P;
  },
  // escurece, executa e clareia
  corte(f,t=.22){if(this.cortando)return;this.cortando=true;this.escAlvo=1;this.escV=1/t;setTimeout(()=>{f();this.escAlvo=0;this.cortando=false},t*1000+30)},
  pausa(v){if(this.estado!=='jogo'||!this.P)return;v=v??!this.pausado;if(v===this.pausado)return;this.pausado=v;Entrada.limpa();Entrada.ativo=!v;Tela.pausa?.(v);Som.abafa?.(v)},
  sai(){this.P=null;this.palco.rep=null;this.pausado=false;Entrada.ativo=false;this.menu();Tela.menu?.()},
  evento(k,d){
    const P=this.P,cam=this.cam;if(!P)return;if(this.cfg.demo){if(k==='golFim')return void P.depoisDoGol();if(k==='intervalo'||k==='fim')return void setTimeout(()=>{if(this.P===P){if(P.tempo<2)P.segundoTempo();else{P.tempo=1;P.rel=P.acr=0;P.saida(0)}cam.corta=true}},1200)}Som.evento(k,d,P);if(P.treino)return Treino.evento(k,d,P);if(!this.cfg.demo)Tela.evento(k,d,P);
    if(k==='gol'){this.tor.reage('gol',d.t);this.festaT=6;U.gol.value=1;cam.trem=1;const j=P.festa.j;cam.toca([PLANOS.festa(j,6.3,j.z>0?-1:1)],()=>{});Entrada.vibra(1,500)}
    else if(k==='golFim'){if(Tela.semReplay)this.fimReplay();else this.replayGol()}
    else if(k==='corta'){this.escAlvo=1;this.escV=4;setTimeout(()=>{this.escAlvo=0;cam.corta=true;cam.yp=null},340)}
    else if(k==='chute'){if(d.f>18)cam.trem=Math.max(cam.trem,.25);Entrada.vibra(.5,120)}
    else if(k==='rede'){const s=P.b.p.x>0?1:0;U.rede[s].value.set(Math.abs(d.x),d.y,d.z,lim(d.I*.05,.05,.7))}
    else if(k==='redeFora'){const s=P.b.p.x>0?1:0;U.rede[s].value.set(Math.abs(d.x),d.y,d.z,.12)}
    else if(k==='trave'){cam.trem=.6;this.tor.reage('quase',P.ultimo?P.ultimo.t:0)}
    else if(k==='defesa'){this.tor.reage('defesa',d.j.t);if(d.V>17)cam.trem=.35}
    else if(k==='fora'&&d.perto)this.tor.reage('quase',d.j.t);
    else if(k==='penGol')this.tor.reage('gol',d.t);
    else if(k==='penErro')this.tor.reage('defesa',1-d.t);
    else if(k==='subst')this.palco.troca(d.j);
    else if(k==='intervalo'||k==='fim'){const fim=k==='fim';if(fim)this.tor.reage(P.T[0].gols>=P.T[1].gols?'gol':'quase',0);setTimeout(()=>{if(this.P===P)this.corte(()=>{if(this.P!==P)return;Tela.painel(P,fim);const gira=()=>{if(this.P===P&&Tela.atual)this.cam.toca([PLANOS.orbita(16,Math.random()*6)],gira)};gira()})},fim?2600:1500)}
    else if(k==='empate')setTimeout(()=>this.corte(()=>{if(this.P===P){P.abreDisputa();this.cam.corta=true;this.cam.yp=null}}),2400);
  },
  replayGol(){
    const P=this.P,pal=this.palco,g=P.golInfo,s=P.b.p.x>0?1:-1,b=pal.bola,j=(g&&g.j)||P.ultimo;this.corte(()=>{if(this.P!==P)return;const antes=Math.max(0,P.tf-.9),d1=pal.tocaReplay(4.2,antes,.8);if(!d1)return this.fimReplay();const al=()=>b.p,q=j&&j.t===g.t&&!g.contra?{get x(){return pal.at[j.id].x},get z(){return pal.at[j.id].z}}:null;const A=Math.random()<.5&&q?PLANOS.tras(al,q,s,d1):PLANOS.tele(al,-s,d1),B=PLANOS.gol(al,s,4.6);const fb=B.f;let foi=false;B.f=(u,t,dt)=>{if(!foi){foi=true;pal.tocaReplay(2.0,antes,.44)}return fb(u,t,dt)};
      Tela.replay?.(true,g);this.cam.toca([A,B],()=>{pal.acabaReplay();Tela.replay?.(false);this.fimReplay()})})},
  fimReplay(){const P=this.P;if(!P||P.fase!=='gol')return;this.corte(()=>{if(this.P!==P||P.fase!=='gol')return;this.palco.acabaReplay();P.depoisDoGol();this.cam.para();this.cam.corta=true})},
  // ---------- laço ----------
  quadro(agora,parado){
    let dt=lim((agora-(this.ant||agora))/1000,0,.1);this.ant=agora;if(parado)dt=.016;this.mede(dt);const cam=this.cam,pal=this.palco;let P=this.P;
    const ctl=Entrada.le(dt);if(this.estado!=='jogo'||this.pausado||Tela.atual||Tela.dlg)Tela.nav(dt);
    if(this.estado==='menu')this.modeloPasso(dt);
    else if(this.estado==='camada')this.camadaPasso?.(dt);
    else if(this.estado==='jogo'&&P){
      if(ctl.ap.pausa&&!this.pausado)this.pausa(true);else if(ctl.ap.pausa)this.pausa(false);
      if(!this.pausado){
        if(cam.cena){if(ctl.ap.passe||ctl.ap.chute||ctl.ap.drible||this.pula){this.pula=false;if(pal.rep){pal.acabaReplay();cam.cena.fim=null;cam.cena=null;Tela.replay?.(false);this.fimReplay()}else if(P.fase==='pre')this.corte(()=>cam.para());else if(P.fase==='gol'&&P.tf>1.5&&!P.golFim){P.golFim=true;this.fimReplay()}}ctl.ap={};ctl.sol={};ctl.x=ctl.y=0}
        if(ctl.ap.camera){const l=Object.keys(CAMERAS);Conf.cam=cam.modo=l[(l.indexOf(cam.modo)+1)%l.length];cam.corta=true;cam.yp=null;gravaConf();Tela.aviso?.('Câmera: '+CAMERAS[cam.modo])}
        const [wx,wz]=cam.mundo(ctl.x,ctl.y);if(P.humano>=0)P.ctl={x:wx,z:wz,corre:ctl.corre,ap:ctl.ap,seg:ctl.seg,sol:ctl.sol};
        if(!pal.rep&&!this.travado){const n=Math.max(1,Math.ceil(dt/.0185)),h=dt/n;for(let i=0;i<n;i++){P.passo(h);if(this.P!==P)return;if(i===0&&P.ctl){P.ctl.ap={};P.ctl.sol={}}}if(P.treino)Treino.passo(P,dt)}
        cam.passo(dt,P);if(P.festa){P.festa.cx=cam.p.x;P.festa.cz=cam.p.z}pal.quadro(dt,cam);const T=P.tensao||0,q=P.posseDe();this.tor.alvo=[.12+(q===0?T*.42:T*.08),.1+(q===1?T*.36:T*.05)];
      }
      if(!this.demo)Tela.hud(dt,P,cam);
    }
    this.ambiente(this.pausado?dt*.2:dt);this.pinta();
  },
  ambiente(dt){
    U.t.value=(U.t.value+dt)%3600;this.ledT+=dt;const k=this.ledT/7;U.led.value=Math.floor(k)+passo(.9,1,k%1);U.gol.value=amort(U.gol.value,this.festaT>0?1:0,this.festaT>0?6:1.2,dt);this.festaT=Math.max(0,this.festaT-dt);U.festa.value=U.gol.value*(.6+.4*Math.sin(U.t.value*9));this.tor.passo(dt);for(const r of U.rede)r.value.w*=Math.exp(-3.2*dt);
    this.escuro+=lim(this.escAlvo-this.escuro,-dt*3.2,dt*(this.escV||4));this.telT-=dt;if(this.telT<=0){this.telT=.5;this.telao()}Som.passo?.(dt,this.P,this);
  },
  pinta(){
    const cam=this.cam,C=this.C,pos=this.pos,D=cam.p.distanceTo(cam.a),F=U.foco.value,k=lim(cam.foco/Math.max(.1,D),0,1.4);F.set(lerp(cam.p.x,cam.a.x,k),0,lerp(cam.p.z,cam.a.z,k));const L=this.luz;L.alcance=cam.alcance;const r=cam.foco<16?6.2:cam.foco<30?12:24;if(r!==this.rG){this.rG=r;this.campo.grama(...Q.grama,r)}
    const px=2*Math.tan(C.fov*PI/360)/this.H;U.pix.value=px;uPix.value=px*.5;if(U.chaveDir){U.chaveDir.value.set(...L.h.dir);U.contraDir.value.set(-L.h.dir[0]*1.05,L.h.dir[1]*.92,-L.h.dir[2]*1.1)}L.passo(1/60);
    // com um painel aberto, desloca o quadro para o lado livre
    const vw=innerWidth,vh=innerHeight,vo=(this.estado==='jogo'||this.foco==='estadio')&&Tela.atual&&vw/vh>.9&&vw>760?-Math.round(this.desl*vw/2):0,lv=vw/vh<.9&&Tela.atual?this.livre:1;this._lv=Math.abs((this._lv??lv)-lv)<.004?lv:lerp(this._lv,lv,.14);
    const vy=Math.round((.5-this._lv/2)*vh),vk=vo+'x'+vy+'x'+vw+'x'+vh;if(vk!==this._vo){this._vo=vk;if(vo||vy)C.setViewOffset(vw,vh,vo,vy,vw,vh);else C.clearViewOffset()}
    const fx=this.semFx?0:1;pos.ao.value=pos.vinheta.value=fx;pos.foco.value=cam.foco;pos.abertura.value=Math.max(.01,cam.ab*Conf.bokeh*this.H/540*fx);pos.folga.value=cam.folga;pos.grao.value=Conf.grao*fx;pos.bloom.value=Conf.bloom*fx;pos.cor.value=Conf.cor*fx;pos.fade.value=this.escuro;pos.render();
  },
  // resolução dinâmica: segura a fluidez antes de cortar efeitos
  mede(dt){const m=this.med;if(document.hidden||dt>=.1&&m.length<3)return;m.push(dt);if(m.length<50)return;const s=[...m].sort((a,b)=>a-b),q=s[s.length*.6|0];this.med=[];this.fps=1/q;if(NC.fixo||this.estado==='carga')return;let d=this.din;if(q>.0245)d-=.1;else if(q<.0172&&d<1)d+=.05;d=lim(d,.5,1);if(Math.abs(d-this.din)>.01){this.din=d;this.tamanho()}else if(q>.034&&d<=.5&&Conf.qual==='auto'){const o=['ultra','alta','media','baixa'],i=o.indexOf(this.nivel);if(i<3){this.qualidade(o[i+1])}}},
  telao(){
    const t=this.est.telao,g=t.g,P=this.P,w=768,h=320;g.fillStyle='#070b16';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
    if(P&&!P.treino){const [a,b]=P.T,go=this.festaT>0&&P.golInfo;if(go){const c=P.T[P.golInfo.t].c;g.fillStyle=c.c1;g.fillRect(0,0,w,h);g.fillStyle=lumCor(c.c1)>.6?'#14151a':'#ffffff';g.font='800 210px '+FONTE_T;g.fillText('GOL',w/2,h/2+14);}
      else{desenhaEscudo(g,a.c.marca,118,138,176);desenhaEscudo(g,b.c.marca,650,138,176);g.fillStyle='#f4f5f2';g.font='800 170px '+FONTE_T;g.fillText(a.gols+' - '+b.gols,w/2,140);const [m,e]=P.relogio;g.font='600 62px '+FONTE_T;g.fillStyle='#ffd400';g.fillText(String(Math.floor(m)).padStart(2,'0')+"'"+(e?' +'+e:''),w/2,262);g.fillStyle='#f4f5f2';g.fillText(a.c.sigla,118,270);g.fillText(b.c.sigla,650,270)}}
    else{const c=this.clubeM||Clube(Conf.time);desenhaEscudo(g,marcaDe(c),150,160,240);g.fillStyle='#f4f5f2';g.textAlign='left';g.font='800 84px '+FONTE_T;g.fillText(c.curto,300,130,440);g.font='600 44px '+FONTE_T;g.fillStyle='#c9ced8';g.fillText(c.estadio,300,204,440)}t.needsUpdate=true;
  }
};
