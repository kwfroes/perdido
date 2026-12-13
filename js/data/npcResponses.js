// Respostas dos moradores, separadas do catálogo de falas e do Viajante.
// Cada opção responde ao que acabou de ser dito, sem prometer ações não executadas.
const opt=(id,label,kind,reply)=>({id,label,kind,reply});
export const NPC_RESPONSES=Object.freeze({
 first:[
  opt('welcome','Prazer em conhecer você.','warm','Igualmente.'),
  opt('respect','Obrigado pela acolhida.','respect','Espero que encontre o que procura.'),
  opt('leave','Preciso continuar minha viagem.','neutral','Cuide-se pelo caminho.')],
 danger:[
  opt('heed','Vou ter cuidado. Obrigado pelo aviso.','respect','Por favor, não se aproxime do perigo.'),
  opt('leave','Vou me afastar.','neutral','É melhor assim.')],
 urgent:[
  opt('respect','Não vou atrapalhar. Cuide disso primeiro.','respect','Agradeço por entender.'),
  opt('warm','Espero que consiga resolver isso.','warm','Obrigado pela atenção.'),
  opt('leave','Conversamos em outra ocasião.','neutral','Até outra hora.')],
 weather:[
  opt('heed','É bom prestar atenção ao tempo.','respect','Sim. Não custa ter cuidado.'),
  opt('warm','Espero que o dia fique mais tranquilo.','warm','Também gostaria.'),
  opt('leave','Vou continuar meu caminho.','neutral','Boa caminhada.')],
 personal:[
  opt('warm','Obrigado por confiar isso a mim.','warm','É bom poder falar disso com alguém.'),
  opt('listen','Vou guardar o que me contou.','respect','Agradeço por ouvir.'),
  opt('leave','Preciso seguir, mas conversamos depois.','neutral','Tudo bem.')],
 discovery:[
  opt('listen','Vou lembrar da pista. Obrigado.','respect','Vá com cuidado se decidir procurar.'),
  opt('warm','Agradeço por dividir essa informação.','warm','Espero que lhe seja útil.'),
  opt('leave','Vou deixar a busca para outra hora.','neutral','Não precisa se apressar.')],
 advice:[
  opt('listen','Vou levar isso em consideração.','respect','Espero que ajude.'),
  opt('warm','Gosto de aprender com quem vive aqui.','warm','Sempre há algo novo para aprender.'),
  opt('leave','Preciso seguir agora.','neutral','Boa jornada.')],
 work:[
  opt('respect','Respeito seu trabalho. Não vou tomar seu tempo.','respect','Agradeço.'),
  opt('warm','Espero que seu trabalho corra bem.','warm','Tomara que sim.'),
  opt('leave','Até mais.','neutral','Até.')],
 apology:[
  opt('apologize','Desculpe pela maneira como falei antes.','apology','Podemos tentar conversar de outro jeito.'),
  opt('respect','Entendo. Vou respeitar seu espaço.','respect','Agradeço por isso.'),
  opt('leave','Vamos deixar a conversa para depois.','neutral','Tudo bem.')],
 social:[
  opt('warm','É bom conversar com você.','warm','Também gosto de uma boa conversa.'),
  opt('respect','Agradeço por me ouvir.','respect','Não há de quê.'),
  opt('dismiss','Não tenho paciência para conversar com você.','rude','Não precisamos conversar se não quiser.'),
  opt('leave','Até uma próxima.','neutral','Até mais.')],
});
export const NPC_RESPONSE_KINDS=Object.freeze(['warm','respect','neutral','rude','apology']);
export const NPC_RESPONSE_LABELS=Object.freeze(Object.fromEntries(Object.entries(NPC_RESPONSES).flatMap(([k,v])=>v.map(o=>[k+':'+o.id,o.kind]))));
export function validNpcResponse(r,maxAt=Infinity){
 return !!r&&typeof r==='object'&&!Array.isArray(r)&&Number.isInteger(r.affinity)&&r.affinity>=-100&&r.affinity<=100&&Number.isFinite(r.at)&&r.at>=0&&r.at<=maxAt&&typeof r.choice==='string'&&Object.hasOwn(NPC_RESPONSE_LABELS,r.choice)&&(r.recalled===undefined||typeof r.recalled==='boolean');
}
