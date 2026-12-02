// DM Editor — núcleo: desenho (WebGL), ajustes, biblioteca, RAW, exportação, comandos por texto, grade e atalhos.
const $=s=>document.querySelector(s);
// Cinematográfico zerado uma vez nas fotos já guardadas (antes ele entrava sozinho pelos looks e pelo texto)
const CINE0=(()=>{try{if(localStorage.dmCine0)return 0;localStorage.dmCine0='1';return 1}catch(_){return 0}})();
const DEF={exp:0,con:0,hi:0,sh:0,wh:0,bl:0,temp:0,tint:0,clar:0,tex:0,vib:0,sat:0,cine:0,sharp:0,nr:0,vig:0};
const BAND=[['vermelho',0,35,'#e5484d'],['laranja',30,28,'#f08a24'],['amarelo',60,30,'#e8c53a'],['verde',120,55,'#3fb950'],['aqua',180,50,'#2bc5c5'],['azul',230,55,'#3b82f6'],['roxo',275,40,'#8b5cf6'],['magenta',320,40,'#e04fc4'],['pele',22,20,'#d9a07a']];
const MXK=[];BAND.forEach((b,i)=>'hslk'.split('').forEach(t=>{DEF['m'+t+i]=0;MXK.push('m'+t+i)}));['SH','SS','MH','MS','HH','HS'].forEach(k=>DEF['cg'+k]=0);
function MXG(){let g='if(uMx>.5){vec3 hv=rgb2hsv(c);float hd=hv.x*360.,gt=smoothstep(.03,.14,hv.y)*smoothstep(.04,.16,hv.z),dh=0.,ds=0.,dl=0.,dk=0.,d,w;\n';
BAND.forEach(([n,hc,wd],i)=>{g+=`d=abs(hd-${hc}.);d=min(d,360.-d);w=clamp(1.-d/${wd}.,0.,1.);w=w*w*(3.-2.*w)*gt;${n=='pele'?'w*=smoothstep(.1,.28,hv.y)*(1.-smoothstep(.6,.85,hv.y));':''}dh+=w*u_mh${i};ds+=w*u_ms${i};dl+=w*u_ml${i};dk+=w*u_mk${i};\n`});
g+='hv.x=fract(hv.x+dh*.0833);hv.y=clamp(hv.y*(1.+ds),0.,1.);hv.z=clamp(hv.z*(1.+dl*.6),0.,1.);c=hsv2rgb(hv);c+=(c-.5)*dk*.7;}\n';return g}
const LB=[['temp','Temperatura'],['tint','Matiz'],['exp','Exposição'],['con','Contraste'],['hi','Realces'],['sh','Sombras'],['wh','Brancos'],['bl','Pretos'],['tex','Textura'],['clar','Claridade'],['vib','Vibração'],['sat','Saturação'],['cine','Cinematográfico'],['sharp','Nitidez'],['nr','Redução de ruído'],['vig','Vinheta']];
const LOOKS={'Natural':{con:.05,hi:-.15,sh:.15,vib:.1},'Quente e saturado':{temp:.25,con:.12,sat:.2,vib:.25,sh:.1,hi:-.1,exp:.05},'Cinematográfico':{temp:.05,con:.15,sh:.2,hi:-.25,bl:.15,sat:-.05,clar:.15},'Forte e real':{con:.25,clar:.35,tex:.3,sat:.15,vib:.3,hi:-.3,sh:.2,wh:.1,bl:-.15}};
const AR={free:['Livre',null],orig:['Original','o'],'9:16':['9:16',9/16],'4:3':['4:3',4/3],'3:4':['3:4',3/4],'1:1':['1:1',1],'16:9':['16:9',16/9]};
const TIERS=[{n:'Economia',px:1280,c:2,x:1},{n:'Equilibrado',px:2048,c:4,x:2},{n:'Máximo',px:3200,c:6,x:3}];
const VS=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));v=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT,uL;uniform vec4 uRect;uniform float uAsp,uRot,uMx,uBase,uClip,uMip;
${Object.keys(DEF).map(k=>`uniform float u_${k};`).join('')}
vec3 S(vec2 p){return textureLod(uT,p,0.).rgb;}
// média de uma região grande (para as Sombras decidirem quanto clarear, como o Lightroom): usa as versões reduzidas da foto
vec3 SB(vec2 p,float lv){return textureLod(uT,p,lv).rgb;}
float L(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// Sombras: quanto clarear cada nível de escuro (medido no Lightroom, Sombras +100)
// Pretos: age só no fundo da escala, sem levantar o preto puro (é isso que acinzentava)
float blD(float x){return .12*(1.-exp(-pow(max(x,0.)/.03,1.4)))*(1.-smoothstep(.06,.3,x));}
float shD(float x){return .23*(1.-exp(-pow(max(x,0.)/.05,1.3)))*(1.-smoothstep(.25,.68,x));}
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y),e=1e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
vec3 hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
void main(){
vec2 uv=uRect.xy+v*uRect.zw;
if(uRot!=0.){vec2 d=uv-.5;d.x*=uAsp;float cs=cos(uRot),sn=sin(uRot);d=vec2(cs*d.x-sn*d.y,sn*d.x+cs*d.y);d.x/=uAsp;uv=d+.5;}
if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){o=vec4(.09,.1,.11,1.);return;}
vec3 c=S(uv);
if(uBase>.5){float l0=L(c);c=mix(vec3(l0),c,1.16);}
if(u_nr>0.){vec2 tx=1./vec2(textureSize(uT,0));vec3 a=vec3(0.),ca=vec3(0.);float ws=0.,cw=0.,lc=L(c),sg=.02+.065*u_nr;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 o=vec2(float(i),float(j));vec3 q=S(uv+o*tx);float d=(L(q)-lc)/sg,w=exp(-dot(o,o)/3.)*exp(-d*d);a+=q*w;ws+=w;vec3 q2=S(uv+o*tx*2.5);float d2=(L(q2)-lc)/(sg*3.),w2=exp(-dot(o,o)/6.)*exp(-d2*d2);ca+=(q2-L(q2))*w2;cw+=w2;}float lum=L(c),ln=L(a/ws);lum=mix(lum,ln,u_nr*.9);vec3 ch=mix(c-L(c),ca/cw,min(1.,u_nr*1.6));c=vec3(lum)+ch;}
if(u_sharp>0.){vec2 tx=1./vec2(textureSize(uT,0));vec3 n4=S(uv+vec2(tx.x,0.))+S(uv-vec2(tx.x,0.))+S(uv+vec2(0.,tx.y))+S(uv-vec2(0.,tx.y)),n8=S(uv+tx)+S(uv-tx)+S(uv+vec2(tx.x,-tx.y))+S(uv+vec2(-tx.x,tx.y));vec3 bl3=(c*4.+n4*2.+n8)/16.;vec3 dd=c-bl3;vec2 X=vec2(2.*tx.x,0.),Y=vec2(0.,2.*tx.y),x1=vec2(0.,tx.y),y1=vec2(tx.x,0.);float gx=(L(S(uv+X))+L(S(uv+X+x1))+L(S(uv+X-x1)))-(L(S(uv-X))+L(S(uv-X+x1))+L(S(uv-X-x1))),gy=(L(S(uv+Y))+L(S(uv+Y+y1))+L(S(uv+Y-y1)))-(L(S(uv-Y))+L(S(uv-Y+y1))+L(S(uv-Y-y1)));float m=smoothstep(.08,.3,sqrt(gx*gx+gy*gy));c+=dd*u_sharp*4.5*m;}
vec2 A=vec2(.0012,.0012*uAsp),B=vec2(.005,.005*uAsp);
vec3 b1=(S(uv+vec2(A.x,0.))+S(uv-vec2(A.x,0.))+S(uv+vec2(0.,A.y))+S(uv-vec2(0.,A.y)))*.25;
vec3 b2=c;if(u_clar!=0.){vec3 ac=c;float lc0=L(c),aw=1.;for(int i=0;i<32;i++){float fi=float(i)+.5,rr=sqrt(fi/32.)*.0085,th=fi*2.39996;vec3 q=S(uv+vec2(cos(th)*rr,sin(th)*rr*uAsp));float d=(L(q)-lc0)/.18,w=exp(-d*d);ac+=q*w;aw+=w;}b2=ac/aw;}
c+=(c-b1)*u_tex*(u_tex<0.?.8:1.6);
c+=(c-b2)*u_clar*(u_clar<0.?.75:1.4)*(.4+.6*(1.-abs(L(c)*2.-1.)));
c=pow(max(c,0.),vec3(2.2));c*=exp2(u_exp);
c*=vec3(1.+.25*u_temp,1.-.2*u_tint,1.-.25*u_temp);
c=pow(max(c,0.),vec3(.4545));
float l=L(c);
{float dl=0.;if(u_sh>0.||u_bl>0.){vec3 ac=S(uv);for(int i=0;i<24;i++){float fi=float(i)+.5,rr=sqrt(fi/24.)*.0068,th=fi*2.39996;ac+=S(uv+vec2(cos(th)*rr,sin(th)*rr*uAsp));}ac=pow(max(ac/25.,0.),vec3(2.2))*exp2(u_exp);ac*=vec3(1.+.25*u_temp,1.-.2*u_tint,1.-.25*u_temp);float lb=clamp(L(pow(max(ac,0.),vec3(.4545))),0.,1.);
if(uMip>.5){vec2 ts=vec2(textureSize(uT,0));float sg=.009*ts.x,lv=max(0.,log2(sg*.7));vec3 bg=vec3(0.);for(int i=0;i<12;i++){float fi=float(i)+.5,rr=sqrt(fi/12.)*.018,th=fi*2.39996;bg+=SB(uv+vec2(cos(th)*rr,sin(th)*rr*uAsp),lv);}
bg=pow(max(bg/12.,0.),vec3(2.2))*exp2(u_exp);bg*=vec3(1.+.25*u_temp,1.-.2*u_tint,1.-.25*u_temp);float lg=clamp(L(pow(max(bg,0.),vec3(.4545))),0.,1.),wg=exp(-pow((lg-lb)/.15,2.));lb=mix(lb,lg,wg);}float D=max(u_sh,0.)*shD(lb),Bk=max(u_bl,0.)*blD(lb),G=(lb+D+Bk)/max(lb,.01);// o detalhe por cima é limitado: sem isso, bordas fortes (braço contra fundo escuro) ganhavam um contorno claro
dl=D*(1.-smoothstep(.33,.78,l))+Bk*(1.-smoothstep(.08,.4,l))+clamp((l-lb)*(pow(G,.95)-1.),-.05,.05)*(1.-smoothstep(.3,.6,l));}if(u_sh<0.){float D=shD(l);dl+=u_sh*.8*D*l/(l+D+.001);}if(u_bl<0.){float B=blD(l)*1.1;dl+=u_bl*B*l/(l+B+.001);}float l2=clamp(l+dl,0.,1.),r=l2/max(l,.01),k=mix(.84,.7,smoothstep(.04,.2,l))*(1.-smoothstep(.35,.55,l));c=vec3(l2)+(c-vec3(l))*clamp(1.+(r-1.)*k,.5,3.2);}
{float dh=u_hi*.3*smoothstep(.3,.95,l)+u_wh*.2*smoothstep(.65,1.,l);float l2=clamp(l+dh,0.,1.);if(dh<0.)c*=l2/max(l,.001);else c+=dh*(1.-.5*(1.-l))*c/max(l,.05);}
// contraste mexe no brilho e pouco na cor (como o Lightroom): antes ele saturava junto e deixava a pele vermelha
{vec3 cc=(c-.5)*(1.+u_con*.8)+.5;c=mix(cc,c+(L(cc)-L(c)),.65);}
l=L(c);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
// Vibração e Saturação protegem a pele (clara, morena, parda, negra), como no Lightroom: sem isso a pele ficava vermelha/laranja
{vec3 hv=rgb2hsv(clamp(c,0.,1.));float hd=hv.x*360.,sk=smoothstep(0.,12.,hd)*(1.-smoothstep(42.,58.,hd))*smoothstep(.05,.12,hv.y)*(1.-smoothstep(.55,.8,hv.y))*smoothstep(.08,.2,hv.z);
float vb=u_vib*(1.-(mx-mn)),st=u_sat;if(vb>0.)vb*=1.-.85*sk;if(st>0.)st*=1.-.45*sk;c=mix(vec3(l),c,1.+st+vb);}
${MXG()}
{float lg=L(c),gS=1.-smoothstep(.2,.55,lg),gH=smoothstep(.45,.8,lg),gM=clamp(1.-gS-gH,0.,1.);vec3 cs=hsv2rgb(vec3(u_cgSH/360.,1.,1.)),cm=hsv2rgb(vec3(u_cgMH/360.,1.,1.)),ch=hsv2rgb(vec3(u_cgHH/360.,1.,1.));
c+=gS*u_cgSS*.35*(cs-L(cs))+gM*u_cgMS*.35*(cm-L(cm))+gH*u_cgHS*.35*(ch-L(ch));}
c+=u_cine*(vec3(-.04,.02,.05)*(1.-l)+vec3(.06,.02,-.05)*l*l);
c=mix(c,c*.9+.05,u_cine*.5);
if(u_vig!=0.){float rv=length((v-.5)*2.)/1.4142;c*=1.+u_vig*.85*smoothstep(.25,1.05,rv);}
c=clamp(c,0.,1.);c=vec3(texture(uL,vec2(c.r*.99609+.00195,.5)).r,texture(uL,vec2(c.g*.99609+.00195,.5)).g,texture(uL,vec2(c.b*.99609+.00195,.5)).b);
if(uClip>.5){if(max(c.r,max(c.g,c.b))>.996)c=vec3(1.,.1,.1);else if(min(c.r,min(c.g,c.b))<.004&&max(c.r,max(c.g,c.b))<.02)c=vec3(.1,.4,1.);}
o=vec4(c,1.);}`;
class R{constructor(cv){const g=this.g=cv.getContext('webgl2',{preserveDrawingBuffer:true});this.cv=cv;this.u={};
const mk=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);return h};
const p=this.p=g.createProgram();g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
g.bindTexture(g.TEXTURE_2D,g.createTexture());
[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(([a,b])=>g.texParameteri(g.TEXTURE_2D,a,b));
g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,g.createTexture());[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER].forEach(a=>g.texParameteri(g.TEXTURE_2D,a,g.LINEAR));[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(a=>g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE));g.activeTexture(g.TEXTURE0)}
loc(n){return this.u[n]??=this.g.getUniformLocation(this.p,n)}
tex(src,w,h){this.base=0;const g=this.g;g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);this.asp=w/h;this.mips()}
mips(){const g=this.g;let ok=false;try{g.getError();g.generateMipmap(g.TEXTURE_2D);ok=g.getError()===0}catch(_){ok=false}this.mip=ok;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,ok?g.LINEAR_MIPMAP_LINEAR:g.LINEAR)}
texF(a,w,h){this.base=1;const g=this.g;g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,a);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);this.asp=w/h;this.mips()}
draw(s,r,w,h,d,rot){const g=this.g;if(this.cv.width!=w)this.cv.width=w;if(this.cv.height!=h)this.cv.height=h;g.viewport(0,0,w,h);
g.uniform1i(this.loc('uT'),0);g.uniform1i(this.loc('uL'),1);if(d){g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,1,0,g.RGBA,g.UNSIGNED_BYTE,d);g.activeTexture(g.TEXTURE0)}g.uniform4f(this.loc('uRect'),r.x,1-r.y-r.h,r.w,r.h);g.uniform1f(this.loc('uAsp'),this.asp);g.uniform1f(this.loc('uRot'),(rot||0)*Math.PI/180);
for(const k in DEF)g.uniform1f(this.loc('u_'+k),s[k]||0);g.uniform1f(this.loc('uMx'),MXK.some(k=>s[k])?1:0);g.uniform1f(this.loc('uBase'),this.base?1:0);this.g.uniform1f(this.loc('uMip'),this.mip?1:0);g.drawArrays(g.TRIANGLES,0,3)}}

let TRASH=false,stg='edi',triU={i:-1,u:''},autoTri=false,grid=false,P=[],cur=-1,filt='all',fcam='',frate='',fcol='',fath='',thr=100,tier=0,pr,pw=1,ph=1,raf=0,dirH=null,exR=null,F=[],curF='all',tab='edit',zoom=false,vw=1,vh=1,zw=1,zh=1,pc=null,fid=0,sl=new Set(),chn='m';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const anc=id=>{const o=F.find(f=>f.id==id);return o&&o.par!=null?[o.par,...anc(o.par)]:[]};const inF=(p,f)=>f=='all'||p.fs.some(id=>id==f||anc(id).includes(f));const rt=p=>p.rate||0,cmatch=p=>(!fath||(fath=='none'?!p.ath:p.ath==fath))&&(!fcam||(p.cam||'Sem câmera')==fcam)&&(!frate||(frate=='0'?rt(p)==0:rt(p)==+frate))&&(!fcol||(fcol=='none'?!p.col:p.col==fcol));
const vis=()=>P.map((p,i)=>[p,i]).filter(([p])=>TRASH?!!p.del:(!p.del&&(!window.__bestOnly||!p.bg||p.best)&&cmatch(p)&&inF(p,curF)&&(filt=='all'||(filt=='blur'?(p.fb&&!p.keep):(!p.fb||p.keep)))));
const ratio=p=>{const a=AR[p.ar][1];return a==null?null:a=='o'?p.W/p.H:a};
const hW=(p,w,r)=>w*p.W/(p.H*r),wH=(p,h,r)=>h*p.H*r/p.W;

// hardware
let gpuName='GPU não detectada',cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||4,auto=1;
try{const t=document.createElement('canvas').getContext('webgl2');const e=t.getExtension('WEBGL_debug_renderer_info');gpuName=e?t.getParameter(e.UNMASKED_RENDERER_WEBGL):'GPU';
const weak=/Intel|UHD|Mali|Adreno|SwiftShader|llvmpipe/i.test(gpuName)&&!/Arc|Iris Xe/i.test(gpuName),strong=/NVIDIA|RTX|GTX|Radeon|Apple M|Apple GPU/i.test(gpuName);
const sc=(strong&&!weak?2:weak?0:1)+(cores>=8?1:0)+(mem>=8?1:0);auto=sc>=3?2:sc>=2?1:0;
// Mac (chip M) e telas retina: 'Equilibrado' já tem qualidade de sobra e fica bem mais leve
if((/Apple/i.test(gpuName)||/Mac/i.test(navigator.platform||''))&&auto>1)auto=1}catch(_){}
tier=auto;





// ===== biblioteca salva no computador (IndexedDB): fotos e edições voltam ao reabrir =====
const LIB=(()=>{let db=null,ok=true,last='',busy=false,restoring=false,nk=0;const PEND=[],GONE=new Set();
// foto importada pela janela do computador: guarda só o endereço (como o Lightroom), não uma cópia
const refOf=o=>o&&o.__h?{ref:1,h:o.__h,dir:o.__dir||null,path:o.__path||o.name,name:o.name,size:o.size,lm:o.lastModified}:o;
async function fromRef(r){try{if(r.h.queryPermission&&(await r.h.queryPermission({mode:'read'}))!=='granted')return null;const f=await r.h.getFile();f.__h=r.h;f.__dir=r.dir;f.__path=r.path;return f}catch(e){return 'gone'}}
const open=()=>new Promise(res=>{try{const q=indexedDB.open('dmLib',2);q.onupgradeneeded=()=>{const d=q.result;['files','meta','thumbs'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};q.onsuccess=()=>{db=q.result;res(db)};q.onerror=()=>{ok=false;res(null)}}catch(_){ok=false;res(null)}});
const tx=(st,mode,fn)=>new Promise(res=>{if(!db)return res(null);try{const t=db.transaction(st,mode),o=fn(t);t.oncomplete=()=>res(o&&o.result!==undefined?o.result:true);t.onerror=t.onabort=()=>res(null)}catch(_){res(null)}});
const newKey=()=>Date.now().toString(36)+'-'+(++nk).toString(36)+Math.random().toString(36).slice(2,6);
const saveFile=async p=>{if(!db||restoring)return;await tx('files','readwrite',t=>t.objectStore('files').put(refOf(p.orig),p.k));saveTh(p);last='';setLib()};
// miniatura guardada: ao abrir o programa, a biblioteca aparece na hora sem abrir cada foto inteira (a foto inteira só é aberta quando a pessoa clica nela)
const saveTh=p=>{try{if(!db||!p.tc)return;const r={d:p.tc.toDataURL('image/jpeg',.85),W:p.W,H:p.H,cam:p.cam};return tx('thumbs','readwrite',t=>t.objectStore('thumbs').put(r,p.k)).catch(()=>{})}catch(_){}};
const getTh=k=>tx('thumbs','readonly',t=>t.objectStore('thumbs').get(k)).catch(()=>null);
async function fromTh(r){const im=new Image();im.src=r.d;await im.decode();const t=document.createElement('canvas');t.width=im.naturalWidth;t.height=im.naturalHeight;t.getContext('2d').drawImage(im,0,0);return{W:r.W,H:r.H,score:0,shake:1,tc:t,thumb:r.d}}
const metaOf=()=>({v:1,fid,curF,cur:cur>=0&&P[cur]?P[cur].k:null,F,P:P.filter(p=>p.k).map(p=>({k:p.k,s:p.s,cv:p.cv,look:p.look||'',ar:p.ar,r:p.r,cr:p.cr||{},rot:p.rot||0,rate:p.rate||0,col:p.col||'',ath:p.ath||'',fs:p.fs,del:p.del||0,keep:p.keep||0,fchk:p.fchk||0,fb:p.fb||0,fk:p.fk||'',fsc:p.fsh==null?null:p.fsh})).concat(PEND)});
const saveMeta=async()=>{if(!db||restoring||busy)return;const m=metaOf(),j=JSON.stringify(m);if(j===last)return;busy=true;await tx('meta','readwrite',t=>t.objectStore('meta').put(m,'cat'));last=j;busy=false;setLib()};
const setLib=()=>{const e=document.getElementById('lib1');if(e)e.textContent=!ok?'indisponível neste navegador':P.length?P.length+' foto(s) salvas':'vazia'};
async function init(){await open();if(!db){setLib();return}try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
const m=await tx('meta','readonly',t=>t.objectStore('meta').get('cat'));if(!m||!m.P||!m.P.length){setLib();return}
let tries=0;while(!pr&&tries++<50)await new Promise(r=>setTimeout(r,100));if(!pr)return;
restoring=true;const st=document.getElementById('st');st.textContent='Restaurando sua biblioteca…';
try{F=m.F||[];fid=m.fid||0;curF=m.curF!=null?m.curF:'all';tree();const n=Math.max(12,TIERS[tier].c);let done=0,fail=0;const out=new Array(m.P.length);const NEWTH=[];
for(let i=0;i<m.P.length;i+=n){await Promise.all(m.P.slice(i,i+n).map(async(sv,j)=>{try{let f=await tx('files','readonly',t=>t.objectStore('files').get(sv.k));if(!f)throw 0;if(f.ref){const r=await fromRef(f);if(!r||r==='gone'){PEND.push(sv);if(r==='gone')GONE.add(sv.k);throw 'pend'}f=r}const raw=RAWX.test(f.name),th=raw?null:await getTh(sv.k);let g,a,cam;if(th&&th.d&&th.W){g=f;a=await fromTh(th);cam=th.cam}else{g=raw?await rawFile(f):f;a=await analyze(g);cam=g.cam!==undefined?g.cam:await readCam(g);NEWTH.push(sv.k)}
out[i+j]={f:g,raw:g.rawSrc||null,cam,...a,s:{...DEF,...sv.s,...(CINE0?{cine:0}:{})},cv:sv.cv||newCv(),look:sv.look,ar:sv.ar,r:sv.r,cr:sv.cr,rot:sv.rot,rate:sv.rate,col:sv.col,ath:sv.ath||undefined,fs:sv.fs,orig:f,k:sv.k,...(sv.del?{del:sv.del}:{}),...(sv.keep?{keep:1}:{}),...(sv.fchk?{fchk:1,fb:sv.fb||0,fk:sv.fk||'',fsh:sv.fsc}:{})}}catch(e){if(e!=='pend')fail++}done++;st.textContent=`Restaurando biblioteca ${done}/${m.P.length}…`}))}
P.length=0;out.filter(Boolean).forEach(p=>P.push(p));if(!P.some(p=>p.ath))P.forEach(p=>{if(p.ath===undefined)delete p.ath});
{const nk=new Set(NEWTH);P.forEach(p=>{if(nk.has(p.k))saveTh(p)})}
tree();strip();const ix=m.cur?P.findIndex(p=>p.k==m.cur):-1;const v=vis();if(ix>=0&&v.some(x=>x[1]==ix))sel(ix);else if(v.length)sel(v[0][1]);
st.textContent=`${P.length} fotos restauradas da última vez`+(PEND.length?` · ${PEND.length} aguardando reconectar`:'')+(fail?` · ${fail} não encontradas`:'');if(PEND.length&&window.recUI)setTimeout(window.recUI,0)}catch(e){st.textContent='Não foi possível restaurar a biblioteca salva'}
restoring=false;last=JSON.stringify(metaOf());setLib()}
const purge=async()=>{if(!db)return;const keep=new Set(P.map(p=>p.k).concat(PEND.map(s=>s.k)));const ks=await tx('files','readonly',t=>t.objectStore('files').getAllKeys());if(ks)for(const k of ks)if(!keep.has(k)){await tx('files','readwrite',t=>t.objectStore('files').delete(k));await tx('thumbs','readwrite',t=>t.objectStore('thumbs').delete(k)).catch(()=>{})}};
async function clear(){if(!confirm('Apagar as fotos salvas neste computador? As fotos originais das suas pastas não são afetadas.'))return;await tx('files','readwrite',t=>t.objectStore('files').clear());await tx('meta','readwrite',t=>t.objectStore('meta').clear());await tx('thumbs','readwrite',t=>t.objectStore('thumbs').clear()).catch(()=>{});last='';document.getElementById('st').textContent='Biblioteca salva apagada. As fotos abertas agora continuam até você fechar o programa.';setLib()}
setInterval(saveMeta,2500);addEventListener('pagehide',saveMeta);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveMeta()});setInterval(purge,60000);
document.getElementById('libClr').onclick=e=>{e.stopPropagation();clear()};
const saveDir=(id,h)=>tx('meta','readwrite',t=>t.objectStore('meta').put(h,'dir:'+id));
async function reconnect(){const asked=new Set();let ok2=0;for(const sv of PEND){const r=await tx('files','readonly',t=>t.objectStore('files').get(sv.k));if(!r||!r.ref)continue;try{if(r.dir){if(asked.has(r.dir))continue;asked.add(r.dir);const dh=await tx('meta','readonly',t=>t.objectStore('meta').get('dir:'+r.dir));if(dh&&(await dh.requestPermission({mode:'read'}))=='granted')ok2++}else if((await r.h.requestPermission({mode:'read'}))=='granted')ok2++}catch(_){}}return ok2}
async function relink(dh){const idx=new Map();const walk=async(d,base)=>{for await(const [n,h] of d.entries()){if(h.kind=='file')idx.set(n.toLowerCase(),{h,path:base+'/'+n});else await walk(h,base+'/'+n)}};await walk(dh,dh.name);const id=newKey();await saveDir(id,dh);let n=0;
for(const sv of PEND){const r=await tx('files','readonly',t=>t.objectStore('files').get(sv.k));if(!r||!r.ref)continue;const m=idx.get(String(r.name).toLowerCase());if(m){await tx('files','readwrite',t=>t.objectStore('files').put({...r,h:m.h,dir:id,path:m.path},sv.k));n++}}return n}
return{newKey,saveFile,init,saveMeta,setLib,saveDir,reconnect,relink,pend:()=>PEND,gone:()=>GONE}})();
LIB.init();


// ===== instalar como programa (PWA): ícone, janela própria, abrir fotos pelo sistema =====
(function(){if(!/^https?:$/.test(location.protocol))return;
const h=document.head,add=(t,a)=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);h.appendChild(e)};
add('link',{rel:'manifest',href:'manifest.webmanifest'});add('link',{rel:'icon',href:'icons/icon-192.png'});add('link',{rel:'apple-touch-icon',href:'icons/icon-192.png'});add('meta',{name:'theme-color',content:'#18181b'});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(g=>{const up=()=>g.update().catch(()=>{});setInterval(up,30*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)up()})}).catch(()=>{});
let ev=null;const b=document.createElement('button');b.id='instB';b.textContent='Instalar programa';b.style.cssText='display:none;font-size:11px;padding:1px 10px;margin-left:8px';b.title='Instala o DM Editor como programa, com ícone próprio e janela própria';
const pf=document.getElementById('perf');if(pf)pf.insertBefore(b,pf.firstChild.nextSibling);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;if(!matchMedia('(display-mode: standalone)').matches)b.style.display=''});
b.onclick=async e=>{e.stopPropagation();if(!ev)return;ev.prompt();await ev.userChoice;ev=null;b.style.display='none'};
addEventListener('appinstalled',()=>{b.style.display='none'});
if('launchQueue'in window)launchQueue.setConsumer(async lp=>{if(!lp.files||!lp.files.length)return;try{const fs=[];for(const hd of lp.files)fs.push(await hd.getFile());let t=0;while(!pr&&t++<50)await new Promise(r=>setTimeout(r,100));await ingest(fs)}catch(_){}});
})();

// ===== Mac: mostra ⌘ e ⌥ no lugar de Ctrl e Alt nos textos e dicas =====
(function(){const MAC=/Mac|iPhone|iPad/i.test(navigator.platform||'')||/Mac OS X/.test(navigator.userAgent||'');window.IS_MAC=MAC;if(!MAC)return;
const f=t=>t.replace(/Ctrl\s*\/\s*⌘/g,'⌘').replace(/Ctrl\+Shift\+Z/g,'⌘⇧Z').replace(/Ctrl\+Enter/g,'⌘+Enter').replace(/Ctrl\+/g,'⌘').replace(/\bCtrl\b/g,'⌘').replace(/Alt\+/g,'⌥').replace(/\bAlt\b(?!\w)/g,'⌥');
const fix=n=>{if(n.nodeType==3){if(/Ctrl|Alt/.test(n.nodeValue)){const v=f(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}return}
if(n.nodeType!=1||/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName))return;for(const a of['title','placeholder','aria-label']){const v=n.getAttribute&&n.getAttribute(a);if(v&&/Ctrl|Alt/.test(v))n.setAttribute(a,f(v))}for(const c of n.childNodes)fix(c)};
fix(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type=='characterData')fix(m.target);else m.addedNodes.forEach(fix)}}).observe(document.body,{childList:true,subtree:true,characterData:true})})();

// ===== monitor de desempenho (topo, todos os layouts) =====
(function(){const E=id=>document.getElementById(id),bar=(el,v,inv)=>{el.style.width=Math.round(Math.min(1,Math.max(0,v))*100)+'%';const g=inv?1-v:v;el.style.background=g>.66?'#3fb950':g>.33?'#e8c53a':'#e5484d'};
const pf=E('perf');try{if(localStorage.getItem('dmPF')=='1')pf.classList.add('mini')}catch(_){}
pf.addEventListener('click',()=>{pf.classList.toggle('mini');try{localStorage.setItem('dmPF',pf.classList.contains('mini')?'1':'0')}catch(_){}});
let fr=0,t0=performance.now(),lastTick=performance.now(),busy=0;
// só conta quadros quando o painel de desempenho está visível (economiza processador e bateria)
let running=false;const loop=()=>{fr++;if(document.body.classList.contains('perfon'))requestAnimationFrame(loop);else running=false};setInterval(()=>{if(!running&&document.body.classList.contains('perfon')){running=true;requestAnimationFrame(loop)}},500);
window.__rms=0;
setInterval(()=>{const n=performance.now(),dt=n-t0,fps=fr*1000/dt;fr=0;t0=n;const lag=Math.max(0,n-lastTick-500);lastTick=n;busy=busy*.5+Math.min(1,lag/250)*.5;
const hid=document.hidden;E('pf1').textContent=hid?'pausado':fps>=58?'60':Math.round(fps);bar(E('pb1'),Math.min(1,fps/60));
E('pf2').textContent=window.__rms?window.__rms.toFixed(1):'–';
const use=Math.round(Math.min(1,busy+(window.__rms>0&&window.__rbusy>n-1500?Math.min(.6,window.__rms/40):0))*100);E('pf3').textContent=use;bar(E('pb3'),use/100,1);
const pm=performance.memory;E('pf4').textContent=pm?(pm.usedJSHeapSize/1048576).toFixed(0)+' MB (limite '+(pm.jsHeapSizeLimit/1048576/1024).toFixed(1)+' GB)':(navigator.deviceMemory?navigator.deviceMemory+'+ GB no aparelho':'n/d');
E('pf5').textContent=(typeof P!='undefined'?P.filter(Boolean).length:0);
if(!E('pf6').textContent)try{E('pf6').textContent=gpuName.replace(/ANGLE \(|\)/g,'').slice(0,60)+' · '+cores+' núcleos · '+mem+'+ GB · perfil '+TIERS[tier].n}catch(_){}},500)})();

function hwTxt(){$('#hw').textContent=`${gpuName.replace(/ANGLE \(|\)/g,'').slice(0,48)} · ${cores} núcleos · ${mem}+ GB · perfil ${TIERS[tier].n}`}
hwTxt();
$('#prof').onchange=e=>{tier=e.target.value=='auto'?auto:+e.target.value;hwTxt();if(cur>=0)sel(cur)};
try{pr=new R($('#cv'))}catch(_){}
if(!pr||!pr.g){$('#empty').textContent='Seu navegador não tem WebGL2. Use Chrome, Edge, Firefox ou Safari atualizados.'}

// blur analysis
async function analyze(f){const b=await createImageBitmap(f);const W=b.width,H=b.height;
const s=Math.min(1,1000/Math.max(W,H)),w=Math.round(W*s),h=Math.round(H*s);
const c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(b,0,0,w,h);b.close();
// a nitidez NÃO é medida na importação: a busca de desfocadas só roda quando a pessoa clica em Desfocadas
const score=0,shake=1;
const t=document.createElement('canvas');t.height=180;t.width=Math.round(180*w/h);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
return{W,H,score,shake,tc:t,thumb:t.toDataURL('image/jpeg',.75)}}


// ===== câmera (EXIF) =====
function tiffStr(b,base,tag){if(base+8>b.length)return'';const le=b[base]==0x49;if(!le&&b[base]!=0x4D)return'';const u16=o=>le?b[base+o]|b[base+o+1]<<8:b[base+o]<<8|b[base+o+1],u32=o=>le?(b[base+o]|b[base+o+1]<<8|b[base+o+2]<<16|b[base+o+3]*16777216):(b[base+o]*16777216|b[base+o+1]<<16|b[base+o+2]<<8|b[base+o+3]);
const o0=u32(4);if(o0<8||base+o0+2>b.length)return'';const n=u16(o0);for(let k=0;k<n&&k<80;k++){const e=o0+2+k*12;if(base+e+12>b.length)return'';if(u16(e)==tag){const c=u32(e+4),off=c>4?u32(e+8):e+8;let t='';for(let j=0;j<c&&j<64&&base+off+j<b.length;j++){const ch=b[base+off+j];if(!ch)break;t+=String.fromCharCode(ch)}return t.trim()}}return''}
function camName(mk,md){mk=(mk||'').trim();md=(md||'').trim();if(!md&&!mk)return'';const m0=mk.split(/[ ,]/)[0];const pretty=m0?m0[0].toUpperCase()+m0.slice(1).toLowerCase():'';if(md&&m0&&md.toLowerCase().includes(m0.toLowerCase()))return md.replace(/^(\w)(\w*)/,(a,x,y)=>y==y.toUpperCase()&&y.length>1?x+y.toLowerCase():a);return(pretty+' '+md).trim()}
async function readCam(f){try{const b=new Uint8Array(await f.slice(0,262144).arrayBuffer());let i=2;while(i+4<b.length&&b[i]==0xFF){const m=b[i+1],L=(b[i+2]<<8)|b[i+3];if(m==0xE1&&b[i+4]==0x45&&b[i+5]==0x78)return camName(tiffStr(b,i+10,0x10F),tiffStr(b,i+10,0x110));if(m==0xDA)break;i+=2+L}}catch(_){}return''}

// ===== RAW (CR2, CR3, CRW, NEF, ARW, DNG, RAF, ORF, RW2...): usa a maior prévia JPEG embutida no arquivo =====
const RAWLOG=[];
function jpgScan(b,s){const n=b.length;let i=s+2,w=0,h=0;while(i+4<=n){if(b[i]!=0xFF){i++;continue}const m=b[i+1];if(m==0xFF){i++;continue}if(m==0xD9)return w?{e:i+2,w,h}:null;if(m==0||m==1||(m>=0xD0&&m<=0xD8)){i+=2;continue}const L=(b[i+2]<<8)|b[i+3];if(L<2)return null;
if(m>=0xC0&&m<=0xCF&&m!=0xC4&&m!=0xC8&&m!=0xCC){if(m==0xC3||m>0xC2)return null;h=(b[i+5]<<8)|b[i+6];w=(b[i+7]<<8)|b[i+8]}
if(m==0xDA){i+=2+L;while(i+1<n){if(b[i]==0xFF){const c=b[i+1];if(c==0||(c>=0xD0&&c<=0xD7)){i+=2;continue}if(c==0xFF){i++;continue}break}i++}continue}i+=2+L}return null}
function tiffOri(b,base){if(base+8>b.length)return 0;const le=b[base]==0x49;if(!le&&b[base]!=0x4D)return 0;const u16=o=>le?b[base+o]|b[base+o+1]<<8:b[base+o]<<8|b[base+o+1],u32=o=>le?(b[base+o]|b[base+o+1]<<8|b[base+o+2]<<16|b[base+o+3]*16777216):(b[base+o]*16777216|b[base+o+1]<<16|b[base+o+2]<<8|b[base+o+3]);
const o0=u32(4);if(o0<8||base+o0+2>b.length)return 0;const nE=u16(o0);for(let k=0;k<nE&&k<80;k++){const e=o0+2+k*12;if(base+e+12>b.length)return 0;if(u16(e)==0x112)return u16(e+8)}return 0}
function jpgOri(b,s){let i=s+2;while(i+4<b.length){if(b[i]!=0xFF)return 0;const m=b[i+1],L=(b[i+2]<<8)|b[i+3];if(m==0xE1&&b[i+4]==0x45&&b[i+5]==0x78)return tiffOri(b,i+10);if(m==0xDA||L<2)return 0;i+=2+L}return 0}
const OTAB={2:[-1,0,0,1,1,0],3:[-1,0,0,-1,1,1],4:[1,0,0,-1,0,1],5:[0,1,1,0,0,0],6:[0,1,-1,0,1,0],7:[0,-1,-1,0,1,1],8:[0,-1,1,0,0,1]};
async function rawFile(f){const b=new Uint8Array(await f.arrayBuffer()),n=b.length;let best=null,i=0;
while(i<n-3){i=b.indexOf(0xFF,i);if(i<0)break;if(b[i+1]==0xD8&&b[i+2]==0xFF){const q=jpgScan(b,i);if(q&&q.e-i>3000){if(!best||q.w*q.h>best.w*best.h||(q.w*q.h==best.w*best.h&&q.e-i>best.e-best.s))best={s:i,e:q.e,w:q.w,h:q.h};i=q.e;continue}}i++}
if(!best||best.w*best.h<160000)throw new Error('sem prévia');
let rb=0,ori=tiffOri(b,0);if(!ori){const c=b.indexOf(0x43);let k=0;for(let j=0;j<Math.min(n,3e6)-8;j++){if(b[j]==0x43&&b[j+1]==0x4D&&b[j+2]==0x54&&b[j+3]==0x31){k=j+4;break}}if(k){ori=tiffOri(b,k);rb=k}}
let blob=new Blob([b.subarray(best.s,best.e)],{type:'image/jpeg'});const own=jpgOri(b,best.s);
if(ori>1&&OTAB[ori]&&(!own||own==1)){const bm=await createImageBitmap(blob,{imageOrientation:'none'}),W=bm.width,H=bm.height,sw=ori>=5,c=document.createElement('canvas');c.width=sw?H:W;c.height=sw?W:H;const x=c.getContext('2d'),t=OTAB[ori];x.setTransform(t[0],t[1],t[2],t[3],t[4]*c.width,t[5]*c.height);x.drawImage(bm,0,0);bm.close();blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.95))}
RAWLOG.push({w:best.w,h:best.h});const jf=new File([blob],f.name,{type:'image/jpeg'});jf.rawSrc=f;jf.cam=camName(tiffStr(b,rb,0x10F),tiffStr(b,rb,0x110));return jf}
$('#file').onchange=e=>{ingest([...e.target.files]);e.target.value=''};
const RAWX=/\.(cr2|cr3|crw|nef|nrw|arw|srf|sr2|dng|raf|orf|rw2|pef|srw|3fr|erf|kdc|mrw|rwl|iiq)$/i;
const isImg=f=>f&&(/^image\//.test(f.type)||/\.(jpe?g|png|webp)$/i.test(f.name)||RAWX.test(f.name));
function askDest(n){return new Promise(res=>{const m=$('#dlg'),s=$('#dsel');$('#dn').textContent=n;s.innerHTML='';
const add=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o)};add('','Só na pasta da importação (com data)');
const lst=(par,pre)=>F.filter(f=>f.par===par&&!f.date).forEach(f=>{add(f.id,pre+f.name);lst(f.id,pre+f.name+' › ')});lst(null,'');
const o=F.find(f=>f.id===curF);s.value=o&&!o.date?String(o.id):'';$('#dnew').value='';m.classList.add('on');setTimeout(()=>$('#dok').focus(),0);
const done=v=>{m.classList.remove('on');m.onkeydown=null;res(v)};
$('#dok').onclick=()=>done({id:s.value?+s.value:null,par:s.value?+s.value:null,name:$('#dnew').value.trim()});
$('#dno').onclick=()=>done(null);
m.onkeydown=e=>{if(e.key=='Escape')done(null);else if(e.key=='Enter'&&e.target.tagName!='BUTTON')$('#dok').click()}})}
async function ingest(fs,dest){fs=fs.filter(isImg);if(!pr)return;window.__impStop=false;window.__importing=true;const n0=P.length,cur0=cur,curF0=curF;try{if(!fs.length){$('#st').textContent='Nenhuma imagem (JPG, PNG, WebP ou RAW) encontrada no que foi solto';return}const st=$('#st'),n=TIERS[tier].c,id=++fid,d=new Date();let done=0,fail=0;F.push({id,par:null,date:1,name:'Importação '+d.toLocaleDateString('pt-BR')+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})});curF=dest!=null?dest:id;tree();
for(let i=0;i<fs.length;i+=n){if(window.__impStop)break;await Promise.all(fs.slice(i,i+n).map(async f=>{try{const g=RAWX.test(f.name)?await rawFile(f):f;const a=await analyze(g);const cam=g.cam!==undefined?g.cam:await readCam(g);const ph0={f:g,raw:g.rawSrc||null,cam,rate:0,col:'',...a,s:{...DEF},cv:newCv(),look:'',ar:'free',r:{x:0,y:0,w:1,h:1},fs:dest!=null?[id,dest]:[id],orig:f,k:LIB.newKey()};P.push(ph0);LIB.saveFile(ph0)}catch(_){fail++}done++;st.textContent=`Importando ${done}/${fs.length}…`}));tree();strip();const v=vis();if(v.length&&(cur<0||!inF(P[cur],curF)))sel(v[0][1])}
// importação cancelada: tira as fotos que entraram nesta importação e volta como estava
if(window.__impStop){window.__impStop=false;P.splice(n0);F=F.filter(x=>x.id!==id);curF=curF0;U.length=0;RD.length=0;sl.clear();cur=cur0<P.length?cur0:-1;tree();strip();if(cur>=0)sel(cur);else{const v=vis();if(v.length)sel(v[0][1]);else{$('#stage').style.display='none';$('#empty').style.display=''}}LIB.saveMeta();RAWLOG.length=0;st.textContent=`Importação cancelada (${done} de ${fs.length} já lidas foram descartadas).`;return}
st.textContent=`${P.length} fotos · ${P.filter(p=>(p.fb&&!p.keep)).length} desfocadas`+(fail?` · ${fail} arquivo(s) não abriram (RAW sem prévia JPEG ou arquivo inválido)`:'')+(RAWLOG.length?` · RAW: usando a prévia JPEG embutida (${Math.min(...RAWLOG.map(x=>Math.max(x.w,x.h)))} px no lado maior)`:'');RAWLOG.length=0}finally{window.__importing=false}}
const escH=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function athOpts(){const c=$('#fAth'),v=[...new Set(P.map(p=>p.ath).filter(Boolean))].sort();const k=v.join('|');if(c.dataset.k===k)return;c.dataset.k=k;c.innerHTML='<option value="">Todos</option>'+v.map(x=>`<option value="${escH(x)}">${escH(x)}</option>`).join('')+(v.length?'<option value="none">Sem atleta</option>':'');if(fath&&fath!='none'&&!v.includes(fath))fath='';c.value=fath}
function strip(){camOpts();athOpts();const el=$('#strip'),st0=el.scrollTop;let n0=1;el.innerHTML='';thEl.clear();vis().forEach(([p,i])=>{const d=document.createElement('div');d.className='th'+(i==cur?' on':'');
d.innerHTML=`<span class="nn">${n0++}</span><img src="${p.thumb}" alt="">${(p.fb&&!p.keep)?`<span class="tag bad" title="${p.fsh!=null?'Nitidez do rosto '+p.fsh:'Nitidez '+p.fbest}">${(window.FKN||{})[p.fk]||'Desfocada'}</span>`:''}${p.ath?`<span class="at">${escH(p.ath)}</span>`:''}${p.rate?`<span class="rt">${'★'.repeat(p.rate)}</span>`:''}${p.col?`<i class="cl" style="background:${CCOL[p.col]}"></i>`:''}`;d.draggable=true;d.classList.toggle('sel',sl.has(i));d.ondragstart=e=>{if(!sl.has(i)){sl.clear();sl.add(i)}e.dataTransfer.setData('text/plain','dm');e.dataTransfer.effectAllowed='copy'};d.ondblclick=()=>{if(grid){sl.clear();sl.add(i);if(i!==cur)sel(i);gridSet(false)}};d.onclick=e=>{if(e.ctrlKey||e.metaKey){sl.has(i)?sl.delete(i):sl.add(i);strip()}else{sl.clear();sl.add(i);sel(i)}};thEl.set(i,d.querySelector('img'));el.appendChild(d)});
el.scrollTop=st0;{if(!autoTri&&P.length>=2&&$('#app').classList.contains('fluxo')&&!grid){autoTri=true;setStage('tri')}else renderTri()}$('#psa').textContent='Colar em todas ('+vis().length+')';if(P.length&&!window.__importing)$('#st').textContent=`${P.length} fotos · ${P.filter(p=>(p.fb&&!p.keep)).length} desfocadas`}
const CCOL={red:'#e5484d',blue:'#3b82f6',green:'#3fb950',yellow:'#f2c230',black:'#111'};
function camOpts(){const c=$('#fCam'),v=[...new Set(P.map(p=>p.cam||'Sem câmera'))].sort();if(c.dataset.k==v.join('|'))return;c.dataset.k=v.join('|');c.innerHTML='<option value="">Todas</option>'+v.map(x=>`<option>${x.replace(/</g,'&lt;')}</option>`).join('');if(fcam&&!v.includes(fcam))fcam='';c.value=fcam}
['fCam','fRate','fCol','fAth'].forEach(id=>$('#'+id).onchange=e=>{fath=$('#fAth').value;fcam=$('#fCam').value;frate=$('#fRate').value;fcol=$('#fCol').value;const v=vis();if(v.length&&!v.some(x=>x[1]==cur))sel(v[0][1]);else strip();e.target.blur()});
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filt=b.dataset.f;document.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x==b));strip()});
$('#thr').oninput=e=>{thr=+e.target.value;strip()};

// select + render
async function sel(i){{const c0=cur;cur=-1;if(tab=='crop')goTab('edit');}cur=i;strip();const p=P[i],b=await createImageBitmap(p.f);if(cur!==i){b.close();return}
const s=Math.min(1,TIERS[tier].px/Math.max(b.width,b.height));pw=Math.round(b.width*s);ph=Math.round(b.height*s);
const c=document.createElement('canvas');c.width=pw;c.height=ph;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,pw,ph);b.close();
pc=c;pF=null;if(RAWC&&RAWC.p!==p)RAWC=null;zoom=false;pr.tex(c,pw,ph);$('#empty').style.display='none';$('#stage').style.display='block';sync();draw();if(p.raw)upgradeRaw(i,p)}
function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const p=P[cur];if(!p)return;const e=tab=='edit',r=e?p.r:{x:0,y:0,w:1,h:1};vw=Math.max(1,Math.round((zoom?zw:pw)*r.w));vh=Math.max(1,Math.round((zoom?zh:ph)*r.h));const __t=performance.now();pr.draw(p.s,r,vw,vh,ld(p),p.rot);if(document.body.classList.contains('perfon'))try{pr.g.finish()}catch(_){}window.__rms=performance.now()-__t;window.__rbusy=performance.now();cmpDraw(p,r);markTh([cur],300);fit();histUpdate();const gv=!e;$('#crop').classList.toggle('cm',e);$('#crop').style.display=gv?'block':'none';crop()})}
function fit(){const v=$('.view'),r=v.getBoundingClientRect(),two=v.classList.contains('cmp');fk=Math.min((r.width/(two?2:1)-20)/vw,(r.height-20)/vh);const k=zoom?Math.max(zk,fk):fk;$('#cv').style.width=vw*k+'px';$('#cv').style.height=vh*k+'px';if(two){$('#cvB').style.width=vw*k+'px';$('#cvB').style.height=vh*k+'px'}$('#cv').style.cursor=zoom?'grab':'';
if(anchor){const g=$('#stage').getBoundingClientRect();v.scrollLeft+=g.left+anchor.fx*g.width-anchor.ex;v.scrollTop+=g.top+anchor.fy*g.height-anchor.ey;anchor=null}}
addEventListener('resize',()=>{if(cur>=0)fit()});
function crop(){const p=P[cur],e=$('#crop');cropInfo(p);if(tab=='edit'){e.style.left=e.style.top='0';e.style.width=e.style.height='100%';return}e.style.left=p.r.x*100+'%';e.style.top=p.r.y*100+'%';e.style.width=p.r.w*100+'%';e.style.height=p.r.h*100+'%'}

// ui

$('#sl').innerHTML=LB.map(([k,n])=>`<div class="row"><span>${n}</span><input type="range" data-k="${k}" min="${k=='exp'||k=='temp'||k=='tint'?-2:k=='sharp'||k=='nr'||k=='cine'?0:-1}" max="${k=='exp'||k=='temp'||k=='tint'?2:1}" step="${k=='cine'?.1:.01}" value="0"><span></span></div>`).join('');['sharp','clar','nr','vig'].forEach(k=>{const r=document.querySelector('#sl input[data-k='+k+']');if(r)$('#sld').appendChild(r.closest('.row'))});
$('#ars').innerHTML=['1:1','4:3','9:16','16:9','free'].map(k=>`<button data-a="${k}">${AR[k][0]}</button>`).join('');
function sync(){const p=P[cur];if(!p)return;document.querySelectorAll('input[data-k]').forEach(i=>{const k=i.dataset.k;const v=p.s[k]||0;i.value=v;i.nextElementSibling.textContent=k=='exp'?v.toFixed(2):/^cg.H$/.test(k)?Math.round(v)+'°':k=='cine'?Math.round(v*10):Math.round(v*100)});
document.querySelectorAll('[data-l]').forEach(b=>b.classList.toggle('on',b.dataset.l==p.look));document.querySelectorAll('[data-a]').forEach(b=>b.classList.toggle('on',b.dataset.a==(p.ar=='3:4'?'4:3':p.ar)));drawCrv();cropInfo(p);cgSw(p)}

let mxm='s';const MXN={h:'Matiz',s:'Saturação',l:'Luminância',k:'Contraste'};
$('#mxT').innerHTML=Object.entries(MXN).map(([t,n])=>`<button data-mt="${t}">${n}</button>`).join('');
$('#mxl').innerHTML=Object.keys(MXN).map(t=>BAND.map((b,i)=>`<div class="row" data-mr="${t}"><span><i class="dot" style="background:${b[3]}"></i>${b[0][0].toUpperCase()+b[0].slice(1)}</span><input type="range" data-k="m${t}${i}" min="-1" max="1" step=".01" value="0" aria-label="${MXN[t]} ${b[0]}"><span></span></div>`).join('')).join('');
$('#cgl').innerHTML=[['S','Sombras'],['M','Tons médios'],['H','Realces']].map(([x,n])=>`<div class="cgh">${n}<i class="sw" id="cgsw${x}"></i></div><div class="row"><span>Matiz</span><input type="range" data-k="cg${x}H" min="0" max="360" step="1" value="0" aria-label="Matiz ${n}"><span></span></div><div class="row"><span>Saturação</span><input type="range" data-k="cg${x}S" min="0" max="1" step=".01" value="0" aria-label="Saturação ${n}"><span></span></div>`).join('');
function mxUI(){document.querySelectorAll('[data-mt]').forEach(b=>b.classList.toggle('on',b.dataset.mt==mxm));document.querySelectorAll('[data-mr]').forEach(r=>r.style.display=r.dataset.mr==mxm?'':'none')}
document.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{mxm=b.dataset.mt;mxUI()});mxUI();
function cgSw(p){for(const x of 'SMH'){const e=$('#cgsw'+x);if(e)e.style.background=`hsl(${p.s['cg'+x+'H']||0},${Math.round(100*Math.min(1,(p.s['cg'+x+'S']||0)*1.6))}%,${50}%)`}}
document.querySelectorAll('input[data-k]').forEach(i=>{i.oninput=()=>{const p=P[cur];if(!p)return;touch([cur]);p.s[i.dataset.k]=+i.value;p.look='';sync();draw()};i.ondblclick=()=>{const p=P[cur];if(!p)return;touch([cur],1);p.s[i.dataset.k]=0;sync();draw()}});

$('#rst').onclick=()=>{const p=P[cur];if(!p)return;touch([cur],1);p.s={...DEF};p.look='';p.cv=newCv();p._ld=null;sync();draw()};
$('#all').onclick=()=>{const p=P[cur];if(!p)return;touch(P.map((_,i)=>i),1);P.forEach(q=>{q.s={...p.s};q.look=p.look;q.cv=JSON.parse(JSON.stringify(p.cv));q._ld=null});$('#st').textContent='Ajustes aplicados a todas as fotos'};
function setAR(a,keep){const p=P[cur];if(!p)return;if(!keep&&a=='4:3'&&p.H>p.W)a='3:4';touch([cur],1);p.cr=p.cr||{};p.cr[p.ar]=p.r;p.ar=a;
const rr0=ratioK(a,p),okc=p.cr[a]&&(rr0==null||Math.abs(p.W*p.cr[a].w/(p.H*p.cr[a].h)/rr0-1)<.03);if(okc)p.r={...p.cr[a]};else{const r=ratio(p);if(r){let w=1,h=hW(p,w,r);if(h>1){h=1;w=wH(p,h,r)}p.r={x:(1-w)/2,y:(1-h)/2,w,h}}else p.r={x:0,y:0,w:1,h:1}}
p.r=fitR(p,p.r,p.rot);if(document.activeElement&&document.activeElement.tagName=='BUTTON')document.activeElement.blur();sync();goTab('crop');autoApply()}
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>setAR(b.dataset.a));
const ROT={'4:3':'3:4','3:4':'4:3','9:16':'16:9','16:9':'9:16'};
$('#rot').onclick=()=>{const p=P[cur];if(p&&ROT[p.ar])setAR(ROT[p.ar],1)};
$('#rcr').onclick=()=>{const p=P[cur];if(!p)return;touch([cur],1);p.r={x:0,y:0,w:1,h:1};p.ar='free';p.cr={};p.rot=0;sync();crop();draw()};

// crop drag
let dr=null;const ce=$('#crop');
ce.onpointerdown=e=>{const p=P[cur];if(!p)return;ce.setPointerCapture(e.pointerId);dr={cm:tab=='edit',h:e.target.dataset.c||'m',x:e.clientX,y:e.clientY,r:{...p.r},b:$('#stage').getBoundingClientRect()}};
ce.onpointermove=e=>{if(!dr)return;dr.moved=1;touch([cur]);const p=P[cur],o=dr.r,b=dr.b;
const k=dr.cm?-o.w:1,k2=dr.cm?-o.h:1;if(dr.h=='m'){p.r=conRect(p,p.r,{x:cl(o.x+k*(e.clientX-dr.x)/b.width,0,1-o.w),y:cl(o.y+k2*(e.clientY-dr.y)/b.height,0,1-o.h),w:o.w,h:o.h})}
else{const ux=(e.clientX-b.left)/b.width,uy=(e.clientY-b.top)/b.height,nx=cl(dr.cm?o.x+ux*o.w:ux,0,1),ny=cl(dr.cm?o.y+uy*o.h:uy,0,1),sx=dr.h.includes('e')?1:-1,sy=dr.h.includes('s')?1:-1,
ax=sx>0?o.x:o.x+o.w,ay=sy>0?o.y:o.y+o.h,mW=sx>0?1-ax:ax,mH=sy>0?1-ay:ay,r=ratio(p);
let w=Math.min(mW,Math.max(.04,(nx-ax)*sx)),h;
if(r){h=hW(p,w,r);if(h>mH){h=mH;w=wH(p,h,r)}}else h=Math.min(mH,Math.max(.04,(ny-ay)*sy));
p.r=conRect(p,p.r,{x:sx>0?ax:ax-w,y:sy>0?ay:ay-h,w,h})}
if(dr.cm){if(dr.h=='m')draw();else{const q=p.r,s2=ce.style;s2.left=(q.x-o.x)/o.w*100+'%';s2.top=(q.y-o.y)/o.h*100+'%';s2.width=q.w/o.w*100+'%';s2.height=q.h/o.h*100+'%'}}else crop()};
ce.ondblclick=e=>{if(tab=='edit')$('#cv').ondblclick(e);else if(tab=='crop'&&cur>=0&&!ruler){e.preventDefault();$('#apb').click()}};
ce.onpointerup=()=>{const mv=dr&&dr.moved,cm=dr&&dr.cm;dr=null;if(mv&&cm){draw();return}if(false){goTab('edit');$('#st').textContent='Recorte aplicado. Para ajustar de novo: botão Recorte ou tecla R.'}};
ce.onpointercancel=()=>dr=null;

// export
$('#q').oninput=e=>$('#qv').textContent=e.target.value+'%';
if(!window.showDirectoryPicker)$('#dirn').textContent='Salva na pasta Downloads do navegador';
$('#dir').onclick=async()=>{try{dirH=await showDirectoryPicker({mode:'readwrite'});$('#dirn').textContent='Pasta: '+dirH.name}catch(e){$('#dirn').textContent=window.showDirectoryPicker?'Nenhuma pasta escolhida':'Este navegador não escolhe pasta: salva em Downloads'}};
const slp=ms=>new Promise(r=>setTimeout(r,ms));
let dlChain=Promise.resolve();
function renderBlob(p,b,rc){rc=fitR(p,rc,p.rot);exR=exR||new R(document.createElement('canvas'));const g=exR.g;let w,h;
if(b.raw){w=b.width;h=b.height;exR.texF(b.f16,w,h)}else{const mt=g.getParameter(g.MAX_TEXTURE_SIZE),s=Math.min(1,mt/Math.max(b.width,b.height));w=Math.round(b.width*s);h=Math.round(b.height*s);
const src=document.createElement('canvas');src.width=w;src.height=h;src.getContext('2d').drawImage(b,0,0,w,h);b.close();
exR.tex(src,w,h)}
const cw=rc.w*w,ch=rc.h*h,L=+$('#size').value,k=L?Math.min(1,L/Math.max(cw,ch)):1;
exR.draw(p.s,rc,Math.max(1,Math.round(cw*k)),Math.max(1,Math.round(ch*k)),ld(p),p.rot);
const qq=$('#q').value/100,W0=exR.cv.width,H0=exR.cv.height,tag=bl=>{if(bl){bl._w=W0;bl._h=H0}return bl};if(WM){const c2=document.createElement('canvas');c2.width=exR.cv.width;c2.height=exR.cv.height;const x=c2.getContext('2d');x.drawImage(exR.cv,0,0);drawWM(x,c2.width,c2.height);return new Promise(r=>c2.toBlob(r,'image/jpeg',qq)).then(tag)}
return new Promise(r=>exR.cv.toBlob(r,'image/jpeg',qq)).then(tag)}
let WM=null;function drawWM(x,w,h){const o=WM,fs=Math.max(12,Math.round(w*o.s/100)),m=Math.round(fs*.8);x.save();x.globalAlpha=o.o;x.font='600 '+fs+'px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=Math.round(fs/3);x.textBaseline='bottom';const tw=x.measureText(o.t).width;let px=w-tw-m,py=h-m;if(o.p=='bl')px=m;else if(o.p=='bc')px=(w-tw)/2;else if(o.p=='c'){px=(w-tw)/2;py=h/2+fs/2}x.fillText(o.t,px,py);x.restore()}
async function outDir(){if(!dirH)return null;const fo=F.find(f=>f.id===curF);return fo&&!fo.date?await dirH.getDirectoryHandle(fo.name.replace(/[^a-zA-Z0-9 À-ÿ_-]/g,'_'),{create:true}):dirH}
async function saveBlob(blob,name,dh){if(dh){const fh=await dh.getFileHandle(name,{create:true}),wr=await fh.createWritable();await wr.write(blob);await wr.close()}
else{dlChain=dlChain.then(async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);await slp(250)});await dlChain}}
const slugA=x=>String(x).trim().replace(/[\\/:*?"<>|]/g,'_').replace(/\s+/g,' ').slice(0,40)||'atleta';
const GRP=(p,sub)=>sub=='ath'?(p.ath?slugA(p.ath):'Sem atleta'):sub=='rate'?(p.rate?p.rate+' estrela'+(p.rate>1?'s':''):'Sem nota'):sub=='col'?(p.col?CNM[p.col]:'Sem cor'):sub=='cam'?slugA(p.cam||'Sem câmera'):'';
const fileSafe=x=>String(x).replace(/[\\/:*?"<>|]/g,'_').replace(/\s+/g,' ').trim();
function exName(p,pat,n,suf){const d=new Date(),dt=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const T={original:p.f.name.replace(/\.[^.]+$/,''),n:String(n).padStart(3,'0'),atleta:p.ath||'',nota:p.rate?p.rate+'estrelas':'',cor:p.col?CNM[p.col]:'',camera:p.cam||'',data:dt};let o=String(pat||'{original}_edit').replace(/\{(\w+)\}/g,(m,k)=>k in T?T[k]:m);o=fileSafe(o).replace(/^\.+/,'')||'foto';return o+(suf||'')+'.jpg'}
// ===== metadados: copia data, hora, câmera, lente, ajustes de captura e GPS da foto original para a exportada =====
const EXU={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8},EXM=new WeakMap();
function ifdRead(b,base,off){if(base<0||base+8>b.length)return null;const le=b[base]==0x49;if(!le&&b[base]!=0x4D)return null;
const u16=o=>{o+=base;return le?b[o]|b[o+1]<<8:b[o]<<8|b[o+1]},u32=o=>{o+=base;return le?(b[o]|b[o+1]<<8|b[o+2]<<16)+b[o+3]*16777216:b[o]*16777216+(b[o+1]<<16|b[o+2]<<8|b[o+3])};
if(off==null)off=u32(4);if(!off||base+off+2>b.length)return null;const n=u16(off);if(!n||n>500)return null;const out=[];
for(let k=0;k<n;k++){const e=off+2+k*12;if(base+e+12>b.length)break;const tag=u16(e),ty=u16(e+2),c=u32(e+4),us=EXU[ty];if(!us||!c)continue;const sz=us*c;if(sz>8192)continue;const vo=sz>4?u32(e+8):e+8;if(base+vo+sz>b.length)continue;
const v=new Uint8Array(sz),st=ty==5||ty==10?4:us;for(let i=0;i<sz;i+=st)for(let j=0;j<st;j++)v[i+j]=b[base+vo+i+(le?j:st-1-j)];out.push({tag,ty,c,v})}return out}
const ifdPtr=(L,t)=>{const e=L&&L.find(x=>x.tag==t&&(x.ty==4||x.ty==13)&&x.v.length>=4);return e?e.v[0]|e.v[1]<<8|e.v[2]<<16|e.v[3]*16777216:0};
async function exifSrc(p){const f=p.raw||p.f;if(!f)return null;const b=new Uint8Array(await f.slice(0,4194304).arrayBuffer()),n=b.length;
const app1=s=>{let i=s+2;while(i+10<n&&b[i]==0xFF){const m=b[i+1],L=(b[i+2]<<8)|b[i+3];if(m==0xE1&&b[i+4]==0x45&&b[i+5]==0x78&&b[i+6]==0x69&&b[i+7]==0x66)return i+10;if(m==0xDA||L<2)break;i+=2+L}return -1};
const tif=i=>(b[i]==0x49&&b[i+1]==0x49)||(b[i]==0x4D&&b[i+1]==0x4D);
let base=b[0]==0xFF&&b[1]==0xD8?app1(0):(tif(0)?0:-1),i0=base>=0?ifdRead(b,base):null,ie=null,ig=null;
if(i0){const pe=ifdPtr(i0,0x8769),pg=ifdPtr(i0,0x8825);if(pe)ie=ifdRead(b,base,pe);if(pg)ig=ifdRead(b,base,pg)}
if(!ie){// Canon CR3: blocos CMT1 (câmera), CMT2 (Exif) e CMT4 (GPS)
const cm=k=>{for(let j=0;j<Math.min(n,3e6)-8;j++)if(b[j]==0x43&&b[j+1]==0x4D&&b[j+2]==0x54&&b[j+3]==0x30+k&&tif(j+4))return j+4;return -1};const c1=cm(1);
if(c1>=0){i0=ifdRead(b,c1)||i0;ie=ifdRead(b,cm(2));const c4=cm(4);if(c4>=0)ig=ifdRead(b,c4)}}
if(!ie){// outros RAW (ex.: Fujifilm RAF): Exif da prévia JPEG embutida
for(let j=0;j<n-12;j++)if(b[j]==0x45&&b[j+1]==0x78&&b[j+2]==0x69&&b[j+3]==0x66&&!b[j+4]&&!b[j+5]&&tif(j+6)){const t0=ifdRead(b,j+6);const pe=ifdPtr(t0,0x8769);if(pe){i0=i0&&i0.some(e=>e.tag==0x10F)?i0:t0;ie=ifdRead(b,j+6,pe);const pg=ifdPtr(t0,0x8825);if(pg&&!ig)ig=ifdRead(b,j+6,pg);break}}}
if(!i0&&!ie&&!ig)return null;return{i0:i0||[],ie:ie||[],ig:ig||[]}}
function exifBuild(m,w,h){const K0=[0x10E,0x10F,0x110,0x131,0x132,0x13B,0x8298],SKIP=new Set([0x927C,0xA005,0xA002,0xA003,0x8769,0x8825]),
u=(t,ty,a)=>{const v=new Uint8Array(a.length*(ty==3?2:4)),d=new DataView(v.buffer);a.forEach((x,i)=>ty==3?d.setUint16(i*2,x,true):d.setUint32(i*4,x,true));return{tag:t,ty,c:a.length,v}};
const I0=m.i0.filter(e=>K0.includes(e.tag));I0.push(u(0x112,3,[1]));
let EX=m.ie.filter(e=>!SKIP.has(e.tag)),GP=m.ig.slice();
if(EX.length||w){EX.push(u(0xA002,4,[w]),u(0xA003,4,[h]))}
const pad=L=>L.reduce((s,e)=>s+(e.v.length>4?e.v.length+(e.v.length&1):0),0),size=L=>2+12*L.length+4+pad(L);
for(let tries=0;tries<3;tries++){const hasE=EX.length>0,hasG=GP.length>0,A=I0.slice();if(hasE)A.push({tag:0x8769,ty:4,c:1,v:new Uint8Array(4),p:'E'});if(hasG)A.push({tag:0x8825,ty:4,c:1,v:new Uint8Array(4),p:'G'});
[A,EX,GP].forEach(L=>L.sort((a,b)=>a.tag-b.tag));const oE=8+size(A),oG=oE+(hasE?size(EX):0),tot=oG+(hasG?size(GP):0);
if(tot>65000){EX=EX.filter(e=>e.v.length<=256);if(tries==1)EX=EX.filter(e=>e.v.length<=4||e.tag<0xA000);continue}
const o=new Uint8Array(tot),dv=new DataView(o.buffer);o.set([0x49,0x49,42,0,8,0,0,0]);
const wr=(L,at)=>{dv.setUint16(at,L.length,true);let d=at+2+12*L.length+4;L.forEach((e,k)=>{const q=at+2+k*12;dv.setUint16(q,e.tag,true);dv.setUint16(q+2,e.ty,true);dv.setUint32(q+4,e.c,true);if(e.p){dv.setUint32(q+8,e.p=='E'?oE:oG,true);return}if(e.v.length<=4)o.set(e.v,q+8);else{dv.setUint32(q+8,d,true);o.set(e.v,d);d+=e.v.length+(e.v.length&1)}});dv.setUint32(at+2+12*L.length,0,true)};
wr(A,8);if(hasE)wr(EX,oE);if(hasG)wr(GP,oG);return o}return null}
async function withMeta(p,bl){try{if(!bl)return bl;let m=EXM.get(p);if(!m){m=exifSrc(p).catch(()=>null);EXM.set(p,m)}m=await m;if(!m)return bl;const t=exifBuild(m,bl._w||0,bl._h||0);if(!t)return bl;
const hd=new Uint8Array(await bl.slice(0,32).arrayBuffer());if(hd[0]!=0xFF||hd[1]!=0xD8)return bl;let at=2;if(hd[2]==0xFF&&hd[3]==0xE0)at=4+((hd[4]<<8)|hd[5]);
const a=new Uint8Array(10+t.length),L=8+t.length;a.set([0xFF,0xE1,L>>8,L&255,0x45,0x78,0x69,0x66,0,0]);a.set(t,10);return new Blob([bl.slice(0,at),a,bl.slice(at)],{type:'image/jpeg'})}catch(_){return bl}}
async function run(list,opt){const st={set textContent(v){$('#st').textContent=v;$('#exMsg').textContent=v}};if(!list.length){st.textContent='Importe fotos antes de exportar';return}
opt=opt===true?{sub:'ath',pat:'{atleta}_{n}'}:(opt||{});const pat=opt.pat||'{original}_edit',sub=opt.sub||'none',start=Number.isFinite(opt.start)?opt.start:1,top=fileSafe(opt.top||'');WM=opt.wm||null;
try{const jobs=[];list.forEach(p=>{if($('#allfmt').checked){p.cr=p.cr||{};p.cr[p.ar]=p.r;const ks=Object.keys(p.cr).filter(k=>k!='free');if(ks.length){ks.forEach(k=>jobs.push({p,rc:p.cr[k],suf:'_'+k.replace(':','x')}));return}}jobs.push({p,rc:p.r,suf:''})});
{const cnt={},used=new Set();jobs.forEach(j=>{const g=GRP(j.p,sub);j.sub=g;cnt[g]=(cnt[g]===undefined?start-1:cnt[g])+1;let nm=exName(j.p,pat,cnt[g],j.suf),k=2;const key=top+'/'+g+'/';while(used.has(key+nm)){nm=exName(j.p,pat,cnt[g],j.suf).replace(/\.jpg$/,'_'+k+'.jpg');k++}used.add(key+nm);j.nm=nm})}
let lastRaw=null;const N=Math.max(1,TIERS[tier].x),t0=performance.now(),dh=await outDir(),act=new Set(),dc=new Map(),dec=j=>j.b||(j.b=j.p.raw?(lastRaw&&lastRaw.p===j.p?lastRaw.b:(lastRaw={p:j.p,b:rawForExport(j.p).catch(()=>createImageBitmap(j.p.f))})&&lastRaw.b):createImageBitmap(j.p.f));let done=0;
const dirFor=async j=>{const parts=[top,j.sub].filter(Boolean);if(!dh||!parts.length)return dh;const k=parts.join('/');if(!dc.has(k))dc.set(k,(async()=>{let d=dh;for(const q of parts)d=await d.getDirectoryHandle(q,{create:true});return d})());return dc.get(k)};
for(let k=0;k<Math.min(N,jobs.length);k++)dec(jobs[k]);
for(let i=0;i<jobs.length;i++){const j=jobs[i];if(i+N<jobs.length)dec(jobs[i+N]);const bm=await j.b;j.b=null;
const pre=dh?[]:[top,j.sub].filter(x=>x&&!j.nm.toLowerCase().includes(x.toLowerCase())),name=(pre.length?pre.join('_').replace(/ /g,'-')+'_':'')+j.nm;
const pm=renderBlob(j.p,bm,j.rc).then(bl=>withMeta(j.p,bl)).then(async bl=>saveBlob(bl,name,await dirFor(j))).then(()=>{done++;st.textContent=`Exportando ${done}/${jobs.length}…`});
act.add(pm);pm.then(()=>act.delete(pm),()=>act.delete(pm));
if(act.size>=N*2)await Promise.race(act)}
await Promise.all(act);
st.textContent=`${jobs.length} arquivo(s) exportado(s) em ${((performance.now()-t0)/1000).toFixed(1)} s`}catch(e){st.textContent='Falha ao exportar: '+e.message}finally{WM=null}}
$('#expAth').onclick=()=>{const l=vis().map(([p])=>p).filter(p=>p.ath);if(!l.length){$('#st').textContent='Marque o atleta nas fotos (Triagem, campo Atleta) para exportar por atleta';return}run(l,true)};
$('#exp1').onclick=()=>run(P[cur]?[P[cur]]:[]);
$('#expAll').onclick=()=>run(vis().map(([p])=>p));

// arrastar e soltar, pastas, abas, zoom e curva
$('#fdir').onchange=e=>{ingest([...e.target.files]);e.target.value=''};
async function walk(en,out){if(en.isFile)out.push(await new Promise(r=>en.file(r,()=>r(null))));else if(en.isDirectory){const rd=en.createReader();let b;do{b=await new Promise(r=>rd.readEntries(r,()=>r([])));for(const c of b)await walk(c,out)}while(b.length)}}
const hasF=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
const dzOn=e=>{if(hasF(e)){e.preventDefault();e.dataTransfer.dropEffect='copy';document.body.classList.add('dz')}};
window.addEventListener('dragenter',dzOn,true);window.addEventListener('dragover',dzOn,true);
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dz')},true);window.addEventListener('dragend',()=>document.body.classList.remove('dz'),true);
window.addEventListener('drop',async e=>{if(!hasF(e))return;e.preventDefault();e.stopPropagation();document.body.classList.remove('dz');const st=$('#st');
// tudo que depende do evento precisa ser lido antes de qualquer await
let files=[],ents=[];try{files=[...e.dataTransfer.files];ents=[...e.dataTransfer.items].filter(i=>i.kind==='file').map(i=>i.webkitGetAsEntry?i.webkitGetAsEntry():null).filter(Boolean)}catch(_){}
let out=files;
if(ents.some(x=>x.isDirectory)){st.textContent='Lendo a pasta…';out=[];try{for(const en of ents)await walk(en,out)}catch(_){}if(!out.length)out=files}
out=out.filter(isImg);if(!out.length){st.textContent='Nenhuma imagem (JPG, PNG, WebP ou RAW) encontrada no que foi solto';return}
try{const d=await askDest(out.length);if(!d){st.textContent='Importação cancelada';return}let dest=d.id;if(d.name){dest=++fid;F.push({id:dest,name:d.name,par:d.par})}await ingest(out,dest)}catch(err){st.textContent='Falha ao importar: '+err.message}},true);
function tree(){const el=$('#tree');el.innerHTML='';{const x=document.getElementById('xlix');if(x)x.innerHTML=''}
const row=(id,name,lv,n)=>{const d=document.createElement('div');d.className='fl'+(curF===id&&!TRASH?' on':'');d.style.paddingLeft=8+lv*14+'px';d.innerHTML='<span></span><em>'+n+'</em>';d.firstChild.textContent=name;
d.onclick=()=>{curF=id;tree();strip();const v=vis();if(v.length&&!(P[cur]&&inF(P[cur],curF)))sel(v[0][1])};
d.ondragover=e=>{if(id!=='all'&&[...e.dataTransfer.types].includes('text/plain'))e.preventDefault()};
d.ondrop=e=>{e.preventDefault();sl.forEach(i=>{if(!P[i].fs.includes(id))P[i].fs.push(id)});tree();strip()};el.appendChild(d)};
const hd=t=>{const h=document.createElement('div');h.className='gh';h.textContent=t;el.appendChild(h)};
const kids=(par,date,lv)=>F.filter(f=>f.par===par&&(par!==null||!!f.date===date)).forEach(f=>{row(f.id,f.name,lv,P.filter(p=>!p.del&&inF(p,f.id)).length);kids(f.id,false,lv+1)});
row('all','Todas as fotos',0,P.filter(p=>!p.del).length);hd('Importações');kids(null,true,0);hd('Minhas pastas');kids(null,false,0);{const d=document.createElement('div');d.className='fl trash'+(TRASH?' on':'');d.innerHTML='<span>🗑 Lixeira</span><em>'+P.filter(p=>p.del).length+'</em>';(document.getElementById('xlix')||el).appendChild(d)}}
F.push({id:++fid,name:'Seleção',par:null});
const mkF=sub=>{const n=$('#nf').value.trim();if(!n)return;const o=F.find(f=>f.id===curF);F.push({id:++fid,name:n,par:sub&&o&&!o.date?o.id:null});$('#nf').value='';tree()};
$('#nfb').onclick=()=>mkF(0);$('#nfs').onclick=()=>mkF(1);$('#nf').onkeydown=e=>{if(e.key=='Enter')mkF(e.shiftKey)};
$('#rmf').onclick=()=>{const o=F.find(f=>f.id===curF);if(!o||o.date){$('#st').textContent='Abra uma das suas pastas para remover fotos dela';return}(sl.size?[...sl]:cur>=0?[cur]:[]).forEach(i=>P[i].fs=P[i].fs.filter(x=>x!==curF));tree();strip();$('#st').textContent='Foto removida da pasta '+o.name};
tree();
function unzoom(){if(zoom){zoom=false;if(pF){pw=pF.w;ph=pF.h;pr.texF(pF.f16,pF.w,pF.h)}else pr.tex(pc,pw,ph)}}
function goTab(t){if(grid&&t!='edit')gridSet(false);unzoom();tab=t;if(tabbed()){if(t=='crop')setAT('recorte');else if(document.querySelector('aside').dataset.at=='recorte')setAT('ajustes')}if(t=='crop'){const e=$('#secCrop');if(e)e.open=true}document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t==t));railUI();if(cur>=0)draw()}

// desfazer / refazer (Ctrl+Z, Ctrl+Shift+Z ou Ctrl+Y; no Mac use Cmd)
const U=[],RD=[];let gt=null;
const snap1=p=>JSON.stringify({s:p.s,cv:p.cv,look:p.look,ar:p.ar,r:p.r,cr:p.cr||{},rot:p.rot||0});
function touch(ix,force){if(force){U.push(ix.map(i=>[i,snap1(P[i])]));RD.length=0;clearTimeout(gt);gt=null}else{if(!gt){U.push(ix.map(i=>[i,snap1(P[i])]));RD.length=0}clearTimeout(gt);gt=setTimeout(()=>{gt=null},600)}if(U.length>150)U.shift()}
function undo(redo){clearTimeout(gt);gt=null;const A=redo?RD:U,B=redo?U:RD,e=A.pop();if(!e){$('#st').textContent=redo?'Nada para refazer':'Nada para desfazer';return}
B.push(e.map(([i])=>[i,snap1(P[i])]));e.forEach(([i,js])=>{const p=P[i],o=JSON.parse(js);p.s=o.s;p.cv=o.cv;p.look=o.look;p.ar=o.ar;p.r=o.r;p.cr=o.cr;p.rot=o.rot||0;p._ld=null});
markTh(e.map(x=>x[0]));const i0=e[0][0];if(e.length==1&&i0!==cur)sel(i0);else if(cur>=0){sync();draw()}
$('#st').textContent=(redo?'Refeito':'Desfeito')+' · '+U.length+' passo(s) para desfazer'}
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&!/^(range|checkbox|file)$/.test(t.type))))return;if(document.querySelector('#dlg.on,#cpm.on,#exm.on'))return;if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
if(k=='z'&&!e.shiftKey){e.preventDefault();undo(false)}else if(k=='y'||(k=='z'&&e.shiftKey)){e.preventDefault();undo(true)}
else if(k=='c'&&!e.shiftKey&&!String(getSelection())){e.preventDefault();copyEdit()}
else if(k=='v'&&!e.altKey){e.preventDefault();e.shiftKey?pasteTo(vis().map(x=>x[1])):pasteTo(pasteSel())}});

// zoom: roda do mouse/touchpad, arrastar para mover
let zk=1,zbusy=false,fk=1,anchor=null,pan=null;
const vwEl=$('.view');
function exitZoom(){unzoom();$('#st').textContent='';draw()}
async function enterZoom(k0,ex,ey){const p=P[cur];if(!p||tab!='edit'||zbusy||zoom)return;zbusy=true;
try{const g=$('#stage').getBoundingClientRect(),mt=pr.g.getParameter(pr.g.MAX_TEXTURE_SIZE);
if(p.raw&&RAWC&&RAWC.p===p){const t=rawToF16(RAWC.d,Math.min(mt,6000),tcMed(p));zw=t.w;zh=t.h;pr.texF(t.f16,zw,zh)}else{const b=await createImageBitmap(p.f),s=Math.min(1,mt/Math.max(b.width,b.height));zw=Math.round(b.width*s);zh=Math.round(b.height*s);
const c=document.createElement('canvas');c.width=zw;c.height=zh;c.getContext('2d').drawImage(b,0,0,zw,zh);b.close();pr.tex(c,zw,zh)}zoom=true;
const vr=vwEl.getBoundingClientRect(),f0=Math.min((vr.width-20)/(zw*p.r.w),(vr.height-20)/(zh*p.r.h));zk=Math.max(k0=='fit'?f0*1.15:k0,f0*1.15);
anchor=ex==null?null:{fx:(ex-g.left)/g.width,fy:(ey-g.top)/g.height,ex,ey};
$('#st').textContent='Zoom: roda do mouse aproxima e afasta, arraste para mover, dois cliques saem.';draw()}finally{zbusy=false}}
$('#cv').ondblclick=e=>{if(tab!='edit'||cur<0)return;zoom?exitZoom():enterZoom(1/devicePixelRatio,e.clientX,e.clientY)};
vwEl.addEventListener('wheel',e=>{if(tab!='edit'||cur<0||zbusy)return;const dy=e.deltaMode==1?e.deltaY*33:e.deltaY;
if(!zoom){if(dy<0&&$('#stage').style.display=='block'){e.preventDefault();enterZoom('fit',e.clientX,e.clientY)}return}
e.preventDefault();const g=$('#stage').getBoundingClientRect();anchor={fx:(e.clientX-g.left)/g.width,fy:(e.clientY-g.top)/g.height,ex:e.clientX,ey:e.clientY};
zk=Math.min(8,zk*Math.exp(-dy*(e.ctrlKey?.01:.0018)));if(zk<=fk*1.02){anchor=null;exitZoom();return}fit()},{passive:false});
$('#cv').addEventListener('pointerdown',e=>{if(!zoom||e.button!==0)return;pan={x:e.clientX,y:e.clientY,l:vwEl.scrollLeft,t:vwEl.scrollTop};e.target.setPointerCapture(e.pointerId);e.target.style.cursor='grabbing'});
$('#cv').addEventListener('pointermove',e=>{if(!pan)return;vwEl.scrollLeft=pan.l-(e.clientX-pan.x);vwEl.scrollTop=pan.t-(e.clientY-pan.y)});
const endPan=e=>{pan=null;e.target.style.cursor=zoom?'grab':''};
$('#cv').addEventListener('pointerup',endPan);$('#cv').addEventListener('pointercancel',endPan);
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>goTab(b.dataset.t));

const newCv=()=>({m:[[0,0],[1,1]],r:[[0,0],[1,1]],g:[[0,0],[1,1]],b:[[0,0],[1,1]]});
function lutOf(pts){const n=pts.length,x=pts.map(a=>a[0]),y=pts.map(a=>a[1]),d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/(x[i+1]-x[i]||1e-6);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
for(let i=0;i<n-1;i++){if(d[i]==0){m[i]=m[i+1]=0}else{const a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}}
const o=new Float32Array(256);let k=0;for(let j=0;j<256;j++){const t=j/255;while(k<n-2&&t>x[k+1])k++;const h=x[k+1]-x[k]||1e-6,u=(t-x[k])/h,u2=u*u,u3=u2*u;o[j]=cl(y[k]*(2*u3-3*u2+1)+h*m[k]*(u3-2*u2+u)+y[k+1]*(-2*u3+3*u2)+h*m[k+1]*(u3-u2),0,1)}return o}
function ld(p){if(p._ld)return p._ld;const L={};for(const k of 'mrgb')L[k]=lutOf(p.cv[k]);const d=new Uint8Array(1024);for(let i=0;i<256;i++){const v=Math.round(L.m[i]*255);d[i*4]=L.r[v]*255+.5;d[i*4+1]=L.g[v]*255+.5;d[i*4+2]=L.b[v]*255+.5;d[i*4+3]=255}return p._ld=d}
$('#chs').innerHTML=[['m','RGB'],['r','R'],['g','G'],['b','B']].map(([k,n])=>`<button data-ch="${k}" class="${k=='m'?'on':''}">${n}</button>`).join('');
document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{chn=b.dataset.ch;document.querySelectorAll('[data-ch]').forEach(x=>x.classList.toggle('on',x==b));drawCrv()});
function drawCrv(){const p=P[cur],c=$('#crv'),x=c.getContext('2d'),S=240,cs=getComputedStyle(document.documentElement);x.clearRect(0,0,S,S);x.fillStyle=cs.getPropertyValue('--st');x.fillRect(0,0,S,S);x.strokeStyle=cs.getPropertyValue('--bd');x.lineWidth=1;for(let i=1;i<4;i++){x.beginPath();x.moveTo(i*S/4,0);x.lineTo(i*S/4,S);x.moveTo(0,i*S/4);x.lineTo(S,i*S/4);x.stroke()}
if(!p)return;const col={m:'#888',r:'#e5484d',g:'#30a46c',b:'#3e63dd'};
for(const k of ['r','g','b','m']){x.strokeStyle=k==chn?cs.getPropertyValue('--tx'):col[k];x.globalAlpha=k==chn?1:.35;x.lineWidth=k==chn?2:1;x.beginPath();lutOf(p.cv[k]).forEach((v,j)=>x[j?'lineTo':'moveTo'](j/255*S,S-v*S));x.stroke()}
x.globalAlpha=1;x.fillStyle=cs.getPropertyValue('--ac');p.cv[chn].forEach(([a,b])=>{x.beginPath();x.arc(a*S,S-b*S,5,0,7);x.fill()})}
const cvEl=$('#crv');let cd=null;
const cpos=e=>{const b=cvEl.getBoundingClientRect();return[cl((e.clientX-b.left)/b.width,0,1),cl(1-(e.clientY-b.top)/b.height,0,1)]};
function cvMove(e){if(cd==null)return;touch([cur]);const p=P[cur],pts=p.cv[chn];let[x,y]=cpos(e);if(cd==0)x=0;else if(cd==pts.length-1)x=1;else x=cl(x,pts[cd-1][0]+.02,pts[cd+1][0]-.02);pts[cd]=[x,y];p._ld=null;drawCrv();draw()}
cvEl.onpointerdown=e=>{const p=P[cur];if(!p)return;touch([cur]);cvEl.setPointerCapture(e.pointerId);const[x,y]=cpos(e),pts=p.cv[chn];let i=pts.findIndex(q=>Math.hypot(q[0]-x,q[1]-y)<.05);if(i<0){pts.push([x,y]);pts.sort((a,b)=>a[0]-b[0]);i=pts.findIndex(q=>q[0]==x)}cd=i;cvMove(e)};
cvEl.onpointermove=cvMove;cvEl.onpointerup=cvEl.onpointercancel=()=>cd=null;
cvEl.ondblclick=e=>{const p=P[cur];if(!p)return;const[x,y]=cpos(e),pts=p.cv[chn],i=pts.findIndex(q=>Math.hypot(q[0]-x,q[1]-y)<.05);if(i>0&&i<pts.length-1){touch([cur],1);pts.splice(i,1);p._ld=null;drawCrv();draw()}};

// ---- miniaturas re-renderizadas na GPU (mostram a edição, o recorte e o resultado do "colar") ----
const thQ=new Set(),thEl=new Map();let thT=null,thR=null;
function markTh(ix,delay){ix.forEach(i=>thQ.add(i));clearTimeout(thT);thT=setTimeout(pumpTh,delay||0)}
function pumpTh(){if(!thR){try{thR=new R(document.createElement('canvas'))}catch(_){thQ.clear();return}}
const t0=performance.now();
for(const i of thQ){if(performance.now()-t0>14)break;thQ.delete(i);const p=P[i];if(!p||!p.tc)continue;const r=p.r,w=Math.max(1,Math.round(p.tc.width*r.w)),h=Math.max(1,Math.round(p.tc.height*r.h));
thR.tex(p.tc,p.tc.width,p.tc.height);thR.draw(p.s,r,w,h,ld(p),p.rot);p.thumb=thR.cv.toDataURL('image/jpeg',.8);const im=thEl.get(i);if(im)im.src=p.thumb}
if(thQ.size)thT=setTimeout(pumpTh,0)}

// ---- presets criados por você (ficam salvos neste navegador) ----
let UL={};try{UL=JSON.parse(localStorage.getItem('dmUL')||'{}')}catch(_){}
const saveUL=()=>{try{localStorage.setItem('dmUL',JSON.stringify(UL))}catch(_){}};
function renderLooks(){const el=$('#looks');el.innerHTML='';{const b=document.createElement('button');b.dataset.l='Automático';b.textContent='✨ Automático (vivo e real)';b.className='autob';b.style.gridColumn='1/-1';el.appendChild(b)}
Object.keys(LOOKS).forEach(n=>{const b=document.createElement('button');b.dataset.l=n;b.textContent=n;el.appendChild(b)});
Object.keys(UL).forEach(n=>{const d=document.createElement('div');d.className='up';const b=document.createElement('button');b.dataset.l=n;b.textContent=n;const x=document.createElement('button');x.textContent='×';x.title='Excluir preset';x.setAttribute('aria-label','Excluir preset '+n);x.onclick=()=>{delete UL[n];saveUL();renderLooks()};d.append(b,x);el.appendChild(d)});
el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const p=P[cur];if(!p)return;const n=b.dataset.l,u=UL[n];if(n=='Automático'){autoLook(sl.size>1&&sl.has(cur)?[...sl]:[cur]);return}touch([cur],1);
if(u){p.s={...DEF,...u.s};p.cv=JSON.parse(JSON.stringify(u.cv));p._ld=null}else p.s={...DEF,...LOOKS[n]};p.look=n;sync();draw()});
if(cur>=0)sync()}
function savePreset(name){const p=P[cur];if(!p)return null;let n=name.trim().replace(/^["“'\s]+|["”'\s.]+$/g,'').slice(0,40);if(!n)return null;
const nm=LOOKS[n]?n+' (meu)':n,novo=!UL[nm];UL[nm]={s:{...DEF,...p.s},cv:JSON.parse(JSON.stringify(p.cv))};p.look=nm;saveUL();renderLooks();sync();$('#st').textContent='Preset "'+nm+'" '+(novo?'salvo':'atualizado')+' (ajustes, curvas e cores). Aparece na seção Looks.';return{nm,novo}}
const findPreset=n=>{const q=nz(n).trim();if(!q)return null;const all=[...Object.keys(UL),...Object.keys(LOOKS)];return all.find(x=>nz(x)==q)||all.find(x=>nz(x).includes(q))||all.find(x=>q.includes(nz(x)))||null};
function usePreset(nm,ix){touch(ix,1);const u=UL[nm];for(const i of ix){const q=P[i];if(u){q.s={...DEF,...u.s};q.cv=JSON.parse(JSON.stringify(u.cv))}else q.s={...DEF,...LOOKS[nm]};q._ld=null;q.look=nm}sync();if(ix.includes(cur))draw();markTh(ix)}
const savePresetUI=()=>{const i=$('#pname2'),i1=$('#pname'),n=(i.value||i1.value).trim();if(!P[cur]){$('#st').textContent='Abra uma foto para salvar o preset';return}if(!n){i.focus();$('#st').textContent='Dê um nome ao preset e clique em Salvar.';return}const o=savePreset(n);if(o){i.value=i1.value='';const out=$('#cmo');out.textContent='✓ Preset "'+o.nm+'" '+(o.novo?'salvo':'atualizado')+'. Para usar depois: botão dele em Looks ou o comando "aplicar preset '+o.nm+'".'}};
$('#psave').onclick=savePresetUI;$('#psave2').onclick=savePresetUI;
$('#pname').onkeydown=e=>{if(e.key=='Enter')savePresetUI()};$('#pname2').onkeydown=e=>{if(e.key=='Enter')savePresetUI()};
$('#pexp').onclick=()=>{if(!Object.keys(UL).length){$('#st').textContent='Você ainda não tem presets salvos.';return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({dmPresets:1,presets:UL},null,1)],{type:'application/json'}));a.download='dm-presets.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);$('#st').textContent='Presets exportados (dm-presets.json).'};
$('#pimp').onclick=()=>$('#pfile').click();
$('#pfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text()),src=j.presets||j;let n=0;for(const k in src){if(src[k]&&src[k].s&&src[k].cv){UL[k]={s:src[k].s,cv:src[k].cv};n++}}saveUL();renderLooks();$('#st').textContent=n+' preset(s) importado(s).'}catch(_){$('#st').textContent='Arquivo de presets inválido.'}};
renderLooks();

// ---- copiar e colar edição ----
let CB=null;
const pasteSel=()=>sl.size?[...sl]:cur>=0?[cur]:[];
function maxRect(p,rr){let w=1,h=hW(p,w,rr);if(h>1){h=1;w=wH(p,h,rr)}return{w,h}}
const ratioK=(k,p)=>{const a=AR[k]?AR[k][1]:null;return a==null?null:a=='o'?p.W/p.H:a};
function mapRect(sp,k,r,tp,k2){k2=k2||k;const rr=ratioK(k,sp);if(rr==null)return{...r};const ms=maxRect(sp,rr),mt=maxRect(tp,ratioK(k2,tp)),sc=ms.w?r.w/ms.w:1,w=Math.min(1,mt.w*sc),h=Math.min(1,mt.h*sc),cx=cl(r.x+r.w/2,w/2,1-w/2),cy=cl(r.y+r.h/2,h/2,1-h/2);return{x:cx-w/2,y:cy-h/2,w,h}}
const CPG=[['wb','Balanço de branco','temperatura e matiz',['temp','tint']],['tone','Exposição e tom','exposição, contraste, realces, sombras, brancos e pretos',['exp','con','hi','sh','wh','bl']],['pres','Presença e nitidez','textura, claridade, nitidez e redução de ruído',['tex','clar','sharp','nr']],['col','Cor','vibração e saturação',['vib','sat']],['cine','Cinematográfico','',['cine']],['vig','Vinheta','',['vig']],['mix','Misturador de cores','as 9 cores (matiz, saturação, luminância, contraste)',MXK],['grd','Correção de cores','sombras, tons médios e realces',['cgSH','cgSS','cgMH','cgMS','cgHH','cgHS']],['cv','Curvas de tom','RGB e canais',null],['crop','Recorte','formato e enquadramento de cada proporção',null],['rot','Ângulo do horizonte','endireitar',null]];
let cpLast={};try{cpLast=JSON.parse(localStorage.getItem('dmCP')||'{}')}catch(_){}
function askCopy(p){return new Promise(res=>{const m=$('#cpm'),g=$('#cpg');$('#cpt').textContent='O que copiar de '+p.f.name.replace(/\.[^.]+$/,'')+'?';g.innerHTML='';
CPG.forEach(([k,n,d])=>{const l=document.createElement('label');l.className='ck';l.innerHTML=`<input type="checkbox" data-cg="${k}"${cpLast[k]===false?'':' checked'}><span>${n}${d?`<small>${d}</small>`:''}</span>`;g.appendChild(l)});
const all=v=>g.querySelectorAll('input').forEach(c=>c.checked=v);$('#cpAll').onclick=()=>all(true);$('#cpNone').onclick=()=>all(false);
const done=v=>{m.classList.remove('on');m.onkeydown=null;res(v)};
$('#cpOk').onclick=()=>{const o={};g.querySelectorAll('input').forEach(c=>o[c.dataset.cg]=c.checked);cpLast=o;try{localStorage.setItem('dmCP',JSON.stringify(o))}catch(_){}done(o)};$('#cpNo').onclick=()=>done(null);
m.onkeydown=e=>{if(e.key=='Escape'){e.preventDefault();done(null)}else if(e.key=='Enter'&&e.target.tagName!='BUTTON'){e.preventDefault();$('#cpOk').click()}};
m.classList.add('on');setTimeout(()=>$('#cpOk').focus(),0)})}
async function copyEdit(){const p=P[cur];if(!p){$('#st').textContent='Abra uma foto para copiar a edição';return}
const o=await askCopy(p);if(!o)return;if(!Object.values(o).some(Boolean)){$('#cpinfo').textContent='Nada marcado para copiar.';$('#st').textContent='Nada marcado para copiar';return}
const cr={...(p.cr||{})};cr[p.ar]={...p.r};const sv={};let nS=0,tS=0;
for(const[k,,,keys]of CPG)if(keys){tS+=keys.length;if(o[k]){keys.forEach(x=>{sv[x]=p.s[x]||0});nS+=keys.length}}
CB={sp:p,sv:nS?sv:null,full:nS==tS,look:p.look,cv:o.cv?JSON.parse(JSON.stringify(p.cv)):null,crop:!!o.crop,hasRot:!!o.rot,ar:p.ar,rect:{...p.r},rot:p.rot||0,cr};
const w=CPG.filter(([k])=>o[k]).map(([k,n])=>n.toLowerCase());
$('#cpinfo').textContent='Copiado de '+p.f.name+': '+w.join(', ')+'.';$('#st').textContent='Edição copiada ('+w.length+' grupo(s)). Ctrl+V cola.'}
function pasteTo(ix){if(!CB){$('#st').textContent='Copie uma edição primeiro (Ctrl+C)';return}if(!ix.length)return;const t0=performance.now();touch(ix,1);
ix.forEach(i=>{const p=P[i];if(CB.sv){p.s={...DEF,...p.s,...CB.sv};p.look=CB.full?CB.look:''}if(CB.cv)p.cv=JSON.parse(JSON.stringify(CB.cv));
if(CB.crop){p.cr={};const oa=k=>(k=='4:3'||k=='3:4')?(p.H>p.W?'3:4':'4:3'):k;for(const k in CB.cr){const k2=oa(k);p.cr[k2]=mapRect(CB.sp,k,CB.cr[k],p,k2)}
const a2=oa(CB.ar);p.ar=a2;if(CB.hasRot)p.rot=CB.rot||0;p.r=fitR(p,mapRect(CB.sp,CB.ar,CB.rect,p,a2),p.rot||0);for(const k in p.cr)p.cr[k]=fitR(p,p.cr[k],p.rot||0)}
else if(CB.hasRot){p.rot=CB.rot||0;p.r=fitR(p,p.r,p.rot);if(p.cr)for(const k in p.cr)p.cr[k]=fitR(p,p.cr[k],p.rot)}p._ld=null});
if(ix.includes(cur)){sync();draw()}markTh(ix);$('#st').textContent=`Colado em ${ix.length} foto(s) em ${(performance.now()-t0).toFixed(0)} ms`}
$('#cpy').onclick=copyEdit;$('#pst').onclick=()=>pasteTo(pasteSel());$('#psa').onclick=()=>pasteTo(vis().map(x=>x[1]));

// ---- orientação do recorte (horizontal / vertical, tecla X como no Lightroom) ----
function cropInfo(p){if(!p)return;const rr=ratio(p),o=rr==null?'':rr>1.001?'h':rr<.999?'v':'';document.querySelectorAll('[data-o]').forEach(b=>b.classList.toggle('on',b.dataset.o==o));
$('#cinfo').textContent='Foto '+(p.W>=p.H?'horizontal':'vertical')+' · Recorte: '+AR[p.ar][0]+' · '+Math.round(p.W*p.r.w)+'×'+Math.round(p.H*p.r.h)+' px'+(p.rot?' · '+p.rot.toFixed(1)+'°':'');$('#ang').value=p.rot||0;$('#angv').textContent=(p.rot||0).toFixed(1)+'°'}
document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const p=P[cur];if(!p)return;const rr=ratio(p);if(rr==null||Math.abs(rr-1)<.001||!ROT[p.ar])return;if((b.dataset.o=='h')!==(rr>1))setAR(ROT[p.ar],1)});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!='x'||tab!='crop')return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&!/^(range|checkbox|file)$/.test(t.type))))return;const p=P[cur];if(p&&ROT[p.ar]){e.preventDefault();setAR(ROT[p.ar],1)}});

// ---- alinhar horizonte: ângulo, automático e régua ----
function okRect(p,r,rot){const a=(rot||0)*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),W=p.W,H=p.H,cx=r.x+r.w/2,cy=r.y+r.h/2;
for(const sx of[-1,1])for(const sy of[-1,1]){const ux=(cx-.5+sx*r.w/2)*W,uy=-(cy-.5+sy*r.h/2)*H,qx=cs*ux-sn*uy,qy=sn*ux+cs*uy;if(Math.abs(qx)>W/2+.5||Math.abs(qy)>H/2+.5)return false}return true}
function fitR(p,r,rot){if(!rot||okRect(p,r,rot))return r;let w=r.w,h=r.h,cx=r.x+w/2,cy=r.y+h/2;
for(let k=0;k<220;k++){w*=.985;h*=.985;cx+=(.5-cx)*.05;cy+=(.5-cy)*.05;const t={x:cx-w/2,y:cy-h/2,w,h};if(okRect(p,t,rot))return t}return{x:.45,y:.45,w:.1,h:.1}}
function conRect(p,prev,nr){if(okRect(p,nr,p.rot))return nr;const L=t=>({x:prev.x+(nr.x-prev.x)*t,y:prev.y+(nr.y-prev.y)*t,w:prev.w+(nr.w-prev.w)*t,h:prev.h+(nr.h-prev.h)*t});let lo=0,hi=1;for(let i=0;i<14;i++){const m=(lo+hi)/2;okRect(p,L(m),p.rot)?lo=m:hi=m}return L(lo)}
function setRot(p,deg){p.rot=cl(Math.round(deg*10)/10,-45,45);p.r=fitR(p,p.r,p.rot);if(p.cr)for(const k in p.cr)p.cr[k]=fitR(p,p.cr[k],p.rot)}
const angEl=$('#ang');
angEl.oninput=()=>{const p=P[cur];if(!p)return;touch([cur]);if(tab!='crop')goTab('crop');setRot(p,+angEl.value);cropInfo(p);draw()};
const zeroRot=()=>{const p=P[cur];if(!p)return;touch([cur],1);setRot(p,0);cropInfo(p);draw()};
angEl.onchange=()=>autoApply(1200);angEl.ondblclick=zeroRot;$('#hZero').onclick=zeroRot;
async function autoLevel(){const p=P[cur],st=$('#st');if(!p){st.textContent='Abra uma foto';return}st.textContent='Procurando o horizonte…';
const b=await createImageBitmap(p.f),sc=Math.min(1,720/Math.max(b.width,b.height)),w=Math.round(b.width*sc),h=Math.round(b.height*sc),c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(b,0,0,w,h);b.close();
const d=cx.getImageData(0,0,w,h).data;let g=new Float32Array(w*h);for(let i=0;i<w*h;i++)g[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;
const bx=(a,hz)=>{const o=new Float32Array(w*h),n=hz?w:h,m=hz?h:w,st=hz?1:w,ln=hz?w:1;for(let l=0;l<m;l++){const b0=l*ln;for(let i=0;i<n;i++){let s=0,c=0;for(let k=-2;k<=2;k++){const j=i+k;if(j>=0&&j<n){s+=a[b0+j*st];c++}}o[b0+i*st]=s/c}}return o};
g=bx(bx(bx(bx(g,1),0),1),0);
const nb=160,Hh=new Float32Array(nb);
for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,gx=2*(g[i+1]-g[i-1])+g[i-w+1]-g[i-w-1]+g[i+w+1]-g[i+w-1],gy=2*(g[i+w]-g[i-w])+g[i+w-1]-g[i-w-1]+g[i+w+1]-g[i-w+1],m=gx*gx+gy*gy;if(m<100)continue;
const t=((Math.atan2(gy,gx)*57.29578+45)%90+90)%90-45;if(t>-20&&t<20)Hh[Math.min(nb-1,Math.floor((t+20)*4))]+=Math.sqrt(m)}
let tot=0,pk=0,pi=0;for(let i=0;i<nb;i++){let a=0;for(let k=-5;k<=5;k++){const j=i+k;if(j>=0&&j<nb)a+=Hh[j]}tot+=a;if(a>pk){pk=a;pi=i}}
if(pk<=0||pk/(tot/nb)<2.2){st.textContent='Não encontrei linhas claras de horizonte nessa foto. Use a régua ou o controle de ângulo.';return}
let num=0,den=0;for(let k=-5;k<=5;k++){const j=pi+k;if(j>=0&&j<nb){num+=Hh[j]*((j+.5)/4-20);den+=Hh[j]}}
touch([cur],1);setRot(p,-num/den);goTab('crop');cropInfo(p);autoApply(3500);st.textContent='Horizonte alinhado automaticamente: '+(p.rot>0?'+':'')+p.rot.toFixed(1)+'°. Ajuste fino no controle de ângulo.'}
$('#hAuto').onclick=autoLevel;
let ruler=false,rA=null;const rcap=$('#rcap'),rln=$('#rln');
const rEnd=()=>{ruler=false;rA=null;rcap.hidden=true;rln.setAttribute('visibility','hidden');$('#hRule').classList.remove('on')};
$('#hRule').onclick=()=>{if(!P[cur])return;if(ruler){rEnd();$('#st').textContent='';return}ruler=true;if(tab!='crop')goTab('crop');rcap.hidden=false;$('#hRule').classList.add('on');$('#st').textContent='Régua: arraste uma linha sobre o horizonte (ou outra linha que deva ficar reta).'};
rcap.onpointerdown=e=>{const g=$('#stage').getBoundingClientRect();rA={x:e.clientX-g.left,y:e.clientY-g.top};rcap.setPointerCapture(e.pointerId);for(const [k,v] of [['x1',rA.x],['y1',rA.y],['x2',rA.x],['y2',rA.y]])rln.setAttribute(k,v);rln.setAttribute('visibility','visible')};
rcap.onpointermove=e=>{if(!rA)return;const g=$('#stage').getBoundingClientRect();rln.setAttribute('x2',e.clientX-g.left);rln.setAttribute('y2',e.clientY-g.top)};
rcap.onpointerup=e=>{if(!rA)return;const p=P[cur],g=$('#stage').getBoundingClientRect(),dx=e.clientX-g.left-rA.x,dy=e.clientY-g.top-rA.y;rEnd();
if(!p||Math.hypot(dx,dy)<20){$('#st').textContent='Linha muito curta. Clique em Régua e tente de novo.';return}
let a=Math.atan2(dy,dx)*57.29578;if(a>90)a-=180;if(a<-90)a+=180;touch([cur],1);setRot(p,(p.rot||0)-a);cropInfo(p);draw();autoApply(1500);$('#st').textContent='Horizonte alinhado com a régua: '+(p.rot>0?'+':'')+p.rot.toFixed(1)+'°'};

// mostra a foto inteira ao escolher proporção/orientação e aplica o recorte sozinho se não mexer em nada por 2s
let apT=0;function autoApply(ms){return;clearTimeout(apT);if(!$('#apc').checked)return;apT=setTimeout(()=>{if(tab=='crop'&&cur>=0&&!dr&&!ruler){goTab('edit');$('#st').textContent='Recorte aplicado. Para ajustar de novo: botão Recorte ou tecla R.'}},ms||2000)}
['pointerdown','input','keydown'].forEach(t=>addEventListener(t,e=>{if(apT&&!(t=='pointerdown'&&e.target.closest&&e.target.closest('[data-a],[data-o],#rot')))clearTimeout(apT)},true));
// arrastar a foto recortada com o mouse: mostra a foto inteira e move o enquadramento; ao soltar volta recortada
let gs=null,gl={x:0,y:0};
$('#cv').addEventListener('pointerdown',e=>{if(tab!='edit'||zoom||cur<0||e.button!==0)return;const p=P[cur];if(!p||(p.r.w>=.999&&p.r.h>=.999))return;gs={x:e.clientX,y:e.clientY,id:e.pointerId};gl={x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!gs)return;gl={x:e.clientX,y:e.clientY};if(Math.hypot(e.clientX-gs.x,e.clientY-gs.y)<5)return;const id=gs.id;gs=null;touch([cur],1);goTab('crop');
setTimeout(()=>{const p=P[cur];if(!p)return;try{ce.setPointerCapture(id)}catch(_){}dr={cm:false,h:'m',moved:1,x:gl.x,y:gl.y,r:{...p.r},b:$('#stage').getBoundingClientRect()}},90)},true);
addEventListener('pointerup',()=>{gs=null},true);

// girar horizonte como no LR: mouse perto da borda de fora da caixa vira cursor de rotação; arrastar gira
const ROTCUR=`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'><g fill='none' stroke-linecap='round' stroke-linejoin='round'><path d='M5 15 A9 9 0 0 1 21 7 M23 13 A9 9 0 0 1 7 21' stroke='black' stroke-width='5'/><path d='M5 15 A9 9 0 0 1 21 7 M23 13 A9 9 0 0 1 7 21' stroke='white' stroke-width='2'/><path d='M22 3 L22 9 L16 9 M6 25 L6 19 L12 19' stroke='black' stroke-width='5'/><path d='M22 3 L22 9 L16 9 M6 25 L6 19 L12 19' stroke='white' stroke-width='2'/></g></svg>") 14 14,crosshair`;let rg=null;
const outZone=(x,y)=>{const b=ce.getBoundingClientRect(),dx=Math.max(b.left-x,0,x-b.right),dy=Math.max(b.top-y,0,y-b.bottom),d=Math.hypot(dx,dy);return d>3&&d<=80};
vwEl.addEventListener('pointermove',e=>{if(tab!='crop'||ruler||dr)return;if(rg){const p=P[cur];if(!p)return;const a=Math.atan2(e.clientY-rg.cy,e.clientX-rg.cx)*57.29578;let d=a-rg.a;if(d>180)d-=360;if(d<-180)d+=360;touch([cur]);setRot(p,rg.r0+d);sync();cropInfo(p);draw();$('#st').textContent='Horizonte: '+(p.rot>0?'+':'')+p.rot.toFixed(1)+'°';return}
vwEl.style.cursor=outZone(e.clientX,e.clientY)?ROTCUR:''});
vwEl.addEventListener('pointerdown',e=>{if(tab!='crop'||ruler||e.button!==0||cur<0||!outZone(e.clientX,e.clientY))return;const b=ce.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,p=P[cur];touch([cur],1);rg={cx,cy,a:Math.atan2(e.clientY-cy,e.clientX-cx)*57.29578,r0:p.rot||0};vwEl.setPointerCapture(e.pointerId);e.preventDefault()});
const rgEnd=()=>{rg=null};vwEl.addEventListener('pointerup',rgEnd);vwEl.addEventListener('pointercancel',rgEnd);

// ===== comandos por texto (sem internet: regras em português) =====
const nz=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const CN={exp:'Exposição',con:'Contraste',hi:'Realces',sh:'Sombras',wh:'Brancos',bl:'Pretos',temp:'Temperatura',tint:'Matiz',tex:'Textura',clar:'Claridade',vib:'Vibração',sat:'Saturação',cine:'Cinematográfico',shT:'Cor das sombras',hiT:'Cor dos realces'};
const CT=[['shT',/(cor|cores|tom|tons|coloracao)\s+(d[aoe]s?\s+)?(sombras?|escuros?|areas escuras)|sombras? (mais )?(fri|quent|azul|amarel|laranj|doura)/],['hiT',/(cor|cores|tom|tons|coloracao)\s+(d[aoe]s?\s+)?(realces?|altas? luzes|luzes|claros?|areas claras)|(realces?|altas? luzes) (mais )?(fri|quent|azul|amarel|laranj|doura)/],
['temp',/balanco de branco|temperatura|\bwb\b/],['tint',/\bmatiz\b|\btint\b/],['exp',/e[xs]posi[cs]ao|brilho|luminosidade/],['con',/contraste/],['hi',/realces?|altas? luzes|highlights?/],['sh',/sombras?|shadows?/],['wh',/\bbrancos?\b/],['bl',/\bpretos?\b/],
['tex',/textura/],['clar',/claridade|clareza|\bclarity\b/],['vib',/vibrancia|vibracao|vibrance/],['sat',/saturacao/],['cine',/cinematograf\w*|\bcinema\b/]];
const UPR=/\b(aument\w*|elev\w*|sub[ei]\w*|levant\w*|abr[ei]\w*|mais|intensific\w*|reforc\w*|acentu\w*|maior|ampli\w*|realcar|realca)\b/,DNR=/\b(diminu\w*|reduz\w*|baix\w*|abaix\w*|menos|menor|tir[ae]\w*|suaviz\w*|ameniz\w*|atenu\w*|escurec\w*)\b/;
const BNM=[[0,/vermelh|rubro/],[1,/laranj|alaranjad/],[2,/amarel/],[3,/\bverd|grama|gramado|\bcampo/],[4,/\baqua\b|ciano|turquesa|\bagua\b/],[5,/\bazul|\bazuis|\bceu\b/],[6,/roxo|roxa|violeta|lilas|purpura/],[7,/magenta|rosa\b|rosad|\bpink/],[8,/\bpele\b|rosto|\bskin\b/]];
function colorsOf(c){const o=[];for(const[i,re]of BNM)if(re.test(c))o.push(i);if(!o.length&&/areia/.test(c))o.push(1,2);return o}
const opName=k=>{const m=k.match(/^m([hslk])(\d)$/);return m?MXN[m[1]]+' · '+BAND[+m[2]][0]:k};
function gradeApply(p,o){const h='cg'+o.r+'H',s2='cg'+o.r+'S',tg=o.w>0?38:215,hv=p.s[h]||0,dd=Math.abs(hv-tg),near=Math.min(dd,360-dd)<40,sv=p.s[s2]||0;
if(near&&sv>.02)p.s[s2]=Math.min(1,Math.round((sv+o.v)*100)/100);else{p.s[h]=tg;p.s[s2]=Math.min(1,Math.max(sv,o.v))}}
function parseCmd(raw){
const cls=nz(raw).replace(/(\d),(\d)/g,'$1.$2').replace(/preto e branco/g,'pretoebranco').replace(/\s+e\s+(?=(?:contraste|sombra|realce|e[xs]posi|brilho|branco|preto|temperatura|textura|clarid|luminos|matiz|vibra|satura|cor(?:es)? d|cinema|pouc[ao]|baix[ao]|mais|menos))/g,' @@').replace(/\s+/g,' ').split(/[,;\n]+|\s(?=@@)|\.(?!\d)|\s+e\s+(?=(?:aument|dimin|reduz|dei|baix|abaix|elev|colo|ajust|tir|clare|escure|zer|sub|abr))|\s+depois\s+|\s+tambem\s+/).map(x=>x&&x.trim()).filter(Boolean);
const ops=[],bad=[];let prev=null,pcol=null;
for(let c of cls){const cont=c.startsWith('@@');if(cont)c=c.slice(2).trim();
const cols=colorsOf(c),hasSat=/satura|vibran|vivid|realc|destac|intensific|apagad|desbotad|\bcores? (vivas|fortes)/.test(c),hasLum=/claridade|luminosidade|luminancia|clarea|ilumin|escurec|brilho|\bmais (claro|escuro)|\bmenos (claro|escuro)/.test(c),hasCon=/contraste/.test(c),hasHue=/matiz/.test(c);
const useC=cols.length?cols:(pcol&&cont?pcol:[]);
if(useC.length&&(hasSat||hasLum||hasCon||hasHue)){
let mg=/realc|destac|intensific/.test(c)?.3:.25;if(/um pouco|levemente|leve\b|sutil|ligeir\w*|pouquinho|um toque/.test(c))mg=.1;else if(/bastante|muito|forte|\bbem\b|intens\w*/.test(c))mg=.5;else if(/maximo|totalmente/.test(c))mg=1;
const nn=c.match(/(-?\d+(?:[.,]\d+)?)\s*(%|por ?cento|pontos?)?/);if(nn)mg=Math.min(1,Math.abs(parseFloat(nn[1].replace(',','.')))/100);
const sS=/(pouca|baixa|menos|reduz\w*|diminu\w*)\s+(a\s+)?satura|dessatur|apagad|desbotad/.test(c)?-1:1,sL=/escurec|\bmais escur|\bmenos (claridade|luminos|brilho|claro)|(reduz\w*|diminu\w*)\s+(a\s+)?(claridade|luminosidade|brilho)/.test(c)?-1:1,sK=/\bmenos contraste|reduz\w*\s+(o\s+)?contraste|diminu\w*\s+(o\s+)?contraste|suaviz/.test(c)?-1:1;
for(const b of useC){if(hasSat)ops.push({k:'ms'+b,m:'add',v:sS*mg});if(hasLum)ops.push({k:'ml'+b,m:'add',v:sL*mg});if(hasCon)ops.push({k:'mk'+b,m:'add',v:sK*mg});if(hasHue)ops.push({k:'mh'+b,m:'add',v:mg})}
pcol=useC;continue}
if(cols.length&&!hasSat&&!hasLum&&!hasCon)pcol=null;
let rest=c,keys=[],extra=[];
if(/pretoebranco|\bp&b\b|monocrom|sem cor\b/.test(rest)){ops.push({k:'sat',m:'set',v:-1});continue}
for(const[k,re]of CT)if(re.test(rest)){keys.push(k);rest=rest.replace(re,' ')}
const frio=/\b(fri[ao]s?|azulad\w*|azul|azuis|gelad\w*|resfri\w*|cian)\b/.test(c),quente=/\b(quent[eao]s?|amarelad\w*|amarel\w*|dourad\w*|laranj\w*|avermelh\w*|aquecid\w*)\b/.test(c);
const tAdj=frio&&!quente?-1:quente&&!frio?1:0,claro=/\b(clar[oa]s?|clarear|iluminar|aclarar|luminos\w*)\b/.test(c),escuro=/\b(escur[oa]s?|escurecer)\b/.test(c),lAdj=claro&&!escuro?1:escuro&&!claro?-1:0;
const menos=/\bmenos\b/.test(c),auto=/automatic\w*|\bauto\b/.test(c);
if(/\b(zera\w*|resetar|reset|limpar|restaurar|voltar ao (original|padrao))\b/.test(c)){if(keys.length)keys.forEach(k=>ops.push({k,m:'set',v:0}));else ops.push({k:'*',m:'reset'});continue}
if(!keys.length){
if(auto)keys=['*auto'];
else if(tAdj){keys=['temp']}
else if(lAdj){keys=['exp']}
else if(/contrastad/.test(c))keys=['con'];else if(/dessatur|apagad|desbotad|lavad/.test(c)){ops.push({k:'sat',m:'add',v:-.3});continue}
else if(/saturad|colorid|\bviv[oa]s?\b/.test(c))keys=['sat'];else if(/nitid|defin|detalh/.test(c)){ops.push({k:'clar',m:'add',v:.25},{k:'tex',m:'add',v:.2});continue}
else if(/suav|macio/.test(c)){ops.push({k:'clar',m:'add',v:-.25});continue}else if(/cinema|filme/.test(c))keys=['cine'];
}
if(!keys.length){bad.push(c);continue}
if(keys[0]=='*auto'){['exp','temp','con'].forEach(k=>ops.push({k,m:'auto'}));continue}
if(auto){keys.forEach(k=>{if(['exp','temp','con','tint'].includes(k))ops.push({k:k=='tint'?'temp':k,m:'auto'});else bad.push(c+' (automático só vale para exposição, contraste e balanço de branco)')});continue}
const u=c.search(UPR),d=c.search(DNR),vdir=u<0&&d<0?0:(d<0||(u>=0&&u<d))?1:-1;
let mag=.25;const hasM=/um pouco|levemente|leve\b|sutil|ligeir\w*|pouquinho|bastante|muito|forte|\bbem\b|intens\w*|drastic\w*|maximo|totalmente|completamente/.test(c);if(/um pouco|levemente|leve\b|sutil|ligeir\w*|pouquinho/.test(c))mag=.1;else if(/bastante|muito|forte|\bbem\b|intens\w*|drastic\w*/.test(c))mag=.5;else if(/maximo|totalmente|completamente/.test(c))mag=1;
const nm=c.match(/(-?\d+(?:[.,]\d+)?)\s*(%|por ?cento|pontos?)?/);let num=null,pct=false;if(nm){num=parseFloat(nm[1].replace(',','.'));pct=!!nm[2]}
let vd=vdir;if(!vd&&!tAdj&&!lAdj&&prev&&(cont||!nm))vd=prev.v;if(!hasM&&prev&&vd==prev.v&&!nm)mag=prev.m;prev={v:vd,m:mag};const setAbs=nm&&vd==0&&!tAdj&&!lAdj;
for(const k of keys){
let sg=0;if(['temp','shT','hiT'].includes(k)&&tAdj)sg=tAdj*(menos?-1:1);else if(['exp','sh','hi','wh','bl'].includes(k)&&lAdj)sg=lAdj*(menos?-1:1);else sg=vd;
if(k=='shT'||k=='hiT'){if(!sg)bad.push(c+' (não entendi se é mais fria ou mais quente)');else{let a=mag;if(num!=null)a=Math.min(1,Math.abs(num)/100);ops.push({k:'g'+k,m:'grade',r:k=='shT'?'S':'H',w:sg,v:a})}continue}
if(!sg&&!setAbs){bad.push(c+' (não entendi se é para aumentar ou diminuir)');continue}
let amt=mag;if(num!=null){amt=k=='exp'&&!pct&&Math.abs(num)<=2?Math.abs(num)/2:Math.abs(num)/100;if(num<0&&setAbs)amt=-amt}
if(setAbs)ops.push({k,m:'set',v:(k=='exp'&&!pct&&Math.abs(num)<=2?num:num/100*(k=='exp'?2:1))});else ops.push({k,m:'add',v:sg*amt*(k=='exp'?2:1)});
}}
return{ops,bad}}
function stats(p){const c=p.tc;if(!c)return null;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=d.length/4,ls=new Float32Array(n);let R=0,B=0,m=0,dk=0,br=0,ss=0;
for(let i=0;i<n;i++){const r=d[i*4]/255,g=d[i*4+1]/255,b=d[i*4+2]/255,l=.2126*r+.7152*g+.0722*b;ls[i]=l;if(l<.12)dk++;if(l>.92)br++;const mx=Math.max(r,g,b);ss+=mx?(mx-Math.min(r,g,b))/mx:0;if(l>.12&&l<.88){R+=r**2.2;B+=b**2.2;m++}}
ls.sort();const q=f=>ls[Math.min(n-1,Math.floor(f*n))];return{med:q(.5),p2:q(.02),p5:q(.05),p95:q(.95),p98:q(.98),R:m?R/m:1,B:m?B/m:1,m,dk:dk/n,br:br/n,ms:ss/n}}
function autoVal(p,k){const t=stats(p);if(!t)return null;
if(k=='exp'){const tg=window.__expTarget?window.__expTarget**2.2:.18;let ev=Math.log2(tg/Math.max(t.med**2.2,.004));ev=Math.min(ev,Math.log2(1/Math.max(t.p98**2.2,.02)));return Math.round(cl(ev,-2,2)*100)/100}
if(k=='temp'){if(t.m<50)return 0;return Math.round(cl((t.B-t.R)/(.25*(t.B+t.R))*.7,-.6,.6)*100)/100}
if(k=='con'){const sp=Math.max(.05,t.p95-t.p5);return Math.round(cl(((.75/sp-1)/.8)*.7,-.4,.5)*100)/100}return 0}
function presetParse(raw){const t=raw.trim();let m;
if(/\b(listar|lista|mostrar|quais|ver|meus)\b[^,;.]*\bpresets?\b/i.test(t)&&!/\b(salv|aplic|apag)/i.test(t))return{kind:'list'};
if(m=t.match(/\b(apag\w*|exclu\w*|remov\w*|delet\w*)\b[^,;.]*?\bpreset\b\s*(?:chamad[oa]|de nome|nome)?\s*["“']?([^,;."”']+)/i))return{kind:'del',name:m[2].trim()};
if(m=t.match(/\b(aplic\w*|us[ae]r?|usa|coloc\w*|botar|p[oô]r)\b[^,;.]*?\bpreset\b\s*(?:chamad[oa]|de nome|nome)?\s*["“']?([^,;."”']+)/i))return{kind:'use',name:m[2].trim(),pre:t.slice(0,m.index),post:t.slice(m.index+m[0].length)};
if(m=t.match(/(?:^|[,;.]\s*|\se\s+(?:depois\s+)?)(salv\w*|cri\w*|guard\w*|grav\w*)\b[^]*?\bpreset\b\s*(?:chamad[oa]|com o nome|de nome|nome|como|:)?\s*["“']?([^"”']{1,60}?)["”']?\s*\.?\s*$/i))return{kind:'save',name:m[2].trim(),pre:t.slice(0,m.index)};
if(m=t.match(/(?:^|[,;.]\s*|\se\s+)salv\w*\s+(?:esta\s+|essa\s+|a\s+)?(?:edi\w+\s+)?como\s+["“']?([^"”']{1,60}?)["”']?\s*\.?\s*$/i))return{kind:'save',name:m[1].trim(),pre:t.slice(0,m.index)};
return null}

// ===== interpretação de cena: "foto tirada em dia nublado às 10 da manhã, deixa com cor viva" =====
const SCW={cloud:/nubl|encobert|cinzent|carregad|chuv|garoa|neblin|nevoa|sem sol|ceu fechado/,sun:/sol forte|sol a pino|ensolarad|sol de rachar|sol quente|muito sol|dia de sol|dia claro|luz forte|sol alto/,golden:/por do sol|poente|fim de tarde|final de tarde|golden|hora dourada|entardecer|fim do dia/,dawn:/amanhecer|nascer do sol|de madrugada|bem cedo/,night:/noite|noturn|holofote|refletor|luz de estadio|luz artificial|a luz de/,indoor:/ginasio|quadra coberta|indoor|dentro do|sala fechada|ambiente fechado/};
const SCI={viva:/\bviv[oa]s?\b|vibrant|colorid|cores? fortes|saturad|cores? bonitas|chamativ|cores? intens|cor viva|cores? vivas/,nat:/natural|realista|\breal\b|fiel|sem exagero/,cine:/cinematograf|\bfilme\b|cinema/,dram:/dramatic|impactant|forte e|mais forte|contrastad|\bpotente/,soft:/suave|delicad|\bclean\b|mais clara|clarear|iluminad|arejad|luminos/,dark:/mais escur|sombri|\bmoody\b|escurecer/,warm:/\bquente|aconchegant|dourad/,cold:/\bfri[oa]s?\b|gelad/};
const SCH=/(?:\b(?:as|a|por volta d[ao]s?|ate as)\s*)(\d{1,2})(?:\s*(?:h\b|horas?|:\d\d)|\s+da\s+(manha|tarde|noite)|\s+(manha|tarde|noite))|\b(\d{1,2})\s*(?:h\b|horas?)\s*(?:da\s+)?(manha|tarde|noite)?|meio[\s-]?dia|\bmanha\b|\btarde\b/;
const SCG=/essa foto|esta foto|foto foi|foi tirada|foi feita|tirei|tirada|fotografei|foto toda|toda ela|toda a foto|foto inteira|no geral|nao so|nao somente|nao apenas|alem d/;
function sceneClause(c){for(const k in SCW)if(SCW[k].test(c))return 1;for(const k in SCI)if(SCI[k].test(c))return 1;return SCH.test(c)||SCG.test(c)}
function hourOf(nt){const m=nt.match(SCH);if(!m)return null;if(/meio[\s-]?dia/.test(m[0]))return 12;let h=m[1]!==undefined?+m[1]:m[4]!==undefined?+m[4]:null;const pd=m[2]||m[3]||m[5]||'';if(h===null){return /manha/.test(m[0])?9:/tarde/.test(m[0])?15:null}if(h>24)return null;if(/tarde|noite/.test(pd)&&h<12)h+=12;return h}
function sceneBuild(nt){const T=[],d={},mx={},add=(k,v)=>{d[k]=(d[k]||0)+v},mix=(i,k,v)=>{mx[k+i]=(mx[k+i]||0)+v};
const W={};for(const k in SCW)if(SCW[k].test(nt))W[k]=1;const I={};for(const k in SCI)if(SCI[k].test(nt))I[k]=1;const hr=hourOf(nt);
const mg=/bastante|muito|\bbem\b|super|bem mais|intens/.test(nt)?1.4:/um pouco|leve|sutil|discret|ligeir/.test(nt)?.6:1;
let h=hr;if(W.golden&&!/\d/.test(nt))h=18;if(h===null&&W.golden)h=18;if(h===null&&W.dawn)h=6;if(h===null&&W.night)h=21;
if(h!==null)T.push(h+'h'+(h<12?' da manhã':h<19?' da tarde':' da noite'));
const night=W.night||(h!==null&&(h>=19||h<5)),gold=W.golden||(h!==null&&h>=17&&h<19)||(h!==null&&h>=5&&h<8);
if(W.cloud){T.push('dia nublado (luz difusa)');add('con',.13);add('vib',.14);add('sat',.05);add('temp',.05);add('clar',.08);add('exp',.06);add('hi',.06);mix(5,'ms',.08);mix(3,'ms',.08)}
if(night){T.push('luz de noite/artificial');add('sh',.2);add('con',.08);add('vib',.1);add('hi',-.1);add('exp',.1)}
else if(W.indoor){T.push('ambiente fechado');add('vib',.08);add('con',.05);add('sh',.1)}
else if(gold){T.push('luz dourada (fim de tarde/manhã cedo)');add('temp',.07);add('vib',.1);add('con',.06);add('hi',-.14);add('sh',.1);mix(1,'ms',.1);mix(2,'ms',.08)}
else if(W.sun||(!W.cloud&&h!==null&&h>=11&&h<=15)){T.push('sol forte (luz dura)');add('hi',-.26);add('sh',.24);add('wh',-.05);add('con',-.03);add('vib',.1);mix(5,'ms',.1);mix(5,'ml',-.08);mix(3,'ms',.06)}
else if(!W.cloud&&h!==null&&h>=8&&h<11){T.push('luz boa de manhã');add('con',.04);add('vib',.08);add('hi',-.08);add('sh',.08)}
if(I.viva){T.push('cores vivas');add('vib',.32*mg);add('sat',.1*mg);add('con',.07*mg);add('clar',.08);mix(5,'ms',.16*mg);mix(3,'ms',.12*mg);mix(2,'ms',.1*mg);mix(1,'ms',.08*mg);mix(0,'ms',.06*mg);mix(8,'ms',-.04*mg)}
if(I.nat){T.push('visual natural/real');add('vib',.14);add('con',.04)}
if(I.cine){T.push('visual cinematográfico');add('con',.1);add('sh',.05);add('hi',-.1)}
if(I.dram){T.push('visual dramático');add('con',.22*mg);add('clar',.22*mg);add('sh',-.08);add('hi',-.16);add('vib',.1)}
if(I.soft){T.push('visual claro e suave');add('exp',.2*mg);add('con',-.08);add('clar',-.08);add('sh',.1)}
if(I.dark){T.push('visual mais escuro');add('exp',-.25*mg);add('con',.14)}
if(I.warm){T.push('tons quentes');add('temp',.12*mg)}if(I.cold){T.push('tons frios');add('temp',-.12*mg)}
return{T,d,mx}}
function sceneCmd(raw){const parts=raw.split(/[.;\n]+|,/).map(x=>x.trim()).filter(Boolean),sc=[],rest=[];const ctxR=x=>{for(const k in SCW)if(SCW[k].test(x))return 1;return SCH.test(x)||SCG.test(x)};if(!parts.some(x=>ctxR(nz(x))))return false;parts.forEach(x=>{(sceneClause(nz(x))?sc:rest).push(x)});if(!sc.length)return false;
const nt=nz(sc.join(' , ')).replace(/(\d),(\d)/g,'$1.$2'),b=sceneBuild(nt);if(!b.T.length&&!Object.keys(b.d).length)return false;
const out=$('#cmo');out.textContent='';const sc0=$('#cmS').value;let ix=sc0=='all'?vis().map(x=>x[1]):sc0=='sel'&&sl.size?[...sl]:cur>=0?[cur]:[];ix=ix.filter(i=>P[i]);if(!ix.length){out.textContent='Abra ou importe uma foto primeiro.';return true}
touch(ix,1);const G=['exp','con','hi','sh','wh','bl','temp','tint','clar','tex','vib','sat'];let first=null;
for(const i of ix){const p=P[i];p.s={...DEF,...p.s};const a=autoSettings(p),before={...p.s};for(const k of G){const base=(a[k]||0)*.85,v=base+(b.d[k]||0),R2=k=='exp'?2:1;p.s[k]=Math.round(cl(v,-R2,R2)*100)/100}
for(const k in b.mx)p.s[k]=Math.round(cl((p.s[k]||0)+b.mx[k],-1,1)*100)/100;
p.s.vib=Math.min(p.s.vib,.6);p.s.sat=Math.min(p.s.sat,.3);p.look='';p._ld=null;if(!first)first={p,before}}
sync();if(ix.includes(cur))draw();markTh(ix);
const note=(t,c)=>{const e=document.createElement('div');e.textContent=t;if(c)e.style.color=c;out.appendChild(e)};
note('Entendi: '+(b.T.join(' · ')||'ajuste geral')+'.');
note('✓ Correção automática da foto inteira (exposição, balanço de branco, sombras, realces, contraste) + ajustes da cena:');
const s2=first.p.s,l=G.filter(k=>Math.abs(s2[k]||0)>=.02).map(k=>`${CN[k]} ${(s2[k]>0?'+':'−')}${k=='exp'?Math.abs(s2[k]).toFixed(2)+' EV':Math.round(Math.abs(s2[k])*100)}`);note(l.join(' · '));
const mxl=Object.keys(b.mx).filter(k=>/^ms/.test(k)&&b.mx[k]>0).map(k=>BAND[+k.slice(2)][0]);if(mxl.length)note('Cores reforçadas: '+[...new Set(mxl)].join(', ')+'.');
$('#st').textContent='Cena interpretada e aplicada em '+ix.length+' foto(s)';
if(rest.length)cmdEdits(rest.join(', '),1);return true}

function cmdRun(){const txt=$('#cmd').value.trim(),out=$('#cmo');out.textContent='';if(!txt){out.textContent='Escreva o que quer fazer na foto.';return}
{const sc0=$('#cmS').value;let ix0=sc0=='all'?vis().map(x=>x[1]):sc0=='sel'&&sl.size?[...sl]:cur>=0?[cur]:[];const nt=nz(txt);if(/restaur\w*\s+(o\s+)?original|volt\w*\s+(ao|pro|para o)\s+original|tirar\s+(todos\s+)?(os\s+)?(efeitos|edicoes)/.test(nt)){restoreOrig(ix0);out.textContent='✓ Original restaurado.';return}
if(/corrig\w*\s+(tudo\s+)?(automatic\w*|no automatico)|look automatico|correcao automatica|ajuste automatico|arrum\w*\s+(tudo\s+)?automatic\w*|melhor\w*\s+(a\s+foto\s+)?automatic\w*/.test(nt)){autoLook(ix0);out.textContent='✓ Look automático aplicado.';return}}
const pm=presetParse(txt);if(!pm){if(sceneCmd(txt))return;cmdEdits(txt);return}
const note=(t,c)=>{const d=document.createElement('div');d.textContent=t;if(c)d.style.color=c;out.appendChild(d)},names=()=>[...Object.keys(UL)].join(', ')||'(nenhum seu ainda)',has=t=>t.replace(/[,;.\s]/g,'').length>0;
const sc=$('#cmS').value;let ix=sc=='all'?vis().map(x=>x[1]):sc=='sel'&&sl.size?[...sl]:cur>=0?[cur]:[];ix=ix.filter(i=>P[i]);
if(pm.kind=='list'){note('Seus presets: '+names());note('Prontos: '+Object.keys(LOOKS).join(', '));return}
if(pm.kind=='del'){const n=Object.keys(UL).find(x=>nz(x)==nz(pm.name))||Object.keys(UL).find(x=>nz(x).includes(nz(pm.name)));if(!n){note('Não achei o preset "'+pm.name+'". Seus presets: '+names(),'#e8a64a');return}delete UL[n];saveUL();renderLooks();note('✓ Preset "'+n+'" apagado.');return}
if(pm.kind=='use'){const n=findPreset(pm.name);if(!n){note('Não achei o preset "'+pm.name+'". Seus presets: '+names(),'#e8a64a');return}if(!ix.length){note('Abra ou importe uma foto primeiro.');return}usePreset(n,ix);note('✓ Preset "'+n+'" aplicado em '+ix.length+' foto(s).');const e=(pm.pre+' , '+pm.post);if(has(e))cmdEdits(e,1);return}
if(!P[cur]){note('Abra uma foto para salvar o preset.');return}
if(has(pm.pre))cmdEdits(pm.pre,1);const o=savePreset(pm.name);if(o)note('✓ Preset "'+o.nm+'" '+(o.novo?'salvo':'atualizado')+' a partir da foto aberta. Para usar depois: "aplicar preset '+o.nm+'" ou o botão dele em Looks.');else note('Dê um nome ao preset. Ex.: "salvar como preset Noite Maringá".','#e8a64a')}
function cmdEdits(txt,keep){const out=$('#cmo');if(!keep)out.textContent='';if(!txt.trim()){out.textContent='Escreva o que quer fazer na foto.';return}
const sc=$('#cmS').value;let ix=sc=='all'?vis().map(x=>x[1]):sc=='sel'&&sl.size?[...sl]:cur>=0?[cur]:[];ix=ix.filter(i=>P[i]);if(!ix.length){out.textContent='Abra ou importe uma foto primeiro.';return}
const{ops,bad}=parseCmd(txt);if(!ops.length){out.textContent=bad.length?'Não entendi: '+bad.join(' | ')+'. Tente algo como "aumentar sombras" ou "diminuir contraste".':'Nada para fazer.';return}
const t0=performance.now();touch(ix,1);const rep=[];
for(const i of ix){const p=P[i];p.s={...DEF,...p.s};for(const o of ops){const R2=o.k=='exp'?2:1;
if(o.m=='reset'){p.s={...DEF};p.look='';continue}
if(o.m=='grade'){gradeApply(p,o);p.look='';continue}
if(o.m=='set')p.s[o.k]=cl(o.v,-R2,R2);else if(o.m=='add')p.s[o.k]=Math.round(cl((p.s[o.k]||0)+o.v,-R2,R2)*100)/100;else if(o.m=='auto'){const v=autoVal(p,o.k);if(v!=null)p.s[o.k]=v}
p.look=''}p._ld=null}
const seen=new Set(),pr1=P[ix[0]];
for(const o of ops){const key=o.k+o.m;if(seen.has(key))continue;seen.add(key);
if(o.m=='reset')rep.push('Todos os ajustes zerados');else if(o.m=='grade')rep.push(`${o.r=='S'?'Cor das sombras':'Cor dos realces'}: ${o.w>0?'mais quente (laranja)':'mais fria (azul)'} ${Math.round(o.v*100)}`);else{const nme=CN[o.k]||opName(o.k),v=pr1.s[o.k];rep.push(o.m=='auto'?`${nme}: automático (${(o.k=='exp'?(v>=0?'+':'')+v.toFixed(2)+' EV':Math.round(v*100))})`:o.m=='set'?`${nme}: definido em ${o.k=='exp'?v.toFixed(2)+' EV':Math.round(v*100)}`:`${nme}: ${o.v>0?'+':'−'}${o.k=='exp'?Math.abs(o.v).toFixed(2)+' EV':Math.round(Math.abs(o.v)*100)}`)}}
sync();if(ix.includes(cur))draw();markTh(ix);
rep.forEach(t=>{const d=document.createElement('div');d.textContent='✓ '+t;out.appendChild(d)});
bad.forEach(t=>{const d=document.createElement('div');d.style.color='#e8a64a';d.textContent='? Não entendi: '+t;out.appendChild(d)});
$('#st').textContent=`Comandos aplicados em ${ix.length} foto(s) em ${(performance.now()-t0).toFixed(0)} ms`}
$('#cmGo').onclick=cmdRun;$('#cmU').onclick=()=>{undo();$('#cmo').textContent='Último comando desfeito.'};
$('#cmd').addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();cmdRun()}});

// ===== RAW de verdade (LibRaw em WebAssembly): abre o sensor, não só a prévia JPEG =====
let RAWB=null,RAWC=null,pF=null;
const RAWOPT={outputBps:16,useCameraWb:true,halfSize:true,noAutoBright:true,gamm:[1,1],outputColor:1,highlight:0};
async function gunz(b64){const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
function rawBoot(){return RAWB||(RAWB=(async()=>{const[wk,wa]=await Promise.all([gunz(window.RWK),gunz(window.RWA)]);return{url:URL.createObjectURL(new Blob([wk],{type:'text/javascript'})),wasm:wa}})())}
class RawWk{constructor(){this.busy=false;this.pend=new Map;this.id=0;this.ready=rawBoot().then(({url,wasm})=>{this.w=new Worker(url);this.w.onmessage=({data:e})=>{const t=this.pend.get(e&&e.id);if(!t)return;this.pend.delete(e.id);e.error?t.rej(new Error(e.error)):t.res(e.out)};this.w.onerror=e=>{this.pend.forEach(t=>t.rej(new Error(e.message||'falha no decodificador')));this.pend.clear()};this.w.postMessage({__wasm:wasm.slice(0)})})}
call(fn,...a){return this.ready.then(()=>new Promise((res,rej)=>{const id=this.id++;this.pend.set(id,{res,rej});this.w.postMessage({id,fn,args:a},a.map(x=>x&&x.buffer&&x.buffer.byteLength?x.buffer:null).filter(Boolean))}))}
async run(file){const buf=new Uint8Array(await file.arrayBuffer());await this.call('open',buf,RAWOPT);return await this.call('imageData')}
kill(){try{this.w&&this.w.terminate()}catch(_){}}}
const rq=[];let rw=[],rIdle=0;
function rawLin(file){return new Promise((res,rej)=>{rq.push({file,res,rej});rpump()})}
function rpump(){clearTimeout(rIdle);const n=Math.max(1,Math.min(3,TIERS[tier].x));
while(rq.length&&rw.filter(x=>x.busy).length<n){let w=rw.find(x=>!x.busy);if(!w){if(rw.length>=n)break;w=new RawWk();rw.push(w)}const j=rq.shift();w.busy=true;w.run(j.file).then(j.res,j.rej).finally(()=>{w.busy=false;rpump()})}
if(!rq.length&&!rw.some(x=>x.busy))rIdle=setTimeout(()=>{rw.forEach(x=>x.kill());rw=[]},25000)}
const f32=new Float32Array(1),u32=new Uint32Array(f32.buffer);
const toHalf=x=>{f32[0]=x;const b=u32[0],e=((b>>23)&255)-112;if(e<=0)return 0;if(e>=31)return 0x7bff;return(e<<10)|((b&0x7fffff)>>13)};
function tcMed(p){try{const c=p.tc,x=c.getContext('2d').getImageData(0,0,c.width,c.height).data,v=[];for(let i=0;i<x.length;i+=4)v.push(Math.pow((x[i]*.2126+x[i+1]*.7152+x[i+2]*.0722)/255,2.2));v.sort((a,b)=>a-b);return Math.max(v[v.length>>1],.004)}catch(_){return .16}}
function rawGain(d,tm){if(d.gain)return d.gain;const W=d.width,H=d.height,a=d.data,N=240,v=[];for(let j=0;j<N;j++){const y=Math.min(H-1,Math.floor((j+.5)*H/N));for(let i=0;i<N;i++){const x=Math.min(W-1,Math.floor((i+.5)*W/N)),o=(y*W+x)*3;v.push((a[o]*.2126+a[o+1]*.7152+a[o+2]*.0722)/65535)}}
v.sort((p,q)=>p-q);const med=Math.max(v[v.length>>1],.002),p995=Math.max(v[Math.floor(v.length*.995)],.02);d.gain=Math.min(Math.max((tm||.16)/med,.6),16,3.2/p995);return d.gain}
function rawLut(g){const L=new Uint16Array(65536),K=.5;for(let i=0;i<65536;i++){const lin=i/65535*g;let e=Math.pow(lin,1/2.2);e=e<=1?e+K*e*(1-e)*(2*e-1):1+(e-1)*(1-K);L[i]=toHalf(e)}return L}
function rawToF16(d,maxSide,tm){const W=d.width,H=d.height,a=d.data,f=maxSide?Math.max(1,Math.floor(Math.max(W,H)/maxSide)):1,w=Math.floor(W/f),h=Math.floor(H/f),L=rawLut(rawGain(d,tm)),out=new Uint16Array(w*h*4),one=0x3c00,ff=f*f;
if(f==1){for(let y=0;y<h;y++){let o=y*W*3,q=(h-1-y)*w*4;for(let x=0;x<w;x++){out[q]=L[a[o]];out[q+1]=L[a[o+1]];out[q+2]=L[a[o+2]];out[q+3]=one;o+=3;q+=4}}}
else{const acc=new Uint32Array(w*3);for(let y=0;y<h;y++){acc.fill(0);for(let fy=0;fy<f;fy++){let o=((y*f+fy)*W)*3;for(let x=0;x<w;x++){let r=0,g=0,b=0;for(let fx=0;fx<f;fx++){r+=a[o];g+=a[o+1];b+=a[o+2];o+=3}acc[x*3]+=r;acc[x*3+1]+=g;acc[x*3+2]+=b}}
let q=(h-1-y)*w*4;for(let x=0;x<w;x++){out[q]=L[(acc[x*3]/ff)|0];out[q+1]=L[(acc[x*3+1]/ff)|0];out[q+2]=L[(acc[x*3+2]/ff)|0];out[q+3]=one;q+=4}}}
return{f16:out,w,h}}
async function upgradeRaw(i,p){const st=$('#st');st.textContent='Abrindo o RAW completo…';
try{if(!RAWC||RAWC.p!==p){const d=await rawLin(p.raw);if(cur!==i)return;const ar=d.width/d.height,ap=p.W/p.H;if(Math.abs(ar/ap-1)>.02){st.textContent='O RAW tem proporção diferente da prévia; usando a prévia JPEG.';return}RAWC={p,d}}
const t=rawToF16(RAWC.d,TIERS[tier].px,tcMed(p));if(cur!==i)return;pF=t;if(!zoom){pw=t.w;ph=t.h;pr.texF(t.f16,t.w,t.h);draw()}st.textContent='RAW aberto ('+RAWC.d.width+'×'+RAWC.d.height+' px, balanço de branco da câmera). Edição com margem de RAW.'}
catch(e){st.textContent='Não consegui abrir o RAW completo ('+(e.message||e)+'). Usando a prévia JPEG.'}}
async function rawForExport(p){const d=await rawLin(p.raw),t=rawToF16(d,6000,tcMed(p));return{raw:true,f16:t.f16,width:t.w,height:t.h}}

// ===== layouts A (Estúdio), C (Cinema) e D (Antes e depois) =====
const LAYX={lr:['lr'],guiado:['fluxo','guiado'],mesa:['fluxo','mesa'],rapida:['rapida'],toque:['cinema','toque'],jogo:['fluxo','jogo']},XCL=['lr','guiado','mesa','rapida','toque','jogo','maisaj'];
const LAYS=['foco','pesq','fluxo','estudio','cinema','comp'],LAYTH={toque:'preto',estudio:'grafite',fluxo:'papel',cinema:'preto',comp:'meianoite'};
let cmpOff=false,prB=null,prBs=null;
const IC={imp:'M12 15V3M7 8l5-5 5 5M4 21h16',dir:'M3 7h6l2 2h10v10H3z',nav:'M4 6h16M4 12h16M4 18h16',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',edit:'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12',crop:'M6 2v14h14M2 6h14v14',exp:'M12 3v12M7 10l5 5 5-5M4 20h16',cfg:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'};
const RAIL=[['imp','Importar'],['dir','Pasta'],['nav','Pastas'],['grid','Grade'],['edit','Editar'],['crop','Recorte'],['exp','Exportar'],['cfg','Mais']];
$('#rail').innerHTML=RAIL.map(([k,t])=>`<button data-r="${k}" title="${t}" aria-label="${t}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"></path></svg><span>${t}</span></button>`).join('');
const ATG=[['texto','Texto'],['presets','Presets'],['ajustes','Ajustes'],['curvas','Curvas'],['cores','Cores'],['recorte','Recorte']];
$('#atabs').innerHTML=ATG.map(([k,t])=>`<button data-at="${k}">${t}</button>`).join('');
(()=>{const m={'Comandos por texto':'texto','Presets':'presets','Ajustes':'ajustes','Detalhes':'ajustes','Recorte':'recorte','Curvas':'curvas','Misturador de cores':'cores','Correção de cores':'cores'};document.querySelectorAll('aside details.sec').forEach(d=>{const g=m[d.querySelector('summary').textContent];if(g)d.dataset.g=g});
// agrupa as opções do cabeçalho
const cfg=document.createElement('div');cfg.id='cfg';['#hw','#thm','#lay','#prof','#thr'].forEach(q=>{const e=$(q);cfg.appendChild(e.closest('label')||e)});$('#st').before(cfg);
// Layout e Desempenho ficam sempre visíveis no topo, em todos os layouts
const hq=document.createElement('div');hq.id='hq';['#lay','#prof'].forEach(q=>hq.appendChild($(q).closest('label')));$('#thm').closest('label').after(hq)})();
const tabbed=()=>{const c=$('#app').classList;return c.contains('estudio')||c.contains('cinema')};
function setAT(g){const a=document.querySelector('aside');a.dataset.at=g;document.querySelectorAll('#atabs button').forEach(b=>b.classList.toggle('on',b.dataset.at==g));if(tabbed())document.querySelectorAll('aside details.sec').forEach(d=>{if(d.dataset.g==g)d.open=true});if(g=='curvas'&&typeof drawCrv==='function'&&cur>=0)setTimeout(drawCrv,0)}
$('#atabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.at;if(g=='recorte'){if(grid)gridSet(false);goTab('crop')}else{if(tab=='crop')goTab('edit');setAT(g)}};
function railUI(){const c=$('#app').classList,on=(k,v)=>{const b=document.querySelector(`#rail [data-r=${k}]`);if(b)b.classList.toggle('on',!!v)};on('grid',grid);on('edit',!grid&&tab=='edit');on('crop',!grid&&tab=='crop');on('nav',c.contains('navo'));on('exp',c.contains('expo'));on('cfg',c.contains('cfgo'))}
function placeChrome(){const c=$('#app').classList,flt=$('#flt'),cfg=$('#cfg'),pop=$('#pop'),hd=document.querySelector('header');const nw=c.contains('estudio')||c.contains('cinema')||c.contains('comp');
const hq=$('#hq');if(nw)$('#st').after(hq);else $('#thm').closest('label').after(hq);
if(!nw){if(flt.parentNode!==document.querySelector('.tools'))$('#rmf').before(flt);if(cfg.parentNode!==hd)$('#st').before(cfg);c.remove('navo','expo','cfgo');return}
if(c.contains('cinema')){pop.appendChild(flt);pop.appendChild(cfg);pop.style.left='50%';pop.style.top='102px';pop.style.transform='translateX(-50%)'}
else{hd.querySelector('#brand').after(flt);pop.appendChild(cfg);pop.style.left='';pop.style.top='';pop.style.transform=''}}
function applyLay(l){const a=$('#app');a.classList.remove(...LAYS,...XCL,'navo','expo','cfgo','nofilm');if(l)a.classList.add(...(LAYX[l]||[l]));$('#pop').classList.remove('on');placeChrome();if(l=='comp')document.querySelectorAll('aside details.sec').forEach(d=>{d.open=d.dataset.g=='ajustes'});if(tabbed())setAT(tab=='crop'?'recorte':(document.querySelector('aside').dataset.at&&document.querySelector('aside').dataset.at!='recorte'?document.querySelector('aside').dataset.at:'ajustes'));railUI();if(cur>=0){fit();draw()}}
document.querySelector('#rail').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.r,c=$('#app').classList;
if(k=='imp')$('#file').click();else if(k=='dir')$('#fdir').click();
else if(k=='nav'){c.toggle('navo');c.remove('cfgo')}else if(k=='exp'){openExport()}else if(k=='cfg'){c.toggle('cfgo');$('#pop').classList.toggle('on',c.contains('cfgo'));c.remove('expo')}
else if(k=='grid')gridSet(!grid);else if(k=='edit'){if(grid)gridSet(false);if(tab!='edit')goTab('edit')}else if(k=='crop'){if(grid)gridSet(false);goTab('crop')}
railUI()};

$('#cmpT').onclick=()=>{cmpOff=!cmpOff;if(cur>=0)draw()};
$('#syncB').onclick=()=>{const p=P[cur];if(!p)return;const ix=[...sl].filter(i=>i!=cur&&P[i]);if(!ix.length){$('#st').textContent='Selecione outras fotos (Ctrl+clique nas miniaturas) para sincronizar';return}touch(ix,1);ix.forEach(i=>{const q=P[i];q.s={...p.s};q.cv=JSON.parse(JSON.stringify(p.cv));q.look=p.look;q._ld=null});markTh(ix);strip();$('#st').textContent='Edição sincronizada em '+ix.length+' foto(s). Ctrl+Z desfaz.'};
document.addEventListener('pointerdown',e=>{const c=$('#app').classList;if(!(c.contains('navo')||c.contains('cfgo')||c.contains('expo')))return;if(e.target.closest('nav,#pop,.bar,#rail,#hexp,header #lay,#lay'))return;c.remove('navo','cfgo','expo');$('#pop').classList.remove('on');railUI()},true);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button)$/.test(t.type))))return;if((e.key=='f'||e.key=='F')&&$('#app').classList.contains('comp')){e.preventDefault();$('#app').classList.toggle('nofilm');if(cur>=0)fit()}});
let hcx=null;function histUpdate(){const h=$('#hist');if(!h||getComputedStyle(h).display=='none')return;try{hcx=hcx||document.createElement('canvas');hcx.width=96;hcx.height=Math.max(1,Math.round(96*vh/vw));const x=hcx.getContext('2d',{willReadFrequently:true});x.drawImage($('#cv'),0,0,hcx.width,hcx.height);const d=x.getImageData(0,0,hcx.width,hcx.height).data,B=new Float32Array(48);for(let i=0;i<d.length;i+=4)B[Math.min(47,(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])*48/256|0)]++;const mx=Math.max(1,...B),g=h.getContext('2d'),W=h.width,H=h.height;g.clearRect(0,0,W,H);g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--ac')||'#5b8cff';for(let i=0;i<48;i++){const bh=Math.pow(B[i]/mx,.6)*(H-8);g.globalAlpha=.85;g.fillRect(i*W/48+1,H-bh-2,W/48-2,bh)}}catch(_){}}
function cmpDraw(p,r){const a=$('#app').classList.contains('comp'),on=a&&tab=='edit'&&!zoom&&!grid&&!cmpOff;$('.view').classList.toggle('cmp',on);if(!on)return;if(!prB){try{prB=new R($('#cvB'))}catch(_){cmpOff=true;$('.view').classList.remove('cmp');return}}if(prBs!==pc){prB.tex(pc,pw,ph);prBs=pc}prB.draw({...DEF},r,vw,vh,ld({cv:newCv()}),p.rot)}

// ===== janela de exportação =====
(function(){const m=$('#exm');$('#exLoc').append($('#dir'),$('#dirn'));$('#exSz').append($('#size').closest('label'),$('#q').closest('label'),$('#allfmt').closest('label'));
let mode='all';const cnt=()=>{const v=vis(),ix=[...sl].filter(i=>P[i]).sort((a,b)=>a-b);return{sel:ix,cur:P[cur]?[cur]:[],all:v.map(x=>x[1]),ath:v.map(x=>x[1]).filter(i=>P[i].ath)}};
const NM={sel:['Selecionadas','sel'],cur:['Só esta foto','cur'],all:['Todas do filtro atual','all'],ath:['Por atleta (pasta por atleta)','ath']};
function render(){const c=cnt();if(!c[mode].length){mode=['sel','all','cur','ath'].find(k=>c[k].length)||'all'}
$('#exMode').innerHTML=Object.keys(NM).map(k=>`<label class="${mode==k?'on':''}${c[k].length?'':' off'}"><input type="radio" name="exm" value="${k}" ${mode==k?'checked':''} ${c[k].length?'':'disabled'}> ${NM[k][0]} <b>(${c[k].length})</b></label>`).join('');
const n=c[mode].length,sz=$('#size').value=='0'?'tamanho original':$('#size').value+' px';$('#exSum').textContent=n?`${n} foto(s) · ${sz} · qualidade ${$('#q').value}% · ${dirH?'pasta '+dirH.name:(window.showDirectoryPicker?'nenhuma pasta escolhida (vai para Downloads)':'salva em Downloads do navegador')}`:'Nenhuma foto para exportar. Importe ou selecione fotos.';$('#exGo').disabled=!n;if(n){const o=(()=>{let sub=$('#exSub').value;if(mode=='ath'&&sub=='none')sub='ath';return sub})(),p0=P[c[mode][0]],g=GRP(p0,o),top=fileSafe($('#exTop').value||'');$('#exPrev').textContent='Exemplo: '+[top,g].filter(Boolean).join(' / ')+([top,g].some(Boolean)?' / ':'')+exName(p0,$('#exPat').value,Math.max(0,parseInt($('#exStart').value)||0),'')}}
window.openExport=function(pref){if(!P.length){$('#st').textContent='Importe fotos antes de exportar';return}const c=cnt();mode=typeof pref=='string'&&c[pref]&&c[pref].length?pref:(c.sel.length>1?'sel':'all');$('#exMsg').textContent='';m.classList.add('on');render();$('#exGo').focus()};
const close=()=>m.classList.remove('on');
$('#exX').onclick=close;$('#exCancel').onclick=close;m.addEventListener('pointerdown',e=>{if(e.target===m)close()});addEventListener('keydown',e=>{if(e.key=='Escape'&&m.classList.contains('on'))close()},true);
m.addEventListener('change',e=>{if(e.target.name=='exm')mode=e.target.value;render()});m.addEventListener('input',e=>{if(e.target.name=='exm')return;render()});
$('#dir').addEventListener('click',()=>setTimeout(render,600));
const KEX='dmEX',ldx=()=>{try{return JSON.parse(localStorage.getItem(KEX)||'{}')}catch(_){return{}}};
const IDS={exPat:'value',exStart:'value',exSub:'value',exTop:'value',exWmT:'value',exWmP:'value',exWmS:'value',exWmO:'value',exWm:'checked'};
{const o=ldx();for(const k in IDS)if(o[k]!==undefined)$('#'+k)[IDS[k]]=o[k]}
function getOpt(){const o={};for(const k in IDS)o[k]=$('#'+k)[IDS[k]];try{localStorage.setItem(KEX,JSON.stringify(o))}catch(_){}
let sub=o.exSub;if(mode=='ath'&&sub=='none')sub='ath';const wt=(o.exWmT||'').trim()||$('#brand').textContent;return{pat:o.exPat||'{original}_edit',start:Math.max(0,parseInt(o.exStart)||0),sub,top:o.exTop,wm:o.exWm?{t:wt,p:o.exWmP,s:+o.exWmS,o:+o.exWmO/100}:null}}
$('#exTok').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=$('#exPat'),a=i.selectionStart??i.value.length,z=i.selectionEnd??a;i.value=i.value.slice(0,a)+b.dataset.t+i.value.slice(z);i.focus();i.selectionStart=i.selectionEnd=a+b.dataset.t.length;render()});
$('#exGo').onclick=async()=>{const c=cnt(),ix=c[mode];if(!ix.length)return;const b=$('#exGo');b.disabled=true;b.textContent='Exportando…';try{await run(ix.map(i=>P[i]),getOpt())}finally{b.disabled=false;b.textContent='Exportar de novo'}};
$('#exOpen').onclick=()=>openExport();$('#sbexp').onclick=()=>openExport();$('#hexp').onclick=()=>openExport();
})();

// ===== nome do programa, visual e layout (guardados neste navegador) =====
(function(){const K='dmUI',ld=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(_){return{}}},sv=o=>{try{localStorage.setItem(K,JSON.stringify({...ld(),...o}))}catch(_){}};
const ui=ld(),br=$('#brand'),app=$('#app'),root=document.documentElement;
const setBrand=n=>{n=(n||'').trim().slice(0,28)||'DM Editor';br.textContent=n;document.title=n+' – editor de fotos'};
const setTheme=t=>{if(t)root.setAttribute('data-theme',t);else root.removeAttribute('data-theme')},setLay=l=>{applyLay(l)};
setBrand(ui.brand);window.__fresh=ui.lay===undefined;const th0=ui.theme===undefined?'grafite':ui.theme,ly0=ui.lay===undefined?'rapida':(!ui.lv2||![...$('#lay').options].some(o=>o.value===ui.lay))?'lr':ui.lay;placeChrome();setTheme(th0);setLay(ly0);$('#thm').value=th0;$('#lay').value=ly0;if(!ui.lv2)sv({lay:ly0,lv2:1});
$('#thm').onchange=e=>{setTheme(e.target.value);sv({theme:e.target.value});e.target.blur()};$('#lay').onchange=e=>{const l=e.target.value;setLay(l);sv({lay:l});if(LAYTH[l]){setTheme(LAYTH[l]);$('#thm').value=LAYTH[l];sv({theme:LAYTH[l]})}e.target.blur()};
br.onclick=()=>{if(br.querySelector('input'))return;const cur0=br.textContent,i=document.createElement('input');i.id='brandIn';i.value=cur0;i.maxLength=28;i.setAttribute('aria-label','Nome do programa');br.textContent='';br.appendChild(i);i.focus();i.select();let done=false;const fin=ok=>{if(done)return;done=true;const v=ok?i.value:cur0;setBrand(v);if(ok)sv({brand:br.textContent})};i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')fin(true);else if(e.key=='Escape')fin(false)};i.onblur=()=>fin(true)};
})();

// ===== fluxo de jogo: Triagem · Edição · Entrega =====
function stageUI(){const a=$('#app');a.classList.toggle('gtri',grid&&stg=='tri');a.classList.toggle('gent',grid&&stg=='ent');document.querySelectorAll('#stg button').forEach(b=>b.classList.toggle('on',b.dataset.s==stg));railUI();renderTri()}
function setStage(x){if(x!='edi'&&!P.length)return;if(x=='edi'){if(grid)gridSet(false);else{stg='edi';stageUI()}}else{stg=x;if(grid)stageUI();else gridSet(true)}}
document.querySelectorAll('#stg button').forEach(b=>b.onclick=()=>setStage(b.dataset.s));
$('#sbgo').onclick=()=>setStage('edi');$('#sbpaste').onclick=()=>pasteTo(pasteSel());$('#sbauto').onclick=()=>{const ix=pasteSel();if(ix.length)autoLook(ix)};
function renderTri(){const a=$('#app'),t=$('#tri');if(!a.classList.contains('fluxo')||!grid)return;const v=vis(),k=v.findIndex(x=>x[1]==cur),p=P[cur],n=sl.size||(p?1:0);$('#sbn').textContent=n+(n==1?' selecionada':' selecionadas');
if(stg=='ent'){t.innerHTML=`<b style="font-size:16px">Entrega</b><div class="mu">${v.length} foto(s) no filtro atual · ${n} selecionada(s).</div><div class="mu" style="line-height:1.5">Clique em <b>Exportar…</b> (embaixo à esquerda) para escolher o que exportar (selecionadas, todas do filtro ou por atleta), o local, o tamanho e a qualidade. Use os filtros de nota e cor lá em cima para entregar só as melhores.</div>`;return}
if(!p){t.innerHTML='<div class="mu">Selecione uma foto na grade.</div>';return}
if(triU.i!==cur){if(triU.u)URL.revokeObjectURL(triU.u);triU={i:cur,u:URL.createObjectURL(p.f)}}
const nm=String(p.f.name||'').replace(/</g,'&lt;');
t.innerHTML=`<div class="pv"><img alt="" src="${triU.u}"></div><div style="display:flex;justify-content:space-between;align-items:center"><b>Foto ${k+1} de ${v.length}</b><span class="stars">${[1,2,3,4,5].map(i=>`<button data-r="${i}" class="${p.rate>=i?'on':''}" aria-label="${i} estrela(s)">★</button>`).join('')}</span></div><div class="mu">${nm} · ${(p.cam||'Sem câmera').replace(/</g,'&lt;')}${(p.fb&&!p.keep)?' · <b style="color:var(--bad)">Desfocada</b>':''}</div><div class="dots">${Object.keys(CCOL).map(c=>`<button data-c="${c}" class="${p.col==c?'on':''}" style="background:${CCOL[c]}" aria-label="${CNM[c]}" title="${CNM[c]}"></button>`).join('')}</div><div style="display:flex;flex-direction:column;gap:6px"><label class="mu" for="athIn">Atleta (nome ou número) · vale para as selecionadas</label><div style="display:flex;gap:6px"><input id="athIn" list="athL" value="${escH(p.ath||'')}" placeholder="Ex.: João 10" style="flex:1;min-width:0;font:inherit;color:var(--tx);background:var(--st);border:1px solid var(--bd);border-radius:6px;padding:6px 8px"><button id="athOk" class="main">Aplicar</button></div><datalist id="athL">${[...new Set(P.map(q=>q.ath).filter(Boolean))].map(x=>`<option value="${escH(x)}">`).join('')}</datalist></div><div class="chips"><span><b>← →</b>Navegar</span><span><b>↑ ↓</b>Linha</span><span><b>1–5</b>Estrelas</span><span><b>6–0</b>Cores</span><span><b>Enter</b>Abrir</span></div>`}
function setAth(){const v=($('#athIn').value||'').trim().slice(0,30);const ix=keyTargets().filter(i=>P[i]);ix.forEach(i=>P[i].ath=v);strip();$('#st').textContent=(v?'Atleta "'+v+'"':'Atleta removido')+' em '+ix.length+' foto(s)'}
$('#tri').addEventListener('keydown',e=>{if(e.target.id=='athIn'&&e.key=='Enter'){e.preventDefault();setAth()}});
$('#tri').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='athOk'){setAth();return}if(b.dataset.r)setMark('rate',+b.dataset.r);else if(b.dataset.c)setMark('col',b.dataset.c)});

// ===== modo grade (estilo Lightroom) =====
const mainEl=document.querySelector('main');
function gridSet(on){if(on&&!P.length)return;grid=on;if(!on)stg='edi';else if(stg=='edi')stg='tri';mainEl.classList.toggle('grid',on);stageUI();$('#gridB').classList.toggle('on',on);if(!on&&cur>=0){const c=cur;sel(c)}else{const e=document.querySelector('#strip .th.on');if(e)e.scrollIntoView({block:'nearest'})}}
$('#gridB').onclick=()=>gridSet(!grid);
$('#gsz').oninput=e=>{$('#strip').style.setProperty('--gh',e.target.value+'px')};
document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{if(grid)gridSet(false)}));
function gridCols(){const t=[...document.querySelectorAll('#strip .th')];if(!t.length)return 1;const y=t[0].offsetTop;let n=0;for(const x of t){if(x.offsetTop!==y)break;n++}return Math.max(1,n)}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button)$/.test(t.type))))return;if(document.querySelector('#dlg.on,#cpm.on,#exm.on'))return;
if(e.key=='g'||e.key=='G'){e.preventDefault();gridSet(!grid)}
else if(grid&&(e.key=='ArrowUp'||e.key=='ArrowDown')){e.preventDefault();const v=vis(),k=v.findIndex(x=>x[1]==cur);if(k<0)return;const j=k+(e.key=='ArrowDown'?1:-1)*gridCols();if(j>=0&&j<v.length){sl.clear();sl.add(v[j][1]);sel(v[j][1]);setTimeout(()=>{const x=document.querySelector('#strip .th.on');if(x)x.scrollIntoView({block:'nearest'})},40)}}
else if(grid&&e.key=='Enter'){e.preventDefault();gridSet(false)}});

// Ctrl+A: seleciona todas as fotos que estão na grade/filtro
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||(e.key!='a'&&e.key!='A'))return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button)$/.test(t.type))))return;if(document.querySelector('#dlg.on,#cpm.on,#exm.on'))return;const v=vis();if(!v.length)return;e.preventDefault();sl.clear();v.forEach(x=>sl.add(x[1]));strip();$('#st').textContent=v.length+' foto(s) selecionada(s). Ctrl+V cola a edição em todas; botão direito tem mais opções.'});

// ===== atalhos: setas, notas 1-5 e cores 6-0 =====
const CKEY={'6':'red','7':'blue','8':'green','9':'yellow','0':'black'},CNM={red:'vermelho',blue:'azul',green:'verde',yellow:'amarelo',black:'preto'};
function navPhoto(dir){const v=vis();if(!v.length)return;let k=v.findIndex(x=>x[1]==cur),j;if(k<0){j=dir>0?v.findIndex(x=>x[1]>cur):v.map(x=>x[1]).reverse().findIndex(i=>i<cur);if(j<0)j=dir>0?0:v.length-1;else if(dir<0)j=v.length-1-j}else j=k+dir;if(j<0||j>=v.length)return;sel(v[j][1]);setTimeout(()=>{const e=document.querySelector('#strip .th.on');if(e)e.scrollIntoView({inline:'nearest',block:'nearest'})},30)}
const keyTargets=()=>sl.size?[...sl]:cur>=0?[cur]:[];
function setMark(kind,val){const ix=keyTargets().filter(i=>P[i]);if(!ix.length)return;const all=ix.every(i=>kind=='rate'?P[i].rate==val:P[i].col==val);ix.forEach(i=>{P[i][kind==='rate'?'rate':'col']=all?(kind=='rate'?0:''):val});strip();$('#st').textContent=(kind=='rate'?(all?'Nota removida':'Nota: '+'★'.repeat(val)):(all?'Cor removida':'Cor: '+CNM[val]))+(ix.length>1?' em '+ix.length+' fotos':'');const e=document.querySelector('#strip .th.on');if(e)e.scrollIntoView({inline:'nearest',block:'nearest'})}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const t=e.target;if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox|file|button)$/.test(t.type))))return;if(document.querySelector('#dlg.on,#cpm.on,#exm.on'))return;
if(e.key=='ArrowRight'||e.key=='ArrowLeft'){if(ruler)return;e.preventDefault();navPhoto(e.key=='ArrowRight'?1:-1)}
else if(/^[1-5]$/.test(e.key)&&cur>=0){e.preventDefault();setMark('rate',+e.key)}
else if(CKEY[e.key]&&cur>=0){e.preventDefault();setMark('col',CKEY[e.key])}});
// ===== restaurar original + menu do botão direito =====
function restoreOrig(ix){ix=ix.filter(i=>P[i]);if(!ix.length)return;touch(ix,1);ix.forEach(i=>{const p=P[i];p.s={...DEF};p.cv=newCv();p.look='';p.ar='free';p.r={x:0,y:0,w:1,h:1};p.cr={};p.rot=0;p._ld=null});if(tab=='crop')goTab('edit');sync();if(ix.includes(cur))draw();markTh(ix);$('#st').textContent='Original restaurado em '+ix.length+' foto(s). Ctrl+Z desfaz.'}
const ctx=$('#ctx');let ctxIx=[];
function ctxHide(){ctx.classList.remove('on')}
function ctxShow(x,y,ix){ctxIx=ix;const n=ix.length;ctx.innerHTML='';const add=(t,f)=>{if(t=='-'){ctx.appendChild(document.createElement('hr'));return}const b=document.createElement('button');b.textContent=t;b.onclick=()=>{ctxHide();f()};b.setAttribute('role','menuitem');ctx.appendChild(b)};
add(n>1?`Exportar ${n} fotos…`:'Exportar esta foto…',()=>{if(n>1){sl.clear();ix.forEach(i=>sl.add(i));strip();openExport('sel')}else{if(ix[0]!==cur)sel(ix[0]);openExport('cur')}});add('-');add('Copiar edição… (Ctrl+C)',()=>{if(ix.length&&ix[0]!==cur&&!sl.has(cur))sel(ix[0]);copyEdit()});add('Colar edição (Ctrl+V)',()=>pasteTo(ix));add(`Colar edição em todas (${vis().length})`,()=>pasteTo(vis().map(x=>x[1])));add('-');add(n>1?`Desfazer alterações (${n} fotos)`:'Desfazer alterações',()=>restoreOrig(ix));
ctx.classList.add('on');const w=ctx.offsetWidth,h=ctx.offsetHeight;ctx.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';ctx.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px';const f=ctx.querySelector('button');if(f)f.focus()}
document.addEventListener('contextmenu',e=>{const th=e.target.closest&&e.target.closest('#strip .th'),vw0=e.target.closest&&e.target.closest('.view');if(!th&&!vw0)return;if(vw0&&(cur<0||$('#stage').style.display!='block')&&!th)return;e.preventDefault();let ix;if(th){const i=[...th.parentNode.children].indexOf(th),idx=vis()[i]&&vis()[i][1];if(idx==null)return;if(!sl.has(idx)){sl.clear();sl.add(idx);if(idx!==cur)sel(idx);else strip()}ix=sl.size>1?[...sl]:[idx]}else ix=sl.size>1&&sl.has(cur)?[...sl]:[cur];ctxShow(e.clientX,e.clientY,ix)});
addEventListener('pointerdown',e=>{if(ctx.classList.contains('on')&&!ctx.contains(e.target))ctxHide()},true);addEventListener('keydown',e=>{if(e.key=='Escape')ctxHide()},true);addEventListener('blur',ctxHide);addEventListener('resize',ctxHide);
// ===== look automático: analisa a foto e corrige tudo, deixando vivo e real =====
function autoSettings(p){const t=stats(p);if(!t)return{};const q=(v,a,b)=>Math.min(b,Math.max(a,v)),R2=v=>Math.round(v*100)/100;
const ex=autoVal(p,'exp'),tp=autoVal(p,'temp');
return{exp:R2(q(ex*.5,-.4,.6)),temp:R2(q((tp||0)*.4,-.12,.12)),sh:R2(q(.08+t.dk*1.6,.05,.5)),hi:R2(-q(.08+t.br*2.4,.08,.55)),wh:R2(t.p98<.93?q((.95-t.p98)*1.3,0,.28):-.05),bl:R2(t.p2>.04?-q((t.p2-.02)*2.6,0,.3):.03),
con:R2(q(((.72/Math.max(.05,t.p95-t.p5)-1)/.8)*.6,-.15,.32)+.06),clar:.14,tex:.08,vib:R2(q(.5-t.ms*1.1,.14,.42)),sat:.05}}
function autoLook(ix){ix=ix.filter(i=>P[i]);if(!ix.length)return;touch(ix,1);ix.forEach(i=>{const p=P[i];p.s={...DEF,...autoSettings(p)};p.look='Automático';p._ld=null});sync();if(ix.includes(cur))draw();markTh(ix);$('#st').textContent='Look automático aplicado em '+ix.length+' foto(s): exposição, balanço de branco, sombras, realces, contraste e cores corrigidos. Ajuste o que quiser depois.'}

// ---- aplicar recorte: Enter mostra a foto já recortada, R volta a ajustar ----
$('#apb').onclick=()=>{if(cur>=0){goTab('edit');$('#st').textContent='Recorte concluído. Para ajustar de novo: botão Recorte ou tecla R.'}};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||cur<0||document.querySelector('#dlg.on,#cpm.on,#exm.on'))return;const t=e.target;
if(t&&(t.tagName=='TEXTAREA'||t.tagName=='SELECT'||(t.tagName=='INPUT'&&!/^(range|checkbox)$/.test(t.type))))return;const k=e.key.toLowerCase();
if(k=='enter'&&tab=='crop'&&!(t&&t.tagName=='BUTTON')){e.preventDefault();$('#apb').click()}else if(k=='r'&&tab=='edit'){e.preventDefault();goTab('crop')}});
drawCrv();

