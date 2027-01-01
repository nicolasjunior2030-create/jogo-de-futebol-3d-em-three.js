// CAMADA 1a: gramado com lâminas instanciadas, marcação oficial, gols com rede e bandeirinhas.

// distância (m) até a linha pintada mais próxima; p = (x,z)
const distLinha=Fn(([p])=>{
  const C=CAMPO,q=abs(p).toVar(),r=length(p).toVar(),fora=max(q.x.sub(C.mx),q.y.sub(C.mz)).toVar();
  const d=min(abs(fora),max(q.x,fora)).toVar();                                                   // contorno e meio-campo
  d.assign(min(d,min(abs(r.sub(C.circ)),r.sub(.1))));                                             // círculo e ponto central
  const ar=abs(max(float(C.mx-C.area).sub(q.x),q.y.sub(C.areaZ))),pq=abs(max(float(C.mx-C.pequena).sub(q.x),q.y.sub(C.pequenaZ)));
  d.assign(min(d,max(min(ar,pq),fora)));                                                          // grande e pequena área
  const e=length(q.sub(vec2(C.mx-C.penal,0))).toVar();
  d.assign(min(d,min(e.sub(.1),max(abs(e.sub(C.circ)),q.x.sub(C.mx-C.area)))));                   // marca do pênalti e meia-lua
  d.assign(min(d,max(abs(length(q.sub(vec2(C.mx,C.mz))).sub(1)),fora)));                          // cantos
  return d;
});
// faixas de corte: +1 clara, -1 escura
const faixaCorte=Fn(([p])=>{
  const a=sin(p.x.mul(PI/5.25)),f=select(U.corte.lessThan(.5),a,select(U.corte.lessThan(1.5),a.mul(sin(p.y.mul(PI/5.6667))).mul(2),select(U.corte.lessThan(2.5),sin(p.x.add(p.y).mul(PI/7)),sin(length(p).mul(PI/4.575)))));
  return clamp(f.mul(8),-1,1);
});
// cor da relva em p. noVertice: usa nível fixo de textura, para poder rodar na lâmina
function corRelva(p,noVertice){
  const le=(k)=>{const t=texture(TEX.ruido,p.mul(k));return noVertice?t.level(noVertice):t};
  const g=le(1/43).toVar(),m=le(1/11.3).a.toVar(),olhar=normalize(p.sub(cameraPosition.xz)),s=faixaCorte(p).mul(abs(olhar.y).mul(.5).add(.5));
  const q=abs(p),gasto=max(smoothstep(9,1.5,length(q.sub(vec2(48.6,0)).mul(vec2(1.2,.62)))),smoothstep(5,0,length(p)).mul(.45)).mul(smoothstep(.34,.62,m)).mul(.55);
  const c0=mix(vec3(.034,.128,.016),vec3(.062,.205,.024),s.mul(.5).add(.5)).mul(g.r.mul(.5).add(.75)).mul(mix(vec3(.93,1,1.1),vec3(1.1,1,.82),m));
  const c1=mix(c0,vec3(.115,.12,.042),gasto),c=mix(c1,vec3(.022,.098,.021),smoothstep(3.2,3.3,max(q.x.sub(CAMPO.mx),q.y.sub(CAMPO.mz)))).toVar();   // faixa sintética em volta
  return mix(c,c.mul(vec3(.62,.68,.6)),U.molhado.mul(.75));
}
const TINTA=vec3(.78,.8,.76);

function criaCampo(){
  const G=new THREE.Group();G.name='campo';
  // ---- chão ----
  const chao=new THREE.Mesh(new THREE.PlaneGeometry(172,128,1,1).rotateX(-PI/2),new THREE.MeshStandardNodeMaterial({roughness:.95,metalness:0}));chao.receiveShadow=true;chao.name='chao';
  {const p=positionWorld.xz,d=distLinha(p).toVar(),aa=fwidth(p.x).add(fwidth(p.y)).mul(.5).add(.006),fib=mix(texture(TEX.ruido,p.mul(.83)).g,texture(TEX.ruido,p.mul(2.9)).g,smoothstep(9,3,length(cameraPosition.sub(positionWorld))).mul(.7)).toVar(),perto=smoothstep(25,9,length(p.sub(U.foco.xz))).mul(smoothstep(40,18,length(cameraPosition.sub(positionWorld)))).toVar();
   const linha=smoothstep(aa,aa.negate(),d.sub(.06)).mul(mix(1,fib.mul(.9).add(.52),perto)).mul(.94);
   const base=corRelva(p).mul(mix(fib.mul(.9).add(.56),fib.mul(1.25).add(.2),perto));
   const m=chao.material;m.colorNode=mix(base,TINTA.mul(fib.mul(.35).add(.75)),linha);
   const poca=texture(TEX.ruido,p.mul(1/9.7)).a.mul(.7).add(texture(TEX.ruido,p.mul(1/31).add(.4)).a.mul(.3)).toVar();                                                    // onde a água acumula
   m.roughnessNode=mix(float(.93),mix(.6,.3,smoothstep(.56,.84,poca)),U.molhado.mul(.95));
   m.normalNode=transformNormalToView(normalize(vec3(fib.sub(.5).mul(.55),1,texture(TEX.ruido,p.mul(.83).add(.37)).g.sub(.5).mul(.55))));
   m.aoNode=mix(float(1),fib.mul(.5).add(.62),perto);}
  G.add(chao);
  // ---- lâminas ----
  const lamina=(seg)=>{const v=[],i=[];for(let k=0;k<seg;k++){const t=k/seg,w=(1-t*.55)*.5;v.push(-w,t,0,w,t,0);if(k)i.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1)}v.push(0,1,0);const n=seg*2;i.push(n-2,n-1,n);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,j)=>j%3===1?1:0),3));g.setIndex(i);return g};
  const anel=(seg,larg,alt,raiz)=>{
    const m=new THREE.MeshLambertNodeMaterial({side:THREE.DoubleSide}),uLado=uniform(200),uCel=uniform(.06),uIn=uniform(0),uOut=uniform(8);
    const ii=instanceIndex.toFloat(),cel=vec2(ii.mod(uLado),floor(ii.div(uLado))).sub(uLado.mul(.5)).add(floor(U.foco.xz.div(uCel))).toVar();
    const sem=cel.x.add(4096).mul(8192).add(cel.y.add(4096)).toUint().toVar(),h=k=>hash(sem.add(uint(k*7919)));
    const h1=h(1).toVar(),h2=h(2).toVar(),h3=h(3).toVar(),h4=h(4).toVar(),p=cel.add(vec2(h1,h2)).mul(uCel).toVar(),t=positionLocal.y;
    const r=length(p.sub(U.foco.xz)),vivo=smoothstep(uOut,uOut.mul(.72),r.add(h3.mul(uOut).mul(.22))).mul(smoothstep(uIn.mul(.72),uIn,r.add(h4.sub(.5).mul(uIn).mul(.2)).add(.001))).toVar();
    // jogadores e bola abrem a grama: xy = direção do empurrão, z = quanto achata
    const abre=Fn(([p])=>{const e=vec3(0).toVar();Loop({start:0,end:8,type:'int',condition:'<'},({i})=>{const c=U.pisa.element(i),v=p.sub(c.xy),k=smoothstep(c.z,c.z.mul(.25),length(v)).mul(c.w).toVar();e.assign(vec3(e.xy.add(normalize(v.add(1e-4)).mul(k)),max(e.z,k)))});return e})(p).toVar(),empurra=abre.xy,achata=abre.z;
    const a=h3.mul(TAU),dir=vec2(cos(a),sin(a)),H=mix(.62,1.22,h4).mul(alt).mul(vivo).mul(achata.mul(-.72).add(1)).mul(smoothstep(3.1,1.7,length(vec3(p.x,0,p.y).sub(cameraPosition)).mul(U.pix).div(larg))).toVar();
    const vento=sin(U.t.mul(1.9).add(p.x.mul(.55)).add(p.y.mul(.8))).mul(.09).add(sin(U.t.mul(4.3).add(h1.mul(9))).mul(.035));
    const lado=vec2(dir.y.negate(),dir.x),curva=lado.mul(h2.mul(.85).sub(.12)).add(vec2(vento,vento.mul(.4))).add(empurra.mul(.9)).mul(t.mul(t)).mul(H);
    const dCam=length(vec3(p.x,0,p.y).sub(cameraPosition)).toVar(),larPx=dCam.mul(U.pix).mul(.95),longe=smoothstep(.9,2.6,larPx.div(larg)).toVar();
    const lar=positionLocal.x.mul(max(float(larg).mul(mix(.75,1.25,h1)),min(larPx,larg*2.4))).mul(vivo.greaterThan(.001).select(1,0));
    const xz=p.add(dir.mul(lar)).add(curva);m.positionNode=vec3(xz.x,t.mul(H),xz.y);
    const some=smoothstep(.3,.95,vivo).toVar();m.normalNode=transformNormalToView(vertexStage(normalize(vec3(curva.x.mul(9).mul(some),1,curva.y.mul(9).mul(some)))));
    const nitida=some.mul(smoothstep(1.15,.3,larPx.div(larg)).mul(.82).add(.18)).toVar();   // lâmina com 1 ou 2 pixels não leva variação própria: viraria granulado
    const pintada=smoothstep(.075,.05,distLinha(p)),c=mix(corRelva(p,2).mul(mix(1,mix(.74,1.42,h2),nitida)).mul(mix(vec3(1),vec3(1.22,1.05,.62),h1.mul(h1).mul(.55).mul(nitida))),TINTA.mul(1.02),pintada.mul(step(.12,h3)));
    const umida=mix(c,vec3(luminance(c)).mul(vec3(1.02,1.1,.92)),U.molhado.mul(.3)).mul(mix(1,mix(1.24,mix(1.1,1.6,h2.mul(h2)),nitida),U.molhado));m.colorNode=vertexStage(umida.mul(mix(mix(raiz,1.8,pow(positionGeometry.y,.75)),1.02,max(longe,smoothstep(.95,.35,vivo)))));
    const M=new THREE.Mesh(lamina(seg),m);M.frustumCulled=false;M.receiveShadow=true;
    M.ajusta=(n,raioIn,raio)=>{const l=Math.floor(Math.sqrt(n));M.count=l*l;uLado.value=l;uOut.value=raio;uIn.value=raioIn;uCel.value=raio*2/l};return M};
  const g0=anel(3,.0095,.046,.42),g1=anel(2,.024,.05,.66);G.add(g0,g1);
  // o raio só cresce enquanto houver umas 110 lâminas por m²: abaixo disso a grama vira lâminas soltas
  G.grama=(n0,n1,r=5.6)=>{r=Math.min(r,Math.sqrt(n0/110)/2);g0.ajusta(n0,.001,r);g1.ajusta(n1,r*.84,Math.min(r*2.2,Math.max(r*1.5,Math.sqrt(n1/24)/2)))};G.laminas=[g0,g1];
  // ---- gols ----
  const branco=new THREE.MeshStandardNodeMaterial({color:'#f4f5f2',roughness:.32,metalness:.05}),haste=new THREE.MeshStandardNodeMaterial({color:'#8d949c',roughness:.45,metalness:.6});
  const cil=(a,b,r,m,s=14)=>{const v=new THREE.Vector3().subVectors(b,a),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),s),m);c.position.addVectors(a,b).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());c.castShadow=true;return c},P=(x,y,z)=>new THREE.Vector3(x,y,z);
  U.rede=[uniform(new THREE.Vector4(0,0,0,0)),uniform(new THREE.Vector4(0,0,0,0))];
  for(const s of[-1,1]){
    const X=s*(CAMPO.mx+.06),Z=CAMPO.golZ+.06,Y=CAMPO.golY+.06,B=s*(CAMPO.mx+CAMPO.golProf),T=s*(CAMPO.mx+1.45),g=new THREE.Group();
    g.add(cil(P(X,0,-Z),P(X,Y+.06,-Z),.06,branco,20),cil(P(X,0,Z),P(X,Y+.06,Z),.06,branco,20),cil(P(X,Y,-Z),P(X,Y,Z),.06,branco,20));
    for(const z of[-Z-.02,Z+.02])g.add(cil(P(B,0,z),P(T,Y-.08,z),.022,haste,8),cil(P(T,Y-.08,z),P(X,Y,z),.018,haste,8),cil(P(B,.03,z),P(X,.03,z),.018,haste,8));
    g.add(cil(P(B,.03,-Z),P(B,.03,Z),.018,haste,8));
    // rede: painéis bilineares com barriga
    const v=[],w=[],nn=[],ix=[],painel=(a,b,c,d,nu,nv,sag)=>{const o=v.length/3,lu=a.distanceTo(b),lv=a.distanceTo(d);const N=new THREE.Vector3().crossVectors(P().subVectors(b,a),P().subVectors(d,a)).normalize();
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const x=i/nu,y=j/nv,p=a.clone().lerp(b,x).lerp(d.clone().lerp(c,x),y),k=Math.sin(PI*x)*Math.sin(PI*y);v.push(p.x+sag.x*k,p.y+sag.y*k,p.z+sag.z*k);w.push(x*lu,y*lv);nn.push(N.x,N.y,N.z)}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i;ix.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1)}};
    painel(P(B,0,-Z),P(B,0,Z),P(T,Y-.08,Z),P(T,Y-.08,-Z),40,14,P(s*.13,-.02,0));painel(P(X,Y,-Z),P(X,Y,Z),P(T,Y-.08,Z),P(T,Y-.08,-Z),40,6,P(0,-.14,0));
    for(const z of[-Z,Z])painel(P(X,0,z),P(B,0,z),P(T,Y-.08,z),P(X,Y,z),12,14,P(0,0,Math.sign(z)*.05));
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(w,2));geo.setIndex(ix);
    const m=new THREE.MeshLambertNodeMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,color:'#ffffff'}),I=U.rede[s>0?1:0],dl=positionLocal.sub(I.xyz),am=I.w.mul(exp(dot(dl,dl).mul(-1.1)));
    m.positionNode=positionLocal.add(vec3(s,.12,0).mul(am)).add(vec3(0,0,sin(positionLocal.y.mul(3).add(U.t.mul(1.3))).mul(.008)));
    const c=uv().div(.115),f=fwidth(c).toVar(),e=abs(fract(c).sub(.5)).toVar(),esp=float(.055),fio=k=>mix(smoothstep(esp.add(f[k]),esp.sub(f[k]),e[k]),esp.mul(2),smoothstep(.35,.9,f[k]));
    m.opacityNode=sat(max(fio('x'),fio('y'))).mul(.8);m.colorNode=vec3(.86,.88,.9);
    const rede=new THREE.Mesh(geo,m);rede.renderOrder=3;g.add(rede);G.add(g);
  }
  // ---- bandeirinhas ----
  for(const x of[-1,1])for(const z of[-1,1]){const b=P(x*CAMPO.mx,0,z*CAMPO.mz);G.add(cil(b,b.clone().add(P(0,1.5,0)),.016,branco,8));
    const m=new THREE.MeshLambertNodeMaterial({color:'#e3122b',side:THREE.DoubleSide});m.positionNode=positionLocal.add(vec3(0,sin(positionLocal.x.mul(9).sub(U.t.mul(5))).mul(.02),sin(positionLocal.x.mul(12).sub(U.t.mul(7))).mul(.09).mul(positionLocal.x)));
    const f=new THREE.Mesh(new THREE.PlaneGeometry(.42,.3,10,3).translate(.21,0,0),m);f.position.set(b.x,1.33,b.z);f.rotation.y=.5;f.castShadow=true;G.add(f)}
  return G;
}
