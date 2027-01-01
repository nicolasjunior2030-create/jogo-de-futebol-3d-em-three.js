// CAMADA 8b: som sintetizado — torcida (milhares de "vozes" em grãos), cantos com bateria, apito, chute, rede, trave, chuva e música do menu.
const Som={
  ac:null,pronto:false,b:{},v:{},modo:'menu',nar:null,fila:[],
  // o navegador só libera áudio depois de um toque ou tecla
  prepara(){const f=()=>{this.liga();for(const e of['pointerdown','keydown','touchend'])removeEventListener(e,f,true)};for(const e of['pointerdown','keydown','touchend'])addEventListener(e,f,true)},
  liga(){
    if(this.ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.ac=new A()}catch(e){return}const c=this.ac;c.resume?.().catch?.(()=>{});
    const g=(v,d)=>{const n=c.createGain();n.gain.value=v;n.connect(d);return n},comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.22;comp.connect(c.destination);this.m=g(0,comp);this.abafo=c.createBiquadFilter();this.abafo.type='lowpass';this.abafo.frequency.value=18000;this.abafo.connect(this.m);
    this.gT=g(1,this.abafo);this.gE=g(1,this.abafo);this.gM=g(1,this.m);this.gU=g(.7,this.m);
    // reverberação do estádio fechado
    const n=c.sampleRate*1.9|0,ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<n;i++){const t=i/n,x=(Math.random()*2-1)*Math.pow(1-t,3.2)*(i<900?0:1);l+=(x-l)*(.55-.4*t);d[i]=l}}this.rv=c.createConvolver();this.rv.buffer=ir;const rg=g(.55,this.abafo);this.rv.connect(rg);
    this.volumes();setTimeout(()=>this.assa(),30);
  },
  volumes(){if(!this.ac)return;const t=this.ac.currentTime,s=(n,v)=>n.gain.setTargetAtTime(v,t,.06);s(this.m,Conf.vol*.95);s(this.gT,Conf.volT*(this.modo==='menu'?.32:1));s(this.gE,Conf.volE);s(this.gM,this.modo==='menu'?Conf.volM*.5:0)},
  // ---- síntese dos trechos de torcida ----
  assa(){
    const c=this.ac,sr=22050,F={a:[[750,1],[1250,.6],[2600,.25]],e:[[480,1],[1900,.5],[2550,.3]],o:[[470,1],[880,.55],[2500,.12]],u:[[330,1],[700,.3],[2300,.06]]},tab={},P_=[100,125,155,190,235,290,360,440];
    for(const v in F)tab[v]=P_.map(f0=>{const t=new Float32Array(257);let mx=0;for(let k=1;k*f0<4200;k++){let a=0;for(const [f,g] of F[v]){const q=(k*f0-f)/(60+f*.09);a+=g*Math.exp(-q*q*.5)}a=(a+.02)/Math.sqrt(k);const ph=Math.random()*TAU;for(let i=0;i<256;i++)t[i]+=a*Math.sin(k*i/256*TAU+ph)}for(let i=0;i<256;i++)mx=Math.max(mx,Math.abs(t[i]));for(let i=0;i<256;i++)t[i]/=mx;t[256]=t[0];return t});
    const novo=s=>{const b=c.createBuffer(2,s*sr|0,sr);return{b,L:b.getChannelData(0),R:b.getChannelData(1),n:s*sr|0}},grao=(B,t0,dur,f0,vog,amp,pan,glide=0,at=.08)=>{const T=tab[vog][Math.min(7,Math.max(0,Math.round(Math.log(f0/100)/Math.log(1.2355))))],n=dur*sr|0,i0=t0*sr|0,gl=amp*Math.sqrt(.5-pan*.5),gr=amp*Math.sqrt(.5+pan*.5),vb=4+Math.random()*2.5,vd=.006+Math.random()*.012,na=at*sr,fr=.35*sr;let ph=Math.random()*256;for(let i=0;i<n;i++){const u=i/n,e=Math.min(1,i/na)*Math.min(1,(n-i)/Math.min(fr,n*.5));ph+=f0*(1+glide*u+vd*Math.sin(i/sr*vb*TAU))*256/sr;if(ph>=256)ph-=256;const k=ph|0,x=(T[k]+(T[k+1]-T[k])*(ph-k))*e,j=(i0+i)%B.n;B.L[j]+=x*gl;B.R[j]+=x*gr}},rn=()=>Math.random(),voz=()=>rn()<.72?105*Math.pow(2,rn()*1.1):200*Math.pow(2,rn()*.9),vg=l=>l[rn()*l.length|0],norma=(B,p)=>{let s=0;for(let i=0;i<B.n;i+=7)s+=B.L[i]**2;const k=p/Math.sqrt(s/(B.n/7));for(let i=0;i<B.n;i++){B.L[i]*=k;B.R[i]*=k}return B.b},ruido=(B,a,lp)=>{let l=0,r=0;for(let i=0;i<B.n;i++){l+=((rn()*2-1)-l)*lp;r+=((rn()*2-1)-r)*lp;B.L[i]+=l*a;B.R[i]+=r*a}};
    const passos=[()=>{const B=novo(8);for(let i=0;i<900;i++)grao(B,rn()*8,.12+rn()*.35,voz(),vg('aeou'),.05+rn()*.12,rn()*2-1,rn()*.3-.18,.03);ruido(B,.5,.12);this.b.mur=norma(B,.10)},
      ()=>{const B=novo(6);for(let i=0;i<520;i++)grao(B,rn()*6,.7+rn()*1.6,voz()*1.45,vg('aeoe'),.08+rn()*.12,rn()*2-1,rn()*.2-.12,.12);ruido(B,1.1,.42);this.b.gri=norma(B,.17)},
      ()=>{const B=novo(2.6);for(let i=0;i<260;i++)grao(B,rn()*.22,1.3+rn()*.9,voz()*1.2,vg('uuo'),.1+rn()*.1,rn()*2-1,-.28-rn()*.14,.16);this.b.uh=norma(B,.17)},
      // canto original: "ô, ô, ô, ê, ô" em 8 tempos, com surdo e caixa
      ()=>{const bt=60/104,B=novo(bt*16),mel=[[0,1,0],[1,.5,3],[1.5,1.4,5],[3,1,3],[4,1,0],[5,.5,3],[5.5,2,7],[8,1,7],[9,.5,5],[9.5,1.4,3],[11,1,5],[12,1.4,3],[13.5,.5,0],[14,1.7,0]];mel.forEach(([t,d,s],k)=>{for(let i=0;i<54;i++){const o=[1,1,2,.5][i%4]*(i%4===3?2:1);grao(B,Math.max(0,t*bt+rn()*.05),d*bt*.92+rn()*.05,138*Math.pow(2,s/12)*o*(1+(rn()-.5)*.028),k%3===2?'e':'o',.1+rn()*.07,rn()*2-1,0,.05)}});
        const tam=(t,f,d,a,nz)=>{const i0=t*bt*sr|0,n=d*sr|0;let l=0;for(let i=0;i<n;i++){const e=Math.exp(-i/n*5.5),x=Math.sin(TAU*(f*i/sr+f*.02*(1-Math.exp(-i/sr*40))))*e*(1-nz);l+=((rn()*2-1)-l)*.8;const y=(x+l*e*nz)*a,j=(i0+i)%B.n;B.L[j]+=y;B.R[j]+=y*.9}};for(let k=0;k<16;k++){tam(k,k%2?62:78,.34,k%2?5:3,0.02);for(const q of[0,.5,.75])tam(k+q,210,.09,q?1.3:1.8,.85)}this.b.can=norma(B,.13)},
      ()=>{const B=novo(3);ruido(B,1,.9);this.b.rui=norma(B,.2)}];
    const vai=()=>{const f=passos.shift();if(!f){this.pronto=true;this.laco();return}f();setTimeout(vai,8)};vai();
  },
  fonte(b,d,loop,v=1,taxa=1){const s=this.ac.createBufferSource(),g=this.ac.createGain();s.buffer=b;s.loop=loop;s.playbackRate.value=taxa;g.gain.value=v;s.connect(g).connect(d);s.start(0,loop?Math.random()*b.duration:0);return{s,g:g.gain}},
  laco(){this.v.mur=this.fonte(this.b.mur,this.gT,true,.5);this.v.mur2=this.fonte(this.b.mur,this.gT,true,.3,.86);this.v.gri=this.fonte(this.b.gri,this.gT,true,0);this.v.can=this.fonte(this.b.can,this.gT,true,0);const c=this.ac,f=c.createBiquadFilter();f.type='highpass';f.frequency.value=1500;const g=c.createGain();g.gain.value=1;f.connect(g).connect(this.gE);this.v.chu=this.fonte(this.b.rui,f,true,0);this.emo=0;this.canA=0;this.canT=8},
  ambiente(m){this.modo=m;this.volumes();if(this.v.can){this.emo=0}},
  abafa(v){if(this.ac)this.abafo.frequency.setTargetAtTime(v?520:18000,this.ac.currentTime,.08)},
  passo(dt,P,J){
    if(!this.pronto)return;const t=this.ac.currentTime,s=(n,v,k=.12)=>n.setTargetAtTime(v,t,k),T=P&&P.fase==='jogo'?P.tensao:0;this.emo=Math.max(this.emo-dt*(this.emo>1?.11:.16),0);const e=Math.min(1.3,this.emo+T*.42);s(this.v.mur.g,.55+e*.4);s(this.v.mur2.g,.35);s(this.v.gri.g,e*e*.95+e*.12);
    this.canT-=dt;if(this.canT<=0){this.canA=this.canA?0:1;this.canT=this.canA?14+Math.random()*14:9+Math.random()*16}s(this.v.can.g,(P&&this.canA&&e<.8?.62:0)*(1-e*.4),.7);s(this.v.chu.g,U.chuva.value*.16);
    if(this.modo==='menu'&&Conf.volM>0)this.musica(t);
  },
  // ---- efeitos ----
  env(n,t,a,d,v){n.gain.setValueAtTime(0,t);n.gain.linearRampToValueAtTime(v,t+a);n.gain.exponentialRampToValueAtTime(.0004,t+a+d)},
  tom(f0,f1,d,v,tipo='sine',o={}){const c=this.ac;if(!c)return;const t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain();s.type=tipo;s.frequency.setValueAtTime(f0,t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(f1,t+d*.8);this.env(g,t,o.a||.002,d,v);s.connect(g);g.connect(o.d||this.gE);if(o.rv)g.connect(this.rv);s.start(t);s.stop(t+d+.05)},
  chia(f,q,d,v,o={}){const c=this.ac;if(!c||!this.b.rui)return;const t=c.currentTime+(o.at||0),s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.b.rui;b.type=o.tipo||'bandpass';b.frequency.setValueAtTime(f,t);if(o.f1)b.frequency.exponentialRampToValueAtTime(o.f1,t+d);b.Q.value=q;this.env(g,t,o.a||.002,d,v*4);s.connect(b).connect(g);g.connect(o.d||this.gE);if(o.rv)g.connect(this.rv);s.start(t,Math.random()*2);s.stop(t+d+.05)},
  apito(l){const c=this.ac;if(!c)return;let t=c.currentTime+.02;for(const d of l){const g=c.createGain(),am=c.createGain(),lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=34+Math.random()*5;lg.gain.value=.42;am.gain.value=.58;lf.connect(lg).connect(am.gain);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.018);g.gain.setValueAtTime(.15,t+d-.03);g.gain.linearRampToValueAtTime(0,t+d);for(const [f,v] of[[2870,1],[3120,.7],[5800,.18]]){const s=c.createOscillator(),k=c.createGain();s.type='triangle';s.frequency.setValueAtTime(f*.94,t);s.frequency.linearRampToValueAtTime(f,t+.03);k.gain.value=v;s.connect(k).connect(am);s.start(t);s.stop(t+d+.02)}am.connect(g);g.connect(this.gE);g.connect(this.rv);lf.start(t);lf.stop(t+d+.02);t+=d+.13}},
  chute(f){const v=lim(f/30,.12,1);this.tom(210-60*v,58,.13+.07*v,.55*v,'sine',{rv:v>.55});this.chia(1500+1500*v,.8,.035+.02*v,.22*v)},
  ui(k){if(!this.ac)return;const o={d:this.gU};if(k==='foco')this.tom(620,620,.045,.05,'triangle',o);else if(k==='ok'){this.tom(520,520,.07,.10,'triangle',o);this.tom(780,780,.11,.09,'triangle',{...o,at:.05})}else if(k==='volta')this.tom(520,390,.1,.08,'triangle',o);else if(k==='premio')[523,659,784,1047].forEach((f,i)=>this.tom(f,f,.22,.09,'triangle',{...o,at:i*.07}));else if(k==='nao')this.tom(210,180,.16,.1,'square',o)},
  evento(k,d,P){
    if(!this.ac)return;const casa=t=>P&&t===0;
    if(k==='chute'){this.chute(d.f);if(d.D<30)this.emo=Math.max(this.emo,.5)}else if(k==='passe')this.chute(Math.min(16,d.f*.75));else if(k==='cabeca'||k==='peito'||k==='bloqueio')this.tom(170,85,.09,.22);else if(k==='quique')this.tom(130,70,.08,lim(d.I*.03,.02,.22));else if(k==='desarme')this.chute(9);else if(k==='carrinho')this.chia(900,.7,.42,.12,{f1:350,a:.05});
    else if(k==='rede'){this.chia(3200,.5,.38,lim(d.I*.02,.08,.32),{f1:900,a:.012})}else if(k==='redeFora')this.chia(2600,.5,.25,.14,{a:.01});
    else if(k==='trave')for(const [f,v] of[[392,.5],[1012,.32],[1890,.2],[3020,.12]])this.tom(f,f*.995,.9,v*.55,'sine',{rv:1});
    else if(k==='segura'){this.tom(150,90,.08,.25);this.chia(700,1,.06,.12)}
    else if(k==='defesa'){this.tom(150,80,.1,.4);this.chia(900,.8,.07,.2);if(this.b.uh)this.fonte(this.b.uh,this.gT,false,.75);this.emo=Math.max(this.emo,.55)}
    else if(k==='gol'){this.emo=casa(d.t)?1.35:.62;this.apito([.18,.75]);if(casa(d.t)&&this.b.gri){this.fonte(this.b.gri,this.gT,false,.8,1.12)}this.canA=1;this.canT=30}
    else if(k==='fora'){if(d.perto&&this.b.uh){this.fonte(this.b.uh,this.gT,false,1);this.emo=Math.max(this.emo,.45)}}
    else if(k==='apito'){if(d.tipo==='inicio')this.apito([.55]);else if(d.tipo==='falta'||d.tipo==='penalti')this.apito([d.tipo==='penalti'?.6:.32]);else if(d.tipo!=='lateral')this.apito([.16])}
    else if(k==='impedimento')this.apito([.3]);else if(k==='intervalo')this.apito([.35,.7]);else if(k==='fim'||k==='empate')this.apito([.3,.3,1]);
    else if(k==='penGol'){this.emo=casa(d.t)?1.2:.5;this.apito([.2])}else if(k==='penErro'){if(this.b.uh)this.fonte(this.b.uh,this.gT,false,1);this.emo=.7}
    else if(k==='falta')this.emo=Math.max(this.emo,.4);this.narra(k,d,P);
  },
  // ---- narração opcional com a voz do sistema ----
  diz(t,urg){if(!Conf.voz||!window.speechSynthesis)return;try{const S=speechSynthesis;if(urg)S.cancel();else if(S.speaking)return;const u=new SpeechSynthesisUtterance(t),v=S.getVoices().find(v=>/^pt(-|_)BR/i.test(v.lang))||S.getVoices().find(v=>/^pt/i.test(v.lang));if(v)u.voice=v;u.lang='pt-BR';u.rate=1.12;u.pitch=1.02;u.volume=Conf.vol;S.speak(u)}catch(e){}},
  narra(k,d,P){if(!Conf.voz||!P)return;const um=l=>l[Math.random()*l.length|0],n=j=>j?j.n.apelido||j.n.nome:'',c=t=>P.T[t].c.curto;
    if(k==='gol')this.diz(d.contra?`Gol contra! ${c(d.t)} agradece.`:um([`Goooool! É do ${c(d.t)}! ${n(d.j)}!`,`Tá lá dentro! ${n(d.j)}, do ${c(d.t)}!`,`Golaço de ${n(d.j)}!`]),true);else if(k==='defesa'&&d.V>14)this.diz(um([`Que defesa de ${n(d.j)}!`,`Salva ${n(d.j)}!`]));else if(k==='trave')this.diz('Na trave!',true);else if(k==='fora'&&d.perto)this.diz(um(['Passou perto!','Pra fora! Quase!']));else if(k==='falta'&&d.pen)this.diz('Pênalti!',true);else if(k==='falta'&&d.cartao)this.diz(`Cartão ${d.cartao} para ${n(d.j)}.`);else if(k==='chute'&&d.D>20)this.diz(um([`Arrisca ${n(d.j)}!`,`Bateu ${n(d.j)}!`]));else if(k==='intervalo')this.diz('Fim do primeiro tempo.');else if(k==='fim')this.diz('Fim de jogo!',true);else if(k==='impedimento')this.diz('Impedimento marcado.')},
  // ---- música do menu: samba-house original em 108 bpm ----
  musica(t){
    const c=this.ac,sp=60/108/4;if(!this.mt||this.mt<t-.4){this.mt=t+.1;this.mp=0}const AC=[[50,57,60,64,65],[43,53,57,59,64],[48,55,59,62,64],[45,55,60,64,67]],hz=m=>440*Math.pow(2,(m-69)/12);
    const nota=(f,at,d,v,tipo,fq)=>{const o=c.createOscillator(),g=c.createGain(),l=c.createBiquadFilter();o.type=tipo;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(fq,at);l.frequency.exponentialRampToValueAtTime(Math.max(120,fq*.35),at+d);this.env(g,at,.006,d,v);o.connect(l).connect(g).connect(this.gM);o.start(at);o.stop(at+d+.05)},per=(at,f,q,d,v,tp)=>{if(!this.b.rui)return;const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.b.rui;b.type=tp||'bandpass';b.frequency.value=f;b.Q.value=q;this.env(g,at,.001,d,v);s.connect(b).connect(g).connect(this.gM);s.start(at,Math.random()*2);s.stop(at+d+.03)};
    while(this.mt<t+.25){const k=this.mp%64,i=k%16,A=AC[k>>4],at=this.mt+(i%2?sp*.09:0);if(i%4===0){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(44,at+.11);this.env(g,at,.002,.2,.5);o.connect(g).connect(this.gM);o.start(at);o.stop(at+.3)}
      if([0,3,6,10,12].includes(i))nota(hz(A[0]-12+(i===10?7:0)),at,.2,.3,'sawtooth',520);if([2,5,8,11,14].includes(i))for(const m of A.slice(1))nota(hz(m+12),at,.34,.045,'triangle',2600);if([0,2,3,5,7,8,10,11,13,15].includes(i))per(at,5200,2.2,.035,.5);per(at,9000,1,.028,i%4===2?.42:.16,'highpass');if(i===4||i===12)per(at,1800,.9,.11,.6);
      const mel=[76,-1,-1,79,-1,-1,76,-1,72,-1,74,-1,-1,-1,-1,-1, 71,-1,-1,74,-1,-1,71,-1,67,-1,69,-1,-1,-1,-1,-1, 72,-1,-1,76,-1,-1,79,-1,83,-1,81,-1,79,-1,-1,-1, 76,-1,-1,-1,74,-1,72,-1,71,-1,69,-1,-1,-1,-1,-1][k];if((this.mp>>6)%4>0&&mel>0)nota(hz(mel),at,.42,.085,'square',2100);this.mp++;this.mt+=sp}
  }
};
