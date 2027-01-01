// CAMADA 2c: cabelo fio a fio, com campo volumétrico que simula inércia, vento e atrito entre os fios.
// topo/lado: comprimento (m); y0..y1: altura do degradê; moic: largura da faixa central; cacho: raio da onda; dir: penteado
const CORTES=[
  {nome:'Careca',topo:0,lado:0,y0:1.6,y1:1.7},
  {nome:'Raspado',topo:.006,lado:.004,y0:1.62,y1:1.70,dens:1.15,dir:'raiz'},
  {nome:'Degradê',topo:.026,lado:.003,y0:1.655,y1:1.705,dir:'frente',flex:.2},
  {nome:'Topete',topo:.05,lado:.006,y0:1.665,y1:1.712,dir:'topete',flex:.45},
  {nome:'Cacheado',topo:.062,lado:.006,y0:1.655,y1:1.70,cacho:.0085,dir:'raiz',flex:.5,larg:1.15},
  {nome:'Black power',topo:.088,lado:.07,y0:1.60,y1:1.70,cacho:.0075,dir:'raiz',flex:.35,larg:1.3,vol:1},
  {nome:'Moicano',topo:.05,lado:.003,y0:1.655,y1:1.69,moic:.026,dir:'topete',flex:.35},
  {nome:'Longo',topo:.25,lado:.23,y0:1.60,y1:1.70,dir:'solto',flex:1,larg:1.1},
  {nome:'Coque',topo:.13,lado:.10,y0:1.60,y1:1.66,dir:'coque',flex:.12},
  {nome:'Tranças',topo:.05,lado:.045,y0:1.60,y1:1.66,cacho:.0042,dir:'trancas',flex:.1,larg:1.35},
  {nome:'De lado',topo:.07,lado:.012,y0:1.645,y1:1.70,dir:'lado',flex:.4}];
const CORES_CABELO=[['Preto','#0b0806'],['Castanho-escuro','#24140b'],['Castanho','#4a2a14'],['Ruivo','#8a3410'],['Loiro','#a87a34'],['Platinado','#d9cfb4'],['Azul','#1546b8'],['Rosa','#c43b86'],['Verde','#1f8a3f']];
const CAB={c:[0,1.665,.038],r:[.079,.095,.092]};   // elipsoide do crânio
U.cortes=uniformArray(CORTES.flatMap(c=>[new THREE.Vector4(c.topo,c.lado,c.y0,c.y1),new THREE.Vector4(c.moic||0,c.vol||0,c.cacho||0,c.dir==='solto'||c.dir==='coque'||c.dir==='trancas'?1:0)]),'vec4');
// comprimento do cabelo num ponto do couro cabeludo (mesma fórmula na GPU e na CPU)
const compGPU=Fn(([p,e])=>{const a=U.cortes.element(e.mul(2)),b=U.cortes.element(e.mul(2).add(1)),l=mix(a.y,a.x,smoothstep(a.z,a.w,p.y.add(max(p.z.sub(.07),0).mul(.35))));const v=min(l,mix(float(.034),.09,b.y));return max(min(v,a.y),v.mul(select(b.x.greaterThan(0),mix(1,smoothstep(b.x.mul(1.25),b.x.mul(.7),abs(p.x)),step(1.655,p.y)),1)))});
function compCPU(c,x,y,z){let l=lerp(c.lado,c.topo,passo(c.y0,c.y1,y+Math.max(z-.07,0)*.35));if(c.moic&&y>1.655)l=Math.max(Math.min(l,c.lado),l*passo(c.moic*1.25,c.moic*.7,Math.abs(x)));return l}
const estiloDe=ln=>textureLoad(TEX.jog,ivec2(Ficha.cabelo,ln)).w.add(.5).toInt();
// de longe: o próprio couro cabeludo cresce até o volume do cabelo
const topete=(p,n,ln)=>{const m=_amostraMaskV(uv());return p.add(n.mul(compGPU(p,estiloDe(ln)).mul(m)))};
const _amostraMaskV=(u)=>{const m=vec2(u.x.sub(.63).div(.37),float(.87).sub(u.y).div(.74)),d=step(0,m.x).mul(step(m.x,1)).mul(step(0,m.y)).mul(step(m.y,1));return texture(TEX.mascara,m).level(2).b.mul(d)};

const Fios={cache:{},K:8,raizes:null,
  preparaRaizes(){
    const img=TEX.mascara.image,c=document.createElement('canvas');c.width=512;c.height=768;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,512,768);const d=g.getImageData(0,0,512,768).data;
    this.mask=(u,v,k)=>{const x=(u-.63)/.37*511,y=(.87-v)/.74*767;return x<0||y<0||x>511||y>767?0:d[((y|0)*512+(x|0))*4+k]/255};
    const I=Corpo.A.i_hero_skin,T=[],P=Corpo.pos;let soma=0;for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],e=I[i+2];if(a>=Corpo.nh||P[a*3+1]<1.55)continue;const m=(this.mask(Corpo.uv[a*2],Corpo.uv[a*2+1],2)+this.mask(Corpo.uv[b*2],Corpo.uv[b*2+1],2)+this.mask(Corpo.uv[e*2],Corpo.uv[e*2+1],2))/3;if(m<.04)continue;const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[e*3]-P[a*3],vy=P[e*3+1]-P[a*3+1],vz=P[e*3+2]-P[a*3+2];soma+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*(m>.3?1:m*3);T.push([a,b,e,soma])}this.tri=T;this.soma=soma;
  },
  // gera os fios de um corte: 9 texels por fio (raiz + 8 pontos relativos à raiz)
  gera(e){
    if(this.cache[e])return this.cache[e];if(!this.tri)this.preparaRaizes();const c=CORTES[e],N=Math.floor(Q.fios*(c.dens||1)),W=9*112,H=Math.ceil(N/112),D=new Float32Array(W*H*4),r=semente(31+e),P=Corpo.pos,Nn=Corpo.nor,T=this.tri;let n=0,tent=0;
    const fora=(p,f)=>{const x=(p[0]-CAB.c[0])/CAB.r[0],y=(p[1]-CAB.c[1])/CAB.r[1],z=(p[2]-CAB.c[2])/CAB.r[2],l=Math.hypot(x,y,z);if(l<f&&l>0){const k=f/l;p[0]=CAB.c[0]+x*k*CAB.r[0];p[1]=CAB.c[1]+y*k*CAB.r[1];p[2]=CAB.c[2]+z*k*CAB.r[2]}if(p[1]<1.6){const m=p[1]>1.5?.068:.068+(1.5-p[1])*1.5,q=Math.hypot(p[0],p[2]-.012);if(q<m&&q>0){p[0]*=m/q;p[2]=.012+(p[2]-.012)*m/q}}};
    const nm=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},soma=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
    while(n<N&&tent++<N*6){
      const q=r()*this.soma;let a=0,b=T.length-1;while(a<b){const m=a+b>>1;if(T[m][3]<q)a=m+1;else b=m}const t=T[a];let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=[1-u-v,u,v],p=[0,0,0],no=[0,0,0],uv_=[0,0];for(let k=0;k<3;k++){const i=t[k];for(let j=0;j<3;j++){p[j]+=P[i*3+j]*w[k];no[j]+=Nn[i*3+j]*w[k]}uv_[0]+=Corpo.uv[i*2]*w[k];uv_[1]+=Corpo.uv[i*2+1]*w[k]}
      const m=this.mask(uv_[0],uv_[1],2),bo=passo(.10,.85,m);if(m<.10||r()>m*m*1.5+.06||p[2]>.085&&p[1]<1.69-r()*.006||p[1]<1.634&&p[2]>(c.dir==='solto'||c.vol?.012:-.02))continue;const nn=nm(no),me=k=>{const s=Math.sin(Math.floor(p[0]/.0075)*127.1+Math.floor(p[1]/.0075)*311.7+Math.floor(p[2]/.0075)*74.7+k*19.3)*43758.5453;return s-Math.floor(s)},j1=me(1)-.5,j2=me(2)-.5;let L=compCPU(c,p[0],p[1],p[2])*(.72+.4*r())*(.84+.32*me(3))*lerp(.3+.6*r(),1,bo)*(c.vol||c.dir==='solto'?1:.25+.75*passo(1.595,1.645,p[1]));if(c.dir==='lado')L*=1-.42*passo(.03,.07,p[0]);if(L<.0015)continue;
      if(c.dir==='trancas'){const pas=.0165,x0=Math.round(p[0]/pas)*pas;if(Math.abs(p[0]-x0)>.0044)continue;p[0]=x0+(p[0]-x0)*.5}
      const ang=r()*TAU,o=((n/112|0)*W+(n%112)*9)*4;D[o]=p[0];D[o+1]=p[1];D[o+2]=p[2];D[o+3]=w[0]>w[1]&&w[0]>w[2]?t[0]:w[1]>w[2]?t[1]:t[2];
      let d=nm([nn[0]+(r()-.5)*.35,nn[1]+(r()-.5)*.35,nn[2]+(r()-.5)*.35]),x=p.slice();const sg=L/7,k0=r(),ex=nm([nn[2],.1,-nn[0]]),ey=nm([nn[1]*ex[2]-nn[2]*ex[1],nn[2]*ex[0]-nn[0]*ex[2],nn[0]*ex[1]-nn[1]*ex[0]]);
      for(let k=0;k<8;k++){const f=k/7;if(k){
        let al=d;if(c.dir==='frente')al=[nn[0]*.5,nn[1]*.6,nn[2]*.4+.55];
        else if(c.dir==='topete'){const fr=passo(.02,.10,p[2]);al=[nn[0]*.3,lerp(.34,.86,fr)-.95*f*(1-fr*.3),lerp(-.95,.3-1.9*f,fr)]}
        else if(c.dir==='lado'){const q=passo(-.01,.055,x[0]);al=[.95-1.05*q,.25-.9*f-.75*q,.28-.1*f+nn[2]*.2-.25*q]}
        else if(c.dir==='solto'){const la=p[2]>.03?Math.sign(p[0]+(r()-.5)*.004||1):nn[0]*1.6+(r()-.5)*.5;al=[(nn[0]*.35+la*.26)*(1-f)**1.5-Math.sign(x[0])*.16*f,.2-2.6*f,(-.8+nn[2]*.1)*(1-f)**1.3]}
        else if(c.dir==='coque'){const a_=[0,1.712,-.052];al=nm([a_[0]-x[0],a_[1]-x[1],a_[2]-x[2]])}
        else if(c.dir==='trancas')al=[0,-.1-f*.4,-1];
        const sd=c.lado<.02&&c.dir!=='raiz'&&L<.022?passo(.022,.013,L)*passo(.5,.85,Math.abs(nn[0]))*passo(1.712,1.675,p[1]):0;if(sd)al=[lerp(al[0],nn[0]*.28,sd),lerp(al[1],-.9,sd),lerp(al[2],-.2,sd)];if(c.dir==='frente'||c.dir==='topete'||c.dir==='lado'){const a_=j1*.6+(r()-.5)*.5*(1-bo),b_=j2*.3,q=a_*nn[0]+b_*nn[1];al=[al[0]+a_-nn[0]*q,al[1]+b_-nn[1]*q+.2*(1-bo),al[2]-nn[2]*q]}   // laterais penteadas para baixo; mechas e borda irregulares
        const cu=c.dir==='raiz'?.12:.62;d=nm([lerp(d[0],al[0],cu),lerp(d[1],al[1],cu),lerp(d[2],al[2],cu)]);x=soma(x,d,sg);fora(x,1.006+.03*Math.min(1,f*2)*(c.dir==='trancas'?.6:1)+k0*.05*(c.dir==='solto'||c.dir==='coque'?1:0))}
        let y=x;if(c.cacho&&k){const w_=ang+k*(c.dir==='trancas'?1.9:1.55),R=c.cacho*Math.min(1,f*2.4);y=soma(soma(x,ex,Math.cos(w_)*R),ey,Math.sin(w_)*R)}
        const j=o+4+k*4;D[j]=y[0]-p[0];D[j+1]=y[1]-p[1];D[j+2]=y[2]-p[2];D[j+3]=k===0?k0:k===1?L:k===2?bo:0}
      if(c.dir==='coque'&&r()<.2){const a1=r()*TAU,b1=Math.acos(2*r()-1),R=.027,C=[0,1.722,-.066];for(let k=0;k<8;k++){const a_=a1+k*.42,j=o+4+k*4;D[j]=C[0]+Math.sin(b1)*Math.cos(a_)*R-p[0];D[j+1]=C[1]+Math.cos(b1)*R-p[1];D[j+2]=C[2]+Math.sin(b1)*Math.sin(a_)*R-p[2]}}
      n++}
    const t=new THREE.DataTexture(D,W,H,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return this.cache[e]={t,n};
  }};

// cabelo de um jogador em primeiro plano: fios instanciados + grade 3D de deslocamentos
class Cabeleira{
  constructor(S){
    const G=this.G=10;this.d=new Float32Array(G**3*3);this.v=new Float32Array(G**3*3);this.half=new Uint16Array(G**3*4);this.tv=new THREE.Data3DTexture(this.half,G,G,G);this.tv.format=THREE.RGBAFormat;this.tv.type=THREE.HalfFloatType;this.tv.minFilter=this.tv.magFilter=THREE.LinearFilter;this.tv.needsUpdate=true;
    this.uid=uniform(0);this.flex=uniform(.3);this.larg=uniform(1);const vazio=new THREE.DataTexture(new Float32Array(9*112*4),9*112,1,THREE.RGBAFormat,THREE.FloatType);vazio.needsUpdate=true;this.tx=textureLoad(vazio,ivec2(0,0));
    const g=new THREE.BufferGeometry(),p=[],ix=[];for(let k=0;k<8;k++){p.push(-1,k,0,1,k,0);if(k)ix.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===2?1:0),3));g.setIndex(ix);
    const m=new THREE.MeshPhysicalNodeMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:true,alphaTest:.06,roughness:.5,metalness:0,specularIntensity:.3}),ii=instanceIndex.toInt(),ln=this.uid.toInt(),cx=ii.mod(112).mul(9),cy=ii.div(112),le=k=>this.tx.load?this.tx.load(ivec2(cx.add(k),cy)):textureLoad(this.tx,ivec2(cx.add(k),cy));
    this.texNo=le;const k=positionGeometry.y.toInt(),osso=l=>textureLoad(TEX.ossos,ivec2(int(9+l),ln)),o0=osso(0).toVar(),o1=osso(1).toVar(),o2=osso(2).toVar(),mundo=(q,w)=>vec3(dot(o0,vec4(q,w)),dot(o1,vec4(q,w)),dot(o2,vec4(q,w)));
    const base=Fn(()=>{const r=le(0).toVar(),q=vec3(r.xyz).toVar(),vi=r.w.add(.5).toInt(),w0=textureLoad(TEX.jog,ivec2(1,ln)).toVar();for(let j=0;j<4;j++){const i=vi.add(j*Corpo.nh);q.addAssign(textureLoad(TEX.morph,ivec2(i.mod(Corpo.morphW),i.div(Corpo.morphW))).xyz.mul(w0['xyzw'[j]]))}return q})().toVar();
    const bmin=vec3(-.17,1.40,-.17),tam=vec3(.34,.54,.38),mov=(o,f)=>{const q=base.add(o),dl=TSL.texture3D(this.tv,q.sub(bmin).div(tam).clamp(.05,.95)).level(0).xyz.mul(this.flex).mul(f.mul(f)),n=o.add(dl),L=length(o).add(1e-5);return base.add(normalize(n.add(vec3(0,1e-6,0))).mul(L))};
    const f=positionGeometry.y.div(7),pk=mov(le(k.add(1)).xyz,f).toVar(),kv=max(k.sub(1),0),kp=min(k.add(1),7),tg=normalize(le(kp.add(1)).xyz.sub(le(kv.add(1)).xyz).add(vec3(0,1e-5,0))),P=mundo(pk,1).toVar(),Tw=normalize(mundo(tg,0)).toVar(),dist=length(cameraPosition.sub(P)),lado=normalize(cross(Tw,cameraPosition.sub(P))),bo=le(3).w,real=float(.00046).mul(this.larg).mul(mix(1,.3,f.mul(f))).mul(mix(.55,1,bo)),firme=smoothstep(.7,.97,bo),lg=mix(max(real.mul(1.3),dist.mul(uPix).mul(1.9)),max(real,dist.mul(uPix)),firme).toVar();
    m.positionNode=P.add(lado.mul(positionGeometry.x).mul(lg));
    m.opacityNode=max(smoothstep(1,.25,abs(positionGeometry.x.toVarying())).mul(vertexStage(sat(real.mul(2.1).div(lg)).mul(mix(mix(.55,1,sat(f.mul(4))),1,bo)))),vertexStage(firme));
    const c=vec3(...CAB.c),raio=normalize(mundo(pk.sub(c).div(vec3(...CAB.r)),0)),vT=vertexStage(Tw),vR=vertexStage(raio),vF=vertexStage(f),rnd=vertexStage(le(1).w),cor_=textureLoad(TEX.jog,ivec2(Ficha.cabelo,ln)).rgb;
    const T_=normalize(vT),V_=normalize(cameraPosition.sub(positionWorld)),N_=normalize(mix(normalize(vR),V_.sub(T_.mul(dot(V_,T_))),.38));m.normalNode=transformNormalToView(N_);
    const molh=textureLoad(TEX.jog,ivec2(0,ln)).w;m.colorNode=cor_.mul(rnd.mul(.55).add(.72)).mul(mix(mix(.95,.35,vertexStage(bo)),1.12,smoothstep(0,.75,vF))).mul(mix(1,.6,molh));
    // brilho anisotrópico em dois lóbulos (Kajiya-Kay) para os refletores principais
    const brilho=(L,k)=>{const H=normalize(L.add(V_)),th=dot(T_,H),s=sqrt(max(th.mul(th).oneMinus(),0));return pow(s,k).mul(smoothstep(-.25,.45,dot(normalize(vR),L)))};
    U.chaveDir||=uniform(new THREE.Vector3(.5,.7,.5));U.contraDir||=uniform(new THREE.Vector3(-.5,.7,-.5));const esp=(L,k)=>vec3(1,.9,.78).mul(brilho(L,110).mul(.012)).add(cor_.mul(brilho(L,20)).mul(.9)).mul(k);
    m.emissiveNode=esp(normalize(U.chaveDir),1).add(esp(normalize(U.contraDir),1.15)).mul(smoothstep(.1,.6,vF).mul(.75).add(.25)).mul(rnd.mul(.7).add(.6)).mul(mix(1,1.7,molh)).mul(U.lampada.mul(.5).add(.5)).add(vec3(.021,.022,.026).mul(rnd.mul(rnd)).mul(N_.y.mul(.5).add(.6)));m.roughnessNode=mix(float(.62),.35,molh);
    this.m=new THREE.Mesh(g,m);this.m.frustumCulled=false;this.m.castShadow=false;this.m.receiveShadow=true;this.m.renderOrder=-1;this.m.count=0;this.m.userData.semSonda=true;S.add(this.m);this.a=[0,0,0];this.u=[0,0,0];this.est=-1;
  }
  define(e,id){this.uid.value=id;if(this.est===e)return;this.est=e;const c=CORTES[e]||CORTES[0];if(!c.topo){this.m.count=0;this.m.visible=false;return}const f=Fios.gera(e);this.tx.value=f.t;this.total=f.n;this.m.count=f.n;this.m.visible=true;this.flex.value=c.flex||0;this.larg.value=(c.larg||1)*Math.sqrt(11000/Math.max(3000,Q.fios))}
  mostra(v){this.m.visible=v&&(CORTES[this.est]?.topo>0)}
  // campo volumétrico: inércia da cabeça, vento, gravidade relativa, molas e difusão (atrito) entre células vizinhas
  passo(at,dt){
    if(!this.m.visible||!this.flex.value)return;const h=lim(dt,.004,.034),G=this.G,novo=this.dono!==at||Math.hypot(at.P[9]-this.a[0],at.P[11]-this.a[2])>1.2;if(novo){this.dono=at;this.a=[at.P[9],at.P[10],at.P[11]];this.u=[at.vx,0,at.vz];this.d.fill(0);this.v.fill(0)}const k=3*4,g=at.G,q=[-g[k],-g[k+1],-g[k+2],g[k+3]],rot=(x,y,z)=>{const tx=2*(q[1]*z-q[2]*y),ty=2*(q[2]*x-q[0]*z),tz=2*(q[0]*y-q[1]*x);return[x+q[3]*tx+q[1]*tz-q[2]*ty,y+q[3]*ty+q[2]*tx-q[0]*tz,z+q[3]*tz+q[0]*ty-q[1]*tx]};
    const p=[at.P[9],at.P[10],at.P[11]],v=p.map((x,i)=>lim((x-this.a[i])/h,-12,12)),ac=v.map((x,i)=>lim((x-this.u[i])/h,-45,45));this.a=p;this.u=v;const A=rot(-ac[0]*.45-v[0]*2.1,-ac[1]*.5-v[1]*1.4,-ac[2]*.45-v[2]*2.1),gr=rot(0,-9,0),d=this.d,ve=this.v,G2=G*G,am=Math.exp(-h*4.2),ve2=Math.hypot(v[0],v[2]);gr[1]+=9;
    for(let z=0,i=0;z<G;z++)for(let y=0;y<G;y++)for(let x=0;x<G;x++,i++){const j=i*3,t=Math.sin(at.t*17+x*1.7+y*2.3)*Math.cos(at.t*11-z*1.9)*ve2*1.3;
      for(let c=0;c<3;c++){const a=j+c,l=x?d[a-3]:d[a],r=x<G-1?d[a+3]:d[a],b=y?d[a-3*G]:d[a],e=y<G-1?d[a+3*G]:d[a],f=z?d[a-3*G2]:d[a],o=z<G-1?d[a+3*G2]:d[a],lap=(l+r+b+e+f+o)/6-d[a];ve[a]=(ve[a]+(A[c]+gr[c]*.6+t*(c===1?.4:1)-d[a]*62+lap*190)*h)*am}}
    for(let i=0;i<d.length;i++)d[i]=lim(d[i]+ve[i]*h,-.16,.16);const H=this.half,F=THREE.DataUtils.toHalfFloat;for(let i=0,j=0;i<d.length;i+=3,j+=4){H[j]=F(d[i]);H[j+1]=F(d[i+1]);H[j+2]=F(d[i+2])}this.tv.needsUpdate=true;
  }
}
const uPix=uniform(.0005);   // metade da largura mínima de um fio por metro de distância (~meio pixel)
// jogadores a média distância: cascas sobre o couro cabeludo, recortadas pelo ruído
function matConcha(){
  const m=new THREE.MeshLambertNodeMaterial({side:THREE.DoubleSide}),k=attribute('casca','float'),F=prepara(m,pelePosicao({pesos:2,morph:true,desloca:(p,n,ln)=>{const e=estiloDe(ln),L=compGPU(p,e),b=U.cortes.element(e.mul(2).add(1));return p.add(normalize(n.add(vec3(0,-.55,-.8).mul(b.w).mul(k))).mul(L.mul(k)))}})),K_=varying(k),u=F.uv,mk=_amostraMask(u).b,cab=lerJog(F,Ficha.cabelo),e=cab.w.add(.5).toInt(),onda=U.cortes.element(e.mul(2).add(1)).z,g=lerJog(F,3);
  const r=texture(TEX.ruido,u.mul(mix(float(17),7,step(.001,onda))).add(vec2(K_.mul(onda).mul(3),0)));const cor_=cab.rgb.mul(K_.mul(.95).add(.28)).mul(r.b.mul(.35).add(.8));
  m.colorNode=Fn(()=>{Discard(mk.mul(g.w).lessThan(.22).or(r.g.mul(.75).add(r.b.mul(.25)).lessThan(K_.mul(.62).add(.06))));return cor_})();m.normalNode=F.N;return m;
}
class Cascas{
  constructor(S){if(!Fios.tri)Fios.preparaRaizes();const I=Corpo.A.i_a_skin,o=[];for(let i=0;i<I.length;i+=3){let m=0;for(let k=0;k<3;k++){const v=I[i+k];if(v<Corpo.nh)m=Math.max(m,Fios.mask(Corpo.uv[v*2],Corpo.uv[v*2+1],2))}if(m>.15)o.push(I[i],I[i+1],I[i+2])}
    const g=new THREE.InstancedBufferGeometry();for(const k in Corpo.at)g.setAttribute(k,Corpo.at[k]);g.deleteAttribute('aux');g.setIndex(o);this.max=MAXJ*12;this.pid=new THREE.InstancedBufferAttribute(new Float32Array(this.max),1);this.k=new THREE.InstancedBufferAttribute(new Float32Array(this.max),1);g.setAttribute('pid',this.pid);g.setAttribute('casca',this.k);this.m=new THREE.Mesh(g,matConcha());this.m.frustumCulled=false;this.m.receiveShadow=true;this.m.userData.semSonda=true;S.add(this.m)}
  distribui(ids){let n=0;const N=Q.conchas;for(const id of ids){if(Ficha.ler(id,Ficha.cabelo,3)<.5)continue;for(let c=1;c<=N;c++){this.pid.array[n]=id;this.k.array[n++]=c/N}}this.pid.needsUpdate=this.k.needsUpdate=true;this.m.geometry.instanceCount=n;this.m.visible=n>0}
}
