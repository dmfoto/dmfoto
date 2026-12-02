// ===== importar pela janela do computador: a foto fica no lugar dela, o programa guarda só o endereço =====
(function(){
const say=t=>{$('#st').textContent=t};
const EXT=/\.(jpe?g|png|webp|tiff?|heic|cr2|cr3|crw|nef|nrw|arw|srf|sr2|dng|raf|orf|rw2|pef|srw|3fr|erf|kdc|mrw|rwl|iiq)$/i;
const can=!!(window.showOpenFilePicker&&window.showDirectoryPicker);
async function pickFiles(){try{const hs=await showOpenFilePicker({id:'dmimp',multiple:true,types:[{description:'Fotos (JPG e RAW)',accept:{'image/*':['.jpg','.jpeg','.png','.webp','.tif','.tiff','.heic','.cr2','.cr3','.crw','.nef','.nrw','.arw','.dng','.raf','.orf','.rw2','.pef','.srw']}}]});
const fs=[];for(const h of hs){const f=await h.getFile();f.__h=h;f.__path=f.name;fs.push(f)}if(fs.length)ingest(fs)}catch(e){if(e&&e.name!=='AbortError')say('Não consegui abrir essas fotos: '+e.message)}}
async function pickDir(){let dh;try{dh=await showDirectoryPicker({id:'dmdir',mode:'read'})}catch(e){if(e&&e.name!=='AbortError')say('Não consegui abrir essa pasta: '+e.message);return}
say('Lendo a pasta “'+dh.name+'”…');const id=LIB.newKey();await LIB.saveDir(id,dh);const fs=[];
const walk=async(d,base)=>{for await(const [n,h] of d.entries()){if(h.kind=='file'){if(EXT.test(n)){const f=await h.getFile();f.__h=h;f.__dir=id;f.__path=base+'/'+n;fs.push(f)}}else await walk(h,base+'/'+n)}};
try{await walk(dh,dh.name)}catch(e){say('Erro ao ler a pasta: '+e.message);return}if(!fs.length){say('Nenhuma foto encontrada em “'+dh.name+'”.');return}ingest(fs)}
if(can){const fi=$('#file'),fd=$('#fdir'),c0=HTMLInputElement.prototype.click;fi.click=function(){pickFiles()};fd.click=function(){pickDir()};}
// mostra onde a foto está no computador
const pos=()=>{const p=P[cur];const e=$('#xpos');if(!e||!p||grid)return;const path=p.orig&&p.orig.__path;if(path&&!e.textContent.includes(' · ')){e.textContent+=' · '+path;e.title='A foto está no seu computador em: '+path}};
{const s0=strip;strip=function(){const r=s0.apply(this,arguments);pos();return r}}
{const s1=sel;sel=async function(){const r=await s1.apply(this,arguments);setTimeout(pos,0);return r}}
// aviso para reconectar fotos (permissão do computador) ou procurar as que mudaram de lugar
const bar=document.createElement('div');bar.id='xrec';document.querySelector('main').prepend(bar);
window.recUI=function(){const n=LIB.pend().length,g=LIB.gone().size;if(!n){bar.innerHTML='';bar.style.display='none';return}bar.style.display='flex';
bar.innerHTML=`<b>${n} foto(s) ${g?'não estão mais no lugar de antes':'precisam de permissão para abrir'}</b><span class="mu">${g?'Elas foram movidas ou renomeadas. Mostre a pasta onde estão agora; as edições continuam guardadas.':'As fotos ficam nas pastas do seu computador. Clique para o programa voltar a abrir.'}</span><span class="sp"></span>${g?'':'<button data-r="ok" class="main">Reconectar fotos</button>'}<button data-r="find">Procurar a pasta…</button>`};
bar.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r=='ok'){const n=await LIB.reconnect();if(n)location.reload();else say('Permissão não concedida. Clique de novo ou use “Procurar a pasta…”.')}
else if(b.dataset.r=='find'){try{const dh=await showDirectoryPicker({id:'dmdir',mode:'read'});const n=await LIB.relink(dh);if(n){say(n+' foto(s) encontrada(s). Abrindo…');setTimeout(()=>location.reload(),400)}else say('Nenhuma das fotos foi encontrada nessa pasta.')}catch(e){if(e&&e.name!=='AbortError')say(e.message)}}});
// explicação em Layout > Avançado
new MutationObserver(()=>{const a=document.querySelector('#tpop .adv');if(a&&!a.querySelector('#tWhere')){const s=document.createElement('span');s.id='tWhere';s.style.flexBasis='100%';s.textContent=can?'Onde ficam as fotos: no lugar original do seu computador. O programa guarda só as edições e o endereço de cada foto (fotos arrastadas para dentro ganham uma cópia).':'Neste navegador o programa guarda uma cópia das fotos. No Chrome ou Edge ele usa as fotos direto das suas pastas.';a.appendChild(s)}}).observe(document.body,{childList:true,subtree:true});
})();
