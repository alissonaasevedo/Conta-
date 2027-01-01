
/* ── render ── */
const PALETAS=[['grafite','Grafite e ouro','Escuro e sóbrio, com detalhes dourados',['#0B0B0D','#E2B44B','#7EB0FF','#FF8A3D']],
 ['violeta','Violeta','Cabeçalho violeta, corpo claro e limpo',['#5A2DBF','#1F5FD1','#E69F00','#F2F0F6']],
 ['oceano','Oceano','Azul-petróleo, sóbrio',['#0B4F7A','#8CC8EE','#1F5FD1','#E69F00']]];
const cap=t=>String(t).charAt(0).toUpperCase()+String(t).slice(1);
const bigNum=v=>{const n=+v||0,s=Math.abs(n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});return '<span class="money">'+(n<0?'−':'')+'<span class="cif">R$</span>'+s+'</span>'};
const tile=(id,ok)=>{const c=cat(id);return '<span class="tl" style="--c:'+c.c+'">'+ico(id)+(ok?'<span class="ok">'+SV.check+'</span>':'')+'</span>'};
const soma=a=>a.reduce((s,c)=>s+(+c.valor||0),0);
const plural=(n,a,b)=>n+' '+(n===1?a:b);
const iniciais=t=>String(t||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const nm=m=>MESES[+m.slice(5,7)-1];
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;

function render(){
  const v=UI.view,c0=cfg();if(S.loaded)setTimeout(()=>aviso.checar(),800);
  document.body.classList.toggle('oculto',UI.oculto);document.body.classList.toggle('compacto',!!UI.compacto);
  $('#olho').innerHTML=UI.oculto?SV.eyeoff:SV.eye;$('#olho').setAttribute('aria-label',UI.oculto?'Mostrar valores':'Ocultar valores');
  $('#av-t').textContent=iniciais(c0[UI.me]||'');
  const s=$('#sync');s.className='dot'+(S.mode==='db'&&!S.stale?' on':'');
  const st=S.mode==='db'?(S.stale?'sem conexão agora':'compartilhado entre vocês'):'só neste aparelho';s.title=st;
  const h=new Date().getHours(),saud=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  const T={mes:'<div class="hello"><small>'+saud+'</small>Olá, '+esc((c0[UI.me]||'').split(/\s+/)[0])+'</div>',resumo:'<div class="hd-tit">Resumo</div>',casal:'<div class="hd-tit">Casal</div>',fixas:'<div class="hd-tit">Contas fixas</div>',ajustes:'<div class="hd-tit">Ajustes</div>'};
  $('#hd-txt').innerHTML=T[v]||'';
  $('#mesnav').style.display=(v==='fixas'||v==='ajustes')?'none':'';
  if(v!=='fixas'&&v!=='ajustes'){$('#mtit').textContent=cap(nomeMes(UI.mes));$('#hoje').hidden=UI.mes===mesDe(hojeStr())}
  $('#mesnav').style.marginTop=v==='mes'?'':'14px';
  if(v==='mes')rMes();else if(v==='resumo')rResumo();else if(v==='casal')rCasal();else if(v==='fixas')rFixas();else rAjustes();
}
function semDados(){return !Object.keys(S.contas).length&&!Object.keys(S.fixas).length}
function carregando(){return S.mode==='init'||(S.mode==='db'&&!S.loaded&&semDados())}
const skel=()=>'<div class="skel">'+(S.stale?'Não deu para buscar as contas agora. Confira a internet; elas aparecem sozinhas quando a conexão voltar.':'Carregando as contas…')+'</div>';

function rMes(){
  const m=UI.mes,k=metr(m),c0=cfg(),h=hojeStr();
  const temEx=Object.values(S.contas).some(c=>c.exemplo)||Object.values(S.fixas).some(f=>f.exemplo);
  $('#m-banner').innerHTML=temEx&&!S.ro?'<div class="banner"><span>Você está vendo contas de exemplo.</span><button class="btn sm" data-act="limpar-ex">Apagar exemplos</button></div>':'';
  if(carregando()){$('#m-hero').innerHTML=skel();for(const id of['#m-sc','#m-next','#m-ent','#m-cart','#m-avisos','#m-lista','#f-st','#f-tit'])$(id).innerHTML='';$('#m-count').textContent='';return}
  const ant=metr(addMes(m,-1)),pf=k.tot?k.pago/k.tot:0,vf=k.tot?k.venc/k.tot:0;
  let delta='';
  if(ant.tot&&k.tot){const d=k.tot-ant.tot,p=Math.round(d/ant.tot*100);if(Math.abs(d)>=1)delta='<span class="delta '+(d>0?'up':'dn')+'">'+(d>0?SV.up:SV.down)+'<span class="money">'+brl0(Math.abs(d))+'</span> '+(d>0?'a mais':'a menos')+' que '+esc(nm(addMes(m,-1)))+(Math.abs(p)>=1?' ('+(d>0?'+':'−')+Math.abs(p)+'%)':'')+'</span>'}
  $('#m-hero').className='blk hero';
  $('#m-hero').innerHTML='<button class="blk-h" data-act="abertas">Falta pagar em '+esc(nm(m))+SV.chev+'</button>'+
   '<div class="big">'+bigNum(k.aPagar)+'</div>'+
   '<div class="sub">'+(k.tot?'de <b class="money">'+brl(k.tot)+'</b> em '+plural(k.it.filter(c=>!naFatura(c)).length,'conta','contas')+' · '+Math.round(pf*100)+'% pago':'Nenhuma conta neste mês ainda')+'</div>'+
   (k.tot?'<div class="progw"><div class="prog" role="img" aria-label="'+Math.round(pf*100)+'% pago"><i class="pg" style="width:'+(pf*100)+'%"></i><i class="vc" style="width:'+(vf*100)+'%"></i></div><b class="pct">'+Math.round(pf*100)+'%<small>pago</small></b></div>'+
   '<div class="leg"><span><i class="q"></i>pago <b class="money">'+brl0(k.pago)+'</b></span><span><i class="q ab"></i>a pagar <b class="money">'+brl0(k.aPagar-k.venc)+'</b></span>'+(k.venc?'<span><i class="q vc"></i>vencido <b class="money">'+brl0(k.venc)+'</b></span>':'')+'</div>':'')+delta;
  const sc=[['lancar-abrir',SV.plus,'Lançar',0]];
  if(SR&&!S.ro)sc.push(['falar',SV.mic,'Falar',0]);
  if(!S.ro)sc.push(['ler','<svg class="i" viewBox="0 0 24 24"><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M7 8v8M10 8v8M13 8v8M16 8v8"/></svg>','Ler boleto',0]);
  sc.push(['ver-venc',SV.tri,'Vencidas',k.nVenc],['abertas',SV.pay,'A pagar',k.nAberto],['ir:fixas',SV.fix,'Fixas',0],['ir:casal',SV.duo,'Casal',0],['ir:resumo',SV.pie,'Resumo',0],['buscar','<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>','Buscar',0]);
  $('#m-sc').innerHTML=sc.filter(x=>!(S.ro&&x[0]==='lancar-abrir')).map(([a,i,n,b])=>'<button data-act="'+a+'"><span class="ci">'+i+(b?'<span class="bdg">'+b+'</span>':'')+'</span>'+n+'</button>').join('');
  const prox=k.it.filter(c=>!naFatura(c)&&c.status!=='pago').sort((a,b)=>a.venc<b.venc?-1:1)[0];
  if(prox){const d=dDiff(h,prox.venc),q=d<0?'venceu '+(d===-1?'ontem':'há '+(-d)+' dias'):d===0?'vence hoje':d===1?'vence amanhã':'vence dia '+(+prox.venc.slice(8));
    $('#m-next').innerHTML='<div class="nx" data-id="'+esc(prox.id)+'">'+tile(prox.cat)+'<button class="nm" data-act="det" style="text-align:left"><small>'+(d<0?'Vencida · ':'Próxima conta · ')+esc(q)+'</small><b>'+esc(prox.desc||'Conta')+' · <span class="money">'+brl(prox.valor)+'</span></b></button>'+(S.ro?'':'<button class="pay" data-act="pagar">'+SV.check+'Paguei</button>')+'</div>'}
  else $('#m-next').innerHTML=k.tot?'<div class="nx">'+'<span class="tl" style="--c:var(--pg)">'+SV.ok.replace('class="i"','')+'</span><div class="nm"><b>Tudo pago em '+esc(nm(m))+'</b><small>Nenhuma conta em aberto.</small></div></div>':'';
  // entradas
  $('#m-ent').innerHTML='<button class="blk-h" data-act="ver-ent">Entradas do mês'+SV.chev+'</button>'+(k.eTot?
   '<div class="big">'+bigNum(k.eRec)+'</div><div class="sub">recebido de <b class="money">'+brl(k.eTot)+'</b> previsto'+(k.eFalta?' · falta <b class="money">'+brl0(k.eFalta)+'</b>':'')+'</div>'+
   '<div class="kv" style="margin-top:10px"><span>Sobra prevista (entradas − contas)</span><b class="money '+(k.saldo>=0?'pos':'neg')+'">'+(k.saldo<0?'− ':'')+brl(Math.abs(k.saldo))+'</b></div>'
   :'<p class="muted" style="margin-top:6px">Lance salários, plantões e o que a clínica rende para ver quanto sobra no mês.</p>'+(S.ro?'':'<div style="margin-top:12px"><button class="btn sm" data-act="form-entrada">Lançar entrada</button></div>'));
  // cartão
  $('#m-cart').innerHTML='<div class="blk-h">Cartão de crédito</div>'+((k.fatura||k.fat)?
   '<div class="kv"><span>Fatura a pagar neste mês</span><b class="money">'+brl(k.fatura)+'</b></div><div class="kv"><span>Compras lançadas no cartão ('+k.nFat+')</span><b class="money">'+brl(k.fat)+'</b></div><p class="hint">Compras no cartão entram na fatura e não somam duas vezes no total.</p>'
   :'<p class="muted" style="margin-top:6px">Nenhuma fatura ou compra no cartão neste mês.</p>');
  $('#m-avisos').innerHTML='<div class="blk-h">Avisos</div><div class="car">'+insights(m,k).slice(0,6).map(cardIns).join('')+'</div>';
  // filtros
  const n={todas:k.all.length,abertas:k.nAberto,vencidas:k.nVenc,pagas:k.it.filter(c=>c.status==='pago').length,entradas:k.ent.length};
  $('#f-st').innerHTML=[['todas','Todas'],['abertas','A pagar'],['vencidas','Vencidas'],['pagas','Pagas'],['entradas','Entradas']].map(([v,t])=>'<button class="pill'+(UI.fSt===v?' on':'')+'" data-fst="'+v+'">'+(v==='vencidas'&&n[v]?SV.tri.replace('class="i"','class="i" style="width:15px;height:15px"'):'')+t+' <span class="n">'+n[v]+'</span></button>').join('');
  $('#f-tit').innerHTML=[['todos','De todos'],...TITS.map(t=>[t,nomeT(t)])].map(([v,t])=>'<button class="pill'+(UI.fTit===v?' on':'')+'" data-ftit="'+v+'">'+esc(t)+'</button>').join('');
  rLista(m,k);
}
const cardIns=x=>'<button class="al'+(x.w?' w':x.g?' g':'')+'"'+(x.act?' data-act="'+esc(x.act)+'"':' tabindex="-1"')+'><span class="ii">'+(SV[x.i]||SV.ok)+'</span><b>'+esc(x.b)+'</b><small>'+x.s+'</small></button>';

function filtra(k){
  return k.all.filter(c=>{const e=estado(c);
    if(UI.fSt==='entradas')return ehEnt(c)&&(UI.fTit==='todos'||c.titular===UI.fTit);
    if(UI.fSt!=='todas'&&!ehSaida(c))return false;
    if((UI.fSt==='abertas'||UI.fSt==='vencidas')&&naFatura(c))return false;
    if(UI.fSt==='abertas'&&e==='paga')return false;if(UI.fSt==='vencidas'&&e!=='vencida')return false;if(UI.fSt==='pagas'&&e!=='paga')return false;
    if(UI.fTit!=='todos'&&!ehAcerto(c)&&c.titular!==UI.fTit)return false;
    if(UI.fTit!=='todos'&&ehAcerto(c))return false;
    return true});
}
function rLista(m,k){
  if(semDados()&&S.mode!=='init'){
    $('#m-count').textContent='';
    $('#m-lista').innerHTML='<div class="empty"><h3>Nenhuma conta ainda</h3><p>Toque no + e escreva, como "plano de saúde 1890 dia 10 todo mês", ou veja o app funcionando com contas de exemplo.</p><div class="btns">'+(S.ro?'':'<button class="btn prim" data-act="lancar-abrir">Lançar a primeira</button><button class="btn" data-act="exemplo">Ver com exemplos</button>')+'</div></div>';return}
  const it=filtra(k);
  $('#m-count').textContent=plural(it.length,'item','itens');
  if(!it.length){$('#m-lista').innerHTML='<div class="empty"><p style="margin:0">Nada com esse filtro em '+esc(nomeMes(m))+'.</p></div>';return}
  $('#m-lista').innerHTML=agrupa(it);
  if(!S.ro)$('#m-lista').insertAdjacentHTML('beforeend','<p class="swipe-tip">Arraste para a direita para pagar, ou para a esquerda para editar.</p>');
}
function semana(v,h){
  const ini=s=>{const t=utc(s),wd=(new Date(t).getUTCDay()+6)%7;return t-wd*864e5};
  const a=ini(v),b=ini(h),k=Math.round((a-b)/(7*864e5));
  if(k===0)return'Esta semana';if(k===1)return'Próxima semana';if(k===-1)return'Semana passada';
  const f=t=>{const x=new Date(t);return pad(x.getUTCDate())+'/'+pad(x.getUTCMonth()+1)};return'Semana de '+f(a)+' a '+f(a+6*864e5)}
function agrupa(it,porMes){
  const h=hojeStr(),gs=[];
  for(const c of it){const d=dDiff(h,c.venc);const gl=porMes?cap(nomeMes(mesDe(c.venc))):semana(c.venc,h);
    if(!gs.length||gs[gs.length-1].gl!==gl)gs.push({gl,cs:[]});gs[gs.length-1].cs.push({c,d})}
  return gs.map(g=>{const t=soma(g.cs.map(x=>x.c).filter(c=>ehSaida(c)&&!naFatura(c)));
    return '<div class="gsep"><span>'+esc(g.gl)+'</span><span class="money">'+(t?brl(t):'')+'</span></div><div class="rows">'+g.cs.map(x=>linha(x.c,x.d)).join('')+'</div>'}).join('');
}
function stTag(c,d){
  const e=estado(c);
  if(ehAcerto(c))return '<span class="st paga">'+SV.check+'acerto feito</span>';
  if(ehEnt(c))return e==='paga'?'<span class="st paga">'+SV.check+'recebida</span>':'<span class="st fat">'+SV.clock+'a receber</span>';
  if(naFatura(c))return '<span class="st fat">'+SV.dia+'na fatura</span>';
  if(e==='paga')return '<span class="st paga">'+SV.check+'paga'+(c.pagoPor?' · '+esc(nomeT(c.pagoPor)):'')+'</span>';
  if(e==='vencida')return '<span class="st venc">'+SV.tri+'vencida'+(d<-1?' há '+(-d)+' dias':'')+'</span>';
  if(e==='hoje')return '<span class="st hoje">'+SV.clock+'vence hoje</span>';
  return '<span class="st ab">'+SV.clock+'a pagar</span>';
}
function linha(c,d){
  if(d===undefined)d=dDiff(hojeStr(),c.venc);
  const e=estado(c),ct=cat(c.cat);
  if(ehAcerto(c))return '<div class="sw"><div class="row" data-id="'+esc(c.id)+'"><span class="tl" style="--c:var(--acc)">'+SV.swap.replace('class="i"','')+'</span><div class="rm"><b>Acerto: '+esc(nomeT(c.de))+' → '+esc(nomeT(c.para))+'</b><small>'+esc(fmtD(c.venc))+(c.obs?' · '+esc(c.obs):'')+'</small></div><div class="rv"><span class="money">'+brl(c.valor)+'</span>'+stTag(c,d)+'</div></div></div>';
  const meta=[SEM[new Date(utc(c.venc)).getUTCDay()]+' '+fmtD(c.venc),nomeT(c.titular),ehEnt(c)?ct.n:(FORMA[c.forma]||''),c.parcela?'parcela '+c.parcela:'',c.virtual?'previsto':''].filter(Boolean).map(esc).join(' · ');
  return '<div class="sw"><div class="bk" aria-hidden="true"><span>'+(e==='paga'?(ehEnt(c)?'Voltar para a receber':'Voltar para a pagar'):(ehEnt(c)?'Recebi':'Paguei'))+'</span><span class="ed">Editar</span></div>'+
   '<div class="row'+(e==='paga'?' paga':'')+(ehEnt(c)?' ent':'')+'" data-id="'+esc(c.id)+'" role="button" tabindex="0" aria-label="'+esc((c.desc||'')+', '+brl(c.valor))+'">'+tile(c.cat,e==='paga'&&!naFatura(c))+
   '<div class="rm"><b>'+esc(c.desc||'Sem nome')+'</b><small>'+meta+'</small></div>'+
   '<div class="rv"><span class="money">'+(ehEnt(c)?'+ ':'')+brl(c.valor)+'</span>'+stTag(c,d)+'</div></div></div>';
}

/* ── Resumo ── */
function donut(parts,tot){
  const R=52,C=2*Math.PI*R;let off=0,svg='<svg viewBox="0 0 132 132" role="img" aria-label="Gasto por categoria"><circle cx="66" cy="66" r="'+R+'" fill="none" stroke="var(--sf2)" stroke-width="18"/>';
  for(const[id,v]of parts){const f=tot?v/tot:0;if(f<=0)continue;const L=Math.max(0,f*C-(parts.length>1?2:0));
    svg+='<circle cx="66" cy="66" r="'+R+'" fill="none" stroke="'+cat(id).c+'" stroke-width="18" stroke-dasharray="'+L+' '+C+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 66 66)"/>';off+=f*C}
  return svg+'</svg>';
}
function barra(id,v,max,tot,o){
  const ct=cat(id);let ex='',lim='',over=false;
  if(o){over=v>o;ex=over?'<div class="orc x">'+SV.tri.replace('class="i"','class="i" style="width:14px;height:14px;vertical-align:-2px"')+' passou <span class="money">'+brl0(v-o)+'</span> do orçamento de <span class="money">'+brl0(o)+'</span></div>':'<div class="orc">'+Math.round(v/o*100)+'% do orçamento de <span class="money">'+brl0(o)+'</span> · sobram <span class="money">'+brl0(o-v)+'</span></div>';
    const ref=Math.max(max,o);lim='<span class="lim" style="left:'+(o/ref*100)+'%"></span>';max=ref}
  return '<div class="bar"><div class="t">'+tile(id)+'<span class="n">'+esc(ct.n)+'</span><span class="money">'+brl(v)+'</span><span class="p">'+(tot?Math.round(v/tot*100):0)+'%</span></div>'+
   '<div class="tr"><i class="'+(over?'over':'')+'" style="--c:'+ct.c+';width:'+(max?Math.max(2,v/max*100):0)+'%"></i>'+lim+'</div>'+ex+'</div>';
}
function rResumo(){
  const el=$('#r-body');if(carregando()){el.innerHTML=skel();return}
  const m=UI.mes,k=metr(m),c0=cfg(),ant=metr(addMes(m,-1));
  const ms=[-5,-4,-3,-2,-1,0].map(i=>addMes(m,i)),mm=ms.map(x=>({m:x,...metr(x)}));
  const med=mm.slice(0,5).filter(x=>x.tot).map(x=>x.tot),media=med.length?med.reduce((a,b)=>a+b,0)/med.length:0;
  let chips='';
  if(ant.tot&&k.tot){const d=k.tot-ant.tot,p=Math.round(d/ant.tot*100);chips+='<span class="chip">'+(d>=0?SV.up:SV.down)+(d>=0?'+':'−')+Math.abs(p)+'% que '+esc(nm(addMes(m,-1)))+'</span>'}
  if(media)chips+='<span class="chip">média de 5 meses <span class="money">'+brl0(media)+'</span></span>';
  const meta=+c0.meta||0;if(meta)chips+='<span class="chip ac">'+SV.gauge+(k.tot>meta?'passou do teto em <span class="money">'+brl0(k.tot-meta)+'</span>':Math.round(k.tot/meta*100)+'% do teto')+'</span>';
  let html='<div class="wallet"><div class="lb">Contas de '+esc(nomeMes(m))+'</div><div class="big">'+bigNum(k.tot)+'</div><div class="sub">'+plural(k.it.filter(c=>!naFatura(c)).length,'conta','contas')+' · '+(k.tot?Math.round(k.pago/k.tot*100):0)+'% pago</div>'+(chips?'<div class="chips">'+chips+'</div>':'')+
   '<div class="wgrid"><div><span>Pago</span><b class="money">'+brl0(k.pago)+'</b></div><div><span>A pagar</span><b class="money">'+brl0(k.aPagar)+'</b></div><div><span>Entradas</span><b class="money">'+brl0(k.eTot)+'</b></div><div><span>'+(k.saldo>=0?'Sobra prevista':'Falta no mês')+'</span><b class="money">'+brl0(Math.abs(k.saldo))+'</b></div></div></div>';
  const pc={},fc={};for(const c of k.it){const v=+c.valor||0;if(naFatura(c))fc[c.cat]=(fc[c.cat]||0)+v;else pc[c.cat]=(pc[c.cat]||0)+v}
  const cs=Object.entries(pc).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  if(cs.length){const top=cs.slice(0,5),rest=cs.slice(5).reduce((s,x)=>s+x[1],0);const parts=rest?[...top,['outros',rest]]:top;
    html+='<h2 class="h2">Por categoria</h2><div class="donut">'+donut(parts,k.tot)+'<div class="dl">'+parts.map(([id,v])=>'<div><i style="background:'+cat(id).c+'"></i><span>'+esc(rest&&id==='outros'&&!pc.outros?'Demais':cat(id).n)+'</span><b>'+Math.round(v/k.tot*100)+'%</b></div>').join('')+'</div></div>'}
  for(const id of Object.keys(c0.orc))if(!(id in pc))pc[id]=0;
  const cb=Object.entries(pc).sort((a,b)=>b[1]-a[1]),mx=cb.length?cb[0][1]:0;
  html+='<h2 class="h2">Para onde vai o dinheiro <small class="money">'+brl(k.tot)+'</small></h2>'+(cb.length?'<div class="bars">'+cb.map(([id,v])=>barra(id,v,mx,k.tot,+c0.orc[id]||0)).join('')+'</div><p class="hint" style="margin-top:14px">O traço marca o orçamento da categoria. Defina orçamentos em Ajustes.</p>':'<p class="muted">Sem contas neste mês.</p>');
  const tmx=Math.max(1,...mm.map(x=>x.tot));
  html+='<h2 class="h2">Últimos 6 meses</h2><div class="panel"><div class="cols">'+mm.map(x=>{const hp=x.pago/tmx*100,ha=x.aPagar/tmx*100;return'<div class="col'+(x.m===m?' sel':'')+'"><span class="cv money">'+(x.tot?brl0(x.tot).replace('R$','').trim():'')+'</span><div class="stk">'+(ha>0?'<i class="a" style="height:'+ha+'%"></i>':'')+(hp>0?'<i style="height:'+hp+'%"></i>':'')+'</div><span class="ml">'+mesCurto(x.m)+'</span></div>'}).join('')+'</div><div class="lg2"><span><i></i>Pago</span><span><i class="a"></i>A pagar</span></div></div>';
  html+=doze(m);
  const pf={};for(const c of k.it)if(!naFatura(c))pf[c.forma||'pix']=(pf[c.forma||'pix']||0)+(+c.valor||0);
  const fs=Object.entries(pf).sort((a,b)=>b[1]-a[1]);
  if(fs.length)html+='<h2 class="h2">Como foi pago</h2><div>'+fs.map(([f,v])=>'<div class="kv"><span>'+esc(FORMA[f]||f)+'</span><b class="money">'+brl(v)+'</b></div>').join('')+'</div>';
  const fe=Object.entries(fc).sort((a,b)=>b[1]-a[1]);
  if(fe.length){const fx=fe[0][1];html+='<h2 class="h2">Compras no cartão <small class="money">'+brl(k.fat)+'</small></h2><p class="muted" style="margin-bottom:14px">Entram na fatura, por isso não somam de novo no total do mês.</p><div class="bars">'+fe.map(([id,v])=>barra(id,v,fx,k.fat,0)).join('')+'</div>'}
  if(k.ent.length){const pe={};for(const c of k.ent)pe[c.cat]=(pe[c.cat]||0)+(+c.valor||0);const ee=Object.entries(pe).sort((a,b)=>b[1]-a[1]);
    html+='<h2 class="h2">De onde vêm as entradas <small class="money">'+brl(k.eTot)+'</small></h2><div class="bars">'+ee.map(([id,v])=>barra(id,v,ee[0][1],k.eTot,0)).join('')+'</div>'}
  el.innerHTML=html+'<div style="height:16px"></div>';
}

function kfmt(v){v=Math.abs(v);return v>=1e4?Math.round(v/1e3)+'k':v>=1e3?(v/1e3).toFixed(1).replace('.',',').replace(',0','')+'k':String(Math.round(v))}
function doze(m){
  const ms=[];for(let i=-11;i<=0;i++)ms.push(addMes(m,i));const mm=ms.map(x=>({m:x,...metr(x)}));
  if(!mm.some(x=>x.tot||x.eTot))return'';
  const mx=Math.max(1,...mm.map(x=>Math.max(x.tot,x.eTot)));
  const te=mm.reduce((s,x)=>s+x.eTot,0),tc=mm.reduce((s,x)=>s+x.tot,0),cm=mm.filter(x=>x.tot).length;
  const cols=mm.map(x=>'<button type="button" class="col'+(x.m===m?' sel':'')+'" data-mes12="'+x.m+'" aria-label="'+esc(nomeMes(x.m))+': entradas '+brl0(x.eTot)+', contas '+brl0(x.tot)+'"><span class="cv">'+(x.eTot||x.tot?(x.saldo>=0?'+':'−')+kfmt(x.saldo):'')+'</span><div class="stk"><i class="e" style="height:'+(x.eTot/mx*100)+'%"></i><i class="a" style="height:'+(x.tot/mx*100)+'%"></i></div><span class="ml">'+mesCurto(x.m).slice(0,1)+'</span></button>').join('');
  const lin=mm.slice().reverse().filter(x=>x.tot||x.eTot).map(x=>'<tr'+(x.m===m?' class="sel"':'')+'><td>'+esc(mesCurto(x.m))+'/'+x.m.slice(2,4)+'</td><td class="money">'+brl0(x.eTot)+'</td><td class="money">'+brl0(x.tot)+'</td><td class="money">'+(x.saldo>=0?'+ ':'− ')+brl0(Math.abs(x.saldo))+(x.saldo<0?' '+SV.tri.replace('class="i"','class="i" style="width:13px;height:13px"'):'')+'</td></tr>').join('');
  return'<h2 class="h2">12 meses <small class="money">'+(te-tc>=0?'+ ':'− ')+brl0(Math.abs(te-tc))+'</small></h2><div class="panel"><div class="cols cols2 c12">'+cols+'</div><div class="lg2"><span><i class="e"></i>Entradas</span><span><i class="a"></i>Contas</span><span>Número de cima: sobra ou falta</span></div>'+
   '<table class="t12"><thead><tr><th>Mês</th><th>Entradas</th><th>Contas</th><th>Sobra</th></tr></thead><tbody>'+lin+'</tbody><tfoot><tr><td>Total</td><td class="money">'+brl0(te)+'</td><td class="money">'+brl0(tc)+'</td><td class="money">'+(te-tc>=0?'+ ':'− ')+brl0(Math.abs(te-tc))+'</td></tr>'+(cm?'<tr><td>Média</td><td class="money">'+brl0(te/Math.max(1,mm.filter(x=>x.eTot).length))+'</td><td class="money">'+brl0(tc/cm)+'</td><td></td></tr>':'')+'</tfoot></table></div>';
}

/* ── Casal ── */
function rCasal(){
  const el=$('#c-body');if(carregando()){el.innerHTML=skel();return}
  const m=UI.mes,c0=cfg(),A=acerto(m),k=A.k;
  let ver,fill='';
  if(!A.totCasa)ver='Nenhuma conta da casa paga ainda em '+esc(nm(m));
  else if(Math.abs(A.dif)<1)ver='Contas da casa acertadas em '+esc(nm(m));
  else{ver=esc(A.dif>0?c0.p2:c0.p1)+' deve <span class="money">'+brl(Math.abs(A.dif))+'</span> a '+esc(A.dif>0?c0.p1:c0.p2);
    const w=Math.min(50,Math.abs(A.dif)/A.totCasa*100*1.6);fill=A.dif>0?'<i class="fill" style="right:50%;width:'+w+'%"></i>':'<i class="fill" style="left:50%;width:'+w+'%"></i>'}
  let html='<div class="duo">'+['p1','p2'].map(p=>'<div class="pp"><span class="av">'+esc(iniciais(c0[p]))+'</span><span>'+esc(c0[p])+' pagou da casa</span><b class="money">'+brl(A.pcasa[p])+'</b><span>parte combinada: '+(p==='p1'?A.div:100-A.div)+'%</span></div>').join('')+'</div>';
  html+='<h2 class="h2">Acerto de '+esc(nm(m))+'</h2><div class="panel"><div class="verdict">'+ver+'</div>'+
   '<div class="tug" role="img" aria-label="'+esc(ver.replace(/<[^>]+>/g,''))+'">'+fill+'<span class="mid"></span><span class="lb l">'+esc(c0.p1)+'</span><span class="lb r">'+esc(c0.p2)+'</span></div>'+
   '<p class="muted">A barra pende para quem pagou mais do que a sua parte das contas da Casa.'+(A.feito?' Já contei <span class="money">'+brl(A.feito)+'</span> de acertos feitos.':'')+'</p>'+
   '<div class="btns" style="justify-content:flex-start;margin-top:14px">'+(S.ro||Math.abs(A.dif)<1?'':'<button class="btn sm prim" data-act="acerto">Registrar acerto</button>')+'<button class="btn sm" data-act="ir:ajustes">Mudar a divisão</button></div></div>';
  if(k.ac.length)html+='<h2 class="h2">Acertos feitos</h2><div class="rows">'+k.ac.map(c=>linha(c)).join('')+'</div>';
  html+='<h2 class="h2">Quem pagou no mês</h2><div>'+['p1','p2','pj'].map(q=>'<div class="kv"><span>'+esc(nomeT(q))+'</span><b class="money">'+brl(A.pp[q])+'</b></div>').join('')+'</div>';
  const pt={casa:0,p1:0,p2:0,pj:0};for(const c of k.it)if(!naFatura(c))pt[c.titular in pt?c.titular:'casa']+=+c.valor||0;
  const mt=Math.max(...Object.values(pt));
  html+='<h2 class="h2">De quem é cada conta</h2><div class="bars">'+TITS.map(t=>'<div class="bar"><div class="t"><span class="n">'+esc(nomeT(t))+'</span><span class="money">'+brl(pt[t])+'</span><span class="p">'+(k.tot?Math.round(pt[t]/k.tot*100):0)+'%</span></div><div class="tr" style="margin-left:0"><i style="width:'+(mt?pt[t]/mt*100:0)+'%"></i></div></div>').join('')+'</div>';
  const pe={p1:0,p2:0,pj:0,casa:0};for(const c of k.ent)pe[c.titular in pe?c.titular:'casa']+=+c.valor||0;
  if(k.eTot)html+='<h2 class="h2">Entradas de cada um</h2><div>'+['p1','p2','pj'].filter(t=>pe[t]).map(t=>'<div class="kv"><span>'+esc(nomeT(t))+'</span><b class="money">'+brl(pe[t])+'</b></div>').join('')+'</div>';
  el.innerHTML=html+'<div style="height:16px"></div>';
}

/* ── Fixas ── */
function rFixas(){
  const el=$('#x-body');if(carregando()){el.innerHTML=skel();return}
  const fs=Object.values(S.fixas).sort((a,b)=>(+a.dia||0)-(+b.dia||0)||(a.desc||'').localeCompare(b.desc||''));
  const sai=fs.filter(f=>f.tipo!=='entrada'),ent=fs.filter(f=>f.tipo==='entrada');
  const ts=sai.filter(f=>f.ativa!==false).reduce((s,f)=>s+(+f.valor||0),0),te=ent.filter(f=>f.ativa!==false).reduce((s,f)=>s+(+f.valor||0),0);
  const lst=a=>'<div class="rows">'+a.map(f=>'<div class="row'+(f.ativa===false?' off':'')+'" data-fixa="'+esc(f.id)+'" role="button" tabindex="0">'+tile(f.cat)+'<div class="rm"><b>'+esc(f.desc)+'</b><small>'+esc(['todo dia '+(+f.dia||1),nomeT(f.titular),f.tipo==='entrada'?'':FORMA[f.forma]||''].filter(Boolean).join(' · '))+'</small></div><div class="rv"><span class="money">'+brl(f.valor)+'</span></div><button class="toggle'+(f.ativa===false?'':' on')+'" data-act="liga" role="switch" aria-checked="'+(f.ativa!==false)+'" aria-label="'+esc(f.desc)+' ligada"><span></span></button></div>').join('')+'</div>';
  let html='<div class="blk"><div class="blk-h">Todo mês</div><div class="big">'+bigNum(ts)+'</div><div class="sub">'+plural(sai.filter(f=>f.ativa!==false).length,'conta fixa ligada','contas fixas ligadas')+(te?' · entradas fixas <b class="money">'+brl0(te)+'</b>':'')+'</div><p class="hint">Entram sozinhas em cada mês com o valor previsto. Quando a conta chegar, você ajusta o valor daquele mês.</p></div>';
  html+='<div class="blk"><div class="blk-h">Contas fixas <small>'+sai.length+'</small></div>'+(sai.length?lst(sai):'<p class="muted">Plano de saúde, condomínio, INSS e luz costumam entrar aqui.</p>')+(S.ro?'':'<div style="margin-top:14px"><button class="btn sm prim" data-act="nova-fixa">Nova conta fixa</button></div>')+'</div>';
  html+='<div class="blk"><div class="blk-h">Entradas fixas <small>'+ent.length+'</small></div>'+(ent.length?lst(ent):'<p class="muted">Salário, pró-labore ou um plantão fixo que cai todo mês.</p>')+(S.ro?'':'<div style="margin-top:14px"><button class="btn sm" data-act="nova-fixa-e">Nova entrada fixa</button></div>')+'</div>';
  el.innerHTML=html;
}

/* ── Ajustes ── */
function rAjustes(){
  const el=$('#a-body');if(el.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select'))return;
  const c0=cfg();
  const conta=S.backend==='supa'&&S.user?'<div class="set"><h3>Sua conta</h3><div class="kv"><span>Entrou como</span><b>'+esc(S.user.email||'')+'</b></div><div class="fld" style="margin-top:14px"><label for="a-pw">Criar ou trocar a senha</label><input class="inp" id="a-pw" type="password" autocomplete="new-password" placeholder="pelo menos 8 caracteres"></div><div class="fld"><label for="a-pw2">Repita a senha</label><input class="inp" id="a-pw2" type="password" autocomplete="new-password"></div><p class="hint" style="margin:-6px 0 12px">Com a senha, você entra direto pelo e-mail e senha, sem esperar link.</p><div class="btns" style="justify-content:flex-start"><button class="btn sm prim" type="button" data-act="senha">Salvar senha</button><button class="btn sm" type="button" data-act="sair">Sair deste aparelho</button></div></div>':'';
  const ondeTxt=S.backend==='supa'?'As contas ficam no banco de dados de vocês e só abrem para os dois e-mails liberados. Cada um vê as mudanças do outro em segundos.'
    :S.mode==='db'?'As contas ficam guardadas junto com esta página e aparecem para quem você convidar como editor.':'Agora as contas ficam só neste aparelho.';
  el.innerHTML=conta+
  '<div class="set"><h3>Quem está usando este aparelho</h3><div class="segs" id="a-me">'+['p1','p2'].map(p=>'<button type="button" data-v="'+p+'" class="'+(UI.me===p?'on':'')+'">'+esc(c0[p])+'</button>').join('')+'</div><p class="hint">Quando você marca uma conta como paga, ela fica no nome de quem está usando.</p></div>'+
  '<div class="set"><h3>Aparência</h3><div class="segs" id="a-tema">'+[['auto','Automática'],['light','Clara'],['dark','Escura']].map(([v,n])=>'<button type="button" data-v="'+v+'" class="'+(UI.tema===v?'on':'')+'">'+n+'</button>').join('')+'</div>'+
  '<div class="fl" style="margin:16px 0 8px">Cores</div><div class="pal-grid" id="a-pal">'+PALETAS.map(([id,n,d,c])=>'<button type="button" class="pal'+(UI.paleta===id?' on':'')+'" data-v="'+id+'" aria-pressed="'+(UI.paleta===id)+'"><span class="pal-sw">'+c.map(x=>'<i style="background:'+x+'"></i>').join('')+'</span><span><b>'+n+'</b><small>'+d+'</small></span></button>').join('')+'</div><p class="hint">Em todas, pago é azul e vencida é laranja, sempre com símbolo e palavra.</p>'+
  '<div class="fl" style="margin:16px 0 8px">Tamanho da lista</div><div class="segs" id="a-dens">'+[['conf','Confortável'],['comp','Compacta']].map(([v,n])=>'<button type="button" data-v="'+v+'" class="'+((UI.compacto?'comp':'conf')===v?'on':'')+'">'+n+'</button>').join('')+'</div><p class="hint">Confortável tem linhas maiores, boas para tocar. Compacta mostra mais contas por tela.</p></div>'+
  '<div class="set"><h3>Nomes e divisão</h3><div class="fld"><label for="a-p1">Você</label><input class="inp" id="a-p1" value="'+esc(c0.p1)+'"></div><div class="fld"><label for="a-p2">Sua esposa</label><input class="inp" id="a-p2" value="'+esc(c0.p2)+'"></div><div class="fld"><label for="a-pj">Empresa</label><input class="inp" id="a-pj" value="'+esc(c0.pj)+'"></div>'+
  '<div class="fld" style="margin-bottom:0"><label for="a-div">Quanto '+esc(c0.p1)+' paga das contas da Casa (%)</label><input class="inp" id="a-div" type="number" inputmode="numeric" min="0" max="100" value="'+(+c0.divisao)+'"><p class="hint">Usado no acerto, na aba Casal.</p></div></div>'+
  '<div class="set"><h3>Orçamento por mês</h3><p class="hint" style="margin:-4px 0 12px">Deixe em branco o que não quer controlar.</p><div class="orcg"><span><b>Teto do mês (total)</b></span><input class="inp" data-orc="meta" inputmode="decimal" placeholder="R$" aria-label="Teto do mês" value="'+esc(valorIn(c0.meta))+'">'+
   catsDe('s').map(([id,n,c,p])=>'<span><svg viewBox="0 0 24 24" style="--c:'+c+'"><path d="'+p+'"/></svg>'+esc(n)+'</span><input class="inp" data-orc="'+id+'" inputmode="decimal" placeholder="R$" aria-label="Orçamento de '+esc(n)+'" value="'+esc(valorIn(c0.orc[id]))+'">').join('')+'</div></div>'+
  '<div class="set"><h3>Avisos de vencimento</h3><label class="ck" style="margin:0"><input type="checkbox" id="a-aviso"'+(UI.aviso?' checked':'')+'> Avisar no celular das contas que vencem amanhã e hoje</label><p class="hint">O aviso aparece quando o app abre ou volta para a tela, uma vez por dia. '+(aviso.suportado()?'':'Este navegador não mostra avisos; aparece só dentro do app.')+'</p></div>'+
  '<div class="set"><h3>Levar para fora</h3><p class="hint" style="margin:-4px 0 12px">Planilha com todas as contas, ou os vencimentos de 3 meses para a agenda do celular, com aviso na véspera.</p><div class="btns" style="justify-content:flex-start"><button class="btn sm" type="button" data-act="csv">'+SV.down2+'Planilha (CSV)</button><button class="btn sm" type="button" data-act="ics">'+SV.cal+'Vencimentos na agenda</button></div></div>'+
  '<div class="set"><h3>Cópia de segurança</h3><p class="hint" style="margin:-4px 0 10px">Baixe um arquivo com tudo para guardar no Drive, ou cole uma cópia para trazer as contas de volta.'+(UI.ultCopia?' Última cópia baixada em '+esc(UI.ultCopia.split('-').reverse().join('/'))+'.':'')+'</p><div class="btns" style="justify-content:flex-start"><button class="btn sm" type="button" data-act="baixar-copia">'+SV.down2+'Baixar cópia</button><button class="btn sm" type="button" data-act="exportar">Copiar dados</button><button class="btn sm" type="button" data-act="mostrar-imp">Colar uma cópia</button></div><div id="a-imp"></div></div>'+
  '<div class="set"><h3>Onde ficam os dados</h3><p class="muted">'+ondeTxt+'</p></div>'+
  (S.ro?'':'<div class="set"><h3>Exemplos</h3><div class="btns" style="justify-content:flex-start"><button class="btn sm" type="button" data-act="exemplo">Carregar exemplos</button><button class="btn sm danger" type="button" data-act="limpar-ex">Apagar exemplos</button></div></div>')+
  '<div class="set"><p class="hint" style="margin:0">Contaê! · versão 4</p></div>';
}
