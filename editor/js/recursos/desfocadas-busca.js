// ===== procurar desfocadas (sob demanda): acha o rosto e mede o foco nele =====
(function(){
const say=t=>{$('#st').textContent=t};
window.FKN={pessoa:'Foco fora da pessoa',tremida:'Tremida',desfocada:'Desfocada'};
function sharpR(g,w,x0,y0,x1,y1){let lx=0,ax=0,cx=0,ly=0,ay=0,cy=0,n=0;const hx=new Uint32Array(256),hy=new Uint32Array(256);
for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*w+x;hx[Math.min(255,Math.abs(g[i+1]-g[i-1])|0)]++;hy[Math.min(255,Math.abs(g[i+w]-g[i-w])|0)]++;n++}
if(n<300)return null;const pct=(hh,q)=>{let k=Math.ceil(n*q),a=0;for(let v=0;v<256;v++){a+=hh[v];if(a>=k)return v}return 255};const tX=Math.max(8,pct(hx,.9)),tY=Math.max(8,pct(hy,.9));
for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*w+x,dx=Math.abs(g[i+1]-g[i-1]),dy=Math.abs(g[i+w]-g[i-w]);if(dx>tX){lx+=Math.abs(2*g[i]-g[i-1]-g[i+1]);ax+=dx;cx++}if(dy>tY){ly+=Math.abs(2*g[i]-g[i-w]-g[i+w]);ay+=dy;cy++}}
if(cx<20||cy<20)return null;const sx=lx/ax,sy=ly/ay;return{s:(sx+sy)*100,an:Math.max(sx,sy)/Math.max(.001,Math.min(sx,sy))}}
let loading=null;
function loadFA(){if(window.faceapi&&window.__faOk)return Promise.resolve(true);if(loading)return loading;
loading=new Promise(res=>{const s=document.createElement('script');s.src='vendor/face-api.js';s.onload=async()=>{try{await faceapi.nets.ssdMobilenetv1.loadFromUri('models');window.__faOk=1;res(true)}catch(_){res(false)}};s.onerror=()=>res(false);document.head.appendChild(s)});return loading}
async function check(p,fa){const b=await createImageBitmap(p.f);const W=b.width,H=b.height,s=Math.min(1,2000/Math.max(W,H)),w=Math.round(W*s),h=Math.round(H*s);
const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,w,h);b.close();
const d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);for(let i=0;i<w*h;i++)g[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;
const GX=w>=h?12:8,GY=w>=h?8:12,T=[];for(let ty=0;ty<GY;ty++)for(let tx=0;tx<GX;tx++){const r=sharpR(g,w,Math.max(1,tx*w/GX|0),Math.max(1,ty*h/GY|0),Math.min(w-1,(tx+1)*w/GX|0),Math.min(h-1,(ty+1)*h/GY|0));if(r)T.push(r)}
T.sort((a,b)=>b.s-a.s);const top=T.slice(0,3),best=top.length?top.reduce((a,t)=>a+t.s,0)/top.length:0,ban=top.length?top.reduce((a,t)=>a+t.an,0)/top.length:1;
let face=null;if(fa){try{const sc=Math.min(1,1024/Math.max(w,h)),c2=document.createElement('canvas');c2.width=Math.round(w*sc);c2.height=Math.round(h*sc);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);
const det=await faceapi.detectAllFaces(c2,new faceapi.SsdMobilenetv1Options({minConfidence:.35,maxResults:10}));
const L=det.map(dd=>{const bx=dd.box,k=1/sc,ex=.15,x0=Math.max(1,(bx.x-bx.width*ex)*k|0),y0=Math.max(1,(bx.y-bx.height*ex)*k|0),x1=Math.min(w-1,(bx.x+bx.width*(1+ex))*k|0),y1=Math.min(h-1,(bx.y+bx.height*(1+ex))*k|0);return{conf:dd.score,a:bx.width*bx.height,r:sharpR(g,w,x0,y0,x1,y1)}}).filter(f=>f.r);
const good=L.filter(f=>f.conf>=.6),pool=good.length?good:L;pool.sort((a,b)=>b.a-a.a);face=pool[0]||null}catch(_){face=null}}
const k=thr/100;let bad=false,kind='';
if(face){const fs=face.r.s;if(fs<62*k||fs<best*.45*k){bad=true;kind=fs<best*.45?'pessoa':face.r.an>=1.5?'tremida':'desfocada'}p.fsh=Math.round(fs)}
else{if(best<80*k){bad=true;kind=ban>=1.6?'tremida':'desfocada'}p.fsh=null}
p.fchk=1;p.fb=bad?1:0;p.fk=kind;p.fbest=Math.round(best)}
let busy=false;
async function scan(){if(busy)return;const L=P.filter(p=>!p.del&&!p.fchk);if(!L.length)return;busy=true;const fa=await loadFA();if(!fa)say('Detector de rostos indisponível; usando só a nitidez geral da foto.');
const t0=performance.now();for(let i=0;i<L.length;i++){say(`Procurando desfocadas ${i+1}/${L.length}…`);try{await check(L[i],fa)}catch(_){L[i].fchk=1;L[i].fb=0}if(i%3==2)await new Promise(r=>setTimeout(r,0))}
busy=false;LIB.saveMeta();const n=P.filter(p=>!p.del&&p.fb&&!p.keep).length;window.__lastScanMs=Math.round(performance.now()-t0);strip();say(n?`${n} foto(s) desfocada(s), tremida(s) ou com foco fora da pessoa.`:'Nenhuma foto desfocada encontrada. ✓')}
window.scanFocus=scan;
// o botão "Desfocadas" procura primeiro nas fotos ainda não verificadas
const fb=document.querySelector('#flt [data-f=blur]');
fb.addEventListener('click',async e=>{if(!P.some(p=>!p.del&&!p.fchk))return;e.stopImmediatePropagation();e.preventDefault();await scan();fb.click()},true);
})();

