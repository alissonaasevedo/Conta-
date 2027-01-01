
/* ── lançar escrevendo ou falando ── */
function previa(){
  const v=$('#cmd-in').value.trim(),pv=$('#prev');
  if(v.length<2){pv.classList.remove('on');pv.innerHTML='';return}
  const p=interpretar(v),ct=cat(p.cat),ent=p.tipo==='entrada';
  const quando=p.status==='pago'?(ent?'recebida em ':'paga em ')+fmtD(p.venc):(ent?'cai ':'vence ')+fmtD(p.venc)+(mesDe(p.venc)!==UI.mes?'/'+p.venc.slice(2,4):'');
  pv.innerHTML='<b>'+(ent?'Entrada: ':'')+esc(p.desc)+'</b><div class="pt"><span class="k">'+esc(ct.n)+'</span><span>'+esc(nomeT(p.titular))+'</span>'+
    (p.valor?'<span class="money">'+brl(p.valor)+(p.rep==='parc'?' por parcela':'')+'</span>':'<span class="w">falta o valor</span>')+
    '<span>'+esc(quando)+'</span>'+(p.rep==='mensal'?'<span>todo mês</span>':'')+(p.rep==='parc'?'<span>'+p.parc+' parcelas</span>':'')+(ent?'':'<span>'+esc(FORMA[p.forma]||'')+'</span>')+'</div>'+
    '<div class="pa"><button type="button" class="btn sm prim" data-act="lancar"'+(p.valor?'':' disabled')+'>Lançar</button><button type="button" class="btn sm" data-act="ajustar">Ajustar detalhes</button></div>';
  pv.classList.add('on');
}
async function lancar(p){
  if(S.ro)return;
  const ent=p.tipo==='entrada';
  const base={desc:p.desc,valor:p.valor,venc:p.venc,cat:p.cat,titular:p.titular,forma:p.forma,status:p.status};
  if(ent)base.tipo='entrada';
  if(p.status==='pago'){if(!ent)base.pagoPor=p.titular==='pj'?'pj':UI.me;base.pagoEm=p.venc<=hojeStr()?p.venc:hojeStr()}
  const criados=[];
  if(p.rep==='mensal'){const fid=uid(),m=mesDe(p.venc);const f={id:fid,desc:p.desc,valor:p.valor,dia:+p.venc.slice(8),cat:p.cat,titular:p.titular,forma:p.forma,ativa:true,desde:m};if(ent)f.tipo='entrada';await gravar('fixas',f);criados.push(['fixas',fid]);
    if(p.status==='pago'){await gravar('contas',{...base,id:'f_'+fid+'_'+m,fixaId:fid,mes:m});criados.push(['contas','f_'+fid+'_'+m])}}
  else if(p.rep==='parc'){const n=Math.min(60,Math.max(2,p.parc)),g=uid(),m0=mesDe(p.venc),dia=+p.venc.slice(8);
    for(let i=1;i<=n;i++){const mi=addMes(m0,i-1),o={...base,id:g+'-'+i,grupo:g,parcela:i+'/'+n,venc:mi+'-'+pad(Math.min(dia,diasNoMes(mi)))};if(i>1){o.status='pendente';delete o.pagoPor;delete o.pagoEm}await gravar('contas',o);criados.push(['contas',o.id])}}
  else{const id=uid();await gravar('contas',{...base,id});criados.push(['contas',id])}
  $('#cmd-in').value='';previa();
  if(mesDe(p.venc)!==UI.mes){UI.mes=mesDe(p.venc);render()}
  toast(p.rep==='mensal'?'"'+p.desc+'" virou fixa':p.rep==='parc'?p.parc+' parcelas lançadas':'"'+p.desc+'" lançada',async()=>{for(const[col,id]of criados)await apagar(col,id)});
}
function ajustar(tipo){
  const v=$('#cmd-in').value.trim();const p=v?interpretar(v):null;
  const t=p?p.tipo:tipo;
  abrirConta(null,p?{desc:p.desc,valor:p.valor,venc:p.venc,cat:p.cat,titular:p.titular,forma:p.forma,status:p.status,...(t?{tipo:t}:{})}:(t?{tipo:t}:null));
  if(p&&p.rep!=='unica'){const b=$('#sh-f [data-radio="rep"] [data-v="'+(p.rep==='parc'?'parc':'mensal')+'"]');if(b)b.click();if(p.rep==='parc'&&$('#f-parc'))$('#f-parc').value=p.parc}
  $('#cmd-in').value='';previa();
}
let rec=null;
function falar(){
  if(!SR){toast('Este navegador não tem reconhecimento de voz');return}
  if(!$('#sheet-l').classList.contains('on'))abrirLancar(true);
  if(rec){rec.stop();return}
  try{rec=new SR();rec.lang='pt-BR';rec.interimResults=true;rec.maxAlternatives=1;
    rec.onresult=e=>{let t='';for(const r of e.results)t+=r[0].transcript;$('#cmd-in').value=t.replace(/(\d)\s*reais/g,'$1');previa()};
    rec.onend=()=>{rec=null;$('#mic').classList.remove('rec')};
    rec.onerror=e=>{if(e.error==='not-allowed')toast('O microfone não está liberado aqui')};
    rec.start();$('#mic').classList.add('rec');toast('Pode falar: "luz trezentos e dezoito dia quinze"')}catch(e){rec=null;toast('Não deu para usar o microfone aqui')}
}
if(SR)$('#mic').hidden=false;
$('#mic').onclick=falar;

/* ── arrastar para pagar ou editar ── */
let sw=null;
const LST=$('#m-lista');
LST.addEventListener('pointerdown',e=>{const r=e.target.closest('.row[data-id]');if(!r||S.ro||e.button>0)return;sw={r,x:e.clientX,y:e.clientY,dx:0,on:false,id:e.pointerId}});
LST.addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){sw.on=true;sw.r.classList.add('drag');try{sw.r.setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(dy)>10){sw=null;return}else return}
  sw.dx=Math.max(-130,Math.min(130,dx));sw.r.style.transform='translateX('+sw.dx+'px)';sw.r.parentNode.classList.toggle('left',sw.dx<0)});
const fimSw=()=>{if(!sw)return;const s=sw;sw=null;if(!s.on)return;s.r.classList.remove('drag');s.r.style.transform='';s.r.dataset.nc='1';setTimeout(()=>{delete s.r.dataset.nc},60);
  const id=s.r.dataset.id;if(s.dx>85)alternarPago(id);else if(s.dx<-85){const c=acharItem(id);if(c&&ehAcerto(c))detalhe(id);else abrirConta(id)}};
LST.addEventListener('pointerup',fimSw);LST.addEventListener('pointercancel',()=>{if(sw){sw.r.classList.remove('drag');sw.r.style.transform='';sw=null}});

/* ── navegação ── */
const VIEWS=['mes','resumo','casal','fixas','ajustes'];
function irView(v){if(v==='radar')v='resumo';if(!VIEWS.includes(v))v='mes';UI.view=v;
  for(const s of document.querySelectorAll('main section'))s.classList.toggle('on',s.id==='v-'+v);
  for(const b of document.querySelectorAll('nav.tabs button[data-v]')){b.classList.toggle('on',b.dataset.v===v);b.setAttribute('aria-current',b.dataset.v===v?'page':'false')}
  if(location.hash!=='#'+v&&!/access_token|refresh_token|error_description|type=/.test(location.hash))try{history.replaceState(null,'','#'+v)}catch(e){}
  window.scrollTo(0,0);render()}
window.addEventListener('hashchange',()=>{if(!/access_token|error_description/.test(location.hash))irView(location.hash.slice(1))});
const mudaMes=k=>{UI.mes=k?addMes(UI.mes,k):mesDe(hojeStr());UI.dia=null;render()};
$('#ant').onclick=()=>mudaMes(-1);$('#prox').onclick=()=>mudaMes(1);$('#hoje').onclick=()=>mudaMes(0);
function abrirLancar(voz){if(S.ro)return;if(UI.view==='fixas'){abrirFixa();return}$('#scrim').classList.add('on');$('#sheet-l').classList.add('on');if(!voz)setTimeout(()=>$('#cmd-in').focus(),280)}
function fecharLancar(scrim){$('#sheet-l').classList.remove('on');if(rec)rec.stop();if(scrim!==false&&!$('#sheet').classList.contains('on'))$('#scrim').classList.remove('on')}
$('#shl-x').onclick=()=>fecharLancar();
$('#ex').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#cmd-in').value=b.textContent;previa();$('#cmd-in').focus()});
$('#cmd').addEventListener('submit',e=>{e.preventDefault();const v=$('#cmd-in').value.trim();if(!v){fecharLancar(false);abrirConta();return}const p=interpretar(v);if(!p.valor){toast('Faltou o valor. Ex.: "luz 318 dia 15"');return}lancar(p);fecharLancar()});
$('#cmd-in').addEventListener('input',previa);
$('#cmd-in').addEventListener('keydown',e=>{if(e.key==='Escape'){e.target.value='';previa();e.target.blur()}});
$('#f-st').addEventListener('click',e=>{const b=e.target.closest('[data-fst]');if(!b)return;UI.fSt=b.dataset.fst;rMes()});
$('#f-tit').addEventListener('click',e=>{const b=e.target.closest('[data-ftit]');if(!b)return;UI.fTit=b.dataset.ftit;rMes()});
const irLista=()=>{const el=$('#m-sec-l');if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'})};
function filtro(st){if(UI.view!=='mes')irView('mes');UI.fSt=st;UI.fTit='todos';rMes();irLista()}

document.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');const act=a&&a.dataset.act;
  if(act==='pagar'){e.stopPropagation();const r=a.closest('[data-id]');if(r)alternarPago(r.dataset.id);return}
  if(act==='det'){const r=a.closest('[data-id]');if(r)detalhe(r.dataset.id);return}
  if(act==='liga'){e.stopPropagation();if(S.ro)return;const r=a.closest('[data-fixa]');const f=r&&S.fixas[r.dataset.fixa];if(f)gravar('fixas',{...f,ativa:f.ativa===false});return}
  if(act==='olho'){UI.oculto=!UI.oculto;saveUI();render();return}
  if(act==='hoje'){mudaMes(0);return}
  if(act==='ver-venc'){filtro('vencidas');return}
  const m12=e.target.closest('[data-mes12]');if(m12){UI.mes=m12.dataset.mes12;irView('resumo');return}
  if(act&&act.startsWith('mes-atr:')){UI.mes=act.slice(8);irView('mes');filtro('vencidas');return}
  if(act==='abertas'){filtro('abertas');return}
  if(act==='ver-ent'){filtro('entradas');return}
  if(act&&act.startsWith('ir:')){fecharFolha();irView(act.slice(3));return}
  if(act==='lancar-abrir'){abrirLancar();return}
  if(act==='falar'){falar();return}
  if(act==='buscar'){abrirBusca();return}
  if(act==='ler'){$('#arq').click();return}
  if(act==='ext-todas'||act==='ext-nenhuma'){for(const b of document.querySelectorAll('#sh-f [data-xi]'))b.checked=act==='ext-todas';somaExt();return}
  if(act==='fat-todas'||act==='fat-nenhuma'){for(const b of document.querySelectorAll('#sh-f [data-fi]'))b.checked=act==='fat-todas';somaFat();return}
  if(act==='lancar'){const v=$('#cmd-in').value.trim();if(v){const p=interpretar(v);if(p.valor){lancar(p);fecharLancar()}}return}
  if(act==='ajustar'){fecharLancar(false);ajustar();return}
  if(act==='form-conta'){fecharLancar(false);$('#cmd-in').value='';abrirConta();return}
  if(act==='form-entrada'){fecharLancar(false);$('#cmd-in').value='';abrirConta(null,{tipo:'entrada'});return}
  if(act==='nova'){abrirConta();return}
  if(act==='nova-fixa'){abrirFixa();return}
  if(act==='nova-fixa-e'){abrirFixa(null,'entrada');return}
  if(act==='acerto'){abrirAcerto();return}
  if(act==='exemplo'){carregarExemplos();return}
  if(act==='limpar-ex'){limparExemplos();return}
  if(act==='baixar-copia'){baixarCopia();return}
  if(act==='exportar'){exportar();return}
  if(act==='mostrar-imp'){mostrarImp();return}
  if(act==='importar'){importar();return}
  if(act==='csv'){csv();return}
  if(act==='ics'){ics();return}
  if(act==='sair'){sair();return}
  if(act==='senha'){salvarSenha();return}
  if(act==='pagar-det'){const id=$('#sh-f').dataset.id;fecharFolha();alternarPago(id);return}
  if(act==='editar-det'){abrirConta($('#sh-f').dataset.id);return}
  if(act==='copiar-cod'){const c=acharItem($('#sh-f').dataset.id);if(c&&c.cod&&navigator.clipboard)navigator.clipboard.writeText(codLimpo(c.cod)||c.cod).then(()=>toast('Código copiado'),()=>toast('Não deu para copiar aqui'));return}
  if(act==='copiar-pix'){const c=acharItem($('#sh-f').dataset.id);if(c&&c.pix&&navigator.clipboard)navigator.clipboard.writeText(c.pix).then(()=>toast('Chave Pix copiada'),()=>toast('Não deu para copiar aqui'));return}
  if(act==='excluir-conta'){excluirConta($('#sh-f').dataset.id);return}
  if(act==='excluir-fixa'){const id=$('#sh-f').dataset.fixa;const f=S.fixas[id];if(!f)return;ask('Excluir "'+f.desc+'"? O que já foi pago continua no histórico.','Excluir').then(async y=>{if(!y)return;fecharFolha();await apagar('fixas',id);toast('Fixa excluída',()=>gravar('fixas',f))});return}
  const row=e.target.closest('.row[data-id]');if(row&&(row.closest('#m-lista')||row.closest('#c-body')||row.closest('#b-res'))){if(row.dataset.nc)return;detalhe(row.dataset.id);return}
  const fx=e.target.closest('#x-body [data-fixa]');if(fx){abrirFixa(fx.dataset.fixa);return}
  const tb=e.target.closest('nav.tabs button[data-v]');if(tb){irView(tb.dataset.v);return}
  const me=e.target.closest('#a-me button');if(me){UI.me=me.dataset.v;saveUI();for(const b of me.parentNode.children)b.classList.toggle('on',b===me);toast('Este aparelho é de '+me.textContent);render();return}
  const pl=e.target.closest('#a-pal .pal');if(pl){UI.paleta=pl.dataset.v;saveUI();aplicarTema();for(const b of pl.parentNode.children){b.classList.toggle('on',b===pl);b.setAttribute('aria-pressed',b===pl)}return}
  const dn=e.target.closest('#a-dens button');if(dn){UI.compacto=dn.dataset.v==='comp';saveUI();for(const b of dn.parentNode.children)b.classList.toggle('on',b===dn);render();return}
  const tm=e.target.closest('#a-tema button');if(tm){UI.tema=tm.dataset.v;saveUI();aplicarTema();for(const b of tm.parentNode.children)b.classList.toggle('on',b===tm);return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.row[role=button]')){e.preventDefault();e.target.click()}});
$('#sh-f').addEventListener('click',e=>{const b=e.target.closest('[data-radio] button');if(!b)return;const g=b.parentNode;for(const x of g.children)x.classList.toggle('on',x===b);
  const n=g.dataset.radio;if(n==='rep')repHint();if(n==='st'){const p=$('#f-pg');if(p)p.hidden=b.dataset.v!=='pago'}
  if(n==='tit'&&b.dataset.v==='pj'){const p=$('#sh-f [data-radio="por"] [data-v="pj"]');if(p)for(const x of p.parentNode.children)x.classList.toggle('on',x===p)}});
$('#sh-f').addEventListener('change',e=>{if(e.target.id==='f-forma'){const hh=$('#f-fat-h');if(hh)hh.hidden=e.target.value!=='cartao';const pw=$('#f-pix-w');if(pw)pw.hidden=e.target.value!=='pix';const cl=$('#f-cod-l');if(cl)cl.textContent=rotCod(e.target.value)}if(e.target.matches('[data-xi]'))somaExt();if(/^b-/.test(e.target.id))buscar()});
$('#sh-f').addEventListener('input',e=>{if(/^b-/.test(e.target.id))buscar();if(e.target.id==='f-cod')codDigitado();if(e.target.id==='f-venc')e.target.dataset.auto='0'});
$('#sh-f').addEventListener('submit',e=>{e.preventDefault();if(shOnSubmit)shOnSubmit()});
$('#sh-x').onclick=fecharFolha;
$('#scrim').addEventListener('click',()=>{fecharFolha();fecharLancar()});
$('#dlg-y').onclick=()=>fimDlg(true);$('#dlg-n').onclick=()=>fimDlg(false);
$('#toast-b').onclick=()=>{const u=tUndo;tUndo=null;$('#toast').classList.remove('on');if(u)u()};
$('#a-body').addEventListener('change',e=>{if(e.target.id==='a-aviso'){aviso.ligar(e.target.checked);return}salvarAjuste(e.target)});
// virou o mês com o app aberto (ex.: 31/12 → 01/01): quem estava no mês de hoje vai para o mês novo
let mesHoje=mesDe(hojeStr());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;const m=mesDe(hojeStr());if(m!==mesHoje){if(UI.mes===mesHoje)UI.mes=m;mesHoje=m;render()}setTimeout(()=>aviso.checar(),2500)});
setInterval(()=>aviso.checar(),36e5);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#dlg').classList.contains('on'))fimDlg(false);else if($('#sheet').classList.contains('on'))fecharFolha();else fecharLancar()}});

$('#arq').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)lerArquivo(f)});
$('#sh-f').addEventListener('change',e=>{if(e.target.matches('[data-fi]'))somaFat()});
