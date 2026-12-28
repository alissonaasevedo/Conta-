/* ── exemplos ── */
function genExemplo(h){
  const m0=mesDe(h),dh=+h.slice(8),ini=addMes(m0,-5);let s=7;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  const F=[['ex-plano','Plano de saúde','saude','casa',1890,10,'boleto','p1'],['ex-cond','Condomínio','moradia','casa',780,5,'boleto','p2'],['ex-luz','Conta de luz','consumo','casa',318,15,'debito','p1'],['ex-agua','Conta de água','consumo','casa',142,18,'debito','p2'],['ex-net','Internet e celulares','consumo','casa',229.9,12,'debito','p2'],['ex-fatura','Fatura do cartão','cartao','casa',3200,8,'debito','p2'],['ex-inss','INSS (carnê)','impostos','p2',303.6,15,'boleto','p2'],['ex-das','DAS do Simples','impostos','pj',1240,20,'boleto','pj'],['ex-insspj','INSS do pró-labore','impostos','pj',330,20,'boleto','pj'],['ex-sala','Aluguel da sala','clinica','pj',2400,5,'boleto','pj'],['ex-contab','Contador','clinica','pj',650,10,'pix','pj']];
  const fixas=F.map(([id,desc,cat,titular,valor,dia,forma])=>({id,desc,cat,titular,valor,dia,forma,ativa:true,desde:ini,exemplo:true}));
  fixas.push({id:'ex-sal1',tipo:'entrada',desc:'Salário da residência',cat:'salario',titular:'p1',valor:4106,dia:5,forma:'transf',ativa:true,desde:ini,exemplo:true},{id:'ex-sal2',tipo:'entrada',desc:'Salário',cat:'salario',titular:'p2',valor:6200,dia:5,forma:'transf',ativa:true,desde:ini,exemplo:true},{id:'ex-prol',tipo:'entrada',desc:'Pró-labore da clínica',cat:'clinicaE',titular:'pj',valor:3000,dia:10,forma:'transf',ativa:true,desde:ini,exemplo:true});
  const contas=[];const pg=(c,por)=>({...c,status:'pago',pagoEm:c.venc,pagoPor:por});
  for(let k=-5;k<=0;k++){const m=addMes(m0,k);
    for(const [id,desc,cat,titular,valor,dia,forma,por] of F){const d=Math.min(dia,diasNoMes(m));if(k===0&&d>=dh)continue;
      let v=valor;if(id==='ex-luz'||id==='ex-agua'||id==='ex-fatura')v=r2(valor*(.82+rnd()*.36));
      const c={id:'f_'+id+'_'+m,fixaId:id,mes:m,desc,cat,titular,valor:v,venc:m+'-'+pad(d),forma,exemplo:true};
      contas.push(k===0&&id==='ex-cond'?{...c,status:'pendente'}:pg(c,por))}
    for(const[fid,dia]of[['ex-sal1',5],['ex-sal2',5],['ex-prol',10]]){const f=fixas.find(x=>x.id===fid);const d=Math.min(dia,diasNoMes(m));if(k===0&&d>=dh)continue;contas.push({id:'f_'+fid+'_'+m,fixaId:fid,mes:m,tipo:'entrada',desc:f.desc,cat:f.cat,titular:f.titular,valor:f.valor,venc:m+'-'+pad(d),forma:'transf',status:'pago',pagoEm:m+'-'+pad(d),exemplo:true})}
    [[4,'Plantão UPA São Benedito',1450],[11,'Plantão UPA Acrízio Menezes',1300],[18,'Plantão UPA São Benedito',1600],[25,'Plantão UPA São Benedito',1450]].forEach(([d,desc,v],i)=>{const dd=Math.min(d,diasNoMes(m));if(k===0&&dd>dh+10)return;contas.push({id:'ex-pl-'+m+'-'+i,tipo:'entrada',desc,cat:'plantao',titular:'p1',valor:v,venc:m+'-'+pad(dd),forma:'transf',status:k<0||dd<dh?'pago':'pendente',...(k<0||dd<dh?{pagoEm:m+'-'+pad(dd)}:{}),exemplo:true})});
    if(k<0)contas.push({id:'ex-ac-'+m,tipo:'acerto',desc:'Acerto',de:'p2',para:'p1',valor:r2(300+rnd()*200),venc:m+'-'+pad(diasNoMes(m)),status:'pago',titular:'casa',cat:'outros',exemplo:true});
    const av=[[3,'Supermercado','mercado','casa',420,'pix','p2'],[12,'Supermercado','mercado','casa',610,'pix','p1'],[24,'Sacolão e padaria','mercado','casa',210,'pix','p2'],[7,'Curso de inglês','educacao','p2',450,'boleto','p2'],[16,'Combustível','transporte','casa',260,'debito','p1'],[19,'Farmácia','saude','casa',95,'cartao','p1'],[26,'Jantar fora','lazer','casa',180,'cartao','p2']];
    av.forEach(([d,desc,cat,titular,valor,forma,por],i)=>{const dd=Math.min(d,diasNoMes(m));const v=r2(valor*(.85+rnd()*.3));const c={id:'ex-'+m+'-'+i,desc,cat,titular,valor:v,venc:m+'-'+pad(dd),forma,exemplo:true};
      if(k===0&&dd>dh+6)return;contas.push(k<0||dd<dh?pg(c,por):{...c,status:'pendente'})})}
  const ma=addMes(m0,-2);for(let i=1;i<=6;i++){const m=addMes(ma,i-1);const c={id:'ex-autoclave-'+i,desc:'Autoclave da clínica',cat:'clinica',titular:'pj',valor:540,venc:m+'-22',forma:'boleto',grupo:'ex-autoclave',parcela:i+'/6',exemplo:true};contas.push(m<m0?pg(c,'pj'):{...c,status:'pendente'})}
  return{fixas,contas};
}
async function carregarExemplos(){
  if(S.ro)return;const e=genExemplo(hojeStr());toast('Carregando exemplos…');
  for(const f of e.fixas)await gravar('fixas',f);for(const c of e.contas)await gravar('contas',c);
  UI.mes=mesDe(hojeStr());toast('Exemplos carregados');render();
}
async function limparExemplos(){
  const cs=Object.values(S.contas).filter(c=>c.exemplo),fs=Object.values(S.fixas).filter(f=>f.exemplo);
  if(!cs.length&&!fs.length){toast('Não há exemplos para apagar');return}
  if(!await ask('Apagar '+(cs.length+fs.length)+' itens de exemplo? O que você lançou continua.','Apagar'))return;
  for(const c of cs)await apagar('contas',c.id);for(const f of fs)await apagar('fixas',f.id);toast('Exemplos apagados');
}

/* ── cópia ── */
function exportar(){
  const txt=dadosTxt();
  const box=$('#a-imp');box.innerHTML='<pre class="json"></pre>';box.querySelector('pre').textContent=txt.slice(0,4000)+(txt.length>4000?'…':'');
  navigator.clipboard.writeText(txt).then(()=>toast('Dados copiados. Cole num lugar seguro.'),()=>toast('Não deu para copiar aqui. Selecione o texto acima.'));
}
function dadosTxt(){return JSON.stringify({app:'contae',versao:1,em:new Date().toISOString(),cfg:S.cfg,fixas:Object.values(S.fixas),contas:Object.values(S.contas)})}
function baixarCopia(){baixar('contae-copia-'+hojeStr()+'.json','application/json',dadosTxt());UI.ultCopia=hojeStr();saveUI()}
function mostrarImp(){$('#a-imp').innerHTML='<textarea class="inp" id="a-txt" style="height:120px;margin-top:10px" placeholder="Cole aqui a cópia"></textarea><button class="btn wide" type="button" data-act="importar" style="margin-top:8px">Trazer contas desta cópia</button>'}
async function importar(){
  let j;try{j=JSON.parse($('#a-txt').value)}catch(e){toast('Esse texto não é uma cópia do Contaê!');return}
  const ok=o=>o&&typeof o==='object'&&typeof o.id==='string'&&/^[A-Za-z0-9_\-.~:@+]{1,120}$/.test(o.id);
  const fs=(Array.isArray(j.fixas)?j.fixas:[]).filter(ok),cs=(Array.isArray(j.contas)?j.contas:[]).filter(o=>ok(o)&&okData(o.venc));
  if(!fs.length&&!cs.length){toast('Nenhuma conta encontrada na cópia');return}
  if(!await ask('Trazer '+cs.length+' contas e '+fs.length+' fixas? Itens com o mesmo código serão substituídos.','Trazer'))return;
  for(const f of fs)await gravar('fixas',f);for(const c of cs)await gravar('contas',c);
  if(j.cfg&&typeof j.cfg==='object')await gravarCfg({...cfg(),...j.cfg});toast('Contas trazidas');
}

/* ── diálogo e aviso ── */
function ask3(msg,a,b){$('#dlg-p').textContent=msg;$('#dlg-y').textContent=a;const x=document.createElement('button');x.className='btn';x.id='dlg-2';x.textContent=b;$('#dlg-y').before(x);$('#dlg').classList.add('on');
  return new Promise(r=>{dlgRes=v=>{x.remove();r(v===true?1:v===2?2:0)};x.onclick=()=>fimDlg(2)})}
let dlgRes=null;
function ask(msg,ok){const x=$('#dlg-2');if(x)x.remove();$('#dlg-p').textContent=msg;$('#dlg-y').textContent=ok||'Confirmar';$('#dlg').classList.add('on');$('#dlg-y').focus();return new Promise(r=>{dlgRes=r})}
function fimDlg(v){$('#dlg').classList.remove('on');if(dlgRes){dlgRes(v);dlgRes=null}}
let tT=null,tUndo=null;
function toast(msg,undo){$('#toast-t').textContent=msg;tUndo=undo||null;$('#toast-b').hidden=!undo;$('#toast').classList.add('on');clearTimeout(tT);tT=setTimeout(()=>$('#toast').classList.remove('on'),undo?5000:2600)}

/* ── avisos de vencimento ── */
const aviso={
  suportado(){return 'Notification' in window&&'serviceWorker' in navigator},
  itens(){const h=hojeStr(),am=new Date(utc(h)+864e5).toISOString().slice(0,10),out=[];
    for(const m of new Set([mesDe(h),mesDe(am)]))for(const c of itensMes(m))if(ehSaida(c)&&!naFatura(c)&&c.status!=='pago'&&!c.exemplo&&(c.venc===h||c.venc===am))out.push(c);
    return{h,am,hoje:out.filter(c=>c.venc===h),amanha:out.filter(c=>c.venc===am)}},
  async ligar(on){
    if(!on){UI.aviso=false;saveUI();toast('Avisos desligados');return}
    if(!aviso.suportado()){UI.aviso=true;saveUI();toast('Este navegador não mostra avisos; aviso só dentro do app');return}
    let p=Notification.permission;if(p==='default')try{p=await Notification.requestPermission()}catch(e){}
    if(p!=='granted'){UI.aviso=false;saveUI();const b=$('#a-aviso');if(b)b.checked=false;toast('O celular não deu permissão para avisos. Libere nas configurações do navegador.');return}
    UI.aviso=true;saveUI();delete localStorage['contae.aviso.dia'];toast('Avisos ligados');aviso.checar();
  },
  async checar(){
    if(!UI.aviso||!S.loaded)return;const{h,hoje,amanha}=aviso.itens();if(!hoje.length&&!amanha.length)return;
    if(localStorage.getItem('contae.aviso.dia')===h)return;localStorage.setItem('contae.aviso.dia',h);
    const tit=hoje.length&&amanha.length?plural(hoje.length+amanha.length,'conta vence','contas vencem')+' hoje e amanhã':hoje.length?plural(hoje.length,'conta vence','contas vencem')+' hoje':plural(amanha.length,'conta vence','contas vencem')+' amanhã';
    const corpo=[...hoje,...amanha].slice(0,4).map(c=>(c.desc||'Conta')+' · '+brl(c.valor)+(c.venc===h?' (hoje)':'')).join('\n')+(hoje.length+amanha.length>4?'\n…':'');
    try{if(Notification.permission==='granted'){const r=await navigator.serviceWorker.ready;await r.showNotification(tit,{body:corpo,icon:'icons/icon-192.png',badge:'icons/favicon-32.png',tag:'contae-venc',data:{url:location.pathname+'#mes'}});return}}catch(e){}
    toast(tit);
  }
};
