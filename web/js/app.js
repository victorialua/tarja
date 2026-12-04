{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FONT='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
const DPMM={203:8,300:12};
const MAXW=108;
const PAPERS=[['Amarelo','#ffe14a'],['Branco','#fbfbf8'],['Rosa','#ffb6d0'],['Verde','#bdf0a8'],['Azul','#aad9ff'],['Laranja','#ffbf7d']];
const TYPES={text:'Texto',price:'Preço',box:'Retângulo',line:'Linha',barcode:'Código de barras'};

/* padrão "gôndola com destaque": produto em cima, quadro branco com preço normal, quadro preto com a oferta, código de barras e validade */
const BASEF=[{k:'marca',l:'Marca'},{k:'nome',l:'Produto'},{k:'origem',l:'Linha 2 (origem / descrição)'},{k:'aviso',l:'Aviso legal'},{k:'codigo',l:'Código interno'},{k:'ref',l:'Referência / setor'}];
const ENDF=[{k:'validade',l:'Válido até',t:'date'},{k:'ean',l:'Código de barras (EAN-13)'}];
function padrao(id,name,o){
  const L='Quadro do preço normal',D='Quadro de destaque';
  const els=[
  {g:'Marca',t:'text',x:1.5,y:0.8,w:62,h:2,s:1.9,wt:700,text:'{{marca}}'},
  {g:'Produto',t:'text',x:1.5,y:2.8,w:64,h:3,s:2.9,wt:800,text:'{{nome}}'},
  {g:'Linha 2',t:'text',x:1.5,y:5.8,w:64,h:2.6,s:2.6,wt:800,text:'{{origem}}'},
  {g:'Aviso legal',t:'text',x:1.5,y:8.4,w:64,h:1.7,s:1.5,wt:600,text:'{{aviso}}'},
  {g:'Códigos',t:'text',x:70,y:1,w:22,h:2.6,s:2.5,wt:700,al:'right',text:'{{codigo}}'},
  {g:'Códigos',t:'text',x:70,y:3.8,w:22,h:2.6,s:2.5,wt:700,al:'right',text:'{{ref}}'},
  {g:L,t:'box',x:16.5,y:10.4,w:34,h:14.2,fill:false,stroke:0.35}];
  if(o.lLabel){els.push({g:L,t:'text',x:18,y:11,w:31,h:2.3,s:2.2,wt:800,text:o.lLabel},{g:L,t:'price',x:17.6,y:13.2,w:31.8,h:11,s:11,cur:'R$',al:'center',text:o.lPrice})}
  else els.push({g:L,t:'price',x:17.6,y:11.2,w:31.8,h:12.6,s:12,cur:'R$',al:'center',text:o.lPrice});
  if(o.strike)els.push({g:'Risco no preço normal',t:'line',x:20,y:o.lLabel?18.9:17.6,w:28.5,h:0,thick:0.6});
  els.push({g:D,t:'box',x:51.2,y:10.4,w:34.5,h:14.2,fill:true},
  {g:D,t:'text',x:52.6,y:11,w:31.8,h:2.4,s:2.4,wt:800,c:'white',text:o.r1},
  {g:D,t:'text',x:52.6,y:13.3,w:31.8,h:2.4,s:2.4,wt:800,c:'white',text:o.r2},
  {g:D,t:'price',x:52,y:15.8,w:33,h:8.6,s:10,c:'white',cur:'R$',al:'center',text:o.rPrice},
  {g:'Picote',t:'line',x:50.85,y:10.4,w:0,h:14.2,thick:0.3,dash:true},
  {g:'Código de barras',t:'barcode',x:1.5,y:25,w:26,h:4.6,sym:'ean13',hr:true,text:'{{ean}}'},
  {g:'Validade',t:'text',x:52,y:25.6,w:51,h:2.4,s:2.2,wt:700,text:'VÁLIDO ATÉ {{validade}} OU ENQUANTO DURAREM OS ESTOQUES'});
  return {id,builtIn:true,name,w:105,h:30,fields:[...BASEF,...o.fields,...ENDF],data:{marca:'',origem:'',aviso:'',codigo:'',ref:'',validade:'2026-12-31',...o.data},els};
}
const DEF=[
padrao('oferta2','Oferta na Nª unidade',{lPrice:'{{preco}}',r1:'{{desconto}}% DE DESCONTO',r2:'NA {{unidade_n}}ª UNIDADE*',rPrice:'{{preco2}}',
 fields:[{k:'preco',l:'Preço normal',t:'money'},{k:'unidade_n',l:'Desconto na unidade nº',t:'number'},{k:'desconto',l:'Desconto (%)',t:'number'},{k:'preco2',l:'Preço com desconto',t:'money',auto:{from:'preco',pct:'desconto'}}],
 data:{marca:'TIKAL',nome:'VHO ALMA NEGRA TIKAL 750 ML',origem:'ARGENTINA',aviso:'VENDA PROIBIDA PARA MENORES DE 18 ANOS',codigo:'115992',ref:'521-5  -A',preco:'278,98',unidade_n:'2',desconto:'70',preco2:'83,69',validade:'2026-11-30',ean:'779120300001'}}),
padrao('depor','De / Por',{lLabel:'DE',lPrice:'{{preco_de}}',strike:true,r1:'OFERTA',r2:'POR APENAS',rPrice:'{{preco_por}}',
 fields:[{k:'preco_de',l:'Preço "de"',t:'money'},{k:'preco_por',l:'Preço "por"',t:'money'}],
 data:{marca:'OLIVAL',nome:'AZEITE EXTRA VIRGEM 500 ML',origem:'PORTUGAL',codigo:'208431',ref:'310-2  -B',preco_de:'54,90',preco_por:'39,90',ean:'560000000123'}}),
padrao('levepague','Leve X, pague Y',{lLabel:'UNIDADE',lPrice:'{{preco}}',r1:'LEVE {{leve}} PAGUE {{pague}}',r2:'CADA UNIDADE SAI POR*',rPrice:'{{preco_un}}',
 fields:[{k:'preco',l:'Preço da unidade',t:'money'},{k:'leve',l:'Leve (quantidade)',t:'number'},{k:'pague',l:'Pague (quantidade)',t:'number'},{k:'preco_un',l:'Cada um sai por',t:'money',auto:{from:'preco',num:'pague',den:'leve'}}],
 data:{marca:'SERRANA',nome:'CERVEJA PILSEN LONG NECK 330 ML',aviso:'VENDA PROIBIDA PARA MENORES DE 18 ANOS',codigo:'550120',ref:'118-4  -A',preco:'6,99',leve:'3',pague:'2',ean:'789000000456'}}),
padrao('atacado','Atacado a partir de N',{lLabel:'VAREJO',lPrice:'{{preco}}',r1:'ATACADO',r2:'A PARTIR DE {{qtd_min}} UNIDADES',rPrice:'{{preco_atacado}}',
 fields:[{k:'preco',l:'Preço varejo',t:'money'},{k:'qtd_min',l:'A partir de (unid.)',t:'number'},{k:'preco_atacado',l:'Preço atacado',t:'money'}],
 data:{marca:'FONTE CLARA',nome:'ÁGUA MINERAL SEM GÁS 1,5 L',codigo:'300077',ref:'402-1  -C',preco:'3,49',qtd_min:'6',preco_atacado:'2,79',ean:'789000000789'}}),
padrao('clube','Preço clube / fidelidade',{lLabel:'PREÇO NORMAL',lPrice:'{{preco}}',r1:'EXCLUSIVO',r2:'{{clube}}',rPrice:'{{preco_clube}}',
 fields:[{k:'preco',l:'Preço normal',t:'money'},{k:'clube',l:'Nome do clube'},{k:'preco_clube',l:'Preço do clube',t:'money'}],
 data:{marca:'GRÃO NOBRE',nome:'CAFÉ TORRADO E MOÍDO TRADICIONAL 500 G',codigo:'119045',ref:'205-3  -A',preco:'32,90',clube:'CLIENTE FIDELIDADE',preco_clube:'27,90',ean:'789000000111'}}),
padrao('off','Desconto % (de/por)',{lLabel:'DE',lPrice:'{{preco}}',strike:true,r1:'{{desconto}}% OFF',r2:'POR',rPrice:'{{preco_final}}',
 fields:[{k:'preco',l:'Preço normal',t:'money'},{k:'desconto',l:'Desconto (%)',t:'number'},{k:'preco_final',l:'Preço com desconto',t:'money',auto:{from:'preco',pct:'desconto'}}],
 data:{marca:'LIMPEX',nome:'SABÃO LÍQUIDO CONCENTRADO 3 L',codigo:'770312',ref:'610-8  -D',preco:'59,90',desconto:'25',ean:'789000000222'}}),
(()=>{const els=[
 {g:'Marca',t:'text',x:1.5,y:0.8,w:62,h:2,s:1.9,wt:700,text:'{{marca}}'},
 {g:'Produto',t:'text',x:1.5,y:2.8,w:64,h:3,s:2.9,wt:800,text:'{{nome}}'},
 {g:'Linha 2',t:'text',x:1.5,y:5.8,w:64,h:2.6,s:2.6,wt:800,text:'{{origem}}'},
 {g:'Aviso legal',t:'text',x:1.5,y:8.4,w:64,h:1.7,s:1.5,wt:600,text:'{{aviso}}'},
 {g:'Códigos',t:'text',x:70,y:1,w:22,h:2.6,s:2.5,wt:700,al:'right',text:'{{codigo}}'},
 {g:'Códigos',t:'text',x:70,y:3.8,w:22,h:2.6,s:2.5,wt:700,al:'right',text:'{{ref}}'}];
 [[1.5,1,false],[35.8,2,false],[70.1,3,true]].forEach(([x,n,dark])=>{const g='Faixa '+n,c=dark?'white':'black';
  els.push({g,t:'box',x,y:10.4,w:33.4,h:14.2,fill:dark,stroke:0.35},
  {g,t:'text',x:x+1.2,y:11,w:31,h:2.4,s:2.4,wt:800,al:'center',c,text:`COMPRANDO {{qtd${n}}} UN.`},
  {g,t:'price',x:x+1,y:13.4,w:31.4,h:7.8,s:9,cur:'R$',al:'center',c,text:`{{preco${n}}}`},
  {g,t:'text',x:x+1.2,y:21.5,w:31,h:2.4,s:2.1,wt:700,al:'center',c,text:n===1?'CADA UNIDADE':`CADA · R$ {{total${n}}} AS ${'{{qtd'+n+'}}'}`})});
 els.push({g:'Código de barras',t:'barcode',x:1.5,y:25,w:26,h:4.6,sym:'ean13',hr:true,text:'{{ean}}'},
 {g:'Validade',t:'text',x:52,y:25.6,w:51,h:2.4,s:2.2,wt:700,text:'VÁLIDO ATÉ {{validade}} OU ENQUANTO DURAREM OS ESTOQUES'});
 return {id:'escalonado',builtIn:true,name:'Preço por quantidade',w:105,h:30,els,
 fields:[...BASEF,{k:'qtd1',l:'Faixa 1 — quantidade',t:'number'},{k:'preco1',l:'Faixa 1 — preço por unidade',t:'money'},
  {k:'qtd2',l:'Faixa 2 — quantidade',t:'number'},{k:'preco2',l:'Faixa 2 — preço por unidade',t:'money'},{k:'total2',l:'Faixa 2 — total do pacote',t:'money',auto:{from:'preco2',mul:'qtd2'}},
  {k:'qtd3',l:'Faixa 3 — quantidade',t:'number'},{k:'preco3',l:'Faixa 3 — preço por unidade',t:'money'},{k:'total3',l:'Faixa 3 — total do pacote',t:'money',auto:{from:'preco3',mul:'qtd3'}},...ENDF],
 data:{marca:'HERMANOS',nome:'VINHO TINTO SUAVE SWEET RED 750 ML',origem:'CLASSIC TERROIR',aviso:'VENDA PROIBIDA PARA MENORES DE 18 ANOS',codigo:'',ref:'',qtd1:'1',preco1:'37,00',qtd2:'3',preco2:'33,30',qtd3:'6',preco3:'29,60',validade:'2026-12-31',ean:'789000000333'}}})(),
{id:'gondola',builtIn:true,name:'Preço de gôndola',w:105,h:30,
 fields:[{k:'nome',l:'Produto'},{k:'detalhe',l:'Detalhe / preço por unidade'},{k:'preco',l:'Preço',t:'money'},{k:'unidade',l:'Unidade (UN, KG, L)'},{k:'codigo',l:'Código interno'},{k:'ean',l:'EAN-13'},{k:'data',l:'Data',t:'date'}],
 data:{nome:'ARROZ TIPO 1 CAMIL 5 KG',detalhe:'Preço por kg: R$ 5,58',preco:'27,90',unidade:'UN',codigo:'004512',ean:'789100031550',data:'2026-11-30'},
 els:[
 {t:'text',x:2,y:1.5,w:62,h:8,s:4.2,wt:800,text:'{{nome}}'},
 {t:'text',x:2,y:9.8,w:58,h:2.8,s:2.5,wt:500,text:'{{detalhe}}'},
 {t:'barcode',x:2,y:13.6,w:34,h:11.6,sym:'ean13',hr:true,text:'{{ean}}'},
 {t:'text',x:2,y:26.4,w:58,h:2.4,s:2,wt:600,text:'CÓD. {{codigo}} · {{data}}'},
 {t:'box',x:66,y:1.5,w:37.5,h:27,fill:true},
 {t:'text',x:68,y:3,w:33.5,h:3,s:2.8,wt:700,al:'right',c:'white',text:'POR {{unidade}}'},
 {t:'price',x:67,y:6.5,w:35.5,h:20.5,s:17,c:'white',cur:'R$',al:'center',text:'{{preco}}'}]},
{id:'produto',builtIn:true,name:'Produto com código',w:50,h:30,
 fields:[{k:'nome',l:'Produto'},{k:'preco',l:'Preço',t:'money'},{k:'codigo',l:'Código (Code 128)'}],
 data:{nome:'CANECA PORCELANA 300 ML',preco:'24,90',codigo:'CAN-300-PRT'},
 els:[
 {t:'text',x:2,y:1.5,w:46,h:6,s:3.2,wt:800,al:'center',text:'{{nome}}'},
 {t:'price',x:2,y:8,w:46,h:9,s:10,cur:'R$',al:'center',text:'{{preco}}'},
 {t:'barcode',x:3,y:18,w:44,h:10.5,sym:'code128',hr:true,text:'{{codigo}}'}]},
{id:'envio',builtIn:true,name:'Etiqueta de envio',w:100,h:150,
 fields:[{k:'dest',l:'Destinatário'},{k:'endereco',l:'Endereço'},{k:'cidade',l:'Cidade · UF'},{k:'cep',l:'CEP'},{k:'pedido',l:'Pedido'},{k:'volume',l:'Volume'},{k:'peso',l:'Peso'},{k:'rem',l:'Remetente'},{k:'remend',l:'Endereço do remetente'}],
 data:{dest:'Mariana Lopes',endereco:'Rua das Acácias, 318 — Jardim Primavera',cidade:'São Paulo · SP',cep:'04710-020',pedido:'482731',volume:'1/1',peso:'1,2 kg',rem:'Sua Loja Ltda',remend:'Av. Getúlio Vargas, 1200 — Bauru · SP'},
 els:[
 {t:'box',x:2,y:2,w:96,h:146,fill:false,stroke:0.5},
 {t:'text',x:6,y:6,w:60,h:3.4,s:3.2,wt:700,text:'DESTINATÁRIO'},
 {t:'text',x:6,y:10.5,w:88,h:7,s:6.2,wt:800,text:'{{dest}}'},
 {t:'text',x:6,y:18.5,w:88,h:11,s:4.4,wt:600,text:'{{endereco}}'},
 {t:'text',x:6,y:30.5,w:88,h:5.4,s:4.8,wt:700,text:'{{cidade}}'},
 {t:'text',x:6,y:37,w:88,h:8.5,s:8,wt:800,text:'CEP {{cep}}'},
 {t:'line',x:2,y:49,w:96,h:0,thick:0.5},
 {t:'text',x:6,y:52.5,w:40,h:3.4,s:3.2,wt:700,text:'PEDIDO'},
 {t:'text',x:6,y:56.5,w:52,h:8,s:7.4,wt:800,text:'{{pedido}}'},
 {t:'text',x:56,y:56.5,w:38,h:8,s:5,wt:700,al:'right',text:'VOL. {{volume}}'},
 {t:'barcode',x:8,y:68,w:84,h:30,sym:'code128',hr:true,text:'{{pedido}}'},
 {t:'line',x:2,y:103,w:96,h:0,thick:0.5},
 {t:'text',x:6,y:107,w:60,h:3.4,s:3.2,wt:700,text:'REMETENTE'},
 {t:'text',x:6,y:111.5,w:88,h:5.6,s:4.8,wt:700,text:'{{rem}}'},
 {t:'text',x:6,y:118,w:88,h:10,s:3.8,wt:500,text:'{{remend}}'},
 {t:'text',x:6,y:136,w:88,h:6,s:4.6,wt:700,text:'PESO {{peso}}'}]}
];
for(const t of DEF)t.els.forEach(e=>{if(!e.g){const m=/\{\{(\w+)\}\}/.exec(e.text||'');const f=m&&t.fields.find(x=>x.k===m[1]);e.g=f?f.l:e.t==='box'?'Quadro':e.t==='line'?'Linha':TYPES[e.t]}});
const PRN_DEF={mode:'driver',lang:'zpl',dpi:203,media:'gap',gap:3,method:'D',dark:15,speed:3,rot:0,offX:0,offY:0,copies:1,acs:false};
const clone=o=>JSON.parse(JSON.stringify(o));

const C=window.TARJA_CONFIG||{};
let st={ver:4,app:'Tarja',saved:[],openSaved:null,tpls:clone(DEF),cur:'oferta2',paper:'#ffe14a',printer:{...PRN_DEF,ttype:'printer',pname:'',host:'',port:9100},tab:'dados',zoom:1,batch:'',useBatch:false};
const PREFS='tarja.prefs.v1',LOCAL_KEYS=['cur','paper','tab','zoom','batch','useBatch','printer','openSaved'];
try{const p=JSON.parse(localStorage.getItem(PREFS)||'null');if(p)for(const k of LOCAL_KEYS)if(k in p)st[k]=k==='printer'?{...st.printer,...p.printer}:p[k]}catch(e){}
st.useBatch=false;
let sel=null,hist=[],drag=null,K=4,saveT=0,DL=null;
const T=()=>st.tpls.find(t=>t.id===st.cur)||st.tpls[0];
const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{const p={};for(const k of LOCAL_KEYS)p[k]=st[k];localStorage.setItem(PREFS,JSON.stringify(p))}catch(e){}},250);scheduleSync()};
/* ---------- sincronização (nuvem ou navegador) ---------- */
let store=null,lastT=new Map(),lastL=new Map(),syncTimer=0,syncing=false;
const defJ=id=>{const d=DEF.find(x=>x.id===id);return d?JSON.stringify(d):undefined};
function baseline(){lastT=new Map();lastL=new Map();for(const t of st.tpls){const j=JSON.stringify(t);if(j!==defJ(t.id))lastT.set(t.id,j)}for(const x of st.saved)lastL.set(x.id,JSON.stringify(x))}
function changes(){const upT=[],delT=[],upL=[],delL=[],ids=new Set(),sids=new Set();
  for(const t of st.tpls){ids.add(t.id);const j=JSON.stringify(t),b=lastT.has(t.id)?lastT.get(t.id):defJ(t.id);if(j!==b)upT.push([t,j])}
  for(const id of lastT.keys())if(!ids.has(id))delT.push(id);
  for(const x of st.saved){sids.add(x.id);const j=JSON.stringify(x);if(j!==lastL.get(x.id))upL.push([x,j])}
  for(const id of lastL.keys())if(!sids.has(id))delL.push(id);
  return {upT,delT,upL,delL,n:upT.length+delT.length+upL.length+delL.length}}
function setSync(s){const el=$('#sync');if(!el)return;el.dataset.s=s;el.textContent=store&&store.mode==='local'?'Salvo neste navegador':{ok:'Salvo na nuvem',saving:'Salvando…',err:'Sem conexão — vou tentar de novo'}[s]||''}
function scheduleSync(ms=900){if(!store)return;clearTimeout(syncTimer);syncTimer=setTimeout(flush,ms)}
async function flush(){if(!store)return;if(syncing){scheduleSync(600);return}const ch=changes();if(!ch.n){setSync('ok');return}
  syncing=true;setSync('saving');
  const all={tpls:st.tpls.filter(t=>JSON.stringify(t)!==defJ(t.id)),saved:st.saved};
  try{await store.push({upT:ch.upT.map(x=>JSON.parse(x[1])),delT:ch.delT,upL:ch.upL.map(x=>JSON.parse(x[1])),delL:ch.delL,all});
    for(const [t,j] of ch.upT)lastT.set(t.id,j);ch.delT.forEach(id=>lastT.delete(id));for(const [x,j] of ch.upL)lastL.set(x.id,j);ch.delL.forEach(id=>lastL.delete(id));setSync('ok')}
  catch(e){console.error('Tarja sync',e);setSync('err');syncing=false;scheduleSync(10000);return}
  syncing=false;if(changes().n)scheduleSync(300)}
function applyData(d){st.tpls=clone(DEF);for(const t of (d&&d.tpls)||[]){if(!t||!t.id||!Array.isArray(t.els))continue;const i=st.tpls.findIndex(x=>x.id===t.id);if(i>=0)st.tpls[i]=t;else st.tpls.push(t)}
  for(const t of st.tpls)t.els.forEach((e,i)=>{if(!e.g)e.g=(TYPES[e.t]||'Elemento')+' '+(i+1)});
  st.saved=((d&&d.saved)||[]).filter(x=>x&&x.id&&x.tplId);if(!st.tpls.some(t=>t.id===st.cur))st.cur=st.tpls[0].id}
async function pull(){if(!store||syncing||changes().n)return;try{const d=await store.load();const before=JSON.stringify([st.tpls,st.saved]);applyData(d);baseline();if(JSON.stringify([st.tpls,st.saved])!==before){sel=null;renderAll()}setSync('ok')}catch(e){setSync('err')}}
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};

/* ---------- valores ---------- */
const parseMoney=v=>{let s=String(v??'').replace(/[R$\s]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return parseFloat(s)};
const fmtMoney=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtDate=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));return m?`${m[3]}/${m[2]}/${m[1]}`:String(s||'')};
function values(t,row){
  const d={...t.data,...(row||{})};
  for(const f of t.fields)if(f.auto&&d[f.k+'__auto']!==false&&!(row&&row[f.k])){
    const p=parseMoney(d[f.auto.from]),num=x=>parseFloat(String(d[x]??'').replace(',','.'));let r=NaN;
    if(f.auto.pct)r=p*(1-num(f.auto.pct)/100);else if(f.auto.num)r=p*num(f.auto.num)/num(f.auto.den);else if(f.auto.mul)r=p*num(f.auto.mul);
    if(isFinite(r))d[f.k]=fmtMoney(Math.round(r*100)/100);
  }
  const out={};
  for(const k in d){const f=t.fields.find(x=>x.k===k);
    if(f&&f.t==='date')out[k]=fmtDate(d[k]);
    else if(f&&f.t==='money'){const n=parseMoney(d[k]);out[k]=isFinite(n)?fmtMoney(n):d[k]}
    else out[k]=d[k];}
  return out;
}
const bind=(s,v)=>String(s||'').replace(/\{\{\s*(\w+)\s*\}\}/g,(m,k)=>v[k]??'');
const usedKeys=t=>{const s=new Set();for(const e of t.els)String(e.text||'').replace(/\{\{\s*(\w+)\s*\}\}/g,(m,k)=>s.add(k));return [...s]};

/* ---------- códigos de barras ---------- */
const EL='0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' ');
const EG='0100111 0110011 0011011 0100001 0011101 0111001 0000101 0010001 0001001 0010111'.split(' ');
const ER='1110010 1100110 1101100 1000010 1011100 1001110 1010000 1000100 1001000 1110100'.split(' ');
const EP='LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split(' ');
function ean13(s){const d=String(s).replace(/\D/g,'');if(d.length<12||d.length>13)return null;
  const b=d.slice(0,12).split('').map(Number);let sum=0;b.forEach((x,i)=>sum+=x*(i%2?3:1));const ck=(10-sum%10)%10;const code=d.slice(0,12)+ck;
  let bits='101';const par=EP[b[0]];for(let i=1;i<=6;i++)bits+=(par[i-1]==='L'?EL:EG)[+code[i]];bits+='01010';for(let i=7;i<=12;i++)bits+=ER[+code[i]];bits+='101';
  return {bits:[...bits].map(c=>c==='1'),code};}
const C128='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
function c128(s){s=String(s);if(!s)return null;const v=[104];for(const ch of s){let c=ch.charCodeAt(0);if(c<32||c>126)c=63;v.push(c-32)}
  let sum=104;for(let i=1;i<v.length;i++)sum+=v[i]*i;v.push(sum%103,106);
  const bits=[];for(const x of v){let bar=true;for(const n of C128[x]){for(let i=0;i<+n;i++)bits.push(bar);bar=!bar}}return bits;}

/* ---------- desenho ---------- */
function wrapL(ctx,txt,w){const out=[];for(const para of txt.split('\n')){let cur='';for(const word of para.split(/\s+/)){const t=cur?cur+' '+word:word;if(cur&&ctx.measureText(t).width>w){out.push(cur);cur=word}else cur=t}out.push(cur)}return out}
function fit(ctx,txt,w,h,s,wt,wrap){let lines=[txt];for(let i=0;i<70;i++){ctx.font=`${wt} ${s}px ${FONT}`;lines=wrap?wrapL(ctx,txt,w):[txt];const mw=Math.max(...lines.map(l=>ctx.measureText(l).width));if((mw<=w+.5&&lines.length*s*1.08<=h+.5)||s<3)break;s*=.95}return {lines,s}}
function paint(ctx,t,v,k,o){
  const INK=o.print?'#000':'#161616',BL=o.print?'#fff':o.paper;
  ctx.save();ctx.fillStyle=BL;ctx.fillRect(0,0,t.w*k,t.h*k);
  for(const el of t.els){
    const hid=(t.hide&&t.hide[el.g])||String(el.text||'').replace(/\{\{\s*(\w+)\s*\}\}/g,(m,kk)=>String(v[kk]??'').trim()?'':'\u0000').includes('\u0000');
    if(hid&&!o.ghost)continue;ctx.globalAlpha=hid?.18:1;
    const x=el.x*k,y=el.y*k,w=el.w*k,h=el.h*k,col=el.c==='white'?BL:INK;
    if(el.t==='text'){const txt=bind(el.text,v);if(!txt.trim())continue;
      const r=fit(ctx,txt,w,h,el.s*k,el.wt||700,el.wrap!==false);const lh=r.s*1.08,top=y+(h-r.lines.length*lh)/2,al=el.al||'left';
      ctx.fillStyle=col;ctx.textAlign=al;ctx.textBaseline='alphabetic';const xx=al==='center'?x+w/2:al==='right'?x+w:x;
      r.lines.forEach((ln,i)=>ctx.fillText(ln,xx,top+i*lh+lh/2+r.s*.35));}
    else if(el.t==='price'){const n=parseMoney(bind(el.text,v));if(!isFinite(n))continue;
      const [int,c]=fmtMoney(n).split(','),cents=','+c,cur=el.cur||'';
      const meas=s=>{ctx.font=`700 ${s*.26}px ${FONT}`;const a=cur?ctx.measureText(cur).width+s*.06:0;ctx.font=`800 ${s}px ${FONT}`;const b=ctx.measureText(int).width+s*.02;ctx.font=`800 ${s*.5}px ${FONT}`;const cc=ctx.measureText(cents).width;return {a,b,cc,tot:a+b+cc}};
      let s=el.s*k,m=meas(s);s*=Math.min(1,w/m.tot,h*.96/(s*.72));m=meas(s);
      const cap=s*.72,base=y+h/2+cap/2,al=el.al||'center';let x0=al==='left'?x:al==='right'?x+w-m.tot:x+(w-m.tot)/2;
      ctx.fillStyle=col;ctx.textAlign='left';ctx.textBaseline='alphabetic';
      if(cur){ctx.font=`700 ${s*.26}px ${FONT}`;ctx.fillText(cur,x0,base);x0+=m.a}
      ctx.font=`800 ${s}px ${FONT}`;ctx.fillText(int,x0,base);x0+=m.b;
      ctx.font=`800 ${s*.5}px ${FONT}`;ctx.fillText(cents,x0,base-cap+s*.5*.72);}
    else if(el.t==='box'){ctx.fillStyle=col;ctx.strokeStyle=col;
      if(el.fill)ctx.fillRect(x,y,w,h);else{const lw=Math.max(1,(el.stroke||.3)*k);ctx.lineWidth=lw;ctx.strokeRect(x+lw/2,y+lw/2,w-lw,h-lw)}}
    else if(el.t==='line'){const lw=Math.max(1,(el.thick||.3)*k);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.setLineDash(el.dash?[1.2*k,.9*k]:[]);ctx.beginPath();
      if(el.w<el.h){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h)}else{ctx.moveTo(x,y+h/2);ctx.lineTo(x+w,y+h/2)}ctx.stroke();ctx.setLineDash([]);}
    else if(el.t==='barcode'){const val=bind(el.text,v).trim();let mods,hrt=val;
      if(el.sym==='ean13'){const r=ean13(val);if(!r){o.warn.push('EAN-13 precisa de 12 ou 13 dígitos');continue}mods=r.bits;hrt=r.code}else mods=c128(val);
      if(!mods)continue;const dp=o.dpmm,n=mods.length;let md=Math.floor(el.w*dp/n);if(md<1){md=1;o.warn.push('Código de barras largo demais para a caixa')}
      const mw=md/dp*k,tot=mw*n;let x0=x+(w-tot)/2;if(o.print)x0=Math.round(x0);
      const hs=el.hr?Math.min(2.6,Math.max(1.3,el.h*.2)):0,bh=(el.h-(el.hr?hs*1.15:0))*k;ctx.fillStyle=INK;
      for(let i=0;i<n;){if(mods[i]){let j=i;while(j<n&&mods[j])j++;let xa=x0+i*mw,xb=x0+j*mw;if(o.print){xa=Math.round(xa);xb=Math.round(xb)}ctx.fillRect(xa,y,xb-xa,bh);i=j}else i++}
      if(el.hr){ctx.font=`600 ${hs*k}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(hrt,x0+tot/2,y+h-.1*k)}}
  }
  ctx.globalAlpha=1;ctx.restore();
}
function drawStage(){
  const t=T(),c=$('#cv'),box=$('#stage');const aw=Math.max(200,box.clientWidth-40),ah=Math.max(200,Math.min(innerHeight*.6,620));
  K=Math.min(aw/t.w,ah/t.h,14)*st.zoom;const dpr=devicePixelRatio||1;
  c.width=Math.round(t.w*K*dpr);c.height=Math.round(t.h*K*dpr);c.style.width=t.w*K+'px';c.style.height=t.h*K+'px';
  const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  const o={print:false,paper:st.paper,dpmm:DPMM[st.printer.dpi],warn:[],ghost:st.tab==='layout'};paint(ctx,t,values(t),K,o);
  const el=sel!=null&&t.els[sel];
  if(el){ctx.strokeStyle='#0a84ff';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.strokeRect(el.x*K-1,el.y*K-1,el.w*K+2,el.h*K+2);ctx.setLineDash([]);ctx.fillStyle='#0a84ff';ctx.fillRect((el.x+el.w)*K-5,(el.y+el.h)*K-5,10,10)}
  const p=st.printer,dp=DPMM[p.dpi],rot=+p.rot%180!==0,fw=rot?t.h:t.w;
  $('#info').textContent=`${t.w} × ${t.h} mm · ${Math.round(t.w*dp)} × ${Math.round(t.h*dp)} pontos · ${p.dpi} dpi${+p.rot?' · saída girada '+p.rot+'°':''}`;
  if(fw>MAXW)o.warn.push(`Largura de impressão ${fw} mm passa de ${MAXW} mm — gire a saída 90°`);
  if(t.els.some(e=>e.x<0||e.y<0||e.x+e.w>t.w+.01||e.y+e.h>t.h+.01))o.warn.push('Há elementos fora da etiqueta');
  $('#warns').textContent=[...new Set(o.warn)].join(' · ');
  paintConn();$('#tplName').textContent=t.name;
}
function renderTpls(){
  const row=t=>`<button class="tp ${t.id===st.cur?'on':''}" data-id="${esc(t.id)}"><canvas data-th="${esc(t.id)}"></canvas><span><b>${esc(t.name)}</b><small>${t.w} × ${t.h} mm${t.builtIn?'':' · seu'}</small></span></button>`;
  const mine=st.tpls.filter(t=>!t.builtIn),base=st.tpls.filter(t=>t.builtIn);
  $('#tpls').innerHTML=base.map(row).join('')+(mine.length?'<p class="tp-sec">Seus modelos</p>'+mine.map(row).join(''):'')+'<button class="tp new" data-new="1">+ Modelo em branco</button>';
  const dpr=devicePixelRatio||1;
  for(const c of document.querySelectorAll('[data-th]')){const t=st.tpls.find(x=>x.id===c.dataset.th);const k=Math.min(92/t.w,40/t.h);
    c.width=t.w*k*dpr;c.height=t.h*k*dpr;c.style.width=t.w*k+'px';c.style.height=t.h*k+'px';const x=c.getContext('2d');x.scale(dpr,dpr);
    paint(x,t,values(t),k,{print:false,paper:st.paper,dpmm:8,warn:[]});}
}
function renderPapers(){$('#papers').innerHTML=PAPERS.map(([n,c])=>`<button class="sw ${st.paper===c?'on':''}" data-paper="${c}" title="${n}" aria-label="Papel ${n}" style="background:${c}"></button>`).join('')}

/* ---------- painéis ---------- */
const F=(l,attr,val,type='text',x='')=>`<label class="fld"><span>${l}</span><input ${attr} type="${type}" value="${esc(val)}" ${x}></label>`;
const S=(l,attr,cur,opts)=>`<label class="fld"><span>${l}</span><select ${attr}>${opts.map(([v,n])=>`<option value="${esc(v)}" ${String(cur)===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const GROUPS=[['prod','Produto'],['preco','Preço e oferta'],['cod','Códigos'],['val','Validade'],['outros','Outros campos']];
const fieldGroup=f=>['codigo','ref','ean'].includes(f.k)?'cod':f.t==='date'?'val':(f.t==='money'||f.t==='number')?'preco':'prod';
const halfField=f=>f.t==='money'||f.t==='number'||f.t==='date'||['codigo','ref','unidade','volume','peso','cep'].includes(f.k);
function pDados(t){
  const known=new Set(t.fields.map(f=>f.k)),v=values(t);
  const gs=[...new Set(t.els.map(e=>e.g).filter(Boolean))];
  const open=st.saved.find(x=>x.id===st.openSaved&&x.tplId===t.id);
  const fld=f=>{const auto=f.auto&&t.data[f.k+'__auto']!==false,type=f.t==='date'?'date':f.t==='number'?'number':'text';
    return `<div class="fld ${halfField(f)?'half':''}"><label for="f_${f.k}">${esc(f.l)}</label><input data-f="${f.k}" id="f_${f.k}" type="${type}" value="${esc(auto?v[f.k]:t.data[f.k]??'')}" ${f.t==='money'?'inputmode="decimal"':''}${auto?' readonly':''}>${f.auto?`<label class="autot"><input type="checkbox" data-auto="${f.k}" ${auto?'checked':''}> calcular sozinho</label>`:''}</div>`};
  const by={};for(const f of t.fields)(by[fieldGroup(f)]=by[fieldGroup(f)]||[]).push(f);
  const extra=usedKeys(t).filter(k=>!known.has(k));if(extra.length)by.outros=extra.map(k=>({k,l:k}));
  let h=`<div class="pn-h"><h2>${esc(t.name)}</h2><p class="note">${open?'Editando a etiqueta salva <b>'+esc(open.name)+'</b>.':'Campo vazio = a linha some da etiqueta.'}</p></div>`;
  for(const [g,label] of GROUPS)if(by[g])h+=`<fieldset class="grp"><legend>${label}</legend><div class="grid2">${by[g].map(fld).join('')}</div></fieldset>`;
  if(!t.fields.length&&!extra.length)h+='<p class="note">Este modelo ainda não tem campos. Em Layout, use {{nome_do_campo}} no texto de um elemento e o campo aparece aqui.</p>';
  if(gs.length)h+=`<fieldset class="grp"><legend>Mostrar na etiqueta</legend><div class="pills">${gs.map(g=>`<label class="pill"><input type="checkbox" data-show="${esc(g)}" ${t.hide&&t.hide[g]?'':'checked'}><span>${esc(g)}</span></label>`).join('')}</div></fieldset>`;
  return h;
}
function pLayout(t){
  const el=sel!=null?t.els[sel]:null;
  let h=`<div class="g2">${F('Largura (mm)','data-L="w"',t.w,'number','step="0.5" min="10" max="'+MAXW+'"')}${F('Altura (mm)','data-L="h"',t.h,'number','step="0.5" min="5"')}</div>`;
  h+=`<div class="row">${Object.entries(TYPES).map(([k,n])=>`<button class="btn sm" data-act="add" data-type="${k}">+ ${n}</button>`).join('')}</div>`;
  h+=`<div class="els">${t.els.map((e,i)=>`<button class="${i===sel?'on':''}" data-act="sel" data-i="${i}">${t.hide&&t.hide[e.g]?'◌ ':''}${esc(e.g||TYPES[e.t])} · ${TYPES[e.t]}${e.text?' · '+esc(e.text):''}</button>`).join('')}</div>`;
  if(el){
    const P=(l,p,step='0.1')=>F(l,`data-p="${p}"`,el[p]??'','number',`step="${step}"`);
    h+=`<hr><h3>${TYPES[el.t]} selecionado</h3>${F('Grupo (nome em “Mostrar na etiqueta”)','data-p="g"',el.g||'')}<div class="g4">${P('X','x')}${P('Y','y')}${P('Larg.','w')}${P('Alt.','h')}</div>`;
    if('text' in el)h+=`<label class="fld"><span>Conteúdo — use {{campo}} para puxar dados</span><textarea data-p="text" rows="2">${esc(el.text)}</textarea></label>`;
    if(el.t==='text'||el.t==='price')h+=`<div class="g2">${P('Tamanho (mm)','s','0.1')}${el.t==='text'?S('Peso','data-p="wt" data-num="1"',el.wt||700,[[500,'Normal'],[600,'Médio'],[700,'Negrito'],[800,'Extra']]):F('Moeda','data-p="cur"',el.cur??'')}</div><div class="g2">${S('Alinhamento','data-p="al"',el.al||(el.t==='price'?'center':'left'),[['left','Esquerda'],['center','Centro'],['right','Direita']])}${S('Cor','data-p="c"',el.c||'black',[['black','Preto'],['white','Vazado (cor do papel)']])}</div>`;
    if(el.t==='text')h+=`<label class="chk"><input type="checkbox" data-p="wrap" ${el.wrap!==false?'checked':''}> Quebrar linha e reduzir para caber</label>`;
    if(el.t==='box')h+=`<label class="chk"><input type="checkbox" data-p="fill" ${el.fill?'checked':''}> Preenchido</label><div class="g2">${P('Borda (mm)','stroke')}${S('Cor','data-p="c"',el.c||'black',[['black','Preto'],['white','Vazado']])}</div>`;
    if(el.t==='line')h+=`<div class="g2">${P('Espessura (mm)','thick')}<label class="chk"><input type="checkbox" data-p="dash" ${el.dash?'checked':''}> Tracejada (picote)</label></div>`;
    if(el.t==='barcode')h+=`<div class="g2">${S('Simbologia','data-p="sym"',el.sym,[['ean13','EAN-13'],['code128','Code 128']])}<label class="chk"><input type="checkbox" data-p="hr" ${el.hr?'checked':''}> Mostrar números</label></div>`;
    h+=`<div class="row"><button class="btn sm" data-act="up">Trazer p/ frente</button><button class="btn sm" data-act="down">Enviar p/ trás</button><button class="btn sm" data-act="dup">Duplicar</button><button class="btn sm danger" data-act="del">Excluir</button></div>`;
  } else h+='<p class="note">Toque num elemento da etiqueta para editar. Elementos ocultos aparecem apagados aqui. Arraste para mover, puxe o quadradinho azul para redimensionar, setas ajustam 0,5 mm.</p>';
  h+=`<hr><div class="row"><button class="btn sm" data-act="undo">Desfazer</button></div>`;
  h+=`<h3>Modelo</h3>${F('Nome do modelo','data-L="name"',t.name)}<div class="g2">${F('Salvar cópia como','id="newName"',t.name+' (cópia)')}<button class="btn sm" data-act="saveas" style="align-self:end">Salvar como novo</button></div>
  <div class="row">${t.builtIn?'<button class="btn sm" data-act="restore">Restaurar original</button>':'<button class="btn sm danger" data-act="delt">Excluir modelo</button>'}</div>`;
  return h;
}
function pPrn(){
  const p=st.printer,t=T(),dp=DPMM[p.dpi];
  return `<div class="pg-h"><h1>Impressora</h1><p class="note">Configuração deste computador. Cada computador da loja guarda a sua.</p></div><div class="cols2"><section class="card">${pConn()}</section><section class="card"><h3>Configuração da etiqueta</h3><p class="note"><b>Elgin L42 Pro Full</b> — térmica direta e transferência, 203 dpi (300 opcional), até ${MAXW} mm de largura de impressão, imprime em ZPL (PPLZ), EPL (PPLB) ou PPLA, conforme a emulação configurada nela. Os arquivos saem com tamanho, resolução e mídia já configurados para ela.</p>
  <div class="g2">${S('Resolução','data-pr="dpi" data-num="1"',p.dpi,[[203,'203 dpi (padrão)'],[300,'300 dpi']])}${S('Tipo de mídia','data-pr="media"',p.media,[['gap','Etiqueta com gap'],['mark','Tarja preta'],['cont','Contínuo']])}</div>
  <div class="g2">${S('Método','data-pr="method"',p.method,[['D','Térmica direta'],['T','Com ribbon']])}${S('Velocidade','data-pr="speed" data-num="1"',p.speed,[[2,'2 pol/s'],[3,'3 pol/s'],[4,'4 pol/s (máx.)']])}</div>
  <label class="fld"><span>Temperatura (escuro): ${p.dark}</span><input data-pr="dark" data-num="1" type="range" min="0" max="30" value="${p.dark}" style="padding:0"></label>
  <div class="g2">${S('Girar saída','data-pr="rot" data-num="1"',p.rot,[[0,'0°'],[90,'90°'],[180,'180°'],[270,'270°']])}${F('Gap entre etiquetas (mm)','data-pr="gap" data-num="1"',p.gap,'number','step="0.5"')}</div>
  <div class="g2">${F('Ajuste X (mm)','data-pr="offX" data-num="1"',p.offX,'number','step="0.5"')}${F('Ajuste Y (mm)','data-pr="offY" data-num="1"',p.offY,'number','step="0.5"')}</div>
  <label class="chk"><input type="checkbox" data-pr="acs" ${p.acs?'checked':''}> Compactar imagem no ZPL (arquivo menor)</label>
  <p class="note">Esta etiqueta: ${t.w} × ${t.h} mm = ${Math.round(t.w*dp)} × ${Math.round(t.h*dp)} pontos.</p>
  <details><summary>Sem o conector (plano B)</summary><ol>
  <li><b>PDF pelo driver (USB)</b>: em Impressoras → L42 → Preferências de impressão, crie o papel ${t.w} × ${t.h} mm e escolha o tipo de mídia. Abra o PDF e imprima na L42 em <i>Tamanho real</i>, sem margens.</li>
  <li><b>ZPL pelo USB</b> (mais nítido, sem diálogo): em Impressoras → L42 → Propriedades → Compartilhamento, compartilhe com o nome <code>ELGIN</code>. Depois, no Prompt de Comando da pasta do arquivo: <code>copy /b etiqueta-zpl.txt \\\\localhost\\ELGIN</code>.</li>
  <li>Ao trocar o rolo (inclusive de cor), calibre a impressora para ela reler o gap. A cor do papel não muda nada: o preto sai em qualquer papel térmico.</li></ol></details>
  <details><summary>Ver o ZPL gerado</summary><textarea id="zpl" readonly></textarea><button class="btn sm" data-act="zpl">Atualizar ZPL</button></details></section></div>`;
}
function pLote(t){
  const rows=parseCSV(st.batch),n=rows.reduce((a,r)=>a+r.q,0);
  const keys=[...new Set(rows.flatMap(r=>Object.keys(r.data)))].slice(0,4);
  return `<div class="pg-h"><h1>Lote</h1><p class="note">Várias etiquetas do modelo <b>${esc(t.name)}</b> de uma vez, a partir de uma planilha.</p></div>
  <div class="cols2"><section class="card"><h3>Planilha</h3>
  <p class="note">Cole do Excel/Sheets ou abra um .csv. A primeira linha tem os nomes dos campos; a coluna <code>qtd</code> define as cópias de cada produto.</p>
  <textarea id="batch" rows="12" spellcheck="false" placeholder="nome;preco;qtd">${esc(st.batch)}</textarea>
  <div class="row"><button class="btn sm" data-act="sample">Inserir cabeçalho deste modelo</button><label class="btn sm linkbtn">Abrir .csv<input id="csvf" type="file" accept=".csv,.txt" hidden></label></div></section>
  <section class="card"><h3>Resumo</h3><p class="big-n" id="bsum">${rows.length?`${rows.length} produto(s) · ${n} etiqueta(s)`:'Nenhuma linha válida ainda'}</p>
  ${rows.length?`<div class="scroll"><table class="tbl"><thead><tr>${keys.map(k=>`<th>${esc(k)}</th>`).join('')}<th class="num">qtd</th></tr></thead><tbody>${rows.slice(0,30).map(r=>`<tr>${keys.map(k=>`<td>${esc(r.data[k]??'')}</td>`).join('')}<td class="num">${r.q}</td></tr>`).join('')}</tbody></table></div>${rows.length>30?`<p class="note">+ ${rows.length-30} linhas</p>`:''}`:''}
  <div class="row"><button class="btn pri" data-act="lprint">Imprimir lote</button><button class="btn" data-act="lpdf">PDF do lote</button><button class="btn" data-act="lzpl">ZPL do lote</button></div></section></div>`;
}
const CRIAR=['dados','layout'];
function renderPanel(){
  const t=T(),criar=CRIAR.includes(st.tab);
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===st.tab||(b.dataset.tab==='dados'&&b.closest('.nav')&&criar)));
  $('#work').hidden=!criar;$('#page').hidden=criar;
  if(criar){$('#page').innerHTML='';$('#panel').innerHTML=st.tab==='dados'?pDados(t):pLayout(t)}
  else{$('#panel').innerHTML='';$('#page').innerHTML=`<div class="page-in">${st.tab==='prn'?pPrn():st.tab==='lote'?pLote(t):pSalvas()}</div>`;
    if(st.tab==='salvas')drawSvThumbs();if(st.tab==='prn')$('#zpl').value=zplAll().slice(0,200000)}
}
const renderAll=()=>{renderTpls();renderPapers();renderPanel();if(CRIAR.includes(st.tab))drawStage();$('#copies').value=st.printer.copies;$('#zoom').value=st.zoom};
function syncProps(){const el=T().els[sel];if(!el)return;for(const i of document.querySelectorAll('[data-p]'))if(i!==document.activeElement&&i.type==='number')i.value=el[i.dataset.p]}
function pushHist(){const t=T();hist.push(JSON.stringify({id:t.id,w:t.w,h:t.h,els:t.els}));if(hist.length>80)hist.shift()}
function undo(){const s=hist.pop();if(!s)return toast('Nada para desfazer');const o=JSON.parse(s),t=st.tpls.find(x=>x.id===o.id);if(t){Object.assign(t,{w:o.w,h:o.h,els:o.els});st.cur=t.id}sel=null;renderAll();save()}

/* ---------- CSV ---------- */
function splitRow(line,d){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(q){if(c==='"'&&line[i+1]==='"'){cur+='"';i++}else if(c==='"')q=false;else cur+=c}else if(c==='"')q=true;else if(c===d){out.push(cur);cur=''}else cur+=c}out.push(cur);return out.map(s=>s.trim())}
function parseCSV(txt){const ls=String(txt||'').split(/\r?\n/).filter(l=>l.trim());if(ls.length<2)return [];
  const d=ls[0].includes(';')?';':ls[0].includes('\t')?'\t':',',hd=splitRow(ls[0],d);
  return ls.slice(1).map(l=>{const c=splitRow(l,d),o={};hd.forEach((h,i)=>{if(c[i]!==undefined&&c[i]!=='')o[h]=c[i]});const q=parseInt(o.qtd||o.quantidade)||+st.printer.copies||1;delete o.qtd;delete o.quantidade;return {data:o,q:Math.min(q,999)}}).filter(r=>Object.keys(r.data).length);}

/* ---------- saída ---------- */
function rotate(src,deg){if(!deg)return src;const c=document.createElement('canvas'),q=deg%180!==0;c.width=q?src.height:src.width;c.height=q?src.width:src.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  if(deg===90){x.translate(c.width,0);x.rotate(Math.PI/2)}else if(deg===180){x.translate(c.width,c.height);x.rotate(Math.PI)}else{x.translate(0,c.height);x.rotate(-Math.PI/2)}x.drawImage(src,0,0);return c}
function raster(t,v){const dp=DPMM[st.printer.dpi],c=document.createElement('canvas');c.width=Math.round(t.w*dp);c.height=Math.round(t.h*dp);
  paint(c.getContext('2d'),t,v,dp,{print:true,dpmm:dp,warn:[]});const r=rotate(c,+st.printer.rot),W=r.width,H=r.height,d=r.getContext('2d').getImageData(0,0,W,H).data,bl=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++)bl[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)<150?1:0;return {W,H,bl,canvas:r}}
function jobs(){const t=T();if(st.useBatch){const rows=parseCSV(st.batch);if(rows.length)return rows.map(r=>({t,v:values(t,r.data),q:r.q}))}return [{t,v:values(t),q:Math.max(1,+st.printer.copies|0)}]}
/* ---------- etiquetas salvas ---------- */
const pick=new Set();
const snapT=sv=>{const t=st.tpls.find(x=>x.id===sv.tplId);return t?{...t,data:sv.data,hide:sv.hide||{}}:null};
const svDefaultName=t=>{const v=values(t);return (v.nome||v.dest||v.titulo||t.name)+(v.preco?' · R$ '+v.preco:v.preco_por?' · R$ '+v.preco_por:'')};
function storeSaved(name,asNew,auto){const t=T(),snap={tplId:t.id,data:clone(t.data),hide:clone(t.hide||{})},now=Date.now();
  let sv=!asNew&&!auto&&st.saved.find(x=>x.id===st.openSaved&&x.tplId===t.id);
  if(!sv&&!asNew)sv=st.saved.find(x=>x.tplId===t.id&&JSON.stringify(x.data)===JSON.stringify(snap.data));
  if(sv)Object.assign(sv,snap,{name:name||sv.name,at:now});else{sv={id:'s'+now+Math.random().toString(36).slice(2,6),name:name||svDefaultName(t),q:1,...snap,at:now};st.saved.push(sv)}
  st.openSaved=sv.id;save();return sv}
function savedJobs(){return st.saved.filter(x=>pick.has(x.id)).map(x=>{const t=snapT(x);return t&&{t,v:values(t),q:Math.max(1,x.q|0)}}).filter(Boolean)}
function pSalvas(){
  const list=[...st.saved].sort((a,b)=>(b.printedAt||b.at)-(a.printedAt||a.at));
  const tn=id=>(st.tpls.find(x=>x.id===id)||{name:'modelo excluído'}).name;
  const when=ms=>new Date(ms).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
  return `<div class="pg-h"><h1>Etiquetas salvas</h1><p class="note">Toda etiqueta impressa ou baixada entra aqui. Abra para mudar o preço, ou marque várias para imprimir juntas.</p></div>
  <div class="toolbar"><input id="svq" type="search" placeholder="Buscar produto ou modelo (${list.length})" aria-label="Buscar">
   <button class="btn sm" data-act="svall">Marcar todas</button><button class="btn sm" data-act="svnone">Desmarcar</button>
   <span class="note" id="svsum">${pick.size} marcada(s)</span>
   <span class="tb-r"><button class="btn pri" data-act="svprint">Imprimir marcadas</button><button class="btn sm" data-act="svpdf">PDF</button><button class="btn sm" data-act="svzpl">ZPL</button></span></div>
  ${list.length?`<div class="cards">${list.map(x=>`<article class="svc ${pick.has(x.id)?'on':''} ${x.id===st.openSaved?'open':''}" data-name="${esc((x.name+' '+tn(x.tplId)).toLowerCase())}">
   <label class="svthumb"><input type="checkbox" data-pick="${esc(x.id)}" ${pick.has(x.id)?'checked':''} aria-label="Marcar ${esc(x.name)}"><canvas data-svth="${esc(x.id)}"></canvas></label>
   <textarea class="svname" rows="2" data-svname="${esc(x.id)}" aria-label="Nome da etiqueta">${esc(x.name)}</textarea>
   <small>${esc(tn(x.tplId))} · ${x.printedAt?'impressa '+when(x.printedAt):'salva '+when(x.at)}</small>
   <div class="ops"><label class="cp">cópias <input type="number" min="1" max="999" value="${x.q||1}" data-svqty="${esc(x.id)}"></label><button class="btn sm" data-act="svopen" data-id="${esc(x.id)}">Abrir</button><button class="btn sm danger" data-act="svdel" data-id="${esc(x.id)}">Excluir</button></div></article>`).join('')}</div>`
  :'<div class="empty"><p><b>Nenhuma etiqueta salva ainda.</b></p><p class="note">Crie uma etiqueta e toque em Imprimir ou Salvar etiqueta: ela aparece aqui.</p></div>'}
  <details class="card bk"><summary>Backup</summary><p class="note">Os dados ficam na nuvem da empresa; o backup é uma cópia extra em arquivo.</p>
  <div class="row"><button class="btn sm" data-act="svexp">Baixar backup</button><label class="btn sm linkbtn">Restaurar backup<input id="svimp" type="file" accept=".json" hidden></label></div></details>`}
function drawSvThumbs(){const dpr=devicePixelRatio||1;for(const c of document.querySelectorAll('[data-svth]')){const sv=st.saved.find(x=>x.id===c.dataset.svth),t=sv&&snapT(sv);if(!t)continue;const k=Math.min(300/t.w,110/t.h);
  c.width=t.w*k*dpr;c.height=t.h*k*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);paint(x,t,values(t),k,{print:false,paper:st.paper,dpmm:8,warn:[]})}}
function pdfOf(js){const rot=+st.printer.rot%180!==0,pages=[];for(const j of js){const r=raster(j.t,j.v),pg=pdfPage(r,rot?j.t.h:j.t.w,rot?j.t.w:j.t.h);for(let i=0;i<j.q&&pages.length<1000;i++)pages.push(pg)}return pdf(pages)}
const zplOf=js=>js.map(j=>zplFor(raster(j.t,j.v),j.q)).join('');
/* EPL2 (PPLB): imagem binária com GW — bit 0 = preto */
function eplFor(r,q){const p=st.printer,dp=DPMM[p.dpi],bpr=Math.ceil(r.W/8);
  const gap=Math.round((+p.gap||3)*dp),Q=p.media==='mark'?`Q${r.H},B${gap}`:p.media==='cont'?`Q${r.H},0`:`Q${r.H},${gap}`;
  const head=`\r\nN\r\nq${r.W}\r\n${Q}\r\nD${Math.min(15,Math.round(p.dark/2))}\r\nS${Math.min(4,Math.max(1,p.speed|0))}\r\nR${Math.round(p.offX*dp)},${Math.round(p.offY*dp)}\r\nZT\r\nGW0,0,${bpr},${r.H},`;
  const img=new Uint8Array(bpr*r.H).fill(255);for(let y=0;y<r.H;y++)for(let x=0;x<r.W;x++)if(r.bl[y*r.W+x])img[y*bpr+(x>>3)]&=~(128>>(x&7));
  const tail=`\r\nP${q}\r\n`,a=new TextEncoder().encode(head),c=new TextEncoder().encode(tail),out=new Uint8Array(a.length+img.length+c.length);
  out.set(a,0);out.set(img,a.length);out.set(c,a.length+img.length);return out}
const joinBytes=list=>{const n=list.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let i=0;for(const x of list){o.set(x,i);i+=x.length}return o};
const printOf=js=>st.printer.lang==='epl'?joinBytes(js.map(j=>eplFor(raster(j.t,j.v),j.q))):zplOf(js);
const printAll=()=>printOf(jobs());
const cnt=n=>{let r='',h=Math.floor(n/20);while(h>0){const q=Math.min(h,20);r+=String.fromCharCode(102+q);h-=q}const m=n%20;if(m)r+=String.fromCharCode(70+m);return r};
function acs(hex){if(/^0+$/.test(hex))return ',';if(/^F+$/.test(hex))return '!';let s=hex,tr='';const m=s.match(/0{2,}$/);if(m){s=s.slice(0,-m[0].length);tr=','}
  let o='';for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j]===s[i])j++;o+=(j-i>1?cnt(j-i):'')+s[i];i=j}return o+tr}
function zplFor(r,q){const p=st.printer,dp=DPMM[p.dpi],bpr=Math.ceil(r.W/8);let out='',prev=null;
  for(let y=0;y<r.H;y++){let hex='';for(let bx=0;bx<bpr;bx++){let b=0;for(let k=0;k<8;k++){const x=bx*8+k;if(x<r.W&&r.bl[y*r.W+x])b|=128>>k}hex+=(b<16?'0':'')+b.toString(16).toUpperCase()}
    out+=p.acs?(hex===prev?':':acs(hex)):hex;prev=hex}
  const tot=bpr*r.H,mn={gap:'Y',mark:'M',cont:'N'}[p.media];
  return `~SD${String(p.dark).padStart(2,'0')}\n^XA\n^CI28\n^MN${mn}\n^MT${p.method}\n^PR${p.speed}\n^PW${r.W}\n^LL${r.H}\n^LH${Math.round(p.offX*dp)},${Math.round(p.offY*dp)}\n^FO0,0^GFA,${tot},${tot},${bpr},${out}^FS\n^PQ${q},0,1,Y\n^XZ\n`}
function zplAll(){return zplOf(jobs())}
function pdf(pages){const enc=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a};
  const parts=[],off=[];let pos=0;const push=x=>{const b=typeof x==='string'?enc(x):x;parts.push(b);pos+=b.length};
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');const n=pages.length,kids=pages.map((p,i)=>`${3+i*3} 0 R`).join(' ');
  off[1]=pos;push('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
  off[2]=pos;push(`2 0 obj\n<</Type/Pages/Kids[${kids}]/Count ${n}>>\nendobj\n`);
  pages.forEach((p,i)=>{const po=3+i*3,co=po+1,io=po+2,W=(p.wmm*72/25.4).toFixed(2),H=(p.hmm*72/25.4).toFixed(2);
    off[po]=pos;push(`${po} 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</Im0 ${io} 0 R>>>>/Contents ${co} 0 R>>\nendobj\n`);
    const cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;off[co]=pos;push(`${co} 0 obj\n<</Length ${cs.length}>>\nstream\n${cs}\nendstream\nendobj\n`);
    off[io]=pos;push(`${io} 0 obj\n<</Type/XObject/Subtype/Image/Width ${p.W}/Height ${p.H}/ColorSpace/DeviceGray/BitsPerComponent 1/Interpolate false/Length ${p.data.length}>>\nstream\n`);push(p.data);push('\nendstream\nendobj\n')});
  const xs=pos,N=3+n*3;let x=`xref\n0 ${N}\n0000000000 65535 f \n`;for(let i=1;i<N;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
  push(x+`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${xs}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'})}
function pdfPage(r,wmm,hmm){const bpr=Math.ceil(r.W/8),d=new Uint8Array(bpr*r.H).fill(255);for(let y=0;y<r.H;y++)for(let x=0;x<r.W;x++)if(r.bl[y*r.W+x])d[y*bpr+(x>>3)]&=~(128>>(x&7));return {W:r.W,H:r.H,wmm,hmm,data:d}}
const fname=(ext)=>{const t=T();return `tarja-${t.name.normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'etiqueta'}-${t.w}x${t.h}mm.${ext}`};
async function saveFile(name,data){
  if(DL){try{await DL.save({filename:name,data});toast('Arquivo salvo: '+name)}catch(e){toast(e&&e.code==='declined'?'Download cancelado.':e&&e.code==='host_unavailable'?'Este app não salva arquivos — abra no navegador ou no computador.':'Não deu para salvar aqui. Use “Copiar ZPL”.')}return}
  try{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Download iniciado: '+name)}catch(e){toast('Download indisponível aqui — use “Copiar ZPL”.')}
}

/* ---------- eventos ---------- */
const cv=$('#cv');
const toMm=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K}};
const hit=p=>{const els=T().els;for(let i=els.length-1;i>=0;i--){const e=els[i],pd=e.t==='line'?1:0;if(p.x>=e.x-pd&&p.x<=e.x+e.w+pd&&p.y>=e.y-pd&&p.y<=e.y+e.h+pd)return i}return -1};
cv.addEventListener('pointerdown',e=>{const p=toMm(e),t=T();let mode=null;const cur=sel!=null&&t.els[sel];
  if(cur&&Math.abs(p.x-(cur.x+cur.w))*K<12&&Math.abs(p.y-(cur.y+cur.h))*K<12)mode='size';
  else{const i=hit(p);sel=i>=0?i:null;if(i>=0)mode='move'}
  if(mode){pushHist();drag={mode,p0:p,o:{...t.els[sel]}};cv.setPointerCapture(e.pointerId)}
  if(st.tab!=='layout'&&sel!=null)st.tab='layout';renderPanel();drawStage()});
cv.addEventListener('pointermove',e=>{const p=toMm(e);if(!drag){const i=hit(p);cv.style.cursor=i>=0?'move':'default';return}
  const el=T().els[sel],r=v=>Math.round(v*10)/10,dx=p.x-drag.p0.x,dy=p.y-drag.p0.y;
  if(drag.mode==='move'){el.x=r(drag.o.x+dx);el.y=r(drag.o.y+dy)}else{el.w=r(Math.max(el.t==='line'?0:1,drag.o.w+dx));el.h=r(Math.max(el.t==='line'?0:1,drag.o.h+dy))}
  drawStage();syncProps()});
const endDrag=()=>{if(drag){drag=null;save()}};cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();return}
  const t=T(),el=sel!=null&&t.els[sel];if(!el)return;const s=e.shiftKey?2:.5,mv={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];
  if(mv){e.preventDefault();pushHist();el.x=Math.round((el.x+mv[0])*10)/10;el.y=Math.round((el.y+mv[1])*10)/10;drawStage();syncProps();save()}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();pushHist();t.els.splice(sel,1);sel=null;renderPanel();drawStage();save()}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b){st.tab=b.dataset.tab;renderPanel();if(CRIAR.includes(st.tab))drawStage();save();window.scrollTo(0,0)}});
$('#tpls').addEventListener('click',e=>{const b=e.target.closest('.tp');if(!b)return;
  if(b.dataset.new){const t={id:'c'+Date.now(),builtIn:false,name:'Novo modelo',w:60,h:40,fields:[],data:{titulo:'Título'},els:[{g:'Título',t:'text',x:3,y:3,w:54,h:8,s:5,wt:800,text:'{{titulo}}'}]};st.tpls.push(t);st.cur=t.id;st.tab='layout'}
  else st.cur=b.dataset.id;sel=null;hist=[];renderAll();save()});
$('#papers').addEventListener('click',e=>{const b=e.target.closest('[data-paper]');if(b){st.paper=b.dataset.paper;renderPapers();renderTpls();drawStage();save()}});
$('#zoom').addEventListener('input',e=>{st.zoom=+e.target.value;drawStage();save()});
$('#copies').addEventListener('input',e=>{st.printer.copies=Math.max(1,parseInt(e.target.value)||1);save()});
let tplT=0;const renderTplsSoon=()=>{clearTimeout(tplT);tplT=setTimeout(renderTpls,400)};
const panel=$('#panel'),ROOTS=[panel,$('#page')];
for(const root of ROOTS){
root.addEventListener('focusin',e=>{if(e.target.matches('[data-p],[data-L]'))pushHist()});
root.addEventListener('input',e=>{const g=e.target,t=T(),d=g.dataset;
  const val=g.type==='checkbox'?g.checked:(g.type==='number'||g.type==='range'||d.num)?(parseFloat(g.value)||0):g.value;
  if(d.f!==undefined){t.data[d.f]=g.value;drawStage();const v=values(t);for(const f of t.fields)if(f.auto&&t.data[f.k+'__auto']!==false){const i=document.getElementById('f_'+f.k);if(i)i.value=v[f.k]}renderTplsSoon()}
  else if(d.show!==undefined){t.hide=t.hide||{};t.hide[d.show]=!g.checked;drawStage();renderTplsSoon()}
  else if(d.auto){t.data[d.auto+'__auto']=g.checked;renderPanel();drawStage()}
  else if(d.p){const el=t.els[sel];if(el){el[d.p]=val;drawStage();if(d.p==='text'){const b=panel.querySelector(`.els [data-i="${sel}"]`);if(b)b.textContent=(el.g||TYPES[el.t])+' · '+TYPES[el.t]+' · '+g.value}}}
  else if(d.L){if(d.L==='name')t.name=g.value;else if(val>0)t[d.L]=val;drawStage();renderTplsSoon()}
  else if(d.pr){st.printer[d.pr]=val;if(d.pr==='dark'||d.pr==='dpi'||d.pr==='ttype'||d.pr==='mode')renderPanel();paintConn();drawStage()}
  else if(g.id==='batch'){st.batch=g.value;clearTimeout(root._lt);root._lt=setTimeout(()=>{const a=document.activeElement,pos=a&&a.id==='batch'?[a.selectionStart,a.selectionEnd,a.scrollTop]:null;renderPanel();if(pos){const b=$('#batch');b.focus();b.setSelectionRange(pos[0],pos[1]);b.scrollTop=pos[2]}},700)}
  else if(g.id==='useBatch')st.useBatch=g.checked;
  else if(g.id==='svq'){const q=g.value.toLowerCase().trim();for(const r of document.querySelectorAll('.svc'))r.style.display=!q||r.dataset.name.includes(q)?'':'none';return}
  else if(d.svname){const sv=st.saved.find(x=>x.id===d.svname);if(sv)sv.name=g.value;}
  else if(d.pick){g.checked?pick.add(d.pick):pick.delete(d.pick);g.closest('.svc').classList.toggle('on',g.checked);$('#svsum').textContent=pick.size+' marcada(s)';return}
  else if(d.svqty){const sv=st.saved.find(x=>x.id===d.svqty);if(sv)sv.q=Math.max(1,parseInt(g.value)||1)}
  else if(g.id==='svName')return;
  save()});
root.addEventListener('change',async e=>{if(e.target.id==='svimp'&&e.target.files[0]){try{const b=JSON.parse(await e.target.files[0].text());let n=0;
    for(const t of b.tpls||[])if(!st.tpls.some(x=>x.id===t.id))st.tpls.push(t);
    for(const x of b.saved||[])if(x&&x.id&&x.tplId&&!st.saved.some(y=>y.id===x.id)){st.saved.push(x);n++}
    renderAll();save();toast(n+' etiqueta(s) restaurada(s)')}catch(err){toast('Arquivo de backup inválido')}return}
  if(e.target.id==='csvf'&&e.target.files[0]){st.batch=await e.target.files[0].text();renderPanel();save()}});
root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const t=T(),a=b.dataset.act;
  if(a==='add'){pushHist();const W=t.w,H=t.h,ty=b.dataset.type;const base={text:{t:'text',x:2,y:2,w:Math.min(40,W-4),h:6,s:4,wt:700,text:'Texto'},price:{t:'price',x:2,y:2,w:Math.min(30,W-4),h:Math.min(12,H-4),s:12,cur:'R$',al:'center',text:'{{preco}}'},box:{t:'box',x:2,y:2,w:Math.min(20,W-4),h:Math.min(10,H-4),fill:true,stroke:.3},line:{t:'line',x:2,y:Math.round(H/2),w:W-4,h:0,thick:.3,dash:false},barcode:{t:'barcode',x:2,y:2,w:Math.min(34,W-4),h:Math.min(10,H-4),sym:'code128',hr:true,text:'123456'}}[ty];base.g=TYPES[ty]+' '+(t.els.filter(e=>e.t===ty).length+1);t.els.push(base);sel=t.els.length-1}
  else if(a==='sel')sel=+b.dataset.i;
  else if(a==='del'){pushHist();t.els.splice(sel,1);sel=null}
  else if(a==='dup'){pushHist();const c={...t.els[sel],x:t.els[sel].x+2,y:t.els[sel].y+2};t.els.push(c);sel=t.els.length-1}
  else if(a==='up'&&sel<t.els.length-1){pushHist();const [x]=t.els.splice(sel,1);t.els.push(x);sel=t.els.length-1}
  else if(a==='down'&&sel>0){pushHist();const [x]=t.els.splice(sel,1);t.els.unshift(x);sel=0}
  else if(a==='undo')return undo();
  else if(a==='svnew'||a==='svupd'){const sv=storeSaved(($('#svName').value||'').trim(),a==='svnew');renderPanel();return toast('Etiqueta salva: '+sv.name)}
  else if(a==='svopen'){const sv=st.saved.find(x=>x.id===b.dataset.id),tp=sv&&st.tpls.find(x=>x.id===sv.tplId);if(!tp)return toast('O modelo dessa etiqueta foi excluído');
    tp.data=clone(sv.data);tp.hide=clone(sv.hide||{});st.cur=tp.id;st.openSaved=sv.id;st.useBatch=false;sel=null;hist=[];st.tab='dados';renderAll();save();return toast('Aberta: '+sv.name)}
  else if(a==='svdel'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Excluir?';return}st.saved=st.saved.filter(x=>x.id!==b.dataset.id);pick.delete(b.dataset.id);if(st.openSaved===b.dataset.id)st.openSaved=null}
  else if(a==='svall'){st.saved.forEach(x=>pick.add(x.id))}
  else if(a==='svnone'){pick.clear()}
  else if(a==='svprint'){const js=savedJobs();if(!js.length)return toast('Marque pelo menos uma etiqueta');
    sendJobs(js,'Tarja - '+js.length+' etiquetas').then(ok=>{if(ok){const now=Date.now();st.saved.forEach(x=>{if(pick.has(x.id))x.printedAt=now});save()}});return}
  else if(a==='cping'){connPing(true);return}
  else if(a==='ctest'){if(useDriver())sendJobs([{...jobs()[0],q:1}],'Tarja - teste');else directPrint(st.printer.lang==='epl'?testEpl():testZpl(),'Tarja - teste');return}
  else if(a==='tlang'){const L=b.dataset.lang;directPrint(L==='zpl'?testZpl():L==='epl'?testEpl():testPpla(),'Tarja - teste '+L).then(ok=>{if(ok)toast('Teste '+L.toUpperCase()+' enviado. Se sair impresso, escolha essa linguagem.')});return}
  else if(a==='setlang'){st.printer.lang=b.dataset.lang;save();renderPanel();toast('Linguagem: '+(st.printer.lang==='epl'?'EPL (PPLB)':'ZPL (PPLZ)'));return}
  else if(a==='svpdf'||a==='svzpl'){const js=savedJobs();if(!js.length)return toast('Marque pelo menos uma etiqueta');
    return a==='svpdf'?saveFile('tarja-etiquetas-salvas.pdf',pdfOf(js)):saveFile('tarja-etiquetas-salvas-zpl.txt',zplOf(js))}
  else if(a==='svexp'){const d=new Date().toISOString().slice(0,10);return saveFile(`tarja-backup-${d}.json`,JSON.stringify({app:'Tarja',ver:st.ver,saved:st.saved,tpls:st.tpls.filter(x=>!x.builtIn),printer:st.printer},null,1))}
  else if(a==='saveas'){const n=clone(t);n.id='c'+Date.now();n.builtIn=false;n.name=($('#newName').value||t.name+' (cópia)').trim();st.tpls.push(n);st.cur=n.id;sel=null;hist=[];renderAll();save();return toast('Modelo salvo neste navegador')}
  else if(a==='restore'){const d=DEF.find(x=>x.id===t.id);if(d){pushHist();Object.assign(t,clone(d));sel=null;toast('Modelo original restaurado')}}
  else if(a==='delt'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Toque de novo para excluir';return}st.tpls=st.tpls.filter(x=>x!==t);st.cur=st.tpls[0].id;sel=null;hist=[];renderAll();save();return}
  else if(a==='zpl'){$('#zpl').value=zplAll().slice(0,200000);return}
  else if(a==='sample'){const keys=[...new Set([...t.fields.filter(f=>!f.auto).map(f=>f.k),...usedKeys(t).filter(k=>!t.fields.some(f=>f.k===k&&f.auto))])];
    st.batch=keys.concat('qtd').join(';')+'\n'+keys.map(k=>String(t.data[k]??'').replace(/;/g,',')).concat('1').join(';');renderPanel();save();return}
  else if(a==='lprint'||a==='lpdf'||a==='lzpl'){const rows=parseCSV(st.batch);if(!rows.length)return toast('Cole a planilha primeiro');const js=rows.map(r=>({t,v:values(t,r.data),q:r.q}));
    if(a==='lprint'){sendJobs(js,'Tarja - lote '+rows.length);return}return a==='lpdf'?saveFile(fname('pdf').replace('.pdf','-lote.pdf'),pdfOf(js)):saveFile(fname('zpl.txt').replace('.zpl.txt','-lote-zpl.txt'),zplOf(js))}
  renderPanel();if(CRIAR.includes(st.tab))drawStage();renderTplsSoon();save()});
}
const autoSave=printed=>{if(!st.useBatch){const sv=storeSaved('',false,true);if(printed)sv.printedAt=Date.now();save();if(st.tab==='salvas')renderPanel()}};
$('#bSave').addEventListener('click',()=>{const sv=storeSaved('',false);toast('Salva em Salvas: '+sv.name)});
const setQ=n=>{st.printer.copies=Math.min(999,Math.max(1,n|0));$('#copies').value=st.printer.copies;save()};
$('#qMinus').addEventListener('click',()=>setQ(st.printer.copies-1));$('#qPlus').addEventListener('click',()=>setQ(st.printer.copies+1));
$('#bPrint').addEventListener('click',async()=>{const b=$('#bPrint');b.disabled=true;try{if(await sendJobs(jobs(),fname('zpl')))autoSave(true)}finally{b.disabled=false}});
$('#bPdf').addEventListener('click',()=>{saveFile(fname('pdf'),pdfOf(jobs()));autoSave()});
$('#bZpl').addEventListener('click',()=>{saveFile(fname('zpl.txt').replace('.zpl.txt','-zpl.txt'),zplAll());autoSave()});
$('#bCopy').addEventListener('click',async()=>{const z=zplAll();autoSave();try{await navigator.clipboard.writeText(z);toast('ZPL copiado ('+Math.round(z.length/1024)+' KB)')}catch(e){st.tab='prn';renderPanel();const ta=$('#zpl');ta.focus();ta.select();toast('Selecionei o ZPL na aba Impressora — copie de lá')}});
$('#bPng').addEventListener('click',()=>{const j=jobs()[0],r=raster(j.t,j.v);r.canvas.toBlob(b=>b&&saveFile(fname('png'),b),'image/png')});
addEventListener('resize',()=>drawStage());
$('#prnChip').addEventListener('click',()=>{st.tab='prn';renderPanel();drawStage();connPing()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){pull();connPing()}else flush()});
addEventListener('pagehide',()=>flush());
/* ---------- Tarja Conector (impressão direta) ---------- */
const CONN=(C.connectorUrl||'http://127.0.0.1:9123').replace(/\/$/,'');
let conn={state:'checking',printers:[],info:null};
async function cfetch(path,opt={},ms=3500){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),ms);
  try{const r=await fetch(CONN+path,{...opt,signal:ac.signal});const j=await r.json().catch(()=>({}));if(!r.ok||j.ok===false)throw new Error(j.error||('HTTP '+r.status));return j}
  catch(e){throw new Error(e.name==='AbortError'?'tempo esgotado':e.message)}finally{clearTimeout(to)}}
async function connPing(verbose){conn={...conn,state:'checking'};paintConn();
  try{const j=await cfetch('/status');conn={state:'on',printers:Array.isArray(j.printers)?j.printers:[],info:j};autoPick();if(verbose)toast('Conector ativo · '+conn.printers.length+' impressora(s) encontrada(s)')}
  catch(e){conn={state:'off',printers:[],info:null};if(verbose)toast('Tarja Conector não respondeu neste computador')}
  paintConn();if(st.tab==='prn')renderPanel()}
function autoPick(){const p=st.printer;if(p.ttype==='tcp')return;if(p.pname&&conn.printers.some(x=>x.name===p.pname))return;
  const tx=x=>x.name+' '+(x.driver||''),m=conn.printers.find(x=>/l42/i.test(tx(x)))||conn.printers.find(x=>/zebra|zpl|etiq|label|argox/i.test(tx(x)))||conn.printers.find(x=>/elgin|bematech/i.test(tx(x))&&!/i[0-9]|vox|nix|cupom|receipt|termic/i.test(tx(x)));if(m){p.pname=m.name;save()}}
const target=()=>{const p=st.printer;return p.ttype==='tcp'?{type:'tcp',host:String(p.host||'').trim(),port:+p.port||9100}:{type:'printer',name:p.pname}};
function paintConn(){const c=$('#prnChip');if(!c)return;const tg=target();c.dataset.s=conn.state;
  c.textContent=conn.state==='on'?((tg.name||tg.host)?`${tg.name||tg.host+':'+tg.port} · pronta`:'Conector ativo · escolha a impressora'):conn.state==='checking'?'Procurando impressora…':'Impressão direta desligada'}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const verOk=(v,min)=>{const a=String(v||'0').split('.').map(Number),b=min.split('.').map(Number);for(let i=0;i<3;i++){if((a[i]||0)!==b[i])return (a[i]||0)>b[i]}return true};
const useDriver=()=>st.printer.ttype!=='tcp'&&st.printer.mode!=='raw';
function pngOf(r){const c=document.createElement('canvas');c.width=r.W;c.height=r.H;const x=c.getContext('2d'),im=x.createImageData(r.W,r.H);
  for(let i=0;i<r.W*r.H;i++){const v=r.bl[i]?0:255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}x.putImageData(im,0,0);
  return new Promise(res=>c.toBlob(b=>b.arrayBuffer().then(a=>res(b64(new Uint8Array(a)))),'image/png'))}
async function imagesOf(js){const rot=+st.printer.rot%180!==0,out=[];
  for(const j of js){const r=raster(j.t,j.v);out.push({data:await pngOf(r),copies:j.q,widthMm:rot?j.t.h:j.t.w,heightMm:rot?j.t.w:j.t.h,dpi:+st.printer.dpi})}return out}
/* imprime uma lista de etiquetas: pelo driver do Windows (imagem) ou direto (ZPL/EPL) */
async function sendJobs(js,job){if(!useDriver())return directPrint(printOf(js),job);
  if(conn.state!=='on')await connPing();
  if(conn.state!=='on'){toast('Tarja Conector não encontrado. Abra a aba Impressora para instalar ou use o PDF.');st.tab='prn';renderPanel();return false}
  const tg=target();if(!tg.name){toast('Escolha a impressora na aba Impressora');st.tab='prn';renderPanel();return false}
  if(!verOk(conn.info&&conn.info.version,'1.2.0')){toast('Atualize o Tarja Conector para imprimir pelo driver (rode o instalar.bat novo).');st.tab='prn';renderPanel();return false}
  try{const images=await imagesOf(js);await cfetch('/print-image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({target:tg,images,job:job||'Tarja'})},120000);toast('Enviado para '+tg.name);return true}
  catch(e){toast('Não imprimiu: '+e.message);return false}}
async function directPrint(zpl,job){if(conn.state!=='on')await connPing();
  if(conn.state!=='on'){toast('Tarja Conector não encontrado. Abra a aba Impressora para instalar ou use o PDF.');st.tab='prn';renderPanel();return false}
  const tg=target();if(tg.type==='printer'&&!tg.name||tg.type==='tcp'&&!tg.host){toast('Escolha a impressora na aba Impressora');st.tab='prn';renderPanel();return false}
  const bin=zpl instanceof Uint8Array;
  if(bin&&!verOk(conn.info&&conn.info.version,'1.1.0')){toast('Para imprimir em EPL, atualize o Tarja Conector (rode o instalar.bat novo).');return false}
  try{const j=await cfetch('/print',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({target:tg,data:bin?b64(zpl):zpl,encoding:bin?'base64':'utf8',job:job||'Tarja'})},60000);toast('Enviado para '+(tg.name||tg.host));return true}
  catch(e){toast('Não imprimiu: '+e.message);return false}}
function testEpl(){const t=T(),p=st.printer,dp=DPMM[p.dpi],W=Math.round(t.w*dp),H=Math.round(t.h*dp),gap=Math.round((+p.gap||3)*dp);
  return `\r\nN\r\nq${W}\r\nQ${H},${p.media==='mark'?'B'+gap:p.media==='cont'?0:gap}\r\nD${Math.min(15,Math.round(p.dark/2))}\r\nZT\r\nX4,4,4,${W-4},${H-4}\r\nA${dp*3},${dp*3},0,4,2,2,N,"TARJA EPL OK"\r\nA${dp*3},${dp*14},0,3,1,1,N,"${t.w} x ${t.h} mm"\r\nP1\r\n`}
function testPpla(){return '\x02L\r\nD11\r\nH15\r\n141100000300030TARJA PPLA OK\r\nE\r\n'}
function testZpl(){const t=T(),p=st.printer,dp=DPMM[p.dpi],W=Math.round(t.w*dp),H=Math.round(t.h*dp),mn={gap:'Y',mark:'M',cont:'N'}[p.media];
  return `~SD${String(p.dark).padStart(2,'0')}\n^XA^CI28^MN${mn}^MT${p.method}^PW${W}^LL${H}^LH${Math.round(p.offX*dp)},${Math.round(p.offY*dp)}^FO0,0^GB${W},${H},${dp/2}^FS^FO${dp*3},${dp*3}^A0N,${dp*6},${dp*6}^FDTARJA ZPL OK^FS^FO${dp*3},${dp*11}^A0N,${dp*3},${dp*3}^FD${t.w} x ${t.h} mm - ${p.dpi} dpi^FS^XZ\n`}
function pConn(){const p=st.printer,on=conn.state==='on',tt=p.ttype||'printer';
  let h=`<h3>Impressão direta</h3><p class="connst" data-s="${conn.state}">${on?`Tarja Conector ativo neste computador${conn.info&&conn.info.version?' (v'+esc(conn.info.version)+')':''}.`:conn.state==='checking'?'Procurando o Tarja Conector…':'Tarja Conector não encontrado neste computador. Com ele instalado, o botão Imprimir manda a etiqueta direto para a Elgin, sem janela.'}</p>`;
  h+=S('Enviar para','data-pr="ttype"',tt,[['printer','Impressora instalada (USB)'],['tcp','Impressora de rede (IP)']]);
  if(tt==='printer')h+=on?(conn.printers.length?S('Impressora','data-pr="pname"',p.pname||'',[['','— escolha —'],...conn.printers.map(x=>[x.name,x.name+(x.default?' (padrão)':'')+(x.port?' · porta '+x.port:'')+(x.offline?' · OFFLINE':'')])]):'<p class="note">Nenhuma impressora encontrada pelo conector. Confira se a Elgin está instalada no Windows.</p>'):'';
  else h+=`<div class="g2">${F('IP da impressora','data-pr="host"',p.host||'','text','placeholder="192.168.0.50" inputmode="decimal"')}${F('Porta','data-pr="port" data-num="1"',p.port||9100,'number')}</div>`;
  h+=`<div class="row"><button class="btn sm" data-act="cping">Testar conexão</button><button class="btn sm" data-act="ctest">Imprimir etiqueta de teste</button>${C.connectorHelpUrl?`<a class="btn sm linkbtn" href="${esc(C.connectorHelpUrl)}" target="_blank" rel="noopener">Instalar o conector</a>`:''}</div>`;
  const L=p.lang||'zpl';
  if(tt==='printer')h+=`<hr><h3>Forma de envio</h3>${S('Como mandar a etiqueta','data-pr="mode"',p.mode||'driver',[['driver','Pelo driver do Windows (recomendado)'],['raw','Direto em ZPL/EPL (avançado)']])}
  <p class="note">${(p.mode||'driver')==='driver'?'O driver da Elgin recebe a etiqueta como imagem no tamanho exato, como a página de teste do Windows. Velocidade e temperatura seguem as Preferências de impressão do driver.':'Manda comandos da impressora sem passar pelo driver. Use só se a Elgin aceitar a linguagem escolhida abaixo.'}</p>`;
  if(tt==='printer'&&(p.mode||'driver')==='driver')return h;
  h+=`<hr><h3>Linguagem da impressora</h3><p class="note">Hoje: <b>${L==='epl'?'EPL (PPLB)':'ZPL (PPLZ)'}</b>. Se aparece "Enviado" mas nada sai, a Elgin está em outra linguagem. Toque nos três testes, um de cada vez: o que sair impresso é a linguagem dela.</p>
  <div class="row"><button class="btn sm" data-act="tlang" data-lang="zpl">Teste ZPL</button><button class="btn sm" data-act="tlang" data-lang="epl">Teste EPL (PPLB)</button><button class="btn sm" data-act="tlang" data-lang="ppla">Teste PPLA</button></div>
  <div class="row"><button class="btn sm ${L==='zpl'?'pri':''}" data-act="setlang" data-lang="zpl">Usar ZPL</button><button class="btn sm ${L==='epl'?'pri':''}" data-act="setlang" data-lang="epl">Usar EPL (PPLB)</button></div>
  <p class="note">Se só o teste PPLA sair, a Elgin está em PPLA: mude a emulação dela para PPLZ ou PPLB no utilitário de configuração da Elgin.</p>`;
  return h}
/* ---------- início ---------- */
function demoLabels(){const dpr=devicePixelRatio||1;for(const c of document.querySelectorAll('canvas[data-demo]')){const t=DEF.find(x=>x.id===c.dataset.demo);if(!t)continue;
  const W=520,k=W/t.w;c.width=Math.round(W*dpr);c.height=Math.round(t.h*k*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  paint(x,t,values(t),k,{print:false,paper:c.dataset.demo==='depor'?'#fbfbf8':'#ffe14a',dpmm:8,warn:[]})}}
window.TarjaApp={
  demo(){demoLabels();if(document.fonts)document.fonts.ready.then(()=>Promise.all([700,800].map(w=>document.fonts.load(`${w} 40px "Barlow Condensed"`)))).then(demoLabels).catch(()=>{})},
  async start(s,mode){store=s;
    let d=null;try{d=await store.load()}catch(e){console.error(e);toast('Não consegui carregar os dados salvos. Confira a internet e recarregue.')}
    if(d&&mode==='cloud'){if(d.empresa){$('#empName').textContent=d.empresa.nome;document.title='Tarja — '+d.empresa.nome}else toast('Este usuário ainda não está ligado a uma empresa. Fale com o suporte.')}
    applyData(d);baseline();renderAll();setSync('ok');connPing();
    if(document.fonts)Promise.all([500,600,700,800].map(w=>document.fonts.load(`${w} 40px "Barlow Condensed"`))).then(()=>{renderTpls();drawStage()}).catch(()=>{});
    setInterval(()=>{if(document.visibilityState==='visible'&&conn.state!=='on')connPing()},30000)},
  flush
};
}
