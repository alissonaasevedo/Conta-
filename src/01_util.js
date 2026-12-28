/* ── utilidades ── */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FMT=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const FMT0=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const brl=v=>FMT.format(+v||0), brl0=v=>FMT0.format(+v||0);
const pad=n=>String(n).padStart(2,'0');
const hojeStr=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const mesDe=s=>String(s||'').slice(0,7);
const addMes=(m,k)=>{let[y,mo]=m.split('-').map(Number);mo+=k;while(mo>12){mo-=12;y++}while(mo<1){mo+=12;y--}return y+'-'+pad(mo)};
const diasNoMes=m=>{const[y,mo]=m.split('-').map(Number);return new Date(y,mo,0).getDate()};
const utc=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
const dDiff=(a,b)=>Math.round((utc(b)-utc(a))/864e5);
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const SEM=['dom','seg','ter','qua','qui','sex','sáb'];
const nomeMes=m=>MESES[+m.slice(5)-1]+' de '+m.slice(0,4);
const mesCurto=m=>MESES[+m.slice(5,7)-1].slice(0,3);
const fmtD=s=>s.slice(8)+'/'+s.slice(5,7);
const r2=v=>Math.round(v*100)/100;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const okData=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;const[y,m,d]=s.split('-').map(Number);return m>=1&&m<=12&&d>=1&&d<=new Date(y,m,0).getDate()};
function parseValor(s){s=String(s||'').replace(/[R$\s]/g,'');if(!s)return 0;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');const v=parseFloat(s);return isFinite(v)?r2(v):0}
const valorIn=v=>v?String(v).replace('.',','):'';
