// CAMADA 3: tecido simulado — camisa e calção com inércia, vento e atrito do corpo; a malha é subdividida (Catmull-Clark) a cada quadro.
class Tecido{
  // peça: vetor de quads (índices da malha do corpo); subdivide: aplica Catmull-Clark no desenho
  static topologia(quads,subdivide){
    const T={},mapa=new Map(),vs=[],id=new Int32Array(quads.length),pos=Corpo.pos;
    for(let i=0;i<quads.length;i++){const v=quads[i],k=Math.round(pos[v*3]*2e4)+'_'+Math.round(pos[v*3+1]*2e4)+'_'+Math.round(pos[v*3+2]*2e4);let j=mapa.get(k);if(j===undefined){j=vs.length;mapa.set(k,j);vs.push(v)}id[i]=j}
    const n=vs.length,nq=quads.length/4;T.n=n;T.vs=Int32Array.from(vs);T.id=id;
    // arestas com até duas faces
    const ar=new Map(),A=[];for(let f=0;f<nq;f++)for(let e=0;e<4;e++){const a=id[f*4+e],b=id[f*4+(e+1)%4],k=a<b?a*8192+b:b*8192+a;let q=ar.get(k);if(q===undefined){q=A.length;ar.set(k,q);A.push([a,b,f,-1])}else A[q][3]=f}
    const L=[],par=[];for(const [a,b] of A){par.push(a,b)}for(let f=0;f<nq;f++){par.push(id[f*4],id[f*4+2],id[f*4+1],id[f*4+3])}T.nEst=A.length;T.par=Uint16Array.from(par);
    for(let i=0;i<par.length;i+=2){const a=vs[par[i]]*3,b=vs[par[i+1]]*3;L.push(Math.hypot(pos[a]-pos[b],pos[a+1]-pos[b+1],pos[a+2]-pos[b+2]))}T.comp=Float32Array.from(L);
    // pontos de desenho: combinação linear dos pontos simulados
    const lin=[],faces=[];
    if(subdivide){
      const face=f=>{const m=new Map();for(let e=0;e<4;e++)m.set(id[f*4+e],(m.get(id[f*4+e])||0)+.25);return m},soma=(m,o,w)=>{for(const [k,v] of o)m.set(k,(m.get(k)||0)+v*w)},F=[];for(let f=0;f<nq;f++)F.push(face(f));
      const viz=Array.from({length:n},()=>[]),vf=Array.from({length:n},()=>[]);A.forEach((a,i)=>{viz[a[0]].push(i);viz[a[1]].push(i)});for(let f=0;f<nq;f++)for(let e=0;e<4;e++)vf[id[f*4+e]].push(f);
      for(let v=0;v<n;v++){const m=new Map(),bd=viz[v].filter(i=>A[i][3]<0);if(bd.length){m.set(v,.75);for(const i of bd.slice(0,2)){const o=A[i][0]===v?A[i][1]:A[i][0];m.set(o,(m.get(o)||0)+.25/Math.min(2,bd.length))}}else{const k=vf[v].length;m.set(v,(k-3)/k+1/k);for(const f of vf[v])soma(m,F[f],1/(k*k));for(const i of viz[v]){const o=A[i][0]===v?A[i][1]:A[i][0];m.set(o,(m.get(o)||0)+1/(k*k))}}lin.push(m)}
      for(const [a,b,f,g] of A){const m=new Map();if(g<0){m.set(a,.5);m.set(b,.5)}else{m.set(a,.25);m.set(b,.25);soma(m,F[f],.25);soma(m,F[g],.25)}lin.push(m)}
      for(let f=0;f<nq;f++)lin.push(F[f]);
      const eid=(a,b)=>n+ar.get(a<b?a*8192+b:b*8192+a);
      for(let f=0;f<nq;f++)for(let e=0;e<4;e++){const a=id[f*4+e],b=id[f*4+(e+1)%4],d=id[f*4+(e+3)%4];faces.push([f,[a,eid(a,b),n+A.length+f,eid(d,a)],e])}
    }else{for(let v=0;v<n;v++)lin.push(new Map([[v,1]]));for(let f=0;f<nq;f++)faces.push([f,[0,1,2,3].map(e=>id[f*4+e]),-1])}
    let tot=0;for(const m of lin)tot+=m.size;T.np=lin.length;T.ini=new Uint32Array(T.np+1);T.src=new Uint16Array(tot);T.pes=new Float32Array(tot);let k=0;lin.forEach((m,i)=>{T.ini[i]=k;for(const [s,w] of m){T.src[k]=s;T.pes[k++]=w}});T.ini[T.np]=k;
    // vértices de desenho: ponto + UV do próprio quad (respeita as costuras)
    const vd=new Map(),dp=[],duv=[],dau=[],dre=[],ix=[],fq=[];const cant=(f,e)=>quads[f*4+(e+4)%4],mistU=(l)=>{const u=[0,0],a=[0,0,0,0],r=[0,0,0,0];for(const [v,w] of l){u[0]+=Corpo.uv[v*2]*w;u[1]+=Corpo.uv[v*2+1]*w;for(let c=0;c<4;c++)a[c]+=Corpo.aux[v*4+c]*w;for(let c=0;c<3;c++)r[c]+=pos[v*3+c]*w;r[3]+=Corpo.nor[v*3+2]*w}return[u,a,r]};
    for(const [f,p,e] of faces){const q=[];for(let c=0;c<4;c++){let l;if(e<0)l=[[cant(f,c),1]];else{const a=cant(f,e),b=cant(f,e+1),d=cant(f,e+3),o=cant(f,e+2);l=c===0?[[a,1]]:c===1?[[a,.5],[b,.5]]:c===3?[[a,.5],[d,.5]]:[[a,.25],[b,.25],[o,.25],[d,.25]]}const [u,a,r]=mistU(l),kk=p[c]+'_'+Math.round(u[0]*8e3)+'_'+Math.round(u[1]*8e3);let j=vd.get(kk);if(j===undefined){j=dp.length;vd.set(kk,j);dp.push(p[c]);duv.push(...u);dau.push(...a);dre.push(...r)}q.push(j)}ix.push(q[0],q[1],q[2],q[0],q[2],q[3]);fq.push(p[0],p[1],p[2],p[3])}
    T.dp=Uint16Array.from(dp);T.ix=Uint16Array.from(ix);T.fq=Uint16Array.from(fq);T.uv=Float32Array.from(duv);T.aux=Uint8Array.from(dau.map(Math.round));T.rest=Float32Array.from(dre);return T;
  }
  constructor(S,topo){
    const T=this.T=topo,n=T.n;this.x=new Float32Array(n*3);this.v0=new Float32Array(n*3);this.alvo=new Float32Array(n*3);this.nor=new Float32Array(n*3);this.pp=new Float32Array(T.np*3);this.pn=new Float32Array(T.np*3);this.folga=new Float32Array(n);this.nasceu=false;this.uid=uniform(0);this.ux=0;this.uz=0;
    this.dentro=new Float32Array(n);for(let i=0;i<n;i++){const v=T.vs[i],y=Corpo.pos[v*3+1],sh=Math.round(Corpo.aux[v*4])===2;this.folga[i]=Corpo.aux[v*4+2]/255*.1*(sh?passo(.99,.80,y):1);this.dentro[i]=sh?.3:lerp(.03+.3*passo(1.0,1.16,y)*passo(1.47,1.40,y),.05,passo(.2,.25,Math.abs(Corpo.pos[v*3])));if(sh)this.puxa=1}
    const g=this.geo=new THREE.BufferGeometry(),m=T.dp.length,D=(a,k)=>{const b=new THREE.BufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);return b};g.setAttribute('position',D(new Float32Array(m*3),3));g.setAttribute('normal',D(new Float32Array(m*3),3));g.setAttribute('rest',new THREE.BufferAttribute(T.rest,4));g.setAttribute('uv',new THREE.BufferAttribute(T.uv,2));g.setAttribute('aux',new THREE.BufferAttribute(T.aux,4,true));g.setIndex(new THREE.BufferAttribute(T.ix,1));
    const r=attribute('rest','vec4'),mat=matTecido(true,{pos:positionGeometry,nor:normalGeometry,pid:float(this.uid),aux:attribute('aux','vec4'),rest:r.xyz,restN:vec3(0,0,r.w),uv:uv()});
    this.malha=new THREE.Mesh(g,mat);this.malha.frustumCulled=false;this.malha.castShadow=this.malha.receiveShadow=true;this.malha.userData.semSonda=true;S.add(this.malha);
  }
  passo(at,dt,molhado,rigido){
    const T=this.T,n=T.n,O=TEX.ossos.image.data,o0=at.id*NOSSOS*12,P=Corpo.pos,N=Corpo.nor,W=Corpo.skw,I=Corpo.ski,A=this.alvo,Q_=this.nor,rx=at.P[0],rz=at.P[2],novo=rigido||!this.nasceu||this.dono!==at||Math.hypot(rx-this.ux,rz-this.uz)>1.2;
    for(let i=0;i<n;i++){const v=T.vs[i],a=v*4,p=v*3,x=P[p],y=P[p+1],z=P[p+2],nx=N[p],ny=N[p+1],nz=N[p+2];let X=0,Y=0,Z=0,U_=0,V_=0,K=0;for(let k=0;k<4;k++){const w=W[a+k];if(!w)continue;const b=o0+I[a+k]*12,s=w/255;X+=s*(O[b]*x+O[b+1]*y+O[b+2]*z+O[b+3]);Y+=s*(O[b+4]*x+O[b+5]*y+O[b+6]*z+O[b+7]);Z+=s*(O[b+8]*x+O[b+9]*y+O[b+10]*z+O[b+11]);U_+=s*(O[b]*nx+O[b+1]*ny+O[b+2]*nz);V_+=s*(O[b+4]*nx+O[b+5]*ny+O[b+6]*nz);K+=s*(O[b+8]*nx+O[b+9]*ny+O[b+10]*nz)}const l=1/(Math.hypot(U_,V_,K)||1);const j=i*3;const e_=this.puxa?.011*passo(.84,.93,y):0;A[j]=X-rx-U_*l*e_;A[j+1]=Y-V_*l*e_;A[j+2]=Z-rz-K*l*e_;Q_[j]=U_*l;Q_[j+1]=V_*l;Q_[j+2]=K*l}
    const x=this.x,ve=this.v0;if(novo){x.set(A);ve.fill(0);this.nasceu=true;this.dono=at;this.vx=at.vx;this.vz=at.vz}
    this.ux=rx;this.uz=rz;const h=lim(dt,.004,.034),ax=lim((at.vx-this.vx)/h,-30,30),az=lim((at.vz-this.vz)/h,-30,30);this.vx=at.vx;this.vz=at.vz;const t=at.t,am=Math.exp(-h*(molhado>.5?7:3.2)),sl=1-.5*molhado,v=Math.hypot(at.vx,at.vz);
    // forças: gravidade, inércia da arrancada e vento relativo com turbulência
    for(let i=0;i<n;i++){const j=i*3,f=this.folga[i];if(f<.0012){x[j]=A[j];x[j+1]=A[j+1];x[j+2]=A[j+2];continue}const nx=Q_[j],nz=Q_[j+2],tb=Math.sin(t*21+x[j+1]*23+x[j]*17)*.6+Math.sin(t*13.7-x[j+1]*11+x[j+2]*29)*.5,vn=-(at.vx*nx+at.vz*nz)*1.6+tb*v*1.35;
      ve[j]=ve[j]*am+(-ax*.55+nx*vn-at.vx*.8)*h;ve[j+1]=ve[j+1]*am+(-5.2-molhado*2+tb*v*.5)*h;ve[j+2]=ve[j+2]*am+(-az*.55+nz*vn-at.vz*.8)*h}
    const ant=this.ant||(this.ant=new Float32Array(n*3));ant.set(x);if(rigido)ve.fill(0);for(let i=0;i<n*3;i++)x[i]+=ve[i]*h;
    const par=T.par,cp=T.comp,ne=T.nEst,e=at.esc;
    for(let it=rigido?4:0;it<4;it++){
      for(let k=0,c=0;c<cp.length;c++,k+=2){const a=par[k]*3,b=par[k+1]*3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,d=l-cp[c]*e,s=c<ne?(d>0?.46:.13):(d>0?.2:.05),q=d/l*s;x[a]+=dx*q;x[a+1]+=dy*q;x[a+2]+=dz*q;x[b]-=dx*q;x[b+1]-=dy*q;x[b+2]-=dz*q}
      // limite de afastamento do corpo: pouco para dentro, a folga da roupa para fora
      for(let i=0;i<n;i++){const f=this.folga[i]*sl*e,j=i*3;if(f<.0012){x[j]=A[j];x[j+1]=A[j+1];x[j+2]=A[j+2];continue}const nx=Q_[j],ny=Q_[j+1],nz=Q_[j+2];let dx=x[j]-A[j],dy=x[j+1]-A[j+1],dz=x[j+2]-A[j+2],d=dx*nx+dy*ny+dz*nz;dx-=d*nx;dy-=d*ny;dz-=d*nz;const di=-f*this.dentro[i],dl=d<di?di:d>f*.95?f*.95:d,tl=Math.sqrt(dx*dx+dy*dy+dz*dz),q=tl>f*.8?f*.8/tl:1;x[j]=A[j]+dl*nx+dx*q;x[j+1]=A[j+1]+dl*ny+dy*q;x[j+2]=A[j+2]+dl*nz+dz*q}
    }
    const ih=1/h;for(let i=0;i<n*3;i++)ve[i]=lim((x[i]-ant[i])*ih,-6,6);
    // desenho: subdivisão, normais e envio
    const pp=this.pp,pn=this.pn,ini=T.ini,src=T.src,pes=T.pes;for(let i=0;i<T.np;i++){let X=0,Y=0,Z=0;for(let k=ini[i],f=ini[i+1];k<f;k++){const s=src[k]*3,w=pes[k];X+=x[s]*w;Y+=x[s+1]*w;Z+=x[s+2]*w}pp[i*3]=X;pp[i*3+1]=Y;pp[i*3+2]=Z}
    pn.fill(0);const fq=T.fq;for(let k=0;k<fq.length;k+=4){const a=fq[k]*3,b=fq[k+1]*3,c=fq[k+2]*3,d=fq[k+3]*3,ux=pp[c]-pp[a],uy=pp[c+1]-pp[a+1],uz=pp[c+2]-pp[a+2],wx=pp[d]-pp[b],wy=pp[d+1]-pp[b+1],wz=pp[d+2]-pp[b+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;for(const q of[a,b,c,d]){pn[q]+=nx;pn[q+1]+=ny;pn[q+2]+=nz}}
    const gp=this.geo.attributes.position,gn=this.geo.attributes.normal,dp=T.dp;for(let i=0;i<dp.length;i++){const s=dp[i]*3,j=i*3,l=1/(Math.hypot(pn[s],pn[s+1],pn[s+2])||1);gp.array[j]=pp[s]+rx;gp.array[j+1]=pp[s+1];gp.array[j+2]=pp[s+2]+rz;gn.array[j]=pn[s]*l;gn.array[j+1]=pn[s+1]*l;gn.array[j+2]=pn[s+2]*l}
    gp.needsUpdate=gn.needsUpdate=true;this.uid.value=at.id;
  }
}
const Topos={};
class Uniforme{   // camisa + calção de um jogador em primeiro plano
  constructor(S){Topos.camisa||=Tecido.topologia(Corpo.A.q_shirt,true);Topos.calcao||=Tecido.topologia(Corpo.A.q_shorts,false);this.p=[new Tecido(S,Topos.camisa),new Tecido(S,Topos.calcao)]}
  mostra(v){for(const t of this.p)t.malha.visible=v}
  passo(at,dt,rigido){for(const t of this.p)t.passo(at,dt,U.molhado.value,rigido)}
  get tri(){return this.p.reduce((s,t)=>s+t.T.ix.length/3,0)}
}
