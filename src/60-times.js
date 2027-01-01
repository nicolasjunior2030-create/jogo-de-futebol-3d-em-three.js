// CAMADA 8a: clubes, uniformes, elencos e atributos. Todos os clubes são fictícios e podem ser editados no jogo.
// [sigla, nome, curto, cidade, estádio, lugares, cor1, cor2, letra, padrão, calção, meia, forma, símbolo, patrocínio, força, formação, corte do gramado, estilo]
const _C=`RUB|Rubro Serrano|Rubro|Serra Alta|Arena da Serra|41200|#c40d1f|#ffffff|#ffffff|0|#f6f6f4|#c40d1f|0|1|KORVIX|79|4-3-3|0|Pressão alta
LIT|Atlético Litoral|Litoral|Santa Marina|Estádio do Farol|38600|#0f3fae|#ffffff|#ffffff|1|#ffffff|#0f3fae|1|3|MEGAVOLTZ|78|4-2-3-1|1|Posse de bola
MET|Metrópole FC|Metrópole|Nova Capital|Parque Metrópole|46800|#14151a|#d3122b|#ffffff|4|#14151a|#14151a|2|1|ZAPTRO|80|4-3-3|2|Jogo vertical
VAL|Vale Verde EC|Vale Verde|Vale Verde|Ninho do Vale|33500|#0b7a3b|#ffffff|#ffffff|0|#ffffff|#0b7a3b|3|0|LUMAR+|76|4-4-2|0|Contra-ataque
UPA|União Pampeana|Pampeana|Campo Largo do Sul|Estância Grande|29800|#ffffff|#17181d|#17181d|1|#17181d|#ffffff|0|3|TUPIX|74|4-4-2|1|Jogo físico
CER|Estrela do Cerrado|Cerrado|Chapada Nova|Arena Ipê|35400|#ffc91a|#12357a|#12357a|0|#12357a|#ffc91a|1|4|VOLTAGO|77|4-2-3-1|3|Posse de bola
GUA|Guará Imperial|Guará|Vila Imperial|Paço da Bola|27900|#5b1f8f|#ffffff|#ffffff|5|#ffffff|#5b1f8f|2|4|AURIVA|73|3-5-2|0|Pelas pontas
BAI|Baía Azul|Baía|São Brás da Baía|Arena Maré|36100|#58b4e6|#0b1f4b|#0b1f4b|2|#0b1f4b|#58b4e6|3|2|BRIZZA COLA|75|4-3-3|0|Drible e ginga
MOU|Minas Ouro|Minas|Ouro Velho|Mineirinho da Serra|31800|#f2b705|#15161b|#15161b|3|#15161b|#15161b|0|1|KORVIX|76|4-4-2|2|Contra-ataque
SER|Sertão Esporte|Sertão|Juazeiro Alto|Caldeirão|30200|#f26a1b|#ffffff|#ffffff|0|#ffffff|#f26a1b|1|4|TUPIX|72|5-3-2|1|Jogo físico
ILH|Ilha Bonita|Ilha|Ilha Bonita|Estádio da Ponta|22400|#12a7a0|#ffffff|#ffffff|6|#ffffff|#12a7a0|2|2|LUMAR+|71|4-3-3|0|Posse de bola
FAR|Farol da Barra|Farol|Barra Grande|Concha do Farol|28700|#ffffff|#c8102e|#c8102e|8|#ffffff|#c8102e|3|0|ZAPTRO|73|4-2-3-1|3|Pelas pontas
CAP|Capivaras FC|Capivaras|Lagoa Funda|Banhado|14800|#7a4a22|#f3e6c8|#f3e6c8|0|#f3e6c8|#7a4a22|1|4|VOLTAGO|68|4-4-2|0|Contra-ataque
RIB|Ribeira Alta|Ribeira|Ribeira Alta|Alto da Ribeira|16500|#d3122b|#14151a|#ffffff|2|#14151a|#d3122b|0|3|MEGAVOLTZ|69|4-3-3|1|Pressão alta
PLA|Planalto Central|Planalto|Planalto|Eixo Monumental FC|24100|#f5f6f8|#1b56c9|#1b56c9|9|#1b56c9|#f5f6f8|2|2|AURIVA|70|4-2-3-1|2|Posse de bola
ARA|Araucária Unida|Araucária|Pinhais do Sul|Pinheirão Velho|19300|#0f5132|#ffd21a|#ffd21a|0|#0f5132|#ffd21a|3|1|TUPIX|69|3-5-2|0|Jogo físico
CAI|Cais do Norte|Cais|Porto do Norte|Armazém 9|17700|#0b1f4b|#ffffff|#ffffff|4|#ffffff|#0b1f4b|1|0|BRIZZA COLA|67|4-4-2|0|Jogo vertical
ENG|Engenho Velho|Engenho|Engenho Velho|Moenda|12900|#6d1230|#ffffff|#ffffff|0|#ffffff|#6d1230|0|0|KORVIX|66|5-3-2|1|Contra-ataque
JAN|Jangada Clube|Jangada|Praia do Vento|Dunas|15600|#ffd21a|#0b7a3b|#0b7a3b|1|#0b7a3b|#ffd21a|2|2|LUMAR+|67|4-3-3|3|Drible e ginga
PIC|Pico do Sol|Pico|Alto do Sol|Mirante|11800|#ff7a1a|#0b1f4b|#0b1f4b|3|#0b1f4b|#ff7a1a|3|4|VOLTAGO|66|4-2-3-1|0|Pressão alta
LAG|Lagoa Grande|Lagoa|Lagoa Grande|Espelho d'Água|13400|#8fd0f0|#ffffff|#0b1f4b|1|#ffffff|#8fd0f0|1|2|AURIVA|65|4-4-2|0|Posse de bola
TRO|Tropeiros do Oeste|Tropeiros|Boca do Oeste|Rancho Fundo|12200|#3b2a1a|#e0b04a|#e0b04a|8|#3b2a1a|#e0b04a|0|1|ZAPTRO|65|4-4-2|2|Jogo físico
AUR|Aurora Marajoara|Aurora|Marajó Novo|Igarapé|18200|#f05a94|#14204a|#14204a|0|#14204a|#f05a94|2|4|TUPIX|68|4-3-3|1|Drible e ginga
SAL|Salinas Atlético|Salinas|Salinas do Mar|Branca de Sal|10900|#e9edf2|#6b7787|#14151a|7|#6b7787|#e9edf2|3|3|MEGAVOLTZ|64|3-5-2|0|Contra-ataque
PAU|Puerto Austral|Austral|Puerto Austral|El Muelle|52400|#1c2f6b|#ffd21a|#ffd21a|8|#1c2f6b|#1c2f6b|1|2|KORVIX|81|4-4-2|1|Jogo físico
RAM|Rambla Celeste|Rambla|Punta Clara|Rambla Vieja|34900|#7cc4ec|#14151a|#14151a|0|#14151a|#14151a|0|4|TUPIX|77|4-4-2|0|Contra-ataque
AND|Andes Rojo|Andes|Valle Nevado|Cordillera|31200|#b3131f|#1b56c9|#ffffff|3|#1b56c9|#b3131f|3|1|AURIVA|75|3-5-2|2|Pressão alta
TEJ|Tejo Alegre|Tejo|Ribatejo|Lezíria|43700|#0b7a3b|#ffffff|#ffffff|2|#14151a|#0b7a3b|0|2|ZAPTRO|80|4-3-3|1|Pelas pontas
COS|Costa Dorada CF|Dorada|Costa Dorada|Mirador del Mar|61500|#ffffff|#e0a42a|#14204a|0|#ffffff|#ffffff|1|4|MEGAVOLTZ|84|4-3-3|0|Posse de bola
NOR|Northbridge United|Northbridge|Northbridge|Foundry Lane|54300|#c8102e|#12357a|#ffffff|5|#ffffff|#12357a|2|0|VOLTAGO|83|4-2-3-1|1|Jogo vertical
VES|Vesuvio Calcio|Vesuvio|Torre Marina|Stadio del Golfo|45900|#17181d|#2f7de0|#ffffff|1|#17181d|#17181d|3|3|BRIZZA COLA|81|5-3-2|2|Contra-ataque
RHE|Rheinhafen 09|Rheinhafen|Rheinhafen|Hafenpark|57800|#f2d21a|#14151a|#14151a|9|#14151a|#f2d21a|0|3|LUMAR+|82|4-2-3-1|0|Pressão alta`;
const lumCor=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255},difCor=(a,b)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16);return Math.hypot((p>>16)-(q>>16),(p>>8&255)-(q>>8&255),(p&255)-(q&255))/441};
const LIGAS={A:'Série A',B:'Série B',C:'Continente'};
function kitsDe(c){ // titular e reserva; o reserva inverte as cores
  const claro=lumCor(c.c1)>.6,alt=claro?(lumCor(c.c2)<.5?c.c2:'#1b1d24'):(lumCor(c.c2)>.75?c.c2:'#f4f4f2'),letra=lumCor(alt)>.55?(claro?'#14151a':c.c1):'#ffffff';
  const esp=c.esp&&{...c.esp,gol:{camisa:'#7ed957',camisa2:'#16181d',pad:0,calcao:'#16181d',meia:'#7ed957',num:'#16181d'}};
  return[...(esp?[esp]:[]),{camisa:c.c1,camisa2:c.c2,pad:c.pad,calcao:c.calcao,meia:c.meia,num:c.num,gol:{camisa:difCor(c.c1,'#f2c418')<.35?'#19a7c9':'#f2c418',camisa2:'#16181d',pad:0,calcao:'#16181d',meia:'#16181d',num:'#16181d'}},
    {camisa:alt,camisa2:claro?c.c1:c.c1,pad:c.pad===0||c.pad===6?8:c.pad===1?0:0,calcao:alt,meia:alt,num:letra,gol:{camisa:'#7ed957',camisa2:'#16181d',pad:0,calcao:'#16181d',meia:'#7ed957',num:'#16181d'}}]}
const Clubes=_C.split('\n').map((l,i)=>{const a=l.split('|'),c={id:a[0],sigla:a[0],nome:a[1],curto:a[2],cidade:a[3],estadio:a[4],lugares:+a[5],c1:a[6],c2:a[7],num:a[8],pad:+a[9],calcao:a[10],meia:a[11],forma:+a[12],simb:+a[13],patro:a[14],forca:+a[15],form:a[16],corte:+a[17],estilo:a[18],div:i<12?'A':i<24?'B':'C',teto:i%4===1||i%7===3?'aberto':'fechado',i};return c});
const Clube=id=>Clubes.find(c=>c.id===id)||Clubes[0];
const marcaDe=c=>({c1:c.c1,c2:c.c2,num:c.num,sigla:c.sigla,forma:c.forma,simb:c.simb});
// edições feitas pelo jogador ficam gravadas à parte
const _ORIG=Object.fromEntries(Clubes.map(c=>[c.id,{...c}])),EDITAVEL=['nome','curto','sigla','cidade','estadio','c1','c2','num','pad','calcao','meia','forma','simb','patro','corte','teto'];
function aplicaEdicoes(){const e=Disco.ler('clubes',{});for(const id in e){const c=Clubes.find(c=>c.id===id);if(c)for(const k of EDITAVEL)if(e[id][k]!==undefined)c[k]=e[id][k]}}
function editaClube(id,m){const e=Disco.ler('clubes',{}),c=Clube(id);if(m===null){delete e[id];Object.assign(c,_ORIG[id])}else{e[id]={...e[id],...m};Object.assign(c,m)}Disco.gravar('clubes',e)}

// ---------- jogadores ----------
const NOMES_={br:['Rafael Moura','Tobias','Lucca Prado','Davi Sales','Enzo Teles','Hugo Bastos','Biel','Téo Amaral','Caíque','Juninho Serra','Renan Lobo','Wesley Pinto','Igor Vidal','Matheusinho','Ruan Cortês','Pedrinho','Alan Freitas','Diego Rocha','Nathan Gil','Vitinho','Everton Luz','Kauã Reis','Jonas','Marlon Dias','Otávio','Samuel Braga','Tiago Leme','Yan Barros','Zeca','Bruno Falcão','Cauê Lins','Danilo Porto','Edu Marins','Fábio Couto','Guga','Heitor Maia','Ítalo','Jefinho','Kelvin Assis','Leandrinho','Murilo Paz','Nando','Osvaldo Jr.','Patrick Melo','Quirino','Robson Vale','Sidnei','Tales Rios','Ubiratan','Valdo','Willian Cruz','Xandinho','Ygor Matos','Arthurzinho','Breno Sá','Cleiton','Dodô Farias','Elias','Foguinho','Gabriel Leal','Hernane','Israel Dutra','Joca','Kaio Nunes','Luan Castilho','Maicon Dorta','Neto Viana','Pablo Mattos','Ramon Pires','Sávio Luz','Tetê','Uélinton','Vander','Wallace Brito','Zé Roberto Neto','Anderson Lira','Baiano','Carlinhos Ouro','Dedé Nogueira','Emerson Tavares','Felipe Aranha','Geovani','Hélio Sampaio','Ivan Torres','Jacaré','Lelê','Marquinhos Dutra','Nilton','Orlando Paes','Paulinho Sena','Railan','Sandro Vilela','Tonhão','Vinícius Prata','Wendel Rosa','Adriano Mello','Beto Cascão','Chico Lemos','Darlan','Erick Fontes'],
  es:['Mateo Quiroga','Lautaro Vega','Tomás Ferreyra','Bruno Salcedo','Nicolás Paz','Facundo Lema','Santiago Rey','Emiliano Coria','Gastón Ruiz','Iker Solana','Álvaro Cid','Pau Ferrer','Sergio Lara','Rubén Ortega','Dani Moya','Unai Sáez','Marco Peña','Joel Navas','Hugo Bermejo','Adrián Costa','Kevin Rojas','Matías Olmos','Franco Bielik','Julián Torres','Renzo Ayala','Agustín Mier'],
  eu:['Jamie Holt','Callum Pryce','Owen Marsh','Theo Lang','Declan Frost','Harry Pell','Marco Belli','Luca Farina','Davide Conti','Nico Serra','Pietro Galli','Enzo Romano','Jonas Keller','Felix Brandt','Lukas Vogt','Timo Richter','Moritz Haas','Jan Becker','Tiago Vaz','Rui Lopes','Nuno Serrão','Diogo Paiva','Gonçalo Reis','Miguel Antunes','Ben Ashford','Kai Winter']};
const PESOS={GOL:{gol:.86,pas:.06,fis:.08},ZAG:{def:.58,fis:.22,pas:.1,vel:.1},LD:{def:.38,vel:.26,pas:.16,dri:.1,fis:.1},VOL:{def:.42,pas:.28,fis:.2,dri:.1},MC:{pas:.4,dri:.22,def:.18,fis:.1,chu:.1},MEI:{pas:.36,dri:.32,chu:.2,vel:.12},PD:{vel:.3,dri:.34,chu:.2,pas:.16},ATA:{chu:.46,vel:.22,dri:.18,fis:.14}};
const GRUPO={GOL:'GOL',ZAG:'ZAG',LD:'LD',LE:'LD',AD:'LD',AE:'LD',VOL:'VOL',MC:'MC',MEI:'MEI',MD:'PD',ME:'PD',PD:'PD',PE:'PD',ATA:'ATA'};
const POS_NOME={GOL:'Goleiro',ZAG:'Zagueiro',LD:'Lateral-direito',LE:'Lateral-esquerdo',AD:'Ala-direito',AE:'Ala-esquerdo',VOL:'Volante',MC:'Meio-campista',MEI:'Meia-atacante',MD:'Meia-direita',ME:'Meia-esquerda',PD:'Ponta-direita',PE:'Ponta-esquerda',ATA:'Centroavante'};
const ATR_NOME={vel:'Velocidade',chu:'Finalização',pas:'Passe',dri:'Drible',def:'Defesa',fis:'Físico',gol:'Goleiro'};
const geralEm=(n,pos)=>{const p=PESOS[GRUPO[pos]||'MC'];let s=0;for(const k in p)s+=n.atr[k]*p[k];return Math.round(s)};
function notaPos(n,pos){const g=geralEm(n,pos);if(n.pos===pos)return g;if(pos==='GOL'||n.pos==='GOL')return Math.min(g,28);const a=GRUPO[n.pos],b=GRUPO[pos];return g-(a===b?2:DEFENSORES.has(n.pos)===DEFENSORES.has(pos)?5:9)}
function geraJogador(r,pos,forca,nome,num){const P=PESOS[GRUPO[pos]],a={};for(const k of['vel','chu','pas','dri','def','fis'])a[k]=Math.round(lim(forca-19.5+r()*13+(P[k]?8+P[k]*24:0),30,97));a.gol=pos==='GOL'?Math.round(lim(forca+(r()-.5)*8,45,96)):Math.round(8+r()*14);if(pos==='GOL')for(const k of['chu','dri','def'])a[k]=Math.round(22+r()*20);
  const n={nome,num,pos,pe:['LE','PE','ME','AE'].includes(pos)?(r()<.8?'E':'D'):r()<.2?'E':'D',alt:pos==='GOL'||pos==='ZAG'?1.02+r()*.06:.96+r()*.09,idade:17+(r()*18|0),atr:a};n.geral=geralEm(n,pos);const cresc=n.idade<24?(24-n.idade)*1.1*r():0;n.pot=Math.min(97,Math.round(n.geral+cresc+r()*3));n.valor=valorDe(n);n.sal=Math.round(n.valor*.0045/500)*500+1500;return n}
const valorDe=n=>{const g=n.geral;return Math.max(5e4,Math.round(Math.pow(1.165,g-50)*9e4*(n.idade<24?1.35:n.idade>31?.45:n.idade>28?.8:1)*(1+Math.max(0,(n.pot||g)-g)*.04)/1e4)*1e4)};
// nomes: metade da lista pronta, metade combinação de nome e sobrenome; ninguém se repete entre os clubes
const _usados=new Set();function sorteiaNome(r,B){const pr=B.map(n=>n.split(' ')[0]),so=B.filter(n=>n.includes(' ')).map(n=>n.split(' ').slice(1).join(' '));for(let k=0;k<60;k++){const n=k<3&&r()<.45?B[r()*B.length|0]:pr[r()*pr.length|0]+' '+so[r()*so.length|0];if(!_usados.has(n)){_usados.add(n);return n}}return B[r()*B.length|0]}
const _elencos={},VAGAS=['GOL','GOL','ZAG','ZAG','ZAG','ZAG','LD','LD','LE','LE','VOL','VOL','MC','MC','MC','MEI','MEI','PD','PD','PE','PE','ATA','ATA','ATA'],CAMISAS={GOL:[1,12],ZAG:[3,4,14,15],LD:[2,22],LE:[6,16],VOL:[5,25],MC:[8,18,28],MEI:[10,20],PD:[7,17],PE:[11,21],ATA:[9,19,29]};
function elenco(c){
  if(_elencos[c.id])return _elencos[c.id];const r=semente(c.i*7919+31),B=c.div==='C'?(['PAU','RAM','AND','COS'].includes(c.id)?NOMES_.es:NOMES_.eu):NOMES_.br,cont={},L=[];
  for(const pos of VAGAS){const k=cont[pos]=(cont[pos]||0)+1;const nm=sorteiaNome(r,B),n=geraJogador(r,pos,c.forca-(k-1)*3.2+(r()-.5)*5,nm,CAMISAS[pos][k-1]||30+L.length);n.id=c.id+L.length;n.clube=c.id;L.push(n)}
  return _elencos[c.id]=L;
}
// melhor escalação para a formação; quem está machucado ou suspenso fica fora
function escala(L,form,fixo){const F=FORMACOES[form]||FORMACOES['4-3-3'],livres=L.filter(n=>!n.les&&!n.susp),T=[];F.forEach(([pos],i)=>{if(fixo&&i===fixo.i){T[i]=fixo.n;return}});const ordem=F.map((f,i)=>i).sort((a,b)=>(F[a][0]==='GOL'?-1:0)-(F[b][0]==='GOL'?-1:0));for(const i of ordem){if(T[i])continue;let m=null,s=-99;for(const n of livres){if(T.includes(n)||fixo&&n===fixo.n)continue;const v=notaPos(n,F[i][0])*(.8+.2*(n.cond??1));if(v>s){s=v;m=n}}T[i]=m}return{titulares:T,banco:livres.filter(n=>!T.includes(n)).sort((a,b)=>b.geral-a.geral).slice(0,9)}}
const sobrenome=n=>{const p=(n.nome||'').split(' ');return p.length>1&&!/^(Jr\.|Neto)$/.test(p[p.length-1])?p[p.length-1]:p[0]};
// objeto usado pela partida
function timeDeJogo(c,op={}){const L=op.elenco||elenco(c),form=op.form||c.form,e=op.titulares?{titulares:op.titulares,banco:op.banco||[]}:escala(L,form,op.fixo);const cap=e.titulares.filter(Boolean).slice(1).sort((a,b)=>b.idade+b.geral*.3-a.idade-a.geral*.3)[0],pr=n=>n&&Object.assign(Object.create(n),{apelido:n.apelido||sobrenome(n),capitao:n===cap,vis:n.vis||(n.vis=aparencia(n))});return{...c,marca:marcaDe(c),form,titulares:e.titulares.map(pr),banco:e.banco.map(pr),mental:op.mental||0}}
function escolheKits(a,b){const A=kitsDe(a),B=kitsDe(b);let k=A[0],q=B[0];if(difCor(k.camisa,q.camisa)<.42){q=B[1];if(difCor(k.camisa,q.camisa)<.36)q={camisa:lumCor(k.camisa)>.5?'#1b1d24':'#f4f4f2',camisa2:b.c1,pad:8,calcao:lumCor(k.camisa)>.5?'#1b1d24':'#f4f4f2',meia:lumCor(k.camisa)>.5?'#1b1d24':'#f4f4f2',num:lumCor(k.camisa)>.5?'#ffffff':'#14151a',gol:B[1].gol}}return[k,q]}
const forcaDe=(c,L)=>{const e=escala(L||elenco(c),c.form),m=(f)=>{const x=e.titulares.filter((n,i)=>f(FORMACOES[c.form][i][0]));return Math.round(x.reduce((s,n)=>s+n.geral,0)/Math.max(1,x.length))};return{ata:m(p=>['ATA','PD','PE'].includes(p)||p==='MEI'),mei:m(p=>['VOL','MC','MEI','MD','ME'].includes(p)),def:m(p=>DEFENSORES.has(p)),geral:Math.round(e.titulares.reduce((s,n)=>s+n.geral,0)/11)}};
for(const c of Clubes)elenco(c);
