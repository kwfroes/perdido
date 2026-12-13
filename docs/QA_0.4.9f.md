# 0.4.9f — Economia e IA de abastecimento
13/12/2026 | Base 0.4.9e. Calibração, não homologação de uma campanha real.

## Alterações
- Metas de abastecimento: 3 porções de água e 2 de comida por morador, limitadas a 100. São metas de trabalho, não estoques concedidos, nem reservas rígidas que impedem consumo ou modificam as trocas existentes.
- Agricultor/morador alternam tarefas de abastecimento durante expediente; pescador aproveita cais; caçador pode redirecionar manutenção à caça ou água quando estoque criticamente baixo, artesão pode usar o turno externo de fibra para água se comida suficiente. Mantidos ofícios, folgas, horários, produção de ervas e corda.
- Abstração aumenta cadência de abastecimento abaixo da meta para até 2 lotes/hora em clima seco (com habilidade/variação determinística), 1 lote durante chuva moderada se tarefa essencial e estoque crítico. Cada lote usa a fonte, condição e carga existentes. Nenhuma mudança na capacidade/renovação das fontes ou estoque inicial.
- Trovoada/chuva forte suspendem trabalho externo. Na chuva moderada, tarefas essenciais já programadas podem ser priorizadas. NPC abrigado pode consumir porção da despensa; segurança vence sede, fome, rotina e compromissos. Se o NPC perder a reserva, não vai à fonte sob trovoada ou chuva sem urgência. Carga crítica já produzida tem prioridade de entrega em chuva moderada, evitando ficar presa atrás da rotina de coleta.
- Fora de cena, coleta pessoal da fonte pode acontecer com necessidade >=75 em tempo seco ou >=90 em chuva moderada, inclusive durante agenda de sono. Limite: uma coleta de emergência por morador a cada intervalo de pelo menos 30 minutos; consome a mesma fonte, não aumenta despensa. Trovoada bloqueia. Porções disputadas agora priorizam necessidade após produção do intervalo, não ordem do ID.
- Horário do clima amostrado no meio de cada intervalo de replay, respeitando trégua inicial/depuração; sono longo não usa indiscriminadamente o clima final. Nenhum campo novo de save. Migração/revisões semanais preservadas.
- Ajustes de fixtures existentes apenas para configurar estoque confortável com as novas metas e forçar clima pelo mecanismo oficial. Continuam validando desgaste, carga, entrega, habilidade, autonomia e reservas. Novo teste economyBalance verifica escassez, condições de trabalho, fonte finita, prioridade e equivalência de replay de 6 h.

## A/B de 30 dias (modo abstrato)
Mundos V5 400×400. Cada cenário inclui preparação detalhada curta, 720 passos horários, três recargas, comparação de estoque e identidade e revisão de sociedade. O primeiro conjunto inicia a preparação no dia 1; as 30 jornadas são contadas após a preparação (principalmente Chuvas/Estiagem). O segundo inicia no dia 57 (Seca/Trovoadas). Dados completos em [qa/0.4.9f-results.json](qa/0.4.9f-results.json).

| Semente | Clima | Carência crítica e → f | Moradores finais e → f (iniciais) | Despensa final e → f (comida/água) |
|---|---|---:|---:|---|
| 1808-1997 | Natural | 32,98% → 1,80% | 5 → 8 (9) | 3/0 → 18/7 |
| QA-0001 | Natural | 33,75% → 4,76% | 6 → 6 (10) | 0/0 → 8/2 |
| QA-0002 | Natural | 27,16% → 1,42% | 6 → 9 (10) | 2/0 → 10/0 |
| 1808-1997 | Aberto | 2,77% → 0% | 6 → 9 (9) | 8/0 → 22/18 |
| QA-0001 | Aberto | 1,02% → 0% | 8 → 10 (10) | 28/5 → 30/10 |
| QA-0002 | Aberto | 3,07% → 0% | 8 → 10 (10) | 4/0 → 17/9 |
| 1808-1997 | Seca/Trovoadas | 6,18% → 0% | 6 → 10 (9) | 0/0 → 2/0 |
| QA-0001 | Seca/Trovoadas | 8,25% → 0,51% | 8 → 10 (10) | 0/0 → 11/0 |

Carência = observações morador-hora com fome OU sede >=85. Não é percentual de personagens mortos ou necessariamente desnutrição crônica. Dia com despensa de água zero na amostra diária ainda ocorre: no clima natural, 20/24/17 dias no f, contra 28/29/26 na e. Um deles ainda perde quatro moradores; não abolimos a migração para maquiar o resultado. Medição do estoque ao final do dia não equivale a horas totais sem água. Não garantir sustentação em qualquer semente, estação ou modo de jogo. Fontes continuam finitas; captação de chuva não foi introduzida.
 
## Reprodução
```sh
npm test
npm run test:prologue
node tests/browserless/worldStress.test.mjs
WORLD_STRESS_WEATHER=clear WORLD_STRESS_CODES=V5-E-1808-1997,V5-E-QA-0001,V5-E-QA-0002 node tests/browserless/worldStress.test.mjs
WORLD_STRESS_START_DAY=57 WORLD_STRESS_CODES=V5-E-1808-1997,V5-E-QA-0001 node tests/browserless/worldStress.test.mjs
```
Suíte geral completa (83 comandos de teste), integração do prólogo, economyBalance, agentes detalhados e amostras de 30 dias executadas. As mesmas sementes e preparação foram usadas no A/B; cenário de reserva zero e chuva testado também em fixture e sessão detalhada g. Balanceamento humano prolongado e física mobile pendentes.
