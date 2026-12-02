// ===== etapa 1: zoom 100% (Z), antes/depois (\), alerta de estouro (J), conta-gotas (W), progresso =====
(function(){
// antes/depois e alerta de estouro passam pelo desenho da tela (não afetam a exportação)
{const d0=R.prototype.draw;R.prototype.draw=function(s,r,w,h,d,rot){const main=(typeof pr!=='undefined'&&this===pr);this.g.useProgram(this.p);this.g.uniform1f(this.loc('uClip'),main&&window.__clip?1:0);if(main&&window.__antes)return d0.call(this,{...DEF},r,w,h,ld({cv:newCv()}),rot);return d0.apply(this,arguments)}}
const ft=$('#xfoot');const mk=(id,t,tt)=>{const b=document.createElement('button');b.id=id;b.className='xt';b.textContent=t;b.title=tt;$('#xst').before(b);return b};
const bz=mk('xz','100% (Z)','Ver a foto no tamanho real para conferir o foco. Também: clique duplo na foto');
const ba=mk('xab','Antes / Depois (\\)','Mostra a foto original sem edição enquanto estiver ligado');
const bj=mk('xclip','Estouros (J)','Pinta de vermelho as partes estouradas (brancas demais) e de azul as pretas demais');
const say=t=>{$('#st').textContent=t};
function zoom100(){if(cur<0||tab!='edit'||grid)return;if(zoom){exitZoom();return}const r=$('#cv').getBoundingClientRect();enterZoom(1/devicePixelRatio,r.left+r.width/2,r.top+r.height/2)}
function antes(v){window.__antes=v===undefined?!window.__antes:v;ba.classList.toggle('on',!!window.__antes);if(cur>=0)draw();say(window.__antes?'Mostrando a foto ORIGINAL (sem edição). Aperte \\ de novo para voltar.':'Mostrando a foto editada.')}
function clip(){window.__clip=!window.__clip;bj.classList.toggle('on',!!window.__clip);if(cur>=0)draw();say(window.__clip?'Vermelho = estourado (branco demais) · Azul = preto demais. Aperte J para desligar.':'Alerta de estouro desligado.')}
bz.onclick=zoom100;ba.onclick=()=>antes();bj.onclick=clip;
// conta-gotas de balanço de branco
const wb=document.createElement('button');wb.id='xwb';wb.title='Clique num ponto que deveria ser branco ou cinza (camisa branca, linha do campo, placa) e a cor da foto se corrige. Atalho: W';wb.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4l6 6M17 7l-9 9-4 1 1-4 9-9"></path></svg>Conta-gotas: corrigir a cor';$('#sl').before(wb);
let pick=false;const setPick=v=>{pick=v;wb.classList.toggle('on',v);document.body.classList.toggle('wbpick',v);if(v)say('Clique na foto num ponto que deveria ser branco ou cinza. Esc cancela.')};
wb.onclick=()=>{if(cur<0){say('Abra uma foto primeiro.');return}if(grid)gridSet(false);setPick(!pick)};
$('#cv').addEventListener('pointerdown',e=>{if(!pick)return;e.preventDefault();e.stopPropagation();const p=P[cur];if(!p||!pc){setPick(false);return}
const b=$('#cv').getBoundingClientRect(),fx=(e.clientX-b.left)/b.width,fy=(e.clientY-b.top)/b.height,r=tab=='edit'?p.r:{x:0,y:0,w:1,h:1};
const W=pc.width,H=pc.height,sx=Math.round((r.x+fx*r.w)*W),sy=Math.round((r.y+fy*r.h)*H),n=7,cv=document.createElement('canvas');cv.width=n;cv.height=n;const x=cv.getContext('2d',{willReadFrequently:true});
x.drawImage(pc,Math.max(0,sx-3),Math.max(0,sy-3),n,n,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let R0=0,G0=0,B0=0,k=0;for(let i=0;i<d.length;i+=4){R0+=d[i];G0+=d[i+1];B0+=d[i+2];k++}
const lin=v=>Math.pow(Math.max(v/k/255,1e-4),2.2),Rl=lin(R0),Gl=lin(G0),Bl=lin(B0),clp=v=>Math.max(-2,Math.min(2,v));
const t=clp((Bl-Rl)/(.25*(Rl+Bl))),tn=clp((1-Rl*(1+.25*t)/Gl)/.2);
if(Math.max(R0,G0,B0)/k>250){say('Esse ponto está estourado (branco puro). Clique num branco ou cinza com um pouco de detalhe.');return}
touch([cur],1);p.s.temp=Math.round(t*100)/100;p.s.tint=Math.round(tn*100)/100;p.look='';sync();draw();markTh&&markTh([cur]);setPick(false);say('Cor corrigida pelo conta-gotas. Ctrl+Z desfaz.')},true);
// atalhos
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||t.isContentEditable||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button|radio)$/.test(t.type))))return;if(document.querySelector('#exm.on,#dlg.on,#cpm.on,#delm.on'))return;
const k=e.key;if(k=='Escape'&&pick){setPick(false);say('Conta-gotas cancelado.');return}
if(k=='z'||k=='Z'){e.preventDefault();zoom100()}else if(k=='\\'){e.preventDefault();antes()}else if(k=='j'||k=='J'){e.preventDefault();clip()}else if(k=='w'||k=='W'){e.preventDefault();wb.click()}});
// ao trocar de foto, o antes/depois volta para "depois"
{const s0=sel;sel=async function(){if(window.__antes)antes(false);if(pick)setPick(false);return s0.apply(this,arguments)}}
// aviso de progresso (importar, exportar, restaurar) e de conclusão
const pg=document.createElement('div');pg.id='xprog';pg.setAttribute('role','status');pg.innerHTML='<span id="xpt"></span><div class="bar2"><i></i></div>';document.body.appendChild(pg);
let hide=null;new MutationObserver(()=>{const t=$('#st').textContent||'',m=t.match(/(\d+)\s*\/\s*(\d+)/),busy=/(Exportando|Importando|Restaurando|Analisando|Abrindo|Lendo|Procurando)/i.test(t);
if(m&&busy){clearTimeout(hide);pg.classList.add('on');pg.classList.remove('done');$('#xpt').textContent=t;pg.querySelector('i').style.width=Math.min(100,100*m[1]/Math.max(1,m[2]))+'%'}
else if(pg.classList.contains('on')&&!pg.classList.contains('done')){pg.classList.add('done');$('#xpt').textContent=(/cancelad|Falha|parad/i.test(t)?'':'✓ ')+t;clearTimeout(hide);hide=setTimeout(()=>pg.classList.remove('on'),4000)}}).observe($('#st'),{childList:true,characterData:true,subtree:true});
})();


// miniaturas acompanham a edição: depois de qualquer ajuste (ou desfazer/refazer), a miniatura é redesenhada
{const t0=touch;touch=function(ix){const r=t0.apply(this,arguments);if(ix&&ix.length)markTh(ix.slice(),350);return r}}
{const u0=undo;undo=function(redo){const A=redo?RD:U,e=A[A.length-1],ix=e?e.map(x=>x[0]):[];const r=u0.apply(this,arguments);if(ix.length)markTh(ix,0);return r}}

// roda do mouse passa as fotos: sempre em cima das miniaturas; e, depois de clicar numa miniatura, com o mouse em qualquer lugar
// (até clicar em outra coisa, como um ajuste ou a própria foto)
{let thMode=false;
addEventListener('pointerdown',e=>{thMode=!!(e.target.closest&&e.target.closest('#strip .th'))&&!grid},true);
addEventListener('wheel',e=>{if(grid||!P.length||e.ctrlKey||zoom)return;const onStrip=!!(e.target.closest&&e.target.closest('#strip'));if(!onStrip&&!thMode)return;
if(document.querySelector('#exm.on,#dlg.on,#cpm.on,#delm.on,#lkv.on,#cmpv.on,#subm.on'))return;
const d=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(Math.abs(d)<4)return;e.preventDefault();e.stopPropagation();
const n=performance.now();if(n-(window.__whT||0)<90)return;window.__whT=n;navPhoto(d>0?1:-1)},{passive:false,capture:true})}
// ao abrir o programa (biblioteca restaurada) ou importar, a miniatura de cada foto editada é redesenhada com a edição
{const ed=p=>{if(p.look)return true;for(const k in p.s)if(p.s[k]&&!(k in DEF&&DEF[k]===p.s[k]))return true;const r=p.r;if(r&&(r.x||r.y||r.w<1||r.h<1)||p.rot)return true;try{return JSON.stringify(p.cv)!==JSON.stringify(newCv())}catch(_){return false}};
const s0=strip;strip=function(){const r=s0.apply(this,arguments);const q=[];P.forEach((p,i)=>{if(p&&p.tc&&!p._thE){p._thE=1;if(ed(p))q.push(i)}});if(q.length)markTh(q,150);return r}}

// botão Cancelar na barra de progresso da importação
{const g=$('#xprog'),b=document.createElement('button');b.id='xpimp';b.textContent='Cancelar importação';b.hidden=true;b.onclick=()=>{window.__impStop=true;b.disabled=true;b.textContent='Cancelando…'};if(g)g.appendChild(b);
new MutationObserver(()=>{const t=$('#st').textContent||'',on=!!window.__importing&&/^Importando \d+\/\d+/.test(t);if(on&&b.hidden){b.hidden=false;b.disabled=false;b.textContent='Cancelar importação'}else if(!on)b.hidden=true}).observe($('#st'),{childList:true,characterData:true,subtree:true})}
