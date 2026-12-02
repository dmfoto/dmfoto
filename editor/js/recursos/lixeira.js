// ===== apagar fotos (tecla Delete) e Lixeira =====
(function(){
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){}};
const m=document.createElement('div');m.id='delm';m.innerHTML='<div class="card" role="dialog" aria-modal="true" aria-labelledby="delT"><h2 id="delT"></h2><p id="delP"></p><label id="delL"><input type="checkbox" id="delSkip"> Não mostrar esta pergunta novamente</label><div class="row2"><button id="delNo">Cancelar</button><button id="delOk" class="dang"></button></div></div>';document.body.appendChild(m);
let done=null;const fin=(ok)=>{if(!done)return;const r={ok,skip:$('#delSkip').checked};m.classList.remove('on');const d=done;done=null;d(r)};
function ask(t,p,okTxt,skip){return new Promise(res=>{done=res;$('#delT').textContent=t;$('#delP').textContent=p;$('#delOk').textContent=okTxt;$('#delL').hidden=!skip;$('#delSkip').checked=false;m.classList.add('on');$('#delOk').focus()})}
$('#delOk').onclick=()=>fin(true);$('#delNo').onclick=()=>fin(false);m.addEventListener('pointerdown',e=>{if(e.target===m)fin(false)});
addEventListener('keydown',e=>{if(!m.classList.contains('on'))return;if(e.key=='Escape'){e.preventDefault();e.stopPropagation();fin(false)}else if(e.key=='Enter'){e.preventDefault();e.stopPropagation();fin(true)}},true);
const say=t=>{$('#st').textContent=t};
function after(old){tree();const v=vis();if(TRASH){strip();return}
if(P[cur]&&!P[cur].del&&v.some(x=>x[1]==cur)){strip();return}
if(v.length){const nx=v.find(x=>x[1]>old)||v[v.length-1];sel(nx[1])}else{cur=-1;$('#stage').style.display='none';$('#empty').style.display='';strip()}}
async function trashIx(ix){ix=[...new Set(ix)].filter(i=>P[i]&&!P[i].del);if(!ix.length)return;const n=ix.length;
if(LS('dmDelAsk')!=='0'){const r=await ask(n>1?`Tem certeza que quer apagar estas ${n} fotos?`:'Tem certeza que quer apagar esta foto?','Elas vão para a Lixeira do programa, onde você pode restaurar ou excluir de vez. As fotos originais no seu computador e no cartão não são apagadas.','Apagar',true);if(!r.ok)return;if(r.skip)LS('dmDelAsk','0')}
const t=Date.now(),old=cur;ix.forEach(i=>{P[i].del=t});sl.clear();after(old);say(n+(n>1?' fotos foram':' foto foi')+' para a Lixeira.');LIB.saveMeta()}
function restoreIx(ix){ix=[...new Set(ix)].filter(i=>P[i]&&P[i].del);if(!ix.length)return;ix.forEach(i=>{delete P[i].del});sl.clear();tree();strip();trUI();say(ix.length+' foto(s) restaurada(s).');LIB.saveMeta()}
async function purgeIx(ix){ix=[...new Set(ix)].filter(i=>P[i]&&P[i].del);if(!ix.length)return;const n=ix.length;
const r=await ask(n>1?`Excluir de vez estas ${n} fotos?`:'Excluir de vez esta foto?','Elas saem da Lixeira e do programa, e isso não pode ser desfeito. As fotos originais no seu computador e no cartão não são apagadas.','Excluir de vez',false);if(!r.ok)return;
const gone=new Set(ix.map(i=>P[i])),cp=P[cur];for(let i=P.length-1;i>=0;i--)if(gone.has(P[i]))P.splice(i,1);
U.length=0;RD.length=0;sl.clear();triU.i=-1;cur=cp&&!gone.has(cp)?P.indexOf(cp):-1;if(cur<0){$('#stage').style.display='none';$('#empty').style.display=''}
tree();strip();trUI();say(n+' foto(s) excluída(s) de vez.');LIB.saveMeta()}
const tgt=()=>sl.size?[...sl]:cur>=0?[cur]:[];
function enter(){if(!P.some(p=>p.del)&&!TRASH){say('A Lixeira está vazia.')}TRASH=true;document.body.classList.add('trash');sl.clear();if(!grid)gridSet(true);tree();strip();trUI()}
function leave(){TRASH=false;document.body.classList.remove('trash');sl.clear();tree();strip();trUI();const v=vis();if(v.length&&!(P[cur]&&!P[cur].del))sel(v[0][1])}
window.enterTrash=enter;window.leaveTrash=leave;
// barra da Lixeira
const tb=document.createElement('div');tb.id='xtb';$('#strip').before(tb);
function trUI(){if(!TRASH){tb.innerHTML='';return}const n=vis().length,s=[...sl].filter(i=>P[i]&&P[i].del).length;
tb.innerHTML=`<b>🗑 Lixeira</b><span class="mu">${n} foto(s)${n?' · clique para selecionar, Ctrl+clique para várias':''}</span><span class="sp"></span><button data-t="rs"${s?'':' disabled'}>Restaurar selecionadas (${s})</button><button data-t="ra"${n?'':' disabled'}>Restaurar todas</button><button data-t="ps" class="dang"${s?'':' disabled'}>Excluir de vez (${s})</button><button data-t="pa" class="dang"${n?'':' disabled'}>Esvaziar lixeira</button><button data-t="bk" class="main">← Voltar para as fotos</button>`}
tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const all=vis().map(x=>x[1]),s=[...sl];({rs:()=>restoreIx(s),ra:()=>restoreIx(all),ps:()=>purgeIx(s),pa:()=>purgeIx(all),bk:leave})[b.dataset.t]()});
{const s0=strip;strip=function(){const r=s0.apply(this,arguments);if(TRASH)trUI();return r}}
{const g0=gridSet;gridSet=function(on){if(TRASH&&!on)return;return g0.apply(this,arguments)}}
// tecla Delete / Backspace
addEventListener('keydown',e=>{if(e.key!='Delete'&&e.key!='Backspace')return;if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||t.isContentEditable||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button|radio)$/.test(t.type))))return;
if(document.querySelector('#exm.on,#dlg.on,#cpm.on,#delm.on'))return;if(!P.length)return;e.preventDefault();if(TRASH)purgeIx(tgt());else trashIx(tgt())});
// menu do botão direito
{const c0=ctxShow;ctxShow=function(x,y,ix){c0(x,y,ix);const c=$('#ctx'),n=ix.length,add=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('role','menuitem');b.onclick=()=>{c.classList.remove('on');f()};c.appendChild(b)};
if(TRASH){c.innerHTML='';add(n>1?`Restaurar ${n} fotos`:'Restaurar foto',()=>restoreIx(ix));add(n>1?`Excluir ${n} de vez…`:'Excluir de vez…',()=>purgeIx(ix))}
else{const fo=F.find(f=>f.id===curF&&!f.date);if(fo){c.appendChild(document.createElement('hr'));add(`Remover da pasta “${fo.name}”`,()=>$('#rmf').click())}c.appendChild(document.createElement('hr'));add(n>1?`Apagar ${n} fotos (Delete)`:'Apagar foto (Delete)',()=>trashIx(ix))}
const w=c.offsetWidth,h=c.offsetHeight;c.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';c.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px'}}
// clicar numa pasta sai da Lixeira
['#tree','#xlix'].forEach(q=>$(q).addEventListener('click',e=>{const r=e.target.closest('.fl');if(!r)return;if(r.classList.contains('trash')){enter()}else if(TRASH){leave()}},true));
window.trashIx=trashIx;
// botão direito na Lixeira (no painel da esquerda): Restaurar lixeira ou Apagar lixeira, com confirmação
['#tree','#xlix'].forEach(q=>{const el=$(q);if(!el)return;el.addEventListener('contextmenu',e=>{const r=e.target.closest('.fl.trash');if(!r)return;e.preventDefault();e.stopPropagation();
const all=P.map((p,i)=>[p,i]).filter(([p])=>p.del).map(x=>x[1]),n=all.length,c=$('#ctx');c.innerHTML='';
const add=(t,f,cls)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('role','menuitem');if(cls)b.className=cls;b.disabled=!n;b.onclick=()=>{c.classList.remove('on');f()};c.appendChild(b)};
add(`Restaurar lixeira (${n})`,async()=>{const a=await ask(`Restaurar as ${n} foto(s) da Lixeira?`,'Todas as fotos da Lixeira voltam para a biblioteca, nas pastas onde estavam.','Restaurar',false);if(a.ok)restoreIx(all)});
add(`Apagar lixeira (${n})`,()=>purgeIx(all),'dang');
if(!n){const p=document.createElement('div');p.className='mu';p.style.cssText='padding:6px 12px;font-size:12px';p.textContent='A Lixeira está vazia.';c.appendChild(p)}
c.classList.add('on');const w=c.offsetWidth,h=c.offsetHeight;c.style.left=Math.max(4,Math.min(e.clientX,innerWidth-w-4))+'px';c.style.top=Math.max(4,Math.min(e.clientY,innerHeight-h-4))+'px'},true)});
})();
