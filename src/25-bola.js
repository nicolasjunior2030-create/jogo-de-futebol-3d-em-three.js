// CAMADA 7a: bola clássica preta e branca (icosaedro truncado exato no shader), desfoque de movimento e sombras de contato.
const RB=.11;
// d: direção local unitária → [gomo preto 0/1, distância à costura]
const gomos=Fn(([d])=>{
  const f=1.618034,g=1/f,a=abs(d).toVar(),kp=1/1.902113/2.32744,kh=1/1.732051/2.26728,p1=dot(a,vec3(0,1,f)).mul(kp),p2=dot(a,vec3(1,f,0)).mul(kp),p3=dot(a,vec3(f,0,1)).mul(kp),p=max(p1,max(p2,p3)).toVar();
  const h0=dot(a,vec3(1,1,1)).mul(kh).toVar(),h1=dot(a,vec3(g,0,f)).mul(kh).toVar(),h2=dot(a,vec3(0,f,g)).mul(kh).toVar(),h3=dot(a,vec3(f,g,0)).mul(kh).toVar();
  const m1=h1.sub(a.x.mul(2*g*kh)),m2=h2.sub(a.z.mul(2*g*kh)),m3=h3.sub(a.y.mul(2*g*kh)),mx=max(max(h0,h1),max(h2,h3)).toVar();
  // segundo maior entre os hexágonos (inclui os espelhados)
  const s=float(-1).toVar(),junta=v=>s.assign(max(s,select(v.lessThan(mx),v,-1)));junta(h0);junta(h1);junta(h2);junta(h3);junta(m1);junta(m2);junta(m3);
  const preto=step(mx,p),dist=select(p.greaterThan(mx),p.sub(mx),mx.sub(max(p,s)));return vec2(preto,dist)});
class Bola{
  constructor(S){
    this.p=new THREE.Vector3(0,RB,0);this.v=new THREE.Vector3();this.w=new THREE.Vector3();this.q=new THREE.Quaternion();
    this.uP=uniform(new THREE.Vector3());this.uV=uniform(new THREE.Vector3());this.uQ=uniform(new THREE.Vector4(0,0,0,1));this.uW=uniform(new THREE.Vector4(0,1,0,0));this.uA=uniform(.3);this.N=14;
    const geo=new THREE.IcosahedronGeometry(RB,14),gir=(q,v)=>{const t=cross(q.xyz,v).mul(2);return v.add(t.mul(q.w)).add(cross(q.xyz,t))};
    const mat=(bor)=>{const m=new THREE.MeshPhysicalNodeMaterial({transparent:bor,depthWrite:!bor}),d=normalize(positionGeometry),k=bor?instanceIndex.toFloat().div(this.N-1).sub(.5):float(0),an=this.uW.w.mul(k),qi=vec4(this.uW.xyz.mul(sin(an.mul(.5))),cos(an.mul(.5)));
      const g=gir(qi,gir(this.uQ,d)).toVar();m.positionNode=this.uP.add(this.uV.mul(k)).add(g.mul(RB));const dl=normalize(varying(d)),gm=gomos(dl).toVar(),cost=smoothstep(0,.011,gm.y),suja=texture(TEX.ruido,dl.xy.mul(.9).add(dl.z)).a;
      m.colorNode=mix(vec3(.80,.80,.78),vec3(.018,.018,.021),gm.x).mul(mix(.42,1,cost)).mul(smoothstep(.75,.4,suja).mul(.1).add(.9));const N=normalize(transformNormalToView(vertexStage(g)));m.normalNode=bor?N:relevo(N,smoothstep(0,.035,gm.y).mul(.0022).add(texture(TEX.ruido,dl.xy.mul(3.1)).b.mul(.00005)),float(1));
      m.roughnessNode=mix(float(.42),.16,U.molhado);m.clearcoat=.35;m.clearcoatRoughness=.22;if(bor)m.opacityNode=this.uA;return m};
    this.nit=new THREE.Mesh(geo,mat(false));this.bor=new THREE.Mesh(new THREE.IcosahedronGeometry(RB,7),mat(true));this.bor.count=this.N;this.bor.visible=false;this.bor.renderOrder=4;
    for(const m of[this.nit,this.bor]){m.frustumCulled=false;m.castShadow=m===this.nit;m.receiveShadow=true;m.userData.semSonda=true;S.add(m)}this.oculta=false;
  }
  poe(x,y,z){this.p.set(x,y,z);this.v.set(0,0,0);this.w.set(0,0,0)}
  // obturador: fração de segundo exposta (câmera de TV ≈ 1/50 s)
  atualiza(dt,obt=.02,vc=null){
    const l=this.w.length(),a=l*dt;if(a>1e-6){_bq.setFromAxisAngle(_bv.copy(this.w).divideScalar(l),a);this.q.premultiply(_bq).normalize()}
    this.uP.value.copy(this.p);this.uQ.value.set(this.q.x,this.q.y,this.q.z,this.q.w);_bv.copy(this.v);if(vc)_bv.sub(vc);const L=_bv.length()*obt,b=L>.045&&!this.oculta;this.bor.visible=b;this.nit.visible=!b&&!this.oculta;
    if(b){this.uV.value.copy(_bv).multiplyScalar(obt);const n=lim(this.N*Math.min(1,2*RB/L),1,this.N);this.uA.value=1-Math.pow(.05,1/n);const lw=Math.min(l,60);this.uW.value.set(l>1e-4?this.w.x/l:0,l>1e-4?this.w.y/l:1,l>1e-4?this.w.z/l:0,lw*obt)}
  }
}
const _bq=new THREE.Quaternion(),_bv=new THREE.Vector3();
// sombras de contato: pés e bola escurecem a grama logo abaixo
class Manchas{
  constructor(S,n=48){this.n=n;this.a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.a.setUsage(THREE.DynamicDrawUsage);const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1).rotateX(-PI/2));g.setAttribute('mancha',this.a);g.instanceCount=0;const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),k=attribute('mancha','vec4');
    m.positionNode=vec3(k.x.add(positionGeometry.x.mul(k.z)),.006,k.y.add(positionGeometry.z.mul(k.z)));m.colorNode=vec3(0);m.opacityNode=pow(smoothstep(.5,0,length(uv().sub(.5))),1.6).mul(varying(k.w));this.m=new THREE.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=1;this.m.userData.semSonda=true;S.add(this.m);this.i=0}
  comeca(){this.i=0}
  poe(x,z,r,f){if(this.i<this.n&&f>.01)this.a.array.set([x,z,r,f],this.i++*4)}
  acaba(){this.m.geometry.instanceCount=this.i;this.a.needsUpdate=true}
}
