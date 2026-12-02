// ===== 5 layouts fáceis: Guiado, Mesa de Luz, Edição Rápida, Toque, Jogo & Atletas =====
(function(){
const LAY=()=>$('#lay').value,cntP=f=>{let n=0;for(const p of P)if(!p.del&&f(p))n++;return n},esc=x=>escH(String(x));
const visIx=()=>vis().map(x=>x[1]);
const setF=(id,v)=>{const s=$('#'+id);if([...s.options].some(o=>o.value===v)){s.value=v;s.dispatchEvent(new Event('change'))}};
const xrap=document.createElement('div');xrap.id='xrap';
xrap.innerHTML='<button data-x="mais">+ Mais ajustes (curvas, cores, recorte, texto)</button><div class="xh xap">4 · Aplicar</div><button data-x="rall" class="main xbig xap">Aplicar em todas as fotos</button><button data-x="rsel" class="xap">Aplicar nas selecionadas</button><p class="mu hint xap" style="padding:0">Dica: Ctrl+clique (⌘ no Mac) nas miniaturas para selecionar várias.</p>';
document.querySelector('aside').appendChild(xrap);
function guiado(xb){const st=!P.length?0:(grid&&stg=='ent')?3:grid?1:2;
const T=[['Traga as fotos do jogo','Importe as fotos ou a pasta inteira. Pode arrastar para cá também.'],['Escolha as melhores','Dê estrelas (teclas 1–5) ou uma cor. Use ← → para passar as fotos.'],['Edite','Escolha um look à direita ou use o Look automático. Ajuste só se quiser.'],['Entregue','Exporte as fotos escolhidas para uma pasta do computador.']];
const dots=[0,1,2,3].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('');
let b='';if(st==0)b='<button data-x="imp" class="main xbig">Importar fotos</button><button data-x="impd" class="xbig">Importar pasta</button>';
else if(st==1)b='<button data-x="g2" class="main xbig">Próximo: Editar →</button>';
else if(st==2)b='<button data-x="g1" class="xbig">← Voltar</button><button data-x="gauto" class="xbig">✦ Look automático em todas</button><button data-x="g3" class="main xbig">Próximo: Entregar →</button>';
else b='<button data-x="g2" class="xbig">← Voltar</button><button data-x="gexp" class="main xbig">Exportar fotos…</button>';
xb.innerHTML=`<div class="xstep"><div class="xdots">${dots}</div><b>Passo ${st+1} de 4 · ${T[st][0]}</b><span class="mu">${T[st][1]}</span></div><span class="xsp"></span>${b}`}
function mesa(xb){const n=sl.size||(cur>=0?1:0),ap=cntP(p=>p.col=='green'),rc=cntP(p=>p.col=='red'),rv=cntP(p=>!p.col),fc=$('#fCol').value;
const ch=(v,t,k)=>`<button data-xf="${v}" class="${fc==v?'on':''}">${t} <b>${k}</b></button>`;
xb.innerHTML=`<span class="xn">${n} ${n==1?'selecionada':'selecionadas'}</span><button data-x="ok" class="xbig xok">✓ Aprovar<kbd>P</kbd></button><button data-x="no" class="xbig xno">✕ Recusar<kbd>X</kbd></button><span class="xsp"></span><span class="xchips" role="group" aria-label="Mostrar">${ch('','Todas',P.length)}${ch('green','Aprovadas',ap)}${ch('none','A revisar',rv)}${ch('red','Recusadas',rc)}</span><button data-x="medit" class="main xbig"${ap?'':' disabled'}>Editar aprovadas (${ap}) →</button>`}
function jogo(){const xa=$('#xath');if(!xa)return;const m=new Map();let none=0;for(const p of P){if(p.del)continue;if(p.ath)m.set(p.ath,(m.get(p.ath)||0)+1);else none++}
const fa=$('#fAth').value,L=[...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),num=s=>{const d=String(s).match(/\d+/);return esc(d?d[0]:String(s).trim().charAt(0).toUpperCase()||'?')};
let h=`<div class="xh">Importação</div><button class="xa" data-x="ifi"><span class="xnum">＋</span>Importar fotos</button><button class="xa" data-x="ipa"><span class="xnum">＋</span>Importar pasta</button><div class="xh">Atletas</div><button class="xa${fa==''?' on':''}" data-xa=""><span class="xnum">•</span>Todos<em>${cntP(()=>1)}</em></button>`;
h+=L.map(([a,k])=>`<button class="xa${fa==a?' on':''}" data-xa="${esc(a)}"><span class="xnum">${num(a)}</span>${esc(a)}<em>${k}</em></button>`).join('');
if(L.length)h+=`<button class="xa${fa=='none'?' on':''}" data-xa="none"><span class="xnum">?</span>Sem atleta<em>${none}</em></button>`;
if(fa&&fa!='none'){const k=m.get(fa)||0;h+=`<div class="xact"><button data-x="jauto" class="xbig">✦ Look automático nas ${k}</button><button data-x="jexp" class="main xbig">Entregar para ${esc(fa)}</button></div>`}
else if(L.length)h+=`<div class="xact"><button data-x="jall" class="main xbig">Entregar para todos (pasta por atleta)</button></div>`;
{const k=P.filter(p=>p.del).length;h+=`<button class="xa" data-x="trash" style="margin-top:8px"><span class="xnum">🗑</span>Lixeira<em>${k}</em></button>`}
h+=`<p class="xtip">${L.length?'Clique num atleta para ver só as fotos dele.':'Nenhum atleta marcado ainda.'} Para marcar: selecione as fotos na grade e digite o nome ou número no painel da direita.</p>`;
xa.innerHTML=h}
window.xUI=function(){const l=LAY(),xb=$('#xbar');if(!xb)return;if(l=='guiado')guiado(xb);else if(l=='mesa')mesa(xb);else xb.innerHTML='';if(l=='jogo')jogo()};
{const s0=strip;strip=function(){const r=s0.apply(this,arguments);xUI();return r}}
{const g0=stageUI;stageUI=function(){g0();xUI()}}
{const a0=applyLay;applyLay=function(l){a0(l);if(!$('#app').classList.contains('fluxo'))$('#app').classList.remove('gtri','gent');if(!/^(guiado|rapida)$/.test(l))$('#app').classList.remove('maisaj');if((l=='mesa'||l=='jogo')&&P.length&&!grid)setStage('tri');xUI()}}
const act=k=>{switch(k){
case 'imp':$('#file').click();break;case 'impd':$('#fdir').click();break;
case 'g1':setStage('tri');break;case 'g2':setStage('edi');break;case 'g3':setStage('ent');break;
case 'gauto':autoLook(visIx());break;case 'gexp':openExport();break;
case 'ok':setMark('col','green');break;case 'no':setMark('col','red');break;
case 'medit':setF('fCol','green');setStage('edi');break;
case 'jauto':autoLook(visIx());break;case 'jexp':openExport('all');break;case 'jall':setF('fAth','');openExport('ath');break;
case 'mais':{const c=$('#app').classList;c.toggle('maisaj');xrap.querySelector('[data-x=mais]').textContent=c.contains('maisaj')?'− Menos ajustes':'+ Mais ajustes (curvas, cores, recorte, texto)';break}
case 'rall':$('#all').click();break;case 'trash':enterTrash();break;case 'ifi':$('#file').click();break;case 'ipa':$('#fdir').click();break;case 'rsel':$('#syncB').click();break}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#xbar button,#xath button,#xrap button,#xprev,#xnext');if(!b)return;
if(b.id=='xprev'||b.id=='xnext'){navPhoto(b.id=='xnext'?1:-1);return}
if(b.dataset.xf!==undefined){setF('fCol',b.dataset.xf);return}if(b.dataset.xa!==undefined){setF('fAth',b.dataset.xa);if(!grid&&P.length)setStage('tri');return}
act(b.dataset.x)});
// Mesa de Luz: P aprova, X recusa e já passa para a próxima
addEventListener('keydown',e=>{if(LAY()!='mesa'||!grid||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k!='p'&&k!='x')return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button)$/.test(t.type))))return;if(document.querySelector('#dlg.on,#cpm.on,#exm.on'))return;
e.preventDefault();const one=sl.size<=1;setMark('col',k=='p'?'green':'red');if(one)navPhoto(1)});
// Toque: arrastar o dedo para os lados passa as fotos
{let sx=null,sy=0;const v=document.querySelector('.view');
v.addEventListener('pointerdown',e=>{if(!$('#app').classList.contains('toque')||e.pointerType=='mouse'||zoom||tab!='edit')return;sx=e.clientX;sy=e.clientY});
v.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)navPhoto(dx<0?1:-1)});
v.addEventListener('pointercancel',()=>{sx=null})}
applyLay(LAY());
})();

