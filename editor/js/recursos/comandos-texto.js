// ===== comandos por texto: entende frases de fotógrafo e aplica foto a foto =====
(function(){
// novos ajustes que o texto conhece
CN.sharp='Nitidez';CN.nr='Redução de ruído';CN.vig='Vinheta';
const iTex=CT.findIndex(x=>x[0]=='tex');
CT.splice(iTex<0?CT.length:iTex,0,['sharp',/nitidez/],['nr',/\bruido\b|granulad\w*|granulacao/],['vig',/vinheta/]);

// traduz o jeito de falar do fotógrafo para comandos que o programa aplica
const forte=s=>/forte|bem\b|bastante|muito|intens/.test(s)?' bastante':/leve|pouco|sutil|suave/.test(s)?' um pouco':'';
const RULES=[
// cor nas sombras / realces (ex.: "sombras com tom mais forte azulado estilo cinema")
[/\b(sombras?|escuros?|areas escuras)\b([^,.;]{0,35}?)\b(azul\w*|fri[ao]s?|gelad\w*|cian\w*)\b/g,(m,a,b)=>' cor das sombras mais fria'+forte(b)+' , '],
[/\b(sombras?|escuros?|areas escuras)\b([^,.;]{0,35}?)\b(quent\w*|amarel\w*|laranj\w*|dourad\w*)\b/g,(m,a,b)=>' cor das sombras mais quente'+forte(b)+' , '],
[/\b(realces?|altas? luzes|luzes|areas claras)\b([^,.;]{0,35}?)\b(quent\w*|amarel\w*|laranj\w*|dourad\w*)\b/g,(m,a,b)=>' cor dos realces mais quente'+forte(b)+' , '],
[/\b(realces?|altas? luzes|areas claras)\b([^,.;]{0,35}?)\b(azul\w*|fri[ao]s?)\b/g,(m,a,b)=>' cor dos realces mais fria'+forte(b)+' , '],
// sombra marcada = sombras e pretos mais fundos, um pouco mais de contraste
[/\bsombras?\s+(bem\s+|mais\s+)?(marcad\w*|profund\w*|dens\w*|carregad\w*|fort\w*|dur\w*|pesad\w*|fechad\w*)/g,' diminuir sombras 25 , diminuir pretos 15 , aumentar contraste 12 , '],
[/\bsombras?\s+(bem\s+|mais\s+)?(abert\w*|lev\w*|suav\w*)/g,' aumentar sombras 25 , '],
// nitidez
[/\b(boa|mais|bastante|muita|alta|otima|bem|com)\s+(nitidez|definicao)\b|\bnitid[ao]s?\b|\b(mais|bem)\s+definid\w*/g,' aumentar nitidez 35 , '],
[/\b(sem|tirar|tira|remover|limpar)\s+(o\s+)?(ruido|granulado|granulacao)\b/g,' aumentar ruido 45 , '],
[/\breducao de ruido\b/g,' ruido '],
// cores vivas
[/\bcores?\s+(mais\s+|bem\s+)?(viv\w*|fort\w*|intens\w*|saturad\w*|chamativ\w*)/g,(m)=>' aumentar vibracao '+(/bem|muito|bastante|fort/.test(m)?45:30)+' , aumentar saturacao 10 , '],
[/\bcores?\s+(mais\s+)?(suav\w*|apagad\w*|leve\w*)/g,' diminuir saturacao 15 , '],
// "estilo cinema" não liga o Cinematográfico sozinho: ele só entra quando a pessoa mexe nele
[/\b(estilo|tipo|cara de|look|clima de)\s+(de\s+)?(cinema|filme|cinematografic\w*)/g,' '],
// claridade
[/\b(um\s+)?pouc[ao]\s+de\s+claridade/g,' aumentar claridade 12 , '],
[/\b(muita|bastante)\s+claridade/g,' aumentar claridade 40 , '],
// exposição foto a foto
[/\b(nivel\w*|iguala\w*|igual\w*|uniformiz\w*|padroniz\w*|corrig\w*|acert\w*|equilibr\w*|arrum\w*)\s+(a\s+|as\s+)?(e[xs]posi[cs]\w*|luz|luminosidade|brilho)/g,' exposicao automatica , '],
[/\be[xs]posi[cs]ao\s+(corret\w*|cert\w*|ideal|perfeit\w*|igual\w*|nivelad\w*|padrao)/g,' exposicao automatica , '],
// palavras que não mudam nada
[/\bque\s+nao\s+(afete|estrague|prejudique|exagere|fique)[^,.;]*/g,' '],
[/\b(nessa|nesta|essa|esta|nessas|nestas|em todas as|todas as|em todas|todas)\s+(fotos?|imagens?)\b/g,' '],
[/\b(eu\s+)?(quero|queria|gostaria de|preciso|vamos|pode)\b/g,' '],[/\b(deixar|deixa|deixe|fique|ficar|colocar|coloca|botar)\s+(ela|elas|a foto|as fotos)?\s*(com|mais)?\b/g,' '],
[/\btambem\b|\balem disso\b|\be ainda\b/g,' , ']];
function prep(raw){let t=nz(raw);for(const[re,to]of RULES)t=t.replace(re,to);return t.replace(/\s*,\s*(,\s*)+/g,' , ').replace(/^\s*,|,\s*$/g,'').replace(/\s+/g,' ').trim()}
window.cmdPrep=prep;
// pedido direto ('cores vivas, sombra marcada…') faz exatamente o que foi pedido; o modo 'cena' fica só para quando a frase descreve a situação da foto
const CENA=/\b(dia|noite|manha|tarde|nublad\w*|chuv\w*|sol\b|ensolarad\w*|por do sol|entardecer|amanhecer|ginasio|quadra coberta|indoor|ambiente interno|estadio|refletor\w*|luz artificial|contraluz|contra a luz|tirada|fotografad\w*|neblina|nevoeiro|sombra de arvore)\b/;
{const s0=sceneCmd;sceneCmd=function(raw){const t=nz(raw);if(!CENA.test(t)){const r=parseCmd(raw);if(r.ops.length)return false}return s0.apply(this,arguments)}}
{const p0=parseCmd;parseCmd=function(raw){const r=p0.call(this,prep(raw));
// frases genéricas que sobraram ("com", "ela") não contam como erro
r.bad=r.bad.filter(b=>nz(b).replace(/[^a-z]/g,'').length>3&&!/^(com|e|a|o|de|da|do|mais|ela|elas)$/.test(nz(b).trim()));return r}}
// onde aplicar: entende "em todas as fotos" e "nessa foto"
{const c0=cmdEdits;cmdEdits=function(txt,keep){const t=nz(txt||''),s=$('#cmS');
if(/\b(todas|todos)\b.{0,20}\b(fotos?|imagens?)\b|\bem todas\b|\bnivel\w*|\biguala\w*|\bpadroniz\w*|\buniformiz\w*/.test(t))s.value='all';
else if(/\b(nessa|nesta|essa|esta)\s+foto\b/.test(t))s.value='cur';
// nivelar: cada foto é medida já com os ajustes dela e levada ao mesmo brilho do assunto (auto-inteligente.js)
window.__expTarget=null;const ix=s.value=='all'?vis().map(x=>x[1]):s.value=='sel'&&sl.size?[...sl]:[];
if(ix.length>1&&/exposicao automatica/.test(prep(txt))&&window.autoMeas){const md=ix.map(i=>{try{const m=autoMeas(P[i]);return m?m.key:null}catch(_){return null}}).filter(v=>v!=null).sort((a,b)=>a-b);if(md.length)window.__expTarget=Math.min(.6,Math.max(.42,md[md.length>>1]))}
let r;try{r=c0.apply(this,arguments)}finally{window.__expTarget=null}
// nitidez e redução de ruído não ficam abaixo de zero
P.forEach(p=>{if(p&&p.s){if(p.s.sharp<0)p.s.sharp=0;if(p.s.nr<0)p.s.nr=0}});if(cur>=0){sync();draw()}return r}}
// botão Nivelar exposição (nos Ajustes)
{const wb=$('#xwb'),bt=document.createElement('button');bt.id='xlev';bt.title='Analisa cada foto e acerta a exposição de uma por uma, deixando todas no mesmo nível (não copia o mesmo valor)';bt.textContent='☀ Nivelar exposição de todas as fotos';bt.style.cssText='width:100%;margin:0 0 8px';(wb||$('#sl')).after(bt);bt.onclick=()=>{$('#cmS').value='all';cmdEdits('nivelar a exposição de todas as fotos');const o=$('#cmo');if(o)$('#st').textContent=o.textContent}}
// exemplos no campo
const ta=$('#cmd');if(ta)ta.placeholder='Descreva a edição. Ex.: deixar mais quente, cores vivas, sombra marcada, boa nitidez, um pouco de claridade e sombras azuladas estilo cinema. Ou: nivelar a exposição de todas as fotos.';
})();
