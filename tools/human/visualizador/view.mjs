import {createRequire} from 'module';const require=createRequire(import.meta.url);
const {chromium}=require('playwright');import http from 'http';import fs from 'fs';import path from 'path';
const [,,root,out]=process.argv;const M=JSON.parse(fs.readFileSync(root+'/model.json'));
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':p.endsWith('.png')?'image/png':'application/octet-stream'});s.end(d)})}).listen(0);
const port=srv.address().port;const cols=M.cols||M.views.length;const W=(M.w||480)*cols,H=(M.h||640)*Math.ceil(M.views.length/cols);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});
await p.goto(`http://localhost:${port}/view.html`);await p.waitForFunction('window.__ready',null,{timeout:60000});
await p.screenshot({path:out});await b.close();srv.close();
