// joga partidas inteiras sem gráficos, IA contra IA, e mede placares e estatísticas: node tools/simula.mjs [partidas] [segundos por tempo] [dificuldade]
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import * as THREE from 'three';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',N=+(process.argv[2]||6),DUR=+(process.argv[3]||180),DIF=+(process.argv[4]||2);
const no=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='value'?0:no(),apply:()=>no(),construct:()=>no()});
const TSL=new Proxy({},{get:(t,k)=>k==='uniform'?v=>({value:v}):no()}),T3=new Proxy(THREE,{get:(t,k)=>k in t?t[k]:no()});
const ler=f=>fs.readFileSync(R+'src/'+f,'utf8');
const cod=['00-base.js','20-corpo.js','21-anim.js','50-fisica.js','51-partida.js','52-ia.js','53-comandos.js','54-regras.js'].filter(f=>fs.existsSync(R+'src/'+f)).map(ler).join('\n').replace("const bytes=id=>{","const bytes=id=>{return ASSET(id);").replace("async function imagem(","async function imagem(){return {}}\nasync function imagem_(").replace(/const RB=\.11;/,'');
const RBdef='const RB=.11;';
const f=new Function('V','ASSET','THREE_',`${RBdef}${cod}\n;return{Partida,Ator,Anim,Corpo,TEX,Futuro,carregaCorpo,carregaAnim,calibraAnim,MAXJ,DIFIC,dist}`);
const M=f({THREE:T3,TSL,bloom:no(),ao:no(),fxaa:no(),smaa:no(),RectAreaLightTexturesLib:no()},id=>new Uint8Array(fs.readFileSync(R+'assets/'+id)));
await M.carregaCorpo();await M.carregaAnim();M.calibraAnim();
if(process.argv.includes('--toques')){for(const k in M.Anim.c){const c=M.Anim.c[k];if(c.toque)console.log(k,'ev',c.ev,'toque',c.toque.map(x=>+x.toFixed(2)).join(' '),c.alc?'alc '+c.alc.map(x=>x.toFixed(2)).join(' '):'',c.cab?'cab '+c.cab.map(x=>x.toFixed(2)).join(' '):'')}process.exit()}
const jog=(i,f)=>({nome:'J'+i,num:i+1,pe:i%5===3?'E':'D',alt:1.02,atr:{vel:70+(i*7)%14,chu:60+(i*5)%20,pas:66+(i*3)%16,dri:64+(i*11)%18,def:i<5?76:58,fis:70,gol:i?20:78},...f});
const soma={},hist={};let t0=Date.now(),passos=0,minT=0;const erros=[];
for(let n=0;n<N;n++){
  const ats=Array.from({length:26},(_,i)=>new M.Ator(i)),v3=()=>new THREE.Vector3(),b={p:v3(),v:v3(),w:v3(),q:new THREE.Quaternion()};
  const evs={};const p=new M.Partida({times:[{form:'4-3-3',titulares:Array.from({length:11},(_,i)=>jog(i))},{form:n%2?'4-4-2':'4-2-3-1',titulares:Array.from({length:11},(_,i)=>jog(i))}],bola:b,atores:ats,dif:DIF,humano:-1,dur:DUR,mata:n%3===2,ouve:(k,d)=>{evs[k]=(evs[k]||0)+1;hist[k]=(hist[k]||0)+1}});
  if(process.argv.includes('--passes')){const D0=p.domina;p.domina=function(j){const P=this.passe;if(P){const k=P.tipo+(P.de.t===j.t?' certo':' errado');(globalThis.PS||={})[k]=(globalThis.PS[k]||0)+1}if(P&&P.tipo==='rasteiro'&&P.o0){const e=P.de.t!==j.t,D=P.o0.D,u=Math.hypot(this.b.p.x-P.o0.x,this.b.p.z-P.o0.z)/D;((globalThis.FL||={})[e?'erro':'ok']||=[]).push([D,P.o0.ln,u,P.para?Math.hypot(P.para.x-this.b.p.x,P.para.z-this.b.p.z):-1,this.tTot-P.T0,Math.hypot(this.b.v.x,this.b.v.z)])}const x=j.x*this.T[j.t].dir;const z=x<-17?'defesa':x<17?'meio':'ataque';(globalThis.ZN||={})[z]=(globalThis.ZN[z]||0)+1;return D0.call(this,j)}}
  if(process.argv.includes('--passes')){const M0=p.marcaImp;p.marcaImp=function(j,l){const P=this.passe;if(P){const b=this.b.p;P.o0={x:b.x,z:b.z,D:Math.hypot(P.x-b.x,P.z-b.z),ln:this.livreLinha(j.t,b.x,b.z,P.x,P.z)}}return M0.call(this,j,l)}}
  p.comeca();const dt=1/60;let g=0,parado=0,ux=0,uz=0;
  for(;g<60*DUR*6;g++){p.passo(dt);passos++;for(const j of p.J){if(j.fora)continue;const a=j.at;a.x=j.x+j.ox;a.z=j.z+j.oz;a.yaw=j.yaw;a.vx=j.vx;a.vz=j.vz;if(g%2===0||j.ac)a.atualiza(g%2===0&&!j.ac?dt*2:dt);if(!isFinite(j.x)||!isFinite(b.p.x)){erros.push('NaN '+p.fase+' '+j.id);g=1e9;break}}
    if(process.argv.includes('--mapa')&&n===0&&g>1200&&g<1200+60*20&&g%60===0)(globalThis.MP||=[]).push({f:p.fase,b:[b.p.x,b.p.y,b.p.z],d:p.dono?.id,p:p.passe&&[p.passe.de.id,p.passe.para?.id??-1,p.passe.x,p.passe.z],j:p.J.map(j=>[j.x,j.z,j.vx,j.vz,j.corr>0?1:0,j.marca?.id??-1])});
    if(Math.hypot(b.p.x-ux,b.p.z-uz)<.02&&p.fase==='jogo'){parado+=dt;if(parado>9){erros.push(`bola parada 9 s na fase ${p.fase} em ${b.p.x.toFixed(1)},${b.p.z.toFixed(1)} maos=${p.maos?.id} dono=${p.dono?.id}`);break}}else parado=0;ux=b.p.x;uz=b.p.z;
    if(p.fase==='gol'&&p.golFim)p.depoisDoGol();else if(p.fase==='intervalo'&&p.tf>1)p.segundoTempo();else if(p.fase==='empate'&&p.tf>1)p.abreDisputa();else if(p.fase==='fim')break}
  if(p.fase!=='fim')erros.push('não terminou: '+p.fase+' '+p.rel.toFixed(1));minT+=p.tTot/60;
  const e=p.T.map(t=>t.est);console.log(`${p.T[0].gols} x ${p.T[1].gols}${p.disputa?` (pên. ${p.disputa.n.map(a=>a.reduce((x,y)=>x+y,0)).join('-')})`:''}  chutes ${e.map(x=>x.chutes+'/'+x.noGol)}  passes ${e.map(x=>x.passes+' '+Math.round(100*x.certos/Math.max(1,x.passes))+'%')}  defesas ${e.map(x=>x.defesas)}  faltas ${e.map(x=>x.faltas)}  esc ${e.map(x=>x.escanteios)}  imp ${e.map(x=>x.imped)}  desarmes ${e.map(x=>x.desarmes)}  posse ${Math.round(100*e[0].posse/(e[0].posse+e[1].posse))}%`);
  for(const x of e)for(const k in x)soma[k]=(soma[k]||0)+x[k]/N;soma.gols=(soma.gols||0)+(p.T[0].gols+p.T[1].gols)/N}
console.log('média por jogo:',JSON.stringify(Object.fromEntries(Object.entries(soma).map(([k,v])=>[k,+v.toFixed(1)]))),'duração real',(minT/N).toFixed(1),'min');console.log('eventos/jogo:',JSON.stringify(Object.fromEntries(Object.entries(hist).map(([k,v])=>[k,+(v/N).toFixed(1)]))));console.log('ms por passo',((Date.now()-t0)/passos).toFixed(3));if(erros.length)console.log('ERROS',[...new Set(erros)].slice(0,8));

if(globalThis.PS)console.log('passes',JSON.stringify(PS),'zonas de domínio',JSON.stringify(ZN));
if(globalThis.MP)fs.writeFileSync(R+'.trabalho/mapa.json',JSON.stringify(MP));
if(globalThis.FL)for(const k in FL){const L=FL[k],m=i=>(L.reduce((a,x)=>a+x[i],0)/L.length).toFixed(2);console.log(k,L.length,'D',m(0),'linha',m(1),'fração',m(2),'dist receptor',m(3),'tempo',m(4),'vel',m(5),'linha<.5:',L.filter(x=>x[1]<.5).length)}
