// ===== automático inteligente: edita, mede a foto JÁ editada e corrige até ficar no ponto =====
// Em vez de chutar os valores olhando só a foto original, desenha uma versão pequena da foto com os ajustes,
// mede o resultado (brilho do assunto, estouros, sombras, pretos, contraste, cor) e acerta cada ajuste por busca.
(function(){
let aR=null,texOf=null,buf=null,Ls=null;
const TK=.46;   // brilho médio do assunto (centro da foto pesa mais), em 0–1
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),R2=v=>Math.round(v*100)/100;
function ready(p){if(!p||!p.tc)return false;try{aR=aR||new R(document.createElement('canvas'))}catch(_){return false}
if(texOf!==p){aR.tex(p.tc,p.tc.width,p.tc.height);texOf=p}return true}
// desenha a foto com os ajustes s e mede o resultado
function meas(p,s){const r=p.r||{x:0,y:0,w:1,h:1},k=Math.min(1,256/Math.max(p.tc.width*r.w,p.tc.height*r.h)),w=Math.max(8,Math.round(p.tc.width*r.w*k)),h=Math.max(8,Math.round(p.tc.height*r.h*k));
aR.draw(s,r,w,h,ld(p),p.rot);const g=aR.g,n=w*h;if(!buf||buf.length<n*4){buf=new Uint8Array(n*4);Ls=new Float32Array(n)}g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,buf);
const hist=new Uint32Array(256);let sS=0,nS=0;
for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){const R0=buf[i*4],G0=buf[i*4+1],B0=buf[i*4+2],l=(.2126*R0+.7152*G0+.0722*B0)/255;Ls[i]=l;hist[Math.min(255,l*255|0)]++;
const mx=Math.max(R0,G0,B0),mn=Math.min(R0,G0,B0);if(l>.06&&l<.95&&mx>0){sS+=(mx-mn)/mx;nS++}}
const pct=f=>{let a=0,t=f*n;for(let v=0;v<256;v++){a+=hist[v];if(a>=t)return(v+.5)/255}return 1},p97=pct(.97);
let ks=0,kw=0;for(let i=0,y=0;y<h;y++){const dy=(y/h-.45)/.32;for(let x=0;x<w;x++,i++){const l=Ls[i];if(l>p97)continue;const dx=(x/w-.5)/.32,wt=Math.exp(-(dx*dx+dy*dy)/2);ks+=l*wt;kw+=wt}}
let clip=0,crush=0;for(let v=248;v<256;v++)clip+=hist[v];for(let v=0;v<3;v++)crush+=hist[v];
return{key:kw?ks/kw:.5,pct,clip:clip/n,crush:crush/n,sat:nS?sS/nS:0}}
// busca o valor de um ajuste (entre a e b) para a medida chegar no alvo; up=true quando a medida sobe junto com o ajuste
function solve(p,s,k,a,b,f,tg,up,it){it=it||7;for(let i=0;i<it;i++){const m=(a+b)/2;s[k]=m;const v=f(meas(p,s));if((v<tg)===up)a=m;else b=m}s[k]=R2((a+b)/2);return s[k]}
const keyOf=m=>m.key;
// exposição certa para o assunto; protege os realces depois
function fixExp(p,s,tg){solve(p,s,'exp',-2,2,keyOf,tg||TK,true,8);
let m=meas(p,s);if(m.clip>.006){const h0=s.hi||0;solve(p,s,'hi',-1,h0,x=>x.clip,.004,true,6)}return s}
function best(p){const t=stats(p),s={...DEF};
// balanço de branco suave (cinza médio da foto)
const tp=t&&t.m>=50?clamp((t.B-t.R)/(.25*(t.B+t.R))*.7,-.6,.6):0;s.temp=R2(Math.abs(tp)<.12?0:clamp(tp*.25,-.08,.08));
s.clar=.12;s.tex=.08;
// exposição: foto clara de dia continua clara; só corrige o que está escuro de verdade ou clara demais
const m0=meas(p,s),k0=m0.key,tg=k0<.4?.45:k0>.6?Math.max(.6,k0-.03):k0+(.5-k0)*.3;
for(let pass=0;pass<2;pass++){
solve(p,s,'exp',-1.5,2,keyOf,tg,true,8);let m=meas(p,s);
// realces: segura o que estoura (céu, camisa branca); se a foto não tem nenhum branco, abre os brancos
if(m.clip>.004)solve(p,s,'hi',-1,0,x=>x.clip,.004,true,6);else if(m.pct(.99)<.86)solve(p,s,'wh',0,.3,x=>x.pct(.99),.92,true,6);
// sombras: abre se a parte escura está fechada demais; fecha se a foto está lavada
m=meas(p,s);const p10=m.pct(.1);if(p10<.1)solve(p,s,'sh',0,.6,x=>x.pct(.1),.12,true,6);else if(p10>.3)solve(p,s,'sh',-.4,0,x=>x.pct(.1),.24,true,6);
// pretos: só mexe se o preto virou cinza ou se tem muito preto chapado
m=meas(p,s);if(m.pct(.01)>.08)solve(p,s,'bl',-.2,0,x=>x.pct(.01),.05,true,6);else if(m.crush>.05)solve(p,s,'bl',0,.25,x=>-x.crush,-.04,true,6);
// contraste: só corrige foto lavada ou dura demais
m=meas(p,s);const sp=m.pct(.95)-m.pct(.05);if(sp<.58)solve(p,s,'con',0,.3,x=>x.pct(.95)-x.pct(.05),.64,true,6);else if(sp>.88)solve(p,s,'con',-.25,0,x=>x.pct(.95)-x.pct(.05),.84,true,6);}
// cores: vibração até as cores ficarem vivas (relativo à própria foto); saturação só se ainda faltar
let m=meas(p,s);const ST=clamp(m.sat*1.35,m.sat+.04,.34);if(m.sat<ST){solve(p,s,'vib',0,.5,x=>x.sat,ST,true,6);m=meas(p,s);if(m.sat<ST-.02)solve(p,s,'sat',0,.12,x=>x.sat,ST,true,5)}
for(const k in s)if(typeof s[k]=='number'&&k!='exp')s[k]=R2(clamp(s[k],-1,1));
return s}
// substitui o automático antigo
const old=autoSettings;
autoSettings=function(p){try{if(ready(p)){const s=best(p),o={};for(const k in s)if(k in DEF&&s[k]!==0)o[k]=s[k];return o}}catch(e){console.warn('auto',e)}return old.apply(this,arguments)};
// exposição automática (botão Nivelar e texto): mede a foto com os ajustes que ela já tem e acerta só a exposição (e os realces, se estourar)
const av=autoVal;
autoVal=function(p,k){if(k!='exp')return av.apply(this,arguments);try{if(ready(p)){const s={...DEF,...p.s};fixExp(p,s,window.__expTarget||TK);p.s.hi=s.hi;return s.exp}}catch(e){console.warn('auto',e)}return av.apply(this,arguments)};
// várias fotos: faz aos poucos para não travar a tela, mostrando o andamento
autoLook=function(ix){ix=ix.filter(i=>P[i]);if(!ix.length)return;touch(ix,1);const st=$('#st');let j=0;
const step=()=>{const t0=performance.now();while(j<ix.length&&performance.now()-t0<60){const p=P[ix[j++]];p.s={...DEF,...autoSettings(p)};p.look='Automático';p._ld=null}
if(ix.length>1)st.textContent=`Automático: analisando foto ${j} de ${ix.length}…`;if(ix.includes(cur)){sync();draw()}
if(j<ix.length)setTimeout(step,0);else{markTh(ix);st.textContent='Automático aplicado em '+ix.length+' foto(s): cada foto foi analisada (exposição do assunto, realces, sombras, pretos, contraste e cores). Ctrl+Z desfaz.'}};step()};
window.autoMeas=(p,s)=>ready(p)?meas(p,s||p.s):null;
})();
