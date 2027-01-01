// Atalhos, utilidades, configurações e leitura dos recursos embutidos.
const {THREE,TSL,bloom,ao,fxaa,smaa,RectAreaLightTexturesLib}=V;
const {Fn,If,Loop,Break,Discard,float,int,uint,bool,vec2,vec3,vec4,ivec2,mat3,uniform,uniformArray,attribute,varying,vertexStage,instanceIndex,vertexIndex,texture,textureLoad,uv,
  positionLocal,positionWorld,positionView,positionGeometry,normalLocal,normalView,normalWorld,normalGeometry,cameraPosition,transformNormalToView,faceDirection,
  mix,clamp,smoothstep,step,fract,floor,abs,sin,cos,atan,pow,exp,sqrt,length,normalize,dot,cross,reflect,min,max,mod,sign,select,fwidth,screenUV,screenCoordinate,screenSize,hash,
  pass,mrt,output,renderOutput,rtt,convertToTexture,luminance,fog,densityFogFactor,bumpMap}=TSL;
const sat=x=>clamp(x,0,1);
const PI=Math.PI,TAU=PI*2,lerp=(a,b,t)=>a+(b-a)*t,lim=(x,a,b)=>x<a?a:x>b?b:x,passo=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},amort=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
const angDif=(a,b)=>{let d=(b-a)%TAU;return d>PI?d-TAU:d<-PI?d+TAU:d};
function semente(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cor=(h)=>new THREE.Color(h),lin=h=>{const c=new THREE.Color(h);return vec3(c.r,c.g,c.b)};

// dimensões oficiais, em metros: x ao longo do campo, z na largura
const CAMPO={mx:52.5,mz:34,golZ:3.66,golY:2.44,golProf:2.1,area:16.5,areaZ:20.16,pequena:5.5,pequenaZ:9.16,penal:11,circ:9.15};

// ---------- níveis de qualidade ----------
const NIVEIS={
  baixa:{nome:'Baixa',escala:.8,grama:[14e3,8e3],sombra:1024,luzes2:false,ao:false,dof:0,bloom:1,aa:'fxaa',feixes:8,torcida:.45,chuva:1600,heroi:1,fios:2600,conchas:4,area:false,gi:0},
  media:{nome:'Média',escala:1,grama:[42e3,22e3],sombra:2048,luzes2:true,ao:false,dof:20,bloom:1,aa:'fxaa',feixes:14,torcida:.75,chuva:3600,heroi:1,fios:5200,conchas:6,area:false,gi:0},
  alta:{nome:'Alta',escala:1.25,grama:[84e3,42e3],sombra:2048,luzes2:true,ao:true,dof:36,bloom:1,aa:'fxaa',feixes:22,torcida:1,chuva:7000,heroi:1,fios:11000,conchas:9,area:true,gi:4},
  ultra:{nome:'Ultra',escala:1.5,grama:[150e3,70e3],sombra:4096,luzes2:true,ao:true,dof:52,bloom:1,aa:'smaa',feixes:28,torcida:1,chuva:12000,heroi:2,fios:18000,conchas:12,area:true,gi:2}};
let Q=NIVEIS.alta;

// ---------- gravação local (pode ser bloqueada pelo navegador) ----------
const Disco={mem:{},ler(k,p){try{const t=localStorage.getItem('nc.'+k);if(t)return JSON.parse(t)}catch(e){}return this.mem[k]??p},gravar(k,v){this.mem[k]=v;try{localStorage.setItem('nc.'+k,JSON.stringify(v));return true}catch(e){return false}},apagar(k){delete this.mem[k];try{localStorage.removeItem('nc.'+k)}catch(e){}},
  preso(){try{localStorage.setItem('nc.teste','1');localStorage.removeItem('nc.teste');return false}catch(e){return true}}};   // página sem permissão de guardar dados

// ---------- recursos embutidos ----------
const bytes=id=>{const t=atob(document.getElementById('r-'+id).textContent),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return b};
async function infla(id){const s=new Blob([bytes(id)]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer())}
const lerJson=id=>JSON.parse(new TextDecoder().decode(bytes(id)));
async function imagem(id,{srgb=false,repete=false,aniso=4}={}){
  const tipo=id.endsWith('png')?'image/png':'image/webp',bmp=await createImageBitmap(new Blob([bytes(id)],{type:tipo}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  return acabaTex(new THREE.Texture(bmp),{srgb,repete,aniso});
}
function acabaTex(t,{srgb=false,repete=false,aniso=4}={}){t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=aniso;if(repete)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t}
function telaTex(w,h,desenha,op={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');desenha(g,w,h);const t=acabaTex(new THREE.CanvasTexture(c),{srgb:true,...op});t.tela=c;t.g=g;return t}

// ruído que se repete sem emenda: R manchas largas, G fibras de grama vistas de cima, B grão fino, A manchas médias
function texturaRuido(n=512){
  const r=semente(7),d=new Uint8Array(n*n*4),grade=(m)=>{const g=new Float32Array(m*m);for(let i=0;i<g.length;i++)g[i]=r();return(x,y)=>{x=x/n*m;y=y/n*m;const a=x|0,b=y|0,u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),A=a%m,B=(a+1)%m,C=b%m*m,D=(b+1)%m*m;return lerp(lerp(g[A+C],g[B+C],s),lerp(g[A+D],g[B+D],s),t)}};
  const o=[4,8,16,32,64].map(grade),p=[16,32,64,128].map(grade),f=new Float32Array(n*n).fill(.32);
  for(let i=0;i<26000;i++){let x=r()*n,y=r()*n,a=r()*TAU,l=5+r()*9,b=.35+r()*.65;const dx=Math.cos(a),dy=Math.sin(a);for(let k=0;k<l;k++){const q=((y|0)&n-1)*n+((x|0)&n-1);f[q]=f[q]*.35+b*(.55+.45*k/l)*.65;x+=dx;y+=dy}}
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){let a=0,w=.5,b=0,v=.5;for(const g of o){a+=g(x,y)*w;w*=.5}for(const g of p){b+=g(x,y)*v;v*=.5}d[i*4]=lim(a/.97,0,1)*255;d[i*4+1]=lim(f[i],0,1)*255;d[i*4+2]=r()*255;d[i*4+3]=lim(b/.94,0,1)*255}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);return acabaTex(t,{repete:true,aniso:8});
}
const TEX={};
const U={t:uniform(0),molhado:uniform(0),chuva:uniform(0),noite:uniform(1),foco:uniform(new THREE.Vector3()),pix:uniform(.0012),corte:uniform(0),pisa:uniformArray(Array.from({length:8},()=>new THREE.Vector4(0,0,0,0)),'vec4')};
