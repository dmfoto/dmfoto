// ===== barra do topo (só Layout) + layout padrão estilo Lightroom =====
(function(){
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){}};
if(LS('dmPerf')=='1')document.body.classList.add('perfon');
// --- topo ---
const tb=document.createElement('div');tb.id='tbar';tb.innerHTML='<span class="tb" id="tbn"></span><button id="tlay" aria-haspopup="true" aria-expanded="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"></path></svg>Layout</button>';
document.body.insertBefore(tb,document.body.firstChild);
const bn=()=>{$('#tbn').textContent=$('#brand').textContent};bn();new MutationObserver(bn).observe($('#brand'),{childList:true,characterData:true,subtree:true});
const pop=document.createElement('div');pop.id='tpop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Layout e cores');document.body.appendChild(pop);
const TC={'':'linear-gradient(90deg,#eceff1 50%,#181c1f 50%)',light:'#eceff1',dark:'#181c1f',grafite:'#2b2b2b',meianoite:'#111a2e',quadra:'#12251a',porsol:'#241915',papel:'#fffdf9',preto:'#000'};
function list(id,sw){let h='',g=null;[...$('#'+id).querySelectorAll('option')].forEach(o=>{const og=o.parentNode.tagName=='OPTGROUP'?o.parentNode.label:'';if(og!==g){g=og;if(og)h+=`<div class="tgh">${escH(og)}</div>`}
h+=`<button class="op${$('#'+id).value===o.value?' on':''}" data-id="${id}" data-v="${escH(o.value)}">${sw?`<span class="tsw" style="background:${TC[o.value]||'#888'}"></span>`:''}${escH(o.textContent||'Padrão')}</button>`});return h}
function render(){pop.innerHTML=`<div><h3>Layout</h3>${list('lay')}</div><div><h3>Cores</h3>${list('thm',1)}</div><div class="adv"><b style="color:var(--tx)">Avançado</b><label>Desempenho <select id="tprof">${$('#prof').innerHTML}</select></label><label>Nome do programa <input id="tname" maxlength="28" value="${escH($('#brand').textContent)}" style="width:150px;font:inherit;color:var(--tx);background:var(--st);border:1px solid var(--bd);border-radius:6px;padding:4px 8px"></label><label>Sensibilidade de desfoque <input type="range" id="tthr" min="${$('#thr').min}" max="${$('#thr').max}" value="${$('#thr').value}" style="width:120px;vertical-align:middle"></label><label><input type="checkbox" id="tperf"${document.body.classList.contains('perfon')?' checked':''}> Mostrar dados de desempenho</label></div>`;$('#tprof').value=$('#prof').value}
const open=o=>{if(o){render();pop.hidden=false}else pop.hidden=true;$('#tlay').setAttribute('aria-expanded',o?'true':'false')};
$('#tlay').onclick=()=>open(pop.hidden);
pop.addEventListener('click',e=>{const b=e.target.closest('.op');if(!b)return;const s=$('#'+b.dataset.id);s.value=b.dataset.v;s.dispatchEvent(new Event('change'));render()});
pop.addEventListener('input',e=>{if(e.target.id=='tthr'){const s=$('#thr');s.value=e.target.value;s.dispatchEvent(new Event('input'));s.dispatchEvent(new Event('change'))}});
pop.addEventListener('change',e=>{if(e.target.id=='tname'){const v=e.target.value.trim();if(!v)return;$('#brand').click();const i=$('#brandIn');if(i){i.value=v;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))}}else if(e.target.id=='tprof'){const s=$('#prof');s.value=e.target.value;s.dispatchEvent(new Event('change'))}else if(e.target.id=='tperf'){document.body.classList.toggle('perfon',e.target.checked);LS('dmPerf',e.target.checked?'1':'0')}});
addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!tb.contains(e.target))open(false)},true);
addEventListener('keydown',e=>{if(e.key=='Escape'&&!pop.hidden){open(false);$('#tlay').focus()}});
// --- lado esquerdo: Fotos, Importação, Exportação ---
const nav=document.querySelector('nav'),sec=(t,c)=>{const d=document.createElement('div');d.className='xsec '+c;d.textContent=t;nav.appendChild(d)};
sec('Fotos','xs1');sec('Importação','xs2');sec('Exportação','xs3');
const imp=document.createElement('div');imp.id='ximp';imp.innerHTML='<button data-x="ifi">＋ Importar fotos (arquivos)</button><button data-x="ipa">＋ Importar pasta inteira</button>';nav.appendChild(imp);
const exp=document.createElement('div');exp.id='xexp';nav.appendChild(exp);
const lix=document.createElement('div');lix.id='xlix';nav.appendChild(lix);tree();
let REC=[];
function expUI(){REC=REC.filter(p=>P.includes(p)&&!p.del);const r=REC.slice(0,9);exp.innerHTML=(r.length?`<div class="xe">Editadas por último</div><div class="xr">${r.map(p=>`<button data-xi="${P.indexOf(p)}" title="${escH(p.f.name||'')}"><img src="${p.thumb}" alt=""></button>`).join('')}</div>`:'<div class="xe">As fotos que você editar aparecem aqui.</div>')+`<button data-x="exp" class="main xbig"${P.length?'':' disabled'}>Exportar…</button>`}
{const t0=touch;touch=function(ix){try{(ix||[]).forEach(i=>{const p=P[i];if(!p)return;REC=[p,...REC.filter(q=>q!==p)].slice(0,30)})}catch(_){}const r=t0.apply(this,arguments);setTimeout(expUI,0);return r}}
nav.addEventListener('click',e=>{const b=e.target.closest('#ximp button,#xexp button');if(!b)return;if(b.dataset.xi){const i=+b.dataset.xi;if(P[i]){sl.clear();sl.add(i);if(grid)gridSet(false);sel(i)}return}
const k=b.dataset.x;if(k=='ifi')$('#file').click();else if(k=='ipa')$('#fdir').click();else if(k=='exp')openExport()});
// --- centro: barra embaixo da foto com o botão Grade ---
const ft=document.createElement('div');ft.id='xfoot';ft.innerHTML='<button id="xgrid"></button><span id="xpos" class="mu"></span><span id="xst"></span>';$('#strip').before(ft);
$('#xgrid').onclick=()=>{if(P.length)gridSet(!grid)};
// em cima das miniaturas fica só a contagem de fotos (o que foi editado não aparece aqui)
new MutationObserver(()=>{const t=$('#st').textContent||'';if(/^\d+ fotos · \d+ desfocadas$/.test(t))$('#xst').textContent=t}).observe($('#st'),{childList:true,characterData:true,subtree:true});
function footUI(){const g=$('#xgrid');g.innerHTML=grid?'▣ Ver a foto':'▦ Grade (G)';g.classList.toggle('main',!grid&&P.length>0);g.disabled=!P.length;const v=vis(),k=v.findIndex(x=>x[1]==cur);$('#xpos').textContent=P.length?(grid?`${v.length} foto(s)`:`Foto ${k+1} de ${v.length}`):'Importe fotos pelo painel da esquerda'}
function fltUI(){[['fCam',2],['fAth',2]].forEach(([id,min])=>{const s=$('#'+id),off=s.options.length<=min&&!s.value;s.classList.toggle('xoff',off);const l=s.previousElementSibling;if(l)l.classList.toggle('xoff',off)})}
{const s0=strip;strip=function(){const r=s0.apply(this,arguments);footUI();expUI();fltUI();return r}}
{const g0=gridSet;gridSet=function(){const r=g0.apply(this,arguments);footUI();return r}}
// --- direita: abrir "Recorte" entra no modo de recorte ---
$('#secCrop').addEventListener('toggle',e=>{if(cur<0)return;const o=e.target.open;if(o&&tab!='crop'){if(grid)gridSet(false);goTab('crop')}else if(!o&&tab=='crop')goTab('edit')});
// --- terminou de importar: abre na grade com os filtros ---
{const i0=ingest;ingest=async function(){const n0=P.length,r=await i0.apply(this,arguments);if(P.length>n0&&!grid)gridSet(true);return r}}
footUI();expUI();
})();

