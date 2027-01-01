
function acharItem(id){if(S.contas[id])return S.contas[id];const m=String(id).match(/^f_(.+)_(\d{4}-\d{2})$/);if(m)return itensMes(m[2]).find(c=>c.id===id);return null}

async function alternarPago(id){
  if(S.ro)return;const c=acharItem(id);if(!c||ehAcerto(c)||naFatura(c))return;
  const antes=S.contas[id]?JSON.parse(JSON.stringify(S.contas[id])):null;
  const n={...c};
  if(c.status==='pago'){n.status='pendente';delete n.pagoEm;delete n.pagoPor}
  else{n.status='pago';n.pagoEm=hojeStr();if(!ehEnt(c))n.pagoPor=c.titular==='pj'?'pj':UI.me}
  await gravar('contas',n);
  const nome='"'+(c.desc||'Conta')+'"';
  toast(n.status==='pago'?(ehEnt(c)?nome+' recebida':nome+' paga'):(ehEnt(c)?'Voltou para a receber':'Voltou para a pagar'),async()=>{if(antes)await gravar('contas',antes);else await apagar('contas',id)});
}
function salvarAjuste(t){
  const c0=cfg();
  if(t.id==='a-p1'||t.id==='a-p2'||t.id==='a-pj'){const k=t.id.slice(2),v=t.value.trim();if(!v||v===c0[k])return;c0[k]=v.slice(0,40)}
  else if(t.id==='a-div'){const v=Math.min(100,Math.max(0,Math.round(+t.value||0)));if(v===+c0.divisao)return;c0.divisao=v}
  else if(t.dataset.orc){const k=t.dataset.orc,v=parseValor(t.value);if(k==='meta'){if(v===(+c0.meta||0))return;c0.meta=v}else{if(v===(+c0.orc[k]||0))return;if(v)c0.orc[k]=v;else delete c0.orc[k]}}
  else return;
  gravarCfg(c0);toast('Ajuste salvo');
}

/* ── folhas ── */
let shOnSubmit=null;
function abrirFolha(titulo,html,onSubmit){$('#sh-t').textContent=titulo;$('#sh-f').innerHTML=html;shOnSubmit=onSubmit||null;delete $('#sh-f').dataset.id;delete $('#sh-f').dataset.fixa;$('#scrim').classList.add('on');$('#sheet').classList.add('on');$('#sheet').scrollTop=0}
function fecharFolha(){$('#sheet').classList.remove('on');shOnSubmit=null;if(!$('#sheet-l').classList.contains('on'))$('#scrim').classList.remove('on')}
const radio=(name,opts,val)=>'<div class="segs" data-radio="'+name+'">'+opts.map(([v,n])=>'<button type="button" data-v="'+v+'" class="'+(v===val?'on':'')+'">'+esc(n)+'</button>').join('')+'</div>';
const catPick=(val,t)=>'<div class="catg" data-radio="cat">'+catsDe(t||'s').map(([id,n,c,p])=>'<button type="button" data-v="'+id+'" class="'+(id===val?'on':'')+'" style="--c:'+c+'"><svg viewBox="0 0 24 24"><path d="'+p+'"/></svg>'+esc(n)+'</button>').join('')+'</div>';
const rv=n=>{const b=$('#sh-f [data-radio="'+n+'"] .on');return b?b.dataset.v:''};
const fv=id=>{const e=$('#sh-f #'+id);return e?e.value:''};
const formaSel=val=>'<select class="inp" id="f-forma">'+FORMAS.map(([v,n])=>'<option value="'+v+'"'+(v===val?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
const descList=()=>'<datalist id="dl-desc">'+[...new Set([...Object.values(S.contas),...Object.values(S.fixas)].map(c=>c.desc).filter(Boolean))].slice(0,80).map(d=>'<option value="'+esc(d)+'">').join('')+'</datalist>';
const titOpts=()=>TITS.map(t=>[t,nomeT(t)]);

/* detalhe de uma conta */
function detalhe(id){
  const c=acharItem(id);if(!c)return;
  const e=estado(c),ct=cat(c.cat),ent=ehEnt(c),d=dDiff(hojeStr(),c.venc);
  if(ehAcerto(c)){abrirFolha('Acerto do casal','<div class="det-top"><span class="tl" style="--c:var(--acc)">'+SV.swap.replace('class="i"','')+'</span><h3>'+esc(nomeT(c.de))+' pagou a '+esc(nomeT(c.para))+'</h3><div class="big">'+bigNum(c.valor)+'</div>'+stTag(c,d)+'</div><div class="kv"><span>Data</span><b>'+esc(fmtD(c.venc)+'/'+c.venc.slice(0,4))+'</b></div>'+(c.obs?'<div class="kv"><span>Observação</span><b>'+esc(c.obs)+'</b></div>':'')+(S.ro?'':'<div class="dacts"><button type="button" class="btn danger" data-act="excluir-conta" style="grid-column:1/-1">'+SV.trash+'Apagar acerto</button></div>'));$('#sh-f').dataset.id=c.id;return}
  const linhas=[[ent?'Previsto para':'Vencimento',fmtD(c.venc)+'/'+c.venc.slice(0,4)+(e!=='paga'?(d===0?' · hoje':d===1?' · amanhã':d<0?' · há '+(-d)+' dias':' · em '+d+' dias'):'')],['Categoria',ct.n],[ent?'De quem':'De quem é',nomeT(c.titular)]];
  if(!ent)linhas.push(['Como paga',FORMA[c.forma]||'—']);
  if(c.parcela)linhas.push(['Parcela',c.parcela]);
  if(c.fixaId)linhas.push(['Repete','todo mês'+(c.virtual?' · valor previsto':'')]);
  if(c.status==='pago'){linhas.push([ent?'Recebida em':'Paga em',okData(c.pagoEm)?fmtD(c.pagoEm)+'/'+c.pagoEm.slice(0,4):'—']);if(c.pagoPor)linhas.push(['Quem pagou',nomeT(c.pagoPor)])}
  if(c.obs)linhas.push(['Observação',c.obs]);
  if(c.por)linhas.push(['Último a mexer',nomeT(c.por)]);
  const acts=S.ro?'':'<div class="dacts">'+(naFatura(c)?'':'<button type="button" class="btn prim" data-act="pagar-det">'+(c.status==='pago'?(ent?'Voltar para a receber':'Voltar para a pagar'):SV.check+(ent?'Marcar como recebida':'Marcar como paga'))+'</button>')+
   '<button type="button" class="btn" data-act="editar-det">'+SV.edit+'Editar</button><button type="button" class="btn danger" data-act="excluir-conta">'+SV.trash+(c.fixaId?'Pular o mês':'Excluir')+'</button></div>';
  abrirFolha(ent?'Entrada':'Conta','<div class="det-top">'+tile(c.cat,e==='paga'&&!naFatura(c))+'<h3>'+esc(c.desc||'Sem nome')+'</h3><div class="big">'+(ent?'<span style="color:var(--pg)">+</span>':'')+bigNum(c.valor)+'</div>'+stTag(c,d)+'</div>'+
   linhas.map(([a,b])=>'<div class="kv"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>').join('')+
   (c.pix?'<div class="fl" style="margin-top:14px">Chave Pix</div><div class="codebox" style="margin-top:0"><code>'+esc(c.pix)+'</code><button type="button" class="btn sm" data-act="copiar-pix">'+SV.copy+'Copiar</button></div>':'')+(c.cod?'<div class="fl" style="margin-top:14px">'+rotCod(c.forma,1)+'</div><div class="codebox" style="margin-top:0"><code>'+esc(c.cod)+'</code><button type="button" class="btn sm" data-act="copiar-cod">'+SV.copy+'Copiar</button></div>':'')+acts);
  $('#sh-f').dataset.id=c.id;
}

function abrirConta(id,preset){
  if(S.ro&&!id)return;
  const c=id?acharItem(id):null;if(id&&!c)return;
  const novo=!c,h=hojeStr();
  const def=UI.mes===mesDe(h)?h:UI.mes+'-'+pad(Math.min(10,diasNoMes(UI.mes)));
  const tp=(c&&c.tipo)||(preset&&preset.tipo)||'';
  const ent=tp==='entrada';
  const x=c?{...c}:{desc:'',valor:0,venc:def,cat:ent?'salario':'mercado',titular:ent?UI.me:'casa',forma:'pix',status:'pendente',...(preset||{})};
  if(ent&&CAT[x.cat]&&CAT[x.cat].t!=='e')x.cat='outrosE';
  const pago=x.status==='pago';
  const html=
   '<div class="fld"><label for="f-desc">'+(ent?'Entrada':'Conta')+'</label><input class="inp" id="f-desc" list="dl-desc" maxlength="80" placeholder="'+(ent?'Ex.: Plantão São Benedito':'Ex.: Plano de saúde')+'" value="'+esc(x.desc)+'" autocomplete="off">'+descList()+'</div>'+
   '<div class="row2"><div class="fld"><label for="f-val" id="f-val-l">Valor</label><input class="inp money-in" id="f-val" inputmode="decimal" placeholder="0,00" value="'+esc(valorIn(x.valor))+'"></div>'+
   '<div class="fld"><label for="f-venc">'+(ent?'Cai em':'Vence em')+'</label><input class="inp" id="f-venc" type="date" value="'+esc(x.venc)+'"></div></div>'+
   '<div class="fld"><span class="fl">Categoria</span>'+catPick(x.cat,ent?'e':'s')+'</div>'+
   '<div class="fld"><span class="fl">'+(ent?'De quem é a entrada':'De quem é a conta')+'</span>'+radio('tit',ent?TITS.filter(t=>t!=='casa').map(t=>[t,nomeT(t)]):titOpts(),x.titular)+'</div>'+
   (novo?'<div class="fld"><span class="fl">Repete?</span>'+radio('rep',ent?[['unica','Só esta vez'],['mensal','Todo mês']]:[['unica','Só esta vez'],['mensal','Todo mês'],['parc','Parcelada']],'unica')+'<div id="f-parc-w" hidden style="margin-top:10px"><label class="fl" for="f-parc">Número de parcelas</label><input class="inp" id="f-parc" type="number" inputmode="numeric" min="2" max="60" value="3"></div><p class="hint" id="f-rep-h"></p></div>':'')+
   (ent?'':'<div class="fld"><label for="f-forma">Como paga</label>'+formaSel(x.forma)+'<p class="hint" id="f-fat-h" '+(x.forma==='cartao'?'':'hidden')+'>Compra no cartão fica "na fatura" e não soma de novo no total do mês. Para a fatura em si, use a categoria Fatura do cartão.</p></div>')+
   '<div class="fld"><span class="fl">Situação</span>'+radio('st',ent?[['pendente','A receber'],['pago','Já recebida']]:[['pendente','A pagar'],['pago','Já paga']],pago?'pago':'pendente')+
   '<div id="f-pg" '+(pago?'':'hidden')+' style="margin-top:10px">'+(ent?'':'<span class="fl">Quem pagou</span>'+radio('por',[['p1',cfg().p1],['p2',cfg().p2],['pj',cfg().pj]],x.pagoPor||(x.titular==='pj'?'pj':UI.me)))+'<label class="fl" for="f-pgem" style="margin-top:10px">'+(ent?'Recebida em':'Paga em')+'</label><input class="inp" id="f-pgem" type="date" value="'+esc(x.pagoEm||h)+'"></div></div>'+
   (ent?'':'<div class="fld" id="f-pix-w" '+(x.forma==='pix'?'':'hidden')+'><label for="f-pix">Chave Pix de quem recebe</label><input class="inp" id="f-pix" maxlength="140" placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" value="'+esc(x.pix||'')+'" autocomplete="off"><p class="hint">Fica anotada na conta, com botão de copiar na hora de transferir.</p></div>')+
   (ent?'':'<div class="fld" id="f-cod-w"><label for="f-cod" id="f-cod-l">'+rotCod(x.forma)+'</label><input class="inp" id="f-cod" maxlength="400" inputmode="text" placeholder="Cole aqui a linha digitável ou o Pix copia e cola" value="'+esc(x.cod||'')+'" autocomplete="off"><p class="hint" id="f-cod-h">'+dicaCod(x.cod)+'</p></div>')+
   '<div class="fld"><label for="f-obs">Observação</label><textarea class="inp" id="f-obs" maxlength="300" placeholder="Nº do contrato, lembrete…">'+esc(x.obs||'')+'</textarea></div>'+
   (x.fixaId&&S.fixas[x.fixaId]?'<label class="ck"><input type="checkbox" id="f-upf"> Usar este valor nos próximos meses</label>':'')+
   (x.grupo&&!novo?'<label class="ck"><input type="checkbox" id="f-upg"> Aplicar nome, valor e categoria às próximas parcelas</label>':'')+
   (S.ro?'':'<div class="acts"><button type="submit" class="btn prim">Salvar</button></div>');
  abrirFolha(novo?(ent?'Nova entrada':'Nova conta'):(x.virtual?(ent?'Entrada fixa deste mês':'Conta fixa deste mês'):(ent?'Editar entrada':'Editar conta')),html,()=>salvarConta(x,novo,tp));
  $('#sh-f').dataset.id=x.id||'';
}
function repHint(){const r=rv('rep'),w=$('#f-parc-w'),hh=$('#f-rep-h');if(!w)return;w.hidden=r!=='parc';$('#f-val-l').textContent=r==='parc'?'Valor de cada parcela':'Valor';hh.textContent=r==='mensal'?'Vira fixa: aparece sozinha nos próximos meses com este valor.':r==='parc'?'Cria uma conta por mês, a partir da data escolhida.':''}

async function salvarConta(x,novo,tp){
  const ent=tp==='entrada';
  const desc=fv('f-desc').trim(),valor=parseValor(fv('f-val')),venc=fv('f-venc');
  if(!desc){toast('Dê um nome');$('#f-desc').focus();return}
  if(!(valor>0)){toast('Coloque o valor');$('#f-val').focus();return}
  if(!okData(venc)){toast('Escolha a data');return}
  const st=rv('st'),base={desc,valor,venc,cat:rv('cat')||(ent?'outrosE':'outros'),titular:rv('tit')||(ent?UI.me:'casa'),forma:ent?'transf':(fv('f-forma')||'pix'),obs:fv('f-obs').trim(),cod:fv('f-cod').trim(),pix:fv('f-pix').trim(),status:st==='pago'?'pago':'pendente'};
  if(ent)base.tipo='entrada';
  if(base.status==='pago'){if(!ent)base.pagoPor=rv('por')||UI.me;base.pagoEm=okData(fv('f-pgem'))?fv('f-pgem'):hojeStr()}
  if(!base.obs)delete base.obs;if(!base.cod)delete base.cod;if(!base.pix||base.forma!=='pix')delete base.pix;
  const upf=!!($('#f-upf')&&$('#f-upf').checked),upg=!!($('#f-upg')&&$('#f-upg').checked);
  fecharFolha();
  if(novo){
    const rep=rv('rep');
    if(rep==='mensal'){const fid=uid(),m=mesDe(venc);const f={id:fid,desc,valor,dia:+venc.slice(8),cat:base.cat,titular:base.titular,forma:base.forma,ativa:true,desde:m};if(base.pix)f.pix=base.pix;if(ent)f.tipo='entrada';await gravar('fixas',f);
      if(base.status==='pago'||base.obs||base.cod)await gravar('contas',{...base,id:'f_'+fid+'_'+m,fixaId:fid,mes:m});toast(ent?'Entrada fixa criada':'Conta fixa criada');}
    else if(rep==='parc'){const n=Math.min(60,Math.max(2,Math.round(+fv('f-parc')||2))),g=uid(),m0=mesDe(venc),dia=+venc.slice(8);
      for(let i=1;i<=n;i++){const mi=addMes(m0,i-1),o={...base,id:g+'-'+i,grupo:g,parcela:i+'/'+n,venc:mi+'-'+pad(Math.min(dia,diasNoMes(mi)))};if(i>1){o.status='pendente';delete o.pagoPor;delete o.pagoEm}await gravar('contas',o)}
      toast(n+' parcelas criadas')}
    else{await gravar('contas',{...base,id:uid()});toast(ent?'Entrada lançada':'Conta lançada')}
    if(mesDe(venc)!==UI.mes){UI.mes=mesDe(venc);render()}
  }else{
    const o={...x,...base};delete o.virtual;if(base.status!=='pago'){delete o.pagoPor;delete o.pagoEm}if(!base.obs)delete o.obs;if(!base.cod)delete o.cod;if(!base.pix)delete o.pix;
    if(x.fixaId&&!o.mes)o.mes=x.mes||mesDe(x.venc);
    await gravar('contas',o);
    if(upf&&x.fixaId&&S.fixas[x.fixaId])await gravar('fixas',{...S.fixas[x.fixaId],valor});
    if(upg&&x.grupo){for(const p of Object.values(S.contas))if(p.grupo===x.grupo&&p.id!==x.id&&p.venc>x.venc&&p.status!=='pago')await gravar('contas',{...p,desc,valor,cat:base.cat,titular:base.titular,forma:base.forma})}
    toast('Salvo');
  }
}
async function excluirConta(id){
  const c=acharItem(id);if(!c)return;
  if(c.fixaId){if(!await ask('Tirar "'+c.desc+'" de '+nomeMes(mesDe(c.venc))+'? A fixa continua nos outros meses.','Pular'))return;
    fecharFolha();const n={...c,pulada:true};delete n.virtual;await gravar('contas',n);toast('Pulada neste mês',async()=>{const v={...n};delete v.pulada;await gravar('contas',v)});return}
  if(c.grupo){const prox=Object.values(S.contas).filter(p=>p.grupo===c.grupo&&p.venc>=c.venc);
    if(prox.length>1){const r=await ask3('"'+c.desc+'" tem '+prox.length+' parcelas a partir desta. O que apagar?','Esta e as próximas','Só esta');if(!r)return;
      fecharFolha();const lista=r===1?prox:[c],antes=lista.map(p=>JSON.parse(JSON.stringify(p)));for(const p of lista)await apagar('contas',p.id);
      toast(plural(lista.length,'parcela apagada','parcelas apagadas'),async()=>{for(const p of antes)await gravar('contas',p)});return}}
  if(!await ask('Excluir "'+(c.desc||'acerto')+'"?','Excluir'))return;
  fecharFolha();const antes=JSON.parse(JSON.stringify(c));await apagar('contas',id);toast('Excluído',()=>gravar('contas',antes));
}

function abrirFixa(id,tp){
  if(S.ro&&!id)return;
  const f=id?S.fixas[id]:null;const novo=!f;
  const ent=(f?f.tipo:tp)==='entrada';
  const x=f?{...f}:{desc:'',valor:0,dia:ent?5:10,cat:ent?'salario':'moradia',titular:ent?UI.me:'casa',forma:ent?'transf':'boleto',ativa:true,desde:UI.mes,...(ent?{tipo:'entrada'}:{})};
  const html='<div class="fld"><label for="f-desc">'+(ent?'Entrada':'Conta')+'</label><input class="inp" id="f-desc" maxlength="80" placeholder="'+(ent?'Ex.: Salário':'Ex.: Condomínio')+'" value="'+esc(x.desc)+'"></div>'+
   '<div class="row2"><div class="fld"><label for="f-val">Valor previsto</label><input class="inp money-in" id="f-val" inputmode="decimal" placeholder="0,00" value="'+esc(valorIn(x.valor))+'"></div><div class="fld"><label for="f-dia">'+(ent?'Cai todo dia':'Vence todo dia')+'</label><input class="inp" id="f-dia" type="number" inputmode="numeric" min="1" max="31" value="'+(+x.dia||1)+'"></div></div>'+
   '<div class="fld"><span class="fl">Categoria</span>'+catPick(x.cat,ent?'e':'s')+'</div>'+
   '<div class="fld"><span class="fl">De quem é</span>'+radio('tit',ent?TITS.filter(t=>t!=='casa').map(t=>[t,nomeT(t)]):titOpts(),x.titular)+'</div>'+
   (ent?'':'<div class="fld"><label for="f-forma">Como paga</label>'+formaSel(x.forma)+'</div><div class="fld" id="f-pix-w" '+(x.forma==='pix'?'':'hidden')+'><label for="f-pix">Chave Pix de quem recebe</label><input class="inp" id="f-pix" maxlength="140" placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" value="'+esc(x.pix||'')+'" autocomplete="off"></div>')+
   '<div class="row2"><div class="fld"><label for="f-desde">Começa em</label><input class="inp" id="f-desde" type="month" value="'+esc(x.desde||UI.mes)+'"></div><div class="fld"><label for="f-ate">Termina em (opcional)</label><input class="inp" id="f-ate" type="month" value="'+esc(x.ate||'')+'"></div></div>'+
   (S.ro?'':'<div class="acts">'+(novo?'':'<button type="button" class="btn danger" data-act="excluir-fixa">Excluir</button>')+'<button type="submit" class="btn prim">Salvar</button></div>');
  abrirFolha(novo?(ent?'Nova entrada fixa':'Nova conta fixa'):(ent?'Editar entrada fixa':'Editar conta fixa'),html,async()=>{
    const desc=fv('f-desc').trim(),valor=parseValor(fv('f-val')),dia=Math.min(31,Math.max(1,Math.round(+fv('f-dia')||1)));
    if(!desc){toast('Dê um nome');return}if(!(valor>0)){toast('Coloque o valor previsto');return}
    const desde=/^\d{4}-\d{2}$/.test(fv('f-desde'))?fv('f-desde'):UI.mes,ate=/^\d{4}-\d{2}$/.test(fv('f-ate'))?fv('f-ate'):'';
    if(ate&&ate<desde){toast('O fim vem antes do começo');return}
    const o={...x,id:x.id||uid(),desc,valor,dia,cat:rv('cat')||(ent?'outrosE':'outros'),titular:rv('tit')||(ent?UI.me:'casa'),forma:ent?'transf':fv('f-forma'),desde};if(ate)o.ate=ate;else delete o.ate;const px=fv('f-pix').trim();if(px&&o.forma==='pix')o.pix=px;else delete o.pix;
    fecharFolha();await gravar('fixas',o);toast(novo?'Fixa criada':'Fixa salva');
  });
  $('#sh-f').dataset.fixa=x.id||'';
}

function abrirAcerto(){
  if(S.ro)return;const A=acerto(UI.mes),c0=cfg();
  const de=A.dif>0?'p2':'p1',para=A.dif>0?'p1':'p2',h=hojeStr();
  const dt=mesDe(h)===UI.mes?h:UI.mes+'-'+pad(diasNoMes(UI.mes));
  abrirFolha('Registrar acerto','<p class="muted" style="margin-bottom:16px">Quando um passa dinheiro para o outro para acertar as contas da casa de '+esc(nm(UI.mes))+'.</p>'+
   '<div class="fld"><span class="fl">Quem pagou a quem</span>'+radio('dir',[['p2p1',c0.p2+' → '+c0.p1],['p1p2',c0.p1+' → '+c0.p2]],de+para==='p2p1'?'p2p1':'p1p2')+'</div>'+
   '<div class="row2"><div class="fld"><label for="f-val">Valor</label><input class="inp money-in" id="f-val" inputmode="decimal" value="'+esc(valorIn(Math.abs(A.dif)))+'"></div><div class="fld"><label for="f-venc">Data</label><input class="inp" id="f-venc" type="date" value="'+dt+'"></div></div>'+
   '<div class="fld"><label for="f-obs">Observação</label><input class="inp" id="f-obs" maxlength="120" placeholder="Ex.: Pix"></div>'+
   '<div class="acts"><button type="submit" class="btn prim">Registrar</button></div>',async()=>{
    const v=parseValor(fv('f-val')),d=fv('f-venc'),dir=rv('dir');if(!(v>0)){toast('Coloque o valor');return}if(!okData(d)){toast('Escolha a data');return}
    const o={id:uid(),tipo:'acerto',desc:'Acerto',de:dir==='p2p1'?'p2':'p1',para:dir==='p2p1'?'p1':'p2',valor:v,venc:d,status:'pago',titular:'casa',cat:'outros'};const ob=fv('f-obs').trim();if(ob)o.obs=ob;
    fecharFolha();await gravar('contas',o);if(mesDe(d)!==UI.mes){UI.mes=mesDe(d)}render();toast('Acerto registrado',()=>apagar('contas',o.id));
  });
}

/* busca em todos os meses */
function abrirBusca(){
  const h=mesDe(hojeStr()),de=addMes(UI.mes,-11),sel=(id,lab,ops)=>'<div class="fld"><label for="'+id+'">'+lab+'</label><select class="inp" id="'+id+'">'+ops.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('')+'</select></div>';
  abrirFolha('Buscar','<div class="cmd" style="margin-bottom:10px"><input id="b-in" placeholder="Nome, observação ou valor (opcional)" aria-label="Buscar" autocomplete="off"></div>'+
   '<div class="row2"><div class="fld"><label for="b-de">De</label><input class="inp" id="b-de" type="month" value="'+de+'"></div><div class="fld"><label for="b-ate">Até</label><input class="inp" id="b-ate" type="month" value="'+(UI.mes>h?UI.mes:h)+'"></div></div>'+
   '<div class="row2">'+sel('b-cat','Categoria',[['','Todas'],...catsDe('s').map(c=>[c[0],c[1]]),...catsDe('e').map(c=>[c[0],c[1]+' (entrada)'])])+sel('b-tit','De quem',[['','Todos'],...titOpts()])+'</div>'+
   '<div class="row2">'+sel('b-tp','Tipo',[['s','Contas'],['e','Entradas'],['','Contas e entradas']])+sel('b-st','Situação',[['','Todas'],['aberta','A pagar ou receber'],['vencida','Vencidas'],['paga','Pagas ou recebidas']])+'</div>'+
   '<div id="b-res" class="srch-r"></div>');
  buscar();
}
function buscar(){
  const el=$('#b-res');if(!el)return;const q=norm(($('#b-in')||{}).value||'').trim(),vq=q?parseValor(q):0;
  let de=fv('b-de')||addMes(UI.mes,-11),ate=fv('b-ate')||UI.mes;if(de>ate)[de,ate]=[ate,de];
  const ms=[];for(let m=de;m<=ate&&ms.length<60;m=addMes(m,1))ms.push(m);
  const ct=fv('b-cat'),ti=fv('b-tit'),tp=fv('b-tp'),st=fv('b-st');
  const it=ms.flatMap(m=>itensMes(m)).filter(c=>{
    if(ehAcerto(c))return false;if(tp==='s'&&!ehSaida(c))return false;if(tp==='e'&&!ehEnt(c))return false;
    if(ct&&c.cat!==ct)return false;if(ti&&c.titular!==ti)return false;
    if(st){const e=estado(c);if((st==='aberta'||st==='vencida')&&naFatura(c))return false;if(st==='aberta'&&e==='paga')return false;if(st==='vencida'&&e!=='vencida')return false;if(st==='paga'&&e!=='paga')return false}
    if(q.length>=2){const t=norm([c.desc,cat(c.cat).n,c.obs,nomeT(c.titular),c.parcela?'parcela '+c.parcela:''].join(' '));if(!t.includes(q)&&!(vq>0&&Math.abs((+c.valor||0)-vq)<.005))return false}
    return true}).sort((a,b)=>a.venc<b.venc?1:-1);
  const sai=it.filter(ehSaida),contas=sai.filter(c=>!naFatura(c)),cartao=sai.filter(naFatura),ent=it.filter(ehEnt);
  const nm=new Set(contas.map(c=>mesDe(c.venc))).size;
  const tot=(contas.length||!ent.length?'<div class="kv"><span>Contas</span><b class="money">'+brl(soma(contas))+'</b></div>':'')+(cartao.length?'<div class="kv"><span>Compras no cartão</span><b class="money">'+brl(soma(cartao))+'</b></div>':'')+(ent.length?'<div class="kv"><span>Entradas</span><b class="money">'+brl(soma(ent))+'</b></div>':'')+(nm>1?'<div class="kv"><span>Média por mês com contas ('+nm+')</span><b class="money">'+brl(soma(contas)/nm)+'</b></div>':'');
  el.innerHTML=it.length?'<p class="hint" style="margin:6px 0">'+plural(it.length,'resultado','resultados')+' de '+esc(mesCurto(ms[0]))+'/'+ms[0].slice(2,4)+' a '+esc(mesCurto(ms[ms.length-1]))+'/'+ms[ms.length-1].slice(2,4)+(it.length>80?' · mostrando os 80 mais recentes':'')+'</p>'+tot+'<div style="height:10px"></div>'+agrupa(it.slice(0,80),true):'<div class="empty"><p style="margin:0">Nada encontrado nesse filtro.</p></div>';
}

/* planilha e agenda */
function baixar(nome,tipo,txt){
  if(S.backend==='claude'){if(navigator.clipboard)navigator.clipboard.writeText(txt.replace(/^\ufeff/,'')).then(()=>toast('Nesta página não dá para baixar arquivos; copiei o conteúdo'),()=>toast('Não deu para baixar aqui'));return}
  try{const b=new Blob([txt],{type:tipo}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1000);toast('Arquivo '+nome+' pronto')}
  catch(e){toast('Não deu para baixar aqui')}
}
function csv(){
  const q=v=>{v=String(v??'');return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const ms=new Set(Object.values(S.contas).filter(c=>okData(c.venc)).map(c=>mesDe(c.venc)));ms.add(UI.mes);
  const rows=[['Mês','Tipo','Descrição','Categoria','De quem','Valor','Vencimento','Situação','Pago em','Quem pagou','Forma','Parcela','Observação']];
  for(const m of [...ms].sort())for(const c of itensMes(m)){
    const tipo=ehEnt(c)?'Entrada':ehAcerto(c)?'Acerto':naFatura(c)?'Compra no cartão':'Conta';
    rows.push([m,tipo,ehAcerto(c)?'Acerto '+nomeT(c.de)+' → '+nomeT(c.para):c.desc,cat(c.cat).n,ehAcerto(c)?'':nomeT(c.titular),String(r2(+c.valor||0)).replace('.',','),c.venc.split('-').reverse().join('/'),c.status==='pago'?(ehEnt(c)?'recebida':'paga'):estado(c)==='vencida'?'vencida':(ehEnt(c)?'a receber':'a pagar'),okData(c.pagoEm)?c.pagoEm.split('-').reverse().join('/'):'',c.pagoPor?nomeT(c.pagoPor):'',FORMA[c.forma]||'',c.parcela||'',c.obs||''])}
  baixar('contae-contas.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n'));
}
function ics(){
  const it=[0,1,2].flatMap(i=>metr(addMes(UI.mes,i)).it).filter(c=>!naFatura(c)&&c.status!=='pago'&&c.venc>=hojeStr()&&!c.exemplo);
  if(!it.length){toast('Nenhuma conta a pagar nos próximos 3 meses');return}
  const e=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n'),st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Contae//PT-BR','CALSCALE:GREGORIAN'];
  for(const c of it){const d=c.venc.replace(/-/g,''),d2=new Date(utc(c.venc)+864e5).toISOString().slice(0,10).replace(/-/g,'');
    L.push('BEGIN:VEVENT','UID:'+e(c.id)+'@contae','DTSTAMP:'+st,'DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+d2,'SUMMARY:'+e('Vence: '+c.desc+' · '+brl(c.valor)),'DESCRIPTION:'+e(cat(c.cat).n+' · '+nomeT(c.titular)),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(c.desc+' vence amanhã'),'TRIGGER:-PT15H','END:VALARM','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(c.desc+' vence hoje'),'TRIGGER:PT9H','END:VALARM','END:VEVENT')}
  L.push('END:VCALENDAR');baixar('contae-'+UI.mes+'.ics','text/calendar;charset=utf-8',L.join('\r\n'));
}

function rotCod(forma,curto){return forma==='boleto'?(curto?'Código do boleto':'Código do boleto (linha digitável)'):forma==='pix'?'Pix copia e cola':'Código para pagar'}
function codLimpo(s){const d=String(s||'').replace(/\D/g,'');return /^\d{44,48}$/.test(d)&&lerCodigo(d)?d:''}
function dicaCod(s){s=String(s||'').trim();if(!s)return'Fica guardado na conta, com botão Copiar na hora de pagar.';const d=codLimpo(s);
  if(d){const r=lerCodigo(d);return'✓ Código do boleto conferido'+(r.valor?' · <span class="money">'+brl(r.valor)+'</span>':'')+(r.venc?' · vence '+esc(fmtD(r.venc)):'')}
  const n=s.replace(/\D/g,'').length;if(/^[\d\s.]+$/.test(s)&&n>=40)return'△ Os números não batem com um boleto. Confira se colou o código inteiro.';
  return'Fica guardado na conta, com botão Copiar na hora de pagar.'}
function codDigitado(){const i=$('#f-cod'),h=$('#f-cod-h');if(!i||!h)return;h.innerHTML=dicaCod(i.value);const d=codLimpo(i.value);if(!d)return;const r=lerCodigo(d);
  const fv_=$('#f-val'),fd=$('#f-venc'),ff=$('#f-forma');
  if(fv_&&r.valor&&!(parseValor(fv_.value)>0))fv_.value=String(r.valor.toFixed(2)).replace('.',',');
  if(fd&&r.venc&&(!fd.value||fd.dataset.auto!=='0'))fd.value=r.venc;
  if(ff&&ff.value!=='boleto'&&!/pix/.test(ff.value)){ff.value='boleto';const l=$('#f-cod-l');if(l)l.textContent=rotCod('boleto')}}
