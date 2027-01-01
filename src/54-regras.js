// CAMADA 7h: banco e prancheta — substituições, mudança de formação e o técnico adversário.
Object.assign(Partida.prototype,{
  // troca um jogador em campo por outro do banco (máximo de 5)
  substitui(j,n){
    const T=this.T[j.t],k=T.banco.indexOf(n);if(k<0||T.subs>=5||j.fora||j.expulso)return false;T.banco.splice(k,1);T.subs++;const m=Math.floor(this.tempoJogo)+1,sai=j.n;
    (T.sairam||(T.sairam=[])).push({n:sai,nota:j.nota,gols:j.gols,assis:j.assis,am:j.am,min:m});Object.assign(j,{n,A:n.atr,gas:1,teto:1,am:0,faltas:0,gols:0,assis:0,nota:6,entrou:m,assisDe:null});j.at.esc=n.alt||1;this.ev('subst',{t:j.t,j,sai,entra:n});return true;
  },
  // redistribui os jogadores nas vagas da nova formação, cada um na posição em que rende mais
  mudaForma(t,f){
    const T=this.T[t],F=FORMACOES[f];if(!F)return;T.form=f;const P=[];for(const j of T.j)if(j.i>0)for(let i=1;i<11;i++)P.push([notaPos(j.n,F[i][0])-(j.fora?40:0),j,i]);P.sort((a,b)=>b[0]-a[0]);const J=new Set(),V_=new Set();for(const [,j,i] of P){if(J.has(j)||V_.has(i))continue;J.add(j);V_.add(i);j.f=F[i]}
  },
  // decisões do técnico em bola parada: mexe no time cansado e muda a postura conforme o placar
  tecnico(t){
    const T=this.T[t],m=this.tempoJogo,dg=T.gols-this.T[1-t].gols;if(this.disputa||this.treino||t===this.humano&&this.soEu<0)return;
    T.c.mental=m>70&&dg<0||m>55&&dg<-1?1:m>80&&dg>0?-1:0;if(m<55||T.subs>=(m<65?1:m<75?3:5))return;
    const c=T.j.filter(j=>!j.fora&&!j.expulso&&j.i>0&&j.n.id!=='EU').sort((a,b)=>a.teto-b.teto)[0];if(!c||c.teto>.86)return;const r=T.banco.filter(n=>n.pos!=='GOL').map(n=>[notaPos(n,c.f[0]),n]).sort((a,b)=>b[0]-a[0])[0];if(r&&r[0]>notaPos(c.n,c.f[0])-9)this.substitui(c,r[1]);
  }
});
