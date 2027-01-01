// CAMADA 2: corpo do jogador — malha de 44 mil triângulos, 16 articulações na placa de vídeo, rosto com morphs, pele, olhos e chuteiras.
const MAXJ=26,NOSSOS=16,LJOG=16;
const Corpo={};
const OSSO={pelve:0,coluna:1,peito:2,cabeca:3,bracoE:4,anteE:5,maoE:6,bracoD:7,anteD:8,maoD:9,coxaE:10,canelaE:11,peE:12,coxaD:13,canelaD:14,peD:15};

async function carregaCorpo(){
  const J=lerJson('human.json'),b=await infla('human.raw'),TA={uint8:Uint8Array,uint16:Uint16Array,int16:Int16Array,int8:Int8Array,uint32:Uint32Array};
  const A={};for(const k in J.arr){const [o,n,t]=J.arr[k];A[k]=new TA[t](b.slice(o,o+n*TA[t].BYTES_PER_ELEMENT).buffer)}
  const n=J.nv,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv_=new Float32Array(n*2),il=(s,c)=>{const o=new Uint8Array(n*c);for(let k=0;k<c;k++)for(let i=0;i<n;i++)o[i*c+k]=s[k*n+i];return o};
  for(let i=0;i<n;i++){for(let k=0;k<3;k++)pos[i*3+k]=J.bmin[k]+A.pos[k*n+i]/65535*(J.bmax[k]-J.bmin[k]);uv_[i*2]=A.uv[i]/65535;uv_[i*2+1]=A.uv[n+i]/65535;
    let x=A.nor[i]/32767,y=A.nor[n+i]/32767,z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),c=(1-Math.abs(x))*(y<0?-1:1);x=a;y=c}const l=Math.hypot(x,y,z);nor[i*3]=x/l;nor[i*3+1]=y/l;nor[i*3+2]=z/l}
  // pele que a camisa sempre cobre (ombros, manga e a faixa fora do anel da gola): sai da lista para não atravessar o tecido
  const coberta=i=>{const x=Math.abs(pos[i*3]),y=pos[i*3+1],s=(x-.21)*.66-(y-1.407)*.75;return x>.121&&s<.142&&y>1.2&&y<1.54||y>1.38&&y<(pos[i*3+2]>.05?1.45:1.53)&&s<.1&&Math.hypot(x/.082,(pos[i*3+2]-.0265)/.0555)>1.1};
  for(let i=0;i<n;i++){const p=A.aux[i],m=p===4?150:p===1?70:0;if(A.aux[3*n+i]<m)A.aux[3*n+i]=m}   // dobra da gola e camisa não ficam pretas
  for(const k of['i_hero_skin','i_a_skin','i_b_skin']){const I=A[k],o=[];for(let i=0;i<I.length;i+=3)if(!(coberta(I[i])&&coberta(I[i+1])&&coberta(I[i+2])))o.push(I[i],I[i+1],I[i+2]);A[k]=Uint16Array.from(o)}
  Object.assign(Corpo,{J,A,n,nh:J.nh,pos,nor,uv:uv_,ski:il(A.ski,4),skw:il(A.skw,4),aux:il(A.aux,4),piv:J.piv,pai:J.par});
  const B=(a,c,nz)=>new THREE.BufferAttribute(a,c,nz);Corpo.at={position:B(pos,3),normal:B(nor,3),uv:B(uv_,2),ski:B(Corpo.ski,4,true),skw:B(Corpo.skw,4,true),aux:B(Corpo.aux,4,true)};
  // deltas dos morphs em textura: 4 rostos + 5 expressões
  const M=J.nm,nh=J.nh,W=256,H=Math.ceil(M*nh/W),d=new Float32Array(W*H*4);for(let m=0;m<M;m++)for(let i=0;i<nh;i++)for(let k=0;k<3;k++)d[(m*nh+i)*4+k]=A.morph[m*3*nh+k*nh+i]/127*J.ms[m];
  TEX.morph=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.FloatType);TEX.morph.needsUpdate=true;Corpo.morphW=W;
  const dt=(w,h)=>{const t=new THREE.DataTexture(new Float32Array(w*h*4),w,h,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t};
  TEX.ossos=dt(NOSSOS*3,MAXJ);TEX.jog=dt(LJOG,MAXJ);
  [TEX.peleC,TEX.peleE,TEX.mascara,TEX.dobras,TEX.cilio]=await Promise.all([imagem('skinL.webp',{srgb:true,aniso:8}),imagem('skinD.webp',{srgb:true,aniso:8}),imagem('mask.webp'),imagem('clothN.webp'),imagem('lash.png')]);
}
// tabela de aparência por jogador (uma linha da textura TEX.jog)
const Ficha={pele:0,morph:1,camisa:4,camisa2:5,calcao:6,meia:7,chuteira:8,numero:9,cabelo:10,iris:11,olhar:12,vento:13,extra:14,
  por(id,campo,a,b,c,d){const o=(id*LJOG+campo)*4,t=TEX.jog.image.data;t[o]=a;t[o+1]=b;t[o+2]=c;if(d!==undefined)t[o+3]=d;TEX.jog.needsUpdate=true},
  cor(id,campo,hex,d){const c=_cor.set(hex);this.por(id,campo,c.r,c.g,c.b,d)},ler(id,campo,k){return TEX.jog.image.data[(id*LJOG+campo)*4+k]}};
const _cor=new THREE.Color();

// ---------- nós de vértice: pele de 16 ossos lida da textura ----------
const bracoS=p=>abs(p.x).sub(.21).mul(.66).add(p.y.sub(1.407).mul(-.75)),anteS=p=>dot(vec3(abs(p.x),p.y,p.z).sub(vec3(.379,1.215,.018)),vec3(.502,-.48,.718)).div(.273);   // posição ao longo do braço e do antebraço
function pelePosicao({pesos=4,morph=false,vento=0,sobCamisa=false,desloca=null}={}){
  const pid=attribute('pid','float'),ln=pid.add(.5).toInt(),si=attribute('ski','vec4').mul(255).add(.5).toInt(),sw=attribute('skw','vec4'),aux=attribute('aux','vec4'),fator=pesos===2?float(1).div(sw.x.add(sw.y)):float(1);
  const linha=l=>{let s=null;for(let k=0;k<pesos;k++){const c='xyzw'[k],t=textureLoad(TEX.ossos,ivec2(si[c].mul(3).add(l),ln)).mul(sw[c]);s=s?s.add(t):t}return s.mul(fator).toVar()};
  const r0=linha(0),r1=linha(1),r2=linha(2);let p=positionGeometry,n=normalGeometry;
  if(morph)p=Fn(()=>{const q=vec3(positionGeometry).toVar();If(vertexIndex.lessThan(uint(Corpo.nh)),()=>{const w0=textureLoad(TEX.jog,ivec2(1,ln)).toVar(),w1=textureLoad(TEX.jog,ivec2(2,ln)).toVar(),w2=textureLoad(TEX.jog,ivec2(3,ln)).x;
    [w0.x,w0.y,w0.z,w0.w,w1.x,w1.y,w1.z,w1.w,w2].forEach((w,m)=>{const i=vertexIndex.toInt().add(m*Corpo.nh);q.addAssign(textureLoad(TEX.morph,ivec2(i.mod(Corpo.morphW),i.div(Corpo.morphW))).xyz.mul(w))})});return q})();
  if(desloca)p=desloca(p,n,ln);
  if(sobCamisa)p=p.sub(n.mul(smoothstep(.095,.125,abs(p.x)).mul(smoothstep(.17,.13,bracoS(p)).mul(.006).add(smoothstep(.206,.172,bracoS(p)).mul(.007))).mul(step(p.y,1.53))));
  let P=vec3(dot(r0,vec4(p,1)),dot(r1,vec4(p,1)),dot(r2,vec4(p,1))),N=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));
  if(vento){const v=textureLoad(TEX.jog,ivec2(Ficha.vento,ln)),f=aux.z.mul(vento),o=sin(p.y.mul(17).add(p.x.mul(9)).add(U.t.mul(15)).add(pid.mul(3))).mul(.5).add(sin(p.y.mul(31).sub(U.t.mul(23)).add(p.z.mul(13))).mul(.3));P=P.add(normalize(N).mul(f.mul(o.mul(.5).add(.3)).mul(v.w))).sub(vec3(v.x,v.y,v.z).mul(f).mul(.35))}
  P=P.toVar();return{pos:P,nor:N,ln,pid,aux,rest:positionGeometry,restN:normalGeometry,uv:uv()};
}
const lerJog=(F,c)=>textureLoad(TEX.jog,ivec2(int(c),F.lin));
// normal perturbada por uma altura (derivadas de tela)
const relevo=Fn(([N,h,k])=>{const sx=positionView.dFdx(),sy=positionView.dFdy(),r1=cross(sy,N),r2=cross(N,sx),det=dot(sx,r1).mul(faceDirection),g=sign(det).mul(r1.mul(h.dFdx()).add(r2.mul(h.dFdy())));return normalize(abs(det).mul(N).sub(g.mul(k)))});
// normal de textura tangente, com base calculada a partir da UV
const normalTex=Fn(([N,t,m,k])=>{const q0=positionView.dFdx(),q1=positionView.dFdy(),s0=t.dFdx(),s1=t.dFdy(),a=cross(q1,N),b=cross(N,q0),T=a.mul(s0.x).add(b.mul(s1.x)),B=a.mul(s0.y).add(b.mul(s1.y)),d=max(dot(T,T),dot(B,B)),e=select(d.equal(0),0,faceDirection.mul(d.inverseSqrt()));return normalize(T.mul(m.x.mul(e).mul(k)).add(B.mul(m.y.mul(e).mul(k))).add(N.mul(m.z)))});
function prepara(m,F){m.positionNode=F.pos;F.N=normalize(transformNormalToView(vertexStage(F.nor)));if(m.side===THREE.DoubleSide)F.N=F.N.mul(faceDirection);F.lin=varying(F.pid).add(.5).toInt();return F}
const _amostraMask=(u)=>{const m=vec2(u.x.sub(.63).div(.37),float(.87).sub(u.y).div(.74)),d=step(0,m.x).mul(step(m.x,1)).mul(step(0,m.y)).mul(step(m.y,1));return texture(TEX.mascara,m).rgb.mul(d)};

// ---------- pele: textura, poros, suor, barba, sobrancelha e dispersão subsuperficial ----------
function matPele(heroi,op={}){
  const m=heroi?new THREE.MeshSSSNodeMaterial():new THREE.MeshStandardNodeMaterial(),F=prepara(m,pelePosicao({pesos:4,morph:true,sobCamisa:true})),u=F.uv,uf=vec2(u.x,u.y.oneMinus()),d=lerJog(F,0),mk=_amostraMask(u).toVar(),g=lerJog(F,Ficha.morph+2),cab=lerJog(F,Ficha.cabelo),ao_=varying(F.aux.w);
  const c0=mix(texture(TEX.peleC,uf).rgb,texture(TEX.peleE,uf).rgb,d.x),fio=texture(TEX.ruido,u.mul(vec2(46,30))).g,pont=smoothstep(.35,.75,texture(TEX.ruido,u.mul(38)).b);
  const lv=abs(u.y.sub(.477)),cerda=texture(TEX.ruido,vec2(u.y.mul(.34),u.x.sub(pow(lv.sub(.045),2).mul(8)).mul(6.5))).b,sob=sat(cerda.sub(mk.x.mul(.95).oneMinus()).div(.62)).mul(g.y),bar=mk.y.mul(g.z).mul(pont.mul(.55).add(.55)),cou=mk.z.mul(g.w).mul(fio.mul(.5).add(.6)),pelo=cab.rgb.mul(.4);
  const cd=mix(vec3(luminance(c0)),c0,.76).mul(.84),c1=mix(cd,cd.mul(vec3(1.09,.93,.9)),d.y),c2=mix(c1,pelo,sat(sob.mul(1.2)).mul(.9)),c3=mix(c2,pelo.mul(.8).add(c1.mul(.12)),sat(bar)),c4=mix(c3,pelo.mul(.7).add(c1.mul(.06)),sat(cou));
  const pr=varying(F.rest),ex=lerJog(F,Ficha.extra),luva=smoothstep(.86,.89,anteS(pr)).mul(ex.y),manga=smoothstep(.12,.14,bracoS(pr)).mul(smoothstep(.93,.9,anteS(pr))).mul(step(pr.y,1.42)).mul(ex.z),veste=max(luva,manga);
  const cg=mix(lerJog(F,4).rgb,mix(vec3(.9),lerJog(F,Ficha.chuteira).rgb,step(.5,fract(pr.z.mul(26)))),luva);
  m.colorNode=mix(c4,cg,veste).mul(ao_.mul(.35).add(.65));
  const gotaEm=q=>smoothstep(.70,.86,texture(TEX.ruido,q.mul(13)).a).mul(d.z),gota=gotaEm(u).toVar(),perto=smoothstep(9,2.2,positionView.z.negate());
  const alt=(q,g_)=>texture(TEX.ruido,q.mul(31)).a.mul(.00019).add(g_.mul(.0008)),ep=max(fwidth(u.x).add(fwidth(u.y)).mul(.4),.00028).toVar(),h0=alt(u,gota).toVar(),ux_=u.add(vec2(ep,0)),uy_=u.add(vec2(0,ep)),grad=vec3(h0.sub(alt(ux_,gotaEm(ux_))),h0.sub(alt(uy_,gotaEm(uy_))),ep.mul(1.15));
  m.normalNode=heroi?normalTex(F.N,u,vec3(grad.xy.div(grad.z),1),perto):F.N;
  const oleo=texture(TEX.ruido,u.mul(5.3)).a.mul(.12);m.roughnessNode=mix(float(.56).sub(oleo),.31,sat(d.z.mul(.65).add(d.w).add(gota.mul(.5)))).add(sat(cou.add(bar)).mul(.2)).add(veste.mul(.3));m.metalness=0;m.aoNode=ao_;
  if(heroi){m.thicknessColorNode=veste.oneMinus().mul(sat(sob.mul(1.25).add(bar).add(cou)).oneMinus()).mul(mix(vec3(.62,.16,.075),vec3(.30,.075,.035),d.x)).mul(ao_);m.thicknessDistortionNode=float(.32);m.thicknessAmbientNode=float(.055);m.thicknessAttenuationNode=float(.62);m.thicknessPowerNode=float(2.6);m.thicknessScaleNode=float(1.7);m.specularIntensity=.72;m.ior=1.4;}
  Object.assign(m,op);return m;
}

// ---------- estampa da camisa ----------
const padrao=Fn(([p,c1,c2,id])=>{
  const f=fwidth(p.x).add(.0015),aa=x=>smoothstep(f.negate(),f,x),r=c1.toVar(),k=float(0).toVar(),ax=abs(p.x);
  k.assign(select(id.equal(1),aa(sin(p.x.mul(PI/.052)).mul(.0166)),k));                 // listras verticais
  k.assign(select(id.equal(2),aa(sin(p.y.mul(PI/.062)).mul(.0197)),k));                 // listras horizontais
  k.assign(select(id.equal(3),aa(p.x),k));                                              // meio a meio
  k.assign(select(id.equal(4),aa(float(.062).sub(abs(p.x.mul(.78).add(p.y).sub(1.22)).mul(.78))),k));   // faixa diagonal
  k.assign(select(id.equal(5),aa(ax.sub(.205)),k));                                     // mangas contrastantes
  k.assign(select(id.equal(6),smoothstep(1.42,.92,p.y),k));                             // degradê
  k.assign(select(id.equal(7),step(.5,fract(floor(p.x.div(.07).add(.5)).add(floor(p.y.div(.07))).mul(.5))),k));   // xadrez
  k.assign(select(id.equal(8),aa(float(.055).sub(ax)),k));                              // faixa central
  k.assign(select(id.equal(9),aa(p.y.sub(1.385).add(ax.mul(.25))),k));                  // ombros
  return mix(r,c2,k);
});
// ---------- tecido: camisa, calção, meias e gola ----------
// a aba da gola sobe 3 mm e vem 5 mm para a câmera: nunca corta a camisa
const golaPorCima=F=>{const g=step(3.5/255,F.aux.x).mul(step(F.aux.x,4.5/255));F.pos=F.pos.add(normalize(F.nor).mul(g).mul(smoothstep(.45,.75,uv().y)).mul(.003)).add(normalize(cameraPosition.sub(F.pos)).mul(g).mul(.005)).toVar();return F};
function matTecido(heroi,F0,op={}){
  const m=heroi?new THREE.MeshPhysicalNodeMaterial({side:THREE.DoubleSide}):new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide}),F=prepara(m,F0||golaPorCima(pelePosicao({pesos:4,vento:.055}))),ax=varying(F.aux),pt=floor(ax.x.mul(255).add(.5)),p=varying(F.rest).toVar(),nz=varying(F.restN).z,u=F.uv;
  const a=lerJog(F,Ficha.camisa),b=lerJog(F,Ficha.camisa2),cs=lerJog(F,Ficha.calcao),me=lerJog(F,Ficha.meia),nu=lerJog(F,Ficha.numero),molh=lerJog(F,0).w,suor=lerJog(F,0).z,trim=ax.y.mul(.06),fT=fwidth(trim).add(.0008),bainha=(l)=>smoothstep(l.add(fT),l.sub(fT),trim);
  // número e nome nas costas, número, escudo e patrocínio no peito
  const cel=nu.w,base=vec2(mod(cel,8),floor(cel.div(8))),tx=(q,r)=>texture(TEX.nomes,base.add(clamp(q,.004,.996)).mul(vec2(1/8,1/4))).r.mul(step(0,q.x)).mul(step(q.x,1)).mul(step(r,q.y)).mul(step(q.y,1));
  const qc=vec2(p.x.negate().div(.36).add(.5),float(1.475).sub(p.y).div(.45)),qf=vec2(p.x.sub(.0).div(.36).add(.5),float(1.475).sub(p.y).div(.45));
  const costas=tx(qc,0).mul(step(nz,-.12)),qn=vec2(p.x.add(.085).div(.115).add(.5),float(1.372).sub(p.y).div(.115)),peito=tx(vec2(qn.x,qn.y.mul(.62).add(.36)),.36).mul(step(.1,nz)).mul(step(.36,qn.y.mul(.62).add(.36)));
  const fr=texture(TEX.frente,vec2(qf.x,qf.y.mul(.5).add(b.w.mul(.5)))),fk=fr.a.mul(step(.1,nz)).mul(step(0,qf.x)).mul(step(qf.x,1)).mul(step(0,qf.y)).mul(step(qf.y,1));
  const camisa=mix(mix(mix(mix(padrao(p,a.rgb,b.rgb,a.w),b.rgb,bainha(float(.019)).mul(step(abs(a.w.sub(5)),.5).oneMinus())),nu.rgb,costas),nu.rgb,peito),fr.rgb,fk);
  const lat=smoothstep(.155,.165,abs(p.x)).mul(smoothstep(.028,.022,abs(p.z.add(.005)))),qs=vec2(p.x.add(.105).div(.10).add(.5),float(.70).sub(p.y).div(.10)),nc=tx(vec2(qs.x,qs.y.mul(.62).add(.36)),.36).mul(step(.1,nz)).mul(step(.36,qs.y.mul(.62).add(.36))),calcao=mix(mix(cs.rgb,a.rgb,max(lat,bainha(float(.013)))),a.rgb,nc);
  const faixa=smoothstep(.71,.72,u.y).mul(smoothstep(.93,.92,u.y)),fina=smoothstep(.62,.63,u.y).mul(smoothstep(.665,.655,u.y)),meia=mix(me.rgb,mix(b.rgb,vec3(.9),step(distance3(b.rgb,me.rgb),.12)),max(faixa,fina).mul(me.w));
  const eh=k=>step(k-.5,pt).mul(step(pt,k+.5)),c=camisa.mul(eh(1)).add(calcao.mul(eh(2))).add(meia.mul(eh(3))).add(mix(b.rgb,a.rgb,bainha(float(.006))).mul(eh(4)));
  const lama=texture(TEX.ruido,p.xy.mul(3.1)).a,suj=smoothstep(.55,.8,lama).mul(lerJog(F,Ficha.extra).x),umid=sat(molh.add(suor.mul(smoothstep(.45,.7,lama)).mul(eh(1)).mul(.45)));
  const seco=mix(c,vec3(.10,.085,.035),suj.mul(.55)),trama=sin(p.x.mul(2400)).mul(sin(p.y.mul(2400))),ft=smoothstep(1.5,.55,length(fwidth(p.xy)).mul(2400));
  m.colorNode=seco.mul(mix(1,.55,umid)).mul(ax.w.mul(.5).add(.5)).mul(trama.mul(ft).mul(.07).add(1));
  const ud=vec2(u.x,float(.98535).sub(u.y).div(.69531)),dob=texture(TEX.dobras,ud).xyz.mul(2).sub(1),ehT=eh(1).add(eh(2)),mt=vec3(dob.xy.mul(ehT),mix(1,dob.z,ehT));
  const canela=sin(u.x.mul(TAU*46)).mul(eh(3)).mul(.00035);
  m.normalNode=heroi?relevo(normalTex(F.N,ud,mt,float(.62)),trama.mul(.00006).mul(ft).add(canela),float(1)):normalTex(F.N,ud,mt,float(.95));
  m.roughnessNode=mix(float(.8),.36,umid);m.metalness=0;m.aoNode=ax.w;
  m.emissiveNode=seco.mul(select(faceDirection.lessThan(0),float(.10),float(0))).mul(U.lampada.mul(.8).add(.2));   // tecido fino: a luz atravessa e clareia o avesso
  if(heroi){m.sheenNode=mix(seco,vec3(1),.35).mul(.32).mul(umid.oneMinus());m.sheenRoughness=.45}
  Object.assign(m,op);return m;
}
const distance3=(a,b)=>length(a.sub(b));
// ---------- olhos, dentes e chuteiras ----------
function matDuro(heroi){
  const m=heroi?new THREE.MeshPhysicalNodeMaterial():new THREE.MeshStandardNodeMaterial(),F=prepara(m,pelePosicao({pesos:4,morph:true})),ax=varying(F.aux),pt=floor(ax.x.mul(255).add(.5)),p=varying(F.rest).toVar(),u=F.uv,eh=k=>step(k-.5,pt).mul(step(pt,k+.5)),ch=lerJog(F,Ficha.chuteira),ol=lerJog(F,Ficha.olhar),ir=lerJog(F,Ficha.iris);
  const e=Corpo.J.eye,cE=vec3(...e[0].slice(0,3)),cD=vec3(...e[1].slice(0,3)),d=normalize(p.sub(select(p.x.greaterThan(0),e[0][0]>0?cE:cD,e[0][0]>0?cD:cE))),gz=normalize(vec3(ol.x,ol.y,1)),an=TSL.acos(clamp(dot(d,gz),-1,1)).div(.405).toVar(),v=d.sub(gz),raio=texture(TEX.ruido,vec2(atan(v.y,v.x).mul(.9),an.mul(.12))).g;
  const iris=pow(ir.rgb,vec3(.72)).mul(raio.mul(1.1).add(.5)).mul(smoothstep(1.02,.72,an).mul(.75).add(.25)),olho=mix(mix(vec3(.74,.70,.67),iris,smoothstep(1.03,.96,an)),vec3(.004),smoothstep(.36,.29,an)).mul(smoothstep(.0125,.004,p.y.sub(e[0][1])).mul(.65).add(.35));
  const sola=step(ax.y,.16),cad=step(.16,ax.y).mul(step(ax.y,.5)),trava=step(.5,ax.y).mul(step(ax.y,.8)),lat=abs(ax.z.sub(.5)).mul(2),ris=smoothstep(.06,.05,abs(fract(u.x.mul(3.1).add(u.y.mul(1.5))).sub(.5))).mul(smoothstep(.22,.3,u.x)).mul(smoothstep(.72,.62,u.x)).mul(smoothstep(.35,.5,lat));
  const bota=mix(mix(ch.rgb,vec3(.025),max(sola,ris)),mix(ch.rgb,vec3(1),.8),cad),c=bota.add(vec3(0)).mul(eh(5)).add(olho.mul(eh(6))).add(vec3(.68,.64,.56).mul(eh(8)));
  m.colorNode=mix(c,vec3(.62),trava.mul(eh(5))).mul(mix(ax.w.mul(.4).add(.6),1,eh(6)));m.normalNode=F.N;const molh=lerJog(F,0).w;m.roughnessNode=mix(mix(float(.36),.17,molh),.11,eh(6)).add(sola.add(cad).mul(eh(5)).mul(.25));const met=step(.5,ch.w).mul(step(ch.w,1.5)).mul(eh(5)),neon=step(1.5,ch.w).mul(eh(5));m.metalnessNode=max(trava.mul(eh(5)).mul(.4),met.mul(sola.add(cad).oneMinus()).mul(.92));m.emissiveNode=ch.rgb.mul(neon).mul(sola.add(cad).add(trava).oneMinus().clamp(0,1)).mul(.55);
  if(heroi){m.clearcoatNode=eh(5).mul(.55).add(eh(6).mul(.6));m.clearcoatRoughness=.09}
  return m;
}
function matCilio(){const m=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,roughness:.7}),F=prepara(m,pelePosicao({morph:true})),u=F.uv;m.colorNode=vec3(.012,.009,.008);m.opacityNode=texture(TEX.cilio,vec2(u.x,u.y.oneMinus())).r;m.normalNode=F.N;return m}
// versão econômica para quem está longe: um só material para o corpo todo
function matLonge(){
  const m=new THREE.MeshLambertNodeMaterial(),F=prepara(m,pelePosicao({pesos:2,vento:.05,desloca:topete})),ax=varying(F.aux),pt=floor(ax.x.mul(255).add(.5)),p=varying(F.rest),nz=varying(F.restN).z,u=F.uv,eh=k=>step(k-.5,pt).mul(step(pt,k+.5)),J=c=>lerJog(F,c),d=J(0),a=J(4),b=J(5),nu=J(9),mk=_amostraMask(u),g=J(3),cab=J(Ficha.cabelo).rgb.mul(.5);
  const uf=vec2(u.x,u.y.oneMinus()),ex=J(14),pr=varying(F.rest),lv=smoothstep(.86,.89,anteS(pr)).mul(ex.y),mg=smoothstep(.12,.14,bracoS(pr)).mul(smoothstep(.93,.9,anteS(pr))).mul(step(pr.y,1.42)).mul(ex.z),pele=mix(mix(mix(mix(texture(TEX.peleC,uf).rgb,texture(TEX.peleE,uf).rgb,d.x),cab,sat(mk.x.mul(g.y).add(mk.y.mul(g.z)).add(mk.z.mul(g.w)))),a.rgb,mg),vec3(.8),lv);
  const base=vec2(mod(nu.w,8),floor(nu.w.div(8))),q=vec2(p.x.negate().div(.36).add(.5),float(1.475).sub(p.y).div(.45)),dn=step(0,q.x).mul(step(q.x,1)).mul(step(0,q.y)).mul(step(q.y,1)).mul(step(nz,-.12)),n=texture(TEX.nomes,base.add(clamp(q,.004,.996)).mul(vec2(1/8,1/4))).r.mul(dn),qf=vec2(p.x.div(.36).add(.5),q.y),fr=texture(TEX.frente,vec2(qf.x,qf.y.mul(.5).add(b.w.mul(.5)))),fk=fr.a.mul(step(.1,nz)).mul(step(0,qf.x)).mul(step(qf.x,1)).mul(step(0,qf.y)).mul(step(qf.y,1));
  const cam=mix(mix(mix(padrao(p,a.rgb,b.rgb,a.w),b.rgb,smoothstep(.021,.017,ax.y.mul(.06))),nu.rgb,n),fr.rgb,fk),me=J(7),fx=step(.71,u.y).mul(step(u.y,.93)).mul(me.w),cb=eh(1).add(eh(2)).add(eh(3)).add(eh(4)).mul(d.w).mul(.42).oneMinus();
  m.colorNode=pele.mul(eh(0)).add(cam.mul(eh(1))).add(J(6).rgb.mul(eh(2))).add(mix(me.rgb,mix(b.rgb,vec3(.9),step(distance3(b.rgb,me.rgb),.12)),fx).mul(eh(3))).add(b.rgb.mul(eh(4))).add(J(8).rgb.mul(eh(5))).add(vec3(.4).mul(eh(6))).add(vec3(.02).mul(eh(7))).add(vec3(.6).mul(eh(8))).mul(cb).mul(ax.w.mul(.55).add(.45));m.normalNode=F.N;return m;
}

// ---------- nomes, números e escudos ----------
const FONTE_N='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
function criaEstampas(){
  TEX.nomes=telaTex(2048,1280,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h)},{srgb:false,aniso:8});TEX.nomes.colorSpace=THREE.NoColorSpace;
  TEX.frente=telaTex(1024,2048,(g,w,h)=>g.clearRect(0,0,w,h),{aniso:8});TEX.frente.premultiplyAlpha=false;
}
function estampaJogador(id,nome,num){const g=TEX.nomes.g,x=(id%8)*256,y=(id/8|0)*320;g.fillStyle='#000';g.fillRect(x,y,256,320);g.save();g.beginPath();g.rect(x,y,256,320);g.clip();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';g.font='800 58px '+FONTE_N;const t=nome.toUpperCase().slice(0,14),lw=Math.min(236,g.measureText(t).width);g.fillText(t,x+128,y+84,lw);
  g.font='800 262px '+FONTE_N;const s=String(num);g.save();g.translate(x+128,y+286);g.scale(s.length>1?1.0:1.12,1);g.fillText(s,0,0,232);g.restore();g.restore();TEX.nomes.needsUpdate=true}
function estampaTime(i,time){const g=TEX.frente.g,Y=i*1024;g.clearRect(0,Y,1024,1024);g.save();g.translate(0,Y);desenhaEscudo(g,time,1024*.735,1024*.335,150);g.fillStyle=time.num;g.textAlign='center';g.textBaseline='middle';g.font='800 172px '+FONTE_N;g.fillText(time.patro,512,596,680);g.restore();TEX.frente.needsUpdate=true}
// escudo fictício: forma + símbolo + iniciais, usado na camisa, no placar e nos menus
function desenhaEscudo(g,t,x,y,s){
  g.save();g.translate(x,y);g.scale(s/100,s/100);const forma=()=>{g.beginPath();if(t.forma===1){g.arc(0,0,48,0,TAU)}else if(t.forma===2){g.moveTo(0,-50);g.lineTo(43,-25);g.lineTo(43,25);g.lineTo(0,50);g.lineTo(-43,25);g.lineTo(-43,-25);g.closePath()}else if(t.forma===3){g.moveTo(-42,-46);g.lineTo(42,-46);g.lineTo(42,10);g.quadraticCurveTo(40,34,0,52);g.quadraticCurveTo(-40,34,-42,10);g.closePath()}else{g.moveTo(0,-52);g.quadraticCurveTo(22,-40,44,-42);g.quadraticCurveTo(50,20,0,54);g.quadraticCurveTo(-50,20,-44,-42);g.quadraticCurveTo(-22,-40,0,-52);g.closePath()}};
  forma();g.fillStyle=t.c1;g.fill();g.save();g.clip();g.fillStyle=t.c2;if(t.simb===0)g.fillRect(-10,-60,20,120);else if(t.simb===1){g.save();g.rotate(-.62);g.fillRect(-80,-9,160,18);g.restore()}else if(t.simb===2){g.fillRect(-60,-60,120,38)}else if(t.simb===3){for(const k of[-32,0,32])g.fillRect(k-7,-60,14,120)}else{g.beginPath();for(let k=0;k<10;k++){const r=k%2?11:26,a=-PI/2+k*PI/5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r-6)}g.fill()}g.restore();
  g.lineWidth=5;g.strokeStyle=t.c2;forma();g.stroke();g.fillStyle=t.num===t.c2?t.c1:t.c2;g.textAlign='center';g.textBaseline='middle';g.font='800 35px '+FONTE_N;g.lineWidth=7;g.lineJoin='round';g.strokeStyle=t.c1;g.strokeText(t.sigla,0,24,72);g.fillStyle=t.c2;g.fillText(t.sigla,0,24,72);g.restore();
}

// ---------- malhas instanciadas por nível de detalhe ----------
class Elenco{
  constructor(S){this.g=new THREE.Group();this.g.name='elenco';S.add(this.g);this.lod={};const A=Corpo.A,geo=(ix,pid)=>{const g=new THREE.InstancedBufferGeometry();for(const k in Corpo.at)g.setAttribute(k,Corpo.at[k]);g.setIndex(new THREE.BufferAttribute(ix,1));g.setAttribute('pid',pid);g.instanceCount=0;return g},junta=(...l)=>{const o=new Uint16Array(l.reduce((s,a)=>s+a.length,0));let k=0;for(const a of l){o.set(a,k);k+=a.length}return o};
    const faz=(nome,grupos)=>{const pid=new THREE.InstancedBufferAttribute(new Float32Array(MAXJ),1);pid.setUsage(THREE.DynamicDrawUsage);const ms=grupos.map(([ix,m,s])=>{const o=new THREE.Mesh(geo(ix,pid),m);o.frustumCulled=false;o.castShadow=s!==0;o.receiveShadow=true;o.userData.semSonda=true;this.g.add(o);return o});this.lod[nome]={pid,ms,n:0}};
    faz('h',[[A.i_hero_skin,matPele(true)],[A.i_hero_cloth,matTecido(true)],[A.i_hero_hard,matDuro(true)],[A.i_hero_lash,matCilio(),0]]);
    faz('a',[[A.i_a_skin,matPele(false)],[A.i_a_cloth,matTecido(false)],[A.i_a_hard,matDuro(false)]]);
    const longe=matLonge();faz('b',[[junta(A.i_b_skin,A.i_b_cloth,A.i_b_hard),longe]]);faz('c',[[junta(A.i_c_skin,A.i_c_cloth,A.i_c_hard),longe]]);
  }
  // níveis: vetor com a letra do nível de cada jogador visível ('' = escondido)
  distribui(niv){for(const k in this.lod){const L=this.lod[k];let n=0;for(let i=0;i<niv.length;i++)if(niv[i]===k)L.pid.array[n++]=i;L.pid.needsUpdate=true;L.n=n;for(const m of L.ms){m.geometry.instanceCount=n;m.visible=n>0}}}
}
