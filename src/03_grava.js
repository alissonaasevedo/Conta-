/* escrita: uma de cada vez por documento */
const Q={};
function enq(path,fn){const p=(Q[path]||Promise.resolve()).then(fn);Q[path]=p.catch(()=>{});return p}
function erroDb(e){const c=e&&e.code;if(c==='invalid_argument'){S.ro=true;toast('Sem permissão para alterar estas contas')}else if(c==='quota_exceeded')toast('O espaço de dados encheu. Apague contas antigas.');else toast('Não salvou agora. Tente de novo.');render()}
async function gravar(col,obj){
  obj=JSON.parse(JSON.stringify(obj));delete obj.virtual;obj.atualizadoEm=new Date().toISOString();obj.por=UI.me;
  S[col][obj.id]=obj;render();
  if(S.mode==='db'){const path=col+'/'+obj.id;try{await enq(path,()=>S.db.doc(path).set(obj))}catch(e){erroDb(e)}}else saveLocal();
}
async function apagar(col,id){
  delete S[col][id];render();
  if(S.mode==='db'){const path=col+'/'+id;try{await enq(path,()=>S.db.doc(path).delete())}catch(e){erroDb(e)}}else saveLocal();
}
async function gravarCfg(novo){
  S.cfg=JSON.parse(JSON.stringify(novo));render();
  if(S.mode==='db'){try{await enq('config/geral',()=>S.db.doc('config/geral').set(S.cfg))}catch(e){erroDb(e)}}else saveLocal();
}
