
/* ── regras ── */
function itensMes(m){
  const out=[];
  for(const c of Object.values(S.contas)){if(!okData(c.venc)||mesDe(c.venc)!==m||c.pulada)continue;out.push(c)}
  for(const f of Object.values(S.fixas)){
    if(f.ativa===false||(f.desde&&m<f.desde)||(f.ate&&m>f.ate))continue;
    const id='f_'+f.id+'_'+m;if(S.contas[id])continue;
    const dia=Math.min(+f.dia||1,diasNoMes(m));
    const o={id,virtual:true,fixaId:f.id,mes:m,desc:f.desc,cat:f.cat,titular:f.titular,valor:+f.valor||0,venc:m+'-'+pad(dia),status:'pendente',forma:f.forma,exemplo:!!f.exemplo};
    if(f.tipo==='entrada')o.tipo='entrada';if(f.pix)o.pix=f.pix;
    out.push(o);
  }
  return out.sort((a,b)=>a.venc<b.venc?-1:a.venc>b.venc?1:(a.desc||'').localeCompare(b.desc||''));
}
const naFatura=c=>ehSaida(c)&&c.forma==='cartao'&&c.cat!=='cartao';
function estado(c){if(c.status==='pago')return'paga';const h=hojeStr();if(c.venc<h)return'vencida';if(c.venc===h)return'hoje';return'aberta'}
function metr(m){
  const all=itensMes(m),h=hojeStr();
  const r={all,it:all.filter(ehSaida),ent:all.filter(ehEnt),ac:all.filter(ehAcerto),tot:0,pago:0,aPagar:0,venc:0,nVenc:0,prox:0,nProx:0,nPago:0,nAberto:0,fat:0,nFat:0,fatura:0,eTot:0,eRec:0,eFalta:0};
  for(const c of r.it){const v=+c.valor||0;if(naFatura(c)){r.fat+=v;r.nFat++;continue}
    if(c.cat==='cartao')r.fatura+=v;
    r.tot+=v;if(c.status==='pago'){r.pago+=v;r.nPago++}else{r.aPagar+=v;r.nAberto++;if(c.venc<h){r.venc+=v;r.nVenc++}else if(dDiff(h,c.venc)<=7){r.prox+=v;r.nProx++}}}
  for(const c of r.ent){const v=+c.valor||0;r.eTot+=v;if(c.status==='pago')r.eRec+=v;else r.eFalta+=v}
  r.saldo=r.eTot-r.tot;
  return r;
}
function acerto(m){
  const k=metr(m),c0=cfg(),pcasa={p1:0,p2:0},pp={p1:0,p2:0,pj:0};
  for(const c of k.it){if(c.status!=='pago'||naFatura(c))continue;const q=c.pagoPor in pp?c.pagoPor:null;if(!q)continue;pp[q]+=+c.valor||0;if(c.titular==='casa'&&q!=='pj')pcasa[q]+=+c.valor||0}
  const totCasa=pcasa.p1+pcasa.p2,div=Math.min(100,Math.max(0,+c0.divisao||50));
  let dif=pcasa.p1-totCasa*div/100,feito=0;
  for(const a of k.ac){const v=+a.valor||0;if(a.de==='p2'&&a.para==='p1'){dif-=v;feito+=v}else if(a.de==='p1'&&a.para==='p2'){dif+=v;feito+=v}}
  return{k,pcasa,pp,totCasa,div,dif:r2(dif),feito};
}
function insights(m,k){
  const out=[],h=hojeStr(),c0=cfg(),it=k.it.filter(c=>!naFatura(c));
  const venc=it.filter(c=>estado(c)==='vencida');
  if(venc.length===1){const c=venc[0],d=-dDiff(h,c.venc);out.push({w:1,i:'tri',b:(c.desc||'Conta')+' venceu '+(d===1?'ontem':'há '+d+' dias'),s:'<b class="money">'+brl(c.valor)+'</b> · toque para ver',act:'ver-venc'})}
  else if(venc.length>1)out.push({w:1,i:'tri',b:venc.length+' contas vencidas',s:'<b class="money">'+brl(soma(venc))+'</b> no total · toque para ver',act:'ver-venc'});
  if(m===mesDe(h)){const at=atrasadas(m);if(at.length){const mm=mesDe(at[0].venc);out.push({w:1,i:'tri',b:plural(at.length,'conta ficou','contas ficaram')+' sem pagar em meses anteriores',s:'<b class="money">'+brl(soma(at))+'</b> · a mais antiga é de '+MESES[+mm.slice(5,7)-1]+' · toque para ver',act:'mes-atr:'+mm})}}
  const hj=it.filter(c=>estado(c)==='hoje');
  if(hj.length)out.push({w:1,i:'clock',b:hj.length===1?(hj[0].desc||'Conta')+' vence hoje':hj.length+' contas vencem hoje',s:'<b class="money">'+brl(soma(hj))+'</b>',act:'abertas'});
  if(k.nProx)out.push({i:'cal',b:plural(k.nProx,'conta vence','contas vencem')+' em 7 dias',s:'<b class="money">'+brl(k.prox)+'</b> para separar',act:'abertas'});
  if(k.eTot&&k.tot){out.push(k.saldo>=0?{g:1,i:'inc',b:'Sobra prevista no mês',s:'Entradas menos contas: <b class="money">'+brl0(k.saldo)+'</b>',act:'ir:resumo'}:{w:1,i:'down',b:'As contas passam das entradas',s:'Faltam <b class="money">'+brl0(-k.saldo)+'</b> no mês',act:'ir:resumo'})}
  const now={};for(const c of it)now[c.cat]=(now[c.cat]||0)+(+c.valor||0);
  const hist={};for(let i=1;i<=3;i++){const p={};for(const c of itensMes(addMes(m,-i)))if(ehSaida(c)&&!naFatura(c))p[c.cat]=(p[c.cat]||0)+(+c.valor||0);for(const[id,v]of Object.entries(p))(hist[id]=hist[id]||[]).push(v)}
  const var_=[];for(const[id,v]of Object.entries(now)){const hs=hist[id];if(!hs||hs.length<2)continue;const md=hs.reduce((a,b)=>a+b,0)/hs.length;if(md<=0)continue;const p=Math.round((v-md)/md*100);if(Math.abs(p)>=15&&Math.abs(v-md)>=50)var_.push({id,v,md,p})}
  var_.sort((a,b)=>Math.abs(b.v-b.md)-Math.abs(a.v-a.md));
  for(const x of var_.slice(0,2))out.push({w:x.p>0?1:0,g:x.p<0?1:0,i:x.p>0?'up':'down',b:cat(x.id).n+' '+(x.p>0?x.p+'% acima':(-x.p)+'% abaixo')+' da média',s:'<b class="money">'+brl0(x.v)+'</b> neste mês, média de <b class="money">'+brl0(x.md)+'</b>',act:'ir:resumo'});
  for(const[id,o]of Object.entries(c0.orc)){const v=now[id]||0;if(!o||v<o*.8)continue;out.push({w:v>o?1:0,i:'gauge',b:v>o?cat(id).n+' passou do orçamento':cat(id).n+' usou '+Math.round(v/o*100)+'% do orçamento',s:'<b class="money">'+brl0(v)+'</b> de <b class="money">'+brl0(o)+'</b>',act:'ir:resumo'})}
  const meta=+c0.meta||0;if(meta&&k.tot>meta)out.push({w:1,i:'gauge',b:'O mês passou do teto',s:'<b class="money">'+brl0(k.tot)+'</b> para um teto de <b class="money">'+brl0(meta)+'</b>',act:'ir:resumo'});
  const gr={};for(const c of Object.values(S.contas)){if(!c.grupo||!c.parcela)continue;const[i,n]=c.parcela.split('/').map(Number);if(i===n)gr[c.grupo]=c}
  for(const c of Object.values(gr)){const mc=mesDe(c.venc);if(mc===m||mc===addMes(m,1))out.push({g:1,i:'flag',b:'Última parcela de '+(c.desc||'compra')+' em '+MESES[+mc.slice(5,7)-1],s:'Depois disso, <b class="money">'+brl(c.valor)+'</b> a menos por mês'})}
  const ac=acerto(m);if(Math.abs(ac.dif)>=1&&ac.totCasa){const c1=cfg();out.push({i:'swap',b:'Acerto do casal: '+(ac.dif>0?c1.p2+' deve a '+c1.p1:c1.p1+' deve a '+c1.p2),s:'<b class="money">'+brl(Math.abs(ac.dif))+'</b> das contas da casa',act:'ir:casal'})}
  if(!out.length)out.push(k.tot?{g:1,i:'ok',b:'Tudo em dia neste mês',s:'Nenhuma conta vencida ou perto de vencer.'}:{i:'ok',b:'Nada lançado neste mês',s:'Toque no + e escreva, por exemplo "luz 318 dia 15".',act:'lancar-abrir'});
  return out;
}
function atrasadas(m){const out=[];for(let i=1;i<=6;i++)for(const c of itensMes(addMes(m,-i)))if(ehSaida(c)&&!naFatura(c)&&c.status!=='pago'&&!c.exemplo)out.push(c);return out.sort((a,b)=>a.venc<b.venc?-1:1)}
