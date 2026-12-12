// Perfis da fauna fria: ritmos individuais determinísticos, sem alterar spawn,
// recursos, espécies de outros biomas ou contratos de persistência.
export const COLD_ACTIVITY=Object.freeze({
  gralha_azul:{windows:[[5.5,11.5],[12.5,18.5]],urgentDay:true},
  veado_campeiro:{windows:[[4.5,10.5],[13.5,19.5]],urgentDay:true},
  graxaim_do_campo:{windows:[[4,9],[15.5,23]],urgentDay:true},
  pinguim_magalhaes:{windows:[[5.5,19.5]]}
});
export function coldActivity(a,hour){
  const p=COLD_ACTIVITY[a.species];if(!p||!Number.isFinite(hour))return null;
  // Até 36 min de diferença individual, para o bando não ligar/desligar junto.
  const offset=((a.id%7+7)%7-3)*.2,h=(hour-offset+24)%24;
  if(p.windows.some(([lo,hi])=>h>=lo&&h<hi))return true;
  const n=a.mind?.needs;
  // Pausas diurnas cedem a necessidades urgentes e à conclusão de uma busca.
  // À noite respeita o ritmo; ameaças continuam tratadas pelo sistema sensorial.
  return !!(p.urgentDay&&h>=5&&h<20&&n&&n.fatigue<85&&
    (n.hunger>=78||n.thirst>=78||['forage','drink','hunt'].includes(a.mind.goal)&&a.mind.plan));
}
export function trackColdActivity(a,dt,moved,present=true){
  if(!COLD_ACTIVITY[a.species]||!present||!Number.isFinite(dt)||dt<=0)return;
  // Janela local, limitada, sem log crescente e sem gravação no save.
  let q=a._coldActivity;
  if(!q||q.time>=120)q=a._coldActivity={time:0,rest:0,idle:0,travel:0,feed:0,alert:0,dive:0,distance:0};
  q.time+=dt;q.distance+=Math.max(0,Math.min(150,moved||0));
  const s=a.state;
  if(s==='flee'||s==='hunt'||a._penguinAlarm>0)q.alert+=dt;
  else if(a.resting||s==='rest'||s==='den')q.rest+=dt;
  else if(s==='forage'||s==='drink'||(a._penguinPlan?.kind==='fish'&&a._penguinPlan.feed>0))q.feed+=dt;
  else if(moved>.01||['fly','swim','walk','run','hop'].includes(s)&&moved>.001)q.travel+=dt;
  else q.idle+=dt;
  if((a._penguinDepth||0)>.85)q.dive+=dt;
}
