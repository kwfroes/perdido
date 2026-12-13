# Perdido — Histórias emergentes V2: especificação adaptada
13/12/2026 | Base 0.4.9e | Planejamento, não implementado.
Complementa HISTORIAS_EMERGENTES.md e prevalece sobre sua exigência inicial de que todos os fatos precisassem ser diretamente observáveis. Preserva as etapas 0.4.9f/g/h e os IDs HE do ROADMAP.

## 1. Direção narrativa híbrida

O Mundo Vivo não precisa simular fisicamente tudo o que acontece. As histórias podem combinar eventos reais, simulação abstrata e ficção contextual. O jogador não deve conseguir distinguir pela inconsistência, mas não é necessário renderizar cada caçada, reparo, conversa entre moradores ou descoberta. O NPC pode recordar acontecimentos que não foram encenados.

| Camada | O que significa | Exemplo | Regra |
|---|---|---|---|
| Observável | Ação realizada na área ativa, com entidades físicas ou interação do jogador | Jogador vê uma onça atravessar a trilha | A narrativa respeita o que ocorreu; não falsifica testemunho do jogador |
| Abstrata | Resultado real do motor, sem encenação física individual | Caçador produz e carrega uma unidade de carne; narra que caçou na mata | Usar a produção existente, seus custos, tempo e estoque; não simular o mesmo resultado duas vezes |
| Bastidores ficcionais | Detalhe plausível gerado para dar sentido e personalidade ao episódio | Caçador diz ter encontrado pegadas ao sair cedo; artesão comenta que precisou refazer um nó | Sem contradizer posição, bioma, profissão, estado ou eventos conhecidos; se gerar efeito econômico, usar transação real |

Uma história pode nascer de situação real ou de um evento ficcional contextual elegível, não de aleatoriedade indiscriminada. O motor precisa de gatilhos coerentes, não de simular todo pormenor. Um relato NPC pode ser verdadeiro no universo ficcional mesmo sem ter sido renderizado, ou ter incerteza/viés quando expressamente escrito como opinião. Não criar mentiras aleatórias só porque usamos abstração.

### Contrato sugerido para o estado do episódio
Catálogo JSON versionado define famílias de situações, gatilhos reais e contextuais, papéis, variantes de personalidade, consequências permitidas, prazos e falas. O motor resolve cada episódio uma vez e armazena somente estado necessário.

Exemplo ilustrativo (schema candidato, não código implementado):
```json
{
  "kind": "hunting_area_rest",
  "phase": "community_trying",
  "facts": [
    {
      "id": "hunt_01",
      "origin": "abstract",
      "actorId": "npc_hunter_example",
      "kind": "hunt_success",
      "species": "veado",
      "result": "meat_produced",
      "quantity": 1,
      "effectApplied": true,
      "knowledge": "actor_and_recipients"
    },
    {
      "id": "trace_01",
      "origin": "fictional",
      "actorId": "npc_hunter_example",
      "kind": "predator_trace",
      "species": "onca",
      "knowledge": "actor_and_recipients"
    }
  ]
}
```
IDs são exemplos; espécie deve ser selecionada a partir dos dados reais do bioma, e o fato narrativo não vincula um animal físico. A produção de carne acima é registrada APÓS sucesso do lote; effectApplied significa que já foi contabilizada pelo motor, não que o gerenciador de histórias deve conceder outra carne. Caso o caçador não esteja no trabalho, não tenha saído da rotina ou não consiga produzir, não gerar caça bem-sucedida. Atores e fatos são persistidos; memória não reescreve decisão anterior. A distribuição de conhecimento pode representar conversas abstratas entre NPCs elegíveis em região distante, nunca a presença do jogador nesse encontro.

Limites: não inventar doação/compromisso/participação do jogador; não teletransportar, ferir ou remover entidade física pela simples fala; não criar alimentos, ferramentas, estruturas, cura ou reputação gratuita; não alterar história já registrada para gerar benefício; não contradizer condições públicas (ex. pescador o dia inteiro dormindo, NPC ausente, chuva interrompendo coleta, espécie impossível naquele bioma). Usar tempo, região e intervalo plausíveis. Se tamanha certeza não for possível, escolher outra variante ("vi sinais de um felino", "consegui um pouco de carne") e não citar indivíduo/horário exato.

## 2. Dez histórias adaptadas

### HE-2 / 01 — A linha da vara antes da chuva
**Enredo:** pescador alerta que a vara ou a linha está desgastada. O artesão avalia o problema e tenta conseguir fibra; a chuva pode atrasar a solução. Não exigir sprite separado de linha quebrada: o dano material da vara e a fala sustentam a cena.
**Gatilho:** condição da vara baixa ou reparo já programado, dificuldade de estoque e janela de trabalho. Um episódio registrado pode explicar o desgaste como linha cedendo durante a pesca.
**Autonomia:** reparo localizado consome fibra/corda se essa regra nova estiver habilitada; caso a vila repare sozinha, narrar o reparo a partir da operação real. Não deixar caminho gratuito de reparo concorrente para a vara comprometida, nem alterar o reparo comum globalmente.
**Escolhas:** doar material ou comida, ajudar junto à bancada se seguro, aceitar/recusar promessa, seguir viagem. Ajuda alimentar não repara vara.
**Consequências:** pesca volta; um lote futuro pode ser convertido em filé para o jogador respeitando reserva, sem sacar peixe fictício de food genérico. Acordo expira ou é liberado/adiado se não houver excedente.
**Teste:** consumo único, resolução sem jogador, promessa válida/expirada, chuva, troca de região, reparo ativo e abstrato.

### HE-2 / 02 — Quem bebe, quem espera
**Enredo:** durante uma seca, o líder explica que houve uma discussão sobre água e trabalho no dia anterior. O encontro pode ter ocorrido fora de cena; basta haver escassez real e participantes compatíveis.
**Gatilho:** escassez moderada persistente medida após 9f, não repetir a cada cruzamento de limiar. Mais de uma estação pode ter variante de escassez com título adequado, sem chamar chuva de seca.
**Autonomia:** moradores ajustam trabalho e prioridades; necessidade fisiológica, segurança, sono e chuva têm precedência. A vila não precisa esperar consulta do jogador para decidir.
**Escolhas:** apoiar água/alimento, não opinar, doar cabaça/alimento, voltar após recuperação para trocar. Troca de água continua bloqueada abaixo da reserva.
**Consequências:** estoque muda somente por operações existentes ou novas transações explicitamente implementadas; falas e afinidade refletem a decisão. Não criar água por narração.
**Teste:** estoque zero/normalização, ausência de papéis, migração, chuva, recuperação real, recusa sem punição.

### HE-1 / 03 — O caminho que a onça fechou
**Enredo:** morador relata ter percebido um felino ou indícios de perigo durante o trabalho. Se houve percepção física, usar a memória existente. Se foi uma observação contextual de bastidores (território e fauna plausíveis), apresentar como relato de risco, não localização exata atual.
**Gatilho:** ameaça percebida ou indício contextual recente em área de trabalho, sem conflito com fauna e bioma.
**Autonomia:** guardião patrulha/avisa, trabalhadores evitam a área ou adiam a rotina quando o risco é real e relevante. Relato de bastidores não cria uma onça física, radar nem bloqueio permanente. Não encenar combate do guardião.
**Escolhas:** relatar observação própria, acompanhar de longe, esperar, recuar ou ignorar. Aviso do jogador requer percepção própria anterior verificável.
**Consequências:** risco temporário, atraso compatível, confirmação ou expiração do relato. Fala futura pode citar o relato sem exigir confirmação visual do NPC; distinguir "ouvi" de "vi".
**Teste:** ameaça direta/indício abstrato, espécie incompatível, aviso não confirmado, segurança prioritária, recarga e ausência regional.

### HE-3 / 04 — A reserva da curandeira
**Enredo:** curandeira explica que está guardando a última cataplasma porque as ervas ou a argila estão em falta. Pode mencionar uma coleta anterior frustrada se a rotina e os recursos sustentarem a ficção; não é necessário simular uma doença de morador.
**Gatilho:** cataplasma=1, insumo insuficiente, curandeiro presente e jogador envenenado sem efeito ativo.
**Autonomia:** coleta e fabrica com os custos reais; pode recusar a reserva e oferecer alternativas. Diálogo não pausa deterioração dos vitais.
**Escolhas:** pedir, respeitar recusa, fornecer insumo se a opção for implementada, usar própria unidade, descansar/partir.
**Consequências:** tratamento excepcional consome uma unidade e aplica efeito existente somente uma vez; a reposição depende de coleta e trabalho. Não criar cura instantânea.
**Teste:** ação interrompida, estoque mudou, tratamento ativo, recarga, recusa e ausência do curandeiro.

### HE-1 / 05 — Um lugar na conversa depois da fartura
**Enredo:** o líder comenta que os moradores têm se reunido no fim do dia e convida o jogador conhecido a participar. Conversas passadas podem ser de bastidores; a participação do jogador precisa ocorrer de fato.
**Gatilho:** excedente sustentado, atores compatíveis, horário e segurança; afinidade e personalidade modulam convite.
**Autonomia:** encontros NPC–NPC e refeições familiares continuam pelas regras atuais, com variantes narrativas de convivência sem simular festival, banquete, parentesco novo ou refeições gratuitas.
**Escolhas:** aceitar e permanecer perto do encontro, conversar, recusar, chegar tarde ou sair.
**Consequências:** memória específica de convívio e afinidade limitada. Migrante eventual decorre dos critérios da sociedade, nunca prêmio garantido por aceitar.
**Teste:** convite expira/cancelado, chuva/perigo, diálogo concorrente, alimento não duplicado, jogador não presente não ganha memória.

### HE-4 / 06 — A argila de duas bocas
**Enredo:** artesão e curandeiro disputam argila destinada a uma talha ou à reposição medicinal. O planejamento e a discussão podem ter acontecido fora de cena; se a talha ainda não existe, falar em plano, não obra pronta.
**Gatilho:** argila disponível em faixa limitada, reserva medicinal baixa e água insuficiente ou risco de estiagem.
**Autonomia:** primeira versão pode restringir-se ao planejamento, coleta, alocação e diálogo, antes de implementar obra material. Segunda etapa: recipiente comunitário com 6 argilas, capacidade, saldo e identidade própria. Reserva proposta de 2 argilas destina-se a duas cataplasmas (também exigem 4 ervas).
**Escolhas:** doar argila quando transação existir, apoiar prioridade, comprar respeitando reserva, ignorar.
**Consequências:** insumos transferidos uma vez; a talha não cria água e só aparece quando existir estrutura real. Se projeto for cancelado, devolver apenas material ainda não consumido.
**Teste:** competição, chuva, falta de insumos, entrega, cancelamento e save sem duplicar talha/água.

### HE-4 / 07 — O rastro que não era caça
**Enredo revisado:** caçador retorna com carne de uma caçada e diz ter visto sinais de onça nas proximidades. Preocupado com o risco e a pressão sobre a caça, prefere deixar a área descansar. Outro morador argumenta que a vila precisa comer.
**Gatilho:** carne efetivamente produzida pelo caçador nos lotes abstratos, fonte de caça pressionada, fome/estoque baixo e fauna/território compatíveis com felino. Alternativamente, ele pode voltar sem carne e relatar que desistiu diante dos sinais. O detalhe "matei um veado/teiú" é origem narrativa registrada, escolhida entre espécies plausíveis, não referência a animal individual do mapa.
**Autonomia:** usar hunting_area e produção atuais. Não retirar uma presa do mapa, pois a unidade de carne já foi produzida pela simulação. Descanso temporário limita a caça abstrata, redireciona trabalho disponível e é revogável por fome crítica; fibra do artesão não deve ser bloqueada por engano.
**Escolhas:** doar comida para permitir descanso, conversar, aceitar risco ou não opinar; observar felino real opcionalmente. Se o jogador caça após o acordo, uma oposição pode ser registrada apenas se sua ação e conhecimento se sustentarem; não presumir automaticamente que todo abate viola o descanso.
**Consequências:** fonte abstrata se recupera pelo mecanismo existente; NPC relata a caçada, a falta de caça ou o descanso. Animais físicos seguem ecologia própria. Se futuramente quisermos caça física NPC, ela será uma extensão separada: o mesmo ato não pode produzir lote abstrato e carne de um animal morto.
**Teste:** produção bem-sucedida/fracasso, narrativa sem desarmar física, sem carne duplicada, espécie incompatível, ação distante, descanso/urgência e recarga. O jogador pode encontrar o caçador carregando a carne antes da entrega ou ouvir o relato depois que ela entrou na despensa.

### HE-5 / 08 — A passarela da maré alta
**Enredo:** pescador conta que perdeu uma janela de maré ou que o caminho ficou difícil. A lembrança pode ser de bastidores, contextualizada pelo histórico da maré, sem criar coleta de ostras inédita. Artesão e guardião propõem um acesso que preserve tocas e bancos de ostras.
**Gatilho:** maré ativa, cais e habitat próximos, traçado candidata validável. Exigir necessidade real antes de apresentar a obra.
**Autonomia:** pescador aguarda ou altera jornada existente, artesão trabalha corda. NPC pode narrar que costumava chegar à margem na maré baixa; não creditar alimento extra por coleta não modelada.
**Escolhas:** construir passarela com kits reais, doar corda, coletar ostras fisicamente, respeitar habitat; doação de novo alimento exige ampliação específica.
**Consequências:** passarela beneficia o jogador de imediato onde o motor permitir; NPC só recebe benefício de navegação quando realmente suportado. Não afirmar que cruza um trecho se ele não consegue fazê-lo. Sem alternativa que deixe construir sobre habitat bloqueado.
**Teste:** geometria, maré, obra parcial, habitat, ausência de cais, custo exato, acesso do jogador e futura navegação separadamente.

### HE-5 / 09 — Ferro com limite
**Enredo:** artesão e guardião discutem projeto de píer e cautela ao explorar caverna. O conhecimento local pode ser um relato anterior à chegada do jogador; não exige NPC minerador ou visita física NPC. A existência de caverna/recursos deve ser compatível com a região.
**Gatilho:** caverna conhecida pelo jogador, possibilidade real de píer e condições para obter ferro. Sem forçar progressão.
**Autonomia:** preparar plano e corda efetivamente produzida; se não houver contribuição, adiar ou reduzir escopo. Primeira versão usa estoque do jogador para construção (sem transferir barras antes de pagar kit); contribuição comunitária futura exige novo estoque e custeio real.
**Escolhas:** minerar, fundir, construir, negociar limite ou recusar. Duas barras exigem quatro minérios e dois carvões; píer exige 20 madeira, 6 cordas, 2 barras, bancada e ferramenta habilitada.
**Consequências:** acordo pode ser moral ou prático, registrado a partir da reação do jogador ou entrega observada; não detectar toda mineração à distância como conhecimento do NPC. Obra só existe após colocação válida; nunca cobrar os materiais duas vezes.
**Teste:** caverna ausente, minério anterior ao acordo, forno em replay, requisitos ausentes, custo duplo, limite opcional e recusa.

### HE-3 / 10 — Quem espera na trovoada
**Enredo:** moradora nota um companheiro vinculado exposto e oferece o beiral; guardião se preocupa com a despensa. Podem mencionar experiências fictícias anteriores com animais, compatíveis com a vila, sem inventar um vínculo do jogador que nunca ocorreu.
**Gatilho:** companheiro presente, confiança/vínculo, exposição e trovoada real ou previsão válida; respeitar trégua inicial e região.
**Autonomia:** animal avalia abrigo e medo; nova âncora comunitária deve funcionar fisicamente, sem entrar no interior errado. Oferta de abrigo pode ser só convite se a rota for inviável. Não narrar que ele está abrigado enquanto está exposto diante do jogador.
**Escolhas:** chamar, alimentar, conduzir para abrigo próprio ou aceitar beiral, seguir viagem. Oferta de comida da vila só se implementada com reserva e alimentação apropriadas.
**Consequências:** retorno de wait/follow seguro após chuva, persistência de vínculo e abrigo; nenhuma invulnerabilidade artificial. Veterano e gatos continuam sistema independente.
**Teste:** travessia, vínculo, chuva, rota inválida, recarga, viagem, âncora original e ausência de temporal.

## 3. Integração e testes adicionais
Preservar cronograma HE da auditoria: HE-0 fundação, HE-1 situações 3/5, HE-2 situações 1/2, HE-3 situações 4/10, HE-4 situações 6/7, HE-5 situações 8/9. 0.4.9f ainda é a próxima versão; este documento não ativa episódios.

Adicionar à aceitação comum:
- Fato narrado pode nascer de simulação abstrata ou ficção elegível; persiste com origem e escopo de conhecimento. Não exigir animação, testemunha física ou entidade morta para toda afirmação.
- História fica consistente se jogador presenciar a mesma rotina depois, ler o diário, retornar de região ou carregar save.
- Uma alteração de estoque, estrutura ou estado físico tem uma única origem de efeito, mesmo após recarga, abstração e retomada. Detalhes narrativos não executam efeito novamente.
- Quando a camada de bastidores e o motor observável se sobrepuserem, prevalecem fatos observáveis e o episódio se adapta; não apagar o que já foi registrado nem negar a ação do jogador.
- Testar histórias em modo detalhado e distante, sem obrigar os NPCs a representar atos que o jogador não precisa ver. Acrescentar simulação física posteriormente apenas se trouxer ganho jogável, não por obrigação de justificar diálogo.

Nenhuma receita, comportamento, sprite, save ou número de versão foi modificado por esta revisão documental.
