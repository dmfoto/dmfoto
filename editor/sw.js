// DM Editor: funciona sem internet e se atualiza sozinho.
// A tela principal vem sempre da internet quando houver conexão (a cópia guardada é só para quando estiver offline).
// Ao publicar uma versão nova, troque o V abaixo.
const V='dm-editor-v32',ARQ=['./','./index.html','./baixar.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png',
  './css/editor.css','./js/dados-raw.js','./js/nucleo.js','./js/recursos/layouts.js','./js/recursos/topo-layout.js','./js/recursos/lixeira.js','./js/recursos/ferramentas.js','./js/recursos/rajadas-comparar-exportar.js','./js/recursos/galeria-looks.js','./js/recursos/desfocadas-revisao.js','./js/recursos/desfocadas-busca.js','./js/recursos/tour.js','./js/recursos/arquivos.js','./js/recursos/exportar-lote.js','./js/recursos/comandos-texto.js','./js/recursos/auto-inteligente.js'];
// cache:'reload' ignora a cópia do navegador e baixa os arquivos de novo do site
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(ARQ.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys(),old=ks.filter(x=>x!==V);
  await Promise.all(old.map(x=>caches.delete(x)));
  await self.clients.claim();
  // havia versão antiga aberta: recarrega as janelas para mostrar a nova
  if(old.length){const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>{try{c.navigate(c.url)}catch(_){}})}
})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const page=r.mode==='navigate'||/\.(html|js|css)$/.test(u.pathname)||u.pathname.endsWith('/');
  if(page){// internet primeiro; sem internet, usa a cópia guardada
    e.respondWith(fetch(u.href,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(u.pathname,cp)).catch(()=>{})}return res})
      .catch(()=>caches.match(u.pathname).then(m=>m||caches.match(r,{ignoreSearch:true})).then(m=>m||caches.match('./index.html'))));return}
  // outros arquivos (ícones, detector de rostos): usa o guardado; se não tiver, baixa e guarda para funcionar sem internet
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{})}return res})))});
