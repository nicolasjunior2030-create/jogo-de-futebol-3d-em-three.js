// abre o jogo no Chromium e fotografa: node tools/foto.mjs saida.png [--gpu] [--hash x] [--w 960] [--h 540] [--js "código async"]
import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');
import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',A=process.argv.slice(2),op=(k,d)=>{const i=A.indexOf('--'+k);return i<0?d:A[i+1]};
const saida=A[0],gpu=A.includes('--gpu'),W=+op('w',960),H=+op('h',540),js=op('js',''),arq=op('arq',''),T=+op('t',150)*1000;
const args=gpu?['--enable-unsafe-webgpu','--enable-features=Vulkan','--use-webgpu-adapter=swiftshader','--use-vulkan=swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const srv=http.createServer((q,s)=>{const p=q.url==='/'?R+op('pag','index.html'):R+decodeURIComponent(q.url.split('?')[0]).slice(1);fs.readFile(p,(e,d)=>{s.writeHead(e?404:200,{'content-type':p.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});s.end(e?'':d)})}).listen(0);
const b=await chromium.launch({args:[...args,'--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+op('dpr',1),hasTouch:A.includes('--toque'),isMobile:A.includes('--toque')});const p=await ctx.newPage();
const log=[];p.on('pageerror',e=>log.push('ERRO '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | ')));p.on('console',m=>{if(['error','warning'].includes(m.type())||A.includes('--log'))log.push(m.type()+': '+m.text().split('\n').slice(0,3).join(' ').slice(0,+op('corte',260)))});
const t0=Date.now();await p.goto(`http://localhost:${srv.address().port}/`+(op('hash','')?'#'+op('hash',''):''));
let ok=1;try{await Promise.race([p.waitForFunction('window.NC&&(window.NC.pronto||window.NC.falha)',null,{timeout:T}),new Promise((_,r)=>p.once('pageerror',()=>setTimeout(r,800)))])}catch(e){ok=0;log.push('não ficou pronto em '+T/1000+'s')}
const t1=Date.now();let r;const codigo=arq?fs.readFileSync(arq,'utf8'):js;
if(ok&&codigo){try{r=await p.evaluate(`(async()=>{${codigo}})()`)}catch(e){log.push('ERRO no roteiro: '+e.message.split('\n').slice(0,3).join(' ').slice(0,500))}}
// espera a placa (ou o emulador) terminar o último quadro antes de fotografar
const assenta=()=>p.evaluate(`(async()=>{const b=window.NC&&NC.Jogo&&NC.Jogo.R&&NC.Jogo.R.backend;if(b){if(b.gl)b.gl.finish();else if(b.device)await b.device.queue.onSubmittedWorkDone()}if(window.qd)for(let i=0;i<2;i++){qd(1,.0005);if(b&&b.gl)b.gl.finish();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()`).catch(()=>{});
// fotos pedidas pelo roteiro: window.FOTOS=[[nome,código],...]
const F=ok?await p.evaluate('window.FOTOS||null'):null;
if(F)for(const [n,c] of F){try{await p.evaluate(`(async()=>{${c}})()`)}catch(e){log.push('ERRO em '+n+': '+e.message.split('\n').slice(0,2).join(' ').slice(0,300))}await assenta();try{await p.screenshot({path:saida.replace(/\.png$/,'-'+n+'.png'),timeout:+op('limite',45)*1000})}catch(e){log.push('foto '+n+' não saiu a tempo')}}
else try{await assenta();await p.screenshot({path:saida,timeout:+op('limite',45)*1000})}catch(e){log.push('foto não saiu a tempo')}
console.log(JSON.stringify({pronto:ok,carga:((t1-t0)/1000).toFixed(1)+'s',total:((Date.now()-t0)/1000).toFixed(1)+'s',backend:await p.evaluate('window.NC&&NC.backend'),r}));
if(log.length)console.log([...new Set(log)].slice(0,+op('linhas',8)).join('\n'));await b.close();srv.close();
