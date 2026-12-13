# PERDIDO — Identidade dos moradores (0.4.6c1)

## Princípios
Um morador não muda de personalidade quando muda de tarefa ou profissão. A identidade v1 é derivada da semente individual e do ID, separadamente do sorteio do mundo. É mantida em migrações e saves. Nenhum serviço externo é necessário. Nomes, cultura, gênero e profissão não determinam uma voz.

| Voz | Tendências, não regras |
|---|---|
| reserved | Reservada, observadora, paciente |
| warm | Acolhedora, sociável |
| practical | Pragmática, diligente |
| playful | Bem-humorada, curiosa |

Cada pessoa tem uma voz, um valor, um interesse, cinco traços graduais (cautela, curiosidade, sociabilidade, diligência, paciência) e duas informações biográficas. Os traços preexistentes são preservados em 72% e combinados a 28% das tendências da voz. A segurança e as necessidades continuam prioritárias. O valor e o interesse estão preparados para seleções futuras.

## Persistência e vínculo
Guarda a profissão de origem, primeira data de encontro quando conhecida, até 12 dias distintos de encontro, 8 eventos recentes e 6 IDs de falas. O perfil é reconstituído deterministicamente; as memórias são validadas e salvas. Um save anterior sem esses dados recebe identidade sem inventar encontros passados. A reputação comunitária e a relação individual são independentes.

- Desconhecido: ainda não reconhecido.
- Visitante: contato anterior.
- Aceito: pelo menos 3 encontros registrados em 2 dias distintos.
- Amigo de confiança: pelo menos 8 encontros registrados em 5 dias distintos.

Repetir interações no mesmo dia não basta. Eventos reais registrados: encontro e retorno do jogador, conversa entre moradores, ajuda dada/recebida, doação, negociação, chegada e mudança de profissão. Não são inventadas histórias de eventos não registrados.

## Falas ativas nesta rodada
Há três saudações e sete reencontros por voz, além de possíveis informações biográficas compartilhadas com o jogador conhecido. As últimas seis falas ficam fora da seleção quando existem outras opções. Perigo observado ou relatado, ajuda, abrigo, chuva e necessidades reais continuam prioritários. Fala é representação de estado, não execução de missão.

## Catálogo futuro (c2)
120 entradas recebidas, incluindo 8 pares sociais; 128 linhas de fala. Os originais estão em `docs/dialogos/lotes`. A validação estrutural não significa que todos os disparadores estão implementados.

| Condição | Regra para integração |
|---|---|
| biography_fact | Só usar se o ID pertence ao perfil |
| known / reputation | Reconhecimento e relação individual; distinguir reputação comunitária |
| weather / biome / time / npc_state / stock | Medir situação real; pós-chuva precisa registrar transição |
| threat / threat_active / threat_source | Usar consciência do agente, testemunho e relato real |
| current_action / patrol_result / memory_event / social_event | Só disparar com registro explícito do evento indicado |
| role_other / meeting_status / social_bond | Exigir interlocutor real, relação e encontro correspondentes |

Fatos gerais disponíveis: enjoys_quiet, enjoys_company, values_patience, likes_making_things, enjoys_weather, likes_animals, likes_water, enjoys_learning, prefers_simple_tasks, values_listening, enjoys_small_details, likes_good_humor.

Fatos específicos de origem: learned_to_listen (líder), likes_wet_earth_smell (agricultor), likes_quiet_mornings (pescador), observes_before_speaking (caçador), keeps_failed_pieces (artesão), likes_noticing_details (guardião), likes_background_conversation (morador).

O perfil não vincula automaticamente toda fala da profissão. O fato é sorteado e continua pertencendo à pessoa caso mude de profissão. Para novos lotes, usar IDs únicos, frases curtas, o formato dos originais e condições verificáveis; indicar pré-requisitos novos explicitamente. Lendas e curandeiro permanecem na etapa c4.

## Validação
`npm run test:npc-identity`, `npm run test:npc-identity:session`, `npm run test:dialogue-lots`. Cobrem geração determinística, permanência da voz, encontros em dias distintos, história, validação, persistência e seleção em sessão.

## 0.4.6c2 — Catálogo e continuidade
O motor `js/systems/npcDialogue.js` seleciona uma fala por situação, em vez de concatenar mensagens. Os seis lotes originais ficam em `docs/dialogos/lotes`; a compilação cria `js/data/npcDialogueCatalog.js`, um módulo JS local (sem dependência de rede, API ou importação JSON no Android).

Recebidas 928 entradas, 120 pares e 1.048 linhas faladas. Lote 06: 70 biografias de cinco capítulos, mais 10 frases individuais. Cada morador recebe deterministicamente uma biografia compatível com sua voz e profissão de origem, e até dois fatos adicionais. O modelo usa os lotes 01–06 como base estável. Alterações futuras na profissão não mudam a história.

- O jogador começa desconhecido, passa a visitante e depois a aceito/amigo de confiança. Uma nova etapa só começa em encontro registrado em dia diferente; capítulos 4 e 5 exigem confiança. O save persiste etapa e dia; dados antigos continuam válidos.
- A seleção exige TODAS as condições declaradas. Valores em lista representam alternativas. Uma condição desconhecida, ausente ou sem evidência impede a fala. Não converter ausência de informação em falso. A origem histórica é usada para biografias; a função atual para trabalho e diálogos sociais.
- Ambiente derivado da posição real, hora, chuva, transição de chuva observada, vento, temperatura, maré e lama locais; estados do agente, carga, necessidades, estoques observados e ainda baixos, encontro social real, afinidade, convite atual, ausência do jogador e alguns atos rastreáveis. Avisos distinguem visão/contato, audição e relato. Perigo, fome, sede e urgência prevalecem sobre a história.
- Há um intervalo e uma janela de seis IDs recentes para evitar repetições. Quando o catálogo não tem fala cabível, usam-se as falas de segurança/identidade da c1; nunca se relaxa o requisito de contexto para preencher silêncio.
- Um encontro real entre dois moradores pode exibir um pequeno balão com as duas falas quando o jogador está perto, tem linha de visão e não está em outro diálogo. Apenas um par por vez; término do encontro retira o balão. Não pausa a simulação.
- A revisão editorial em `tools/build_npc_dialogues.py` acrescenta condições de segurança a frases que descrevem um local ou acontecimento não comprovado. O texto original não é alterado. Eventos específicos não presentes no jogo (peça reparada, trilha liberada, promessa, conversa sobre ingrediente, desacordo, idade, etc.) continuam catalogados, aguardando os respectivos sistemas. Não são disparados por aproximação.
- Testes: `npm run test:npc-dialogue`, `npm run test:npc-identity:session`, `npm run test:dialogue-lots`. Para incorporar lotes futuros, adicionar os originais e executar `python3 tools/build_npc_dialogues.py`; não editar o módulo gerado.

## 0.4.6c3 — Lotes 07/08
1648 registros, 120 pares completos, 1768 linhas faladas, 70 biografias. Lote 07: 280 retornos biográficos + 80 falas de vínculos; ativa somente condições comprováveis (visitas, confiança, ausência, história revelada). Lote 08: conteúdo de curandeiro, lendas e relações; 40 aberturas sociais não têm réplica e permanecem bloqueadas. Aprendizado, negociação e preparo contextual de lendas aguardam 0.4.6c4.
