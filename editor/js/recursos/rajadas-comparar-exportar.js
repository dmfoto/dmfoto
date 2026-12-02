// ===== etapa 2: rajadas (melhor foto), comparar lado a lado, logo na marca d'água, modelos de exportação =====
(function(){
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return false}return true};
const say=t=>{$('#st').textContent=t};
// ---------- hora exata de cada foto (EXIF), para achar as rajadas ----------
const asc=e=>e?String.fromCharCode(...e.v).replace(/\0.*$/,'').trim():'';
async function shotTime(p){try{const m=await exifSrc(p.raw?{raw:p.raw}:{f:p.f.slice(0,262144)});if(m){const g=(L,t)=>L.find(e=>e.tag==t);const d=asc(g(m.ie,0x9003))||asc(g(m.i0,0x132));const mm=d.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/);
if(mm){const ss=asc(g(m.ie,0x9291));return Date.UTC(+mm[1],mm[2]-1,+mm[3],+mm[4],+mm[5],+mm[6])+(ss?Math.round(parseFloat('0.'+ss.replace(/\D/g,''))*1000):0)}}}catch(_){}
return 0}
let tBusy=false;
async function times(){if(tBusy)return;tBusy=true;let n=0;for(const p of P.slice()){if(p.t===undefined){p.t=await shotTime(p);if(++n%25==0)await new Promise(r=>setTimeout(r,0))}}tBusy=false;bursts();strip()}
// rajada = fotos da mesma câmera com menos de 1 segundo entre uma e outra
function relBlur(){const by={};P.forEach(p=>{if(p.del)return;(by[p.cam||'']=by[p.cam||'']||[]).push(p)});P.forEach(p=>{delete p.rel});Object.values(by).forEach(L=>{if(L.length<8)return;const v=L.map(p=>p.score).sort((a,b)=>a-b),ref=v[Math.floor(v.length*.75)];L.forEach(p=>{if(p.score<ref*.72)p.rel=1})})}
function bursts(){const L=P.filter(p=>!p.del&&p.t).sort((a,b)=>((a.cam||'')<(b.cam||'')?-1:(a.cam||'')>(b.cam||'')?1:a.t-b.t));P.forEach(p=>{delete p.bg;delete p.best;delete p.bn});let g=[],id=0;
const close=()=>{if(g.length>=2){id++;let b=g[0];g.forEach(p=>{if((p.score||0)>(b.score||0))b=p});g.forEach((p,i)=>{p.bg=id;p.bn=g.length;p.bi=i+1});b.best=true}g=[]};
L.forEach(p=>{const q=g[g.length-1];if(q&&(q.cam||'')==(p.cam||'')&&p.t-q.t<=1000)g.push(p);else{close();g=[p]}});close();window.__nb=id}
// mostra "só a melhor de cada rajada"
window.__bestOnly=false;
const fl=$('#flt'),bb=document.createElement('button');bb.id='xbest';bb.title='Mostra só a foto mais nítida de cada rajada (sequência de fotos com menos de 1 segundo entre elas)';fl.querySelector('[data-f=sharp]').after(bb);
const bk=document.createElement('button');bk.id='xbkeep';bk.title='Manda para a Lixeira as outras fotos de cada rajada, ficando só a mais nítida';bb.after(bk);
function bUI(){const nb=window.__nb||0,rest=P.filter(p=>!p.del&&p.bg&&!p.best).length;bb.textContent=window.__bestOnly?`★ Só as melhores`:`Rajadas (${nb})`;bb.classList.toggle('on',!!window.__bestOnly);bb.style.display=nb?'':'none';bk.textContent=`Apagar as outras (${rest})`;bk.style.display=nb&&rest&&window.__bestOnly?'':'none';
const v=vis(),el=$('#strip');v.forEach(([p],k)=>{const d=el.children[k];if(!d||!p.bg)return;const s=document.createElement('span');s.className='bst'+(p.best?' best':'');s.textContent=p.best?`★ Melhor`:`${p.bi}/${p.bn}`;s.title=p.best?`A mais nítida de uma rajada de ${p.bn} fotos`:`Foto ${p.bi} de uma rajada de ${p.bn}`;d.appendChild(s);if(!p.best&&!window.__bestOnly)d.classList.add('bdim')})}
bb.onclick=()=>{window.__bestOnly=!window.__bestOnly;strip();const v=vis();if(v.length&&!v.some(x=>x[1]==cur))sel(v[0][1]);say(window.__bestOnly?'Mostrando só a foto mais nítida de cada rajada.':'Mostrando todas as fotos.')};
bk.onclick=()=>{const ix=P.map((p,i)=>[p,i]).filter(([p])=>!p.del&&p.bg&&!p.best).map(x=>x[1]);if(window.trashIx)window.trashIx(ix)};
// Rajadas / "Melhor" desligado a pedido: nas miniaturas só aparece a marca de desfocada
window.__bestOnly=false;{const s0=strip;strip=function(){const r=s0.apply(this,arguments);bb.style.display='none';bk.style.display='none';return r}}
// ---------- comparar lado a lado (2 a 4 fotos) ----------
const cv=document.createElement('div');cv.id='cmpv';cv.setAttribute('role','dialog');cv.setAttribute('aria-label','Comparar fotos');document.body.appendChild(cv);
let CI=[],fo=0,urls=[];
const bc=document.createElement('button');bc.id='xcmp';bc.className='xt';bc.textContent='Comparar (C)';bc.title='Selecione de 2 a 4 fotos (Ctrl+clique) e compare lado a lado';$('#xst').before(bc);
function openCmp(){const ix=[...sl].filter(i=>P[i]&&!P[i].del).slice(0,4);if(ix.length<2){say('Para comparar, selecione de 2 a 4 fotos com Ctrl+clique (⌘ no Mac).');return}CI=ix;fo=0;urls.forEach(u=>URL.revokeObjectURL(u));urls=CI.map(i=>URL.createObjectURL(P[i].f));cv.classList.remove('z');renderCmp();cv.classList.add('on')}
function renderCmp(){const n=CI.length,cols=n==2?2:n==3?3:2;
cv.innerHTML=`<div class="ch"><b>Comparar ${n} fotos</b><span class="mu">Clique na foto para ampliar todas no mesmo ponto · 1–5 dá estrelas · ← → muda a foto ativa · Esc fecha</span><span class="sp"></span><button data-c="close" class="main">Fechar</button></div><div class="cg" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${CI.map((i,k)=>{const p=P[i];return `<div class="cc${k==fo?' f':''}" data-k="${k}"><div class="ci"><img src="${urls[k]}" alt=""></div><div class="cf"><b>${escH(p.f.name||'')}</b>${p.best?'<span class="best">★ Melhor da rajada</span>':''}${p.fsh!=null?`<span class="mu">nitidez do rosto ${p.fsh}</span>`:''}<span class="st">${'★'.repeat(p.rate||0)}</span><span class="sp"></span><button data-c="ok" class="${p.col=='green'?'ok':''}">✓ Aprovar</button><button data-c="no">✕ Recusar</button></div></div>`}).join('')}</div>`}
const closeCmp=()=>{cv.classList.remove('on');cv.innerHTML='';urls.forEach(u=>URL.revokeObjectURL(u));urls=[];strip()};
cv.addEventListener('click',e=>{const b=e.target.closest('button'),cc=e.target.closest('.cc');if(cc)fo=+cc.dataset.k;
if(b){const k=b.dataset.c;if(k=='close'){closeCmp();return}const p=P[CI[fo]];if(k=='ok')p.col=p.col=='green'?'':'green';if(k=='no')p.col=p.col=='red'?'':'red';renderCmp();return}
const ci=e.target.closest('.ci');if(ci){const img=ci.querySelector('img'),r=img.getBoundingClientRect(),ox=((e.clientX-r.left)/r.width*100).toFixed(1),oy=((e.clientY-r.top)/r.height*100).toFixed(1);const z=!cv.classList.contains('z');cv.classList.toggle('z',z);cv.querySelectorAll('.ci img').forEach(im=>{im.style.transformOrigin=`${ox}% ${oy}%`;im.style.transform=z?'scale(3)':''})}
cv.querySelectorAll('.cc').forEach((d,k)=>d.classList.toggle('f',k==fo))});
addEventListener('keydown',e=>{if(!cv.classList.contains('on'))return;e.stopPropagation();const k=e.key;if(k=='Escape'){e.preventDefault();closeCmp()}else if(k=='ArrowRight'||k=='ArrowLeft'){e.preventDefault();fo=(fo+(k=='ArrowRight'?1:-1)+CI.length)%CI.length;cv.querySelectorAll('.cc').forEach((d,i)=>d.classList.toggle('f',i==fo))}else if(/^[1-5]$/.test(k)){const p=P[CI[fo]];p.rate=p.rate==+k?0:+k;renderCmp()}else if(k=='p'||k=='P'){P[CI[fo]].col='green';renderCmp()}else if(k=='x'||k=='X'){P[CI[fo]].col='red';renderCmp()}},true);
bc.onclick=openCmp;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||(e.key!='c'&&e.key!='C'))return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button|radio)$/.test(t.type))))return;if(document.querySelector('#exm.on,#dlg.on,#cpm.on,#delm.on,#cmpv.on'))return;e.preventDefault();openCmp()});
{const s0=strip;strip=function(){const r=s0.apply(this,arguments);const n=[...sl].filter(i=>P[i]&&!P[i].del).length;bc.classList.toggle('main',n>=2&&n<=4);return r}}
// ---------- logo na marca d'água ----------
const wmRow=$('#exWm').closest('.exr');$('#exWm').parentNode.lastChild.textContent=" Colocar marca d'água nas fotos";
const lr=document.createElement('div');lr.className='exr';lr.style.marginTop='8px';lr.innerHTML=`<label><input type="radio" name="wmk" value="t"> Texto</label><label><input type="radio" name="wmk" value="i"> Logo (imagem PNG)</label><button id="exWmLogo">Escolher logo…</button><img id="exWmLogoPrev" alt="" hidden><input type="file" id="exWmFile" accept="image/png,image/webp,image/jpeg,image/svg+xml" hidden><span class="mu" id="exWmInfo"></span>`;wmRow.after(lr);
let img=null;const loadImg=u=>new Promise(res=>{if(!u)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u});
const setMode=m=>{document.querySelectorAll('input[name=wmk]').forEach(r=>r.checked=r.value==m);window.__wmMode=m;LS('dmWmMode',m);$('#exWmT').style.display=m=='i'?'none':''};
(async()=>{const u=LS('dmWmLogo');img=await loadImg(u);if(img){$('#exWmLogoPrev').src=u;$('#exWmLogoPrev').hidden=false}setMode(LS('dmWmMode')=='i'&&img?'i':'t')})();
lr.addEventListener('change',e=>{if(e.target.name=='wmk'){if(e.target.value=='i'&&!img){$('#exWmFile').click();setMode('t');return}setMode(e.target.value)}});
$('#exWmLogo').onclick=()=>$('#exWmFile').click();
$('#exWmFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});const i=await loadImg(u);if(!i){$('#exWmInfo').textContent='Não consegui abrir essa imagem.';return}
img=i;$('#exWmLogoPrev').src=u;$('#exWmLogoPrev').hidden=false;$('#exWmInfo').textContent=LS('dmWmLogo',u)?'Logo salva neste computador.':'Logo grande demais para guardar; vale só até fechar o programa.';setMode('i');$('#exWm').checked=true;$('#exWm').dispatchEvent(new Event('input',{bubbles:true}))};
{const d0=drawWM;drawWM=function(x,w,h){if(window.__wmMode=='i'&&img&&WM){const o=WM,lw=Math.round(w*o.s*2.5/100),lh=Math.round(lw*img.height/img.width),m=Math.round(w*.02);let px=w-lw-m,py=h-lh-m;if(o.p=='bl')px=m;else if(o.p=='bc')px=(w-lw)/2;else if(o.p=='c'){px=(w-lw)/2;py=(h-lh)/2}x.save();x.globalAlpha=o.o;x.drawImage(img,px,py,lw,lh);x.restore();return}return d0.apply(this,arguments)}}
// ---------- modelos de exportação ----------
const F_=['size','q','exPat','exSub','exWm','exWmT','exWmP','exWmS','exWmO'];
const BUILT=[{n:'Instagram',v:{size:'1080',q:'85',exPat:'{original}',exSub:'none',exWm:true}},{n:'Cliente (alta qualidade)',v:{size:'0',q:'95',exPat:'{original}',exSub:'none',exWm:false}},{n:'Imprensa',v:{size:'2048',q:'90',exPat:'{original}',exSub:'none',exWm:false}},{n:'Por atleta',v:{size:'2048',q:'90',exPat:'{atleta}_{n}',exSub:'ath',exWm:true}}];
const mine=()=>{try{return JSON.parse(LS('dmExpModels')||'[]')}catch(_){return[]}};
const sec=document.createElement('div');sec.innerHTML='<div class="exh">Modelos prontos</div><div id="exModels"></div>';$('#exMode').parentNode.before(sec);
function mUI(){const M=mine();$('#exModels').innerHTML=BUILT.map((m,i)=>`<button data-m="b${i}">${escH(m.n)}</button>`).join('')+M.map((m,i)=>`<span class="md"><button data-m="u${i}">${escH(m.n)}</button><button class="x" data-del="${i}" aria-label="Apagar modelo ${escH(m.n)}">×</button></span>`).join('')+'<span id="exMSave" style="display:inline-flex;gap:6px"><input id="exMName" placeholder="Nome do modelo" maxlength="30" style="width:150px"><button id="exMAdd">+ Salvar como modelo</button></span>'}
function apply(v){F_.forEach(k=>{if(!(k in v))return;const e=$('#'+k);if(!e)return;if(e.type=='checkbox')e.checked=!!v[k];else e.value=v[k];e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});if(v.wmk)setMode(v.wmk=='i'&&img?'i':'t');const qv=$('#qv');if(qv)qv.textContent=$('#q').value+'%'}
$('#exm').addEventListener('click',e=>{const b=e.target.closest('#exModels button');if(!b)return;if(b.dataset.m){const m=b.dataset.m[0]=='b'?BUILT[+b.dataset.m.slice(1)]:mine()[+b.dataset.m.slice(1)];if(m){apply(m.v);say(`Modelo "${m.n}" aplicado.`);$('#exMsg').textContent=`Modelo "${m.n}" aplicado.`}}
else if(b.dataset.del!==undefined){const M=mine();M.splice(+b.dataset.del,1);LS('dmExpModels',JSON.stringify(M));mUI()}
else if(b.id=='exMAdd'){const n=($('#exMName').value||'').trim();if(!n){$('#exMName').focus();return}const v={};F_.forEach(k=>{const e=$('#'+k);if(e)v[k]=e.type=='checkbox'?e.checked:e.value});v.wmk=window.__wmMode||'t';const M=mine().filter(m=>m.n!==n);M.push({n,v});LS('dmExpModels',JSON.stringify(M));mUI();$('#exMsg').textContent=`Modelo "${n}" salvo.`}});
mUI();
})();


