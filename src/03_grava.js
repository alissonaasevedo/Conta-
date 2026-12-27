/* escrita: uma de cada vez por documento */
const Q={};
/* o que ainda não chegou ao banco fica guardado no aparelho e é reenviado */
const PK='contae.pend';
const pendLer=()=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch(e){return{}}};
function pendSet(path,v){try{const p=pendLer();if(v===undefined)delete p[path];else p[path]=v;localStorage.setItem(PK,JSON.stringify(p))}catch(e){}}
function pendAplicar(col,o){const p=pendLer();for(const[path,v]of Object.entries(p)){const i=path.indexOf('/');if(path.slice(0,i)!==col)continue;const id=path.slice(i+1);if(v.del)delete o[id];else if(v.set)o[id]={...v.set,id}}return o}
async function reenviar(){if(S.mode!=='db')return;const p=pendLer();let n=0;
  for(const[path,v]of Object.entries(p)){try{await enq(path,()=>v.del?S.db.doc(path).delete():S.db.doc(path).set(v.set));pendSet(path);n++}catch(e){}}
  if(n)toast(n===1?'1 lançamento guardado no aparelho foi salvo no banco':n+' lançamentos guardados no aparelho foram salvos no banco')}
function enq(path,fn){const p=(Q[path]||Promise.resolve()).then(fn);Q[path]=p.catch(()=>{});return p}
function erroDb(e){const c=e&&e.code;if(c==='invalid_argument'){toast('O banco recusou a gravação. O lançamento ficou guardado neste aparelho e será reenviado.')}else if(c==='quota_exceeded')toast('O espaço de dados encheu. Apague contas antigas.');else toast('Sem conexão com o banco agora. O lançamento ficou guardado neste aparelho e será reenviado.');render()}
async function gravar(col,obj){
  obj=JSON.parse(JSON.stringify(obj));delete obj.virtual;obj.atualizadoEm=new Date().toISOString();obj.por=UI.me;
  S[col][obj.id]=obj;render();
  if(S.mode==='db'){const path=col+'/'+obj.id;pendSet(path,{set:obj});try{await enq(path,()=>S.db.doc(path).set(obj));pendSet(path)}catch(e){erroDb(e)}}else saveLocal();
}
async function apagar(col,id){
  delete S[col][id];render();
  if(S.mode==='db'){const path=col+'/'+id;pendSet(path,{del:1});try{await enq(path,()=>S.db.doc(path).delete());pendSet(path)}catch(e){erroDb(e)}}else saveLocal();
}
async function gravarCfg(novo){
  S.cfg=JSON.parse(JSON.stringify(novo));render();
  if(S.mode==='db'){const c=S.cfg;pendSet('config/geral',{set:c});try{await enq('config/geral',()=>S.db.doc('config/geral').set(c));pendSet('config/geral')}catch(e){erroDb(e)}}else saveLocal();
}
