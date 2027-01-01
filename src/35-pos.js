// CAMADA 5a: pós-processamento de transmissão — oclusão de ambiente, foco com bokeh, bloom, cor de TV, grão e antisserrilhado.
function criaPos(R,S,C,cenaChuva){
  const P=new THREE.RenderPipeline(R);P.outputColorTransform=false;const A={P};
  A.foco=uniform(9);A.abertura=uniform(10);A.folga=uniform(.05);A.ao=uniform(1);A.bloom=uniform(1);A.cor=uniform(1);A.grao=uniform(1);A.vinheta=uniform(1);A.fade=uniform(0);A.lente=uniform(0);
  const cena=pass(S,C,{samples:0}),tCor=cena.getTextureNode('output'),tProf=cena.getTextureNode('depth'),vz=cena.getViewZNode();A.cena=cena;
  const dist=uvN=>{const z=tProf.sample(uvN).x;return TSL.perspectiveDepthToViewZ(z,uNear,uFar).negate()},uNear=uniform(.1),uFar=uniform(500);A.planos=()=>{uNear.value=C.near;uFar.value=C.far};
  let base=tCor.rgb;
  if(Q.ao){const n=ao(tProf,null,C);n.resolutionScale=.5;n.radius.value=.55;n.samples.value=10;n.scale.value=1.15;n.thickness.value=.6;const a=n.getTextureNode(),px=vec2(1.5).div(screenSize),am=k=>a.sample(screenUV.add(px.mul(k))).r,m=am(vec2(1,1)).add(am(vec2(-1,1))).add(am(vec2(1,-1))).add(am(vec2(-1,-1))).mul(.25);
    base=base.mul(mix(1,m,A.ao.mul(smoothstep(46,22,vz.negate())).mul(.85)));}
  let hdr=vec4(base,1);
  if(Q.dof){
    // círculo de confusão em pixels da meia resolução; negativo = na frente do foco
    const coc=d=>{const k=d.sub(A.foco).div(max(d,.2)),s=sign(k).mul(max(abs(k).sub(A.folga),0));return clamp(s.mul(A.abertura),A.abertura.negate(),A.abertura)};
    const cheio=convertToTexture(hdr),meia=rtt(Fn(()=>{const u=screenUV,p=vec2(.5).div(screenSize),c=vec3(0).toVar();for(const [x,y] of[[-1,-1],[1,-1],[-1,1],[1,1]])c.addAssign(min(cheio.sample(u.add(p.mul(vec2(x,y)))).rgb,vec3(26)));return vec4(c.mul(.25),coc(dist(u)))})(),null,null,{resolutionScale:.5,type:THREE.HalfFloatType});
    const n=Q.dof;
    const roda=rtt(Fn(()=>{const u=screenUV,ce=meia.sample(u).toVar(),pr=vec2(1).div(screenSize),tc=abs(ce.a).toVar(),jit=TSL.interleavedGradientNoise(screenCoordinate.xy).mul(TAU).toVar(),ac=ce.rgb.toVar(),tot=float(1).toVar(),pt=float(0).toVar(),raio=max(tc,A.abertura.mul(.55)).toVar();
      Loop({start:int(1),end:int(n+1),type:'int',condition:'<'},({i})=>{const r=sqrt(float(i).div(n)).mul(raio).toVar(),a=float(i).mul(2.39996).add(jit),t=meia.sample(u.add(vec2(cos(a),sin(a)).mul(r).mul(pr))).toVar();
        const tam=select(t.a.greaterThan(ce.a),min(abs(t.a),tc.mul(2)),abs(t.a)),m=smoothstep(r.sub(.35),r.add(.9),tam).toVar();ac.addAssign(mix(ac.div(tot),t.rgb,m));tot.addAssign(1);pt.assign(max(pt,m.mul(step(t.a,-1)).mul(smoothstep(1,4,abs(t.a)))))});
      return vec4(ac.div(tot),pt)})(),null,null,{resolutionScale:.5,type:THREE.HalfFloatType});
    const px=vec2(1).div(screenSize),s=k=>roda.sample(screenUV.add(px.mul(k))),b=s(vec2(1,.6)).add(s(vec2(-1,-.6))).add(s(vec2(-.6,1))).add(s(vec2(.6,-1))).mul(.25);
    hdr=vec4(mix(cheio.sample(screenUV).rgb,b.rgb,max(smoothstep(.5,1.7,abs(coc(dist(screenUV)))),sat(b.a))),1);
  }
  // chuva em meia resolução, fora do desfoque; só é desenhada quando chove
  const pc=pass(cenaChuva,C,{samples:0});pc.setResolutionScale(.5);const pinta=pc.updateBefore;pc.updateBefore=function(f){if(U.chuva.value>0)return pinta.call(this,f)};A.chuva=pc;
  hdr=vec4(hdr.rgb.add(pc.getTextureNode('output').rgb.mul(U.chuva)),1);
  const hdrT=Q.bloom||Q.dof?convertToTexture(hdr):hdr;let luz=hdrT.rgb;
  if(Q.bloom){const bl=bloom(hdrT,.3,.6,1.3);A.blNo=bl;luz=luz.add(bl.rgb.mul(A.bloom))}
  // cor de transmissão: contraste, saturação, sombras frias e altas-luzes quentes
  const final=Fn(()=>{const x=renderOutput(vec4(luz,1),THREE.ACESFilmicToneMapping,THREE.SRGBColorSpace).rgb.toVar(),l=dot(x,vec3(.2126,.7152,.0722)).toVar();
    const g=mix(vec3(l),x,1.26).toVar();g.assign(mix(g,g.mul(g).mul(g.mul(-2).add(3)),.3));g.addAssign(vec3(-.007,.002,.018).mul(pow(l.oneMinus(),3)));g.mulAssign(mix(vec3(1),vec3(1.035,1.005,.955),l));x.assign(mix(x,g,A.cor));
    const c=screenUV.sub(.5);x.mulAssign(pow(dot(c,c).mul(1.9),1.35).mul(-.62).mul(A.vinheta).add(1));return vec4(sat(x),1)})();
  const lis=Q.aa==='smaa'?smaa(convertToTexture(final)):fxaa(convertToTexture(final));
  P.outputNode=Fn(()=>{const x=lis.rgb.toVar(),l=dot(x,vec3(.3,.6,.1)),n=hash(screenCoordinate.x.add(screenCoordinate.y.mul(1973)).add(floor(U.t.mul(24)).mod(97).mul(26699)));x.addAssign(n.sub(.5).mul(.042).mul(l.mul(-.65).add(1)).mul(A.grao));return vec4(mix(x,vec3(0),A.fade),1)})();
  A.render=()=>{A.planos();P.render()};A.fim=()=>{P.dispose?.();cena.dispose?.();pc.dispose?.()};return A;
}
