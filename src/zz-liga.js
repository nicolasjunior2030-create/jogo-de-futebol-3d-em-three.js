// última parte: liga o jogo quando a página estiver pronta
const _abre=d=>Jogo.inicia(d||{}).catch(e=>{NC.falha=e;console.error(e.stack||e);Carga.erro('Não foi possível abrir o jogo: '+e.message)});
{const h=window.claude&&window.claude.hot;if(h&&h.ready)h.ready(_abre);else _abre(h&&h.data)}
