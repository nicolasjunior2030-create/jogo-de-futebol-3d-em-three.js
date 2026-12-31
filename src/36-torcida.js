// CAMADA 6: arquibancada lotada — impostores gerados do próprio personagem, cores dos clubes, bandeiras, celulares e reações.
U.animo=uniform(new THREE.Vector4(.12,.1,0,0));   // x,y: euforia da casa e dos visitantes; z,w: decepção de cada lado
U.canto=uniform(0);U.ola=uniform(-9);U.visit1=uniform(new THREE.Color('#0f3fae'));U.visit2=uniform(new THREE.Color('#ffffff'));U.flash=uniform(.25);
const POSES_T=[[0,1,10,0,5,1,0,4],[2,3,7,6,9,11,3,2],[8,4,8,0,8,10,8,1]];
// desenha as 12 poses em 2 ângulos num atlas; canais: R camisa, G pele, B cabelo e calça (já com luz), A recorte
function assaTorcida(R){
  const cw=1.8,ch=2.42,rt=new THREE.RenderTarget(2304,512,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4}),S=new THREE.Scene(),A=[];
  for(let l=0;l<2;l++)for(let k=0;k<12;k++){const a=new Ator(l*12+k);a.x=k*cw;a.y=l*ch;a.yaw=l*.75;a.acao('torcida',{de:k/30+.001,vel:0,trava:true,entrada:0});a.atualiza(.0001);A.push(a)}TEX.ossos.needsUpdate=true;
  const g=new THREE.InstancedBufferGeometry();for(const k in Corpo.at)g.setAttribute(k,Corpo.at[k]);const A_=Corpo.A,I=[...A_.i_a_skin,...A_.i_a_cloth,...A_.i_a_hard];g.setIndex(I);g.setAttribute('pid',new THREE.InstancedBufferAttribute(Float32Array.from({length:24},(_,i)=>i),1));g.instanceCount=24;
  const m=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,fog:false}),F=prepara(m,pelePosicao({pesos:4})),ax=varying(F.aux),pt=floor(ax.x.mul(255).add(.5)),p=varying(F.rest),eh=k=>step(k-.5,pt).mul(step(pt,k+.5)),mk=_amostraMask(F.uv).b;
  const sup=eh(0).mul(step(.98,p.y)),pele=sup.mul(mk.oneMinus()),cam=eh(1).add(eh(4)),esc=sat(pele.add(cam)).oneMinus().mul(mix(.55,1,step(1.4,p.y).oneMinus())),luz=F.N.y.mul(.5).add(.5).mul(.6).add(F.N.z.mul(.32)).add(.16).mul(ax.w.mul(.6).add(.4));
  m.colorNode=vec3(cam,pele,esc).mul(luz);const M=new THREE.Mesh(g,m);M.frustumCulled=false;S.add(M);const C=new THREE.OrthographicCamera(-cw/2,12*cw-cw/2,2*ch-.06,-.06,.1,20);C.position.set(0,0,8);C.updateMatrixWorld();
  const cc=new THREE.Color(),al=R.getClearAlpha();R.getClearColor(cc);R.setClearColor(0,0);R.setRenderTarget(rt);R.render(S,C);R.setRenderTarget(null);R.setClearColor(cc,al);try{R.backend.generateMipmaps(rt.texture)}catch(e){}m.dispose();g.dispose();return{t:rt.texture,rt,cw,ch};
}
function criaTorcida(R,S,est){
  const at=assaTorcida(R),r=semente(99),ct=est.ct,n=ct.length,V=[],K=[],pt=(s,d)=>{const u=(s/ct.total*n)%n,i=u|0,f=u-i,a=ct[i],b=ct[(i+1)%n],nx=lerp(a.nx,b.nx,f),nz=lerp(a.nz,b.nz,f);return[lerp(a.x,b.x,f)+nx*d,lerp(a.z,b.z,f)+nz*d,nx,nz]};
  const lugar=(F,larg,sup)=>F.forEach(([d,y],fi)=>{let s=r()*.4;while(s<ct.total){const c=pt(s,d+larg*.55),curva=Math.abs(Math.abs(c[2])-1)>.001&&Math.abs(Math.abs(c[3])-1)>.001?(ARQ.r+d)/ARQ.r:1;if(s%11.33>1.35&&r()<.965){const vis=c[0]>18&&c[1]>4&&(!sup||c[0]>30),j=(r()-.5)*.12;V.push(c[0]-c[3]*j,y,c[1]+c[2]*j,Math.atan2(-c[2],-c[3]));K.push(r(),r(),vis?1:0,.93+r()*.16)}s+=(.53+r()*.05)/curva}});
  lugar(est.filas.a,ARQ.passo1,false);lugar(est.filas.b,ARQ.passo2,true);
  // embaralha para poder reduzir a densidade sem abrir buracos regulares
  const N=V.length/4,ord=Uint32Array.from({length:N},(_,i)=>i);for(let i=N-1;i>0;i--){const j=r()*(i+1)|0,t=ord[i];ord[i]=ord[j];ord[j]=t}const v=new Float32Array(N*4),k_=new Float32Array(N*4);for(let i=0;i<N;i++)for(let c=0;c<4;c++){v[i*4+c]=V[ord[i]*4+c];k_[i*4+c]=K[ord[i]*4+c]}
  const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1).translate(0,.5,0));g.setAttribute('lug',new THREE.InstancedBufferAttribute(v,4));g.setAttribute('gen',new THREE.InstancedBufferAttribute(k_,4));
  const m=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide}),L=attribute('lug','vec4'),G=attribute('gen','vec4'),h=(a,b)=>fract(sin(G.x.mul(a).add(G.y.mul(b))).mul(4375.5453)),P_=uniformArray(POSES_T.flat(),'float');
  const eu=mix(U.animo.x,U.animo.y,G.z),tr=mix(U.animo.z,U.animo.w,G.z),angE=atan(L.z,L.x),ola=smoothstep(.35,0,abs(mod(angE.sub(U.ola).add(PI),TAU).sub(PI))).toVar(),ex=step(h(12.9,78.2),max(eu,ola)).toVar(),de=step(h(39.3,11.1),tr).mul(ex.oneMinus()).toVar();
  const ritmo=floor(U.t.mul(mix(mix(.35,.12,de),1.9,ex)).add(G.x.mul(17))),qual=floor(fract(sin(ritmo.mul(12.7).add(G.y.mul(311))).mul(437.5)).mul(7.999)),pose=P_.element(select(ex.greaterThan(.5),8,select(de.greaterThan(.5),16,0)).add(qual.toInt())).toVar();
  const sent=step(h(93.1,17.3),float(.42).sub(eu.mul(.5))).mul(ex.oneMinus()),pula=abs(sin(U.canto.mul(PI).add(G.x.mul(.9)))).mul(ex).mul(mix(.05,.24,sat(eu))).add(ola.mul(.1)),base=L.xyz.add(vec3(0,pula.sub(sent.mul(.40)),0)).toVar();
  const vc=cameraPosition.sub(base),lado=normalize(vec3(vc.z,0,vc.x.negate())),ang=mod(atan(vc.x,vc.z).sub(L.w).add(PI),TAU).sub(PI).toVar(),viu=step(.38,abs(ang)),esp=select(viu.greaterThan(.5),sign(ang).negate(),select(G.y.greaterThan(.5),1,-1)),bal=sin(U.t.mul(1.3).add(G.y.mul(40))).mul(.02).mul(positionGeometry.y);
  m.positionNode=base.add(lado.mul(positionGeometry.x.mul(at.cw).mul(G.w).add(bal))).add(vec3(0,positionGeometry.y.mul(at.ch).sub(.06).mul(G.w),0));
  const u=positionGeometry.xy,uvA=varying(vec2(u.x.mul(esp).add(.5).add(pose).div(12),float(1).sub(u.y.add(viu)).add(1).div(2))),tx=texture(at.t,uvA),a=tx.a,cz=tx.rgb.div(max(a,.05));
  const c1=mix(U.clube1,U.visit1,G.z),c2=mix(U.clube2,U.visit2,G.z),s=h(5.7,41.9),neutro=mix(vec3(.045,.05,.065),vec3(.55,.55,.53),step(.55,h(8.1,3.3))),cam=select(s.lessThan(.62),c1,select(s.lessThan(.84),c2,neutro)).mul(mix(.75,1.1,h(2.2,9.4))),pel=mix(vec3(.62,.36,.24),vec3(.12,.055,.03),pow(h(61.7,7.3),1.4)),esc=mix(vec3(.02,.016,.014),vec3(.16,.09,.04),pow(h(4.4,31.7),4));
  const lz=vertexStage(U.arq.mul(mix(1,.4,smoothstep(3,30,L.y))).mul(mix(.8,1.15,h(1.1,5.5))).mul(U.gol.mul(.25).add(1)));
  m.colorNode=Fn(()=>{Discard(a.lessThan(.34));return vertexStage(cam).mul(cz.r).add(vertexStage(pel).mul(cz.g)).add(vertexStage(esc).mul(cz.b)).mul(lz).mul(1.25)})();
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.userData.semSonda=true;M.name='torcida';const T={g:new THREE.Group(),N,at};T.g.add(M);
  // ---- bandeiras ----
  const nb=90,bv=new Float32Array(nb*4),bk=new Float32Array(nb*4);for(let i=0;i<nb;i++){const j=(r()*N|0);bv.set(v.subarray(j*4,j*4+4),i*4);bk.set(k_.subarray(j*4,j*4+4),i*4)}
  const gb=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1,12,2).translate(.5,0,0));gb.setAttribute('lug',new THREE.InstancedBufferAttribute(bv,4));gb.setAttribute('gen',new THREE.InstancedBufferAttribute(bk,4));
  const mb=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide}),bx=positionGeometry.x,by=positionGeometry.y,vai=sin(U.t.mul(mix(1.2,2.6,G.x)).add(G.y.mul(30))).mul(mix(.45,.95,sat(eu.mul(1.5)))),dirT=vec3(cos(L.w),0,sin(L.w).negate()),alt=float(2.35).add(eu.mul(.5)),tam=mix(1.3,2.3,G.y),haste=vec3(0,1,0).mul(cos(vai)).add(dirT.mul(sin(vai))),asa=dirT.mul(cos(vai)).sub(vec3(0,1,0).mul(sin(vai))).mul(sign(cos(U.t.mul(mix(1.2,2.6,G.x)).add(G.y.mul(30))))),on=sin(bx.mul(7).sub(U.t.mul(9)).add(G.x.mul(20))).mul(bx).mul(.17);
  mb.positionNode=L.xyz.add(vec3(0,1.2,0)).add(haste.mul(alt.sub(.9).add(by.mul(tam).mul(.66)))).add(asa.mul(bx.mul(tam))).add(vec3(sin(L.w),0,cos(L.w)).mul(on.add(.3)));
  const fx=select(G.w.lessThan(.985),step(.5,fract(by.add(.5).mul(1.5))),select(G.w.lessThan(1.04),step(bx,.5),step(length(vec2(bx.sub(.5).mul(1.5),by)),.3)));mb.colorNode=mix(c1,c2,fx).mul(U.arq).mul(mix(.95,.42,smoothstep(3,30,L.y))).mul(on.mul(3.4).add(1)).mul(.85);
  const B=new THREE.Mesh(gb,mb);B.frustumCulled=false;B.userData.semSonda=true;gb.instanceCount=nb;T.g.add(B);
  // ---- celulares acesos e flashes: pontos que viram discos de bokeh ----
  const nc=1500,cv=new Float32Array(nc*4),ck=new Float32Array(nc*4);for(let i=0;i<nc;i++){const j=(r()*N|0);cv.set(v.subarray(j*4,j*4+4),i*4);ck.set([r(),r(),r(),r()],i*4)}
  const gc=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));gc.setAttribute('lug',new THREE.InstancedBufferAttribute(cv,4));gc.setAttribute('gen',new THREE.InstancedBufferAttribute(ck,4));
  const mc=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),T_=U.t.mul(1.7).add(G.x.mul(50)),fl=step(.985,fract(sin(floor(T_).mul(7.31).add(G.y.mul(91))).mul(9137.7))).mul(pow(fract(T_).oneMinus(),6)).mul(60).mul(U.flash),cel=step(G.z,U.flash.mul(.5)).mul(mix(1.2,3.4,G.w)).mul(sin(U.t.mul(.7).add(G.y.mul(60))).mul(.2).add(.8)),pc=L.xyz.add(vec3(sin(U.t.mul(.8).add(G.x.mul(40))).mul(.12),1.62,0)),vq=cameraPosition.sub(pc),lc=normalize(vec3(vq.z,0,vq.x.negate()));
  mc.positionNode=pc.add(lc.mul(positionGeometry.x.mul(.13))).add(vec3(0,positionGeometry.y.mul(.13),0)).add(normalize(vq).mul(.5));mc.colorNode=mix(vec3(1,.95,.86),vec3(.78,.88,1),G.w).mul(vertexStage(cel.add(fl))).mul(smoothstep(.5,.1,length(uv().sub(.5)))).mul(U.noite.mul(.85).add(.15));
  const Ce=new THREE.Mesh(gc,mc);Ce.frustumCulled=false;Ce.renderOrder=4;Ce.userData.semSonda=true;gc.instanceCount=nc;T.g.add(Ce);S.add(T.g);
  T.densidade=(f)=>{g.instanceCount=Math.floor(N*f)};T.densidade(Q.torcida);
  // ---- humor: volta ao normal aos poucos; reage a gol, quase-gol e defesa ----
  T.alvo=[.12,.1];T.x=[.12,.1,0,0];T.reage=(tipo,lado)=>{const o=1-lado;if(tipo==='gol'){T.x[lado]=1;T.x[2+o]=.95;T.x[o]=0}else if(tipo==='quase'){T.x[lado]=Math.max(T.x[lado],.1);T.x[2+lado]=.75;T.x[o]=Math.max(T.x[o],.4)}else if(tipo==='defesa'){T.x[lado]=Math.max(T.x[lado],.6);T.x[2+o]=.6}else if(tipo==='ataque')T.x[lado]=Math.max(T.x[lado],.45);else if(tipo==='ola')T.ola=0};
  T.passo=(dt)=>{for(let i=0;i<2;i++){T.x[i]=amort(T.x[i],T.alvo[i],.16,dt);T.x[2+i]=amort(T.x[2+i],0,.3,dt)}U.animo.value.set(...T.x);U.canto.value=(U.canto.value+dt*1.9)%2e3;if(T.ola!==undefined){T.ola+=dt*.72;U.ola.value=T.ola-PI;if(T.ola>TAU*2){T.ola=undefined;U.ola.value=-9}}};
  return T;
}
