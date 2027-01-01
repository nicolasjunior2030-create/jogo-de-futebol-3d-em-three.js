// CAMADA 9a: motor da carreira — temporada, tabelas, copas, simulação, treinos, evolução, finanças, mercado e loja (sem telas).
const TREINOS={chu:{nome:'Finalização',d:'Chutes de dentro e de fora da área'},pas:{nome:'Passe',d:'Passe curto, lançamento e cruzamento'},dri:{nome:'Drible',d:'Condução e giro sobre o marcador'},vel:{nome:'Velocidade',d:'Tiros curtos e arrancada'},def:{nome:'Defesa',d:'Posicionamento e desarme'},fis:{nome:'Força e fôlego',d:'Aguenta mais tempo correndo'},rec:{nome:'Recuperação',d:'Descanso e fisioterapia: volta mais inteiro'}};
const DIAS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'],SEM_COPA={3:0,8:1,13:2,18:3},SEM_CONT={5:0,10:1,15:2,21:3},FASES=['Oitavas','Quartas','Semifinal','Final'],NRODADAS=22;
const caixaIni=c=>Math.round(5+Math.pow(Math.max(0,c.forca-62),1.2))*1e6;
const JANELA=s=>s<=4||s>=12&&s<=15;
// itens exclusivos da loja: chuteiras com acabamento, uniformes especiais e acessórios
const LOJA=[
  {id:'ch:ouro',t:'chuteira',nome:'Ouro Velho',cor:'#e2b13c',ac:1,p:180},{id:'ch:prata',t:'chuteira',nome:'Lâmina',cor:'#cfd6de',ac:1,p:150},{id:'ch:neon',t:'chuteira',nome:'Verde Radar',cor:'#5dff3a',ac:2,p:120},{id:'ch:lava',t:'chuteira',nome:'Lava',cor:'#ff3a12',ac:2,p:120},{id:'ch:gelo',t:'chuteira',nome:'Geleira',cor:'#58d5ff',ac:2,p:120},{id:'ch:rubi',t:'chuteira',nome:'Rubi',cor:'#c3123c',ac:1,p:140},
  {id:'ca:gala',t:'camisa',nome:'Noite de Gala',k:{camisa:'#15161b',camisa2:'#d8b24a',pad:8,calcao:'#15161b',meia:'#15161b',num:'#d8b24a'},p:260},{id:'ca:58',t:'camisa',nome:'Retrô 58',k:{camisa:'#f1e7cf',camisa2:'#7a1f2b',pad:4,calcao:'#7a1f2b',meia:'#f1e7cf',num:'#7a1f2b'},p:220},{id:'ca:aurora',t:'camisa',nome:'Aurora',k:{camisa:'#ff7a3c',camisa2:'#c42a7d',pad:6,calcao:'#4b1a5e',meia:'#c42a7d',num:'#ffffff'},p:240},{id:'ca:mare',t:'camisa',nome:'Maré',k:{camisa:'#0f6e78',camisa2:'#7fe3d4',pad:2,calcao:'#0a3c46',meia:'#0f6e78',num:'#ffffff'},p:200},{id:'ca:bloco',t:'camisa',nome:'Bloco de Rua',k:{camisa:'#f24a86',camisa2:'#ffd23c',pad:7,calcao:'#ffffff',meia:'#f24a86',num:'#ffffff'},p:240},{id:'ca:mata',t:'camisa',nome:'Mata Fechada',k:{camisa:'#123f2a',camisa2:'#b9e04a',pad:5,calcao:'#123f2a',meia:'#b9e04a',num:'#b9e04a'},p:200},
  {id:'ac:brinco:2',t:'acessorio',nome:'Brinco brilhante',cor:'#e8f4ff',p:90},{id:'ac:oculos:2',t:'acessorio',nome:'Visor vermelho',cor:'#d3122b',p:110},{id:'ac:oculos:3',t:'acessorio',nome:'Armação dourada',cor:'#f2c14e',p:130},{id:'ac:pulseira:3',t:'acessorio',nome:'Bracelete dourado',cor:'#f2c14e',p:120}];
const Loja={d:null,ler(){return this.d||(this.d={tem:[],camisa:null,...Disco.ler('loja',{})})},grava(){Disco.gravar('loja',this.ler())},tem(id){return this.ler().tem.includes(id)||!LOJA.some(i=>i.id===id)}};

const fatorial=n=>n<2?1:n*fatorial(n-1);
function gols(l,r=Math.random){let p=Math.exp(-l),s=p,u=r(),k=0;while(u>s&&k<9){k++;p*=l/k;s+=p}return k}
function placar(fa,fb,neutro){const d=lim(fa-fb,-24,24);return[gols(1.24*Math.exp(d*.05+(neutro?0:.13))),gols(1.12*Math.exp(-d*.05-(neutro?0:.05)))]}
// turno e returno pelo método do círculo
function rodizio(ids){const L=[...ids],n=L.length,R=[];for(let r=0;r<n-1;r++){const j=[];for(let i=0;i<n/2;i++){const a=L[i],b=L[n-1-i];j.push((r+i)%2?[a,b]:[b,a])}R.push(j);L.splice(1,0,L.pop())}return[...R,...R.map(j=>j.map(([a,b])=>[b,a]))]}
const embaralha=(L,r=Math.random)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};

const Carreira_={
  d:null,_p:null,
  carrega(){if(!this.d)this.d=Disco.ler('carreira',null);if(this.d&&this.d.v!==2)this.d=null;return this.d},
  salva(){if(this.d)Disco.gravar('carreira',JSON.parse(JSON.stringify(this.d,(k,v)=>k==='vis'||k==='_e'?undefined:v)))},
  trava(id){return!Loja.tem(id)},
  // ---------- começo ----------
  nova(clube,pos){
    Craque.pos=pos;const base={vel:70,chu:62,pas:64,dri:67,def:46,fis:64,gol:10},aj={ATA:{chu:9,vel:3},PD:{vel:7,dri:6},PE:{vel:7,dri:6},MEI:{pas:8,dri:7},MC:{pas:9,def:8,fis:3},VOL:{def:19,pas:6,fis:6},ZAG:{def:25,fis:9,dri:-8,chu:-14},LD:{def:17,vel:7,chu:-10},LE:{def:17,vel:7,chu:-10}}[pos]||{};for(const k in base)Craque.atr[k]=base[k]+(aj[k]||0);Craque.idade=18;gravaCraque();const c=Clube(clube);
    this.d={v:2,ano:1,sem:1,dia:1,clube,div:{},prog:{},ponto:0,cond:1,moral:.65,din:40,caixa:caixaIni(c),con:{sal:12,ate:3},el:{},les:0,susp:0,est:{lug:0,ct:0,teto:c.teto,corte:c.corte},plano:null,nots:[],titulos:[],hist:[],tot:{j:0,g:0,a:0,n:0},fase_:[],prop:[],alvo:null};
    for(const k of Clubes)if(k.div!=='C')this.d.div[k.id]=k.div;this.temporada(true);this.nota(`${Craque.nome} assina com o ${c.nome} e começa como ${POS_NOME[pos].toLowerCase()}.`);this.salva();
  },
  temporada(prim){
    const d=this.d;d.sem=1;d.dia=1;d.ta={};d.jg={A:null,B:null};d.st={j:0,g:0,a:0,n:0};d.art={};for(const s of['A','B']){const ids=Object.keys(d.div).filter(i=>d.div[i]===s);d.jg[s]=rodizio(embaralha(ids));for(const i of ids)d.ta[i]=[0,0,0,0,0,0]} // jogos, v, e, d, gp, gc
    const f=i=>this.forca(i),A=Object.keys(d.div).filter(i=>d.div[i]==='A').sort((a,b)=>f(b)-f(a)),B=Object.keys(d.div).filter(i=>d.div[i]==='B').sort((a,b)=>f(b)-f(a)),copaB=B.slice(0,4);if(d.div[d.clube]==='B'&&!copaB.includes(d.clube))copaB[3]=d.clube;
    const cl=prim?A.slice(0,8):d.classif||A.slice(0,8);d.copas={N:{nome:'Copa Nacional',f:0,j:this.chave([...A,...copaB]),camp:null},C:{nome:'Taça Continental',f:0,j:this.chave([...cl,...Clubes.filter(c=>c.div==='C').map(c=>c.id)]),camp:null}};
    d.meta=this.metaDe();
  },
  chave(ids){const L=embaralha(ids),j=[];for(let i=0;i<L.length;i+=2)j.push([L[i],L[i+1]]);return j},
  metaDe(){const d=this.d,div=d.div[d.clube],L=Object.keys(d.div).filter(i=>d.div[i]===div).sort((a,b)=>this.forca(b)-this.forca(a)),p=L.indexOf(d.clube);return div==='B'?(p<5?{t:'Subir para a Série A',p:2}:{t:'Terminar entre os seis primeiros',p:6}):p<3?{t:'Brigar pelo título',p:2}:p<8?{t:'Vaga na Taça Continental',p:8}:{t:'Escapar do rebaixamento',p:10}},
  // ---------- clubes e elencos ----------
  elenco(id){const d=this.d;return d.el[id]||elenco(Clube(id))},
  mexe(id){const d=this.d;return d.el[id]||(d.el[id]=elenco(Clube(id)).map(({vis,...n})=>({...n,atr:{...n.atr}})))},
  forca(id){const c=Clube(id),e=this.elenco(id);let s=0;for(const n of escala(e,c.form).titulares)s+=n?n.geral:45;return s/11+(id===this.d.clube&&!this.d.les?this.pesoCraque():0)},
  pesoCraque(){return lim((this.geral()-Clube(this.d.clube).forca)*.12,-1,3)},
  geral(){return geralEm({atr:Craque.atr},Craque.pos)},
  apto(){return!this.d.les&&!this.d.susp},
  clubeDe(id){const c={...Clube(id)};if(id===this.d.clube){const e=this.d.est;Object.assign(c,{corte:e.corte,teto:e.teto,lugares:c.lugares+e.lug*6000})}return c},
  // ---------- calendário ----------
  jogoDoDia(sem=this.d.sem,dia=this.d.dia){
    const d=this.d;if(dia===6&&sem<=NRODADAS){const s=d.div[d.clube],j=d.jg[s][sem-1].find(j=>j.includes(d.clube));return j&&{comp:'L',nome:`Série ${s}, rodada ${sem}`,casa:j[0],fora:j[1]}}
    if(dia===2)for(const [k,S] of[['N',SEM_COPA],['C',SEM_CONT]])if(S[sem]!==undefined){const c=d.copas[k],j=c.f===S[sem]&&!c.camp&&c.j.find(j=>j.includes(d.clube));if(j)return{comp:k,nome:`${c.nome}, ${FASES[c.f].toLowerCase()}`,casa:j[0],fora:j[1],mata:true}}return null},
  proximo(){const d=this.d;for(let s=d.sem,k=d.dia;s<=NRODADAS;s++,k=0)for(;k<7;k++){const j=this.jogoDoDia(s,k);if(j)return{...j,sem:s,dia:k}}return null},
  data(sem,dia){const a=new Date(2026+this.d.ano,1,1+((8-new Date(2026+this.d.ano,1,1).getDay())%7));a.setDate(a.getDate()+(sem-1)*7+dia);return a},
  tipoDia(dia,sem=this.d.sem){return this.jogoDoDia(sem,dia)?'jogo':dia===0||dia===5?'folga':dia===6?'folga':'treino'},
  // ---------- treino e evolução ----------
  treina(k,mult=1){
    const d=this.d,r={k};if(k==='rec'){d.cond=Math.min(1,d.cond+.2);r.t='Condição física em '+Math.round(d.cond*100)+'%';}
    else{const a=Craque.atr[k],jov=Craque.idade<22?1.25:Craque.idade<27?1:Craque.idade<31?.7:.4,g=.34*mult*jov*lim(1.25-(a-50)/44,.1,1.2)*(1+d.est.ct*.12)*(.55+.45*d.cond)*(.85+.3*d.moral);d.prog[k]=(d.prog[k]||0)+g;d.cond=Math.max(.05,d.cond-(k==='fis'||k==='vel'?.085:.055));r.g=g;if(d.prog[k]>=1){d.prog[k]-=1;if(Craque.atr[k]<97){Craque.atr[k]++;r.subiu=true;gravaCraque()}}
      r.t=r.subiu?`${ATR_NOME[k]} subiu para ${Craque.atr[k]}`:`${ATR_NOME[k]}: ${Math.round(d.prog[k]*100)}% do próximo ponto`;if(d.cond<.4&&Math.random()<(.42-d.cond)*.5){d.les=7+Math.random()*12|0;r.les=d.les;r.t=`Lesão muscular: ${d.les} dias fora`;this.nota(r.t+'.')}}
    d.ult=r;return r},
  custoPonto(k){const a=Craque.atr[k];return a>=94?5:a>=89?3:a>=80?2:1},
  gasta(k){const d=this.d,c=this.custoPonto(k);if(d.ponto<c||Craque.atr[k]>=97)return false;d.ponto-=c;Craque.atr[k]++;gravaCraque();this.salva();return true},
  // passa um dia; devolve o que aconteceu
  passaDia(treino){
    const d=this.d,t=this.tipoDia(d.dia);let r=null;if(t==='treino'&&treino){if(d.les)r={t:`Em recuperação: volta em ${d.les} dias`};else r=this.treina(treino)}else if(t==='folga')d.cond=Math.min(1,d.cond+.13);
    if(d.les){d.les--;d.cond=Math.min(1,d.cond+.03);if(!d.les)this.nota('Liberado pelos médicos para jogar.')}d.cond=Math.min(1,d.cond+.03);
    if(d.dia===2)this.rodadaCopa(null);if(d.dia===6)this.fechaRodada(null);d.dia++;if(d.dia>6){d.dia=0;d.sem++;this.viradaSemana()}return r},
  viradaSemana(){
    const d=this.d,c=Clube(d.clube);d.din+=d.con.sal;const folha=this.elenco(d.clube).reduce((s,n)=>s+n.sal,0);d.caixa=Math.max(0,d.caixa+5e5+c.forca*1e4-folha);for(const n of d.el[d.clube]||[]){if(n.les)n.les=Math.max(0,n.les-7);n.susp=0}
    if(JANELA(d.sem)&&Math.random()<.34+.3*d.moral)this.criaProposta();d.prop=d.prop.filter(p=>p.sem>=d.sem-2&&JANELA(d.sem));if(d.sem>NRODADAS)d.fim=true},
  // ---------- resultados ----------
  soma(a,b,ga,gb){const T=this.d.ta,A=T[a],B=T[b];if(!A||!B)return;A[0]++;B[0]++;A[4]+=ga;A[5]+=gb;B[4]+=gb;B[5]+=ga;if(ga>gb){A[1]++;B[3]++}else if(ga<gb){B[1]++;A[3]++}else{A[2]++;B[2]++}},
  artilharia(id,g){const d=this.d;if(!g)return;const L=this.elenco(id).filter(n=>n.pos!=='GOL');for(let i=0;i<g;i++){const p=L.map(n=>Math.pow(Math.max(1,n.atr.chu-40),2.4)*({ATA:3,PD:1.8,PE:1.8,MEI:1.5,MC:.7,VOL:.35}[n.pos]||.2));let u=Math.random()*p.reduce((a,b)=>a+b,0),k=0;while(u>p[k]&&k<L.length-1)u-=p[k++];const q=L[k].nome+'|'+id;d.art[q]=(d.art[q]||0)+1}},
  tabela(s){const T=this.d.ta;return Object.keys(T).filter(i=>this.d.div[i]===s).map(id=>{const[j,v,e,r,gp,gc]=T[id];return{id,j,v,e,d:r,gp,gc,sg:gp-gc,p:v*3+e}}).sort((a,b)=>b.p-a.p||b.v-a.v||b.sg-a.sg||b.gp-a.gp||(a.id<b.id?-1:1))},
  posicao(id=this.d.clube){return this.tabela(this.d.div[id]).findIndex(t=>t.id===id)+1},
  // fecha a rodada da liga; m = resultado do jogo do usuário [golsCasa, golsFora]
  fechaRodada(m){
    const d=this.d;if(d.sem>NRODADAS||d.fech===d.ano*100+d.sem)return;d.fech=d.ano*100+d.sem;for(const s of['A','B'])for(const [a,b] of d.jg[s][d.sem-1]){const meu=a===d.clube||b===d.clube,r=meu&&m?m:placar(this.forca(a),this.forca(b)),eu=meu&&!m?this.simula(r,a):null;if(meu&&!m)this.registra({comp:'L',nome:`Série ${s}, rodada ${d.sem}`,casa:a,fora:b},r,null,eu);this.soma(a,b,r[0],r[1]);if(s!==d.div[d.clube])continue;
      // na partida jogada valem os autores de verdade; na simulada, os gols do craque já foram contados em registra
      if(meu&&m){for(const [q,n] of m.art||[])d.art[q]=(d.art[q]||0)+n}else{const g=eu?eu.g:0;this.artilharia(a,r[0]-(a===d.clube?g:0));this.artilharia(b,r[1]-(b===d.clube?g:0))}}},
  rodadaCopa(m){
    const d=this.d;for(const [k,S] of[['N',SEM_COPA],['C',SEM_CONT]]){const c=d.copas[k];if(S[d.sem]===undefined||c.f!==S[d.sem]||c.camp)continue;const vivos=[],placs=[];for(const [a,b] of c.j){const meu=a===d.clube||b===d.clube;let r=meu&&m?m.g:placar(this.forca(a),this.forca(b),c.f===3),pn=meu&&m?m.pen:null;if(r[0]===r[1]&&!pn){const q=Math.random()<.5;pn=q?[5,4]:[3,4]}if(meu&&!m)this.registra({comp:k,nome:`${c.nome}, ${FASES[c.f].toLowerCase()}`,casa:a,fora:b,mata:true},r,pn,this.simula(r,a));vivos.push(r[0]>r[1]||r[0]===r[1]&&pn[0]>pn[1]?a:b);placs.push([a,b,...r,pn])}
      (c.hist||(c.hist=[])).push(placs);if(vivos.includes(d.clube))d.caixa+=[1,2,4,8][c.f]*1e6;if(c.f===3){c.camp=vivos[0];if(c.camp===d.clube){d.titulos.push([c.nome,d.ano]);d.din+=120;this.nota(`${Clube(d.clube).curto} é campeão da ${c.nome}!`)}else this.nota(`${Clube(c.camp).nome} conquista a ${c.nome}.`)}else{c.f++;c.j=this.chave(vivos)}}},
  // desempenho do craque num jogo simulado
  simula(r,casa){const d=this.d;if(!this.apto())return null;const meu=casa===d.clube?r[0]:r[1],deles=casa===d.clube?r[1]:r[0],q=this.geral(),pc={ATA:.42,PD:.27,PE:.27,MEI:.24,MC:.14,VOL:.07,ZAG:.05,LD:.05,LE:.05}[Craque.pos]||.1;let g=0,a=0;for(let i=0;i<meu;i++){const u=Math.random();if(u<pc*(q/76))g++;else if(u<pc+.22)a++}return{g,a,nota:lim(6.1+(q-Clube(d.clube).forca)*.03+(meu-deles)*.3+g*1.05+a*.6+(Math.random()-.5)*1.1,4,10),sim:true}},
  // guarda o resultado e aplica bilheteria, moral, evolução, bônus
  registra(j,r,pen,eu){
    const d=this.d,casa=j.casa===d.clube,m=casa?r[0]:r[1],o=casa?r[1]:r[0],adv=casa?j.fora:j.casa,v=m>o||m===o&&pen&&(casa?pen[0]>pen[1]:pen[1]>pen[0]),e=m===o&&!pen,c=this.clubeDe(d.clube);let bil=0;if(casa){bil=Math.round(c.lugares*(.62+.36*d.moral)*42/1e4)*1e4;d.caixa+=bil}d.moral=lim(d.moral+(v?.06:e?0:-.06),.1,1);if(d.susp)d.susp=0;
    const R={sem:d.sem,dia:d.dia,comp:j.comp,nome:j.nome,casa:j.casa,fora:j.fora,g:r,pen,v,e,bil};if(eu){const n=Math.round(eu.nota*10)/10,p=(n>=9?3:n>=8?2:n>=7?1:0);Object.assign(R,{eu:{g:eu.g,a:eu.a,n},pe:p});d.ponto+=p;for(const T of[d.st,d.tot]){T.j++;T.g+=eu.g;T.a+=eu.a;T.n+=n}if(j.comp==='L'&&eu.g){const q=Craque.nome+'|'+d.clube;d.art[q]=(d.art[q]||0)+eu.g}const bon=eu.g*8+eu.a*4+(v?6:0);d.din+=bon;R.bon=bon;d.cond=Math.max(.08,d.cond-(eu.sim?.17:.2));d.fase_=[n,...d.fase_].slice(0,5);if(eu.am)d.am=(d.am||0)+1;if(eu.ex||d.am>=3){d.susp=1;d.am=0;R.susp=true}}
    d.hist.unshift(R);d.hist.length=Math.min(d.hist.length,40);const G=`${Clube(j.casa).curto} ${r[0]} a ${r[1]} ${Clube(j.fora).curto}`;this.nota(eu&&eu.g>2?`${Craque.nome} marca ${eu.g} vezes: ${G}.`:eu&&eu.g?`${G}, com ${eu.g>1?eu.g+' gols':'gol'} de ${Craque.apelido}.`:`${G}.`);return R},
  nota(t){const d=this.d;d.nots.unshift([d.sem,d.dia,t]);d.nots.length=Math.min(d.nots.length,14)},
  // ---------- fim de temporada ----------
  encerra(){
    const d=this.d,A=this.tabela('A'),B=this.tabela('B'),div=d.div[d.clube],pos=this.posicao(),R={ano:d.ano,div,pos,campeao:A[0].id,st:{...d.st},art:Object.entries(d.art).sort((a,b)=>b[1]-a[1]).slice(0,5),meta:d.meta,ok:pos<=d.meta.p,sobe:B.slice(0,2).map(t=>t.id),cai:A.slice(-2).map(t=>t.id),copas:Object.values(d.copas).map(c=>[c.nome,c.camp])};
    if(pos===1){d.titulos.push([`Série ${div}`,d.ano]);d.din+=div==='A'?200:100}d.caixa+=(div==='A'?26-pos*1.7:10-pos*.6)*1e6;d.din+=R.ok?80:0;d.moral=lim(d.moral+(R.ok?.15:-.15),.2,1);for(const i of R.sobe)d.div[i]='A';for(const i of R.cai)d.div[i]='B';d.classif=[...A.filter(t=>!R.cai.includes(t.id)).slice(0,6).map(t=>t.id),...R.sobe];for(const [,c] of R.copas)if(c&&d.div[c]&&!d.classif.includes(c))d.classif[7]=c;d.classif=[...new Set(d.classif)];for(const t of A)if(d.classif.length<8&&!d.classif.includes(t.id))d.classif.push(t.id);d.classif.length=8;return R},
  novaTemporada(){
    const d=this.d;d.ano++;Craque.idade++;gravaCraque();d.fim=false;d.res=null;const L=this.mexe(d.clube);for(const n of L){n.idade++;const s=n.idade<24?Math.random()*3.2:n.idade<30?Math.random()*1.4-.4:-Math.random()*2.6;for(const k in n.atr)if(k!=='gol'||n.pos==='GOL')n.atr[k]=Math.round(lim(n.atr[k]+s*(.5+Math.random()),20,96));n.geral=geralEm(n,n.pos);n.valor=valorDe(n);n.les=0}
    for(let i=L.length-1;i>=0;i--)if(L[i].idade>35&&L.length>18){this.nota(L[i].nome+' se aposenta.');L.splice(i,1)}const r=semente(d.ano*977+Clube(d.clube).i);while(L.length<22){const f=['ZAG','MC','ATA','LD','PD','VOL','MEI'][r()*7|0],n=geraJogador(r,f,Clube(d.clube).forca-7,sorteiaNome(r,NOMES_.br),30+(r()*60|0));n.idade=17+(r()*2|0);n.id=d.clube+'b'+d.ano+L.length;n.clube=d.clube;n.base=true;L.push(n)}
    d.cond=1;d.les=d.susp=0;d.prop=[];this.temporada(false);if(d.con.ate<d.ano){d.con={sal:Math.round(d.con.sal*1.15),ate:d.ano+1};this.nota(`Contrato renovado até a temporada ${d.con.ate}, com 15% de aumento.`)}this.salva()},
  // ---------- mercado: propostas pelo craque ----------
  salarioJusto(c){return Math.max(8,Math.round(Math.pow(1.105,this.geral()-55)*7*(.7+(Clube(c).forca-60)/50)))},
  criaProposta(){const d=this.d,g=this.geral(),fm=d.fase_.length?d.fase_.reduce((a,b)=>a+b,0)/d.fase_.length:6.5,q=g+(fm-6.5)*3,L=Clubes.filter(c=>c.id!==d.clube&&!d.prop.some(p=>p.c===c.id)&&c.forca<=q+7&&c.forca>=q-9&&(d.div[c.id]||c.div==='C'));const c=L[Math.random()*L.length|0];if(!c)return null;const s=Math.round(this.salarioJusto(c.id)*(.9+Math.random()*.35)),p={c:c.id,sal:s,luva:Math.round(s*(2+Math.random()*4)),anos:2+(Math.random()*3|0),sem:d.sem,paciencia:3};d.prop.push(p);this.nota(`${c.nome} faz proposta por ${Craque.apelido}.`);return p},
  // contraproposta: devolve 'sim', 'nao' ou 'saiu'
  negocia(p,sal,luva){const lim_=this.salarioJusto(p.c)*(1.22+Math.max(0,(this.geral()-Clube(p.c).forca))*.03),peso=sal/lim_+luva/(lim_*9);if(peso<=1.02||sal<=p.sal&&luva<=p.luva){p.sal=sal;p.luva=luva;return'sim'}p.paciencia--;if(p.paciencia<=0){this.d.prop=this.d.prop.filter(x=>x!==p);return'saiu'}p.sal=Math.round(lerp(p.sal,Math.min(sal,lim_),.55));p.luva=Math.round(lerp(p.luva,Math.min(luva,lim_*4),.5));return'nao'},
  transfere(p){const d=this.d,de=d.clube,c=Clube(p.c);if(!d.div[p.c])return this.exterior(p);d.clube=p.c;d.din+=p.luva;d.con={sal:p.sal,ate:d.ano+p.anos-1};d.prop=[];d.moral=.7;d.est={lug:0,ct:0,teto:c.teto,corte:c.corte};d.caixa=caixaIni(c);d.plano=null;d.meta=this.metaDe();this.nota(`${Craque.nome} troca o ${Clube(de).curto} pelo ${c.nome}.`);Conf.time=p.c;gravaConf();this.salva()},
  // clube do exterior entra na Série A no lugar do último colocado, para manter o calendário inteiro
  exterior(p){const d=this.d,u=this.tabela('A').slice(-1)[0].id,alvo=u===d.clube?this.tabela('A').slice(-2)[0].id:u,troca=x=>x===alvo?p.c:x;d.div[p.c]='A';delete d.div[alvo];d.ta[p.c]=d.ta[alvo];delete d.ta[alvo];d.jg.A=d.jg.A.map(r=>r.map(j=>j.map(troca)));for(const k of['N','C']){const C=d.copas[k];if(!C.j.flat().includes(p.c))C.j=C.j.map(j=>j.map(troca))}this.nota(`${Clube(p.c).nome} é convidado para a Série A.`);this.transfere(p)},
  // ---------- mercado: contratar e vender ----------
  mercado(f){const d=this.d;if(d.mk&&d.mk.sem===d.sem&&d.mk.ano===d.ano&&!f?.novo)return d.mk.l;const r=semente(d.ano*1000+d.sem*7+(f?.novo||0)),L=[];const ids=Object.keys(d.div).concat(Clubes.filter(c=>c.div==='C'&&!d.div[c.id]).map(c=>c.id)).filter(i=>i!==d.clube),fo=Clube(d.clube).forca;for(let k=0;k<400&&L.length<18;k++){const c=ids[r()*ids.length|0],e=this.elenco(c),n=e[r()*e.length|0];if(!n||L.some(x=>x.id===n.id)||n.geral<fo-9||n.geral>fo+9)continue;L.push({c,id:n.id,q:.94+r()*.42,pac:3})}d.mk={sem:d.sem,ano:d.ano,l:L};return L},
  acha(x){return this.elenco(x.c).find(n=>n.id===x.id)},
  // oferta por um jogador: 'sim', {pede} ou 'saiu'
  oferta(x,v){const d=this.d,n=this.acha(x);if(!n||x.pac<=0)return'saiu';const min=n.valor*x.q;if(v>=min*.985){if(v>d.caixa)return'caixa';const de=this.mexe(x.c),k=de.findIndex(m=>m.id===x.id),[m]=de.splice(k,1);if(de.length<18){const r=semente(d.sem*31+Clube(x.c).i),s=geraJogador(r,m.pos,Clube(x.c).forca-4,sorteiaNome(r,NOMES_.br),40+(r()*50|0));s.id=x.c+'s'+d.ano+d.sem+de.length;s.clube=x.c;de.push(s)}const eu=this.mexe(d.clube),usa=new Set(eu.map(q=>q.num).concat(Craque.num));let num=m.num;while(usa.has(num))num=num%98+1;m.num=num;m.clube=d.clube;eu.push(m);d.caixa-=v;d.mk.l=d.mk.l.filter(y=>y!==x);this.nota(`${Clube(d.clube).curto} contrata ${m.nome} por ${dinheiro(v)}.`);this.salva();return'sim'}x.pac--;if(x.pac<=0||v<min*.62){x.pac=0;return'saiu'}return{pede:Math.round(Math.max(min*1.02,lerp(min*1.12,v,.3))/1e5)*1e5}},
  propostasVenda(n){const r=Math.random,k=1+(r()*3|0);return embaralha(Clubes.filter(c=>c.id!==this.d.clube&&Math.abs(c.forca-n.geral)<12)).slice(0,k).map(c=>({c:c.id,v:Math.round(n.valor*(.78+r()*.42)/1e5)*1e5})).sort((a,b)=>b.v-a.v)},
  vende(n,p){const d=this.d,L=this.mexe(d.clube),k=L.findIndex(m=>m.id===n.id);if(k<0||L.length<=18)return false;const [m]=L.splice(k,1);m.clube=p.c;this.mexe(p.c).push(m);d.caixa+=p.v;this.nota(`${m.nome} é vendido ao ${Clube(p.c).curto} por ${dinheiro(p.v)}.`);this.salva();return true},
  // ---------- estádio ----------
  OBRAS:{lug:{nome:'Ampliar a arquibancada',max:5,c:[8,14,22,34,50],e:'Mais 6 mil lugares e mais bilheteria'},ct:{nome:'Centro de treinamento',max:5,c:[6,11,18,28,42],e:'Cada nível faz o treino render 12% a mais'}},
  obra(k){const d=this.d,o=this.OBRAS[k],n=d.est[k],c=o.c[n]*1e6;if(n>=o.max||d.caixa<c)return false;d.caixa-=c;d.est[k]++;this.nota(`Obra pronta: ${o.nome.toLowerCase()}, nível ${d.est[k]}.`);this.salva();return true}
};
