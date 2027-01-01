/* ── lançar escrevendo ou falando ── */
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const KW=[['impostos',/\b(inss|das|imposto|impostos|iptu|ipva|irpf|darf|simples|iss)\b/],
 ['cartao',/\bfatura\b/],
 ['consumo',/\b(luz|energia|cemig|agua|copasa|internet|wifi|celular|telefone|gas|vivo|claro|tim|oi)\b/],
 ['saude',/\b(plano|unimed|saude|medic\w*|farmacia|remedio\w*|dentista|consulta|exame\w*|hospital|psicolog\w*|terapia)\b/],
 ['moradia',/\b(condominio|aluguel|financiamento|faxina|diarista|reforma|seguro casa|casa)\b/],
 ['mercado',/\b(mercado|supermercado|sacolao|padaria|feira|hortifruti|acougue|compras|atacado)\b/],
 ['transporte',/\b(gasolina|combustivel|uber|99|estacionamento|pedagio|carro|mecanico|oficina|onibus|metro|ipva)\b/],
 ['educacao',/\b(escola|curso|faculdade|livro\w*|ingles|mensalidade|congresso|residencia|apostila)\b/],
 ['lazer',/\b(cinema|restaurante|jantar|almoco|bar|viagem|show|netflix|spotify|streaming|academia|lazer|ifood|delivery|presente)\b/],
 ['clinica',/\b(clinica|santhe|sante|autoclave|contador|contabilidade|sala|insumo\w*|pro.?labore)\b/]];
const LIGA=new Set(['de','do','da','dos','das','no','na','em','pra','para','o','a','e','por','com','r$','reais','real','vence','vencimento','venc']);
function interpretar(txt){
  const tk=String(txt||'').trim().split(/\s+/).filter(Boolean),n=tk.map(norm),usado=new Array(tk.length).fill(false);
  const c0=cfg(),h=hojeStr(),r={status:'pendente',rep:'unica',parc:0,forma:'',titular:'',cat:'',venc:'',valor:0};
  const marca=(...is)=>is.forEach(i=>usado[i]=true);
  let dia=0;
  for(let i=0;i<tk.length;i++){const t=n[i];if(usado[i])continue;
    if(/^(pago|paga|paguei|pagou|quitado|quitada)$/.test(t)){r.status='pago';marca(i);continue}
    if(t==='hoje'){r.venc=h;marca(i);continue}
    if(t==='amanha'){const d=new Date(utc(h)+864e5);r.venc=d.toISOString().slice(0,10);marca(i);continue}
    if(t==='ontem'){const d=new Date(utc(h)-864e5);r.venc=d.toISOString().slice(0,10);marca(i);continue}
    if(t==='dia'&&/^\d{1,2}$/.test(n[i+1]||'')&&+n[i+1]>=1&&+n[i+1]<=31){dia=+n[i+1];marca(i,i+1);continue}
    let mm=t.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if(mm&&+mm[1]>=1&&+mm[1]<=31&&+mm[2]>=1&&+mm[2]<=12){let y=mm[3]?+mm[3]:+h.slice(0,4);if(y<100)y+=2000;if(!mm[3]&&dDiff(h,y+'-'+pad(+mm[2])+'-'+pad(+mm[1]))>180)y--;r.venc=y+'-'+pad(+mm[2])+'-'+pad(Math.min(+mm[1],diasNoMes(y+'-'+pad(+mm[2]))));marca(i);continue}
    mm=t.match(/^(\d{1,2})x$/);if(mm&&+mm[1]>=2){r.rep='parc';r.parc=+mm[1];marca(i);if(n[i-1]==='em')marca(i-1);continue}
    if(/^\d{1,2}$/.test(t)&&/^(x|vezes|parcelas)$/.test(n[i+1]||'')&&+t>=2){r.rep='parc';r.parc=+t;marca(i,i+1);if(n[i-1]==='em')marca(i-1);continue}
    if(t==='todo'&&/^(mes|mes,)$/.test(n[i+1]||'')){r.rep='mensal';marca(i,i+1);continue}
    if(/^(mensal|fixa|fixo|mensalmente)$/.test(t)){r.rep='mensal';marca(i);continue}
    if(/^(cartao|credito)$/.test(t)){r.forma='cartao';marca(i);continue}
    if(t==='pix'){r.forma='pix';marca(i);continue}
    if(t==='boleto'){r.forma='boleto';marca(i);continue}
    if(t==='debito'){r.forma='debito';marca(i);continue}
    if(t==='dinheiro'){r.forma='dinheiro';marca(i);continue}
    if(/^(pj|empresa|cnpj)$/.test(t)){r.titular='pj';marca(i);continue}
    if(t==='casa'&&!r.titular&&i===tk.length-1){r.titular='casa';marca(i);continue}
    for(const p of['p1','p2']){const nm=norm(c0[p]).split(/\s+/)[0];if(nm&&nm.length>2&&t===nm){r.titular=p;marca(i);if(/^(d[oa]|pra|para)$/.test(n[i-1]||''))marca(i-1)}}
  }
  // valor: o último número que sobrou (aceita 1.234,56 · 1234,5 · 318 · r$318)
  for(let i=tk.length-1;i>=0;i--){if(usado[i])continue;const t=n[i].replace(/^r\$/,'');
    if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+(,\d{1,2})?$|^\d+\.\d{1,2}$/.test(t)){const v=t.includes(',')?parseValor(t):(/^\d{1,3}(\.\d{3})+$/.test(t)?parseValor(t.replace(/\./g,'')+''):parseFloat(t));
      if(v>0){r.valor=r2(v);marca(i);if(n[i-1]==='r$')marca(i-1);
        if(n[i+1]==='mil'){r.valor=r2(r.valor*1000);marca(i+1)}break}}}
  const full=n.join(' ');
  const ENT=/\b(recebi|receber|recebido|recebida|salario|plantao|plantoes|entrada|rendimento|rendimentos|reembolso|prolabore|pro-labore)\b/;
  if(ENT.test(full)&&!/\b(inss|das)\b/.test(full)){
    r.tipo='entrada';
    for(let i=0;i<tk.length;i++){if(/^(recebi|recebido|recebida)$/.test(n[i])){r.status='pago';usado[i]=true}else if(/^(receber|entrada)$/.test(n[i]))usado[i]=true}
    r.cat=/\bplanto(es|e)?|plantao\b/.test(full)?'plantao':/\bsalario\b/.test(full)?'salario':/\b(rendimento|rendimentos|cdb|tesouro)\b/.test(full)?'rendimento':/\b(clinica|santhe|sante|prolabore|pro-labore)\b/.test(full)?'clinicaE':'outrosE';
    if(r.cat==='clinicaE'&&!r.titular)r.titular='pj';
    if(!r.titular||r.titular==='casa')r.titular=r.cat==='clinicaE'?'pj':UI.me;
    if(r.rep==='parc'){r.rep='unica';r.parc=0}
    r.forma='transf';
  }else{
  for(const[id,re]of KW)if(re.test(full)){r.cat=id;break}
  if(!r.cat&&r.titular==='pj')r.cat='clinica';
  if(!r.titular&&/\b(clinica|santhe|sante)\b/.test(full))r.titular='pj';
  if(!r.titular)r.titular=r.cat==='clinica'?'pj':'casa';
  if(!r.cat)r.cat='outros';
  if(r.cat==='cartao'&&r.forma==='cartao')r.forma='debito';
  if(!r.forma)r.forma=r.cat==='cartao'?'debito':'pix';
  }
  if(!r.venc){if(dia){const mBase=UI.mes;r.venc=mBase+'-'+pad(Math.min(dia,diasNoMes(mBase)))}
    else r.venc=UI.mes===mesDe(h)?h:UI.mes+'-'+pad(Math.min(10,diasNoMes(UI.mes)))}
  // descrição: o que sobrou, sem palavras de ligação nas pontas
  let ws=tk.filter((_,i)=>!usado[i]);
  while(ws.length>1&&LIGA.has(norm(ws[0])))ws.shift();
  while(ws.length>1&&LIGA.has(norm(ws[ws.length-1])))ws.pop();
  if(ws.length===1&&LIGA.has(norm(ws[0]))&&norm(ws[0])!=='das')ws=[];
  let desc=ws.join(' ').replace(/\s+/g,' ').trim();
  if(!desc)desc=cat(r.cat).n;
  if(r.tipo==='entrada'&&r.cat==='plantao'&&!/plant/i.test(desc))desc='Plantão '+desc;
  desc=desc.replace(/\b(inss|das|iptu|ipva|irpf|darf|iss|pj|cnpj)\b/gi,w=>w.toUpperCase());
  r.desc=desc.charAt(0).toUpperCase()+desc.slice(1);
  if(r.status==='pago'&&!/hoje|ontem|amanha|\d/.test(full.replace(String(r.valor),'')))r.venc=r.venc||h;
  return r;
}
