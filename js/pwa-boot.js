// Launcher independente do motor. Nunca limpa armazenamento ou recarrega sozinho.
(function(g){
  const doc=g.document, get=id=>doc.getElementById(id), panel=get('boot-status');
  if(!panel)return;
  const message=get('boot-message'),detail=get('boot-detail'),retry=get('boot-retry');
  const bar=get('boot-progress'),percent=get('boot-percent'),animal=get('boot-animal'),title=get('boot-tip-title'),tip=get('boot-tip-text');
  let done=false,failed=false,stage='Carregando os arquivos do jogo…',timer,tipTimer,loading=false;
  const displayMode=()=>['fullscreen','standalone','minimal-ui','browser'].find(m=>g.matchMedia?.('(display-mode: '+m+')')?.matches)||(g.navigator?.standalone?'standalone':'browser');
  const info=()=> ('Modo: '+displayMode())+' · '+(g.navigator?.onLine===false?'sem internet':'rede disponível');
  // Caminhos e contagem correspondem aos atlas existentes; nenhuma imagem nova bloqueia a inicialização.
  const facts=[
    ['Furtividade','Garças percebem sua aproximação. Agache-se para fazer menos ruído ou rasteje para ficar mais difícil de ver.','garca',62,39,11,1,4,1.65],
    ['Marés','Uçás se recolhem nas tocas quando a maré sobe. Observe a água antes de entrar no mangue.','uca',24,16,7,1,4,3.4],
    ['Fauna do mangue','Guaiamuns preferem a parte mais seca do manguezal. Procure suas tocas longe da água.','guaiamum',28,18,7,1,4,3.0],
    ['Exploração','Algumas regiões são frias. Acompanhe a temperatura e procure calor antes de chegar à hipotermia.','gralha_azul',36,28,10,2,2,2.5],
    ['Caça','Veados vivem em pequenos grupos e alertam seus vizinhos quando percebem perigo.','veado_campeiro',58,42,12,2,4,1.8],
    ['Paciência','O aratu procura alimento perto das raízes do mangue. Aproxime-se sem assustar o animal.','aratu',20,13,6,1,4,3.9],
    ['Navegação','Mares revoltos desgastam embarcações e exigem mais esforço. Use o píer ou estaleiro para manutenção.','jabuti',32,19,8,0,4,2.7],
    ['Mundo vivo','Descubra novas regiões de barco. O mapa mantém a neblina sobre as áreas que você ainda não explorou.','sanhaco',18,13,9,2,2,4.0],
    ['Campos frios','O graxaim procura frutos, insetos e pequenas presas. Gralhas alertas podem escapar pelo ar.','graxaim_do_campo',46,28,12,2,4,2.2],
    ['Migração','Pinguins visitam as costas frias durante parte do ano. Observe os grupos que nadam à procura de peixes.','pinguim_magalhaes',38,34,12,2,4,2.3],
    ['Emboscada','Jiboias esperam presas no chão. Não são peçonhentas, mas podem morder quando ameaçadas.','jiboia',64,34,9,0,4,1.7]
  ];
  // Lembra somente a próxima dica, sem tocar nos saves. Assim uma abertura
  // rápida (< 6,5 s) também apresenta variedade. Sem storage, começa ao acaso.
  const tipKey='perdido.boot.tipNext';
  let index=Math.floor(Math.random()*facts.length);
  try {
    const saved=g.localStorage?.getItem(tipKey);
    if(saved!=null&&/^\d+$/.test(saved)&&Number(saved)<facts.length)index=Number(saved);
  }catch{}

  function showTip(){
    const [heading,body,file,w,h,n,start,count,scale]=facts[index];
    index=(index+1)%facts.length;
    try{g.localStorage?.setItem(tipKey,String(index));}catch{}
    if(title)title.textContent=heading; if(tip)tip.textContent=body;
    if(animal?.style?.setProperty){
      const px=w*scale;
      animal.style.backgroundImage='url("assets/animals/'+file+'.png")';
      for(const [key,val] of Object.entries({'--sprite-w':px+'px','--sprite-h':h*scale+'px','--sheet-w':px*n+'px','--start':-start*px+'px','--end':-(start+count)*px+'px','--steps':count}))animal.style.setProperty(key,String(val));
    }
  }
  const stopTips=()=>{if(tipTimer!=null)g.clearInterval?.(tipTimer);tipTimer=null;if(animal?.style)animal.style.animationPlayState='paused';};
  const startTips=()=>{stopTips();if(animal?.style)animal.style.animationPlayState='running';showTip();tipTimer=g.setInterval?.(showTip,6500);};
  const watchdog=()=>{g.clearTimeout(timer);timer=g.setTimeout(()=>{if(!done&&!failed){message.textContent='A abertura está demorando…';detail.textContent=stage+' · '+info();retry.hidden=false;}},20000);};
  function indeterminate(){bar?.removeAttribute?.('value');if(percent)percent.textContent='';}
  const setStage=s=>{if(!done&&!failed){stage=s;message.textContent=s;detail.textContent=info();retry.hidden=true;indeterminate();watchdog();}};
  function progress(loaded,total){
    if(done||failed||!Number.isFinite(loaded)||!Number.isFinite(total)||total<=0)return;
    const n=Math.max(0,Math.min(total,loaded));
    stage='Carregando imagens e recursos…';
    if(message.textContent!==stage)message.textContent=stage;
    const status=info();if(detail.textContent!==status)detail.textContent=status;retry.hidden=true;
    if(bar){if(bar.max!==total)bar.max=total;bar.value=n;}
    const pct=Math.floor(n/total*100)+'%';
    if(percent&&percent.textContent!==pct)percent.textContent=pct;
    watchdog();
  }
  const fail=reason=>{if(done||failed)return;failed=true;g.clearTimeout(timer);stopTips();panel.setAttribute?.('data-failed','');message.textContent='Não foi possível iniciar o Perdido.';detail.textContent=String(reason||stage).slice(0,350)+' · '+info();retry.hidden=false;indeterminate();};
  retry.addEventListener('click',()=>g.location.reload());
  g.addEventListener('error',e=>{
    if(done)return;
    if(e.target?.tagName==='SCRIPT')fail('Não foi possível carregar '+(e.target.getAttribute('src')||'um arquivo JavaScript'));
    else if(e.message)fail(e.message);
  },true);
  g.addEventListener('unhandledrejection',e=>fail(e.reason?.message||String(e.reason||'Erro de inicialização')));
  // Depois de abrir o menu, o motor pode reaproveitar o MESMO painel,
  // sem reativar o watchdog de inicialização ou criar temporizadores extras.
  function loadingStart(s){
    if(!done||failed)return;
    if(!loading){loading=true;startTips();}
    panel.style.display='grid';panel.setAttribute?.('aria-label','Carregamento do mundo');
    retry.hidden=true;message.textContent=s;detail.textContent='';indeterminate();
  }
  function loadingProgress(s,f){
    if(!loading)return;
    if(s!==undefined)message.textContent=s;
    if(!Number.isFinite(f)){indeterminate();return;}
    const n=Math.max(0,Math.min(1,f));
    if(bar){bar.max=100;bar.value=Math.floor(n*100);}
    if(percent)percent.textContent=Math.floor(n*100)+'%';
  }
  function loadingEnd(){
    if(!loading)return;
    loading=false;stopTips();panel.style.display='none';
  }
  g.__perdidoBoot={stage:setStage,progress,fail,loadingStart,loadingProgress,loadingEnd,ready(){done=true;g.clearTimeout(timer);stopTips();panel.style.display='none';}};
  startTips();
  setStage(stage);
})(window);
