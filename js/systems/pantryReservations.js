// Reservas são reconstruídas a cada decisão conjunta, nunca baixam o estoque.
// Um recurso por pessoa, mantendo compromissos sem privar uma emergência.
// A ordem de movimento dos NPCs não depende desta ordenação.
export function allocatePantry(intents){
  const groups=new Map(), grants=new Set();
  for(const i of intents){
    if(!i.supply||i.mind.carry[i.res])continue;
    const p=i.mind.plan;
    // Quem já foi buscar na fonte não compete novamente pela despensa.
    if(p?.goal===i.intention&&p.steps[0]==='travel_source')continue;
    if(i.paused&&p?.goal!==i.intention)continue;
    const list=groups.get(i.v)||[];list.push(i);groups.set(i.v,list);
  }
  for(const [v,list] of groups){
    const stock={food:Math.max(0,Math.floor(v.pantry.food)),water:Math.max(0,Math.floor(v.pantry.water))};
    const need=i=>i.mind.needs[i.res==='food'?'hunger':'thirst'];
    const committed=i=>i.mind.plan?.goal===i.intention&&i.mind.plan.steps[0]==='travel_home';
    list.sort((a,b)=>Number(need(b)>=90)-Number(need(a)>=90)||Number(committed(b))-Number(committed(a))||need(b)-need(a)||String(a.n.id).localeCompare(String(b.n.id)));
    for(const i of list)if(stock[i.res]>0){stock[i.res]--;grants.add(i.n);}
  }
  return grants;
}
