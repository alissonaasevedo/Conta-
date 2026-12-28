
/* ── catálogo ── */
// [id, nome, cor (Okabe-Ito, seguras para daltônicos), ícone, tipo]
const CATS=[
 ['moradia','Moradia','#0072B2','M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z','s'],
 ['consumo','Luz, água e internet','#3A9FD6','M13 3L5 14h6l-1 7 8-11h-6z','s'],
 ['saude','Saúde','#CC79A7','M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM12 8v8M8 12h8','s'],
 ['impostos','Impostos e INSS','#E69F00','M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5','s'],
 ['cartao','Fatura do cartão','#8E6AC8','M3 6h18v12H3zM3 10h18M7 15h3','s'],
 ['mercado','Supermercado','#D55E00','M3 4h2l2 11h11l2-8H6M9 20h.01M17 20h.01','s'],
 ['transporte','Transporte','#6B7280','M5 16v-5l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3M5 11h14','s'],
 ['educacao','Educação','#009E73','M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5','s'],
 ['lazer','Lazer','#B8A000','M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z','s'],
 ['clinica','Clínica','#2C7FB8','M6 3v6a4 4 0 0 0 8 0V3M10 13v3a4 4 0 0 0 8 0v-2M18 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4','s'],
 ['outros','Outros','#7286A2','M6 12h.01M12 12h.01M18 12h.01','s'],
 ['salario','Salário','#0072B2','M4 8h16v11H4zM9 8V5h6v3M4 13h16','e'],
 ['plantao','Plantões','#56B4E9','M12 4v16M4 12h16M8 8l8 8M16 8l-8 8','e'],
 ['clinicaE','Clínica Santhé','#2C7FB8','M6 3v6a4 4 0 0 0 8 0V3M10 13v3a4 4 0 0 0 8 0v-2M18 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4','e'],
 ['rendimento','Rendimentos','#009E73','M3 17l6-6 4 4 8-8M15 7h6v6','e'],
 ['outrosE','Outras entradas','#7286A2','M12 5v14M5 12h14','e']];
const CAT=Object.fromEntries(CATS.map(([id,n,c,p,t])=>[id,{id,n,c,p,t}]));
const ehEnt=c=>c&&c.tipo==='entrada';
const ehAcerto=c=>c&&c.tipo==='acerto';
const ehSaida=c=>c&&!c.tipo;
const cat=id=>CAT[id]||CAT.outros;
const catsDe=t=>CATS.filter(x=>x[4]===t);
const ico=id=>'<svg viewBox="0 0 24 24"><path d="'+cat(id).p+'"/></svg>';
const FORMAS=[['pix','Pix'],['boleto','Boleto'],['debito','Débito automático'],['cartao','Cartão de crédito'],['transf','Transferência'],['dinheiro','Dinheiro']];
const FORMA=Object.fromEntries(FORMAS);
const TITS=['casa','p1','p2','pj'];
const I=(d,x)=>'<svg class="i" viewBox="0 0 24 24"'+(x||'')+'><path d="'+d+'"/></svg>';
const SV={
 check:I('M5 12.5l4.5 4.5L19 7.5'),
 tri:I('M12 9v4M12 16.5h.01M10.3 3.9L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'),
 clock:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 cal:'<svg class="i" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
 up:I('M3 17l6-6 4 4 8-8M15 7h6v6'),down:I('M3 7l6 6 4-4 8 8M15 17h6v-6'),
 gauge:I('M4 18a8 8 0 1 1 16 0M12 18l4-6'),flag:I('M5 21V4M5 4h11l-2 4 2 4H5'),
 ok:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
 dia:I('M12 3l9 9-9 9-9-9z'),chev:I('M9 18l6-6-6-6'),plus:I('M12 5v14M5 12h14'),
 mic:'<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 pay:I('M3 7h18v10H3zM3 11h18M7 15h4'),fix:I('M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3'),
 duo:'<svg class="i" viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M2.5 19c.8-3.3 3-5 5.5-5s4.7 1.7 5.5 5M13.8 15c.8-.6 1.7-1 2.7-1 2.1 0 3.8 1.5 4.5 4"/></svg>',
 pie:I('M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z'),
 inc:I('M12 19V5M6 11l6-6 6 6'),copy:I('M9 9h11v11H9zM5 15H4V4h11v1'),
 edit:I('M4 20h4L19 9l-4-4L4 16zM14 6l4 4'),trash:I('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'),
 down2:I('M12 4v12M6 10l6 6 6-6M4 20h16'),
 eye:'<svg class="i" viewBox="0 0 24 24"><path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 eyeoff:I('M17.9 17.9A10 10 0 0 1 12 19.5c-6.5 0-10.5-7.5-10.5-7.5a18 18 0 0 1 5.1-5.9M9.9 4.7A9 9 0 0 1 12 4.5c6.5 0 10.5 7.5 10.5 7.5a18 18 0 0 1-2.2 3.2M1 1l22 22'),
 back:I('M19 12H5M11 6l-6 6 6 6'),swap:I('M7 4l-4 4 4 4M3 8h14M17 20l4-4-4-4M21 16H7')};

/* ── estado ── */
const S={mode:'init',backend:'',db:null,contas:{},fixas:{},cfg:null,loaded:false,stale:false,ro:false,sb:null,user:null};
const UI={mes:mesDe(hojeStr()),view:'mes',fSt:'todas',fTit:'todos',dia:null,oculto:false,me:'p1',tema:'dark',paleta:'grafite'};
try{const u=JSON.parse(localStorage.getItem('contae.ui4')||'{}');if(u.me)UI.me=u.me;UI.oculto=!!u.oculto;if(u.tema)UI.tema=u.tema;if(u.paleta&&['violeta','grafite','oceano'].includes(u.paleta))UI.paleta=u.paleta;UI.aviso=!!u.aviso;UI.compacto=!!u.compacto;if(u.ultCopia)UI.ultCopia=u.ultCopia}catch(e){}
const saveUI=()=>{try{localStorage.setItem('contae.ui4',JSON.stringify({me:UI.me,oculto:UI.oculto,tema:UI.tema,paleta:UI.paleta,aviso:!!UI.aviso,compacto:!!UI.compacto,ultCopia:UI.ultCopia||''}))}catch(e){}};
const aplicarTema=()=>{const r=document.documentElement;if(UI.tema==='auto')delete r.dataset.theme;else r.dataset.theme=UI.tema;r.dataset.paleta=UI.paleta;
  requestAnimationFrame(()=>{const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(r).getPropertyValue('--hd').trim()||'#0B0B0D'})};
aplicarTema();

const CFG0={p1:'Alisson',p2:'Rafaela',pj:'Clínica Santhé',divisao:50,orc:{},meta:0};
const cfg=()=>({...CFG0,...(S.cfg||{}),orc:{...((S.cfg&&S.cfg.orc)||{})}});
const nomeT=t=>t==='casa'?'Casa':(cfg()[t]||t);
const LK='contae.v1';
function loadLocal(){try{const j=JSON.parse(localStorage.getItem(LK)||'null');if(j){S.contas=j.contas||{};S.fixas=j.fixas||{};S.cfg=j.cfg||null}}catch(e){}}
function saveLocal(){if(S.mode!=='local')return;try{localStorage.setItem(LK,JSON.stringify({contas:S.contas,fixas:S.fixas,cfg:S.cfg}))}catch(e){toast('Não deu para guardar neste aparelho')}}
