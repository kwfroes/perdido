// Tendências sociais moderadas. Nunca autorizam agressão, ignorar perigo,
// inventar eventos, romper compromissos ou mudar a voz histórica de um arco.
const bounded=(v,a,b)=>Math.max(a,Math.min(b,v));
const trait=(n,k)=>Number.isFinite(n.profile?.personalidade?.[k])?bounded(n.profile.personalidade[k],0,100):50;
const styles=Object.freeze({acolhedor:'warm',direto:'practical',cauteloso:'reserved',reservado:'reserved',narrativo:'warm',formal:'practical',pragmatico:'practical',brincalhao:'playful'});
export function conversationalVoice(n,legacy){const style=n.profile?.comunicacao?.estilo;return Object.hasOwn(styles,style)?styles[style]:legacy;}
export function profileMood(n,now=0){
 if(!n.profile)return null;
 const needs=n.mind?.needs||{};
 if(Math.max(needs.hunger||0,needs.thirst||0,needs.fatigue||0)>=70)return 'strained';
 const events=n.narrative?.events||[];
 if(events.some(e=>e.kind==='help_received'&&now-e.at>=0&&now-e.at<=120))return 'grateful';
 if(['ansioso','irritavel','ressentido','melancolico','apatico'].includes(n.profile.temperamento))return 'quiet';
 if(['alegre','entusiasmado','brincalhao'].includes(n.profile.temperamento))return 'cheerful';
 return 'calm';
}
export function profileVerbosity(n){const v=n.profile?.comunicacao?.verbosidade;return Number.isFinite(v)?bounded(v,0,100):null;}
export function socialAffinityDelta(n,help=false){
 if(!n.profile)return help?4:5;
 const adjustment=Math.round((trait(n,'empatia')+trait(n,'cooperacao')-trait(n,'desconfianca')-50)/75);
 return bounded((help?4:5)+adjustment,help?2:3,help?6:7);
}
export function socialPreference(n,other){
 if(!n.profile)return 0;
 const p=n.profile.preferencias?.companhia;
 const familiar=(n.social?.relations?.[other.id]?.affinity||0)>=18;
 return p==='familia'?(n.home===other.home?6:0):p==='sozinho'?(familiar?3:-4):p==='pequenos_grupos'&&familiar?3:0;
}
export function helpPreference(n){
 if(!n.profile)return 0;
 return bounded((trait(n,'cooperacao')+trait(n,'generosidade')-100)/10,-8,8);
}
// Confiança deriva de encontros reais e dias distintos, não de spam.
// Não altera a reputação da vila nem as conquistas existentes.
export function baseProfileTrust(n){
 const count=n.social?.player?.count||0, days=n.narrative?.daysMet?.length||0;
 if(!count||!days)return 0;
 const adjustment=n.profile?Math.round((trait(n,'lealdade')-trait(n,'desconfianca'))/10):0;
 return bounded(Math.min(45,count*4)+Math.min(55,days*8)+adjustment,0,100);
}

// O histórico de escolhas é individual; reputação coletiva e vínculos entre NPCs não mudam.
export function npcPlayerAffinity(n){return n.narrative?.playerResponse?.affinity??baseProfileTrust(n);}
export function profileTrust(n){return bounded(npcPlayerAffinity(n),0,100);}
