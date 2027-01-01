
/* ── ler boleto, conta ou fatura (tudo no aparelho) ── */
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const TESS='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const carregado={};
function script(src){if(carregado[src])return carregado[src];
  return carregado[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete carregado[src];no(new Error('script'))};document.head.appendChild(s)})}
async function pdfLib(){await script(PDFJS+'pdf.min.js');await script(PDFJS+'pdf.worker.min.js');return window.pdfjsLib}

/* senha da fatura: pedida na hora, nunca guardada */
function pedirSenha(msg){return new Promise(r=>{
  $('#dlg-p').innerHTML=esc(msg)+'<input class="inp" id="dlg-pw" type="password" autocomplete="off" style="margin-top:12px" aria-label="Senha do PDF">';
  $('#dlg-y').textContent='Abrir';$('#dlg').classList.add('on');setTimeout(()=>{const i=$('#dlg-pw');if(i)i.focus()},50);
  dlgRes=v=>{const i=$('#dlg-pw');const s=v&&i?i.value:null;if(i)i.value='';r(s)}})}

async function textoPdf(buf){
  const lib=await pdfLib();
  const task=lib.getDocument({data:buf,isEvalSupported:false});
  let tentativas=0;
  task.onPassword=async(upd,motivo)=>{tentativas++;if(tentativas>3){task.destroy();return}
    const s=await pedirSenha(motivo===2||tentativas>1?'Senha errada. Digite de novo a senha do PDF.':'Este PDF tem senha. Digite a senha para o Contaê! ler aqui no aparelho; ela não fica guardada.');
    if(s==null){task.destroy();return}upd(s)};
  const doc=await task.promise,linhas=[];
  for(let p=1;p<=Math.min(doc.numPages,30);p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),rows={};
    for(const it of tc.items){if(!it.str||!it.str.trim())continue;const y=Math.round(it.transform[5]/3);(rows[y]=rows[y]||[]).push({x:it.transform[4],s:it.str})}
    for(const y of Object.keys(rows).map(Number).sort((a,b)=>b-a))linhas.push(rows[y].sort((a,b)=>a.x-b.x).map(o=>o.s).join(' ').replace(/\s+/g,' ').trim())}
  doc.destroy();return linhas;
}
async function codigoImagem(file){
  if(!('BarcodeDetector' in window))return '';
  try{const fs=await BarcodeDetector.getSupportedFormats();if(!fs.includes('itf'))return '';
    const bmp=await createImageBitmap(file),r=await new BarcodeDetector({formats:['itf']}).detect(bmp);
    for(const c of r){const d=(c.rawValue||'').replace(/\D/g,'');if(d.length===44)return d}}catch(e){}
  return '';
}
async function textoImagem(file){
  await script(TESS);
  const w=await Tesseract.createWorker('por');
  try{const{data}=await w.recognize(file);return data.text.split('\n').map(s=>s.trim()).filter(Boolean)}finally{w.terminate()}
}

/* ── boleto ── */
const mod10=s=>{let t=0,m=2;for(let i=s.length-1;i>=0;i--){let v=+s[i]*m;if(v>9)v=Math.floor(v/10)+v%10;t+=v;m=m===2?1:2}return(10-t%10)%10};
const mod11b=s=>{let t=0,m=2;for(let i=s.length-1;i>=0;i--){t+=+s[i]*m;m=m===9?2:m+1}const r=11-t%11;return r===0||r>9?1:r};
const mod11a=s=>{let t=0,m=2;for(let i=s.length-1;i>=0;i--){t+=+s[i]*m;m=m===9?2:m+1}const r=t%11;return r===0||r===1?0:11-r};
function barraDe47(l){return l.slice(0,4)+l[32]+l.slice(33,47)+l.slice(4,9)+l.slice(10,20)+l.slice(21,31)}
function ok47(l){if(l.length!==47)return false;if(mod10(l.slice(0,9))!==+l[9]||mod10(l.slice(10,20))!==+l[20]||mod10(l.slice(21,31))!==+l[31])return false;const b=barraDe47(l);return mod11b(b.slice(0,4)+b.slice(5))===+b[4]}
function ok48(l){if(l.length!==48||l[0]!=='8')return false;const f=/[67]/.test(l[2])?mod10:mod11a;for(let i=0;i<4;i++){const b=l.slice(i*12,i*12+11);if(f(b)!==+l[i*12+11])return false}return true}
const barraDe48=l=>[0,1,2,3].map(i=>l.slice(i*12,i*12+11)).join('');
function ok44(b){if(b.length!==44)return false;if(b[0]==='8'){const f=/[67]/.test(b[2])?mod10:mod11a;return f(b.slice(0,3)+b.slice(4))===+b[3]}return mod11b(b.slice(0,4)+b.slice(5))===+b[4]}
function linhaDe44(b){if(b[0]==='8'){const f=/[67]/.test(b[2])?mod10:mod11a;return [0,1,2,3].map(i=>{const p=b.slice(i*11,i*11+11);return p+f(p)}).join('')}
  const c1=b.slice(0,4)+b.slice(19,24),c2=b.slice(24,34),c3=b.slice(34,44);return c1+mod10(c1)+c2+mod10(c2)+c3+mod10(c3)+b[4]+b.slice(5,19)}
const BANCOS={'001':'Banco do Brasil','033':'Santander','077':'Inter','104':'Caixa','237':'Bradesco','260':'Nubank','341':'Itaú','748':'Sicredi','756':'Sicoob','102':'XP','336':'C6','208':'BTG','212':'Original','290':'PagBank','323':'Mercado Pago','380':'PicPay'};
const SEGM={'1':['impostos','Prefeitura'],'2':['consumo','Água'],'3':['consumo','Luz ou gás'],'4':['consumo','Telefone ou internet'],'5':['impostos','Guia do governo'],'6':['outros','Carnê'],'7':['transporte','Multa de trânsito']};
/* lê um código de 44, 47 ou 48 dígitos; devolve valor, vencimento e tipo */
function lerCodigo(d){
  let barra='',linha='';
  if(d.length===47&&ok47(d)){linha=d;barra=barraDe47(d)}
  else if(d.length===48&&ok48(d)){linha=d;barra=barraDe48(d)}
  else if(d.length===44&&ok44(d)){barra=d;linha=linhaDe44(d)}
  else return null;
  if(barra[0]==='8'){const vr=/[6-9]/.test(barra[2])?r2(+barra.slice(4,15)/100):0,sg=SEGM[barra[1]]||['outros','Conta'];
    return{tipo:'conta',linha,valor:vr,venc:'',cat:sg[0],nome:sg[1]}}
  const fat=+barra.slice(5,9),vr=r2(+barra.slice(9,19)/100);let venc='';
  if(fat>=1000){const t=Date.UTC(2025,1,22)+(fat-1000)*864e5,dt=new Date(t);venc=dt.toISOString().slice(0,10);
    const old=new Date(Date.UTC(1997,9,7)+fat*864e5).toISOString().slice(0,10);if(old>=addMes(mesDe(hojeStr()),-3)+'-01'&&old<venc)venc=old}
  return{tipo:'boleto',linha,valor:vr,venc,cat:'',nome:BANCOS[barra.slice(0,3)]?'Boleto '+BANCOS[barra.slice(0,3)]:'Boleto'};
}
function achaCodigo(linhas){
  const txt=linhas.join(' \n ');const runs=txt.match(/\d[\d .\-\n]{38,90}\d/g)||[];
  for(const r of runs){const d=r.replace(/\D/g,'');for(const n of[47,48,44])for(let i=0;i+n<=d.length;i++){const c=lerCodigo(d.slice(i,i+n));if(c)return c}}
  return null;
}
const dataBr=s=>{const m=String(s).match(/(\d{2})\/(\d{2})\/(\d{2,4})/);if(!m)return'';let y=+m[3];if(y<100)y+=2000;const v=y+'-'+m[2]+'-'+m[1];return okData(v)?v:''};
const valorBr=s=>{const m=String(s).match(/(\d{1,3}(?:\.\d{3})*,\d{2})/);return m?parseValor(m[1]):0};
const EMPRESAS=[[/cemig/i,'Conta de luz (Cemig)','consumo'],[/copasa/i,'Conta de água (Copasa)','consumo'],[/sabesp/i,'Conta de água','consumo'],[/enel|light |energisa|neoenergia|coelba|cpfl/i,'Conta de luz','consumo'],[/gasmig|comg[aá]s/i,'Conta de gás','consumo'],[/vivo|claro|tim |oi |algar|net servi/i,'Internet e celular','consumo'],[/unimed|amil|bradesco sa[uú]de|sulam[eé]rica|hapvida/i,'Plano de saúde','saude'],[/condom[ií]nio/i,'Condomínio','moradia'],[/iptu/i,'IPTU','impostos'],[/ipva|detran/i,'IPVA ou Detran','transporte'],[/simples nacional|\bdas\b/i,'DAS do Simples','impostos'],[/\binss\b|gps/i,'INSS','impostos'],[/receita federal|darf/i,'DARF','impostos'],[/crm|conselho regional/i,'Anuidade do conselho','impostos'],[/escola|col[eé]gio|faculdade|curso/i,'Mensalidade','educacao']];
function lerConta(linhas){
  const c=achaCodigo(linhas),txt=linhas.join('\n'),r={valor:0,venc:'',cod:'',desc:'',cat:''};
  if(c){r.cod=c.linha;r.valor=c.valor;r.venc=c.venc;r.cat=c.cat;r.desc=c.nome}
  if(!r.venc){const m=txt.match(/venc(?:imento|e em)?[^\d\n]{0,25}(\d{2}\/\d{2}\/\d{2,4})/i);if(m)r.venc=dataBr(m[1])}
  if(!r.valor){const m=txt.match(/(?:valor (?:do documento|cobrado|a pagar|total)|total a pagar|valor)[^\d\n]{0,25}(\d{1,3}(?:\.\d{3})*,\d{2})/i);if(m)r.valor=parseValor(m[1])}
  for(const[re,n,ct]of EMPRESAS)if(re.test(txt)){r.desc=n;r.cat=ct;break}
  if(!r.desc||/^Boleto|^Conta$/.test(r.desc)){const m=txt.match(/(?:benefici[aá]rio|cedente|favorecido)\s*:?\s*([^\n\d]{4,60})/i);if(m)r.desc=(r.desc&&r.desc!=='Boleto'?r.desc+' · ':'')+m[1].trim().replace(/\s+(cnpj|cpf).*$/i,'').slice(0,50)}
  if(!r.cat){for(const[id,re]of KW)if(re.test(norm(r.desc+' '+txt.slice(0,400)))){r.cat=id;break}}
  return r;
}

/* ── fatura do cartão ── */
const MES3={jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12};
const PULA=/pagamento|pgto|saldo|total|limite|encargo|juros do rot|cr[eé]dito rotativo|anuidade diferida|fatura anterior|valor m[ií]nimo|parcelamento de fatura/i;
function ehFatura(linhas){const t=linhas.join(' '),n=lerCompras(linhas).length;return(/fatura|cart[aã]o de cr[eé]dito|limite dispon/i.test(t)&&n>=3)||n>=6}
function lerCompras(linhas){
  const out=[];
  for(const l of linhas){
    const m=l.match(/^(\d{1,2})[\/ ](\d{2}|[A-Za-zçÇ]{3})\.?\s+(.+?)\s+(-\s?)?(?:R\$\s?)?(-?\d{1,3}(?:\.\d{3})*,\d{2})(\s?-)?$/);
    if(!m)continue;
    const dia=+m[1],mes=/^\d+$/.test(m[2])?+m[2]:MES3[norm(m[2]).slice(0,3)];if(!mes||dia<1||dia>31||mes>12)continue;
    let desc=m[3].trim(),parc='';
    const p=desc.match(/\s*(?:parcela\s*)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\s*$/i);if(p&&+p[1]>=1&&+p[2]>=+p[1]&&+p[2]>1){parc=+p[1]+'/'+(+p[2]);desc=desc.slice(0,p.index).trim()}
    const neg=!!(m[4]||m[6]||/^-/.test(m[5]));const v=parseValor(m[5].replace('-',''));
    if(!(v>0)||!desc)continue;
    out.push({dia,mes,desc:desc.replace(/\s+/g,' ').slice(0,70),valor:v,parc,neg,pula:neg||PULA.test(desc)});
  }
  return out;
}
function lerFatura(linhas){
  const txt=linhas.join('\n'),r={cartao:'',venc:'',total:0,compras:lerCompras(linhas)};
  const b=txt.match(/nubank|xp investimentos|\bxp\b|bradesco|ita[uú]|banco inter|\binter\b|santander|caixa|c6 bank|btg|sicoob|sicredi|banco do brasil|mercado pago|picpay/i);if(b)r.cartao=cap(b[0].toLowerCase().replace('xp investimentos','xp'));
  const v=txt.match(/venc(?:imento|e em)?[^\d\n]{0,30}(\d{2}\/\d{2}\/\d{2,4})/i);if(v)r.venc=dataBr(v[1]);
  if(!r.venc){const v2=txt.match(/venc(?:imento|e em)?[^\d\n]{0,30}(\d{1,2})\s+(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?\s+(\d{4})/i);if(v2)r.venc=v2[3]+'-'+pad(MES3[v2[2].toLowerCase()])+'-'+pad(+v2[1])}
  const t=txt.match(/(?:total (?:da fatura|a pagar|desta fatura)|valor (?:total|da fatura))[^\d\n]{0,30}(\d{1,3}(?:\.\d{3})*,\d{2})/i);if(t)r.total=parseValor(t[1]);
  const cb=achaCodigo(linhas);if(cb){if(!r.total)r.total=cb.valor;if(!r.venc&&cb.venc)r.venc=cb.venc}
  return r;
}
const hashId=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)};
function catDe(desc){const n=norm(desc);for(const[id,re]of KW)if(re.test(n))return id;return 'outros'}

let FAT=null;
function idsFat(f,m){return idsUnicos(f.compras.map(c=>[f.cartao,m,c.dia,c.mes,c.desc,c.valor,c.parc].join('|')),'fx-')}
function mostrarFatura(f){
  FAT=f;const m=f.venc?mesDe(f.venc):UI.mes;
  const ja=f.venc&&Object.values(S.contas).some(c=>c.cat==='cartao'&&mesDe(c.venc)===m&&Math.abs((+c.valor||0)-f.total)<1);
  const usa=f.compras.filter(c=>!c.pula),soma0=r2(usa.reduce((s,c)=>s+c.valor,0));
  const lin=f.compras.map((c,i)=>'<label class="row" style="cursor:pointer"><input type="checkbox" data-fi="'+i+'"'+(c.pula?'':' checked')+' style="width:20px;height:20px;accent-color:var(--acc);flex:none">'+tile(catDe(c.desc))+'<span class="rm"><b>'+esc(c.desc)+'</b><small>'+pad(c.dia)+'/'+pad(c.mes)+(c.parc?' · parcela '+esc(c.parc):'')+(c.neg?' · crédito ou estorno':'')+'</small></span><span class="rv"><span class="money">'+(c.neg?'− ':'')+brl(c.valor)+'</span></span></label>').join('');
  abrirFolha('Fatura '+(f.cartao||'do cartão'),
   '<div class="kv"><span>Vencimento</span><b>'+(f.venc?esc(fmtD(f.venc)+'/'+f.venc.slice(0,4)):'não achei')+'</b></div>'+
   '<div class="kv"><span>Total da fatura</span><b class="money">'+(f.total?brl(f.total):'não achei')+'</b></div>'+
   '<div class="kv"><span>Compras marcadas</span><b class="money" id="fat-soma">'+brl(soma0)+'</b></div>'+
   (f.venc?'':'<div class="fld" style="margin-top:12px"><label for="fat-venc">Vencimento da fatura</label><input class="inp" id="fat-venc" type="date" value="'+esc(f.vencSug||UI.mes+'-10')+'"></div>')+
   '<div class="fld" style="margin-top:12px"><span class="fl">De quem é o cartão</span>'+radio('tit',titOpts(),'casa')+'</div>'+
   (f.total?'<label class="ck"><input type="checkbox" id="fat-conta"'+(ja?'':' checked')+'> Lançar a fatura de <span class="money">'+brl(f.total)+'</span> como conta a pagar'+(ja?' (já existe uma parecida neste mês)':'')+'</label>':'')+
   '<p class="hint" style="margin:0 0 6px">Confira e desmarque o que não quiser. As compras entram como "na fatura" e não somam duas vezes. Ler de novo a mesma fatura não duplica.</p>'+
   '<div class="btns" style="justify-content:flex-start;margin:8px 0"><button type="button" class="btn sm" data-act="fat-todas">Marcar todas</button><button type="button" class="btn sm" data-act="fat-nenhuma">Desmarcar todas</button></div>'+
   '<div class="rows">'+lin+'</div>'+
   '<div class="acts"><button type="submit" class="btn prim">Gravar '+plural(usa.length,'compra','compras')+'</button></div>',gravarFatura);
}
function somaFat(){if(!FAT)return;let s=0,n=0;for(const b of document.querySelectorAll('#sh-f [data-fi]'))if(b.checked){const c=FAT.compras[+b.dataset.fi];s+=c.neg?-c.valor:c.valor;n++}
  const e=$('#fat-soma');if(e)e.textContent=brl(r2(s));const sb=$('#sh-f button[type=submit]');if(sb)sb.textContent='Gravar '+plural(n,'compra','compras')}
async function gravarFatura(){
  const f=FAT;if(!f)return;const venc=f.venc||(okData(fv('fat-venc'))?fv('fat-venc'):'');if(!venc){toast('Escolha o vencimento da fatura');return}
  const tit=rv('tit')||'casa',m=mesDe(venc),sel=[...document.querySelectorAll('#sh-f [data-fi]')].filter(b=>b.checked).map(b=>f.compras[+b.dataset.fi]).filter(c=>!c.neg);
  const conta=$('#fat-conta')&&$('#fat-conta').checked;
  fecharFolha();const criados=[];
  const ids=idsFat(f,m);
  for(const c of sel){const id=ids[f.compras.indexOf(c)];
    const o={id,desc:c.desc,valor:c.valor,venc:m+'-'+pad(Math.min(c.dia,diasNoMes(m))),cat:catDe(c.desc),titular:tit,forma:'cartao',status:'pendente',obs:'Compra em '+pad(c.dia)+'/'+pad(c.mes)+(f.cartao?' · cartão '+f.cartao:'')};
    if(c.parc)o.parcela=c.parc;
    await gravar('contas',o);criados.push(id)}
  if(conta&&f.total){const id='fxt-'+hashId([f.cartao,m,f.total].join('|'));await gravar('contas',{id,desc:'Fatura '+(f.cartao||'do cartão'),valor:f.total,venc,cat:'cartao',titular:tit,forma:'debito',status:'pendente'});criados.push(id)}
  FAT=null;if(m!==UI.mes){UI.mes=m}irView('mes');
  toast(plural(sel.length,'compra gravada','compras gravadas')+(conta?' e a fatura':''),async()=>{for(const id of criados)await apagar('contas',id)});
}

async function lerArquivo(file){
  if(!file)return;if(S.ro)return;
  if(file.size>15*1024*1024){toast('Arquivo grande demais (máximo 15 MB)');return}
  const pdf=/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name),csv=/csv|comma-separated/i.test(file.type)||/\.(csv|txt)$/i.test(file.name);
  fecharLancar(false);abrirFolha('Lendo o arquivo','<div class="skel">Lendo '+esc(file.name||'o arquivo')+' aqui no aparelho…</div>');
  try{
    if(csv){await lerCsvArq(file);return}
    let linhas=[],cod='';
    if(pdf){linhas=await textoPdf(await file.arrayBuffer())}
    else{cod=await codigoImagem(file);if(!cod){$('#sh-f').innerHTML='<div class="skel">Lendo o texto da imagem. Na primeira vez pode levar até um minuto…</div>';linhas=await textoImagem(file)}}
    if(!cod&&linhas.length&&ehFatura(linhas)){mostrarFatura(lerFatura(linhas));return}
    const r=cod?(()=>{const c=lerCodigo(cod);return{cod:c.linha,valor:c.valor,venc:c.venc,cat:c.cat,desc:c.nome}})():lerConta(linhas);
    if(!r.valor&&!r.cod&&!r.venc){fecharFolha();toast(pdf&&!linhas.length?'Este PDF não tem texto (pode ser uma foto). Tente mandar uma foto nítida.':'Não achei código, valor nem vencimento. Lance pelo formulário.');return}
    fecharFolha();
    abrirConta(null,{desc:r.desc||'Conta',valor:r.valor||0,venc:r.venc||(UI.mes===mesDe(hojeStr())?hojeStr():UI.mes+'-10'),cat:r.cat||'outros',titular:r.cat==='clinica'?'pj':'casa',forma:'boleto',status:'pendente',cod:r.cod||''});
    toast(r.cod?'Código lido. Confira e salve.':'Li o que deu. Confira e salve.');
  }catch(e){
    console.warn(e);fecharFolha();
    toast(/script/.test(e&&e.message||'')?'Sem internet para carregar o leitor agora. Tente de novo.':/password/i.test(e&&e.name||'')?'Sem a senha não dá para ler este PDF.':'Não deu para ler este arquivo. Tente outro ou lance pelo formulário.');
  }
}

/* ── CSV (fatura ou extrato exportado pelo banco) ── */
function textoArq(buf){const u=new Uint8Array(buf);let t=new TextDecoder('utf-8').decode(u);if(t.includes('\uFFFD'))try{t=new TextDecoder('windows-1252').decode(u)}catch(e){}return t.replace(/^\uFEFF/,'')}
function linhasCsv(t){
  const ls=t.split(/\r?\n/).filter(l=>l.trim());if(!ls.length)return[];
  const amostra=ls.slice(0,15).join('\n'),conta=c=>amostra.split(c).length;
  const sep=[';','\t',','].sort((a,b)=>conta(b)-conta(a))[0];
  const rows=[];let cel='',row=[],q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){cel+='"';i++}else q=false}else cel+=ch;continue}
    if(ch==='"')q=true;else if(ch===sep){row.push(cel.trim());cel=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cel.trim());cel='';if(row.some(x=>x))rows.push(row);row=[]}
    else cel+=ch}
  row.push(cel.trim());if(row.some(x=>x))rows.push(row);
  return rows;
}
function numCsv(s){
  s=String(s||'').trim();if(!s)return NaN;let neg=false;
  if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1)}
  if(/-\s*$/.test(s)||/^\s*-/.test(s)||/^R\$\s*-/.test(s))neg=true;
  if(/\bD\s*$/.test(s))neg=true;
  s=s.replace(/[^\d.,]/g,'');if(!/\d/.test(s))return NaN;
  const c=s.lastIndexOf(','),p=s.lastIndexOf('.');
  if(c>-1&&p>-1)s=c>p?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  else if(c>-1)s=s.replace(/\./g,'').replace(',','.');
  else if(p>-1&&!/\.\d{1,2}$/.test(s))s=s.replace(/\./g,'');
  const v=parseFloat(s);return isFinite(v)?r2(neg?-v:v):NaN;
}
function dataCsv(s){
  s=String(s||'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return okData(m[1]+'-'+m[2]+'-'+m[3])?m[1]+'-'+m[2]+'-'+m[3]:'';
  m=s.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);if(!m)return'';
  let y=m[3]?+m[3]:+hojeStr().slice(0,4);if(y<100)y+=2000;if(!m[3]&&dDiff(hojeStr(),y+'-'+pad(+m[2])+'-'+pad(+m[1]))>180)y--;const v=y+'-'+pad(+m[2])+'-'+pad(+m[1]);return okData(v)?v:'';
}
const CSVCOL={data:/^(data|date|dt)\b|data (da )?(compra|lan[cç]amento|transa[cç][aã]o|mov)/,desc:/descri|hist[oó]rico|lan[cç]amento|estabelecimento|title|titulo|memo|detalhe|nome|loja|benefici/,valor:/valor|amount|value|quantia|montante/,parc:/parcela|installment|presta/,tipo:/^(tipo|d\/c|c\/d|natureza|cr[eé]dito\/d[eé]bito)$/,saldo:/saldo|balance/};
function lerCsv(t,nome){
  const rows=linhasCsv(t);if(rows.length<2)return null;
  let hi=-1,col={};
  for(let i=0;i<Math.min(rows.length,15);i++){const c={descs:[]};rows[i].forEach((h,j)=>{const n=norm(h).trim();if(!n)return;if(CSVCOL.desc.test(n)&&!CSVCOL.valor.test(n)&&!CSVCOL.data.test(n)){c.descs.push(j);if(c.desc===undefined)c.desc=j;return}for(const k in CSVCOL)if(k!=='desc'&&c[k]===undefined&&CSVCOL[k].test(n)){c[k]=j;break}});
    if(c.data!==undefined&&c.valor!==undefined){hi=i;col=c;break}}
  const corpo=hi>-1?rows.slice(hi+1):rows;
  if(hi<0){const r=corpo.find(r=>r.some(x=>dataCsv(x)));if(!r)return null;
    col.data=r.findIndex(x=>dataCsv(x));
    const nums=r.map((x,j)=>j!==col.data&&/\d/.test(x)&&!isNaN(numCsv(x))&&!/[a-z]{3}/i.test(x.replace(/R\$/,''))?j:-1).filter(j=>j>-1);if(!nums.length)return null;col.valor=nums[0];
    let best=-1,bl=0;r.forEach((x,j)=>{if(j!==col.data&&j!==col.valor&&x.length>bl&&/[a-z]/i.test(x)){best=j;bl=x.length}});col.desc=best}
  if(col.desc===undefined||col.desc<0){const r=corpo[0]||[];let best=-1,bl=0;r.forEach((x,j)=>{if(j!==col.data&&j!==col.valor&&j!==col.saldo&&x.length>bl&&/[a-z]/i.test(x)){best=j;bl=x.length}});col.desc=best}
  const itens=[];
  for(const r of corpo){const d=dataCsv(r[col.data]);let v=numCsv(r[col.valor]);if(!d||isNaN(v)||!v)continue;
    if(col.tipo!==undefined){const tp=norm(r[col.tipo]);if(/^d|debito|saida/.test(tp))v=-Math.abs(v);else if(/^c|credito|entrada/.test(tp))v=Math.abs(v)}
    const partes=(col.descs&&col.descs.length?col.descs:[col.desc]).filter(j=>j>-1).map(j=>String(r[j]||'').trim()).filter(Boolean);
    let desc=[...new Set(partes)].join(' · '),parc='';
    const pc=col.parc!==undefined?String(r[col.parc]||'').match(/(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i):null;
    if(pc&&+pc[2]>1&&+pc[1]<=+pc[2])parc=+pc[1]+'/'+(+pc[2]);
    const p=desc.match(/\s*-?\s*(?:parcela\s*)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\s*$/i);if(p&&+p[2]>1&&+p[1]>=1&&+p[1]<=+p[2]){if(!parc)parc=+p[1]+'/'+(+p[2]);desc=desc.slice(0,p.index).trim()}
    desc=desc.replace(/\s+/g,' ').trim().slice(0,70)||'Lançamento';
    itens.push({data:d,dia:+d.slice(8),mes:+d.slice(5,7),desc,v,parc})}
  if(!itens.length)return null;
  const n=norm((nome||'')+' '+(rows[hi]||[]).join(' '));
  const negs=itens.filter(i=>i.v<0).length;
  const extrato=/extrato|conta corrente|saldo|identificador|statement/.test(n)?true:/fatura|cartao|card|invoice/.test(n)?false:negs>itens.length/2;
  return{extrato,itens};
}
function faturaDeCsv(r,nome){
  const compras=r.itens.map(i=>{const neg=i.v<0,desc=i.desc;return{dia:i.dia,mes:i.mes,data:i.data,desc,valor:Math.abs(i.v),parc:i.parc,neg,pula:neg||PULA.test(desc)}});
  const ult=r.itens.map(i=>i.data).sort().pop()||hojeStr();
  const b=norm(nome||'').match(/nubank|\bxp\b|bradesco|itau|inter|santander|caixa|c6|btg|sicoob|sicredi|mercado ?pago|picpay|bb\b/);
  return{cartao:b?cap(b[0]):'',venc:'',vencSug:addMes(mesDe(ult),1)+'-10',total:0,compras};
}
const PULAX=/pagamento (de )?fatura|fatura (do )?cart|pgto fatura|aplica[cç][aã]o|resgate|transf(er[eê]ncia)? entre contas|mesma titularidade|saldo/i;
let EXT=null;
function mostrarExtrato(itens){
  const ids=idsUnicos(itens.map(i=>['x',i.data,i.desc,i.v].join('|')),'cx-');
  const usadas=new Set(),jaExt=new Set(Object.values(S.contas).map(c=>c.ext).filter(Boolean));
  EXT=itens.map((i,k)=>{const o={...i,id:ids[k],ja:!!S.contas[ids[k]]||jaExt.has(ids[k]),pula:PULAX.test(i.desc)};
    if(!o.ja&&i.v<0)o.baixa=casarPendente(i,usadas);if(o.baixa)usadas.add(o.baixa.id);return o});
  const lin=EXT.map((i,k)=>{const ent=i.v>0,c=ent?catEnt(i.desc):catDe(i.desc);
    return '<label class="row" style="cursor:pointer"><input type="checkbox" data-xi="'+k+'"'+(i.ja||i.pula?'':' checked')+' style="width:20px;height:20px;accent-color:var(--acc);flex:none">'+tile(c)+'<span class="rm"><b>'+esc(i.desc)+'</b><small>'+fmtD(i.data)+' · '+(ent?'entrada':'saída')+(i.ja?' · já lançada':'')+(i.baixa?' · marca como paga: '+esc(i.baixa.desc):'')+'</small></span><span class="rv"><span class="money">'+(ent?'+ ':'− ')+brl(Math.abs(i.v))+'</span></span></label>'}).join('');
  abrirFolha('Extrato da conta',
   '<div class="kv"><span>Lançamentos no arquivo</span><b>'+EXT.length+'</b></div>'+
   '<div class="kv"><span>Marcados</span><b id="ext-n"></b></div>'+
   '<div class="fld" style="margin-top:12px"><span class="fl">De quem é a conta do banco</span>'+radio('dono',[['p1',cfg().p1],['p2',cfg().p2],['pj',cfg().pj]],UI.me)+'</div>'+
   '<div class="fld"><span class="fl">As saídas são de</span>'+radio('tit',titOpts(),'casa')+'</div>'+
   '<p class="hint" style="margin:0 0 6px">Saídas entram como contas pagas e entradas como recebidas, na data do extrato. Pagamento de fatura, aplicação e resgate vêm desmarcados para não contar duas vezes. Ler de novo o mesmo arquivo não duplica.</p>'+
   '<div class="btns" style="justify-content:flex-start;margin:8px 0"><button type="button" class="btn sm" data-act="ext-todas">Marcar todas</button><button type="button" class="btn sm" data-act="ext-nenhuma">Desmarcar todas</button></div>'+
   '<div class="rows">'+lin+'</div>'+
   '<div class="acts"><button type="submit" class="btn prim">Gravar</button></div>',gravarExtrato);
  somaExt();
}
function catEnt(desc){const n=norm(desc);if(/salario|folha|pagto sal/.test(n))return'salario';if(/plantao|upa|hospital|felicio/.test(n))return'plantao';if(/santhe|clinica/.test(n))return'clinicaE';if(/rendimento|juros|dividendo|cdb/.test(n))return'rendimento';return'outrosE'}
function somaExt(){if(!EXT)return;let ent=0,sai=0,n=0;for(const b of document.querySelectorAll('#sh-f [data-xi]'))if(b.checked){const i=EXT[+b.dataset.xi];if(i.v>0)ent+=i.v;else sai-=i.v;n++}
  const e=$('#ext-n');if(e)e.innerHTML=n+' · <span class="money">+ '+brl(r2(ent))+'</span> · <span class="money">− '+brl(r2(sai))+'</span>';
  const sb=$('#sh-f button[type=submit]');if(sb)sb.textContent='Gravar '+plural(n,'lançamento','lançamentos')}
async function gravarExtrato(){
  if(!EXT)return;const dono=rv('dono')||UI.me,tit=rv('tit')||'casa';const sel=[...document.querySelectorAll('#sh-f [data-xi]')].filter(b=>b.checked).map(b=>EXT[+b.dataset.xi]);
  fecharFolha();const criados=[],desfazer=[];let ult='';
  for(const i of sel){const ent=i.v>0,d=norm(i.desc);
    if(i.baixa){const b=acharItem(i.baixa.id);if(b&&b.status!=='pago'){const antes=S.contas[b.id]?JSON.parse(JSON.stringify(S.contas[b.id])):null;await gravar('contas',{...b,ext:i.id,status:'pago',pagoEm:i.data,pagoPor:dono});desfazer.push(antes?()=>gravar('contas',antes):()=>apagar('contas',b.id));if(i.data>ult)ult=i.data;continue}}
    const o={id:i.id,desc:i.desc,valor:Math.abs(i.v),venc:i.data,cat:ent?catEnt(i.desc):catDe(i.desc),titular:ent?dono:tit,forma:/pix/.test(d)?'pix':/boleto/.test(d)?'boleto':/ted|doc|transf/.test(d)?'transf':'debito',status:'pago',pagoEm:i.data,obs:'Do extrato'};
    if(ent)o.tipo='entrada';else o.pagoPor=dono;
    if(i.parc)o.parcela=i.parc;
    await gravar('contas',o);criados.push(i.id);if(i.data>ult)ult=i.data}
  EXT=null;if(ult)UI.mes=mesDe(ult);irView('mes');
  const nb=desfazer.length;
  toast(plural(sel.length-nb,'lançamento gravado','lançamentos gravados')+(nb?' e '+plural(nb,'conta marcada como paga','contas marcadas como pagas'):''),async()=>{for(const id of criados)await apagar('contas',id);for(const fn of desfazer)await fn()});
}
function casarPendente(i,usadas){const v=Math.abs(i.v),t0=Date.parse(i.data);let best=null,bd=99;
  for(const m of [addMes(mesDe(i.data),-1),mesDe(i.data),addMes(mesDe(i.data),1)])for(const c of itensMes(m)){
    if(usadas.has(c.id)||c.status==='pago'||ehEnt(c)||ehAcerto(c)||naFatura(c)||Math.abs((+c.valor||0)-v)>0.01)continue;
    const dd=Math.abs(Date.parse(c.venc)-t0)/864e5;if(dd<=10&&dd<bd){best=c;bd=dd}}
  return best?{id:best.id,desc:best.desc}:null}
function idsUnicos(chaves,pre){const vis={};return chaves.map(k=>{vis[k]=(vis[k]||0)+1;return pre+hashId(vis[k]>1?k+'#'+vis[k]:k)})}
async function lerCsvArq(file){
  const t=textoArq(await file.arrayBuffer()),r=lerCsv(t,file.name);
  if(!r){fecharFolha();toast('Não reconheci as colunas de data e valor neste CSV.');return}
  if(r.extrato)mostrarExtrato(r.itens);else mostrarFatura(faturaDeCsv(r,file.name));
}
