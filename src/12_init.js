
irView(location.hash.slice(1)||'mes');
const CONF=window.CONTAE_CFG||{};
if(CONF.url&&CONF.anonKey){iniciarSupa(CONF)}
else if(window.claude&&typeof window.claude.use==='function'){
  S.backend='claude';const fb=setTimeout(modoLocal,12000);
  window.claude.use('db').then(db=>{clearTimeout(fb);if(db){const era=S.mode;ligarDb(db);if(era==='local')toast('Conectado às contas compartilhadas')}else modoLocal()},()=>{clearTimeout(fb);modoLocal()});
}else modoLocal();
if('serviceWorker' in navigator&&document.querySelector('link[rel=manifest]')&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
