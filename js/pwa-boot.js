// Carrega antes do módulo principal. Nunca limpa armazenamento nem recarrega sozinho.
(function(g){
  const doc=g.document, panel=doc.getElementById('boot-status');
  if(!panel)return;
  const message=doc.getElementById('boot-message'),detail=doc.getElementById('boot-detail'),retry=doc.getElementById('boot-retry');
  let done=false,failed=false,stage='Carregando os arquivos do jogo…';
  const displayMode=()=>['fullscreen','standalone','minimal-ui','browser'].find(m=>g.matchMedia?.('(display-mode: '+m+')').matches)||(g.navigator?.standalone?'standalone':'browser');
  const info=()=> ('Modo: '+displayMode())+' · '+(g.navigator?.onLine===false?'sem internet':'rede disponível');
  const setStage=s=>{if(!done&&!failed){stage=s;message.textContent=s;detail.textContent=info();}};
  const fail=reason=>{if(done||failed)return;failed=true;message.textContent='Não foi possível iniciar o Perdido.';detail.textContent=String(reason||stage).slice(0,350)+' · '+info();retry.hidden=false;};
  const timer=g.setTimeout(()=>{if(!done&&!failed){message.textContent='A abertura está demorando…';detail.textContent=stage+' · '+info();retry.hidden=false;}},20000);
  retry.addEventListener('click',()=>g.location.reload());
  g.addEventListener('error',e=>{
    if(done)return;
    if(e.target?.tagName==='SCRIPT')fail('Não foi possível carregar '+(e.target.getAttribute('src')||'um arquivo JavaScript'));
    else if(e.message)fail(e.message);
  },true);
  g.addEventListener('unhandledrejection',e=>fail(e.reason?.message||String(e.reason||'Erro de inicialização')));
  g.__perdidoBoot={stage:setStage,fail,ready(){done=true;g.clearTimeout(timer);panel.style.display='none';}};
  setStage(stage);
})(window);
