// CAMADA 7f: palco — liga a partida aos corpos, escolhe o nível de detalhe, veste os times, grava e reproduz replays.
const UNIF_JUIZ={camisa:'#101114',camisa2:'#d7f23c',pad:9,calcao:'#101114',meia:'#101114',num:'#101114'};
class Palco{
  constructor(o){
    Object.assign(this,o);const S=this.S;this.at=Array.from({length:MAXJ},(_,i)=>new Ator(i));this.bola=new Bola(S);this.man=new Manchas(S);this.el=new Elenco(S);this.ac=new Acessorios(S);this.niv=Array(MAXJ).fill('');this.vis=Array(MAXJ).fill(false);this.info=Array(MAXJ).fill(null);this.her=[];this.cascas=null;this.P=null;this.rep=null;this.monta();
    // marcador do jogador controlado: anel no gramado e seta sobre a cabeça
    this.corM=uniform(new THREE.Color('#fff'));const an=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5).rotateX(-PI/2),new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));{const r=length(uv().sub(.5)).mul(2),f=fwidth(r).add(.004);an.material.colorNode=this.corM.mul(1.5);an.material.opacityNode=smoothstep(.60,f.add(.62),r).mul(smoothstep(f.add(.72),.70,r)).mul(.85)}an.renderOrder=2;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.17,.2,0,.17,.2,0,0,0,0,0,.2,-.17,0,.2,.17,0,0,0],3));g.setIndex([0,1,2,3,4,5]);const se=new THREE.Mesh(g,new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,fog:false}));se.material.colorNode=this.corM.mul(1.7);this.anel=an;this.seta=se;for(const m of[an,se]){m.userData.semSonda=true;m.visible=false;m.frustumCulled=false;S.add(m)}
    this.marcador=true;this.pes=new Float32Array(16);this.fita={n:0,i:0,cap:330,t:0,q:null};this.lum=[0,0];
  }
  // heróis (rosto, cabelo e tecido simulados) conforme a qualidade
  monta(){for(const h of this.her){h.u.mostra(false);h.c?.mostra(false)}while(this.her.length<Q.heroi)this.her.push({u:new Uniforme(this.S),c:Q.fios?new Cabeleira(this.S):null,id:-1});for(const h of this.her){if(!h.c&&Q.fios)h.c=new Cabeleira(this.S);h.u.mostra(false);h.c?.mostra(false);h.id=-1;if(h.c)h.c.est=-1}if(Q.conchas&&!this.cascas)this.cascas=new Cascas(this.S);if(this.cascas)this.cascas.m.visible=false}
  // aparência completa de um jogador: n = ficha, kit = uniforme, lado = 0|1 (estampa do time)
  veste(id,n,kit,lado,gol){
    const v=n.vis||(n.vis=aparencia(n));Ficha.por(id,0,v.tom,v.verm??.1,.35,U.molhado.value);Ficha.por(id,1,...v.rosto);Ficha.por(id,2,0,0,0,0);Ficha.por(id,3,0,v.sob??.9,v.barba,1);const k=gol?kit.gol||{camisa:'#f2c418',camisa2:'#16181d',pad:0,calcao:'#16181d',meia:'#f2c418',num:'#16181d'}:kit;
    Ficha.cor(id,4,k.camisa,k.pad||0);Ficha.cor(id,5,k.camisa2,lado);Ficha.cor(id,6,k.calcao);Ficha.cor(id,7,k.meia,1);Ficha.cor(id,8,v.chuteira||'#ffd400',v.chutAc||0);Ficha.cor(id,9,k.num,id);Ficha.cor(id,10,CORES_CABELO[v.corCab]?.[1]||'#0b0806',v.corte);Ficha.cor(id,11,v.iris||'#2f1a0e',0);Ficha.por(id,14,0,gol?1:0,gol||v.manga?1:0,0);
    estampaJogador(id,n.apelido||n.nome,n.num);this.info[id]={n,v,ac:v.ac,cap:n.capitao?'#ffd400':0,clube:k.camisa};this.at[id].esc=n.alt||1;
  }
  acessorios(){this.ac.distribui(this.info.map((q,id)=>q&&this.vis[id]&&(q.ac||q.cap)?{id,ac:q.ac,capitao:q.cap,clube:q.clube}:null).filter(Boolean))}
  // prepara uma partida: uniformes sem conflito, estampas, torcida e letreiros
  arma(P,kits){
    this.P=P;this.rep=null;this.kits=kits;for(let t=0;t<2;t++){const c=P.T[t].c;estampaTime(t,{...c.marca,patro:c.patro,num:kits[t].num,c1:kits[t].camisa,...(c.marca?{c1:c.marca.c1}:{})});P.T[t].j.forEach(j=>this.veste(j.id,j.n,kits[t],t,j.i===0))}
    for(let i=22;i<25;i++){const r=semente(400+i*7+(P.semente||0)|0);this.veste(i,{nome:'',num:'',vis:{tom:r(),rosto:[r(),r()*.5,r()*.4,r()*.6],barba:r()<.4?.6:0,corte:[1,2,0,10][r()*4|0],corCab:r()*3|0,chuteira:'#15161a'}},UNIF_JUIZ,1,false);Ficha.cor(i,5,UNIF_JUIZ.camisa2,3)}
    for(const j of P.J)this.vis[j.id]=true;for(let i=22;i<25;i++)this.vis[i]=true;this.vis[25]=false;this.acessorios();this.fita.n=this.fita.i=0;for(const h of this.her)h.id=-1;
  }
  troca(j){this.veste(j.id,j.n,this.kits[j.t],j.t,j.i===0);this.acessorios();for(const h of this.her)if(h.id===j.id)h.id=-1}
  esconde(){for(let i=0;i<MAXJ;i++)this.vis[i]=false;this.P=null;this.anel.visible=this.seta.visible=false;this.bola.oculta=true}
  // ---------- um quadro da partida ----------
  quadro(dt,cam){
    const P=this.P;if(this.rep)return this.quadroReplay(dt,cam);if(!P)return;const b=P.b.p,alvo={x:b.x,y:b.y,z:b.z},bol=this.bola,quem=P.dono||P.maos;
    for(const j of P.J){const a=j.at;this.vis[j.id]=!j.fora;if(j.fora)continue;a.x=j.x+j.ox;a.z=j.z+j.oz;a.yaw=j.yaw;a.vx=j.vx;a.vz=j.vz;a.alvo=P.fase==='gol'&&P.festa&&j===P.festa.j?null:quem===j&&P.dono&&Math.hypot(j.vx,j.vz)>2?(Math.sin(a.t*.9+j.id)>-.15?{x:j.x+Math.sin(j.yaw)*9,y:.9,z:j.z+Math.cos(j.yaw)*9}:alvo):alvo;const v=Math.hypot(j.vx,j.vz);
      a.esf=amort(a.esf,lim((v-5.5)/2.5,0,1)*.8+(1-j.gas)*.5,3,dt);const E=a.expr,g=P.golInfo,fe=P.fase==='gol'&&g;E[1]=fe&&g.t===j.t?1:0;E[0]=fe&&g.t===j.t?.65:j.ac&&(j.ac.bola||j.ac.tipo==='cabeca')?.35:0;E[2]=fe&&g.t!==j.t?.7:v>6.5?.5:.12;E[3]=fe&&g.t!==j.t?.45:0;if(j.i!==0)a.segura=amort(a.segura,P.cob&&P.cob.tipo==='lateral'&&P.cob.j===j&&!j.ac?1:0,10,dt);
      const u=1-j.gas;Ficha.por(j.id,0,this.info[j.id].v.tom,.1+u*.35,lim(.3+(1-j.teto)*1.2+u*.4,0,1),U.molhado.value);if(j.ac?.raiz&&(j.ac.tipo==='carrinho'||j.ac.tipo==='mergulho'||j.ac.tipo==='queda'))Ficha.por(j.id,14,Math.min(1,Ficha.ler(j.id,14,0)+dt*(U.molhado.value*.5+.12)),Ficha.ler(j.id,14,1),Ficha.ler(j.id,14,2));a.atualiza(dt)}
    for(const o of[P.juiz,...P.bandeiras]){const a=o.at;a.x=o.x;a.z=o.z;a.yaw=o.yaw;a.vx=o.vx;a.vz=o.vz;a.alvo=alvo;a.atualiza(dt)}
    bol.oculta=false;bol.atualiza(dt,.02,cam.v);this.grava(dt);this.visual(dt,cam);
    const c=P.ctrl,m=this.marcador&&P.humano>=0&&c&&!c.fora&&!cam.cena&&P.fase!=='gol'&&!(P.fase==='cobranca'&&P.cob&&P.cob.tipo==='penalti')&&!P.disputa;this.anel.visible=this.seta.visible=!!m;if(m){const a=c.at,y=a.P[10]+.36;this.anel.position.set(a.P[0],.012,a.P[2]);this.seta.position.set(a.P[9],y+Math.sin(a.t*3)*.015,a.P[11]);this.seta.rotation.y=cam.yaw;const s=lim(cam.p.distanceTo(this.seta.position)/14,.62,2.6);this.seta.scale.setScalar(s)}
  }
  // nível de detalhe, cabelo, tecido, sombras de contato e grama pisada
  visual(dt,cam){
    const C=cam.C,px=C.position.x,py=C.position.y,pz=C.position.z,k=Math.tan(C.fov*PI/360)/.33,L=[];C.updateMatrixWorld();_fru.setFromProjectionMatrix(_mp.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse));
    for(let i=0;i<MAXJ;i++){if(!this.vis[i]){this.niv[i]='';continue}const a=this.at[i],d=Math.hypot(a.P[0]-px,a.P[1]-py,a.P[2]-pz)*k;_esf.center.set(a.P[0],a.P[1],a.P[2]);_esf.radius=1.5;const ve=_fru.intersectsSphere(_esf);L.push([i,d,ve]);const era=this.niv[i];this.niv[i]=!ve&&d>14?'c':d<(era==='a'||era==='h'?21:19)?'a':d<(era==='b'?52:47)?'b':'c'}
    // heróis: os mais próximos dentro do quadro
    const C_=L.filter(l=>l[2]&&l[1]<(this.her.some(h=>h.id===l[0])?12.5:10.5)).sort((a,b)=>a[1]-b[1]-(this.her.some(h=>h.id===a[0])?1.4:0)+(this.her.some(h=>h.id===b[0])?1.4:0)).slice(0,Math.min(Q.heroi,this.her.length)).map(l=>l[0]);
    for(const h of this.her)if(h.id>=0&&!C_.includes(h.id)){h.id=-1;h.u.mostra(false);h.c?.mostra(false)}for(const id of C_)if(!this.her.some(h=>h.id===id)){const h=this.her.find(h=>h.id<0);if(!h)continue;h.id=id;h.u.mostra(true);if(h.c)h.c.define(Ficha.ler(id,Ficha.cabelo,3)|0,id)}
    for(const h of this.her)if(h.id>=0){this.niv[h.id]='h';if(h.c){h.c.uid.value=h.id;h.c.mostra(true)}const a=this.at[h.id];h.u.passo(a,dt,this.semPano);h.c?.passo(a,dt)}
    this.el.distribui(this.niv);if(this.cascas)this.cascas.distribui(L.filter(l=>this.niv[l[0]]==='a'||this.niv[l[0]]==='h'&&!Q.fios).map(l=>l[0]));
    // sombras de contato e grama aberta pelos pés
    const M=this.man,W=U.pisa.array;M.comeca();L.sort((a,b)=>a[1]-b[1]);let n=0;const b=this.bola.p;for(const [i,d] of L){if(d>60)break;const P=this.at[i].P;for(const o of[36,45]){const x=P[o],y=P[o+1],z=P[o+2],f=lim(1-(y-.07)/.3,0,1);M.poe(x,z,.42+(1-f)*.3,f*.62);if(n<7&&d<16&&f>.35){W[n].set(x,z,.17,f);n++}}}
    if(!this.bola.oculta){const f=lim(1-(b.y-RB)/1.6,0,1);M.poe(b.x,b.z,.26+(1-f)*.5,f*.75);W[7].set(b.x,b.z,.13,b.y<.3?1:0)}else W[7].set(0,0,0,0);for(;n<7;n++)W[n].set(0,0,0,0);M.acaba();TEX.ossos.needsUpdate=TEX.jog.needsUpdate=true;
  }
  // ---------- replay: fita circular a 30 quadros por segundo ----------
  grava(dt){
    const F=this.fita,P=this.P;F.t+=dt;if(F.t<1/30)return;const d=F.t;F.t=0;const T=122,N=25;F.q||=Array.from({length:F.cap},()=>({a:new Float32Array(N*T),b:new Float32Array(14),vis:0,dt:.033}));const q=F.q[F.i];q.dt=Math.min(d,.12);q.vis=0;for(let i=0;i<N;i++)if(this.vis[i]){const a=this.at[i],o=i*T;q.vis|=1<<i;q.a.set(a.G,o);q.a.set(a.P,o+64);q.a[o+112]=a.x;q.a[o+113]=a.z;q.a[o+114]=a.yaw;q.a[o+115]=a.vx;q.a[o+116]=a.vz;q.a[o+117]=a.t;for(let e=0;e<4;e++)q.a[o+118+e]=TEX.jog.image.data[(i*LJOG+2)*4+1+e]}
    const b=this.bola;q.b.set([b.p.x,b.p.y,b.p.z,b.v.x,b.v.y,b.v.z,b.w.x,b.w.y,b.w.z,b.q.x,b.q.y,b.q.z,b.q.w,0]);q.rede=[U.rede[0].value.clone(),U.rede[1].value.clone()];F.i=(F.i+1)%F.cap;F.n=Math.min(F.n+1,F.cap);void P;
  }
  // toca os últimos 'seg' segundos, terminando 'antes' segundos antes do fim da fita
  tocaReplay(seg,antes,vel){const F=this.fita;if(F.n<20)return 0;const fim=F.n-1;let k=fim,s=0;while(k>1&&s<antes)s+=F.q[(F.i-F.n+k+F.cap*2)%F.cap].dt,k--;const f=k;s=0;while(k>1&&s<seg)s+=F.q[(F.i-F.n+k+F.cap*2)%F.cap].dt,k--;this.rep={k,f,ini:k,u:0,vel,seg:s};return s/vel}
  reinicia(vel){if(this.rep){this.rep.k=this.rep.ini;this.rep.u=0;if(vel)this.rep.vel=vel}}
  quadroReplay(dt,cam){
    const R=this.rep,F=this.fita,pega=k=>F.q[(F.i-F.n+Math.min(k,R.f)+F.cap*2)%F.cap],T=122;R.u+=dt*R.vel/pega(R.k+1).dt;while(R.u>=1){R.u-=1;if(R.k<R.f-1)R.k++;else{R.u=1;break}}
    const A=pega(R.k),B=pega(R.k+1),u=Math.min(1,R.u),w=1-u;for(let i=0;i<25;i++){const v=A.vis>>i&1;this.vis[i]=!!v;if(!v)continue;const a=this.at[i],o=i*T,G=a.G;for(let k=0;k<64;k+=4){const p=o+k,s=A.a[p]*B.a[p]+A.a[p+1]*B.a[p+1]+A.a[p+2]*B.a[p+2]+A.a[p+3]*B.a[p+3]<0?-u:u;let l=0;for(let c=0;c<4;c++){G[k+c]=A.a[p+c]*w+B.a[p+c]*s;l+=G[k+c]**2}l=1/Math.sqrt(l);for(let c=0;c<4;c++)G[k+c]*=l}for(let k=0;k<48;k++)a.P[k]=A.a[o+64+k]*w+B.a[o+64+k]*u;
      a.x=lerp(A.a[o+112],B.a[o+112],u);a.z=lerp(A.a[o+113],B.a[o+113],u);a.yaw=A.a[o+114]+angDif(A.a[o+114],B.a[o+114])*u;a.vx=A.a[o+115];a.vz=A.a[o+116];a.t=A.a[o+117]+u*A.dt;for(let e=0;e<4;e++)TEX.jog.image.data[(i*LJOG+2)*4+1+e]=A.a[o+118+e];const f=(i*LJOG+Ficha.vento)*4,D=TEX.jog.image.data;D[f]=a.vx;D[f+2]=a.vz;a.escreve()}
    const b=this.bola,s=this.sal||(this.sal={p:new THREE.Vector3(),v:new THREE.Vector3(),w:new THREE.Vector3(),q:new THREE.Quaternion()});if(!R.s){R.s=1;for(const k of['p','v','w','q'])s[k].copy(b[k])}
    b.p.set(lerp(A.b[0],B.b[0],u),lerp(A.b[1],B.b[1],u),lerp(A.b[2],B.b[2],u));b.v.set(A.b[3],A.b[4],A.b[5]);b.w.set(A.b[6],A.b[7],A.b[8]).multiplyScalar(R.vel);if(A.rede)for(let k=0;k<2;k++)U.rede[k].value.copy(A.rede[k]);b.oculta=false;b.atualiza(dt,.02*Math.max(.4,R.vel),null);this.visual(dt*Math.max(.35,R.vel),cam);this.anel.visible=this.seta.visible=false;
  }
  acabaReplay(){const s=this.sal,b=this.bola;if(this.rep&&this.rep.s)for(const k of['p','v','w','q'])b[k].copy(s[k]);this.rep=null}
}
const _fru=new THREE.Frustum(),_mp=new THREE.Matrix4(),_esf=new THREE.Sphere();
// aparência sorteada a partir do nome: tom de pele, traços, barba, cabelo e acessórios
function aparencia(n){let h=7;for(const c of(n.nome||'')+(n.num||''))h=h*31+c.charCodeAt(0)|0;const r=semente(h),tom=[.02,.12,.28,.42,.55,.7,.85,.98][r()*8|0],es=tom>.5,ro=[0,0,0,0];ro[r()*4|0]=.35+r()*.6;ro[r()*4|0]+=r()*.4;if(es)ro[0]=Math.max(ro[0],.35+r()*.5);
  const corte=es?[1,2,2,4,5,6,9,8,0,2][r()*10|0]:[2,3,3,10,2,1,7,8,4,3][r()*10|0],corCab=r()<.06?4+(r()*5|0):es?0:[0,1,1,2,2,4,3][r()*7|0];return{tom,rosto:ro,barba:r()<.45?.35+r()*.55:0,corte,corCab,sob:.85+r()*.2,iris:es||r()<.7?'#2f1a0e':['#3d6b8a','#5a6b3a','#6b4a24'][r()*3|0],chuteira:['#ffd400','#ff3d2e','#f4f5f2','#19c3e6','#ff7a00','#c8ff3d','#111318'][r()*7|0],manga:r()<.16,ac:{brinco:r()<.12?1+(r()*3|0):0,oculos:0,pulseira:r()<.22?1+(r()*2|0):0,faixa:r()<.05?1+(r()*2|0):0}}}
