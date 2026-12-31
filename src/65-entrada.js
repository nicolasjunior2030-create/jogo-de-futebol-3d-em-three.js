// CAMADA 7g: entrada — teclado (com troca de teclas), controle e tela de toque.
const TECLAS_PADRAO={cima:['KeyW','ArrowUp'],baixo:['KeyS','ArrowDown'],esq:['KeyA','ArrowLeft'],dir:['KeyD','ArrowRight'],corre:['ShiftLeft','ShiftRight'],passe:['KeyJ','KeyZ'],chute:['KeyK','KeyX'],cruza:['KeyL','KeyC'],enfia:['KeyI','KeyV'],drible:['Space','KeyU'],troca:['KeyQ','Tab'],camera:['KeyT',''],pausa:['Escape','KeyP']};
const ACAO_NOME={cima:'Para a frente',baixo:'Para trás',esq:'Para a esquerda',dir:'Para a direita',corre:'Correr',passe:'Passe / desarmar',chute:'Chute / carrinho',cruza:'Cruzar / segundo marcador',enfia:'Enfiar a bola / goleiro sai',drible:'Drible',troca:'Trocar jogador',camera:'Trocar câmera',pausa:'Pausar'};
const BOTOES={passe:[0],chute:[1],cruza:[2],enfia:[3],troca:[4],corre:[5,7],drible:[6,11],camera:[8],pausa:[9]};
const nomeTecla=c=>!c?'—':({Space:'Espaço',ShiftLeft:'Shift',ShiftRight:'Shift dir.',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Escape:'Esc',Tab:'Tab',Enter:'Enter',ControlLeft:'Ctrl',AltLeft:'Alt',Backspace:'Apagar',Comma:',',Period:'.',Semicolon:'Ç',Slash:';'})[c]||c.replace(/^Key|^Digit|^Numpad/,'');
const Entrada={
  press:new Set(),toque:{x:0,y:0,corre:false,bt:{}},antes:{},seg:{},ativo:false,ultimo:'teclado',ouvindo:null,aoSoltar:{},
  liga(){
    addEventListener('keydown',e=>{
      if(this.ouvindo){e.preventDefault();const f=this.ouvindo;this.ouvindo=null;f(e.code);return}
      const t=e.target;if(t&&(t.tagName==='INPUT'&&t.type!=='range'||t.tagName==='SELECT'||t.tagName==='TEXTAREA'))return;
      if(this.ativo&&this.acaoDe(e.code)){e.preventDefault()}if(!e.repeat)this.press.add(e.code);this.ultimo='teclado'});
    addEventListener('keyup',e=>this.press.delete(e.code));addEventListener('blur',()=>{this.press.clear();this.toque.bt={}});
  },
  mapa(){return Conf.teclas||TECLAS_PADRAO},
  acaoDe(c){const m=this.mapa();for(const a in m)if(m[a].includes(c))return a;return null},
  tecla(a){const m=this.mapa()[a]||TECLAS_PADRAO[a];return m.some(c=>c&&this.press.has(c))},
  rotulo(a){return this.ultimo==='controle'?({passe:'A',chute:'B',cruza:'X',enfia:'Y',drible:'LT',corre:'RT',troca:'LB',pausa:'Start',camera:'Select'})[a]||'':nomeTecla(this.mapa()[a]?.[0])},
  controle(){try{for(const g of navigator.getGamepads?.()||[])if(g&&g.connected&&g.buttons.length>8)return g}catch(e){}return null},
  // lê tudo e devolve {x,y,corre,ap,seg,sol}; x/y são relativos à câmera
  le(dt){
    let x=0,y=0,corre=this.tecla('corre')||this.toque.corre;if(this.tecla('dir'))x++;if(this.tecla('esq'))x--;if(this.tecla('cima'))y++;if(this.tecla('baixo'))y--;const g=this.controle();const bt=a=>!!g&&BOTOES[a].some(i=>g.buttons[i]?.pressed);
    if(g){let gx=g.axes[0]||0,gy=-(g.axes[1]||0);const m=Math.hypot(gx,gy);if(m>.18){x=gx;y=gy;this.ultimo='controle'}else{const q=i=>g.buttons[i]?.pressed;if(q(15))x=1;if(q(14))x=-1;if(q(12))y=1;if(q(13))y=-1}if(bt('corre'))corre=true;if(g.buttons.some(b=>b.pressed))this.ultimo='controle'}
    if(Math.hypot(this.toque.x,this.toque.y)>.12){x=this.toque.x;y=this.toque.y;this.ultimo='toque'}
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const ap={},sol={},seg=this.seg;for(const a of['passe','chute','cruza','enfia','drible','troca','pausa','camera']){const d=this.tecla(a)||bt(a)||!!this.toque.bt[a];if(d&&!this.antes[a]){ap[a]=true;seg[a]=0}if(d)seg[a]=(seg[a]||0)+dt;else{if(this.antes[a])sol[a]=Math.max(.01,seg[a]||.01);seg[a]=0}this.antes[a]=d}
    return{x,y,corre,ap,seg:{...seg},sol};
  },
  limpa(){this.press.clear();this.toque.x=this.toque.y=0;this.toque.corre=false;this.toque.bt={};this.antes={};this.seg={}},
  vibra(f,ms){if(!Conf.vibra)return;try{const g=this.controle();if(g&&this.ultimo==='controle')g.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:f,weakMagnitude:f*.6});else if(this.ultimo==='toque')navigator.vibrate?.(ms*.4)}catch(e){}}
};
