import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';
await S.ready;const d=process.argv[2];const f32=n=>{const b=fs.readFileSync(d+n);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},u32=n=>{const b=fs.readFileSync(d+n);return new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const plan=JSON.parse(fs.readFileSync(d+'plan.json')),P=f32('pos.bin'),A=f32('attr.bin'),na=plan.nattr;
const wt=new Array(na).fill(0).map((_,i)=>i<3?.55:i<5?.25:.5);
for(const [k,t] of Object.entries(plan.steps)){let cur=u32('f_'+k+'.bin');
 for(let i=0;i<4;i++){let out=cur;const n=t[i];
  if(n===0&&i===0)out=new Uint32Array(0);
  else if(n===0)out=new Uint32Array(0);
  else if(n*3<cur.length){const flags=k==='boots'||k==='eyes'?[]:[];const [r,e]=S.simplifyWithAttributes(cur,P,3,A,na,wt,null,n*3,1.0,flags);out=r;if(r.length>n*3*1.25){const [r2]=S.simplifySloppy?S.simplifySloppy(r,P,3,null,n*3,1.0):[r];if(i===3&&r2.length>90)out=r2}
   console.log(k,i,'alvo',n,'->',out.length/3,'erro',e.toFixed(4));}
  if(out.length)cur=out;
  fs.writeFileSync(d+`o_${k}_${i}.bin`,Buffer.from(new Uint32Array(out).buffer));}}
