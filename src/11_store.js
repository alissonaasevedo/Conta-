/* ── armazenamento: Supabase (versão própria), página do Claude, ou só este aparelho ── */
function ligarDb(db){
  S.db=db;S.mode='db';S.contas={};S.fixas={};S.cfg=null;S.loaded=false;S.stale=false;
  const got={c:false,f:false,g:false};
  const t=setTimeout(()=>{if(!S.loaded){S.stale=true;render()}},10000);
  const fim=()=>{if(got.c&&got.f&&got.g&&!S.loaded){S.loaded=true;S.stale=false;clearTimeout(t);setTimeout(reenviar,300)}else if(S.loaded)S.stale=false;render()};
  const err=k=>e=>{got[k]=true;if(e&&(e.code==='revoked'||e.code==='unavailable'))S.stale=true;render()};
  db.collection('contas').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]={...d.data(),id:d.id};S.contas=pendAplicar('contas',o);if(!s.metadata.fromCache)got.c=true;fim()},err('c'));
  db.collection('fixas').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]={...d.data(),id:d.id};S.fixas=pendAplicar('fixas',o);if(!s.metadata.fromCache)got.f=true;fim()},err('f'));
  db.doc('config/geral').onSnapshot(d=>{{const pc=pendLer()['config/geral'];S.cfg=pc&&pc.set?{...pc.set}:d.exists?{...d.data()}:null}if(!d.metadata.fromCache)got.g=true;fim()},err('g'));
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
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){tentar();setTimeout(reenviar,1500)}});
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
function mostrarLogin(msg,modo){$('#login').classList.add('on');$('#lg-f').hidden=modo==='nova';$('#lg-n').hidden=modo!=='nova';msgLogin(msg)}
const lgMailOk=()=>{const m=$('#lg-mail').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(m)){msgLogin('Confira o e-mail.');$('#lg-mail').focus();return''}return m};
const LIMITE='O banco grátis manda só 2 e-mails por hora, e esse limite foi atingido. Tente de novo em uma hora; o link que já chegou continua valendo.';
const volta=()=>location.origin+location.pathname;
const ocupado=v=>{for(const b of document.querySelectorAll('#lg-f button'))b.disabled=v};
$('#lg-f').addEventListener('submit',async e=>{e.preventDefault();if(!S.sb)return;const m=lgMailOk();if(!m)return;const pw=$('#lg-pw').value;
  if(!pw){msgLogin('Digite a senha. No primeiro acesso, toque em "Primeiro acesso: criar senha".');$('#lg-pw').focus();return}
  ocupado(true);msgLogin('Entrando…');const{data,error}=await S.sb.auth.signInWithPassword({email:m,password:pw});ocupado(false);
  if(error){msgLogin(/confirm/i.test(error.message)?'Falta confirmar o e-mail: toque no link que mandamos para '+m+' e depois entre aqui.':/rate|limit|seconds/i.test(error.message)?'Muitas tentativas. Espere um minuto.':'E-mail ou senha não conferem. Se é a primeira vez, toque em "Primeiro acesso: criar senha". Se esqueceu a senha, toque em "Esqueci a senha".');return}
  entrou(data.session)});
$('#lg-novo').onclick=async()=>{if(!S.sb)return;const m=lgMailOk();if(!m)return;const pw=$('#lg-pw').value;
  if(pw.length<8){msgLogin('Escolha uma senha com pelo menos 8 caracteres no campo Senha e toque de novo.');$('#lg-pw').focus();return}
  ocupado(true);msgLogin('Criando…');const{data,error}=await S.sb.auth.signUp({email:m,password:pw,options:{emailRedirectTo:volta()}});ocupado(false);
  if(error){msgLogin(/rate|limit|seconds/i.test(error.message)?LIMITE:/weak|short|characters/i.test(error.message)?'Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.':'Não deu para criar agora. Tente de novo.');return}
  if(data.session){entrou(data.session);return}
  if(data.user&&Array.isArray(data.user.identities)&&!data.user.identities.length){msgLogin('Esse e-mail já está cadastrado. Para criar ou trocar a senha, toque em "Esqueci a senha": chega um link para escolher a senha nova.');return}
  msgLogin('Pronto. Mandamos um e-mail de confirmação para '+m+'. Toque no link uma vez e depois entre aqui com o e-mail e a senha.')};
$('#lg-link').onclick=async()=>{if(!S.sb)return;const m=lgMailOk();if(!m)return;ocupado(true);msgLogin('Enviando…');
  const{error}=await S.sb.auth.signInWithOtp({email:m,options:{emailRedirectTo:volta()}});ocupado(false);
  msgLogin(error?(/rate|limit|seconds/i.test(error.message)?LIMITE:'Não deu para enviar agora. Tente de novo.'):'Mandamos um link para '+m+'. Abra o e-mail neste aparelho e toque no link. Com o app na tela de início do iPhone, prefira entrar com senha.')};
$('#lg-esq').onclick=async()=>{if(!S.sb)return;const m=lgMailOk();if(!m)return;ocupado(true);msgLogin('Enviando…');
  const{error}=await S.sb.auth.resetPasswordForEmail(m,{redirectTo:volta()});ocupado(false);
  msgLogin(error?(/rate|limit|seconds/i.test(error.message)?LIMITE:'Não deu para enviar agora. Tente de novo daqui a pouco.'):'Mandamos um link para '+m+'. Toque nele para escolher uma senha nova.')};
$('#lg-n').addEventListener('submit',async e=>{e.preventDefault();const a=$('#lg-np').value,b=$('#lg-np2').value;
  if(a.length<8){msgLogin('Use pelo menos 8 caracteres.');return}if(a!==b){msgLogin('As duas senhas não são iguais.');return}
  msgLogin('Salvando…');const{data,error}=await S.sb.auth.updateUser({password:a});
  if(error){msgLogin('Não deu para salvar a senha. Peça outro link em "Esqueci a senha".');return}
  S.recup=false;$('#lg-np').value='';$('#lg-np2').value='';const{data:{session}}=await S.sb.auth.getSession();if(session)entrou(session);else mostrarLogin('Senha nova salva. Entre com ela.')});
async function entrou(session){
  if(S.user)return;S.user=session.user;$('#login').classList.remove('on');
  const{data:papel,error}=await S.sb.rpc('meu_papel');
  if(error||!papel){const em=session.user.email;S.user=null;await S.sb.auth.signOut();mostrarLogin(error?'Não deu para conferir o acesso agora. Tente de novo.':'O e-mail '+em+' não está liberado neste app.');return}
  if(papel==='p1'||papel==='p2'){UI.me=papel;saveUI()}
  ligarDb(supaDb(S.sb));
}
async function salvarSenha(){if(!S.sb||!S.user)return;const a=$('#a-pw').value,b=$('#a-pw2').value;
  if(a.length<8){toast('Use pelo menos 8 caracteres');$('#a-pw').focus();return}if(a!==b){toast('As duas senhas não são iguais');return}
  const{error}=await S.sb.auth.updateUser({password:a});
  if(error){toast(/reauth|nonce/i.test(error.message)?'O Supabase pediu confirmação por e-mail; tente pelo "Esqueci a senha"':/weak|short|characters|different/i.test(error.message)?'Escolha outra senha, com letras e números':'Não deu para salvar a senha agora');return}
  $('#a-pw').value='';$('#a-pw2').value='';toast('Senha salva. Da próxima vez, entre com e-mail e senha.')}
async function sair(){if(!S.sb)return;if(!await ask('Sair deste aparelho? As contas continuam guardadas.','Sair'))return;await S.sb.auth.signOut();location.reload()}
async function iniciarSupa(conf){
  S.recup=/type=recovery/.test(location.hash);
  S.backend='supa';
  let mod;try{mod=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')}catch(e){S.mode='init';modoLocal();toast('Não deu para conectar ao banco. Mostrando só este aparelho.');return}
  const sb=mod.createClient(conf.url,conf.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});S.sb=sb;
  sb.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY'||S.recup){S.recup=true;mostrarLogin('Escolha a senha nova.','nova');return}if(s&&!S.user&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))entrou(s)});
  const{data:{session}}=await sb.auth.getSession();
  if(S.recup)mostrarLogin('Escolha a senha nova.','nova');else if(session)entrou(session);else mostrarLogin('');
}
