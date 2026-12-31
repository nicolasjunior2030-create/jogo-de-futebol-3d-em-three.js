// CAMADA 1b: estádio em anel (bowl) com dois níveis, letreiros de LED, teto fechado, refletores e céu noturno.
const ARQ={ax:63,az:44,r:17,filas1:24,filas2:22,passo1:.8,passo2:.78,d2:16.5};
// marcas fictícias dos letreiros: [texto, fundo, letra]
const MARCAS=[['ZAPTRO','#e3122b','#ffffff'],['BRIZZA COLA','#0a49c9','#ffe14a'],['KORVIX','#ffd21a','#101010'],['LUMAR+','#00a06a','#ffffff'],['VOLTAGO','#ff5a00','#ffffff'],['TUPIX','#5a1fc9','#c8ff3d'],['AURIVA','#f4f5f2','#c40d25'],['MEGAVOLTZ','#071a5c','#38e1ff']];
U.clube1=uniform(new THREE.Color('#c40d25'));U.clube2=uniform(new THREE.Color('#ffffff'));U.arq=uniform(new THREE.Color(1,1,1));U.teto=uniform(1);U.led=uniform(0);U.gol=uniform(0);U.festa=uniform(0);U.lampada=uniform(1);

// contorno do anel: ponto-base e normal para fora, com espaçamento uniforme
function contorno(n){
  const {ax,az,r}=ARQ,lx=2*(ax-r),lz=2*(az-r),q=PI*r/2,T=2*(lx+lz)+4*q,o=[];
  for(let i=0;i<n;i++){let s=i/n*T;const S=s;let c=null;
    const tr=[[lx,(t)=>[-ax+r+t,-az,0,-1]],[q,(t)=>arc(ax-r,-az+r,-PI/2+t/r)],[lz,(t)=>[ax,-az+r+t,1,0]],[q,(t)=>arc(ax-r,az-r,t/r)],[lx,(t)=>[ax-r-t,az,0,1]],[q,(t)=>arc(-ax+r,az-r,PI/2+t/r)],[lz,(t)=>[-ax,az-r-t,-1,0]],[q,(t)=>arc(-ax+r,-az+r,PI+t/r)]];
    for(const [L,f] of tr){if(s<=L){c=f(s);break}s-=L}
    o.push({x:c[0],z:c[1],nx:c[2],nz:c[3],s:S})}
  function arc(cx,cz,a){return[cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)]}
  o.total=T;return o;
}
// extruda um perfil [[d,y,código],...] ao longo do contorno; o código do trecho vai no atributo 'tipo'
function anelPerfil(ct,perfil){
  const n=ct.length,v=[],nn=[],w=[],tp=[],ix=[];
  for(let k=0;k<perfil.length-1;k++){const [d0,y0,c]=perfil[k],[d1,y1]=perfil[k+1],L=Math.hypot(d1-d0,y1-y0)||1,nd=-(y1-y0)/L,ny=(d1-d0)/L,o=v.length/3;if(c<0)continue;
    for(let i=0;i<=n;i++){const p=ct[i%n],s=i===n?ct.total:p.s;for(const [d,y,f] of[[d0,y0,0],[d1,y1,1]]){v.push(p.x+p.nx*d,y,p.z+p.nz*d);nn.push(p.nx*nd,ny,p.nz*nd);w.push(s,f*L);tp.push(c,k)}}
    for(let i=0;i<n;i++){const a=o+i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(w,2));g.setAttribute('tipo',new THREE.Float32BufferAttribute(tp,2));g.setIndex(ix);return g;
}
function filas(){const a=[],b=[];let y=1.15;for(let i=0;i<ARQ.filas1;i++){a.push([i*ARQ.passo1,y]);y+=.36+.006*i}const topo1=y;y=13.4;for(let i=0;i<ARQ.filas2;i++){b.push([ARQ.d2+i*ARQ.passo2,y]);y+=.56+.004*i}return{a,b,topo1,topo2:y}}
// luz que chega à arquitetura e à torcida: forte junto ao campo, caindo com a altura
const luzArq=(n,p)=>U.arq.mul(mix(1,.34,smoothstep(3,30,p.y))).mul(sat(dot(n,normalize(vec3(p.x.mul(-.6),17,p.z.mul(-.6)).sub(vec3(0,p.y,0)).add(vec3(0,4,0))))).mul(.72).add(.3));

function texLetreiros(){
  return telaTex(2048,1024,(g,w,h)=>{MARCAS.forEach(([t,f,c],i)=>{const y=i*128;g.fillStyle=f;g.fillRect(0,y,w,128);g.save();g.beginPath();g.rect(0,y,w,128);g.clip();g.fillStyle=c;g.globalAlpha=.16;for(let k=-1;k<9;k++){g.beginPath();g.moveTo(k*256+40,y+128);g.lineTo(k*256+130,y);g.lineTo(k*256+170,y);g.lineTo(k*256+80,y+128);g.fill()}
    g.globalAlpha=1;g.textBaseline='middle';g.textAlign='center';g.font='italic 900 96px "Arial Black","Segoe UI Black",Arial,sans-serif';g.fillText(t,512,y+68,860);g.fillText(t,1536,y+68,860);g.restore()})},{aniso:8});
}
// material de LED: painéis de 15 m, com troca de anúncio deslizando
function matLed(uTex,linhaFixa,forca=1.5){
  const m=new THREE.MeshBasicNodeMaterial(),s=uv().x.div(15).add(U.led),i=floor(s),x=fract(s),y=clamp(uv().y,.02,.98),lin1=mod(i.mul(3).add(1),8);
  const c=texture(uTex,vec2(x,lin1.add(y.oneMinus()).div(8))).rgb.toVar(),px=vec2(uv().x.mul(26),uv().y.mul(26)),f=fwidth(px.x),grade=sin(px.x.mul(TAU)).mul(sin(px.y.mul(TAU))).mul(.28).add(.86);
  const pisca=mix(U.clube1,U.clube2,step(.5,fract(uv().x.div(6).add(U.t.mul(1.6)))));
  m.colorNode=mix(c,pisca,U.gol.mul(.85)).mul(mix(grade,1,smoothstep(.2,.7,f))).mul(forca).mul(U.lampada.mul(.35).add(.65));return m;
}

function criaEstadio(){
  const G=new THREE.Group();G.name='estadio';const ct=contorno(272),F=filas();G.ct=ct;G.filas=F;
  // ---- arquibancadas ----
  const perfil=[[-.35,0,0],[-.35,1.95,0],[0,1.95,0],[0,1.15,1]];
  F.a.forEach(([d,y],i)=>{if(i)perfil.push([d,y,1]);const ny=i<F.a.length-1?F.a[i+1][1]:F.topo1;perfil.push([d+ARQ.passo1,y,i<F.a.length-1?2:0]);void ny});
  const dF=ARQ.filas1*ARQ.passo1;perfil.push([dF,F.topo1,3],[dF,12.55,4],[ARQ.d2-.2,12.55,0],[ARQ.d2-.2,12.75,-1]);
  const p2=[[ARQ.d2-.2,13.75,0],[ARQ.d2-.2,14.3,0],[ARQ.d2,14.3,0],[ARQ.d2,13.4,1]];F.b.forEach(([d,y],i)=>{if(i)p2.push([d,y,1]);p2.push([d+ARQ.passo2,y,i<F.b.length-1?2:0])});
  const dT=ARQ.d2+ARQ.filas2*ARQ.passo2;p2.push([dT,F.topo2,3],[dT,F.topo2+2.6,4],[dT,31.4,-1]);
  const mb=new THREE.MeshBasicNodeMaterial(),tp=attribute('tipo','vec2'),s=uv().x,cl=(k)=>step(k-.5,tp.x).mul(step(tp.x,k+.5));
  {const cor=mod(s,11.33),esc=step(cor,1.25),vao=smoothstep(.06,.1,abs(fract(s.div(.52)).sub(.5)).mul(.52)).oneMinus(),bloco=step(.5,fract(s.div(45.3))),conc=vec3(.075,.08,.092).mul(texture(TEX.ruido,vec2(s.mul(.06),positionLocal.y.mul(.11))).r.mul(.7).add(.65));
   const assento=mix(U.clube1,U.clube2,bloco.mul(step(6,mod(tp.y,14)))).mul(.34).mul(mix(1,.22,vao)).mul(smoothstep(0,.12,uv().y).mul(.8).add(.2));
   const fila=mix(assento,conc.mul(1.7),esc),janela=mix(vec3(1,.7,.4),vec3(.62,.78,1),step(.7,hash(floor(s.div(7.5))))).mul(step(.07,fract(s.div(1.25)))).mul(hash(floor(s.div(3.75))).mul(.9).add(.12)).mul(smoothstep(0,.16,uv().y)).mul(.3);
   const base=mix(mix(conc,fila,cl(2)),mix(conc.mul(.55),conc.mul(1.5),esc),cl(1));
   mb.colorNode=mix(base.mul(luzArq(normalWorld,positionWorld)),janela.mul(U.lampada.mul(.7).add(.3)),cl(3));}
  mb.side=THREE.DoubleSide;const bowl=new THREE.Mesh(anelPerfil(ct,perfil),mb),bowl2=new THREE.Mesh(anelPerfil(ct,p2),mb);G.add(bowl,bowl2);
  // ---- letreiros ----
  TEX.led=texLetreiros();const led=matLed(TEX.led),fita=new THREE.Mesh(anelPerfil(ct,[[ARQ.d2-.22,12.75,0],[ARQ.d2-.22,13.75,0]]),matLed(TEX.led,0,1.15));fita.material.side=THREE.DoubleSide;G.add(fita);
  const placa=(x,z,ry,L)=>{const g=new THREE.PlaneGeometry(L,.96,1,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(u.getX(i)-.5)*L+(ry?200:0)+(z>0?90:0));const m=new THREE.Mesh(g,led);m.position.set(x,.54,z);m.rotation.set(0,ry,0);const c=new THREE.Mesh(new THREE.BoxGeometry(L+.1,1.04,.1),new THREE.MeshStandardNodeMaterial({color:'#15181f',roughness:.6}));c.position.set(0,0,-.09);c.castShadow=true;m.add(c);G.add(m)};
  const zB=CAMPO.mz+4.1,xB=CAMPO.mx+4.6;placa(0,-zB,0,96);placa(0,zB,PI,96);placa(-xB,-21.5,PI/2,28);placa(-xB,21.5,PI/2,28);placa(xB,-21.5,-PI/2,28);placa(xB,21.5,-PI/2,28);placa(-xB-1.6,0,PI/2,15);placa(xB+1.6,0,-PI/2,15);
  // ---- teto em anel, tesouras e painéis centrais ----
  const teto=new THREE.Mesh(anelPerfil(ct,[[dT+1.5,31.4,0],[20,33.9,0],[5,35.4,1],[5,36.6,0],[dT+3,34.6,0]]),new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide}));
  {const c=attribute('tipo','vec2').x,nerv=smoothstep(.03,.06,abs(fract(s.div(4.2)).sub(.5))).mul(.35).add(.65),y=positionWorld.y;
   teto.material.colorNode=mix(vec3(.052,.06,.078).mul(nerv).mul(U.arq).mul(mix(1.5,.75,smoothstep(31.5,35.4,y))),mix(U.clube1,vec3(1),.25).mul(U.lampada.mul(1.5).add(U.festa.mul(1.2))),step(.5,c));}G.add(teto);
  const M4=new THREE.Matrix4(),qx=new THREE.Quaternion(),aco=new THREE.MeshBasicNodeMaterial();aco.colorNode=vec3(.085,.095,.115).mul(U.arq).mul(normalWorld.y.mul(-.4).add(.75));
  const barras=[],barra=(a,b,w,h)=>{const v=new THREE.Vector3().subVectors(b,a),L=v.length();qx.setFromRotationMatrix(M4.lookAt(b,a,new THREE.Vector3(0,1,0)));barras.push(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),qx.clone(),new THREE.Vector3(w,h,L)))};
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z),em=(p,d,y)=>V3(p.x+p.nx*d,y,p.z+p.nz*d);
  for(let i=0;i<ct.length;i+=7){const p=ct[i];barra(em(p,dT+1,31),em(p,5,34.7),.28,.7);barra(em(p,dT-2,30.2),em(p,18,33.2),.16,.16)}
  const arco=(z)=>36.4+5.2*(1-(z/39)**2);
  for(let x=-54;x<=54;x+=9){const lim_=39*Math.sqrt(Math.max(.05,1-Math.max(0,(Math.abs(x)-44)/16)**2));let a=null;for(let k=0;k<=12;k++){const z=lerp(-lim_,lim_,k/12),b=V3(x,arco(z),z);if(a){barra(a,b,.42,.95)}a=b}}
  for(let z=-36;z<=36;z+=12)barra(V3(-56,arco(z)+.3,z),V3(56,arco(z)+.3,z),.3,.5);
  const IM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),aco,barras.length);barras.forEach((m,i)=>IM.setMatrixAt(i,m));G.add(IM);
  const pg=new THREE.PlaneGeometry(116,78,28,20).rotateX(PI/2);{const a=pg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,arco(a.getZ(i))+.55)}
  const pm=new THREE.MeshBasicNodeMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false}),pp=positionWorld,cel=min(abs(fract(pp.x.div(4.5)).sub(.5)),abs(fract(pp.z.div(4)).sub(.5)));
  pm.colorNode=vec3(.03,.044,.075).mul(U.arq.mul(.9).add(.15)).mul(smoothstep(0,.06,cel).mul(.6).add(.4)).mul(texture(TEX.ruido,pp.xz.mul(.02)).r.mul(.8).add(.6));pm.opacityNode=U.teto.mul(.9);
  const painel=new THREE.Mesh(pg,pm);painel.renderOrder=-2;G.add(painel);G.painel=painel;
  // ---- refletores ----
  const lamp=[],focos=[],o=new THREE.Object3D();
  const conj=(p,alvo)=>{o.position.copy(p);o.lookAt(alvo);o.updateMatrix();focos.push({p:p.clone(),alvo:alvo.clone()});const base=o.matrix.clone();for(let i=0;i<5;i++)for(let j=0;j<2;j++)lamp.push(new THREE.Matrix4().multiplyMatrices(base,new THREE.Matrix4().makeTranslation((i-2)*.82,(j-.5)*.82,.2)));caixas.push(base)};const caixas=[];
  for(const p of ct){if(Math.abs(p.nz)>.99&&Math.abs(p.x)<46&&ct.indexOf(p)%5===0)conj(em(p,4.2,34.7),V3(p.x*.62,0,p.z*.12));if(Math.abs(p.nx)>.99&&Math.abs(p.z)<26&&ct.indexOf(p)%7===0)conj(em(p,4.2,34.7),V3(p.x*.35,0,p.z*.4))}
  const mc=new THREE.InstancedMesh(new THREE.BoxGeometry(4.3,1.9,.22),aco,caixas.length);caixas.forEach((m,i)=>mc.setMatrixAt(i,m));G.add(mc);
  const ml=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false});ml.colorNode=vec3(1,.965,.9).mul(U.lampada.mul(34).add(.35));ml.opacityNode=smoothstep(.5,.4,length(uv().sub(.5)));
  const L=new THREE.InstancedMesh(new THREE.PlaneGeometry(.7,.7),ml,lamp.length);lamp.forEach((m,i)=>L.setMatrixAt(i,m));G.add(L);G.lampadas=L;G.focos=focos;
  // ---- telões, bancos de reservas e túnel ----
  G.telao=telaTex(768,320,(g,w,h)=>{g.fillStyle='#070b16';g.fillRect(0,0,w,h)},{});
  const tm=new THREE.MeshBasicNodeMaterial();tm.colorNode=texture(G.telao,vec2(uv().x,uv().y.oneMinus())).rgb.mul(1.25);
  for(const k of[-1,1]){const t=new THREE.Mesh(new THREE.PlaneGeometry(19,7.9),tm);t.position.set(k*60,27.4,0);t.rotation.set(.16,-k*PI/2,0,'YXZ');const c=new THREE.Mesh(new THREE.BoxGeometry(20,8.8,.7),aco);c.position.z=-.42;t.add(c);G.add(t)}
  const vidro=new THREE.MeshStandardNodeMaterial({color:'#9fb6c9',roughness:.15,metalness:.1,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}),banco=new THREE.MeshStandardNodeMaterial({roughness:.6});banco.colorNode=U.clube1;const pret=new THREE.MeshStandardNodeMaterial({color:'#12151c',roughness:.7});
  for(const x of[-15,15]){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,9.5,20,1,true,PI*.98,PI*.62).rotateZ(PI/2),vidro);c.position.y=.45;g.add(c);const b=new THREE.Mesh(new THREE.BoxGeometry(9.5,.35,.5),pret);b.position.set(0,.3,.1);g.add(b);for(let i=0;i<13;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(.52,.62,.1),banco);a.position.set((i-6)*.7,.82,-.18);a.rotation.x=-.16;g.add(a)}g.position.set(x,0,-(CAMPO.mz+6.4));G.add(g)}
  const tun=new THREE.Group(),bo=new THREE.MeshBasicNodeMaterial();bo.colorNode=mix(U.clube1,vec3(1),.35).mul(U.lampada.mul(1.8).add(.2));const fd=new THREE.Mesh(new THREE.PlaneGeometry(5,2.7),new THREE.MeshBasicMaterial({color:'#04060a'}));fd.position.set(0,1.35,.42);tun.add(fd);for(const [x,y,w,h] of[[-2.6,1.4,.2,2.9],[2.6,1.4,.2,2.9],[0,2.85,5.4,.2]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.3),bo);b.position.set(x,y,.5);tun.add(b)}tun.position.set(0,0,-ARQ.az+.1);G.add(tun);
  // ---- céu ----
  const ceu=new THREE.Mesh(new THREE.SphereGeometry(420,32,18),new THREE.MeshBasicNodeMaterial({side:THREE.BackSide,depthWrite:false,fog:false})),d=normalize(positionLocal),nv=texture(TEX.ruido,d.xz.div(d.y.add(.35)).mul(.13).add(U.t.mul(.0006)));
  U.ceuA=uniform(new THREE.Color('#050a18'));U.ceuB=uniform(new THREE.Color('#1b2540'));
  const est=step(.9975,hash(floor(d.mul(190)).dot(vec3(1,157,113)).add(9000))).mul(smoothstep(.5,.3,nv.r)).mul(U.noite).mul(smoothstep(.15,.5,d.y));
  ceu.material.colorNode=mix(U.ceuB,U.ceuA,pow(sat(d.y),.5)).add(mix(vec3(.05,.045,.055),vec3(.42,.42,.44),U.noite.oneMinus()).mul(smoothstep(.42,.8,nv.r)).mul(smoothstep(.02,.3,d.y))).add(est.mul(.8));ceu.renderOrder=-10;G.add(ceu);
  return G;
}
