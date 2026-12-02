// ===== tour da primeira vez (e "Ver o tour" no botão Layout) =====
(function(){
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){}};
const K=window.IS_MAC?'⌘':'Ctrl';
const STEPS=[
{t:'Bem-vindo ao DM Editor! 👋',d:'Em 1 minuto você conhece o programa. Dá para pular a qualquer momento e rever depois no botão <b>Layout</b>.'},
{q:'#ximp',t:'Importe as fotos',d:'Traga as fotos do jogo: <b>arquivos soltos</b> ou a <b>pasta inteira</b>. Também dá para arrastar as fotos para dentro do programa. Funciona com JPG e RAW.'},
{q:'#tree',t:'Suas fotos e pastas',d:'Cada importação vira um grupo aqui. Crie <b>pastas</b> (ex.: “Maringá FC”) e arraste as fotos para organizar.'},
{q:'.tools',t:'Escolha as melhores',d:'Filtre por <b>Nota</b> (estrelas) e <b>Cor</b>. <b>Desfocadas</b> procura fotos tremidas ou com o foco fora da pessoa, e <b>Rajadas</b> mostra só a mais nítida de cada sequência.'},
{q:'#xfoot',t:'Ver e comparar',d:'<b>Grade (G)</b> mostra todas as fotos. Com uma foto aberta: <b>100% (Z)</b> confere o foco e <b>Antes/Depois (\\)</b> mostra a original. Selecione 2 a 4 fotos com '+K+'+clique e aperte <b>C</b> para comparar.'},
{q:'#looks',t:'Edite com um clique',d:'Clique num <b>look</b> e veja a mesma foto em todos os looks lado a lado. Escolheu? O programa pergunta se aplica <b>só nesta</b> ou em <b>todas as fotos</b>.'},
{q:'#sl',t:'Ajuste fino',d:'Luz, contraste e cor aqui. O <b>conta-gotas</b> corrige a cor clicando num ponto branco. Nitidez e redução de ruído ficam em <b>Detalhes</b>. Duplo clique num controle zera.'},
{q:'#xexp',t:'Exporte e entregue',d:'Aqui ficam as fotos editadas por último. <b>Exportar…</b> tem modelos prontos (Instagram, Cliente, Imprensa) e marca d’água com a sua logo. Data, hora e local da foto original são mantidos.'},
{q:'#tlay',t:'Do seu jeito',d:'No botão <b>Layout</b> você troca o layout e as cores do programa. Apagou sem querer? Use <b>'+K+'+Z</b> ou restaure na <b>Lixeira</b>.'},
{t:'Pronto! 🎉',d:'Atalhos úteis: <kbd>←</kbd> <kbd>→</kbd> passar fotos · <kbd>1</kbd>–<kbd>5</kbd> estrelas · <kbd>G</kbd> grade · <kbd>Z</kbd> 100% · <kbd>Delete</kbd> apagar · <kbd>'+K+'+Z</kbd> desfazer. Bom trabalho!'}];
let L=[],k=0,sp=null,cd=null;
const vis=e=>e&&e.offsetParent!==null&&e.getBoundingClientRect().width>8;
function place(){const s=L[k],el=s.q&&document.querySelector(s.q),pad=8;
if(el&&vis(el)){el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect(),y=Math.max(4,r.top-pad),h=Math.min(innerHeight-8,r.bottom+pad)-y;sp.classList.remove('full');Object.assign(sp.style,{left:r.left-pad+'px',top:y+'px',width:r.width+pad*2+'px',height:h+'px'});
const cw=cd.offsetWidth,ch=cd.offsetHeight;let x,yy;if(r.right+pad+16+cw<innerWidth){x=r.right+pad+16;yy=r.top}else if(r.left-pad-16-cw>0){x=r.left-pad-16-cw;yy=r.top}else{x=r.left;yy=r.bottom+pad+16;if(yy+ch>innerHeight)yy=r.top-pad-16-ch}
cd.style.left=Math.max(8,Math.min(x,innerWidth-cw-8))+'px';cd.style.top=Math.max(8,Math.min(yy,innerHeight-ch-8))+'px'}
else{sp.classList.add('full');cd.style.left=(innerWidth-cd.offsetWidth)/2+'px';cd.style.top=(innerHeight-cd.offsetHeight)/2+'px'}}
function show(){const s=L[k];cd.innerHTML=`<h3>${s.t}</h3><p>${s.d}</p><div class="tr"><span class="dots">${L.map((_,i)=>`<i class="${i==k?'on':''}"></i>`).join('')}</span><span class="sp"></span>${k<L.length-1?'<button data-t="skip">Pular</button>':''}${k>0?'<button data-t="prev">Voltar</button>':''}<button data-t="next" class="main">${k==0?'Começar':k==L.length-1?'Concluir':'Próximo'}</button></div>`;requestAnimationFrame(place);cd.querySelector('[data-t=next]').focus()}
function end(){LS('dmTour','1');sp&&sp.remove();cd&&cd.remove();sp=cd=null;removeEventListener('resize',place)}
function start(){if(sp)return;L=STEPS.filter(s=>!s.q||vis(document.querySelector(s.q)));k=0;sp=document.createElement('div');sp.id='tourS';cd=document.createElement('div');cd.id='tourC';cd.setAttribute('role','dialog');cd.setAttribute('aria-label','Tour do programa');document.body.append(sp,cd);
cd.onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t=='skip')end();else if(t=='prev'){k--;show()}else if(k>=L.length-1)end();else{k++;show()}};addEventListener('resize',place);show()}
addEventListener('keydown',e=>{if(!sp)return;e.stopPropagation();if(e.key=='Escape'){e.preventDefault();end()}else if(e.key=='ArrowRight'||e.key=='Enter'){e.preventDefault();if(k>=L.length-1)end();else{k++;show()}}else if(e.key=='ArrowLeft'&&k>0){e.preventDefault();k--;show()}},true);
window.startTour=start;
// primeira vez que o programa abre
if(window.__fresh&&!LS('dmTour'))setTimeout(start,900);
// "Ver o tour" no botão Layout (parte Avançado)
new MutationObserver(()=>{const a=document.querySelector('#tpop .adv');if(a&&!a.querySelector('#tTour')){const b=document.createElement('button');b.id='tTour';b.textContent='Ver o tour do programa';b.onclick=()=>{document.querySelector('#tpop').hidden=true;$('#tlay').setAttribute('aria-expanded','false');start()};a.appendChild(b)}}).observe(document.body,{childList:true,subtree:true});
})();

