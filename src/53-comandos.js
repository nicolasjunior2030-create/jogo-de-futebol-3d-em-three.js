// CAMADA 7e: comandos de quem joga — teclado, controle e toque viram ações do jogador controlado.
const ACOES=['passe','chute','cruza','enfia','drible','troca'];
Object.assign(Partida.prototype,{
  dirCtl(j){const c=this.ctl,m=Math.hypot(c.x,c.z);return m>.25?[c.x/m,c.z/m,m]:[Math.sin(j.yaw),Math.cos(j.yaw),0]},
  comanda(dt){
    const c=this.ctl;let j=this.ctrl;this.pede=Math.max(0,this.pede-dt);this.sai=c.seg.enfia>0&&!(this.dono&&this.dono.t===this.humano)?1:0;const T=this.T[this.humano];T.pressa=Math.max(0,T.pressa-dt);
    if(j&&j.fora||!j)j=this.ctrl=T.j.find(o=>!o.fora&&o.i>0);const f=this.fase;
    if(f==='cobranca'){this.comandaCob(j,dt);return}if(f!=='jogo'){this.carga=null;return}
    if(this.soEu<0)this.trocaAutomatica(c,T);j=this.ctrl;
    const m=Math.min(1,Math.hypot(c.x,c.z)),tem=this.dono===j,[dx,dz]=this.dirCtl(j);
    // correr / andar
    if(!(j.ac&&(j.ac.trava))&&this.maos!==j){const v=this.vmax(j,c.corre&&j.gas>.03)*(c.corre?1:.35+.65*m)*(m>.12?1:0);j.qx=dx*v;j.qz=dz*v;
      // recebe o passe sem precisar de comando
      if(m<.15&&!this.dono&&!this.maos&&this.passe&&this.passe.para===j&&j.int&&j.recebe>0)this.vai(j,j.int.t<3?j.int.x:j.pra.x,j.int.t<3?j.int.z:j.pra.z,true,.12);
      else if(!this.dono&&!this.maos&&this.passe&&this.passe.para===j&&j.int&&j.int.t<2.2&&m>.15){const e=Math.hypot(j.int.x-j.x,j.int.z-j.z)||1,vx=(j.int.x-j.x)/e,vz=(j.int.z-j.z)/e;if(vx*dx+vz*dz>.1){const V=Math.hypot(j.qx,j.qz);j.qx=lerp(j.qx,vx*V,.6);j.qz=lerp(j.qz,vz*V,.6)}}
      if(!tem&&this.dono&&this.dono.t!==j.t&&dist(j,this.dono)<4&&!c.corre)j.olha=Math.atan2(this.b.p.x-j.x,this.b.p.z-j.z)}
    if(this.maos===j){this.comandaGoleiro(j,dx,dz);return}
    const nossa=this.posseDe()===this.humano;
    if(tem||nossa&&this.passe&&this.passe.para===j||!this.dono&&!this.maos&&j.int&&j.int.t<.8){
      // ataque: segurar carrega a força; soltar executa
      for(const a of['passe','chute','cruza','enfia']){if(c.ap[a])this.carga={a,h:0};if(this.carga&&this.carga.a===a){this.carga.h=Math.min(1,c.seg[a]/.85);if(c.sol[a]||c.seg[a]>=.85){const h=c.sol[a]?Math.min(1,c.sol[a]/.85):1;this.carga=null;c.seg[a]=0;if(tem)this.acaoHumana(j,a,h,dx,dz);else{if((a==='chute'||a==='passe'||a==='cruza')&&this.bolaAlta(j,dt,a==='chute'?'gol':a==='passe'?'passe':'afasta'))continue;j.pre={tipo:a,h,dx,dz,v:this.tTot}}}}}
      if(c.ap.drible&&tem)this.dribla(j,dx*Math.cos(j.yaw)-dz*Math.sin(j.yaw)>0?1:-1);
    }else{
      this.carga=null;if(nossa&&this.dono){if(c.ap.passe)this.pede=1.2}
      else{ // defesa
        const D=this.dono;if(c.ap.chute){const v=D||{x:this.b.p.x,z:this.b.p.z,vx:this.b.v.x,vz:this.b.v.z};let a=Math.atan2(dx,dz);const b=Math.atan2(v.x+v.vx*.32-j.x,v.z+v.vz*.32-j.z);if(Math.hypot(v.x-j.x,v.z-j.z)<5.5&&Math.abs(angDif(a,b))<1.1)a=b;this.carrinho(j,a)}
        if(c.ap.passe&&D&&Math.hypot(this.b.p.x-j.x,this.b.p.z-j.z)<1.9)this.desarme(j);
        if(c.seg.passe>.12&&D&&!j.ac){const L=dist(j,D),g=-this.T[j.t].dir*CAMPO.mx,hx=g-D.x,hz=-D.z,h=Math.hypot(hx,hz)||1,k=L>3?1.3:.1;this.vai(j,D.x+D.vx*.3+hx/h*k,D.z+D.vz*.3+hz/h*k,c.corre||L>5,.12);j.olha=Math.atan2(this.b.p.x-j.x,this.b.p.z-j.z);if(L<1.35&&j.des<=0)this.desarme(j)}
        if(c.seg.cruza>0)T.pressa=.3;
      }}
  },
  trocaAutomatica(c,T){
    const j=this.ctrl,D=this.dono,nossa=D&&D.t===this.humano;if(nossa){if(D!==j&&D.i>0){this.ctrl=D;this.ev('troca',{j:D})}return}
    if(this.maos)return;const cand=T.j.filter(o=>!o.fora&&o.i>0&&o.stun<.5).sort((a,b)=>a.tI-b.tI);if(!cand.length)return;
    if(c.ap.troca){const n=cand[0]===j?cand[1]:cand[0];if(n){this.ctrl=n;this.travaT=1.2;this.ev('troca',{j:n})}return}
    this.travaT=Math.max(0,(this.travaT||0)-1/60);if(!this.trocaAuto||this.travaT>0||this.passe&&this.passe.para===j)return;
    if(j.i===0||cand[0]!==j&&(j.tI??9)-cand[0].tI>(D?1.15:.55)){this.ctrl=cand[0];this.travaT=.8;this.ev('troca',{j:cand[0]})}
  },
  acaoHumana(j,a,h,dx,dz){
    if(j.ac)return;const T=this.T[j.t],d=T.dir;
    if(a==='chute'){const g=d*CAMPO.mx,D=Math.hypot(g-j.x,j.z),lado=this.ctl.z||dz*.6;const go=this.T[1-j.t].j[0];let tz=Math.abs(this.ctl.z)>.2?lim(lado*4.1,-3.3,3.3):(go&&!go.fora&&go.z>0?-1:1)*2.4;this.chuta(j,'chute',h>.62||D>21?'bomba':'chute',{tipo:'chute',f:Math.max(.16,h),tz,curva:Math.sign(tz-j.z*.3)*(h<.55?.9:.35)*-d},Math.atan2(g-j.x,tz-j.z),h>.62?.19:.15);return}
    if(a==='passe'){const o=this.alvoPasse(j,dx,dz,h>.22?h:0,'rasteiro');this.chuta(j,'passe','passe',{tipo:'rasteiro',o,f:h,dx,dz},o?Math.atan2(o.x-j.x,o.z-j.z):Math.atan2(dx,dz),.12);return}
    if(a==='enfia'){const o=this.alvoPasse(j,dx,dz,h>.22?h:0,'enfia'),e=o&&this.testaEnfia(j,o,Math.abs(dz)>.35?Math.sign(dz)*Math.abs(dz):0);if(o){o.corr=1.8;o.corrT=this.tTot}this.chuta(j,'passe','passe',{tipo:o?'enfia':'rasteiro',o,f:h,dx,dz,lx:lerp(d,dx,.55),lz:dz*.6,...(e&&e.s>-.25?{px:e.px,pz:e.pz}:{})},o?Math.atan2(o.x+d*5-j.x,o.z-j.z):Math.atan2(dx,dz),.13);return}
    const X=j.x*d,cr=Math.abs(j.z)>13&&X>25;let o=this.alvoPasse(j,dx,dz,Math.max(.2,h),'cruza');if(cr){const al=T.j.filter(o=>o!==j&&!o.fora&&o.x*d>34&&Math.abs(o.z)<13).sort((a,b)=>Math.abs(Math.abs(a.z-j.z)-lerp(12,34,h))-Math.abs(Math.abs(b.z-j.z)-lerp(12,34,h)));if(al[0])o=al[0]}
    this.chuta(j,'passe','chute',{tipo:cr?'cruza':'lanca',o,f:h,dx,dz,alt:cr?2.05:1.6,curva:cr?Math.sign(j.z)*d*.5:0,...(cr&&o?{px:lim(o.x+o.vx*.6+d*.8,-49.5,49.5),pz:o.z*.85}:{})},o?Math.atan2(o.x-j.x,o.z-j.z):Math.atan2(dx,dz),.17);
  },
  comandaGoleiro(g,dx,dz){const c=this.ctl;g.qx=g.qz=0;if(g.tm<.35)return;if(c.sol.passe){const o=this.alvoPasse(g,dx,dz,Math.min(1,c.sol.passe/.85),'rasteiro');this.lancaMao(g,{tipo:o&&dist(o,g)>20?'lanca':'rasteiro',o,dx,dz,f:.4,alt:.6})}else if(c.sol.chute||c.sol.cruza||c.sol.enfia){const h=Math.min(1,(c.sol.chute||c.sol.cruza||c.sol.enfia)/.85),o=this.alvoPasse(g,dx,dz,Math.max(.6,h),'cruza');this.balao(g,{tipo:'lanca',o,dx,dz,f:Math.max(.5,h),alt:1.9})}},
  // bola parada: direcional mira, botões cobram
  comandaCob(j,dt){
    const c=this.ctl,q=this.cob;if(!q||q.vai||q.indo)return;const meu=q.t===this.humano&&q.j===j;
    if(!meu){if(q.tipo==='penalti'&&q.t!==this.humano){const g=this.T[this.humano].j[0],m=c.z;if(Math.abs(m)>.4)g.lado=Math.sign(-m*this.T[g.t].dir)}else if(j.i>0){const [dx,dz]=this.dirCtl(j),m=Math.hypot(c.x,c.z);if(m>.2&&Math.hypot(j.x+dx-q.x,j.z+dz-q.z)>9.2){const v=this.vmax(j,c.corre);j.qx=dx*v;j.qz=dz*v}}return}
    const d=this.T[j.t].dir,m=Math.hypot(c.x,c.z),M=this.mira;if(q.tipo==='penalti'){M.z=lim(M.z+c.z*dt*6.5,-3.5,3.5);M.a=Math.atan2(d*CAMPO.mx-q.x,M.z-q.z)}else if(m>.3)M.a+=angDif(M.a,Math.atan2(c.x,c.z))*(1-Math.exp(-(q.tipo==='falta'||q.tipo==='escanteio'?1.7:5)*dt));
    j.olha=M.a;const dx=Math.sin(M.a),dz=Math.cos(M.a);
    for(const a of['passe','chute','cruza','enfia']){if(c.ap[a])this.carga={a,h:0};if(!this.carga||this.carga.a!==a)continue;this.carga.h=Math.min(1,c.seg[a]/.85);if(!(c.sol[a]||c.seg[a]>=.85))continue;const h=c.sol[a]?Math.min(1,c.sol[a]/.85):1;this.carga=null;c.seg[a]=0;
      if(q.tipo==='lateral'){const o=this.alvoPasse(j,dx,dz,a==='passe'?0:Math.max(.3,h*.6),'rasteiro');this.lateral(j,{o,dx,dz});return}
      if(q.tipo==='penalti'){this.executaCob({tipo:'chute',f:Math.max(.2,h),tz:M.z,curva:0},'chute');return}
      if(a==='chute'&&q.tipo!=='saida'&&q.tipo!=='tiro'){const g=d*CAMPO.mx,tz=q.z+Math.tan(Math.atan2(dz,dx*d))*(g-q.x)*d;this.executaCob({tipo:'chute',f:Math.max(.3,h),tz:lim(tz,-9,9),curva:Math.sign(q.z||1)*d*1.1,falta:q.tipo==='falta'},'chute');return}
      const o=this.alvoPasse(j,dx,dz,h>.2?h:0,a==='passe'?'rasteiro':'cruza'),rep=q.tipo==='tiro'||q.tipo==='escanteio';if(a==='passe'||q.tipo==='saida')this.executaCob({tipo:'rasteiro',o:o||q.o,dx,dz,f:h,reposicao:rep},'passe');
      else this.executaCob({tipo:q.tipo==='tiro'?'lanca':'cruza',o:q.tipo==='escanteio'?null:o,dx,dz,f:Math.max(.3,h),alt:2.05,curva:q.tipo==='escanteio'?Math.sign(q.z)*d*.5:0,reposicao:rep},q.tipo==='tiro'?'bomba':'chute');return}
  }
});
