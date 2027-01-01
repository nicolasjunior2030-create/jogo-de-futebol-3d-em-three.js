// Visualizador: liga as camadas do jogo uma a uma, na ordem em que foram construídas.
const CAMADAS=[['Campo e estádio','Grama em lâminas instanciadas, linhas oficiais, gols com rede, arquibancada em anel, teto fechado e letreiros.'],['Personagem','44 mil triângulos, 16 articulações, rosto esculpido, pele com poros e suor, cabelo fio a fio.'],['Uniforme','Tecido simulado que balança na corrida, cores do time, escudo, nome e número.'],['Iluminação e chuva','Refletores, luz de área, sombras suaves, luz rebatida do gramado, feixes na névoa e piso molhado.'],['Câmera e efeitos','Foco curto com bokeh, bloom, cor de transmissão, grão de filme e borrão na bola.'],['Multidão','Trinta e cinco mil torcedores nas cores dos clubes, com bandeiras e celulares.'],['Partida','Física da bola, passes, chutes, dribles, defesas e regras, onze contra onze.']];
function aplicaCamada(n,op={}){
  const J=Jogo,t=!n,c=Clube(Conf.time),kit=kitsDe(c)[0];if(J.demo&&n!==7){J.demo=false;J.P=null;J.estado='menu';J.cam.cena=null;J.palco.esconde();J._m=null}
  if(!t){J._cen='camada';J.cenario({clube:c,visita:Clubes.find(k=>k.id!==c.id&&difCor(k.c1,c.c1)>.45),hora:'noite',chuva:n>=4&&!!op.chuva,teto:'fechado',ja:true});if(n!==7){J.modelo(c,n===2?{...kit,num:kit.camisa,camisa2:'#ffffff'}:kit);if(n===2){TEX.frente.g.clearRect(0,0,1024,1024);TEX.frente.needsUpdate=true}}}
  J.tor.g.visible=t||n>=6;J.luz.feixes.visible=J.luz.halos.visible=t||n>=4;for(const a of J.luz.areas)a.visible=(t||n>=4)&&Q.area&&J.luz.hora!=='dia';J.semFx=!t&&n<5;J.palco.semPano=n===2;
  if(n===7&&!J.demo){const f=Clubes.find(k=>k.id!==c.id&&difCor(k.c1,c.c1)>.45);J.novaPartida({casa:c,fora:f,humano:-1,hora:'noite',chuva:!!op.chuva,teto:'fechado',semAbertura:true,demo:true,dif:2,dur:4});J.demo=true}
}
function telaCamadas(op){
  const n=op.n||1,vai=o=>{op.fica=true;Tela.redesenha({...o,fica:false})};aplicaCamada(n,op);const vis=n===1?'estadio':op.foco||(n===2?'rosto':'corpo');
  return{titulo:'Camada por camada',foco:vis,sair:()=>{if(!op.fica){Jogo.corre=0;aplicaCamada(0)}},corpo:[el('p',{cls:'obs'},'Cada camada funciona sozinha e a seguinte se soma a ela. Toque em uma para ver o jogo até aquele ponto.'),
    el('div',{cls:'lista cam'},CAMADAS.map(([t,d],i)=>el('button',{type:'button','aria-pressed':String(i+1===n),cls:i+1===n?'sel':i+1<n?'on':'','data-foco':i+1===n?'1':null,onclick:()=>{Som.ui('ok');Jogo.corre=i===2?1.1:0;vai({n:i+1,foco:null})}},el('span',{cls:'num'},String(i+1)),el('span',{cls:'cresce'},el('b',{},t),el('small',{},d))))),
    n>1&&n<7?seg('Enquadramento',[['corpo','Corpo'],['rosto','Rosto'],['pes','Chuteira'],['longe','De longe']],vis,v=>{Jogo.foco=v}):null,n>=4?chave('Chuva',!!op.chuva,v=>vai({chuva:v})):null,n>1&&n<7?chave('Correndo',!!Jogo.corre,v=>{Jogo.corre=v?1.1:0}):null],
    rodape:[bt('Anterior',()=>{Jogo.corre=0;vai({n:n-1,foco:null})},'s',{disabled:n<2}),bt('Próxima camada',()=>{Jogo.corre=n===2?1.1:0;vai({n:n+1,foco:null})},'p',{disabled:n>6})]};
}
