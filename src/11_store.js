/* ── armazenamento: Supabase (versão própria), página do Claude, ou só este aparelho ── */
function ligarDb(db){
  S.db=db;S.mode='db';S.contas={};S.fixas={};S.cfg=null;S.loaded=false;S.stale=false;
  const got={c:false,f:false,g:false};
  const t=setTimeout(()=>{if(!S.loaded){S.stale=true;render()}},10000);
  const fim=()=>{if(got.c&&got.f&&got.g&&!S.loaded){S.loaded=true;S.stale=false;clearTimeout(t)}else if(S.loaded)S.stale=false;render()};
  const err=k=>e=>{got[k]=true;if(e&&(e.code==='revoked'||e.code==='unavailable'))S.stale=true;render()};
  db.collection('contas').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]={...d.data(),id:d.id};S.contas=o;if(!s.metadata.fromCache)got.c=true;fim()},err('c'));
  db.collection('fixas').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]={...d.data(),id:d.id};S.fixas=o;if(!s.metadata.fromCache)got.f=true;fim()},err('f'));
  db.doc('config/geral').onSnapshot(d=>{S.cfg=d.exists?{...d.data()}:null;if(!d.metadata.fromCache)got.g=true;fim()},err('g'));
}
function modoLocal(){if(S.mode!=='init')return;S.mode='local';S.loaded=true;loadLocal();render()}

/* adaptador: Supabase com a mesma forma do armazenamento da página */
function supaDb(sb){
  const cache={contas:new Map(),fixas:new Map(),config:new Map()},subs=[];let ready=false,carregando=null;
  const sc=col=>({docs:[...cache[col]].map(([id,v])=>({id,data:()=>v})),metadata:{fromCache:!ready}});
  const sd=(col,id)=>{const v=cache[col].get(id);return{exists:v!==undefined,data:()=>v,metadata:{fromCache:!ready}}};
  const emit=()=>{for(const s of subs){try{s.id?s.cb(sd(s.col,s.id)):s.cb(sc(s.col))}catch(e){console.error(e)}}};
  const falha=e=>{for(const s of subs)if(s.err)s.err(e)};
  async function carregar(){const rows=[];
    for(let i=0;;i+=1000){const{data,error}=await sb.from('docs').select('col,id,data').range(i,i+999);if(error)throw error;rows.push(...data);if(data.length<1000)break}
    for(const k in cache)cache[k].clear();for(const r of rows)if(cache[r.col])cache[r.col].set(r.id,r.data);ready=true;emit()}
  const tentar=()=>{if(carregando)return carregando;carregando=carregar().catch(e=>{console.warn(e);falha({code:/jwt|401|auth/i.test(e.message||'')?'revoked':'unavailable'})}).finally(()=>{carregando=null});return carregando};
  sb.channel('docs-casal').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
    if(p.eventType==='DELETE'){const o=p.old||{};if(cache[o.col])cache[o.col].delete(o.id)}else{const x=p.new||{};if(cache[x.col])cache[x.col].set(x.id,x.data)}
    if(ready)emit()}).subscribe(st=>{if(st==='SUBSCRIBED')tentar()});
  tentar();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')tentar()});
  window.addEventListener('online',tentar);
  const erro=e=>Object.assign(new Error(e.message||'erro'),{code:e.code==='42501'||/row-level security|permission/i.test(e.message||'')?'invalid_argument':'unavailable'});
  const split=p=>{const i=p.indexOf('/');return{col:p.slice(0,i),id:p.slice(i+1)}};
  return{
    collection:col=>({onSnapshot(cb,er){subs.push({col,cb,err:er});if(ready)cb(sc(col));return()=>{}}}),
    doc:path=>{const{col,id}=split(path);return{
      onSnapshot(cb,er){subs.push({col,id,cb,err:er});if(ready)cb(sd(col,id));return()=>{}},
      async set(v){const{error}=await sb.from('docs').upsert({col,id,data:v});if(error)throw erro(error);cache[col].set(id,v)},
      async delete(){const{error}=await sb.from('docs').delete().match({col,id});if(error)throw erro(error);cache[col].delete(id)}}}
  };
}
function msgLogin(t){$('#lg-msg').textContent=t||''}
function mostrarLogin(msg){$('#login').classList.add('on');$('#lg-f').hidden=false;$('#lg-c').hidden=true;msgLogin(msg)}
let lgMail='';
$('#lg-f').addEventListener('submit',async e=>{e.preventDefault();if(!S.sb)return;lgMail=$('#lg-mail').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(lgMail)){msgLogin('Confira o e-mail.');return}
  $('#lg-go').disabled=true;msgLogin('Enviando…');
  const{error}=await S.sb.auth.signInWithOtp({email:lgMail,options:{emailRedirectTo:location.origin+location.pathname}});
  $('#lg-go').disabled=false;
  if(error){msgLogin(/rate|limit|seconds/i.test(error.message)?'Espere um minuto e tente de novo.':'Não deu para enviar agora. Tente de novo.');return}
  $('#lg-f').hidden=true;$('#lg-c').hidden=false;msgLogin('Mandamos um e-mail para '+lgMail+'. Toque no link dele neste aparelho, ou digite aqui o código que veio junto.');$('#lg-cod').focus()});
$('#lg-c').addEventListener('submit',async e=>{e.preventDefault();const token=$('#lg-cod').value.replace(/\D/g,'');if(token.length<6){msgLogin('O código tem 6 dígitos.');return}
  msgLogin('Conferindo…');const{data,error}=await S.sb.auth.verifyOtp({email:lgMail,token,type:'email'});
  if(error||!data.session){msgLogin('Código errado ou vencido. Peça outro.');return}entrou(data.session)});
$('#lg-back').onclick=()=>mostrarLogin('');
async function entrou(session){
  if(S.user)return;S.user=session.user;$('#login').classList.remove('on');
  const{data:papel,error}=await S.sb.rpc('meu_papel');
  if(error||!papel){const em=session.user.email;S.user=null;await S.sb.auth.signOut();mostrarLogin(error?'Não deu para conferir o acesso agora. Tente de novo.':'O e-mail '+em+' não está liberado neste app.');return}
  if(papel==='p1'||papel==='p2'){UI.me=papel;saveUI()}
  ligarDb(supaDb(S.sb));
}
async function sair(){if(!S.sb)return;if(!await ask('Sair deste aparelho? As contas continuam guardadas.','Sair'))return;await S.sb.auth.signOut();location.reload()}
async function iniciarSupa(conf){
  S.backend='supa';
  let mod;try{mod=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')}catch(e){S.mode='init';modoLocal();toast('Não deu para conectar ao banco. Mostrando só este aparelho.');return}
  const sb=mod.createClient(conf.url,conf.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});S.sb=sb;
  sb.auth.onAuthStateChange((ev,s)=>{if(s&&!S.user&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))entrou(s)});
  const{data:{session}}=await sb.auth.getSession();
  if(session)entrou(session);else mostrarLogin('');
}
