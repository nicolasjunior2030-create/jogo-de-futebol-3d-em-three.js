// CAMADA 2d: acessórios presos a um osso — brinco, óculos, pulseira, faixa, braçadeira. Peças modeladas na pose de repouso.
const ACESSORIOS={
  brinco:[['Nenhum'],['Argola','#f2c14e',1],['Brilhante','#e8f4ff',.9],['Argola prata','#d5dde6',1]],
  oculos:[['Nenhum'],['Esportivo','#15181f',.1],['Visor vermelho','#d3122b',.1],['Armação dourada','#f2c14e',1]],
  pulseira:[['Nenhuma'],['Munhequeira branca','#f4f4f2',0],['Munhequeira preta','#17181c',0],['Bracelete dourado','#f2c14e',1],['Munhequeira do clube','clube',0]],
  faixa:[['Nenhuma'],['Branca','#f4f4f2',0],['Preta','#17181c',0],['Vermelha','#d3122b',0]]};
class Acessorios{
  constructor(S){
    this.g=new THREE.Group();S.add(this.g);this.k={};const V3=(x,y,z)=>new THREE.Vector3(x,y,z),junta=(L)=>{const p=[],n=[],o=[],ix=[],pt=[];for(const [g0,osso,m] of L){const g=g0.clone();if(m)g.applyMatrix4(m);const b=p.length/3,a=g.attributes;for(let i=0;i<a.position.count;i++){p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));o.push(osso);pt.push(g0.userData.lente?1:0)}const I=g.index?g.index.array:[...Array(a.position.count).keys()];for(const i of I)ix.push(b+i)}
      const g=new THREE.InstancedBufferGeometry(),c=o.length,si=new Uint8Array(c*4),sw=new Uint8Array(c*4);for(let i=0;i<c;i++){si[i*4]=o[i];sw[i*4]=255}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('ski',new THREE.BufferAttribute(si,4,true));g.setAttribute('skw',new THREE.BufferAttribute(sw,4,true));g.setAttribute('lente',new THREE.Float32BufferAttribute(pt,1));g.setIndex(ix);return g};
    const M=(p,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?V3(s,s,s):s),H=OSSO.cabeca;
    // argolas e brilhantes nos lóbulos
    const arg=new THREE.TorusGeometry(.0088,.0013,8,20),pino=new THREE.IcosahedronGeometry(.0042,0);
    const lob=s=>V3(s*.0835,1.6085,.0425);
    this.novo('argola',junta([-1,1].map(s=>[arg,H,M(lob(s).add(V3(0,-.0085,0)),0,PI/2,0)])));this.novo('pino',junta([-1,1].map(s=>[pino,H,M(lob(s).add(V3(s*.002,0,0)))])));
    // óculos esportivos: lentes curvas, ponte e hastes até as orelhas
    const curva=(x)=>.1665-.9*x*x-14*x**4,lente=new THREE.PlaneGeometry(1,1,10,6);{const p=lente.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)*2,k=Math.sqrt(1-.32*u*u*v*v);p.setXYZ(i,.033+u*k*.0265,1.6515+v*k*.0165-(u>0?u*u*.002:0),0);p.setZ(i,curva(p.getX(i)))}lente.computeVertexNormals();lente.userData.lente=1}
    const lenteE=lente.clone();{const p=lenteE.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));const I=lenteE.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}lenteE.computeVertexNormals();lenteE.userData.lente=1}
    const aro=s=>{const c=[];for(let k=0;k<28;k++){const a=k/28*TAU,u=Math.cos(a),v=Math.sin(a),q=1/Math.pow(Math.abs(u)**3.2+Math.abs(v)**3.2,1/3.2),x=.033+u*q*.0268,y=1.6515+v*q*.0168;c.push(V3(s*x,y,curva(x)))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c,true),44,.0016,6,true)},tubo=(l,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l),14,r,6);
    this.novo('oculos',junta([[lente,H],[lenteE,H],[aro(1),H],[aro(-1),H],[tubo([V3(-.0075,1.655,.1665),V3(0,1.657,.1685),V3(.0075,1.655,.1665)],.0018),H],...[-1,1].map(s=>[tubo([V3(s*.0595,1.654,curva(.0595)),V3(s*.077,1.655,.125),V3(s*.0845,1.653,.075),V3(s*.0835,1.647,.040)],.0017),H])]));
    // munhequeiras e braceletes ao longo do antebraço
    const a=V3(.379,1.215,.018),b=V3(.516,1.084,.214),anel=(s,t,r,h,fino)=>{const c=a.clone().lerp(b,t),d=b.clone().sub(a).normalize();if(s<0){c.x*=-1;d.x*=-1}const g=fino?new THREE.TorusGeometry(r,h,8,26):new THREE.CylinderGeometry(r*.94,r*1.04,h,24,3,true);if(!fino){const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h*2,k=1+.05*(1-y*y);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.86)}g.computeVertexNormals()}return[g,s>0?OSSO.anteE:OSSO.anteD,new THREE.Matrix4().compose(c,new THREE.Quaternion().setFromUnitVectors(fino?V3(0,0,1):V3(0,1,0),d),V3(1,1,1))]};
    this.novo('munheca',junta([anel(1,.83,.0335,.05),anel(-1,.83,.0335,.05)]));this.novo('bracelete',junta([anel(-1,.88,.0315,.0022,true),anel(-1,.905,.0308,.0016,true)]));
    // faixa de cabelo e braçadeira de capitão
    const fx=new THREE.CylinderGeometry(1,1,.02,40,2,true);{const p=fx.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.0,an=Math.atan2(p.getZ(i),p.getX(i)),c=Math.cos(an),s=Math.sin(an);p.setXYZ(i,c*.0800,1.693+y-s*.004,.040+s*.1005)}fx.computeVertexNormals()}
    this.novo('faixa',junta([[fx,H]]));
    const br=V3(.21,1.407,.021).lerp(a,.52),dq=a.clone().sub(V3(.21,1.407,.021)).normalize();this.novo('capitao',junta([[new THREE.CylinderGeometry(.062,.060,.06,24,1,true),OSSO.bracoE,new THREE.Matrix4().compose(br,new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),dq),V3(1,1,1))]]));
  }
  novo(nome,geo){
    const pid=new THREE.InstancedBufferAttribute(new Float32Array(MAXJ),1),tinta=new THREE.InstancedBufferAttribute(new Float32Array(MAXJ*4),4);geo.setAttribute('pid',pid);geo.setAttribute('tinta',tinta);geo.instanceCount=0;
    const m=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide}),F=prepara(m,pelePosicao({pesos:1})),t=varying(attribute('tinta','vec4')),l=varying(attribute('lente','float')),met=t.w.mul(l.oneMinus());
    m.colorNode=mix(t.rgb.mul(met.mul(-.12).add(1)),vec3(.015,.018,.024),l.mul(.92));m.metalnessNode=met.add(l.mul(.35));m.roughnessNode=mix(mix(float(.82),.2,met),.06,l);m.normalNode=F.N;
    const o=new THREE.Mesh(geo,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.userData.semSonda=true;o.visible=false;this.g.add(o);this.k[nome]={o,pid,tinta,n:0};
  }
  // lista: [{id,ac:{brinco,oculos,pulseira,faixa},capitao,clube}]
  distribui(lista){
    for(const k in this.k)this.k[k].n=0;const poe=(nome,id,cor_,met)=>{const K=this.k[nome],c=_cor.set(cor_);K.pid.array[K.n]=id;K.tinta.array.set([c.r,c.g,c.b,met],K.n*4);K.n++};
    for(const {id,ac,capitao,clube} of lista){const e=ac||{},v=t=>e[t]?ACESSORIOS[t][e[t]]:null;let x;if(x=v('brinco'))poe(e.brinco===2?'pino':'argola',id,x[1],x[2]);if(x=v('oculos'))poe('oculos',id,x[1],x[2]);if(x=v('pulseira'))poe(e.pulseira===3?'bracelete':'munheca',id,x[1]==='clube'?clube||'#c40d1f':x[1],x[2]);if(x=v('faixa'))poe('faixa',id,x[1],x[2]);if(capitao)poe('capitao',id,capitao,0)}
    for(const k in this.k){const K=this.k[k];K.o.geometry.instanceCount=K.n;K.o.visible=K.n>0;K.pid.needsUpdate=K.tinta.needsUpdate=true}
  }
}
