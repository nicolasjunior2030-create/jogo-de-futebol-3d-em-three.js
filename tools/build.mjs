// junta src/*.js, estilo, recursos e a Three.js em um único index.html
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {build} from 'esbuild';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',ler=f=>fs.readFileSync(R+f,'utf8');
fs.mkdirSync(R+'dist',{recursive:true});
const v=R+'dist/vendor.js',lock=R+'node_modules/.package-lock.json';
if(!fs.existsSync(v)||fs.statSync(v).mtimeMs<Math.max(fs.statSync(R+'tools/vendor-entry.js').mtimeMs,fs.statSync(lock).mtimeMs))
  await build({entryPoints:[R+'tools/vendor-entry.js'],bundle:true,minify:true,format:'iife',globalName:'V',target:'es2022',legalComments:'none',outfile:v});
const js=fs.readdirSync(R+'src').filter(f=>f.endsWith('.js')).sort();
const codigo=js.map(f=>`\n/* ───────── ${f} ───────── */\n`+ler('src/'+f)).join('');
if(/<\/script/i.test(codigo))throw Error('o código não pode conter o fechamento da tag script');
const rec=fs.readdirSync(R+'assets').sort().map(f=>`<script type="text/plain" id="r-${f}">${fs.readFileSync(R+'assets/'+f).toString('base64')}</script>`).join('\n');
let h=ler('src/pagina.html');const por=(k,t)=>{if(!h.includes(k))throw Error('falta '+k);h=h.replace(k,()=>t)};
por('/*ESTILO*/',ler('src/estilo.css'));por('/*VENDOR*/',fs.readFileSync(v,'utf8').replace(/<\/script/gi,'<\\/script'));por('<!--RECURSOS-->',rec);por('/*CODIGO*/',codigo);
fs.writeFileSync(R+'index.html',h);console.log('index.html',(h.length/1048576).toFixed(2),'MB;',js.length,'módulos,',codigo.split('\n').length,'linhas');
