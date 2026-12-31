// Partida do motor (provisório)
const NC=window.NC={pronto:false,THREE,U,CAMPO};
async function inicia(){
  const R=new THREE.WebGPURenderer({canvas:document.getElementById('tela'),antialias:false,powerPreference:'high-performance'});await R.init();NC.R=R;NC.backend=R.backend.isWebGPUBackend?'webgpu':'webgl2';
  R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
  const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,500);NC.S=S;NC.C=C;TEX.ruido=texturaRuido();
  const campo=criaCampo(),est=criaEstadio();campo.laminas.forEach(m=>m.userData.semSonda=true);S.add(campo,est);campo.grama(...Q.grama);NC.est=est;
  await Promise.all([carregaCorpo(),carregaAnim()]);criaEstampas();const el=NC.el=new Elenco(S);NC.Ficha=Ficha;NC.Anim=Anim;NC.TEX=TEX;NC.Uniforme=Uniforme;NC.Ator=Ator;NC.Cabeleira=Cabeleira;NC.Cascas=Cascas;NC.CORTES=CORTES;NC.Fios=Fios;NC.CORES=CORES_CABELO;NC.ac=new Acessorios(S);
  const T={c1:'#c40d1f',c2:'#ffffff',num:'#ffffff',sigla:'RUB',forma:0,simb:1,patro:'KORVIX'};estampaTime(0,T);
  NC.veste=(i,o={})=>{Ficha.por(i,0,o.tom??.3,.1,.5,U.molhado.value);const m=o.rosto||[0,0,0,0];Ficha.por(i,1,...m);Ficha.por(i,2,0,0,0,0);Ficha.por(i,3,0,.9,o.barba??.5,1);Ficha.cor(i,4,T.c1,o.pad||0);Ficha.cor(i,5,T.c2,0);Ficha.cor(i,6,'#f4f4f2',0);Ficha.cor(i,7,T.c1,1);Ficha.cor(i,8,'#ffd400',0);Ficha.cor(i,9,T.num,i);Ficha.cor(i,10,o.corCab||'#1a0f0a',o.corte||0);Ficha.cor(i,11,'#3a1f10',0);Ficha.por(i,14,0,0,0,0);estampaJogador(i,o.nome||'Craque',o.n||10+i)};
  NC.tor=criaTorcida(R,S,est);NC.bola=new Bola(S);NC.man=new Manchas(S);
  const luz=NC.luz=criaLuz(R,S,est,campo);R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();
  luz.define('noite',false,'fechado');const pos=NC.pos=criaPos(R,S,C);
  NC.pinta=()=>{U.t.value=performance.now()/1000%600;U.led.value=.12;luz.passo(.016);pos.render()};
  NC.cam=(x,y,z,a,b,c,f=38,fo=0,ab=10)=>{C.position.set(x,y,z);C.lookAt(a,b,c);C.fov=f;C.updateProjectionMatrix();pos.foco.value=fo||Math.hypot(a-x,b-y,c-z);pos.abertura.value=ab;U.foco.value.set(lerp(x,a,.5),0,lerp(z,c,.5));NC.pinta()};
  NC.cam(-14,2.2,17,6,1.2,-6);document.getElementById('carga').remove();NC.pronto=true;
}
inicia().catch(e=>{NC.falha=e;console.error(e.stack||e);const t=document.getElementById('carga-txt');if(t)t.textContent='Não foi possível abrir o jogo: '+e.message});
