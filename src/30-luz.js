// CAMADA 4: refletores com sombra suave, luz de área, iluminação global por sonda, feixes na névoa, chuva e superfície molhada.
const HORAS={
  noite:{nome:'Noite',arq:[.6,.68,.86],lamp:1,noite:1,ceuA:'#050a18',ceuB:'#1b2540',chave:['#fff3df',3.1],contra:['#dfe9ff',2.5],lado:['#fff8ec',.62],ceu:['#a9bfe8',.42],chao:'#4d7a2c',nevoa:[.030,.040,.066],dens:.0062,dir:[.62,1,.72],amb:.75,exp:1.02},
  tarde:{nome:'Fim de tarde',arq:[.98,.86,.82],lamp:.7,noite:.25,ceuA:'#2c4a86',ceuB:'#ff9552',chave:['#ffe3c2',3.2],contra:['#ffc79c',1.7],lado:['#fff0de',.5],ceu:['#e6d3d6',.6],chao:'#5b7a2c',nevoa:[.155,.125,.125],dens:.0048,dir:[.95,.8,.5],amb:.8,exp:1},
  dia:{nome:'Dia',arq:[1.5,1.62,1.8],lamp:.05,noite:0,ceuA:'#2569c9',ceuB:'#bcd9f3',chave:['#fff6e2',4.1],contra:['#d7e8ff',.7],lado:['#eef5ff',.35],ceu:['#cfe2ff',.95],chao:'#6b9a3c',nevoa:[.42,.52,.63],dens:.0022,dir:[.45,1,.6],amb:1,exp:.86}};

function criaLuz(R,S,est,campo){
  const L={hora:'noite',alcance:26};const G=new THREE.Group();G.name='luzes';S.add(G);
  const dirL=(sombra)=>{const l=new THREE.DirectionalLight('#fff',1);G.add(l,l.target);if(sombra){l.castShadow=true;l.shadow.bias=-.0006;l.shadow.normalBias=.022;l.shadow.radius=2.6;const c=l.shadow.camera;c.near=5;c.far=130}return l};
  const chave=dirL(true),contra=dirL(true),l1=dirL(false),l2=dirL(false),hemi=new THREE.HemisphereLight('#fff','#fff',1);G.add(hemi);L.chave=chave;L.contra=contra;L.hemi=hemi;
  // luz de área: duas faixas de refletores ao longo das laterais (brilho alongado em pele, chuteira e grama molhada)
  L.areas=[];const area=()=>{if(L.areas.length)return;THREE.RectAreaLightNode.setLTC(RectAreaLightTexturesLib.init());for(const z of[-1,1]){const a=new THREE.RectAreaLight('#fff5e6',5.5,70,3);a.position.set(0,33,z*38);a.lookAt(0,0,z*4);G.add(a);L.areas.push(a)}};
  const env={v:null,t:0,pm:new THREE.PMREMGenerator(R)};
  U.nevoaCor=uniform(new THREE.Color(.03,.04,.066));U.nevoaDens=uniform(.006);
  const dist=positionView.z.negate();S.fogNode=fog(U.nevoaCor.mul(mix(.75,1.25,smoothstep(-10,30,positionWorld.y))),dist.mul(U.nevoaDens).pow2().negate().exp().oneMinus().mul(.55).add(dist.mul(U.nevoaDens).negate().exp().oneMinus().mul(.45)).mul(mix(1,.62,smoothstep(5,16,cameraPosition.y))));

  // ---- feixes de luz cortando a névoa ----
  const nF=Math.min(Q.feixes,est.focos.length),v=[],nn=[],w=[],ix=[];
  for(let k=0;k<nF;k++){const {p,alvo}=est.focos[Math.floor(k*est.focos.length/nF)],d=new THREE.Vector3().subVectors(alvo,p).normalize(),a=new THREE.Vector3(0,1,0).cross(d).normalize(),b=new THREE.Vector3().crossVectors(d,a),o=v.length/3,C=56,s=18;
    for(let j=0;j<=1;j++)for(let i=0;i<=s;i++){const t=i/s*TAU,r=j?9.5:1.5,x=Math.cos(t),y=Math.sin(t)*(j?1:.6);v.push(p.x+d.x*C*j+(a.x*x+b.x*y)*r,p.y+d.y*C*j+(a.y*x+b.y*y)*r,p.z+d.z*C*j+(a.z*x+b.z*y)*r);const n=new THREE.Vector3().addScaledVector(a,x).addScaledVector(b,Math.sin(t)).addScaledVector(d,-.14).normalize();nn.push(n.x,n.y,n.z);w.push(j,k)}
    for(let i=0;i<s;i++)ix.push(o+i,o+i+1,o+i+s+1,o+i+1,o+i+s+2,o+i+s+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(w,2));g.setIndex(ix);
  U.feixe=uniform(1);const fm=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
  {const V_=normalize(cameraPosition.sub(positionWorld)),bd=pow(abs(dot(normalize(normalWorldGeometry_()),V_)),2.6),t=uv().x,q=positionWorld,fum=texture(TEX.ruido,q.xy.add(q.zx.mul(.6)).mul(.021).add(vec2(U.t.mul(.006),U.t.mul(-.004)))).r.mul(1.5).sub(.18);
   const cal=pow(t.oneMinus(),1.7).mul(smoothstep(0,.03,t)).mul(bd).mul(sat(fum)).mul(smoothstep(2,16,length(cameraPosition.sub(q)))).mul(smoothstep(-.5,5,q.y));
   fm.colorNode=vec3(1,.95,.86).mul(cal).mul(U.feixe).mul(U.lampada).mul(U.chuva.mul(.75).add(1)).mul(mix(.2,.085,smoothstep(5,16,cameraPosition.y)));fm.opacityNode=float(1);}
  const feixes=new THREE.Mesh(g,fm);feixes.frustumCulled=false;feixes.renderOrder=6;S.add(feixes);L.feixes=feixes;
  // halo suave em volta de cada conjunto de refletores
  const hm=new THREE.SpriteNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});hm.colorNode=vec3(1,.95,.88).mul(pow(sat(length(uv().sub(.5)).mul(2).oneMinus()),2.6)).mul(U.lampada).mul(U.feixe).mul(U.chuva.mul(.5).add(1)).mul(.26);
  const hal=new THREE.Group();for(const f of est.focos){const s=new THREE.Sprite(hm);s.position.copy(f.p);s.scale.set(11,8,1);hal.add(s)}hal.renderOrder=5;S.add(hal);L.halos=hal;

  // ---- chuva: riscos verticais em volta da câmera e respingos no gramado ----
  const caixa=vec3(26,15,26),chuva=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));
  {const m=chuva.material,h=k=>hash(instanceIndex.add(uint(k*104729))),b=vec3(h(1),h(2),h(3)).mul(caixa),vel=vec3(1.1,mix(-10.5,-8.2,h(4)),.5),c=cameraPosition,rel=b.add(vel.mul(U.t)).sub(c).mod(caixa).sub(caixa.mul(.5)),pos=c.add(rel).add(vec3(0,2.4,0)).toVar();
   const eixo=normalize(vel),olho=normalize(c.sub(pos)),lado=normalize(cross(eixo,olho)),comp=mix(.34,.72,h(5));m.positionNode=pos.add(eixo.mul(positionLocal.y.mul(comp))).add(lado.mul(positionLocal.x).mul(max(length(rel).mul(U.pix).mul(2.2),.0045)));
   const lum=mix(.35,1,h(6)).mul(smoothstep(13,7,length(rel))).mul(smoothstep(.6,1.6,length(rel)));m.colorNode=vec3(.72,.82,1).mul(vertexStage(lum)).mul(smoothstep(.5,.0,abs(uv().y.sub(.5)))).mul(smoothstep(.5,.1,abs(uv().x.sub(.5)))).mul(U.chuva).mul(U.arq.y.mul(.26).add(.16));}
  chuva.frustumCulled=false;chuva.count=Q.chuva;L.cenaChuva=new THREE.Scene();L.cenaChuva.add(chuva);L.gotas=chuva;
  const resp=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));
  {const m=resp.material,f=instanceIndex.toFloat(),T_=U.t.mul(2.6).add(hash(instanceIndex)),cic=floor(T_),vida=fract(T_).toVar(),h=k=>hash(instanceIndex.add(cic.toUint().mul(7919)).add(uint(k*31337))),p=U.foco.xz.add(vec2(h(1),h(2)).sub(.5).mul(30)),base=vec3(p.x,.012,p.y),lado=normalize(cross(vec3(0,1,0),cameraPosition.sub(base))),esc=mix(.05,.1,h(3)).mul(vida.mul(.8).add(.35));void f;
   m.positionNode=base.add(lado.mul(positionLocal.x.mul(esc).mul(1.7))).add(vec3(0,positionLocal.y.mul(esc),0));const x=uv().x.sub(.5).mul(2),y=uv().y,anel=smoothstep(.13,.02,abs(length(vec2(x,y.sub(.13).mul(3.4))).sub(vida.mul(.62)).sub(.06))),pingo=(d,a,k)=>smoothstep(.1,.03,length(vec2(x.sub(vida.mul(d).mul(h(k).mul(.5).add(.6))),y.sub(.1).sub(vida.mul(vida.oneMinus()).mul(a).mul(h(k+1).mul(.9).add(.7)))).mul(vec2(1.3,1))));
   m.colorNode=vec3(.8,.9,1).mul(anel.mul(.42).add(pingo(-.85,2.1,5)).add(pingo(-.25,3,7)).add(pingo(.4,2.6,9)).add(pingo(.95,1.8,11))).mul(vida.oneMinus()).mul(U.chuva).mul(.5);}
  resp.frustumCulled=false;resp.count=Math.floor(Q.chuva*.16);resp.renderOrder=7;S.add(resp);L.respingos=resp;

  // ---- ajustes ----
  const rgb=(c,a)=>c.value.setRGB(a[0],a[1],a[2]);
  L.define=(hora,chove,teto)=>{const h=HORAS[hora]||HORAS.noite;L.hora=hora;L.h=h;rgb(U.arq,h.arq);U.lampada.value=h.lamp;U.noite.value=h.noite;U.ceuA.value.set(h.ceuA);U.ceuB.value.set(h.ceuB);rgb(U.nevoaCor,h.nevoa);U.nevoaDens.value=h.dens*(chove?1.35:1);
    for(const [l,k] of[[chave,h.chave],[contra,h.contra],[l1,h.lado],[l2,h.lado]]){l.color.set(k[0]);l.intensity=k[1]}hemi.color.set(h.ceu[0]);hemi.groundColor.set(h.chao);hemi.intensity=h.ceu[1];
    contra.castShadow=Q.luzes2&&hora!=='dia';for(const l of[chave,contra])l.shadow.mapSize.set(Q.sombra,Q.sombra);U.chuva.value=chove?1:0;L.chove=chove;chuva.visible=resp.visible=chove;U.teto.value=teto==='aberto'||chove?0:1;est.painel.visible=U.teto.value>0;
    if(Q.area&&hora!=='dia')area();for(const a of L.areas){a.visible=Q.area&&hora!=='dia';a.intensity=5.5*h.lamp}S.environmentIntensity=h.amb;R.toneMappingExposure=h.exp;L.sonda(true)};
  // sonda: fotografa o estádio (LEDs, refletores e gramado) e vira luz ambiente e reflexo
  L.sonda=(ja)=>{const vis=[];S.traverse(o=>{if(o!==S&&o.visible&&(o.userData.semSonda||o===feixes||o===hal||o===chuva||o===resp)){vis.push(o);o.visible=false}});const f=U.foco.value,e=S.environment,ne=S.environmentNode;S.environment=null;
    env.v=env.pm.fromScene(S,.03,.2,260,{size:ja?256:128,position:new THREE.Vector3(f.x*.6,1.7,f.z*.6),renderTarget:ja?null:env.v});void e;void ne;S.environment=env.v.texture;for(const o of vis)o.visible=true};
  const mirar=(l,d,k)=>{const f=U.foco.value,tx=l.shadow?.camera?2*L.alcance/Q.sombra:.1,x=Math.round(f.x/tx)*tx,z=Math.round(f.z/tx)*tx;l.target.position.set(x,0,z);l.position.set(x+d[0]*k,d[1]*k,z+d[2]*k);if(l.castShadow){const c=l.shadow.camera,a=L.alcance;if(c.right!==a){c.left=-a;c.right=a;c.top=a;c.bottom=-a;c.updateProjectionMatrix()}}};
  L.passo=(dt)=>{const d=L.h.dir,m=d.map(x=>x*52);mirar(chave,m,1);mirar(contra,[-m[0]*1.05,m[1]*.92,-m[2]*1.1],1);l1.position.set(-60,45,55);l2.position.set(60,45,-55);
    U.molhado.value=amort(U.molhado.value,L.chove?1:0,.6,dt);if(Q.gi){env.t+=dt;if(env.t>Q.gi){env.t=0;L.sonda(false)}}};
  return L;
}
function normalWorldGeometry_(){return TSL.normalWorldGeometry}
