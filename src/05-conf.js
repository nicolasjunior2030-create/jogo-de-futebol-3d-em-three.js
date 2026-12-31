// Preferências do jogador, gravadas no navegador.
const CONF_PADRAO={qual:'auto',hora:'noite',chuva:'seco',teto:'clube',cam:'cine',alt:1,zoom:1,dif:1,dur:3,troca:true,marc:true,radar:true,indic:true,grao:1,bokeh:1,borrao:1,cor:1,bloom:1,vol:.8,volT:.8,volE:.9,volM:.45,voz:false,vib:true,dicas:true,time:'RUB',teclas:null};
const Conf={...CONF_PADRAO,...Disco.ler('conf',{})};
const gravaConf=()=>Disco.gravar('conf',Conf);
// o craque criado na personalização
const CRAQUE_PADRAO={nome:'Rafa Moura',apelido:'Rafa',num:10,pos:'ATA',pe:'D',alt:1,idade:19,atr:{vel:82,chu:80,pas:76,dri:83,def:42,fis:70,gol:10},vis:{tom:.28,verm:.1,rosto:[.15,.35,0,.2],barba:.25,corte:3,corCab:1,sob:1,iris:'#2f1a0e',chuteira:'#ffd400',manga:false,ac:{brinco:0,oculos:0,pulseira:1,faixa:0}}};
const Craque=(()=>{const g=Disco.ler('craque',null),c=JSON.parse(JSON.stringify(CRAQUE_PADRAO));if(g){Object.assign(c,g);c.vis={...CRAQUE_PADRAO.vis,...g.vis,ac:{...CRAQUE_PADRAO.vis.ac,...(g.vis||{}).ac}};c.atr={...CRAQUE_PADRAO.atr,...g.atr}}return c})();
const gravaCraque=()=>Disco.gravar('craque',Craque);
