// CAMADA 7d: inteligência — posicionamento, marcação, infiltrações, decisão com a bola e goleiros.
Object.assign(Partida.prototype,{
  livre(o){let m=12;for(const q of this.T[1-o.t].j)if(!q.fora){const d=dist(o,q);if(d<m)m=d}return m},
  // posição tática de cada um conforme a bola e quem tem a posse
  casa(j,tp){
    const T=this.T[j.t],d=T.dir,bx=this.b.p.x*d,bz=this.b.p.z*d,pos=tp===j.t,f=j.f;if(j.i===0){const D=lim((bx+52)/104,0,1);return[d*(-50.6+D*9),d*bz*.08]}
    const of=T.c.mental||0,c=bx*.6+(pos?8:-7)+of*3,fund=pos?27:19;let x=c+f[1]*fund,z=f[2]*(pos?27:20)+bz*(pos?.22:.44);
    if(DEFENSORES.has(f[0]))x=lim(x,-44.5,pos?12:3);else if(ATACANTES.has(f[0]))x=lim(x,pos?-20:-33,46);else x=lim(x,-40,34);return[x*d,lim(z,-32.5,32.5)*d];
  },
  intercepta(j){
    const F=Futuro,v=this.vmax(j,true)*.96,alt=j.i===0?2.1:1.05;for(let k=1;k<F.n;k++){if(F.y[k]>alt||Math.abs(F.x[k])>53.5||Math.abs(F.z[k])>35.5)continue;const dx=F.x[k]-j.x,dz=F.z[k]-j.z,n=(Math.hypot(dx-j.vx*.18,dz-j.vz*.18)-.45)/v+.1+(j.stun||0);if(n<=k*F.dt)return{t:k*F.dt,x:F.x[k],z:F.z[k],y:F.y[k]}}
    const e=F.n-1;return{t:4+Math.hypot(F.x[e]-j.x,F.z[e]-j.z)/v,x:F.x[e],z:F.z[e],y:0};
  },
  pensa(dt){
    const b=this.b,f=this.fase;
    if(f!=='jogo'){if(f==='cobranca'||f==='fora')for(const j of this.J){if(this.cob&&this.cob.j===j&&this.cob.vai)continue;if(f==='fora'){j.qx*=1-2.5*dt;j.qz*=1-2.5*dt}else{j.qx=j.qz=0;if(!(this.cob&&this.cob.j===j))j.olha=Math.atan2(b.p.x-j.x,b.p.z-j.z);else if(this.cob&&!this.cob.vai&&j.t===this.humano&&this.mira)j.olha=this.mira.a}if(f==='cobranca'&&j.i===0)this.goleiro(j,dt)}return}
    const tp=this.posseDe(),D=this.dono;
    for(const T of this.T){let a=null,c=null;for(const j of T.j){if(j.fora)continue;j.int=D?null:this.intercepta(j);if(j.i===0||j.stun>.6)continue;const t=D?dist(j,D)/8+(((D.x-j.x)*this.T[D.t].dir>0)?.35:0):j.int.t;j.tI=t;if(!a||t<a.tI){c=a;a=j}else if(!c||t<c.tI)c=j}T.cac=a;T.cac2=c;T.mt=(T.mt||0)-dt;if(tp!==T.t&&T.mt<=0){T.mt=.3;this.marcacao(T)}}
    for(const j of this.J){
      if(j.fora||j.ac&&(j.ac.trava||j.ac.bola))continue;if(j.i===0){if(!(j===this.ctrl&&this.maos===j))this.goleiro(j,dt);continue}
      if(j===this.ctrl&&this.humano===j.t)continue;
      if(D===j)this.comBola(j,dt);else if(tp===j.t||tp<0)this.ataca(j,dt);else this.defende(j,dt);
    }
  },
  // cada adversário perigoso ganha um marcador
  marcacao(T){
    for(const j of T.j)j.marca=null;const d=T.dir,L=this.T[1-T.t].j.filter(o=>!o.fora&&o.i>0&&o!==this.dono).sort((a,b)=>a.x*d-b.x*d);const livres=T.j.filter(j=>!j.fora&&j.i>0&&j!==T.cac);
    for(const o of L){if(o.x*d>12)break;let m=null,mel=15;for(const j of livres){if(j.marca)continue;const [hx,hz]=this.casa(j,1-T.t),c=Math.hypot(hx-o.x,hz-o.z)*.6+dist(j,o)*.4+(DEFENSORES.has(j.f[0])?0:2.5);if(c<mel){mel=c;m=j}}if(m)m.marca=o}
  },
  defende(j,dt){
    const T=this.T[j.t],d=T.dir,b=this.b.p,D=this.dono,gx=-d*CAMPO.mx,nosso=j.t===this.humano,ajuda=nosso&&this.ctrl&&!this.ctrl.fora&&this.ctrl.i>0;
    if(!D&&!this.maos&&j===T.cac){const P=this.passe,re=.2+(1-j.A.def/100)*.5+(nosso?.04:DIFIC[this.dif].rea*.7);if(P&&P.T0&&P.de.t!==j.t&&this.tTot-P.T0<re){j.qx*=1-dt;j.qz*=1-dt;return}if(this.bolaAlta(j,dt))return;const I=j.int;this.vai(j,I.x,I.z,true,.12);return}
    const cac=ajuda?(T.cac===this.ctrl?T.cac2:T.cac):T.cac,L=dist(j,b),perto=Math.hypot(b.x-gx,b.z)<30;
    if(D&&j===cac&&(L<26||perto)){
      const pres=ajuda?(T.pressa>0||Math.hypot(D.x-gx,D.z)<21):true,hx=gx-D.x,hz=-D.z*.8,h=Math.hypot(hx,hz)||1,k=pres?(L>3.2?1.5:.1):3.4,tx=D.x+D.vx*.32+hx/h*k,tz=D.z+D.vz*.32+hz/h*k,e=this.vai(j,tx,tz,L>3.5||Math.hypot(D.vx,D.vz)>5,.15);
      if(L<4.5)j.olha=Math.atan2(b.x-j.x,b.z-j.z);void e;
      if(!nosso&&pres&&L>1.2&&L<2.3&&Math.random()<dt*.2*DIFIC[this.dif].pres&&Math.hypot(j.vx,j.vz)>4&&!this.naArea(j.t,D.x,D.z))this.carrinho(j,Math.atan2(D.x+D.vx*.3-j.x,D.z+D.vz*.3-j.z));return}
    let [x,z]=this.casa(j,1-j.t);const o=j.marca;
    if(j===T.cac2&&D&&L<24&&!ajuda){const hx=gx-D.x,hz=-D.z,h=Math.hypot(hx,hz)||1;x=D.x+hx/h*6;z=D.z+hz/h*6}
    else if(o&&!(o.corr>0&&this.tTot-(o.corrT||0)<.3+(1-j.A.def/100)*1.1+(nosso?.05:DIFIC[this.dif].rea))){const hx=gx-o.x,hz=-o.z,h=Math.hypot(hx,hz)||1,dg=Math.hypot(o.x-gx,o.z),fr=passo(20,42,dg),k=lerp(1.2,3.4,fr)+Math.min(3,L*.06),w=DEFENSORES.has(j.f[0])?lerp(.86,.6,fr):lerp(.66,.32,fr);x=lerp(x,o.x+hx/h*k,w);z=lerp(z,o.z+hz/h*k,w)}
    const e=Math.hypot(x-j.x,z-j.z);this.vai(j,x,z,e>6.5||e>3&&perto,.6);if(e<5)j.olha=Math.atan2(b.x-j.x,b.z-j.z);
  },
  ataca(j,dt){
    const T=this.T[j.t],d=T.dir,b=this.b.p,D=this.dono,P=this.passe;
    if(!D&&!this.maos){const meu=P&&P.para===j&&j.recebe>0;if(meu||(!P||P.de.t!==j.t||!P.para||P.para.fora)&&j===T.cac||P&&P.para&&P.para!==j&&P.de.t===j.t&&j===T.cac&&j.int.t<(P.para.int?.t??9)-.9){if(this.bolaAlta(j,dt))return;const I=j.int;let x=I.x,z=I.z;if(meu&&I.t>3&&j.pra){x=j.pra.x;z=j.pra.z}this.vai(j,x,z,true,.12);return}}
    const l=this.linhaImp(j.t),papel=j.f[0];let [x,z]=this.casa(j,j.t),corre=false;const c=D&&D.t===j.t?D:null;
    if(c){
      const cx=c.x*d,L=dist(j,c);
      if(ATACANTES.has(papel)||papel==='AD'||papel==='AE'||papel==='LD'||papel==='LE'){
        if(j.corr<=0&&!j.ac&&j.gas>.3&&Math.random()<dt*(ATACANTES.has(papel)?.55:.16)&&l<45&&j.x*d>l-13&&cx>-32&&L<40){j.corr=acaso(1.2,2);j.corrT=this.tTot}}
      if(j.corr>0){x=d*Math.min(49,l+(this.passe||j.corr<.5?12:Math.min(1.5,(1.6-j.corr)*3)));z=lerp(j.z,j.z*.55,.5);corre=true}
      else x=d*Math.min(x*d,l-.5);
      // cruzamento: ocupa a área
      if(Math.abs(c.z)>15&&cx>27){const s=Math.sign(c.z),k={ATA:[46.5,s*1.8],PD:[44.8,-s*4.4],PE:[44.8,-s*4.4],MEI:[40.5,0],MD:[43.5,-s*5.5],ME:[43.5,-s*5.5],MC:[36.5,-s*3]}[papel];if(k&&L>9&&Math.sign(z*d)*0===0){x=d*Math.min(k[0],Math.max(l-.3,cx-1));z=k[1]+(j.id%3-1)*1.4;corre=true}}
      // procura um espaço melhor em volta da posição
      j.dt_-=dt;if(j.dt_<=0){j.dt_=acaso(.45,.8);let m=-9;for(let k=0;k<6;k++){const ox=k?acaso(-6,6):0,oz=k?acaso(-6,6):0,px=x+ox,pz=lim(z+oz,-33,33);let lv=9;for(const o of this.T[1-j.t].j)if(!o.fora)lv=Math.min(lv,Math.hypot(o.x-px,o.z-pz));const s=lv*.35+this.livreLinha(j.t,c.x,c.z,px,pz)*.5-Math.hypot(ox,oz)*.12-Math.max(0,8-Math.hypot(px-c.x,pz-c.z))*.3;if(s>m){m=s;j.off=[ox,oz]}}}
      if(j.off&&j.corr<=0){x+=j.off[0];z+=j.off[1];x=d*Math.min(x*d,l-.4)}
    }
    const e=Math.hypot(x-j.x,z-j.z);this.vai(j,x,lim(z,-33,33),corre||e>9||e>5&&this.b.p.x*d>15,.7);if(e<3.5)j.olha=Math.atan2(b.x-j.x,b.z-j.z);
  },
  // disputa pelo alto: escolhe a hora do salto
  bolaAlta(j,dt,quer){
    if(j.ac||this.dono||this.maos||j.i===0)return false;const F=Futuro,c=Anim.c.cabeca,hc=c.toque[1]*j.at.esc,hum=j===this.ctrl&&j.t===this.humano;let k0=-1;
    for(let k=2;k<26;k++)if(F.y[k]<hc+.12&&F.y[k-1]>=F.y[k]-.02&&F.y[k]>hc-.45){k0=k;break}if(k0<0)return false;const t=k0*F.dt,x=F.x[k0],z=F.z[k0],d=this.T[j.t].dir,L=Math.hypot(x-j.x-j.vx*t*.4,z-j.z-j.vz*t*.4);if(L>1.1+5.6*t)return false;
    const g=Math.hypot(d*CAMPO.mx-x,z),mg=Math.hypot(-d*CAMPO.mx-x,z);let q=quer;if(!q){if(hum)return false;if(g<15&&Math.abs(z)<11)q='gol';else if(mg<26)q='afasta';else if(this.livre(j)<2.4||Math.random()<.5)q='passe';else return false}
    if(t>.44){const s=Math.min(this.vmax(j,true),Math.hypot(x-j.x,z-j.z)/Math.max(.05,t-.1)),a=Math.atan2(x-j.x,z-j.z);if(Math.hypot(x-j.x,z-j.z)>.3){j.qx=Math.sin(a)*s;j.qz=Math.cos(a)*s}else j.qx=j.qz=0;return true}
    if(L>.5+3.6*t)return false;let yaw,o=null,tz;if(q==='gol'){tz=acaso(-3.1,3.1);yaw=Math.atan2(d*CAMPO.mx-x,tz-z)}else if(q==='passe'){o=this.T[j.t].j.filter(o=>o!==j&&!o.fora&&o.i>0&&dist(o,j)<19).sort((a,b)=>(this.livre(b)+(b.x-a.x)*d*.15)-(this.livre(a)))[0];if(!o)q='afasta'}if(q!=='gol')yaw=o?Math.atan2(o.x-x,o.z-z):Math.atan2(d,0);
    const s=lim(L/Math.max(.12,t),0,6);j.vx=(x-j.x)/Math.max(.2,t)*.9;j.vz=(z-j.z)/Math.max(.2,t)*.9;const vv=Math.hypot(j.vx,j.vz);if(vv>6.4){j.vx*=6.4/vv;j.vz*=6.4/vv}void s;
    j.ac={tipo:'cabeca',t:0,ev:t,dur:t+.42,feito:false,quer:q,o,tz,yaw,trava:true,freio:.6};j.at.acao('cabeca',{de:Math.max(0,c.ev-t),entrada:.08,ate:c.ev+.36,saida:.2});return true;
  },
  // melhor ponto para lançar 'o' nas costas da defesa: folga de tempo sobre zagueiros e goleiro
  testaEnfia(j,o,vies=0){
    const d=this.T[j.t].dir,b=this.b.p,m=this.molhado();let r=null;for(const q of[6,9,12.5,16.5])for(const lz of[-.42,0,.42]){const x=o.x+d*q,z=o.z+lz*q*(vies?1:1)-Math.sign(o.z)*q*.12;if(x*d>49.5||Math.abs(z)>31.5)continue;const D=Math.hypot(x-b.x,z-b.z);if(D<5||D>40)continue;const v0=velPasse(D,4.6+D*.06,m);if(v0>25)continue;const t=tempoPasse(D,v0,m)+.15,tr=Math.hypot(x-o.x,z-o.z)/8+.12;let td=9;for(const a of this.T[1-j.t].j){if(a.fora)continue;const e=Math.hypot(a.x-x,a.z-z)/(a.i?7.7:6.4)+(a.i?.38:.3);if(e<td)td=e}const ln=this.livreLinha(j.t,b.x,b.z,x,z);const s=td-Math.max(t,tr)+Math.min(1,ln)*.3-(ln<.5?1:0)+vies*lz*.8;if(!r||s>r.s)r={s,px:x,pz:z}}return r},
  comBola(j,dt){
    if(j.ac)return;const T=this.T[j.t],d=T.dir,g={x:d*CAMPO.mx,z:0},pr=this.pressao(j),D=dist(j,g),X=j.x*d;j.posse=(this.donoT===j?j.posse||0:0)+dt;this.donoT=j;j.dec-=dt;const dif=j.t===this.humano?1:DIFIC[this.dif].erro;
    if(this.pede>0&&this.ctrl&&this.ctrl.t===j.t&&this.ctrl!==j&&j.posse>.15){this.pede=0;const o=this.ctrl,L=dist(o,j),ln=this.livreLinha(j.t,j.x,j.z,o.x,o.z);this.chuta(j,'passe',L>24||ln<.4?'chute':'passe',{tipo:L>24||ln<.4?'lanca':'rasteiro',o},Math.atan2(o.x-j.x,o.z-j.z),.15);return}
    if(j.dec<=0){
      j.dec=(pr>.5?acaso(.14,.3):acaso(.32,.7))*(j.t===this.humano?1:1+DIFIC[this.dif].rea);
      const q=this.xg(j.t,j.x,j.z)*this.bloqueio(j),go=this.T[1-j.t].j[0],gosta=q*1.25+(j.A.chu-66)*.003-(D>25?(D-25)*.03:0)+acaso(-.05,.07)+(D<13?.1:0);
      if(D<32&&gosta>.15){const l=go&&!go.fora?go.z:0,s=l>.25?-1:l<-.25?1:Math.random()<.5?-1:1,lado=Math.random()<.8?s:-s,f=lim(.32+D*.017+acaso(-.08,.14),.25,.88),tz=lado*acaso(1.9,3.35);this.chuta(j,'chute',D>19||f>.74?'bomba':'chute',{tipo:'chute',f,tz},Math.atan2(g.x-j.x,tz-j.z),D<13?.14:.2);return}
      // opções de passe
      const l=this.linhaImp(j.t);let m=null,ms=-9,mt='',me=null;for(const o of T.j){if(o===j||o.fora||o.stun>.3)continue;const L=dist(o,j);if(L<3.5||L>46)continue;const ox=o.x*d;if(ox>l+.1&&!(o.corr>0&&ox<l+.6))continue;const ln=this.livreLinha(j.t,j.x,j.z,o.x+o.vx*.5,o.z+o.vz*.5),lv=Math.min(8,this.livre(o));
        let tp='rasteiro',e=null,s=(ox-X)*(ox<X?.026:.033)+Math.min(5,lv)*.062+Math.min(3,ln)*.13+this.xg(j.t,o.x,o.z)*2.8-Math.max(0,L-22)*.02+acaso(0,.16)*dif-(o.i===0?.42:0);if(ln<.55){if(L>17){tp='lanca';s-=.12+(3-Math.min(3,ln))*.02}else s-=.85}
        if(l<44&&(o.corr>0||ATACANTES.has(o.f[0])&&ox>l-3)&&Math.random()<.85){e=this.testaEnfia(j,o);if(e&&e.s>.12){tp='enfia';s=Math.max(s,.45)+.5+Math.min(.6,e.s)*.6}else e=null}if(s>ms){ms=s;m=o;mt=tp;me=e}}
      // cruzamento da linha de fundo
      if(Math.abs(j.z)>14&&X>33){const al=T.j.filter(o=>o!==j&&!o.fora&&o.x*d>38&&Math.abs(o.z)<9);if(al.length&&(X>42||pr>.3||Math.random()<.35)){const o=al[Math.random()*al.length|0];this.chuta(j,'passe','chute',{tipo:'cruza',o,px:lim(o.x+d*1,-49.5,49.5),pz:o.z*.8,alt:2.05,tenso:Math.random()<.4,curva:Math.sign(j.z)*d*.5},Math.atan2(o.x-j.x,o.z-j.z),.18);return}}
      const lim_=.95-pr*.6-Math.min(.5,j.posse*.075)+(j.esp_>5&&X>-20?.18:0);
      if(m&&ms>lim_){const alto=mt==='lanca';if(me)m.corr=1.8;this.chuta(j,'passe',alto?'chute':'passe',{tipo:mt,o:m,alt:1.7,...(me?{px:me.px,pz:me.pz}:{})},Math.atan2(m.x-j.x,m.z-j.z),alto?.18:.14);return}
      if(X<-22&&pr>.65&&Math.random()<.6){this.chuta(j,'passe','bomba',{tipo:'lanca',dx:d*.9,dz:Math.sign(j.z||1)*.45,f:acaso(.5,.9)},Math.atan2(d*.9,Math.sign(j.z||1)*.45),.17);return}
      if(pr>.45&&Math.random()<.10+(j.A.dri-60)*.006){this.dribla(j,Math.random()<.5?-1:1);return}
    }
    // conduz para onde há espaço
    j.tr=(j.tr||0)-dt;if(j.tr<=0){j.tr=.16;if(j.posse<.2)j.flanco=Math.random()<.62;const h=Math.atan2(g.x-j.x-d*(X>38?0:4),(Math.abs(j.z)>12&&X<(j.flanco?43:30)?j.z*(j.flanco?1.02:.75):0)-j.z);let m=-9;for(let k=-4;k<=4;k++){const a=h+k*.42,s=Math.sin(a),c=Math.cos(a);let lv=9;for(const o of this.T[1-j.t].j){if(o.fora)continue;const ox=o.x+o.vx*.35-j.x,oz=o.z+o.vz*.35-j.z,u=ox*s+oz*c;if(u<-.6||u>10)continue;const w=Math.abs(ox*c-oz*s),e=u+Math.max(0,w-1.1)*2.1;if(e<lv)lv=e}const px=j.x+s*5,pz=j.z+c*5,fora=Math.max(0,Math.abs(px)-51)+Math.max(0,Math.abs(pz)-32.6);const n=Math.cos(k*.42)*.85+lv*.17-fora*.5-Math.abs(angDif(j.yaw,a))*.1;if(n>m){m=n;j.rumo=a;j.esp_=lv}}}
    const v=this.vmax(j,j.esp_>4.2&&j.gas>.18)*(j.esp_<2?.72:1);j.qx=Math.sin(j.rumo)*v;j.qz=Math.cos(j.rumo)*v;
  },
  // ---------- goleiro ----------
  goleiro(g,dt){
    const T=this.T[g.t],d=T.dir,b=this.b,p=b.p,gx=-d*CAMPO.mx,D=this.dono,cobr=this.fase==='cobranca';g.at.pronto=amort(g.at.pronto,Math.hypot(p.x-gx,p.z)<34&&this.maos!==g?1:0,5,dt);g.at.segura=amort(g.at.segura,this.maos===g&&!(g.ac&&g.ac.tipo==='joga')?1:0,12,dt);if(g.ac)return;
    if(this.maos===g){g.tm+=dt;g.qx=g.qz=0;if(g.tm<1)this.vai(g,gx+d*7,g.z*.6,false);if(g===this.ctrl&&g.t===this.humano&&g.tm<9)return;if(g.tm>acaso(1.5,2.2))this.repoe(g);return}
    const pen=this.cob&&this.cob.tipo==='penalti'||this.penal>0;
    // bola chutada na direção do gol: escolhe a defesa
    const v=b.v,vindo=!D&&!this.maos&&v.x*-d>5.5;
    if(vindo&&this.fase==='jogo'){
      const F=Futuro;let k=1;while(k<F.n-1&&(F.x[k]-g.x)*d>.15)k++;const x0=k>1?F.x[k-1]:p.x,x1=F.x[k],u=lim((g.x+d*.15-x0)/((x1-x0)||1e-3),0,1),z=lerp(k>1?F.z[k-1]:p.z,F.z[k],u),y=lerp(k>1?F.y[k-1]:p.y,F.y[k],u),t=(k-1+u)*F.dt;
      let kg=k;while(kg<F.n-1&&(F.x[kg]-gx)*d>0)kg++;const noAlvo=Math.abs(F.z[kg])<4.25&&F.y[kg]<2.95;
      if(noAlvo&&t<1.5&&Math.hypot(v.x,v.z)>7.5&&k<F.n-2){
        g.olha=Math.atan2(p.x-g.x,p.z-g.z);if(this.tTot<(g.rea||0)){g.qx=g.qz=0;return}
        const L=-(z-g.z)*d,al=Math.abs(L);if(!g.plano){const at=g.A.gol/100*(g.t!==this.humano?DIFIC[this.dif].gol:1),pre=.125+Math.max(0,al-.45)*(.186-.052*at)+(y>1.7?.05:0),so=t-pre;let ch=lim(.93+so*4.2,0,.985)*(al>3.35?.35:1)*(pen?.92:1);if(pen){ch=lim(ch,.0,.9);g.lado??=Math.random()<.5?-1:1;if(al>1&&Math.sign(L)!==g.lado)ch=0}g.plano={salva:Math.random()<ch,t}}
        if(al>.7&&t>.62){this.vai(g,g.x,z,true,.2);g.olha=Math.atan2(p.x-g.x,p.z-g.z);return}
        if(al>.62||y>2.1){const lado=pen&&!g.plano.salva&&g.lado?g.lado:Math.sign(L)||1,baixo=y<.8&&al<2.6,n=baixo?'rasteiro':'mergulho',c=Anim.c[n];if(t>c.ev+.02){g.qx=0;g.qz=lim((z-g.z)*2,-3,3);return}const q=lim((al-Math.abs(c.toque[0])*g.at.esc)/Math.max(.3,Math.abs(c.alc[0])),.18,1.3);g.yaw=Math.atan2(d,0);g.ac={tipo:'mergulho',t:0,ev:t,dur:Math.max(1.3,c.dur-c.ev+t-.5),raiz:true,trava:true,feito:true,alvoY:y};g.at.acao(n,{de:Math.max(0,c.ev-t),esp:lado<0,ex:g.plano.salva?q:q*.82,ez:.25,entrada:.09,saida:.3,vel:1})}
        else{const c=Anim.c.encaixe;if(t>c.ev+.02){g.qx=0;g.qz=lim((z-g.z)*4,-3,3);return}g.ac={tipo:'encaixe',t:0,ev:t,dur:t+.3,feito:true,lento:.2};g.at.acao(y>1.75?'alta':'encaixe',{de:Math.max(0,(y>1.75?Anim.c.alta.ev:c.ev)-t),entrada:.08})}
        g.defT=this.tTot+t;return}
    }
    // cruzamento ao alcance: sai para agarrar pelo alto
    if(!D&&!this.maos&&this.fase==='jogo'&&!(this.ultimo&&this.ultimo.t===g.t&&this.passe)){const F=Futuro;for(let k=3;k<24;k++){if(F.y[k]<1.9||F.y[k]>2.75||(F.x[k]-gx)*d>7.5||(F.x[k]-gx)*d<0||Math.abs(F.z[k])>7.5)continue;const t=k*F.dt,L=Math.hypot(F.x[k]-g.x,F.z[k]-g.z);if(L<.5+4.6*Math.max(0,t-.18)){if(t>.5){this.vai(g,F.x[k],F.z[k],true,.1);return}g.vx=(F.x[k]-g.x)/Math.max(.2,t);g.vz=(F.z[k]-g.z)/Math.max(.2,t);g.plano={salva:Math.random()<.5+g.A.gol*.0042-(this.disputaAerea(F.x[k],F.z[k],1-g.t)?.16:0),t};g.ac={tipo:'alta',t:0,ev:t,dur:t+.45,feito:true,trava:true,freio:.4};g.at.acao('alta',{de:Math.max(0,Anim.c.alta.ev-t),entrada:.08});g.defT=this.tTot+t;return}}}
    // bola solta na área: ele chega antes?
    if(!D&&!this.maos&&this.fase==='jogo'&&g.int){const I=g.int,o=this.T[1-g.t].cac;if(this.naArea(g.t,I.x,I.z)&&I.t<(o?.tI??9)-.12&&!(this.passe&&this.passe.de.t===g.t&&this.passe.para!==g)){this.vai(g,I.x,I.z,true,.08);return}if(this.passe&&this.passe.para===g){this.vai(g,I.x,I.z,true,.1);return}}
    if(D===g){g.dec-=dt;if(g.dec<=0){const o=this.T[g.t].j.filter(o=>o!==g&&!o.fora&&this.livreLinha(g.t,g.x,g.z,o.x,o.z)>1.2).sort((a,b)=>this.livre(b)-this.livre(a))[0];if(this.pressao(g)<.3&&o)this.chuta(g,'passe','passe',{tipo:'rasteiro',o},Math.atan2(o.x-g.x,o.z-g.z));else this.chuta(g,'passe','bomba',{tipo:'lanca',dx:d*.9,dz:acaso(-.5,.5),f:.9},Math.atan2(d,0))}g.qx=g.qz=0;return}
    // mano a mano: fecha o ângulo
    const bx=p.x,bz=p.z,L=Math.hypot(bx-gx,bz);let a=lim(.9+(L-7)*.085,.75,6.5);if(D&&D.t!==g.t&&L<21&&Math.abs(bz)<17){let cob=false;for(const o of this.T[g.t].j)if(!o.fora&&o.i>0&&dist(o,D)<3.2&&(o.x-D.x)*d<.5)cob=true;if(!cob||g.t===this.humano&&this.sai>0)a=Math.min(L-1.1,L*.55+1)}if(this.sai>0&&g.t===this.humano&&L<34)a=L-.4;
    if(cobr&&pen){this.vai(g,gx+d*.3,Math.sin(this.tTot*2.4)*.35,false,.05);g.olha=Math.atan2(p.x-g.x,p.z-g.z);return}
    const ux=(bx-gx)/(L||1),uz=bz/(L||1);this.vai(g,gx+ux*a,lim(uz*a,-CAMPO.golZ-1,CAMPO.golZ+1),a>7||Math.hypot(gx+ux*a-g.x,uz*a-g.z)>2.5,.12);if(L<48)g.olha=Math.atan2(bx-g.x,bz-g.z);
  },
  disputaAerea(x,z,t){for(const o of this.T[t].j)if(!o.fora&&Math.hypot(o.x-x,o.z-z)<1.3)return true;return false},
  // resolve a defesa quando a bola chega ao goleiro
  resolveDefesa(){
    if(this.dono||this.maos||this.fase!=='jogo')return;const b=this.b,p=b.p,v=b.v;for(const T of this.T){const g=T.j[0];if(!g||g.fora||!g.plano||!g.ac||!g.ac.ev)continue;const a=g.ac;if(a.t<a.ev-.05||a.t>a.ev+.14||g.plano.ok)continue;const d=T.dir;if((p.x-g.x)*d>.9||(p.x-g.x)*d<-1.2)continue;
      if(!g.plano.salva)continue;g.at.maos(_bm);const L=Math.hypot(_bm.x-p.x,_bm.y-p.y,_bm.z-p.z);if(L>1.35)continue;g.plano.ok=true;const V=Math.hypot(v.x,v.y,v.z),al=Math.abs(p.z-g.z),chute=!!this.chute;T.est.defesas+=chute?1:0;g.nota+=chute?.28:.08;
      if(V<24&&(al<1.1||a.tipo==='alta')&&Math.random()<.42+g.A.gol*.004-(V-14)*.02||V<15&&Math.random()<.7){if(chute)this.ev('defesa',{j:g,firme:true,V});this.pega(g);if(this.disputa)this.fimCobranca(false)}
      else{const s=Math.sign(p.z-g.z)||1;this.toca(g);g.cool=.5;if(Math.abs(p.z)>1.7&&Math.random()<.5)v.set(-d*acaso(3,6),acaso(1.2,4),s*acaso(5,9));else v.set(d*acaso(1.5,6.5),acaso(1.2,4.5),s*acaso(4.5,9.5));if(p.y>1.9&&Math.random()<.5){v.set(-d*acaso(2,4),acaso(3,5),v.z*.4)}b.w.set(0,0,0);this.passe=null;if(chute)this.ev('defesa',{j:g,V});this.chute=null;if(this.disputa)this.fimCobranca(false)}return}
  },
  repoe(g){
    const T=this.T[g.t],d=T.dir,m=T.j.filter(o=>o!==g&&!o.fora&&this.livre(o)>6&&dist(o,g)<34&&this.livreLinha(g.t,g.x,g.z,o.x,o.z)>1.4).sort((a,b)=>(b.x-a.x)*d+acaso(-6,6));if(m[0]&&Math.random()<.72)this.lancaMao(g,{tipo:dist(m[0],g)>19?'lanca':'rasteiro',o:m[0],alt:.6});
    else{const o=T.j.filter(o=>!o.fora&&ATACANTES.has(o.f[0]))[Math.random()*3|0];this.balao(g,o?{tipo:'lanca',o,alt:1.9}:{tipo:'lanca',dx:d,dz:0,f:.9})}
  },
  lancaMao(g,d){if(g.ac)return;const o=d.o,a=o?Math.atan2(o.x-g.x,o.z-g.z):Math.atan2(d.dx,d.dz);g.ac={tipo:'joga',t:0,ev:.4,dur:.8,feito:false,d,yaw:a,trava:true};g.at.acao('joga',{de:Anim.c.joga.ev-.4,entrada:.12})},
  balao(g,d){if(g.ac)return;const o=d.o,a=o?Math.atan2(o.x-g.x,o.z-g.z):Math.atan2(d.dx,d.dz);this.maos=null;this.dono=g;this.b.p.set(g.x+Math.sin(a)*.5,.35,g.z+Math.cos(a)*.5);this.b.v.set(0,0,0);this.chuta(g,'passe','bomba',d,a,.24)}
});
