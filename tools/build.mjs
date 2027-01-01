// junta src/*.js, estilo, recursos e a Three.js em um único index.html (--dev: Three.js legível, em dist/dev.html, para depurar)
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {spawnSync} from 'child_process';import {build} from 'esbuild';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',ler=f=>fs.readFileSync(R+f,'utf8');
fs.mkdirSync(R+'dist',{recursive:true});
const dev=process.argv.includes('--dev'),v=R+(dev?'dist/vendor-dev.js':'dist/vendor.js'),lock=R+'node_modules/.package-lock.json';
if(!fs.existsSync(v)||fs.statSync(v).mtimeMs<Math.max(fs.statSync(R+'tools/vendor-entry.js').mtimeMs,fs.statSync(lock).mtimeMs))
  await build({entryPoints:[R+'tools/vendor-entry.js'],bundle:true,minify:!dev,keepNames:dev,format:'iife',globalName:'V',target:'es2022',legalComments:'none',outfile:v});
const js=fs.readdirSync(R+'src').filter(f=>f.endsWith('.js')).sort();
const codigo=js.map(f=>`\n/* ───────── ${f} ───────── */\n`+ler('src/'+f)).join('');
// nomes repetidos entre arquivos e erros de sintaxe param a montagem aqui, e não no navegador
fs.writeFileSync(R+'dist/codigo.mjs',codigo);{const c=spawnSync(process.execPath,['--check',R+'dist/codigo.mjs'],{encoding:'utf8'});if(c.status){console.error(c.stderr.split('\n').slice(0,6).join('\n').slice(0,900));process.exit(1)}}
if(/<\/script/i.test(codigo))throw Error('o código não pode conter o fechamento da tag script');
const rec=fs.readdirSync(R+'assets').sort().map(f=>`<script type="text/plain" id="r-${f}">${fs.readFileSync(R+'assets/'+f).toString('base64')}</script>`).join('\n');
let h=ler('src/pagina.html');const por=(k,t)=>{if(!h.includes(k))throw Error('falta '+k);h=h.replace(k,()=>t)};
// os avisos de licença acompanham o arquivo final
por('/*ESTILO*/','/* Fontes Barlow e Barlow Condensed: '+ler('licencas/Barlow-OFL.txt').split('\n')[0]+', SIL Open Font License 1.1, https://openfontlicense.org */\n'+ler('src/estilo.css'));
por('/*VENDOR*/','/* three.js\n'+ler('licencas/three.js-MIT.txt').trim()+'\n*/\n'+fs.readFileSync(v,'utf8').replace(/<\/script/gi,'<\\/script'));por('<!--RECURSOS-->',rec);por('/*CODIGO*/',codigo);
const S=dev?'dist/dev.html':'index.html';fs.writeFileSync(R+S,h);console.log(S,(h.length/1048576).toFixed(2),'MB;',js.length,'módulos,',codigo.split('\n').length,'linhas');
