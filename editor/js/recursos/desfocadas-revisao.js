// ===== revisão das desfocadas/tremidas: manter ou apagar =====
(function(){
const isB=p=>!p.del&&p.fb&&!p.keep,say=t=>{$('#st').textContent=t};
const bar=document.createElement('div');bar.id='xbl';$('#strip').before(bar);
const fb=document.querySelector('#flt [data-f=blur]');fb.title='Fotos desfocadas ou tremidas: revise e escolha manter ou apagar';
function ui(){const n=P.filter(isB).length;fb.textContent=n?`Desfocadas (${n})`:'Desfocadas';fb.classList.toggle('warn',n>0&&filt!='blur');
const on=filt=='blur'&&!TRASH;document.body.classList.toggle('blurrev',on);if(!on){bar.innerHTML='';return}
const sel=[...sl].filter(i=>P[i]&&isB(P[i])).length;
bar.innerHTML=n?`<b>${n} foto(s) desfocada(s) ou tremida(s)</b><span class="mu">Confira (Z = 100%) e decida: manter ou apagar. Ctrl+clique seleciona várias.</span><span class="sp"></span><button data-b="keep"${sel?'':' disabled'}>✓ Manter selecionadas (${sel})</button><button data-b="del" class="dang"${sel?'':' disabled'}>Apagar selecionadas (${sel})</button><button data-b="delall" class="dang">Apagar todas as desfocadas (${n})</button><button data-b="back" class="main">Ver todas as fotos</button>`
:`<b>Nenhuma foto desfocada ou tremida</b><span class="sp"></span><button data-b="back" class="main">Ver todas as fotos</button>`}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.b,s=[...sl].filter(i=>P[i]&&isB(P[i])),all=P.map((p,i)=>[p,i]).filter(([p])=>isB(p)).map(x=>x[1]);
if(k=='keep'){s.forEach(i=>{P[i].keep=1});sl.clear();strip();say(s.length+' foto(s) mantida(s): saíram da lista de desfocadas.');LIB.saveMeta()}
else if(k=='del'){window.trashIx&&window.trashIx(s)}else if(k=='delall'){window.trashIx&&window.trashIx(all)}
else if(k=='back'){document.querySelector('#flt [data-f=all]').click()}});
{const s0=strip;strip=function(){const r=s0.apply(this,arguments);ui();return r}}
// ao manter pelo botão direito também
{const c0=ctxShow;ctxShow=function(x,y,ix){c0(x,y,ix);if(TRASH)return;const L=ix.filter(i=>P[i]&&isB(P[i]));if(!L.length)return;const c=$('#ctx'),b=document.createElement('button');b.textContent=L.length>1?`✓ Manter ${L.length} (não estão desfocadas)`:'✓ Manter (não está desfocada)';b.onclick=()=>{c.classList.remove('on');L.forEach(i=>{P[i].keep=1});strip();LIB.saveMeta()};c.insertBefore(b,c.firstChild)}}
ui();
})();

