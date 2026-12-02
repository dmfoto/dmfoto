// ===== galeria de looks: a mesma foto com todos os looks lado a lado, e aplicar em uma ou em todas =====
(function(){
const say=t=>{$('#st').textContent=t};
const gv=document.createElement('div');gv.id='lkv';gv.setAttribute('role','dialog');gv.setAttribute('aria-label','Escolher look');document.body.appendChild(gv);
const ask=document.createElement('div');ask.id='lka';document.body.appendChild(ask);
let gR=null,L=[],pick=-1;
function looksFor(p){const out=[{n:'Como está agora',k:'now',s:{...p.s},cv:p.cv},{n:'Original (sem edição)',k:'orig',s:{...DEF},cv:newCv()}];
try{out.push({n:'✨ Automático',k:'auto',s:{...DEF,...autoSettings(p)},cv:p.cv})}catch(_){}
Object.keys(LOOKS).forEach(n=>out.push({n,k:'L',s:{...DEF,...LOOKS[n]},cv:p.cv}));
Object.keys(UL).forEach(n=>out.push({n,k:'U',s:{...DEF,...UL[n].s},cv:UL[n].cv,mine:1}));return out}
function open(first){const p=P[cur];if(!p||!pc){say('Abra uma foto para comparar os looks.');return}L=looksFor(p);pick=Math.max(0,L.findIndex(x=>x.n==first||x.n=='✨ '+first));
const n=L.length,r0=p.r||{x:0,y:0,w:1,h:1},ar=(ph*r0.h)/(pw*r0.w),AW=innerWidth-24,AH=innerHeight-74;let cols=6;for(let c=2;c<=6;c++){const tw=(AW-(c-1)*10)/c,rows=Math.ceil(n/c);if(rows*(tw*ar+40)+(rows-1)*10<=AH){cols=c;break}}window.__lkCols=cols;
gv.innerHTML=`<div class="lh"><b>Escolha um look</b><span class="mu">${escH(p.f.name||'')} · clique no look que você mais gostou</span><span class="sp"></span><button data-g="close">Fechar (Esc)</button></div><div class="lg" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${L.map((x,i)=>`<button class="lt${i==pick?' f':''}" data-i="${i}"><canvas></canvas><span class="ln">${escH(x.n)}${x.mine?' <em>meu</em>':''}</span></button>`).join('')}</div>`;
gv.classList.add('on');requestAnimationFrame(renderAll)}
function renderAll(){const p=P[cur];if(!p)return;try{gR=gR||new R(document.createElement('canvas'))}catch(_){say('Não foi possível desenhar os looks neste computador.');return}
gR.tex(pc,pw,ph);const r=p.r||{x:0,y:0,w:1,h:1},ar=(ph*r.h)/(pw*r.w);
gv.querySelectorAll('.lt').forEach((b,i)=>{const cv=b.querySelector('canvas'),bw=Math.max(200,Math.round(cv.parentNode.clientWidth*Math.min(2,devicePixelRatio||1))),w=Math.min(1100,bw),h=Math.max(1,Math.round(w*ar));
const x=L[i];gR.draw(x.s,r,w,h,ld({cv:x.cv}),p.rot);cv.width=w;cv.height=h;cv.getContext('2d').drawImage(gR.cv,0,0)})}
const close=()=>{gv.classList.remove('on');gv.innerHTML=''};
function choose(i){const x=L[i];if(!x)return;close();if(x.k=='now'){say('Mantida a edição atual.');return}
const v=vis().map(y=>y[1]),sel2=[...sl].filter(j=>P[j]&&!P[j].del),fold=(F.find(f=>f.id===curF)||{}).name||'deste filtro';
ask.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-labelledby="lkaT"><h2 id="lkaT">Usar o look “${escH(x.n.replace('✨ ',''))}”</h2><p>Aplicar só nesta foto ou em todas as fotos ${curF==='all'?'abertas':'da pasta “'+escH(fold)+'”'}?</p><div class="row2"><button data-a="one">Só nesta foto</button>${sel2.length>1?`<button data-a="sel">Nas selecionadas (${sel2.length})</button>`:''}<button data-a="all" class="main">Aplicar em todas (${v.length})</button></div></div>`;
ask.classList.add('on');ask.querySelector('[data-a=all]').focus();ask.onclick=e=>{const b=e.target.closest('button');if(e.target===ask){ask.classList.remove('on');apply(x,[cur]);return}if(!b)return;ask.classList.remove('on');apply(x,b.dataset.a=='all'?v:b.dataset.a=='sel'?sel2:[cur])}}
function apply(x,ix){ix=ix.filter(i=>P[i]);if(!ix.length)return;if(x.k=='auto'){autoLook(ix);say(`Look Automático aplicado em ${ix.length} foto(s). Ctrl+Z desfaz.`);return}
touch(ix,1);ix.forEach(i=>{const q=P[i];q.s={...x.s};if(x.k=='U'){q.cv=JSON.parse(JSON.stringify(x.cv));q._ld=null}else if(x.k=='orig'){q.cv=newCv();q._ld=null}q.look=x.k=='orig'?'':x.n});
markTh(ix);sync();draw();strip();say(`Look “${x.n}” aplicado em ${ix.length} foto(s). Ctrl+Z desfaz.`)}
gv.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){return}if(b.dataset.g=='close'){close();return}if(b.dataset.i!==undefined)choose(+b.dataset.i)});
addEventListener('keydown',e=>{if(ask.classList.contains('on')){if(e.key=='Escape'){e.preventDefault();e.stopPropagation();ask.classList.remove('on')}return}
if(!gv.classList.contains('on'))return;e.stopPropagation();const n=L.length,cols=window.__lkCols||3;
if(e.key=='Escape'){e.preventDefault();close()}else if(e.key=='Enter'){e.preventDefault();choose(pick)}else if(/^Arrow/.test(e.key)){e.preventDefault();pick=(pick+({ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key])+n)%n;gv.querySelectorAll('.lt').forEach((b,i)=>b.classList.toggle('f',i==pick));gv.querySelectorAll('.lt')[pick].focus()}},true);
addEventListener('resize',()=>{if(gv.classList.contains('on'))renderAll()});
// clicar num look do painel abre a galeria (em vez de aplicar direto)
$('#looks').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;e.stopPropagation();e.preventDefault();if(cur<0){say('Abra uma foto primeiro.');return}const go=()=>open(b.dataset.l);if(grid){gridSet(false);let t=0;const w=()=>{if($('#stage').style.display=='block'||t++>40)go();else setTimeout(w,60)};setTimeout(w,60)}else go()},true);
window.openLooks=open;
})();

