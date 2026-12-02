// ===== exportar em lote: escolhe a pasta uma vez (Chrome/Edge) ou entrega um .zip (outros navegadores) =====
(function(){
// tabela do CRC32 e montagem de um .zip simples (sem compressão: JPG já é comprimido)
const CRC=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC[n]=c>>>0}
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
async function makeZip(items){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
for(const it of items){const data=new Uint8Array(await it.blob.arrayBuffer()),nm=enc.encode(it.name),cr=crc32(data);
const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,cr,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);
parts.push(h.buffer,nm,data);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,cr,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(c.buffer,nm);off+=30+nm.length+data.length}
const csz=cen.reduce((a,b)=>a+(b.byteLength||b.length),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,items.length,true);e.setUint16(10,items.length,true);e.setUint32(12,csz,true);e.setUint32(16,off,true);
return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}
let ZIP=null;
{const s0=saveBlob;saveBlob=async function(blob,name,dh){if(ZIP&&!dh){ZIP.push({name,blob});return}return s0.apply(this,arguments)}}
{const r0=run;run=async function(list,opt){
// Chrome/Edge: na primeira exportação pergunta a pasta de destino, e todas as fotos vão juntas para lá
if(!dirH&&window.showDirectoryPicker&&list&&list.length){try{dirH=await showDirectoryPicker({id:'dmexp',mode:'readwrite'});$('#dirn').textContent='Pasta: '+dirH.name}catch(e){if(e&&e.name==='AbortError'){$('#exMsg').textContent='Exportação cancelada: escolha a pasta onde salvar as fotos.';return}}}
if(!dirH&&list&&list.length>1)ZIP=[];
try{return await r0.apply(this,arguments)}finally{if(ZIP){const items=ZIP;ZIP=null;if(items.length){$('#st').textContent='Juntando '+items.length+' fotos num arquivo .zip…';const z=await makeZip(items),a=document.createElement('a'),d=new Date();a.href=URL.createObjectURL(z);a.download='DM Editor '+d.toISOString().slice(0,10)+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);$('#st').textContent=items.length+' fotos exportadas num único arquivo .zip (Downloads).'}}}}}
})();
