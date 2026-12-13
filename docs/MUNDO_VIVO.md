# Perdido — Mundo Vivo (0.3.x)

## Objetivo
Transformar rotinas e fauna programadas em uma simulação com agentes autônomos, respeitando a identidade do jogo, os mundos por semente e celulares. A implementação será incremental; não introduzir dependências de serviços de IA.

## Rodada 1 — 0.3.0: fundação física e navegação
- `js/engine/agentPhysics.js`: índice espacial de corpos dinâmicos (baldes de 64 px), retângulos dos pés, subpassos de até 2 px, deslizamento, contato entre corpos, materialização em vaga livre e desvio local com pontos laterais.
- `js/engine/agentNavigation.js`: rota local A* em células de 16 px, consulta da área real dos pés, rejeição de segmentos que interceptam obstáculos, encurtamento seguro de rotas e tentativa de replanejamento ao ficar bloqueado.
- `js/game/npcs.js`: a agenda fornece tarefas; o morador caminha da posição atual até o destino. A função de reconstrução da agenda continua sendo usada na primeira ativação (compatibilidade e desempenho). Conversar não teletransporta de volta à agenda. Visitas, trabalho, ronda e retorno à residência passam pelo mecanismo físico.
- `js/systems/fauna.js`: corpos terrestres ativos (não voadores/poleiros, girinos ou bichos ocultos), separação inicial, navegação para movimentos normais e desvio durante fugas. Ativação determinada pela posição atual, não a origem. Primeira correção sensorial: visão obstruída e percepção por proximidade; cascavel/escorpião não atacam através de obstáculos. Atividade crepuscular em horário próprio.
- `js/game/session.js`: jogador e agentes compartilham o índice durante a partida; colisores móveis ficam separados do índice de objetos estáticos para não interferir em construção, coleta e renderização. Interiores/cavernas não recebem agentes exteriores. Fauna pausa com UI bloqueada. F3 duas vezes: corpos humanos em ciano, fauna em âmbar, jogador em verde; nomes, estados e rotas.
- `js/game/river.js`: correnteza em água rasa respeita a colisão dinâmica quando houver corpo registrado.
- `js/game/villages.js`: vila fundada após início da partida recebe seus moradores.

### Validação
`npm run test:agents` roda os testes novos sem dependências.
`npm test` inclui a suíte anterior, além dos novos testes.
Casos cobertos: contato entre corpos, parede fina, materialização, contorno de parede, desvio de agente parado, dois moradores em sentidos opostos, taxas de quadros, exclusão de corpos voadores, integração em vila gerada de mundo 400×400 e ataque bloqueado por parede.
Testes browserless originais exigem skia-canvas. A antiga expectativa de posição exatamente igual à agenda após saltar o relógio deixa de ser requisito: um morador visível deve caminhar, não saltar.
Não foram avaliados FPS em celular real nem todos os layouts de portas/passagens. O núcleo ainda usa busca local e não simula o mundo inteiro de forma contínua.

## Sequência de implementação
| Versão | Entrega | Critério |
|---|---|---|
| 0.3.0 | Física, navegação inicial e diagnóstico visual | Agentes não atravessam corpos ativos nem paredes; desviam em passagem livre |
| 0.3.1 | Navegação avançada | Reserva de locais, filas em gargalos, replanejamento de longo alcance, validação visual |
| 0.3.2a | Percepção sensorial | Campo visual por espécie, audição por eventos, memória da última percepção, detecção de NPCs e animais |
| 0.3.2b | Furtividade | Agachar, rastejar, atenuação visual e sonora, teclado e toque; arte provisória até folhas próprias |
| 0.3.3 | Cognição | Necessidades, personalidade, Utility AI, continuidade de tarefas, motivos de decisão |
| 0.3.4 | Fauna e enxames | Busca real de alimento/água, abrigo, território, predadores e presas; captura/caça de aves; abelhas defensivas |
| 0.3.4c | Seleção de personagem | Caminhada nas quatro direções na prévia dos quatro personagens; sem novos sprites |
| 0.3.5a | Moradores | Trabalho com resultados, ferramentas, estoque, clima, relações, diálogo contextual; atlas furtivos de Mateus |
| 0.3.5b | Mão ativa + arte do canídeo | Seletor na HUD (teclado e toque), ações contextuais e iluminação; começar atlas direcional do cachorro-do-mato em paralelo |
| 0.3.5c | Refinamento visual da mão | Pegada no cabo, inclinação e espelhamento nas oito direções, camada traseira no quadro atual |
| 0.3.5d | Fauna e familiarização + arte do felino | Cachorro-do-mato, alimentação oferecida, confiança gradual; atlas de locomoção do gato-do-mato em paralelo |
| 0.3.5e | Correções técnicas | HUD de colisão sem barras sobrepostas; zoom 1x e teclas; terminal móvel |
| 0.3.5f | Zoom independente | Mundo em escala inteira 1x–3x ou superior; HUD, menus, textos, cliques e toque sem variação de escala |
| 0.3.5g | Interface e controles | Revisar atalhos, ajuda, mapa, consumíveis e controles móveis |
| 0.3.5h | NPCs: trabalho e inventário | Produção em lotes, transporte real, estoques, ferramentas e manutenção |
| 0.3.5i | NPCs: cooperação e comunicação | Alertas compartilhados, ajuda entre profissões, encontros espontâneos e tarefas coletivas |
| 0.3.5j | NPCs: sociedade e economia | Relações familiares, reputação, escassez, trocas e evolução das vilas; validação semanal |
| 0.3.5k | Companheiros | Seguir em faixa de conforto, explorar e reencontrar; gestos e estados adicionais dos dois animais, comandos, necessidades, colisão e persistência |
| 0.3.6a | Fundação multirregional e cartografia | IDs, coordenadas, sementes, envelope de saves, névoa persistente, compatibilidade legado |
| 0.3.6b | Ecossistema, perfis climáticos e simulação distante | Renovação da caça, catálogo de biomas, recuperação/produção agregada durante ausência |
| 0.3.6c/d | PWA Android (extra) | Inicialização experimental, standalone, diagnóstico e metadados; 0.3.6d aplicada em 11/12/2026, abertura pelo ícone ainda não confirmada |
| 0.3.7 | Otimização | Orçamento de IA por quadro, caches, replay, balanceamento em três sementes; teste automatizado em viewport móvel, validação em aparelho pendente |
| 0.4.0 | Expansões territoriais | Grade 3×3 de regiões 400×400 com o mapa original no centro; geração/carregamento sob demanda, viagem e progressão |
| 0.4.x | Novos biomas | Manguezal, regiões geladas e outros biomas a definir, com fauna, recursos e desafios próprios |

## Invariantes
- Manter os geradores V1/V2/V3 e seu resultado determinístico; corrigir a ocupação ao materializar agentes.
- Não usar o tamanho integral do sprite como corpo; sobreposição de partes visuais pode ser correta no Y-sort.
- Não inserir corpos móveis no índice de construções; respeitar o tipo de locomoção (terra, água e voo).
- Não confundir rota com decisão: agenda é intenção; estado da entidade é a realidade.
- Não criar efeitos econômicos ou ecológicos irreversíveis sem mecanismos de renovação e testes de balanceamento.
- Guardar compatibilidade com saves antigos; novos campos opcionais por ID de agente.
- Manter o ciclo de 12 minutos, arte e mecânicas do jogador.

## Rodada 2 — 0.3.1a: protótipo integrado da inteligência
Esta entrega é **experimental**. Antecipou fundações das fases 0.3.2 a 0.3.6 sem declarar concluídas as fases de balanceamento e conteúdo.

| Módulo | Implementado |
|---|---|
| `js/engine/perception.js` | Campo visual, visão reduzida no escuro para agentes diurnos, bloqueio de visão por colisores físicos, audição por proximidade/intensidade de movimento e contato. |
| `js/systems/agentMind.js` | Fome, sede, cansaço, sociabilidade; traços determinísticos; memória com prazo; Utility AI com margem, compromisso e interrupção urgente. |
| `js/engine/agentPhysics.js` | Reservas de destinos dos moradores, separadas do corpo físico; cada destino escolhido cede a uma vaga alternativa se reservado. |
| `js/game/npcs.js` | Rotina é objetivo padrão; chuva/perigo/cansaço/fome/sede/socialização podem interrompê-la. Despensa coletiva, produção simplificada por permanência em atividade e consumo real do estoque. Diálogo contextual e reconhecimento. |
| `js/systems/fauna.js` | Cautela, percepção de jogador e de outras espécies, busca de manchas de alimento e de água doce, descanso, fuga de predador, gato-do-mato caçando calango e sapo com retorno após 3 dias de jogo. Habitat preferencial deixa de ser barreira física para animais terrestres aptos. |
| `js/save/agentState.js` | Campos opcionais de save por ID e fingerprint do mundo: posição, necessidades, traços, memórias válidas, HP, predação temporária e despensa. Mundo distante evolui em passos abstratos de 60 minutos de jogo. |
| F3 | Painel para agente terrestre mais próximo: estado, objetivo, necessidades e pontuações concorrentes. |

### Limites conhecidos e próximas rodadas
- Produção da vila ainda é **abstrata**; não planta e colhe na roça do jogador, não fabrica ferramentas reais, nem usa inventários individuais.
- Manchas de alimento têm reaproveitamento após intervalo; não consomem frutas do inventário ou a safra do jogador.
- Há predação funcional de dois tipos de presa pelo gato-do-mato, não uma teia alimentar completa. O retorno em 3 dias é um mecanismo simples de renovação, não reprodução simulada.
- Agentes distantes mantêm necessidades e estoque em passos agregados; não há movimentação detalhada, predação fora da área ativa ou simulação por região completa.
- Animais voadores, de poleiro, aquáticos e de emboscada seguem principalmente suas máquinas de estado anteriores. Próximas fases devem expandir os perfis de alimentação e sentidos, migração, caça, reprodução e território.
- Memória curta e reconhecimento de encontro não constituem ainda sistema de reputação, diálogos entre moradores, relações familiares ou cooperação.
- Falta validar gargalos com filas especializadas, rotas muito longas, testes visuais de todos os biomas, aceleração/desaceleração com animações, orçamento de buscas por quadro e desempenho mobile.
- A versão está marcada com letra `a` para indicar integração experimental; a 0.3.0 é o checkpoint anterior sem os sistemas cognitivos.
- Os testes puros não substituem validação visual no navegador. A suíte browserless original depende de skia-canvas, indisponível no ambiente desta rodada.

### Testes novos
`node tests/agentMind.test.mjs`: necessidades, compromisso, urgência, memória, percepção, reserva, caça e save.
`node tests/agentsWorld.test.mjs`: vila com 10 moradores no mundo V3-E-FE1, 1.800 quadros, todas as colisões auditadas; depois chuva por 60 s reais, verifica mudança de objetivo e abrigo.
`npm test`: suíte principal incluindo as verificações anteriores.

## Rodada 3 — 0.3.1b: estabilização da navegação
**Atualização incremental sobre 0.3.1a.** Sem alteração de arte, geradores, ciclo de dia ou formato de save.
- Busca A* esparsa, com área adaptativa, sem o antigo limite de 100×100 células; refinamento de grade para corredores estreitos e checagem da pegada em cada segmento, inclusive diagonais.
- O planejador distribui buscas entre os agentes em fila rotativa. Até 128 unidades de trabalho por quadro, com limite temporal aproximado de 3 ms (uma unidade já iniciada termina). Destinos diretos próximos não entram na fila. Buscas canceladas quando a intenção muda, o agente sai de cena ou a geometria estática muda.
- Agentes em sentidos opostos podem ceder passagem: um procura recuo livre a até 160 px e espera a passagem do outro. Não há teleporte nem desativação de colisão; se não houver saída, continuam aguardando/tentando rotas. Não é ainda um sistema de filas para grupos numerosos.
- Moradores mantêm reservas e destinos válidos; falhas reais repetidas motivam tentativa de vaga alternativa. Necessidades não são reiniciadas a cada troca de horário.
- Fauna mantém o alvo de água/alimento durante a caminhada e distingue espera por rota de bloqueio físico. Recursos removidos ou em renovação são invalidados.
- F3: diagnóstico de estado da rota, recuo e trabalho pendente por quadro.
- Novos testes: trecho de 3.400 px com obstáculo, obstáculo fino, concorrência e cancelamento de buscas, mudança de geometria e corredor de mão única com recuo.
- Limites: não há garantia de rota para todo mapa (até 12.000 expansões por tentativa, quatro áreas/grades); fuga e perseguição móveis ainda usam desvio local. Aprovação em navegador e smartphone real continua pendente.

## Rodada 4 — 0.3.2a: percepção sensorial e memória espacial
Atualização incremental sobre 0.3.1b. Os valores em pixels abaixo são parâmetros de gameplay, não medidas zoológicas.
- Perfis sensoriais por espécie (14 espécies), com campo visual, alcance, contato, fatores de visão noturna e chuva. A orientação lógica acompanha o deslocamento, inclusive vertical. Iluminação portátil do jogador aumenta sua visibilidade no escuro.
- Raio visual por interseção geométrica exata dos retângulos existentes, inclusive obstáculos mais finos que o antigo intervalo de amostragem. Água não bloqueia visão. Contato também respeita obstáculos.
- SoundField: fila limitada a 192 eventos, com expiração em segundos, posição do acontecimento, intensidade e origem. Passos dependem de deslocamento real; corrida, água, ferramentas, arco, impacto, vocalização e chocalho têm intensidades próprias. Chuva e obstáculos atenuam a audição. Estímulos retornam localização aproximada e confiança, não a coordenada atual do emissor. Esses eventos são dados da IA, não áudio novo para o jogador.
- Moradores podem suspender a agenda e investigar ruídos inesperados; reação a ameaça percebida tem prioridade. Um alvo de investigação já assumido não é substituído a cada golpe. A memória expira e o comportamento retorna à rotina.
- Fauna diferencia ruídos do jogador de passos de presas/predadores. O gato-do-mato persegue a última localização percebida, procura brevemente e desiste se não reencontrar a presa. A captura exige alvo próximo e caminho visual livre. A fuga usa a última posição percebida, não acompanha a posição invisível do jogador.
- Save mantém memórias sensoriais validadas (coordenadas, validade, modalidade, confiança e espécie/ID quando aplicável); eventos acústicos em trânsito são efêmeros, não persistidos.
- F3 mostra linhas até posições lembradas (amarelo para audição, verde para percepção visual/contato) e contador de eventos ativos.
- Limites: altura individual de cada objeto ainda não faz parte da oclusão; o raio usa colisores estáticos 2D e aproxima iluminação portátil. A busca de alimento/água ainda usa descoberta de recursos locais simplificada. Não há olfato, pegadas persistentes, comunicação de alerta em grupos ou simulação acústica de voo. Balanceamento por espécie e validação em celular ainda pendentes.
- Testes: perfis e geometria, som obstruído/expirado, passos reais, memória serializada, perseguição sem rastreamento de alvo invisível, investigação por morador e regressão das colisões.

Validação adicional: `npm run test:perception:session` executa a sessão real, com Canvas, geração, investigação e F3 (harness opcional). Nesta rodada passou com adaptador local de @napi-rs/canvas; Chromium real indisponível por ausência do binário.

## Rodada 5 — 0.3.2b: furtividade (aprovada em 10/12/2026)
- C no teclado ou FURTIVO no toque: em pé → agachado → rastejando → em pé. Shift/analógico na borda corre somente em pé. A postura fica selecionada mesmo parado; ao entrar na água, embarcar, dormir ou golpear, volta à postura normal.
- Em terra, 75 px/s andando, 120 px/s correndo (antes de bônus), 42 px/s agachado, 21,75 px/s rastejando. Alcance de passos por evento: 65 px andando, 125 correndo, 28 agachado e 9 rastejando. Os passos dependem da distância real percorrida.
- Visibilidade relativa à caminhada: 100%, 110% correndo, 53% agachado e 23% rastejando. A percepção usa o alcance individual da espécie, direção, obstáculos, clima e luz. Tocha/lanterna acesa neutraliza parte da vantagem visual; o contato próximo continua detectável. Ruídos fracos furtivos podem provocar uma breve pausa de atenção antes da fuga.
- Colisão dos pés preservada para as quatro posturas. Não permite atravessar árvores, pedras, agentes ou paredes. Não foi introduzida passagem por espaços menores.
- HUD/controles indicam postura; o sprite existente é renderizado com altura reduzida e pés ancorados como visual **provisório**, inclusive a posição da tocha. Arte definitiva: folhas de animação próprias agachado e rastejando, 8 direções para os quatro personagens, mantendo escala, paleta e âncoras.
- A furtividade permite aproximar-se de garça/sanhaço e de caça existente. Captura/abate de aves, itens, receitas e balanceamento entram na 0.3.4; esta rodada não acrescenta loot. A postura é transitória e não altera o formato do save; ao carregar começa em pé.
- Validação: `npm test` inclui 7 testes de furtividade (velocidades, controles, colisão, luz, sons, garça e atenção). `npm run test:stealth:session` passou na sessão real com Canvas (adaptador local @napi-rs/canvas), teclado, toque virtual, HUD e água. Interface de toque em aparelho real ainda pendente.
- Camuflagem por vegetação é melhoria futura de percepção; não confundir com a redução por postura.

## Decisões planejadas — fauna e expansão
**0.3.4: abelhas defensivas.** Manter uruçu sem ferrão atual (10 abelhas visuais por colmeia) e introduzir colmeia distinta de abelha africanizada. Um enxame coletivo tem alerta, defesa, perseguição de alcance limitado, retorno, dano com intervalo e recuperação. Reage a invasão/perturbação, ruídos, coleta; fumaça e proteção oferecerão contrajogo. Avaliar interação com NPCs/mobs, persistência e balanceamento, sem transformar a uruçu em inimiga.

**0.3.6: fundação multirregional.** Definir ID da região, coordenadas locais/globais, sementes derivadas determinísticas, deltas por região, estado do jogador, relógio global e migração compatível dos saves legados para a região central. Preparar transição segura em bordas/rotas de navegação, não carregar nove mundos simultaneamente. Preservar a semente, conteúdo e identificadores da região original 400×400.

**0.4.0: mundo em nove regiões.** A região original ocupa o centro (0,0) de uma grade 3×3; oito regiões vizinhas de 400×400, total lógico de 1.440.000 tiles (1.200×1.200). Criar sob demanda e descarregar regiões distantes, mantendo persistência independente e simulação agregada onde necessário. A travessia exige progressão coerente (canoa/embarcação, instrumentos de navegação, roupas térmicas, suprimentos e proteção conforme bioma), sem bloquear o mundo original. Mapa geral deve revelar o que foi explorado. Manguezal e gelo são biomas prioritários de expansão, com próprios recursos, fauna, clima e desafios; demais regiões e localização definitiva ficam para design futuro. Não alterar o mapa pequeno 200×200 legado. Implementação por marcos e testes de continuidade, bordas, save, retorno e memória/desempenho mobile.

## Rodada 6 — 0.3.3a: cognição e planejamento explícito
- Necessidades com urgência não linear acima de 75 e prioridade fisiológica a partir de 90; o perigo imediato prevalece. Traços individuais de diligência e paciência influenciam rotina e compromisso. A margem entre objetivos evita indecisão.
- Moradores: plano em etapas para alimentação/hidratação. Estoque disponível → voltar para casa → consumir (2 s reais). Estoque vazio → caminhar à fonte da vila → coletar (4 s) → levar uma unidade → consumir. A fome/sede só é reduzida ao consumir, descontando uma unidade da carga individual ou despensa. Carga sobrevive a interrupções. Alvos inválidos são reavaliados; bloqueios persistentes têm intervalo de nova tentativa. Fonte de água da vila é produção abstrata, inclusive onde não existe lago; não representa beber água salgada. Ainda não há inventários reais, agricultura detalhada nem economia de escassez completa.
- Fauna apta: planos de aproximação/consumo, perseguição/busca, descanso e fuga de predador. Consumo não reaproveita tempo parcial de outro recurso; ameaças podem interromper. Objetivos sem recurso ou caminho entram em espera temporária.
- Save mantém carga e planos humanos validados; rotas, planos de fauna e histórico de decisões são efêmeros. Simulação abstrata distante não executa rotas e invalida os planos detalhados; conserva a carga ou consome uma unidade quando necessário.
- F3 informa etapa, carga e motivo/falha recente. Nenhuma alteração nos geradores, corpos de colisão ou velocidades do jogador.
- Arte furtiva: atlas opcional por personagem/postura, fallback para a imagem comprimida original se ausente ou inválido (e quando porta tocha acesa, até definir âncoras de mãos). Ver [PROMPTS_FURTIVIDADE.md](PROMPTS_FURTIVIDADE.md), contém 16 prompts completos e critérios; ferramenta `tools/build_stealth_sheet.py`. Sem imagens novas nesta versão. Quatro rodadas-alvo: 0.3.3b Nawa, 0.3.4a Cauã, 0.3.4b Helena, 0.3.5a Mateus, em paralelo à evolução funcional; revisão antes da ativação.
- Limites: plano de abastecimento ainda usa pontos de produção abstratos; planos de outras tarefas, cooperação e distribuição de estoque entram nas fases seguintes. Fauna de voo/poleiro/água mantém limitações anteriores. Captura de aves, abelha defensiva e expansão continuam previstas, não implementadas aqui.
- Testes: prioridades, interrupções, persistência de carga/plano, bloqueios temporários, ciclo de abastecimento em vila gerada e seleção de atlas. Aprovação visual em celular real continua pendente.


## Rodada 7 — 0.3.3b: arbitragem de recursos e sprites de Nawa
- O ciclo dos moradores foi dividido em decisão conjunta e execução: uma unidade da despensa só pode ser reservada por um morador; fome/sede crítica (≥90) prevalece, depois planos comprometidos e nível de necessidade. Quem não obtém reserva busca na fonte. Nenhuma unidade é debitada até consumo real. Reserva é efêmera e reconstruída a cada decisão, inclusive depois de load; perigo ou troca de objetivo libera a intenção. Conversa mantém reserva válida; saída da vila ativa libera. Carga pessoal não disputa a despensa.
- Se a reserva deixa de ser válida, o plano é reavaliado antes de caminhar à residência. A coleta reinicia se afastado do ponto de atividade; produção da rotina não carrega tempo parcial para outra tarefa. 
- Necessidade social só cai com outro morador socializando próximo (48 px e visão desobstruída), ou conversa do jogador. Se o encontro não acontecer em 8 s reais, volta à rotina por um intervalo. Ainda não há sistema de relacionamento/reputação.
- Fauna: memória transitória dos últimos 8 alvos inacessíveis/abandonados por agente, com expiração. Busca alternativas de água/alimento em vez de insistir no mesmo destino; caça sem avanço também desiste e pode retomar depois. Evita novas buscas enquanto objetivo efetivamente em cooldown. Não é compartilhada entre animais.
- Painel F3 mostra reserva da despensa ou quantidade de alvos evitados. 
- Nawa: duas folhas definitivas para esta integração (80 quadros no total); arte gerada a partir dos sprites originais, normalizada para a paleta e grade existente. Animação por distância específica das posturas, sombra alongada no rastejo. Hitbox, velocidades, sentidos e as demais artes não foram alterados. Fallback continua para os outros três personagens e para tocha acesa; ver `PROMPTS_FURTIVIDADE.md`.
- Testes: disputa por uma unidade, prioridade, ausência de companhia atrás de parede, memória de alvos, seleção de atlas real em Canvas para 8 direções e fallback. Mantida a auditoria das colisões de vila e fauna densa. Sem validação visual em celular real.
- Próxima rodada: 0.3.4a, fauna avançada/caça de aves e sprites de Cauã. Abelhas defensivas permanecem em 0.3.4b com Helena. Expansão multirregional segue no cronograma.


## Rodada 8 — 0.3.4a: aves, caça furtiva e sprites de Cauã
- Garça procura pontos de pesca na margem; sanhaço busca árvores com fruta madura e pouso disponível. Planos explícitos de aproximação, consumo e descanso, incluindo água doce. Deslocamentos longos usam voo, sem teleporte. Fome/sede diminuem só ao concluir consumo; manchas naturais têm renovação (90 min para pesca, 180 min para fruta), não retiram itens/frutas do jogador.
- A ave que percebe o jogador emite um alarme perceptível por aves da mesma espécie próximas, sujeito a distância, clima e obstáculos. Não há retransmissão em cadeia. A fuga procura pousar longe da ameaça lembrada, e não em um ponto aleatório em direção ao perigo.
- Captura com E (ou ação no toque): adaga, postura rastejando, ave no chão sem alerta ou fuga, linha de visão e alcance curto (19 px garça, 14 px sanhaço). Lanças/facão funcionam no chão; arco permite abate no chão ou em voo baixo (até 8 px acima do solo). Flechas usam primeiro contato ao longo do segmento, inclusive paredes, e não atravessam o primeiro alvo atingido. Corujas/morcegos mantêm comportamento anterior.
- Garça: 2 de carne e 2 penas, recolonização após 5 dias do jogo. Sanhaço: 1 de carne e 1 pena, após 3 dias. Estado de ausência salvo; sem recompensas duplicadas. Carne de ave assável na fogueira; penas são material reservado a receitas futuras. Novos três ícones próprios.
- F3 inclui também aves pequenas e em voo na inspeção de decisões.
- Cauã: 80 quadros próprios de agachado/rastejando, 2 atlas RGBA compatíveis com o motor. Nawa preservada; Helena e Mateus permanecem no fallback. Ver PROMPTS_FURTIVIDADE.md.
- Testes automatizados específicos em `tests/birds.test.mjs`, incluindo persistência do retorno, caça, colisão varrida, alimentação e alarme. `npm test` passou; `npm run test:birds:session` e `npm run test:stealth:session` passaram no Canvas simulado. Validação visual e balanceamento em navegador/celular real ainda pendentes.
- Próxima rodada: 0.3.4b — abelhas defensivas (sem alterar uruçu) e arte furtiva de Helena. As etapas de sociedade e expansão em nove regiões permanecem no cronograma.


## Rodada 9 — 0.3.4b: abelhas defensivas e sprites de Helena
- Nova colmeia de abelhas africanizadas, com favos visíveis e sprite distinto. Uruçu (colmeias, mel, voo visual e regeneração) preservada. A nova camada de objetos é determinística e nasce só em locais secos/livres, fora da área inicial e das ilhas de vila; até 4 em 200×200, 16 em 400×400. Não modifica geradores, terreno, objetos base, sementes ou fingerprint; em save legado, não sobrepõe construções/posição do jogador.
- IA coletiva (sem 16 corpos físicos por enxame): ociosa → aviso (0,95 s) → perseguição → retorno → recuperação (4 s). Ameaça por aproximação/visão ou memória sonora (corrida, ferramenta, arco e impacto). Raio de alerta de 54 px em pé, 86 correndo, 38 agachado, 26 rastejando; eventos sonoros podem aumentar a distância. Afastar-se durante o aviso cancela. Em defesa, atualiza alvo pela visão ou último ruído; se perder contato, retorna após curto intervalo. Persegue por até 7 s ou até 180 px da colmeia; retorno por voo gradual, sem teleporte.
- Ferroada: 7 pontos de vida, intervalo mínimo global de 1,2 s; parede/obstáculo evita ferroada direta. Capa de folhas reduz 30% e capacete de caveira 10% (combináveis, nunca imunidade). Fogueira acesa externa a 72 px da colmeia ou do jogador oferece proteção de fumaça; nadar, embarcar, entrar em casa/caverna ou chuva forte interrompem ataque. Guardas repousam à noite, mas coletar mel sem fumaça provoca defesa mesmo nesse horário.
- Interação E: mel silvestre (2 unidades base; distinto do mel de uruçu, usa ícone de mel compartilhado), renovação após 5 dias de jogo; coleta sem fumaça provoca defesa imediata. Coleta durante trovoada bloqueada. O cooldown de colheita, HP e estados coletivos ativos são persistidos; saves antigos recebem camada nova sem exigir migração.
- Zumbido de alarme espacial percebido por animais e moradores em alcance, sujeito a obstáculos/clima: fauna foge e NPC busca segurança; não há dano direto a NPCs/mobs nesta rodada. O alerta não vira lembrança falsa do jogador. F3 exibe estado, raio de alerta e limite de perseguição.
- Helena: 80 quadros novos, atlas próprios de agachado e rastejo. Arte dos outros personagens preservada.
- Testes: estados e perseguição, limites e intervalo, perda de contato, fumaça, noite, chuva, equipamento, reação de fauna, persistência e identidade do mapa; sessão simulada exercita coleta por E, dano, fumaça, retorno, reload e uruçu. `npm test` aprovado; teste de sessão da nova colmeia aprovado, teste de sprites aprovado, 22/22 verificações da uruçu preservadas e integração de NPCs reagindo ao alarme aprovada. A validação de sensação e balanceamento em jogo real fica pendente.
- Próxima rodada: 0.3.5a — inteligência social dos moradores e sprites de Mateus.

### Prompt de arte — colmeia defensiva
Geração integrada, referências `assets/environment/hive_busy.png` e `hive_quiet.png`:

> Use the original uruçu hollow log sprites ONLY for pixel density, scale, natural palette, perspective and outline. Generate a distinct Africanized honey bee colony: short upright broken dark brown trunk with a wide irregular opening exposing pale golden hexagonal honeycomb and amber wax patches. No painted bees, ground, shadow or text. Top-down 3/4 pixel art, limited palette, dark 1-pixel edge, light from upper left, transparent alpha. Isolated compact silhouette for 28×34 pixel sprite.

Resultado normalizado: `assets/environment/hive_defensive.png` (28×34 RGBA).


## Rodada 9 complementar — 0.3.4c: seleção de personagem
- A prévia de "Quem vai se perder?" começa com 0,6 s em pose frontal e percorre frente, direita, costas e esquerda, andando a 8 quadros/s. Reaproveita as folhas dos quatro personagens e suas sequências de passos, inclusive alternância de pernas e balanço vertical.
- Ao trocar personagem, reinicia a apresentação. Preferência de movimento reduzido mantém pose frontal. Sem novos sprites, alterações no jogo, dimensões da interface, colisões ou formato de save.
- Testes de todos os ciclos/direções dos quatro personagens, apresentação em DOM simulado, troca de personagem, encerramento da animação e movimento reduzido.
- Próxima rodada continua sendo 0.3.5a (inteligência social e arte furtiva de Mateus).

## Decisões planejadas — mão ativa e companheiros

### 0.3.5b — Mão ativa (infraestrutura reutilizável)
A mão deve representar a intenção do jogador, não uma segunda mochila.
- Adicionar botão **MÃO** junto de **AGIR** na interface de toque e atalho proposto **H** no teclado. Exibir ícone/nome/quantidade ou "Mão vazia"; abrir painel de seleção com itens carregados elegíveis, opção de guardar e fechamento pelos controles existentes. Sem sobreposição aos botões de postura, joystick ou inventário.
- Equipar referencia um item real, sem retirar/copiar uma unidade do inventário. Equipar peixe não o come, equipar tocha não cria chama, equipar arma não dispara. A mochila mantém suas ações explícitas (comer, fabricar, usar); E/AGIR executa uma ação contextual com alvo elegível e validação de alcance, visibilidade e recursos. Exibir verbo claro ("Oferecer peixe", "Acender tocha", "Cortar", "Pescar").
- Primeiros itens: mão vazia; tocha e lanterna; ferramentas, armas, vara, arpão; filé de peixe cru (`file_peixe`), carne de ave (`carne_ave`) e de teiú (`carne_teiu`). Integrar progressivamente ações existentes: corte, mineração, coleta, pesca, caça, iluminação. Ferramenta explicitamente empunhada tem prioridade; com mão vazia, manter escolha automática atual durante a transição. Se item equipado for incompatível, fornecer dica e permitir guardar/trocar; não gastar item indevidamente.
- Preservar T como atalho de iluminação, I para mochila e C para postura. Integrar com o ciclo atual de tocha acesa, toco reaproveitável e lanterna: guardar/apagar de forma segura preservando combustível, não acender outra tocha ao reequipar o toco, não iluminar com a mesma mão ocupada por comida/arma. Luz fixa independente. Saves legados mantêm a iluminação atual até escolha explícita.
- Renderizar itens pela âncora da mão e quadro/direção do personagem, aproveitando sobreposições de ferramenta/tocha; completar âncoras para novos atlas furtivos em rodada própria quando necessário. Inicialmente a indicação de mão na HUD deve ser confiável mesmo se algum item ainda não tiver arte em todas as poses.
- Campo opcional `activeHand` validado ao carregar e após consumo, quebra, descarte ou morte. Conferir disponibilidade ou instância da tocha ativa/toco, limpar referência inválida sem duplicar item. Validar saves antigos, troca de mão e combustível, ações anteriores e toque em tela estreita.

### 0.3.5d — Familiarização e nova espécie
Introduzir o **cachorro-do-mato** como fauna própria e aproveitar o **gato-do-mato** existente. A possibilidade de criar vínculos com esses animais é uma liberdade ficcional do jogo, não uma representação de domesticação real nem incentivo a ter fauna silvestre como pet. Cães e gatos domésticos nos povoados poderão ser espécies separadas posteriormente.

| Animal | Perfil inicial de jogo | Item oferecido | Benefício futuro (0.3.5k) |
|---|---|---|---|
| Gato-do-mato (existente) | Discreto, desconfiado, atividade noturna, caça pequena | Filé de peixe cru | Perceber pequenos animais/rastros próximos, alertar discretamente |
| Cachorro-do-mato (novo) | Cauteloso, explorador, mais ativo no crepúsculo; bordas da mata e caatinga (configuração inicial de balanceamento) | Carne crua de ave ou teiú | Alertar para perigo, investigar rastros próximos |

- Reusar a IA de fauna, necessidades, Utility AI (`agentMind.js`), percepção, memória, navegação e corpos físicos; adicionar objetivos de investigar alimento e familiarizar, não um segundo motor de NPCs. A nova espécie recebe perfil sensorial, habitat, dieta, velocidades, corpo, animações e regras de fuga próprios. Gerar IDs estáveis sem renumerar animais preexistentes, manter fingerprint/geração do terreno e conferir migração de saves.
- Alimento na mão é um estímulo local, condicionado a alcance, fome, percepção e risco; não funciona como ímã através de paredes. Com aproximação silenciosa, o animal pode investigar por iniciativa própria; corrida, fogo próximo, ataques e perigo geram recuo. Não obrigá-lo a aproximar-se.
- Ação explícita **Oferecer** registra uma oferta a um animal próximo. Debitar exatamente uma unidade somente quando o animal aceita/consome, revalidando estoque e contexto; cancelar se o alvo fugir, ficar indisponível ou houver outra ação invalidante. Sem consumo duplicado, sem recompensa repetida por E. Fome/saciedade, intervalos e ganhos limitados por dia de jogo evitam exploração.
- Evolução individual: selvagem → curioso → tolerante → familiarizado → companheiro (última mudança entra em 0.3.5k). Registrar confiança e lembrança do jogador; violência reduz confiança, ameaça interrompe aproximação. Não prometer tempo fixo de domesticação: calibrar com o ciclo de 12 min e testes. Não exige capturar nem ferir o animal.
- Persistir confiança pelo ID da fauna junto do estado já salvo. Não recriar indivíduos diferentes toda vez que saem da área ativa.

### 0.3.5k — Companheiros autônomos
- Ao atingir confiança suficiente, permitir estabelecer vínculo e escolher nome. Primeiro limite: um companheiro ativo por jogador; preparar suporte futuro a vários vinculados na base. Painel contextual com **Seguir**, **Esperar**, **Chamar**, **Voltar à base** (quando definida e alcançável) e **Liberar vínculo** com confirmação integrada à UI.
- O companheiro continua agente: tem fome, sede, cansaço, vida, medo, procura abrigo, água e descanso. Comandos são objetivos, não movimento forçado. Perigo e necessidades urgentes podem interromper a ordem; mostrar motivo no HUD/diálogo contextual/F3. Alimentar exige recurso real. Não é invencível nem fonte ilimitada de loot.
- Seguir com distância confortável, interação física e reserva de vagas; usar caminhos contornando obstáculos e não empurrar o jogador ou atravessar portas. Não teleportar no mesmo mapa para encobrir falhas de rota; desistir/replanejar de forma visível e permitir reencontro. Proteger alvo aliado de ações acidentais de caça.
- Água profunda, canoa, cavernas e interiores têm regras de entrada/espera explícitas, respeitando locomoção e segurança da espécie. Inicialmente, esperar em local seguro quando não puder acompanhar. Ajustar viagens entre regiões na 0.3.6/0.4.0, sem duplicar ou abandonar silenciosamente o companheiro.
- Persistir identidade, espécie, nome, confiança, necessidades, vida, posição, ordem, base e região. A mesma entidade muda de estado (selvagem → vinculada), sem gerar cópia; renovação de população não duplica um indivíduo vinculado. Simulação distante agregada com orçamento de IA, não atualizar rotas do mundo inteiro. Prever mortalidade, perda de vínculo e recuperação/reload de forma consistente.
- Validação: reação a postura/ruído/obstáculos, recusa e consumo de oferta, confiança gradual, troca de mão, fuga, seguir em gargalos, espera, separação por água, carregamento de save novo/antigo e F3. Balancear benefícios e desempenho evitando que substituir a exploração ou a caça seja automático.

### Arte — referência histórica do prompt lateral (substituída pelo plano direcional abaixo)
Referência de estilo: `assets/animals/gato.png` e sprites terrestres do Perdido, não a aparência de um gato. Planejar uma folha por rodada, depois normalizar grade, recorte e transparência; o motor espelha a orientação lateral.

> Original pixel art sprite sheet of a Brazilian wild canid (cachorro-do-mato) for Perdido, using the attached existing wildcat and terrestrial animal sprites ONLY for pixel density, top-down three-quarter viewpoint, limited earthy palette, one-pixel dark edge, light from upper left and game scale (32 px ground tile). Distinct small-to-medium wild canid, gray-brown coat, darker back and tail, pointed ears, slender muzzle, four-legged natural anatomy. Same individual, size, palette and right-facing orientation in every frame. Separate, equally spaced frames: idle, walk contact, walk passing, opposite walk contact, opposite walk passing, run contact, run extension, sniff ground, eat, sit, alert and sleep. Keep paws consistently aligned at the ground baseline, no clipping or overlaps, transparent alpha, no labels, grid, text, cast shadow or decoration. Target compact game-scale silhouettes; do not upscale into soft illustration.

Nenhuma arte ou sistema de mão/companheiros foi entregue em 0.3.4c; esta seção estabelece a ordem e os critérios das próximas implementações. A expansão e os biomas novos permanecem no cronograma.

## Rodada 10 — 0.3.5a: encontros sociais e memória de relacionamentos
- Moradores em atividade social na agenda ou por necessidade chegam fisicamente ao destino; quando dois residentes da mesma vila estão disponíveis, parados, a menos de 48 px, com linha de visão e fora do intervalo de reencontro, podem formar um par exclusivo. Afinidade e proximidade priorizam a escolha; moradores da mesma casa têm preferência inicial. Um encontro dura 4 s reais e ambos viram o corpo para o interlocutor. Não há socialização automática só por estar parado, nem conversa simultânea com várias pessoas.
- A conclusão reduz 12 pontos de necessidade social dos dois e atualiza, reciprocamente, afinidade (+5), contagem e momento do encontro. Afastamento, obstrução, conversa com jogador ou mudança de tarefa/necessidade interrompem sem crédito. Intervalo de 60 min do jogo para o mesmo par. Busca sem parceiro desiste após 8 s no destino e volta à agenda por um intervalo; não há teleporte. A produção anterior, a despensa, os planos de abastecimento, abrigo e sentidos são preservados.
- Diálogo do jogador passa a reconhecer encontros repetidos, objetivos fisiológicos e interlocutores recentes. Conversas em sequência não reduzem sociabilidade repetidamente: intervalo de 60 min do jogo. XP continua apenas no primeiro encontro. F3 mostra o parceiro ativo.
- Save por identidade estável de morador: até 16 relações, afinidade 0–100, contador, minuto do último encontro e memória de visitas do jogador. Relações inválidas/de outra vila não restauram; conversas ativas não são salvas. Simulação distante não inventa encontros nem afinidade.
- Mateus: concluídos os dois atlas furtivos 240×512 (80 células), oito direções. Os quatro personagens passam a ter arte própria; fallback para tocha acesa permanece. Processo e prompts em PROMPTS_FURTIVIDADE.md.
- Validação automatizada: encontros exclusivos, linha de visão, interrupção sem crédito, intervalo, reconhecimento do jogador e save legado; dois moradores em vila gerada caminham até o lazer e concluem conversa recíproca. Suíte npm test e renderização furtiva dos quatro em Canvas simulado passaram. A suíte browserless legada de NPCs foi encerrada pelo ambiente (código 137), sem resultado conclusivo; a integração específica de agentes passou.
- Primeiro marco social, sem declarar simulação de família, economia individual, reputação coletiva ou diálogo gerado por IA completos. Conversas não precisam de serviço externo. Ainda falta planejar encontros fora dos pontos de lazer, cooperação por tarefas, resolver conflitos e relações de longo prazo em rodadas futuras.
- Próxima rodada: 0.3.5b — mão ativa e primeira arte direcional do cachorro-do-mato, em paralelo à programação.

## Refinamento de 0.3.5b–k — animação e autonomia dos companheiros

### Locomoção animal: direções e atlas
A fauna existente já se desloca em vetores livres, mas grande parte das folhas terrestres é lateral, vista para a direita e espelhada para a esquerda. Para companheiros acompanhando trajetos longos e curvas, esse visual não é suficiente. Não alterar a inteligência para restringir a caminhada a oito ângulos: quantizar **só o desenho**, por vetor de deslocamento real após colisões, com histerese perto do limite angular para não alternar linhas freneticamente. Quando parado, preservar direção ou olhar para o estímulo.

| Rodada | Arte paralela | Critério |
|---|---|---|
| 0.3.5a | Mateus (último humano) | 2 atlas furtivos, 8 direções |
| 0.3.5b | Cachorro-do-mato, locomoção | 5 vistas-base: frente, costas, direita, diagonal superior direita e inferior direita; demais espelhadas; caminhada/repouso |
| 0.3.5d | Gato-do-mato, locomoção | Mesmas 5 vistas, identidade do gato existente preservada; reutilizar arte também na fauna selvagem, se validada |
| 0.3.5k | Complementos de ambos | Trote/corrida, farejar, sentar/deitar, comer, alerta, descanso. Dividir por espécie/folha em subrodadas se a revisão exigir |

- Um atlas por espécie e ação/grupo de ações, células e âncoras próprias (quadrúpede não usa a grade 48×64 do humano). Proposta de contrato: 5 linhas de vistas-base, 5 colunas (4 fases de marcha e pose em pé imóvel), mais atlas de corrida/gestos separado. Espelhar apenas as três vistas para a esquerda; frente e costas próprias. Identidade/paleta/tamanho constantes e patas alinhadas; distinguir marcha alternada de quatro patas e trote/corrida de verdade, sem andar humano. Não ampliar hitbox ao trocar sprite.
- Animação por distância percorrida; não andar no lugar bloqueado, evitar reiniciar quadros a cada direção; parada, farejo, espera e olhar são ações separadas. Fallback lateral se arte incompleta, sem travar save ou carregamento. Primeiro o sprite do cachorro, depois o do gato; evitar gerar ambos e todos os gestos na mesma rodada.

### Prompt de locomoção (usar uma espécie por geração)
> Create an original transparent pixel art game contact sheet for Perdido. Same 32px tile scale, top-down three-quarter game camera, limited earthy palette, upper-left light and single-pixel outline as the attached existing terrestrial animal sprite. Use exactly 5 rows and 5 columns with wide transparent gutters. Rows: front (toward camera/down), back (away/up), right profile, upper-right diagonal (rear three-quarter), lower-right diagonal (front three-quarter). Columns: four sequential natural quadruped walking phases (alternating fore/hind contacts and weight transfer), then stationary standing. Same individual, dimensions, markings and proportions in every cell. Four legs, paws grounded, tail intact, no stretched/clipped shapes, no bipedal movement, no human clothing, no text, no grids or cast shadows. Transparent background. Left views will be mirrored by the game. 
- Cachorro: adicionar ao prompt "Brazilian wild canid, cachorro-do-mato; slender muzzle, pointed ears, gray-brown coat, darker back and tail; use the existing cat sprite ONLY for scale/style, not feline anatomy."
- Gato: anexar `assets/animals/gato.png` como identidade estrita; adicionar "The very same original wildcat from the reference, same coat and markings, feline anatomy, ears and tail; not a redesigned domestic cat." 
- Gestos: repetir a referência aprovada por espécie e gerar folha menor por ação, explicitando vista e pose; não ativar até revisão de grade, direção e escala.

### Seguir com liberdade, não como um objeto rebocado
Modo **Acompanhar** é uma intenção social, não coordenada fixa atrás do jogador. Valores abaixo são parâmetros iniciais de teste (tile de 32 px), sujeitos a espécie, personalidade, terreno e balanceamento.
| Faixa de distância | Comportamento preferido |
|---|---|
| 0–2 tiles (0–64 px) | Evitar ficar colado; parar, mudar de lado ou abrir espaço, sem empurrar |
| 2–5 tiles (64–160 px) | Acompanhar confortável, andar ou descansar, variar posição lateral/atrás/à frente |
| 5–9 tiles (160–288 px) | Exploração breve deliberada: farejar, investigar rastros, observar, perseguir curiosidade segura e voltar |
| 9–12 tiles (288–384 px) | Retomar contato, abandonar distração e buscar caminho até último ponto percebido do jogador |
| Acima de 12 tiles | Buscar reencontro por rota/último contato conhecido; se caminho ou percepção falhar, parar em ponto seguro, informar status e permitir chamar/rebuscar |

- Usar bandas com histerese e objetivos temporários (2–6 s reais), ângulos amostrados válidos e traços individuais. Não mudar alvo todo quadro. Cachorro tende a patrulhar e retornar mais frequentemente; gato escolhe pausas mais longas, laterais, observações e retornos próprios. Distâncias não são "rédeas": insegurança, necessidade e topologia podem impedir reencontro, sem ignorar física.
- Ritmo independente: andar, trotar quando atrasado, diminuir ao entrar na faixa confortável; nunca igualar mecanicamente cada giro do jogador. Pode passar à frente, cheirar um tronco, parar e olhar para trás enquanto o jogador anda. Furtividade do jogador sugere espera/andar discreto se treinado, não sincronização das pernas ou imunidade ao som.
- Conhecimento limitado: visão/audição/cheiro como pistas com alcance, memória do último contato e pontos recentes seguros; não saber posição global através de água/paredes. Usar navegação e reservas atuais, alternar caminho ou aguardar se bloqueado. Não teleportar. Chamar tem resposta condicionada à distância e obstáculos, com indicador "voltando", "explorando", "esperando", "sem contato".
- Ordem **esperar** fixa uma área de descanso segura; **voltar à base** segue trajetória possível; **chamar** aumenta prioridade de reencontro por tempo limitado; fome extrema, ferimento, medo e perigos ainda prevalecem. Animais não seguem automaticamente para água profunda/interior/caverna; encontro seguro explícito antes de travessia.
- Testar caminhada reta, zigue-zague, corrida, parada repentina, obstáculo, passagem estreita, perda de contato, reencontro, afastamento voluntário e retorno, mudança de postura, save/load e personagem embarcado. Métricas: distância variável, ausência de sobreposição, alternância de poses, nenhuma mudança impossível de posição e nenhum consumo/XP duplicado. Não ampliar a área de IA global: manter orçamento de navegação, fazer reavaliação espaçada e simulação agregada distante.

## Rodada 11 — 0.3.5b: mão ativa e atlas inicial do cachorro-do-mato

### Mão
- H ou clique no novo indicador da HUD desktop; botão MÃO no toque, acima de FURTIVO. Seletor paginado usa o menu temático do jogo; teclado, números, mouse e toque selecionam. Esc ou H fecha. Mão livre (auto) conserva a escolha automática anterior. O seletor pausa o relógio/IA; indisponível durante pesca, natação, remo, golpe, construção, sono ou outras janelas.
- Itens elegíveis: tocha (inclusive parcialmente queimada), lanterna, peixe cru, carnes cruas, adaga, pedra e ferramentas/armas já existentes. Equipar só mantém uma referência ao estoque, nunca copia nem consome. HUD mostra nome e quantidade; no corpo usa o ícone reduzido, ancorado nas mãos das folhas de caminhada. Nos atlas furtivos dedicados, a HUD mantém indicação, até revisar âncoras específicas; a tocha acesa continua com o fallback anterior.
- Coleta/mineração usam a ferramenta explicitamente selecionada quando compatível, inclusive se de nível inferior; facão no capim, resina, pá, enxada, ninho, pesca, arpão, arco, golpes e captura furtiva respeitam seleção. Armas mantêm pré-requisitos anteriores (adaga para aproveitar caça, seta/anzol/isca quando aplicável). Com mão explícita incompatível não há troca silenciosa de ferramenta; interação simples, colher/pegar e usar inventário continuam disponíveis. H permite voltar ao modo automático. Não muda golpes, durabilidade, loot ou velocidades.
- Trocar de item apaga a luz portátil não selecionada; tocha acesa vira toco e guarda combustível. Equipar não acende nem consome. T, ação Acender/Apagar no menu e E sem alvo com luz selecionada controlam iluminação. T continua atalho de luz legado e, quando outro item está selecionado, seleciona uma luz disponível. A tocha parcial é usada antes de outra nova. Luzes fixas não mudam. Na morte a mão é liberada e a tocha parcialmente usada/apagada é perdida; itens não consumidos vão para a trouxa como antes.
- Campo opcional `activeHand` validado na restauração e a cada atualização (se item foi consumido, guardado ou quebrou, libera para modo auto); não altera SAVE_VERSION. Saves sem mão ativa preservam lanternOff e estado da tocha. Inventário mantém ações explícitas de consumo/fabricação; ainda não há oferecer, atrair ou domesticar animais, entrega prevista para 0.3.5d.

### Arte em paralelo
- Gerador integrado, referência de estilo do gato-do-mato, prompt de 5×5 da seção anterior (identidade do novo canídeo). Resultado aprovado para primeira locomoção: cinco vistas-base, 4 fases de caminhada + pose imóvel (25 células), três vistas complementares espelhadas no motor, 8 orientações lógicas.
- `assets/animals/directional/cachorro_do_mato_walk.png` (260×240 RGBA), grade 52×48, âncora (26,43), escala uniforme .215; até 44 px de largura lateral. Cauda na vista traseira/diagonal superior pode passar da âncora. Recorte por bandas transparentes por linha e paleta comum de 40 cores, sem cortar ou esticar. Ferramenta `tools/prepare_quadruped_grid.py` e contrato `js/data/quadrupedSprites.js` prontos: direção com histerese, quadro por distância percorrida, parada e espelhamento.
- **Apenas arte preparada:** não registramos a espécie nem carregamos o atlas durante as partidas antigas; a 0.3.5d integrará espécie, animação direcional no render da fauna, familiarização e atlas do felino existente. Corrida, trote, alerta, farejo, comer, descanso, acompanhar com autonomia e comandos continuam no plano de 0.3.5k. Validação visual em navegador/celular real pendente.

### Validação
- `node tests/activeHand.test.mjs`: seleção e estoque, ferramentas, combustível, paginação/bloqueio, restore e direções/quadros do atlas.
- `npm run test:hand:session`: partida real em Canvas simulado; H, toque virtual, pausa do relógio, HUD/click, escolha de ferramenta, tocha, save, quebra.
- Regressões: `npm test` aprovado; iluminação legada 18/18, caça/pesca 33/33, roça 33/33, desgaste 16/16, toque 36/36, furtividade em sessão aprovados. A UI DOM móvel ainda requer validação manual em aparelho real.

## Ajuste intermediário — 0.3.5c: pegada direcional

- O ponto de pegada de cada tipo de ferramenta é fixado nas âncoras das mãos do quadro corrente, com inclinação por direção, espelhamento lateral e leve balanço por fase da passada; alimentos mantêm o ícone compacto.
- O quadro da caminhada agora é resolvido antes da camada traseira, eliminando o atraso de um quadro na mão ativa e na tocha acesa quando o jogador está de costas. A camada dianteira continua após o corpo.
- Sem mudanças na jogabilidade, no inventário, nos golpes ou nas folhas de sprites. Poses furtivas dedicadas continuam com indicação na HUD; a integração visual específica delas fica para revisão futura.
- A próxima entrega de fauna/familiarização passa a ser 0.3.5d e a dos companheiros 0.3.5k.
- Validação: contrato visual em quatro personagens, oito direções, repouso e quatro fases da caminhada; prévia renderizada a partir dos sprites reais; testes de mão ativa, furtividade e luz.


## Rodada 12 — 0.3.5d: fauna e familiarização

- Cachorro-do-mato: habitat de bordas de mata, clareiras, campos e Caatinga, atividade crepuscular, percepção própria, velocidade reduzida de caminhada e fuga mais rápida. Geração acrescentada ao final da sequência de espécies: mesmos IDs e posições dos animais antigos; fingerprint do terreno e SAVE_VERSION inalterados. Usa corpos, navegação, necessidades, percepção e caça simples da fauna, sem atacar o jogador.
- Ambos os quadrúpedes usam oito orientações (cinco vistas-base e três espelhos), quatro fases de marcha e repouso; avanço pelo deslocamento real, não pelo comando. Direção com histerese. O felino preserva os sprites antigos para sentar, espreitar e dormir; o canídeo ainda usa repouso em pé e ciclo de marcha acelerado para fuga, até as folhas complementares da próxima rodada.
- Alimento na mão (H/MÃO): filé de peixe cru para o gato; carne crua de ave, teiú, sapo ou jabuti para o cachorro. O estímulo local respeita linha de visão, fome, horário, distância, luz/fogo e ameaça; postura cautelosa facilita aproximação. O animal investiga por intenção própria, mantendo folga; não segue o jogador como companheiro nesta fase.
- E/AGIR **Oferecer** a até 28 px de distância. Uma oferta por vez; aguardar ~1,4 s parado. Somente na aceitação retira uma unidade do estoque real, reduz fome em até 42 e aumenta confiança (gato +18, cachorro +22). Trocar mão, mover-se, entrar em interface, perder alcance, susto, ausência do animal ou do estoque cancela sem custo. Intervalo mínimo de 180 min do jogo e até duas ofertas aceitas por dia e indivíduo, além da fome/saciedade. Agressividade percebida (golpes/ruído de ferramenta) reduz confiança com intervalo.
- Selvagem → curioso (15%) → tolerante (45%) → familiarizado (80%); indivíduos tolerantes não fogem automaticamente ao perceber jogador calmo. E sem o alimento adequado informa o estágio e percentual, F3 exibe confiança no diagnóstico. Campo opcional por ID no save; restauração valida limites; sem oferta pendente em saves. Vínculo definitivo, seguir, esperar, nomes e comandos são 0.3.5k.
- Chuva: testes reais de copa de árvore confirmam chuva normal coberta, fora dela exposto e trovoada sem proteção. Aviso passa a ter fundo escuro, altura calculada por linhas para caber em toque, e exibe aquecido + abrigado juntos. Caverna limpa estado antigo de abrigo de chuva. Sem alteração de resistência, chuva ou raio de copa.
- Arte: `assets/animals/directional/gato_do_mato_walk.png` (260×240 RGBA, células 52×48, âncora 26,43, 25 quadros) gerada pela ferramenta de imagens usando a tira antiga como identidade; normalização `tools/prepare_quadruped_grid.py --scale .20`, 40 cores, transparência e escala coerentes com o felino existente. Prompt final (uma folha):
  > Original game sprite sheet for Perdido, matching the attached existing gato-do-mato sprite's identity: small slender spotted Brazilian wildcat, tawny ochre coat with distinct dark rosettes and striped long tail, round ears, pale muzzle. Reference solely for species identity and pixel art style. Precisely aligned 5 columns by 5 rows atlas, all 25 sprites fully isolated. Row 1 down; row 2 up; row 3 right side; row 4 upper right; row 5 lower right. Columns 1–4 distinct alternating quadrupedal gait phases; column 5 standing idle. Same size, palette, 3/4 top-down viewpoint, compact crisp pixel art, dark thin outline, lighting upper left, fully transparent background, no grid, captions or shadows.
- Testes: `npm test` inclui familiarização e preservação da geração, ambos os atlas e HUD; `npm run test:familiarity:session` cobre carregamento real, E, cancelamento, débito e save. Regressões a1 (chuva), mão ativa, furtividade, hidratação, luz, toque e caça. Balanceamento de aproximação e revisão visual em dispositivo real continuam experimentais.

### 0.3.5e — Correções antes da rodada de interface
- F3 nível 2: esconde HUD normal, mantém diagnóstico e restaura barras ao sair.
- Zoom: mínimo 1x, máximo automático; atalhos por caractere, teclas físicas e numpad; corrigido passo salvo após resize.
- Celular: clima sempre visível, sequência com 12 s no total e 3 s por intervalo; segurar relógio 1,5 s abre comandos; campo de texto nativo visível.
- A rodada 0.3.5g cuida dos novos atalhos e organização da interface; autonomia dos companheiros passa a 0.3.5k.

### 0.3.5f — Interface: zoom independente
- Dois planos Canvas 2D: mundo em escala inteira variável; interface transparente em escala automática estável para a janela. O HUD, detalhes de ação, inventário, GPS, mapa, comando, diálogos e painel F3 não encolhem ou crescem com o zoom.
- Mínimo 1x; máximo pelo menos 3x, inclusive quando a escala automática é 1x ou 2x.
- Mouse e toque transformados nas coordenadas do HUD; balão de ação e alvos do GPS projetados do mundo para a interface. O retângulo da câmera no mapa acompanha o alcance real da vista.
- Teste `tests/browserless/zoomUi.test.mjs` valida as três escalas, medidas e interação.

### 0.3.5g — Interface e controles
- Roda do mouse não altera zoom; +/− e teclado numérico continuam funcionando.
- F4 ou ? abre guia paginado com pausa da partida; M mapa; F1 reservado ao navegador. Guia acessível pelo botão ? no toque.
- Categoria Consumíveis substitui Comida, incluindo alimentos, água doce na cabaça e cura; botão Beber. Cabaça vazia/água salgada continuam em Materiais. Faixa estreita de categorias ocupa a largura da mochila.
- Barra móvel em duas colunas em paisagem baixa, sem invadir o AGIR.
- Próxima rodada: 0.3.5h (trabalho e inventário dos moradores); companheiros reprogramados para 0.3.5k.


### 0.3.5h — Trabalho, logística e inventários dos moradores

Repriorização: completar os moradores antes de reaproveitar sua autonomia nos companheiros, evitando adicionar mais comportamentos sobre uma economia abstrata.

- O trabalho produtivo ocorre em pontos de atividade da vila: roça (mandioca), pesca (peixe), caça (carne), água (cabaça), coleta de fibra pelo artesão. Cada lote exige permanência contínua de 8–17 segundos reais e entra na carga individual (até três unidades). Nenhum crédito automático à despensa por ficar parado no setor.
- Pontos de produção compartilham reservas locais finitas, renovadas em uma unidade por 90 minutos de jogo. O abastecimento individual emergencial também retira unidades desses mesmos pontos. Os recursos da roça, inventário e mobs do jogador não são retirados nesta fase: os pontos são modelos produtivos da vila, não simulação de plantas ou captura de presas reais.
- Após carga cheia, fim do trabalho ou fonte indisponível, a IA pode priorizar entrega. O morador caminha com o cesto e ícone do produto até a residência; somente ao entrar transfere para a despensa comum (alimento/água) ou estoque de materiais. Deposita apenas a capacidade livre, conserva sobras. Necessidades urgentes e ameaças podem interromper a entrega, preservando carga.
- Ferramentas individuais: enxada, vara, lança, cabaça e facão; condição inicial 100%, perda de 12 pontos por lote, manutenção na bancada quando insuficiente até recuperar pelo menos 85%. Chuva leva ao abrigo e permite manutenção em casa. Ferramentas acompanham tarefas compatíveis na caminhada; as folhas de trabalho existentes continuam sendo usadas.
- Artesão coleta fibra se não há matéria-prima, entrega e usa uma unidade do estoque local para fabricar corda. O resultado só passa ao estoque compartilhado após nova entrega. Agricultores e moradores podem priorizar água/alimento em falta durante o período de trabalho, sem eliminar folgas e necessidades pessoais.
- F3 mostra carga e menor condição das ferramentas; conversa menciona o transporte real. Save por ID: tipos e quantidades da carga, ferramentas, totais, estoque de materiais e reservas produtivas. Campos opcionais com validação; saves anteriores preservam despensa e começam com carga vazia. Produção parcial é descartada ao mudar de tarefa ou carregar save; lote completo permanece.
- Fora da área ativa: aproximação em intervalos de uma hora, mesma fonte, estoque e carga, sem inventar posição detalhada. Chuva impede produção exposta. Ainda não é uma simulação integral de semana, nem economia de trocas.
- Testes: módulo puro (limites de fonte/estoque, renovação, reparo, fabricação, carga, persistência, legado e abstração), integração em vila de 400×400 (agricultor produz, caminha e deposita), colisões, necessidades e conversa preexistentes. Validação visual e balanceamento semanal em celular real pendentes.

**Próximos critérios:** 0.3.5i comunicação espacial de perigos sem onisciência, pedido voluntário de ajuda, distribuição de tarefas e vínculos sociais ativos; 0.3.5j economia, família, reputação e evolução de população/profissão, validar estoques por vários dias e compatibilidade de saves. Não declarar 6B-B/6B-C completas antes de validar os interiores habitados, ações visuais específicas, trabalho coletivo e semana simulada.

**Correção incremental 0.3.5h — fuga costeira:** gato-do-mato, cachorro-do-mato e outros terrestres corredores mantêm a rota de fuga; se a direção oposta à ameaça estiver bloqueada, buscam pontos conectados numa grade local de até 15×15 posições, passam pelas colisões normais e reavaliam um bloqueio real com intervalo. Se não houver saída, ficam atentos em vez de insistir no mesmo vetor. F3 mostra a rota. Testes de praia e beco fechado em `tests/escapeRoute.test.mjs`. Não altera a rodada social 0.3.5i.

 
### 0.3.5i — Inteligência coletiva: comunicação, ajuda e encontros
- A percepção direta é calculada para todos os moradores antes das decisões. Uma testemunha pode avisar outros moradores visíveis da mesma vila a até 128 px (84 na chuva). O aviso contém a última posição observada e instante, com memória separada e confiança menor; não revela onde o perigo realmente está agora, não atravessa paredes e não é retransmitido. Relato dura até 16 min de jogo, nunca além da memória original. Ameaça relatada próxima altera a prioridade para segurança, sem inventar visão.
- Um residente toma conhecimento da despensa junto de casa; o líder também quando chega à área de reunião. Caso falte água/alimento (abaixo de 60% da população, mínimo 3), pode pedir apoio próximo a um trabalhador disponível; máximo um compromisso extra por recurso/vila. Não recruta guardião/líder, folga, carga preexistente ou necessidade urgente. A tarefa adicional compete na Utility AI; usa a produção, ferramentas, navegação e renovação da 0.3.5h. Chuva, risco, necessidades urgentes, fonte indisponível ou prazo vencido liberam o compromisso. Ajuda pode desviar o trabalhador para outra profissão; não retira recursos do jogador.
- Ao obter o lote de ajuda, prioriza o retorno e entrega. Só a entrega física contabiliza ajuda e aumenta afinidade recíproca (+4, contador separado de conversas). Não duplica alimento nem concede ganho por promessa. Estoque recuperado invalida novo trabalho desnecessário; carga já coletada permanece. Compromissos locais não geram crédito em simulação distante.
- Amigos com afinidade recíproca de pelo menos 18 e disponíveis para lazer podem se convidar (a até 100 px, visão livre); ambos caminham até o mesmo ponto observado, com reserva de vagas. Conversa exclusiva de 4 s conclui e aumenta afinidade como antes. Emergências, chuva, falta de tempo ou mudança de agenda cancelam; não há encontros imaginários à distância.
- Indicadores discretos sobre moradores: ! aviso, ? pedido, + aceitou ajudar, ✓ entrega, … convite. Diálogo contextual e painel F3 apresentam emissor, ajuda/convite. Relatos e vínculos de ajuda são persistidos por ID validado, preservando saves antigos; pedidos e convites ativos são transitórios e reconstruídos por interação real.
- Validação: testes de visibilidade/expiração/sem retransmissão, memória e save, pedidos únicos, interrupções, entrega e vínculo, convites e exclusividade. Integração em vila real de mundo 400×400 confirma mudança de tarefa, coleta, transporte, entrega, encontro combinado e reação a relato. Inclui correção costeira 0.3.5h.
- Limites: comunicação local entre pares, não uma rede global; ajuda de abastecimento em paralelo, não execução sincronizada de múltiplos trabalhadores na mesma obra. Não há ainda famílias, comércio real, reputação coletiva, simulação populacional ou semana balanceada. Esses pontos e validação em celular permanecem para 0.3.5j/0.3.7.


### 0.3.5j — Sociedade e economia das vilas
- Famílias como grupos de moradores da mesma casa, sem inferir parentesco biológico. Contato e afinidade seguem a simulação local; na janela de refeição dois conviventes podem reunir-se junto à porta quando ambos chegam, sem colisão ou chuva. Cada pessoa consome uma porção real, se precisa e há alimento não reservado, no máximo uma por almoço/jantar. A conversa informa com quem mora. Não há ainda nascimento, envelhecimento, casamentos, crianças ativas nem interiores habitados.
- E/AGIR próximo ao líder abre menu: Conversar, Situação da vila, Doar recursos, Trocar recursos. Teclado, mouse e toque; menus pausam o relógio. Oferta de mandioca, milho, peixe e banana assados, água doce, fibra ou corda sai do inventário e entra no estoque comum. A cabaça de água volta vazia. Reputação 0–100 por vila, +3 se há carência, +1 em situação normal, máximo +8/dia. Conhecido (8), Respeitado (25), Amigo da vila (60).
- Escambo: 3 fibras por corda (2 após reputação 25), 1 corda por fibra, cabaça vazia + fibra por cabaça cheia. Preserva reservas de subsistência e materiais, recusa estoques cheios, revalida todos os itens na execução. Não cria itens ou reputação por abrir menu, nem há moeda ou mercado global.
- Prosperidade de 0–100 atualizada diariamente por despensa e necessidades críticas, histórico de 14 dias. A cada sete dias uma avaliação pode propor chegada/saída de um adulto ou mudança de ofício. Aplicação somente fora da área ativa/visível, sem remover líder/guardião ou carga; ocupação limitada por casas e máximo 10 residentes. Identidades originais, nomes, memória e vínculos preservados. Migrantes têm ID persistente; saídas são arquivadas, não mortes. Sem viagem física inter-regional por enquanto.
- LOD distante e sono: processamento cronológico em blocos horários, com as mesmas fontes finitas, ferramentas, estoques, necessidades e jornadas; emergência pode abastecer diretamente sem criar estoque. Saltos de depuração não inventam dias nem produção. Save opcional e validado: reputação, histórico, mudanças pendentes, lista de residentes e marca das refeições, além dos campos anteriores. Sem alteração da semente do terreno ou versão de formato.
- Teste de 168 horas: vila-modelo com cinco adultos, chuva por seis horas, estoque inicial 40/40; mínimo de alimento 18 e água 0, nenhum adulto com fome/sede crítica nas amostras horárias. É um teste de estabilidade e não garantia de equilíbrio universal. Testes adicionais cobrem migração, saída, requalificação, reservas, escambo, reputação e save; integração no mundo gerado confirma encontro de conviventes e consumo de duas porções, e sessão Canvas confirma abertura, pausa, doação e comércio com teclado/toque. Próxima 0.3.5k, companheiros autônomos; validação visual no celular e balanceamento semanal detalhado em 0.3.7.


### 0.3.5k — Companheiros autônomos
- Familiarização existente leva a 80% de confiança, com alimento, intervalo e saciedade respeitados. E/AGIR a 10–28 px, parado, calmo e com visão livre, oferece **Criar vínculo**; confirmação explícita, sem custo adicional. Uma unidade de cada espécie (até dois companheiros); permanece o indivíduo original, ID, necessidades e memória. O vínculo não representa domesticação real de espécie silvestre.
- P no computador ou botão de patinha no toque (visível após o primeiro vínculo), além de E/AGIR junto ao animal, abre controles. Situação indica modo, estado, distância, fome, sede e cansaço. Acompanhar, Esperar aqui (ancora na posição real do animal), Chamar de volta (raio 320 px/10 tiles, em terra, revalida alcance), Oferecer alimento com o item correto na mão, Escolher nome (lista predefinida; nomes livres em revisão futura). Menus pausam relógio e não criam itens.
- Não é uma posição fixa atrás do jogador. O gato explora mais longe, o canídeo retorna com maior frequência. Escolhe pontos locais acessíveis, observa/descansa por intervalos variáveis, retorna quando ultrapassa o raio de companhia, acelera quando fica para trás, dá passagem ao jogador. Necessidades podem interromper a exploração: caça real de presas pequenas, procura de água e descanso pela IA da fauna. Fome/sede ainda não causam morte do companheiro nesta versão.
- Visão local e rastro terrestre curto de até 180 pontos, observável só quando próximo; não segue coordenadas globais sem limite. Perde o rastro em teleporte, nado, canoa e interior. O retorno usa a navegação e colisão existentes, com folga em relação ao jogador, replanejamento e espera em rota bloqueada. Enquanto o jogador atravessa água, fica na última margem; não teletransporta para outra ilha, não embarca nem entra em interiores. Fora da câmera mantém atualização limitada aos dois indivíduos; ao voltar à margem pode reencontrá-los. Sons comuns do dono não provocam fuga; enxames continuam ameaças.
- Save opcional por ID: vínculo, modo, posição, âncora, última posição terrestre conhecida e nome. Valida espécie, confiança, quantidade e limites; rastro, ordens transitórias e rotas são reconstruídos, não persistidos. Não muda gerador/fingerprint/SAVE_VERSION. Não há combate de defesa, montaria, filhotes ou transporte por canoa.
- Arte: novo atlas canino de 15 poses, 5 vistas-base × 3 ações (sentado, dormindo, cabeça baixa para beber/aceitar comida); espelhos para oito orientações. assets/animals/directional/cachorro_do_mato_poses.png (156×240, RGBA, células 52×48, âncora 26,43); tools/prepare_quadruped_grid.py --columns 3 --scale .17. Gato mantém poses originais de sentar, dormir e espreitar, marcha direcional já pronta. Se atlas complementar não carregar, usa marcha/repouso originais.
- Prompt de imagem utilizado (referência: atlas de marcha canino; ferramenta integrada de geração de imagens): Original game Perdido, new complementary pixel-art sprite atlas, same Brazilian crab-eating fox, grey brown fur, reddish legs, pointed ears, bushy tail. Exactly 3 columns × 5 rows, 15 isolated sprites: rows down, up, right, upper-right, lower-right; columns sitting calmly, lying asleep, head lowered drinking/sniffing. Same 3/4 top-down view and proportions, crisp pixel art, upper-left lighting, transparent RGBA, no text, grid, shadows, water or objects.
- Testes: dois animais exploram e retornam, seguem jogador correndo, esperam, respondem ao chamado, contornam obstáculo, não atravessam água nem colidem, nome e modo persistem. Sessão Canvas real confirma E, P, toque, nome, ordem, pausa e save. Validação de todas as 15 células e seleção de pose. A revisão em aparelho real e o ajuste fino dos raios/velocidades ficam para 0.3.7.
- Próxima 0.3.6a/0.3.6b: fundação multirregional, cartografia e ecossistema; 0.3.7: desempenho e balanceamento; 0.4.0: expansão 3×3.

## Rodada 0.3.6a — Atlas e identidade regional (11/12/2026)

- Nove IDs fixos (NO, N, NE, O, C, L, SO, S, SE). O código original do mundo enorme (V2/V3-E) permanece no centro; os vizinhos têm códigos determinísticos derivados. Coordenadas globais de 1.200×1.200 tiles são identidade lógica, não uma matriz alocada.
- M abre mapa local; Tab ou botão Mundo abre a grade. Setas e toque selecionam regiões, sem iniciar viagem. As oito regiões vizinhas permanecem inteiramente nubladas; nenhuma é gerada nesta versão.
- Cartografia persistente, independente da chuva: cada célula cartográfica representa 4×4 tiles. Ao caminhar ou navegar no exterior, revela aproximadamente 12 tiles ao redor; nunca revela pelo GPS, menu ou interior. O mapa geral mostra a miniatura somente das áreas conhecidas. GPS/minimapa mascaram áreas desconhecidas e não antecipam o tipo de terreno. A porcentagem é por região.
- Saves atuais preservam semente e estado original; novos campos opcionais no formato v1. Histórico legado de habilidade Exploração (blocos de 16×16) migra para o atlas; onde não existe histórico, não se presume exploração. Mundos menores (200×200) continuam com mapa clássico.
- O estado ativo permanece no formato de save original. Arquivos inativos guardam deltas, fauna e moradores, construções, roça, cavernas, fogos e outros estados locais, mais timestamp do relógio global. A função pura de preparação de transição arquiva a origem e restaura o destino sem duplicar inventário/relógio e sem mudar o save original. É testada, mas ainda **não chamada** pela partida real.
- Miniaturas são 10 k caracteres por região visitada; terreno integral não é arquivado. Antes da 0.4.0, avaliar quota do localStorage, migração para IndexedDB se necessária, geração/chegada segura, falha e cancelamento da viagem, progressão e transporte de companheiros. Não prometer simulação simultânea de nove mapas.
- 0.3.6b: dinâmica de população por habitat, recuperação de recursos, efeitos da ausência a partir de timestamps, testes de longo prazo; 0.3.7: orçamento de memória e desempenho mobile. 0.4.0: travessia marítima real, tela de carregamento, commit após validação, retorno e persistência; expansão de biomas por marcos.
- Validação: `npm test` inclui coordenadas, atlas e preparação isolada de ida/volta; `npm run test:atlas:session` verifica a interface Canvas, máscara opaca, teclado/toque, pausa, GPS e reabertura do save.

## Rodada 0.3.6b — Ecossistema e perfis climáticos (11/12/2026)

- `js/world/regionProfiles.js`: catálogo versionado de oito famílias ambientais (Mata Atlântica, Caatinga, manguezal, frio/gelo, Cerrado, restinga, Pantanal e campos rupestres). Só Mata Atlântica e Caatinga estão implementadas no gerador. O eixo frio e o eixo seco dependem da semente; gradientes espaciais fornecem temperatura e umidade aproximadas para os candidatos. A posição de um perfil frio pode variar entre sementes. O centro permanece legado sem alterar clima, conteúdo ou gerador.
- Regras locais de elegibilidade: manguezal exige costa, estuário, água salobra (salinidade normalizada 0–1), baixa altitude; restinga exige costa arenosa; Pantanal exige planície inundável; campos rupestres, altitude e rochas. A estrutura é **metadado de projeto**, não gera neve, mangue, terrenos, marés ou novos animais. `profileVersion:1` no atlas; versões já publicadas não devem ser reescritas. A aplicação física entra após 0.4.0, preservando regiões exploradas por versão de geração.
- Teiú caçado em mundo 400×400: vaga territorial com reposição em 8–14 dias de jogo por semente, cronômetro persistente com fingerprint, novo indivíduo sem ferimento ou memória, nascimento fora da área visível; não ultrapassa a capacidade inicial. Capturas antigas e de missões não voltam retroativamente, nem companheiros. Aves e presas naturais mantêm seus cronômetros existentes; ao restaurar vaga com retorno vencido, nasce indivíduo novo em seu território.
- Ao preparar reentrada arquivada, `stageRegionSave` inclui marcador de ausência no documento candidato. A sessão reconstrói apenas o destino, usa relógio temporário e revisita intervalos de até uma hora para necessidades, trabalho, estoques, sociedade, roças, regrowth e fogos (clima determinístico amostrado; não reconstitui eventos instantâneos). A fila paga do forno avança por todo o intervalo. Mel, frutas e cooldowns absolutos já respeitam o relógio global. Sem execução de física, áudio, combate, movimento ou dano ao jogador durante a ausência.
- Limite explícito: até 14 dias detalhados de replay agregado; para ausências maiores, primeiros sete e últimos sete dias. Não se multiplica produção no período omitido. Alagamentos históricos não são reconstituídos; evolução de plantas e colônias nesse cenário é aproximada. Companheiros não são movidos pelo replay. A integração de transporte de pets, travessia, persistência transacional e budget dos saves continua na 0.4.0. Sessão retira marcador só depois de aplicar a atualização; teste de reabertura evita produção duplicada.
- Próxima 0.3.7: otimização de renderização, custos de save/replay e desempenho mobile; 0.4.0: geração sob demanda, travessias, chegada segura, rollback, continuidade de barco e companheiros. 0.4.x: biomas funcionais em marcos (manguezal e gelo como prioridades), estética, fauna, recursos, perigos e progressão.
- Testes: `npm test` e `npm run test:ecology:session` (simulação de arquivo/retorno, colheita de caça, fogo e fornos, estoque das vilas, save sem duplicação). Não há viagem jogável ainda.


## Rodada 0.3.7 — Otimização e balanceamento (11/12/2026)

- Base confirmada pelo autor: 0.3.6d aplicada; mantém manifesto standalone, orientação livre, diagnóstico antes do motor e capturas de instalação. Não presumir que o launcher Android foi corrigido. Atualização da SW apenas pelo versionamento normal.
- Física: corpos imóveis não são reinseridos desnecessariamente no índice; busca lateral usa filtro espacial prévio. A posição original de um agente é sempre testada; somente o resgate por anéis disputa oito buscas por quadro e, se falhar, espera 350 ms antes de repetir na mesma posição/revisão. Quando o local se libera, materializa imediatamente. Nenhuma passagem pela água/parede é autorizada.
- Navegação: preserva a fila incremental de 128 unidades; 3 ms no desktop e 2 ms no toque (limite cooperativo, um passo pode ultrapassá-lo). Fuga direta continua imediata, mas a busca completa de desvio terrestre fica limitada a uma por quadro; agentes restantes aguardam e tentam de novo. F3 duas vezes mostra fila, unidades, duração da fila, buscas e desvios. Não é um teto absoluto de tempo para toda a IA.
- Terreno: cache LRU adaptado à área efetivamente visível e à margem de prefetch; não gira continuamente o cache cheio. Em viewport de 800×450, as três sementes mantiveram 15–20 chunks em vez de reservar até 64 (~1 MiB RGBA por chunk, sem contar overhead). O cache da cheia é liberado ao terminar o recuo visual. Sem redução da resolução ou retirada de animações.
- Memória: cache de rotas de agenda limitado a 256 entradas/vila. A agenda diária determinística é reutilizada no replay horário; strings de cartografia são recodificadas somente quando há nova exploração. Saves e fingerprints continuam compatíveis. Nenhuma compressão ou alteração de formato. Quota real de nove regiões e gravação transacional continuam para 0.4.0.
- Abastecimento: água se renova a cada 30 minutos de jogo por unidade (antes 90), com capacidade de 14 intacta. Trabalhadores antecipam água abaixo de duas porções por morador e comida abaixo de uma. Com ambos baixos, agricultor prioriza comida e morador água; pescador pode buscar água no turno do cais. Até duas porções/hora de trabalho agregado sob falta de água (abaixo de uma por morador), ainda com ferramenta, fonte, estoque e desgaste individuais; nenhuma produção noturna ou na chuva inventada.
- Validação semanal agregada (168 horas por semente, chuva por 6 horas), antes/depois de ajustar abastecimento, com todas as unidades finitas:

| Semente | Amostras críticas antes | Depois | Estoque final alimento/água | Moradores finais |
|---|---:|---:|---:|---:|
| V3-E-1808-1997 | 75 | 0 | 5/9 | 9 |
| V3-E-FE1 | 84 | 0 | 11/2 | 10 |
| V2-E-RG005-OGD | 109 | 4 | 7/8 | 10 |

Amostra crítica = morador/hora com fome ou sede >= 85; 4 de 4.872 depois, contra 268 de 4.851 antes. As reservas ainda podem zerar temporariamente; não é garantia universal de equilíbrio. Sem alterações nos raios/velocidades dos companheiros, pois os testes de locomoção, ordens e persistência continuaram estáveis.
- Teste sintético de 32 posições bloqueadas × 60 quadros: 96 buscas completas (contra 1.920 se todas tentassem a cada quadro), reentrada imediata ao liberar o obstáculo. Testes de zoom, companheiros, reentrada regional, cache, agentes e geração preservada. Medições no ambiente de testes, não FPS de aparelho real.
- Próximo marco: 0.4.0 — travessia marítima para vizinho cardinal, tela de carregamento progressiva, geração de uma região por vez, chegada segura e transacional, retomada/rollback e salvamento do histórico, regras explícitas para companheiros e canoa. Antes de publicar, medir FPS, memória e tempo de carregamento em Android real; esses testes físicos ainda não foram executados.

**Execução dos testes:** `npm test` passou; testes Canvas de zoom, companheiros, ecossistema e otimização passaram (incluindo cheia desenhada e liberação do cache nas três sementes). O teste prolongado legado `floodriver.test.mjs` foi encerrado com código 137 pelo ambiente, inclusive em resolução menor; a rodada usa adicionalmente o teste direcionado de subida, recuo, renderização e liberação de cache, que passou. Não declarar o teste prolongado aprovado.

## Rodada 0.3.8a — Fundação de persistência (11/12/2026)
- Banco estável `perdido-saves`, tabela `slots`, versão de banco 1 (independente da versão do jogo e do cache PWA). Cada espaço tem estado atual e última cópia válida numa transação; gravação só confirma no commit.
- Migração única e atômica dos três espaços de `perdido.save.N`, inclusive marcadores de vazios/excluídos. Originais legados ficam intocados na migração, não são atualizados pelos novos saves. Exclusão confirmada cria marcador e tenta remover a chave legada; não há ressurreição.
- Falha de validação do estado atual permite ler a cópia anterior com aviso no menu e na partida; save de versão futura não sofre rollback automático. Falha de abertura não provoca troca silenciosa para localStorage. Fallback somente quando não existe API IndexedDB. Nenhuma alteração de estrutura do save v1, gerador, código do mundo ou fingerprints.
- F2 aguarda commit antes de retornar; o jogo continua se falhar, podendo tentar novamente. Autosave a cada 60 segundos, tentativa ao ocultar app/aba e pagehide; fechamento abrupto pode impedir o último commit. O banco não é backup externo: exportar antes de limpar dados, trocar origem/navegador ou aparelho. Não abrir a mesma partida simultaneamente em duas abas (último commit vence).
- Teste de migração, rollback, recuperação e exclusão com IndexedDB simulado; testes de sessão e de menu preservam o fluxo de importação/exportação anterior. Testar em navegador e Android reais.
- Sequência: 0.3.8b formato binário portátil comprimido e autenticado; 0.3.8c validação e fase final de conversão; 0.4.0 encerra importação/exportação pública JSON após migração verificada, mantendo saves locais existentes. Travessia regional só depois da fundação validada.

## Rodada 0.3.8b — Arquivo portátil .perdido (11/12/2026)
- Exportação pública somente `.perdido`, com conteúdo gzip e AES-256-GCM via APIs nativas do navegador. O save interno v1 e IndexedDB da 0.3.8a não mudam. Não altera geração, semente, fingerprint de mundo, fingerprint de agentes, estado de fauna/NPCs, atlas ou inventário.
- Protocolo portátil v1, suite 1: bytes 0–7 magic ASCII PERDIDO seguido de NUL; byte 8 versão; byte 9 suite; bytes 10–21 IV de 96 bits aleatório por exportação; bytes 22 em diante ciphertext e tag GCM de 128 bits. Cabeçalho completo é AAD. Payload é gzip do envelope UTF-8 de save com checksum legado. A derivação SHA-256 do rótulo de chave público e imutável está documentada no código (`js/save/portableSave.js`).
- Sem servidor, senha, dependência externa ou vinculação de aparelho: o arquivo é portátil. **A chave é pública no cliente** e quem a conhece pode fabricar arquivos válidos. Não promete confidencialidade, autoria, inviolabilidade ou anti-cheat; a autenticação detecta corrupção ou edição sem recomputar a tag. Validação semântica em profundidade fica para 0.3.8c.
- Máximo 26 MiB no arquivo binário e 25 MiB em UTF-8 descomprimido ou JSON legado. Checagem de tamanho antes de ler o arquivo; descompressão com limite enquanto lê o stream, após autenticação. Cabeçalho, versão, suite, truncamento e tag inválidos são recusados sem gravar. JSON com extensão `.perdido` não é aceito como legado.
- Fluxo do menu: informa preparação, leitura, gravação e resultado; bloqueia ações de save simultâneas até concluir. Mantém confirmação antes de substituir espaço ocupado. JSON legado ainda aceito temporariamente e acompanhado de aviso para reexportar em .perdido, inclusive após confirmar substituição. Não apaga o original nem altera arquivo local automaticamente.
- Requer Web Crypto em contexto seguro (HTTPS/localhost) e CompressionStream/DecompressionStream gzip. Se indisponíveis, mostra erro específico sem alterar o save local ou cair silenciosamente para exportação JSON. O teste em Android/PWA real permanece pendente.
- Testes: `npm test` inclui codec portátil; `node tests/browserless/saveio.test.mjs` percorre exportação, importação, legado, confirmação, adulteração e sessão restaurada. Save completo de teste 0.3.7 (292.862 bytes) convertido em aproximadamente 63.826 bytes (78,2% menor) e comparado integralmente; novos IVs fazem os arquivos diferirem.
- Próxima 0.3.8c: validação semântica, ferramenta temporária de conversão e modo desenvolvedor. Encerramento da importação pública JSON na 0.4.0 após migração validada, sem apagar jogos locais.

## Rodada 0.3.8c — Consistência, conversão e ferramentas de save (11/12/2026)
- Validação semântica no contrato comum de save v1, aplicado à leitura/gravação local/IndexedDB/Supabase e arquivos JSON legados/binários. Limites de profundidade (40), nós (2 milhões), coleções (160 mil), texto, números finitos e rejeição de chaves perigosas/referências circulares. Validação não reescreve os campos: os opcionais antigos continuam opcionais; forno antigo com fila numérica e covas vazias são aceitos.
- Código do mundo precisa usar gerador/tamanho suportado; posição e atributos do personagem, vitais, itens e quantidades, durabilidade, equipamento, coordenadas e tipos de construções/objetos, cultivos, fornos, fauna, IDs únicos, vínculos, confiança, necessidades, memória, e fingerprints internos são verificados. Atlas conserva validação anterior; cada arquivo regional recebe a mesma inspeção de estado local. Não regenera o mundo durante importação: o fingerprint real ainda é conferido ao abrir a partida. Algumas estruturas de IA são tolerantes e revalidadas pelo sistema de restauração; não é verificador absoluto de gameplay ou anti-cheat.
- Arquivo corrompido/incoerente é recusado com campo/motivo antes de ser usado; IndexedDB continua recuperando a cópia anterior válida. A validação e o limite portátil podem marcar dados previamente inválidos como quebrados; não apagar o original, nem substituir o slot sem confirmação. O contrato portátil, fingerprints e banco existentes permanecem estáveis.
- Menu: **Converter JSON legado** valida o arquivo e baixa um .perdido sem importar, modificar ou ocupar espaço. Importação JSON temporária permanece acompanhada de aviso. Não aceitar diagnóstico como save. Última janela projetada para migração; retirada só na 0.4.0 após verificar a conversão e compatibilidade.
- Modo desenvolvedor: terminal desbloqueado ou painel secreto já existentes; categoria Salvamento. `save validar` (integridade), `save stats` (bytes JSON, NPC/fauna/pets/casas por região), `save teste` (snapshot portátil atual sem gravar), `save diagnostico` (JSON de indicadores, não importável), `save falha` (transação abortada em banco temporário independente com confirmação do rollback). Sem falhas injetadas no save real, sem exclusão do banco de partidas. Bytes são estimativas do documento serializado, não quota medida do IndexedDB.
- Testes: contrato v1, rejeições semânticas, conversão do save completo 0.3.7, codec 0.3.8b, rollback simulado em banco separado, menu e sessão. Validação física em Android/PWA permanece pendente. A próxima entrega será a travessia regional 0.4.0; geração sob demanda, chegada e commit/rollback devem usar o contrato.

## Rodada 0.3.8d — Nuvens cartográficas (11/12/2026)
- Substitui o padrão senoidal de cor por nuvens pixel art de duas camadas: cúmulos arredondados, contornos discretos, áreas iluminadas e sombras azul-acinzentadas.
- Textura determinística nas coordenadas globais da grade, sem consultar terreno nem clima. Cada uma das 9 regiões recebe um recorte distinto da mesma textura; cache máximo de nove recortes RGB (270.000 bytes). Gerada uma vez por região, não a cada quadro.
- A máscara continua totalmente opaca nas células desconhecidas e transparente nas descobertas. Preserva as regras de exploração, GPS, mapa, semente e formato de save; não revela terrenos através das nuvens. A legenda de interrogação recebe contorno contrastante.
- Testes da paleta/cache e sessão Atlas verificam opacidade, transparência, navegação, descoberta e recarga. Próxima etapa continua 0.4.0.

## Rodada 0.4.0 — Travessia regional (11/12/2026)

- Grade 3×3, 400×400 por região, 1.440.000 tiles lógicos. Vizinhos cardinais, sem salto diagonal ou além do mundo. Cenários pequenos 200×200 permanecem isolados.
- Progressão inicial: construir uma canoa (a canoa encontrada serve para exploração local), possuir remo, ter 25% de casco ou mais, energia e hidratação de pelo menos 20. Reme à faixa de até 3,5 tiles da borda no mar aberto; E/AGIR abre confirmação. Sem cobrança artificial de combustível para o remo.
- O mundo de origem é congelado e salvo; o destino é gerado com semente derivada, ponto de chegada no corredor marítimo mais próximo ao longo da borda oposta e verificação do casco. Caso o fingerprint não corresponda ao arquivo anterior, não aplicar o delta nem viajar. Esc/toque em Cancelar antes da gravação mantém a origem. A sessão de destino só é ativada depois de salvar o documento validado. Commits locais são serializados; a garantia transacional principal é IndexedDB.
- Somente uma região em simulação. Durante a preparação coexistem temporariamente a origem e o destino para rollback; após commit, a origem é liberada, restando seus dados persistidos (não o terreno e caches). Relógio não avança no carregamento. Replay agregado limitado ao retornar, sem simular quadro a quadro o passado.
- Canoa construída, capacidade e desgaste persistem globalmente, assim como inventário, atributos, XP e Diário. Casas, roças, NPCs, GPS, trilhas de exploração, fauna e alterações são regionais; não há duplicação de embarcação ao chegar. Um pet fica na região de origem, com nome, vínculo e posição arquivados; o aviso aparece antes de confirmar. Ao retornar ele volta a existir na mesma região, sem teleporte. Transporte ativo de pets por barco é próximo marco, não incluído nesta versão.
- A névoa do atlas se abre apenas no destino e conforme a caminhada/navegação; outras regiões continuam cobertas.
- Importação normal somente .perdido, incluindo arquivos 0.3.8b. Conversor temporário de recuperação JSON preservado até validar migração no Android real. Saves internos v1 permanecem compatíveis.
- Teste integrado: C → L → C, pet, GPS, casco, inventário, falha gerador, falha de commit, cancelamento, carga, exportação; bateria de testes automatizada. Validação física mobile e medições de orçamento de memória/armazenamento pendentes.
- Próximos marcos: balanceamento da distância até bordas, indicadores de rotas, transporte/espera de companheiros, geração por bioma (manguezal, gelo) e requisitos de equipamento/vestuário, sem adulterar mapas já explorados.


## Rodada 0.4.1a — Rumo, bordas e chegada segura (11/12/2026)

- Atlas mundial: selecionar uma região cardinal adjacente, E/Enter ou botão **Marcar rota**; X/limpar rota. Ao remar, HUD mostra rumo e distância geométrica até a faixa marítima. O rumo é temporário da sessão, independente do GPS local, sem piloto automático, rota sobre terreno ou descoberta artificial das nuvens.
- Travessia: se houver duas saídas cardinais válidas em um canto, menu mostra ambas; o rumo marcado prioriza a opção, sem decidir pelo jogador. Revalidação da saída escolhida antes do checkpoint. Indicadores distinguem nova região e retorno; menu mostra casco e requisitos, com aviso de pets.
- Chegada: 4,5 tiles da borda oposta, fora da faixa de ativação de 3,5 tiles; casco virado para o interior, corredor de mar de 3 tiles de largura por 10 de profundidade, afastamento dos cantos. Busca de alternativa até 32 tiles paralelos; se não houver ponto seguro, cancela a viagem sem gravar destino. Não altera gerador, relógio, inventário ou desgaste por carregamento. O jogador pode remar de volta à faixa para retornar voluntariamente.
- Validação automatizada: 24 rotas cardinais orientadas na grade real da semente V3-E-1808-1997, costa obstruída, limite lateral, limite exterior, cantos, controle de rumo por mouse/toque e teclado, nuvens, GPS independente, ida/volta com persistência e rollback. Teste Android físico segue pendente.

## Rodada 0.4.1b — Perfis marítimos visuais (11/12/2026)

- Campo marítimo determinístico pela semente de origem, nas coordenadas globais do atlas 3×3. Exposição em mar aberto contínua através das bordas; costas locais protegem águas adjacentes. Regiões externas podem ter mares mais severos, sem classes obrigatórias por região.
- Quatro classes de mar: calmo, aberto, revolto e tempestuoso. Diferem na paleta, velocidade e formato das ondas, brilho e espuma. Quatro faixas de profundidade visual usam distância à terra como aproximação, não batimetria física. Nenhuma mudança à natação, correnteza, casco, velocidade ou consumo nesta rodada.
- HUD da canoa identifica classes e profundidade, separado da indicação de rumo. Apenas tiles marítimos recebem tratamento: rios, lagos e vaus mantêm comportamento e aparência; a vista da cheia reaproveita o perfil e texturas.
- Três mapas compactos de bytes para a região ativa (480 kB em 400×400), tons no cache do terreno e texturas pequenas reutilizadas. Desligar animação mantém a paleta. Não carrega outros mapas, não muda o gerador, fingerprints ou esquema do save. Perfil recalculado deterministicamente ao carregar; mapas legados 200×200 sem alterações.
- Testes de determinismo, continuidade nas bordas, classes e proteção costeira, renderização, profundidade visual e compatibilidade com saves. Android real permanece pendente.

## Rodada 0.4.1c — Física e riscos marítimos (11/12/2026)

- Campo de correntes determinístico, com direção que varia suavemente em coordenadas globais e pelo relógio do jogo; vento usa o clima local existente. A força do mar é atenuada até desaparecer junto à costa (4 tiles de terra ou menos), com transição até 20 tiles. Não afeta rios, lagos, natação ou mapas 200×200.
- Deriva mesmo sem comando, limitada a 50 px/s; casco permanece sujeito à colisão e bordas. Remar a favor ou contra deriva altera esforço, águas mais fortes reduzem velocidade e recuperação de energia. Exaustão em mar aberto reduz propulsão, sem travar totalmente. Pausa de interface congela movimento e desgaste; conserto em andamento no mar não elimina o risco.
- Desgaste por distância mais abrasão das ondas por segundo (inclusive à deriva). Multiplicadores de casco no mar aberto: encontrada 1/2/7/12 e fabricada 0,7/1,5/5/9 nas quatro classes, respectivamente. Chuva 1,5× e trovoada 2× originais; na costa preserva 1× antes do clima. Navegação reduz desgaste, deriva e carga adicional; XP depende de remada efetiva, não de dano recebido. Naufrágio, tábua, morte e reparo usam os sistemas existentes.
- HUD: direção para onde vento/deriva empurram, intensidade em px/s, esforço relativo, multiplicador de casco efetivo e indicação de desgaste por ondas. Aviso ao entrar em águas perigosas. Não há bloqueio adicional por tipo de embarcação; requisitos de travessia continuam.
- Valores iniciais, sujeitos a 0.4.2d. Nenhuma alteração no gerador, fingerprints, esquema de save ou travessia transacional. Canoa reforçada, companheiros e vela seguem nas rodadas 0.4.2a–c.

## Cronograma consolidado do Mundo Vivo — 0.4.x

| Versão | Entrega |
|---|---|
| 0.4.0 (entregue) | Expansão e travessia transacional |
| 0.4.1a (entregue) | Refinamento de travessias, rumo, chegada e retorno |
| 0.4.1b (entregue) | Mares calmo, aberto, revolto e tempestuoso; profundidade, paleta, ondas e espuma; perfis marítimos por semente e continuidade das bordas |
| 0.4.1c (entregue) | Vento, correntes, deriva física, esforço e desgaste; clima agrava condições naturais; navegação reduz penalidades |
| 0.4.2a (entregue) | Canoa reforçada: madeira nobre das árvores gigantes, barras de ferro, madeira comum e corda; bancada e ferramentas de ferro ou melhores; sprite próprio e melhoria de barco fabricado quando viável |
| 0.4.2b (entregue) | Embarque voluntário, aproximação autônoma, pet visível a bordo (1 na reforçada), desembarque seguro, identidade única no save, recuperação de naufrágio e acesso autônomo a casas/abrigos |
| 0.4.2c (entregue) | Píer de madeira e estaleiro costeiro; embarcação à vela: propulsão conforme direção do vento, remo auxiliar, menor exaustão, resistência e autonomia, 2 pets, carga e cabina acessível autonomamente pelos pets como abrigo móvel |
| 0.4.2d (entregue) | Balancear embarcações e mares, temporais, reparos, risco e retorno; testar progressão ambiental e validar rotas |
| 0.4.3a | Geração procedural, terreno, transições, água salobra e vegetação (entregue) |
| 0.4.3b | Marés, lama, movimentação, colisões e comportamento dos pets (entregue) |
| 0.4.3c | Caranguejo-uçá, sprites, tocas, percepção e captura (entregue) |
| 0.4.3d | Guaiamum, aratu, ostras, pesca e renovação ecológica (entregue) |
| 0.4.3e | Palafitas, passarelas, navegação em canais e armazenamento de canoas (Concluída) |
| 0.4.3f | Balanceamento, desempenho, compatibilidade de saves e revisão geral do bioma (entregue) |
| 0.4.4a–h (entregue) | Bioma frio: neve, clima, sobrevivência térmica, fauna e balanceamento |
| 0.4.4i | Identidade, habilidades iniciais e talentos naturais dos sobreviventes |
| 0.4.5 | Progressão por equipamentos de exploração, instrumentos e vestimentas |
| 0.4.6a | Jiboia: locomoção serpentina, constrição, emboscada e saciedade |
| 0.4.6b | Onça-pintada, onça-preta e suçuarana: IA compartilhada, variantes de Panthera onca, predação, território, percepção e observação |
| 0.4.6c1 | Identidade persistente dos NPCs: personalidade, vínculos, história, voz e memória |
| 0.4.6c2 | Integração de falas contextuais e controle de repetição |
| 0.4.6c3 | Diário de Fauna, conquistas e revisão comportamental |
| 0.4.6c4 | Lendas, professores, ingredientes, curandeiro e revisão técnica |
| 0.5.0a | Ilhas gigantes, arquipélagos e continentes; regiões predominantemente de mangue e comunidades adaptadas e professores de lendas |
| 0.5.0b | Continuidade geográfica e travessia terrestre entre regiões |
| 0.5.0c | Grandes lagos, rios, vegetação aquática e habitats de água doce |
| 0.5.0d | Capivaras, grupos e fuga por água |
| 0.5.0e | Jacarés, emboscada terrestre e aquática |
| 0.5.0f | Sucuris, locomoção serpentina semiaquática e predação |
| 0.5.0g | Lontras, aves aquáticas e balanceamento ecológico da cadeia alimentar |
| 0.5.0h | Revisão geral da fauna ampliada |
| 0.5.1a–f | Contas, Supabase, nuvem e estatísticas (ROADMAP) |
| 0.5.2 | Curandeiros, obtenção de ingredientes com moradores, preparo assistido, rituais e pequenas missões |

### Projeto marítimo — decisões originais de balanceamento

O perigo natural deve indicar a progressão, sem barreiras invisíveis adicionais por tipo de embarcação. Mares mais escuros e revoltos têm ventos e ondas que empurram o barco, aumentam o consumo de energia e aceleram o desgaste. A canoa comum é adequada às águas tranquilas, mas rotas difíceis podem ser inviáveis em condições normais; a reforçada suporta mais e transporta um companheiro; o barco à vela reduz esforço e desgaste especialmente com vento favorável. Preservar a regra atual da canoa encontrada de exploração local. Clima variável permite esperar condições melhores; sinais visuais e avisos antecedem risco, com opção de recuar. Multiplicadores de encontrada e fabricada estão ativos desde 0.4.1c em mar aberto; os de reforçada estão ativos desde 0.4.2a; os de vela foram implementados na 0.4.2d. A proteção costeira, chuva, trovoada, habilidade, deslocamento e abrasão influenciam o desgaste real.

| Embarcação | Calmo | Aberto | Revolto | Tempestuoso |
|---|---:|---:|---:|---:|
| Encontrada | 1× | 2× | 7× | 12× |
| Fabricada | 0,7× | 1,5× | 5× | 9× |
| Reforçada | 0,4× | 0,8× | 1,5× | 3× |
| À vela | 0,2× | 0,4× | 0,7× | 1,5× |

Valores propostos sujeitos a testes (não compromisso definitivo). Capacidade relativa inicial 1×/3×/6× para encontrada/fabricada/reforçada. Receita candidata reforçada: 12 madeiras nobres, 6 comuns, 4 barras de ferro, 6 cordas, bancada e machado de ferro ou superior; opção de aproveitar canoa existente. Planejar casco direcional, embarcação vazia, camadas do remador e poses de gato/cachorro a bordo, máscaras de desgaste e avarias. Gerar arte por rodada, sem refazer sprites de personagens sem necessidade.

Preservar compromissos de IA, famílias, missões, arte, ecologia, geração procedural, saves, mobile e NPCs do cronograma anterior. Biomas novos deverão versionar geração sem substituir regiões já exploradas, ou oferecer migração explícita. A região 200×200 permanece legada.


### Proporções e abrigo das embarcações — decisão de projeto anterior à 0.4.2a (11/12/2026)

Preservar uma progressão espacial e funcional clara. A canoa reforçada leva UM companheiro (gato-do-mato OU cachorro-do-mato), além do personagem. O barco à vela leva DOIS companheiros, inclusive os dois simultaneamente, e possui compartimento de carga e pequena cabina acessível. As dimensões são metas de arte, não hitboxes finais; tile do mundo = 32 px. Em perspectiva, os sprites podem ocupar mais área que o casco.

| Embarcação | Casco nominal (comprimento × largura, em px do mundo) | Ocupação |
|---|---|---|
| Canoa comum | ~64 × 24 (2 × 0,75 tiles; referência da arte atual, não redimensionar) | 1 jogador; sem pet |
| Canoa reforçada | ~96 × 34 (3 × 1,06 tiles) | 1 jogador + 1 pet, espaço aberto próprio |
| Barco à vela com cabina | ~160 × 56 (5 × 1,75 tiles) | 1 jogador + 2 pets; convés, cabina e carga |

A cabina do veleiro terá área nominal de ~64 × 48 px no casco, aproximadamente 2 × 1,5 tiles em planta, com altura visual separada da pegada. É um pequeno abrigo para se sentar/deitar, não uma casa completa. Planejar vela, casco, teto/parede da cabina, ocupantes e carga em camadas independentes; recorte do teto ou visão interna simplificada em vez de gerar outro mapa. Prever acesso pelo menu de ação (Entrar na cabina / Sair para o convés), posição relativa à embarcação e dois pontos de repouso para os companheiros. O barco deve estar ancorado em água segura para descanso estável; em mar aberto continua à deriva e sujeito a ondas, desgaste e naufrágio. Dentro da cabina o jogador deixa o comando direto da embarcação (vela recolhida para descanso, sem piloto automático), recebe proteção contra chuva e vento/frio parcial, mas não fica invulnerável a tempestades. Companheiros permanecem a bordo, podendo se abrigar; proteção não cancela fome, sede, relógio ou risco do casco. Sem fogueira dentro do barco nesta etapa.

0.4.2a: preservar arte comum; gerar reforçada distinta e dimensionar colisão e encaixe proporcional, reservar um ponto para futuro pet. 0.4.2b: embarcar/desembarcar e persistir ocupante único por identidade, sem duplicação. 0.4.2c: veleiro, dois pontos de pet, cabina, carga, comandos de entrada/saída, estado persistente e proteção climática; adaptar ancoragem, colisão, portas de acesso e recordação de posição relativa sem criar uma região adicional. 0.4.2d: validar manobras em costa, canais apertados, tempestades e retorno; ajustar dimensões e autonomia com sprites reais. Nenhuma dessas funcionalidades é executada ainda na 0.4.1c.


### Autonomia dos companheiros em abrigos e interiores (11/12/2026)

- Gato e cachorro escolhem livremente entrar e sair de casas acessíveis (incluindo a casa do jogador) e da cabina do veleiro, sem depender de comando ou da presença do personagem. A busca de abrigo integra percepção, memória, necessidades e planejamento já existentes; chuva, trovoada, vento/frio e fadiga aumentam a prioridade de permanecer protegido, com preferências individuais, e clima favorável permite que retomem a exploração.
- Usar portas/passagens reais, rotas válidas, pontos livres de descanso e permanência mínima variável para evitar entradas/saídas repetitivas. Respeitar portas bloqueadas, capacidade, comandos de espera/chamado e segurança. Na embarcação, circular somente entre convés e cabina enquanto navegando, nunca saltar ao mar; desembarque apenas por ponto seguro. Um pet terá uma única identidade e localização (cena/embarcação e posição), persistida e restaurada, inclusive quando o jogador estiver fora do interior; não duplicar nem exigir que o jogador acompanhe sua passagem.
- **0.4.2b:** fundação da transição autônoma de companheiros entre ambiente externo e interior de casas/abrigos e persistência. **0.4.2c:** reaproveitar essa lógica para a cabina do veleiro (até dois ocupantes animais), com prioridades climáticas marítimas e proteção sem imunidade a naufrágio. **0.4.2d:** validar autonomia, colisões, ocupação, clima e recuperação de save. Esta é uma especificação futura; nenhuma mudança de código nesta decisão.

## Rodada 0.4.2a — Canoa reforçada (11/12/2026)

- Fabricação na bancada: 12 madeiras nobres, 6 comuns, 4 barras de ferro, 6 cordas e machado de ferro ou platina. Montagem em terra junto à água navegável, com prévia de colisão. A regra anterior de uma embarcação ativa permanece; montar outro kit desmonta a anterior.
- Melhoria de canoa fabricada, ancorada ou na praia: E perto da bancada, Reforçar casco. Consome 10 madeiras nobres, 2 comuns, 4 barras de ferro e 2 cordas; exige machado de ferro ou platina e espaço de manobra. Duplica capacidade e recupera 25 pontos percentuais de integridade.
- Casco nominal de 98 × 36 px, atlas de oito rumos e quatro estágios de avaria, ícone próprio e remadas dos quatro personagens preservadas em escala. Colisão aquática central 26 × 20 px de semieixos, maior alcance para lançamento/desembarque; ponto relativo de passageiro reservado para 0.4.2b (ainda sem transporte ativo).
- Capacidade 6× da encontrada, 2× da fabricada; multiplicadores marítimos 0,4/0,8/1,5/3; deriva, abrasão, arrasto e esforço adicional reduzidos. Sem imunidade à tempestade ou bloqueio por classe de mar.
- Campo opcional booleano `boat.wear.reinforced`, preservado na travessia e validado; saves anteriores continuam aceitos. Nenhuma mudança no gerador.
- Próxima: 0.4.2b, companheiros a bordo, desembarque seguro e interiores.

### Ajuste 0.4.2a — bancada náutica

A fabricação de ambas as canoas exige uma bancada já existente, ao ar livre, ao alcance normal de interação (72 px), próxima de água navegável para o tamanho de casco correspondente. A proximidade de mar, rio ou lago é válida desde que exista ponto de lançamento possível; uma bancada na mata ou dentro de casa não satisfaz a condição. A melhoria de casco segue a mesma restrição. O kit continua representando componentes transportáveis e só pode ser montado em terra com lançamento viável. Kits antigos continuam utilizáveis. Para o veleiro (0.4.2c), avaliar um espaço de construção maior junto ao mar.

## Rodada 0.4.2b — Companheiros a bordo e abrigo (11/12/2026)

- Canoa reforçada leva um único companheiro; comum continua sem passageiro. E na canoa abre opções de embarcar sozinho, com um pet disponível ou chamar um que ainda não chegou. O pet precisa estar em terra, calmo, seguindo, próximo (até 60 px), com caminho livre; chamado usa a IA normal, não teleporta.
- A bordo usa a pose existente em oito direções e o ponto traseiro do casco. Excluído de colisões e IA terrestre; fome e sede avançam, descanso continua. Desembarque conjunto depende de dois pontos de terra livres. Naufrágio/desmaio busca margem segura próxima e deixa pet esperando.
- Em travessia, só o passageiro muda de região; animais deixados permanecem arquivados. Primeiro transporte atribui ID numérico global derivado da região e ID original, remove o registro da origem e marca a vaga original para não reaparecer. Mantém identidade, vínculo, nome, necessidades e características; limpa memórias espaciais da região antiga. O processo mantém checkpoints e rollback. Saves rejeitam ocupação sem casco adequado, ocupantes acima da capacidade e duplicações de viajantes.
- Pets próximos podem procurar abrigo de palha ou uma casa pronta por conta própria, especialmente na chuva, e entrar pela porta; acompanham o dono até o interior térreo se próximos, sem cópia no exterior. Procuram ponto interno livre, descansam e voltam a sair quando clima permite ou necessidades exigem; permanência mínima de 12 min de jogo, sem travar a saída por necessidade urgente. Interior térreo é a primeira fundação; escadas dos pets e movimentação livre cômodo a cômodo ficam para refinamento.
- Campos opcionais `companion.aboard` e `companion.shelter` preservam compatibilidade de leitura dos saves antigos; não há mudança de semente ou fingerprint.

### 0.4.2c — Píer e estaleiro

Decisão aprovada na conversa: usar referência de um píer rústico de tábuas, pilastras parcialmente submersas e acesso direto da terra, sem muralhas ou grades. Novo atlas original preparado em `assets/harbor/pier_atlas.png`, 4 vistas cardinais (N/E/S/O), células 160×160 transparentes, plataforma nominal 64×128 px (2×4 tiles). Gerador em `tools/make_pier_assets.py`. A arte ainda não é uma estrutura jogável na 0.4.2b.

- Píer simples: uma plataforma caminhável, com ancoragem de embarcações e travessia segura para personagem e pets. Propor primeiro tile em terra e 3 sobre água, ajustar à geometria real da costa e às quatro direções. A colisão deve liberar apenas a área de convés (não converter toda a água em terra), manter bloqueio nos apoios laterais e não permitir caminhada para fora do deque. Renderizar antes das entidades.
- Estaleiro: evolução do píer com bancada e espaço de montagem em terra firme; validação adicional de área e água marítima suficiente para o casco do veleiro, sem bloquear o rio estreito ou uma passagem. Reuso do píer para atracar, reparar, embarcar pets e desembarcar sem nado. Materiais candidatos: madeira comum/nobre, barras de ferro e corda; balancear junto ao veleiro.
- Sprite/arte futura: pixel art top-down 3/4, escala de tile 32×32, madeira envelhecida em tons quentes, tábuas horizontais, estacas, amarração e ferragens com poucos pixels, sem água ou chão embutidos; quatro rumos, transparência; módulo lateral de trabalho com cavalete e ferramentas. Sem personagens e sem texto.


## Rodada 0.4.2c — Portos e veleiro (11/12/2026)

- Fabricar **kit de píer** com 20 madeira, 6 corda e 2 barras de ferro; bancada náutica e machado de ferro/platina. Usar o kit e apontar para a água; a plataforma de 2×4 tiles exige uma fileira terrestre e três aquáticas. E coloca; no toque, ✓. A região guarda o píer em `harbors`; a semente e o terreno original são preservados.
- No píer, E → **Ampliar para estaleiro** (16 madeira, 6 madeira nobre, 4 ferro, 4 corda). Requer bancada próxima, machado adequado e espaço em água marítima para lançar o veleiro. A ampliação não duplica o píer.
- Na bancada, cada lona custa 10 fibra e 2 corda. No estaleiro, E → **Construir veleiro** (24 madeira, 16 madeira nobre, 8 ferro, 10 corda, 3 lona). Casco nominal 158×56 px, quatro estágios de avaria e oito direções; 12× orçamento da canoa achada. A frota ainda é de uma embarcação ativa; esvaziar carga antes de substituí-la.
- Vento favorável acelera, remo auxilia em calmaria/rumo contrário; esforço menor e abrasão reduzida. Cabine acessível por E, recolhe a vela, interrompe propulsão, abriga da chuva e reduz em 60% a perda de resistência noturna, mas não anula deriva/desgaste. Pets embarcam em dupla ou individualmente, com lugares distintos; procuram cabine em chuva ou fadiga e retornam ao convés quando conveniente. Desembarque só quando todos obtêm pontos seguros. Abrigo em terra permanece como em 0.4.2b.
- Carga: 20 tipos, 50 unidades por tipo, com durabilidade de ferramentas, persistência e travessia; pode perder-se em naufrágio. Embarcação moored não deriva.
- Reparos (minutos do jogo):

| Local | Madeira | Corda | Tempo | Recuperação | Risco |
|---|---:|---:|---:|---:|---|
| Mar | 2 | 1 | 60 | 25% | Pode falhar |
| Praia | 2 | 1 | 30 | 25% | Nenhum |
| Píer | 1 | 1 | 15 | 25% | Nenhum |
| Estaleiro | 1 | 1 | 10 | 50% | Nenhum |

A canoa encontrada mantém recuperação decrescente por reparo. Embarcação fabricada recebe a recuperação integral. Dados novos são opcionais em saves anteriores. Os dados de portos são regionais; embarcação, carga e passageiros atravessam juntos. Teste local: `npm run test:harbor:session`. Próxima 0.4.2d: balanceamento de velocidades, correntes e desgaste, manobras, arte e testes em mar adverso; confirmar mobile e adequação da cabine térmica para biomas futuros.

## Rodada 0.4.2d — Balanceamento marítimo (11/12/2026)

Objetivo: progressão através de condições físicas do mar, não bloqueios artificiais. Mantém terreno, fingerprints, esquema de save, receitas, capacidade de carga e pet, durabilidade-base 1×/3×/6×/12× e regras de travessia (casco ≥25%, energia e hidratação ≥20; canoa encontrada é local).

| Casco | Calmo | Aberto | Revolto | Tempestuoso |
|---|---:|---:|---:|---:|
| Encontrado | 1 | 2 | 7 | 12 |
| Fabricado | 0,7 | 1,5 | 5 | 9 |
| Reforçado | 0,4 | 0,8 | 1,5 | 3 |
| Veleiro | 0,2 | 0,4 | 0,7 | 1,5 |

Multiplicadores de desgaste por distância em mar profundo; clima, habilidade, ondas e proteção da costa modulam o resultado. Abrasão-base por segundo nos quatro mares: 0/2/12/28, multiplicada pelo tipo de casco (1/0,85/0,48/0,22). Mesmo à deriva, há risco em mar adverso; embarcação ancorada sem deriva/desgaste. Resistência ao movimento e recuperação de energia dependem do mar e casco, com esforço-base 1/1,30/2,05/3,0 antes dos fatores de clima e habilidade. A cabine conserva proteção contra chuva e perda noturna, mas a recuperação de energia em temporal não é total.

- Veleiro: propulsão pela direção e intensidade do vento, melhor pelo través e pela popa; contra o vento ou em calmaria entra o remo auxiliar. Sem remo, apenas manobra lenta (a corrente pode superá-la); vento muito forte sob chuva aciona redução de vela. Exaustão prejudica remo mais que vela. O sprite mostra vela recolhida em remo, manobra ou repouso e uma vela menor no modo reduzido.
- HUD: modo de propulsão, vento, deriva, esforço e casco restante, estimativa aproximada do tempo real até quebra **mantidas as condições e o ritmo naquele instante** (não é previsão de rota). Avisos em águas perigosas.
- Reparos: os custos, prazos e ganhos da 0.4.2c são preservados. Risco-base no mar profundo: 35/43/58/72%, conforme classe; trovoada acrescenta 12 pontos percentuais antes dos fatores de casco e habilidade. O menu mostra a chance atual; o cálculo usa as condições no momento da conclusão. Praia, píer e estaleiro continuam sem falha.
- Travessia: corredor de sete tiles para veleiro, margem de 80 px, chegada compatível com tamanho do casco e afastada dos píeres arquivados; reposicionamento mínimo de saves antigos na faixa de borda; corredor original para canoas. Verificação das 24 ligações cardinais orientadas com três tamanhos de casco. Origem e chegada seguem transacionais; sem consumo artificial no carregamento.

### Simulação de referência

Percurso uniforme de 12.000 px (375 tiles), capacidade-base de 43.597, vitais padrão cheios, sem consumíveis, sem reparos e habilidade zero. Repouso aos 15 de energia, retomada aos 65. Vento de frente e chuva fortes no cenário adverso; clima constante artificial para comparação, não previsão de uma travessia específica.

| Cenário | Comum fabricada | Reforçada | Veleiro |
|---|---|---|---|
| Calmo, tempo aberto | 136 s, 6% desgaste | 146 s, 2% | 164 s, <1% |
| Revolto, temporal contravento | Falha por casco | 414 s, 20% | 293 s, 4% |
| Tempestuoso, temporal contravento | Falha por casco | Falha por sede/tempo | 468 s, 10% |

Teste determinístico em `tests/maritimeBalance.test.mjs`. Os resultados não garantem êxito em jogo: vento muda, o percurso varia e é possível reabastecer, reparar, recuar ou esperar. A canoa continua preferível em águas tranquilas e estreitas; a reforçada é intermediária; o veleiro é a opção robusta para expedições.

**Próxima rodada: 0.4.3a, fundação do manguezal.** Distinguir estuário e mangue da navegação oceânica.


## Rodada 0.4.3a — Manguezal: fundação (11/12/2026)

- Gerador V4 padrão para mundos novos; códigos V1–V3 continuam disponíveis. A migração de regiões exploradas para o gerador novo não é prioridade na fase experimental, conforme decisão do autor. Não convertemos automaticamente saves antigos.
- A semente e a região determinam o clima; apenas regiões V4 climaticamente elegíveis e com estuários reais recebem mangue. Central elegível; tamanho 200×200 permanece sem zonas novas.
- Faixas costeiras de baixa altitude junto à foz recebem lama, bosque e vegetação própria. Lagos isolados não viram estuários; trilhas reservadas, nascentes, aldeias e área de início são protegidas. A hidrologia continua a mesma; a máscara de água salobra impede encher cabaças e a água não hidrata.
- Três árvores com arte original, raízes aéreas, folhas sobre lama, chão com três variantes e transições. Árvores têm colisores de base e corte por ferramentas existentes. Atlas distingue terra lodosa e águas do estuário, sem revelar áreas desconhecidas.
- Teste: `npm run test:mangrove` e `npm run test:mangrove:session`; save portátil V4 com duas regiões visitadas e sete cobertas pelas nuvens. A travessia continua incremental.
- Próxima etapa 0.4.3b: marés, lama dinâmica, colisões e circulação dos companheiros. Fauna e recursos especializados, construções e navegação de canal ficam para as rodadas seguintes. Não há migração automática V3 → V4.

## Expansão planejada — fauna e geografia

- Continentes não exigem mapa único: compor massas terrestres contínuas com regiões de 400×400, bordas coerentes, rios compartilhados e transições a pé, preservando carregamento incremental e neblina. A ilha central continua ponto de referência; regiões podem ter grandes ilhas, arquipélagos ou segmentos continentais. Lagos grandes e vegetação de água doce precedem capivaras, jacarés e sucuris.
- Jiboia: segmentos que seguem trajetória, emboscada, constrição sem veneno, fome/saciedade; reaproveitar a locomoção na sucuri, semiaquática. As presas respondem naturalmente, sem depender do jogador.
- Onças são uma espécie, Panthera onca; variante melânica por semente, habitat e ID persistente. Pelagem não altera atributos arbitrariamente; camuflagem contextual. Probabilidades propostas (não prevalência universal): Caatinga 40,7%, Cerrado 17%, Mata Atlântica 14,6% como referência de jogo, Pantanal 0%; bioma frio sem ocorrência. Densidade baixa, território amplo, repouso, emboscada, perseguição curta, natação; caça por fome e saciedade. Sprites em quatro direções, caminhar, correr, furtividade, ataque, nado, repouso. Conquistas Rainha da Mata e Sombra da Mata por observação, sem precisar matar.
- Catálogo e critérios de conquistas: [CONQUISTAS.md](CONQUISTAS.md). Adicionar eventos conforme funcionalidade e revisar o Diário na 0.4.6c. A migração de mundos antigos segue prioridade reduzida durante testes, sem conversão automática de gerador.

## Rodada 0.4.3b — Marés, lama e circulação

- Maré determinística calculada pelo relógio global e semente raiz: dois ciclos por dia, quatro rótulos (baixa, enchente, alta, vazante), três faixas de alagamento. Não muda terreno-base, fingerprint, atlas ou versão do gerador V4. A água salobra temporária cobre apenas margens baixas com saída geométrica; alagamento não é água potável.
- Lama de margem 62% da velocidade, bosque 78%; sem corrida, gasto de energia ao caminhar; água na perna/cintura sem nado forçado. Colisores estáticos de árvores preservados. Pets e corredores terrestres evitam área inundada e procuram vizinho seco sem teletransporte; se bloqueados, esperam e tentam novamente.
- Construção e roça evitam a faixa potencialmente inundável inclusive na baixa; desembarque escolhe terra firme. Barcos não podem entrar em água temporária (canais/encalhe e palafitas na 0.4.3e). Indicador de maré perto do relógio só na área do manguezal.
- Save continua reproduzível por relógio, sem persistir máscaras. Próxima: 0.4.3c, caranguejo-uçá e tocas.


## Rodada 0.4.3c — Caranguejo-uçá
- Cada vaga do uçá nasce em lama costeira V4, tem ID estável, toca fixa e pequena área de alimentação; nenhuma espécie anterior muda de ID. Até 64 territórios por região conforme área.
- Animação de passos laterais com carapaça cinza-azulada e patas ferrugem. Percepção por visão, postura, iluminação, chuva, ruído e oclusão. A fuga percorre a distância à toca com colisão; maré alta ou lâmina d’água provoca recolhimento. Reaparece só após silêncio, afastamento do jogador e maré favorável. Tocas submersas não são desenhadas ou selecionadas.
- Captura de mão livre (H / MÃO; modo automático), rastejando, a até 17 px; fora da água e com visão desobstruída. O alvo é revalidado no instante da ação; não se escava uma toca ocupada. Carne crua prejudica vida; fogueira/fogão transformam em caranguejo assado. Vagas capturadas renovam-se em 4–7 dias de jogo, fora da área visível.
- Guardião das Tocas: 20 XP de exploração uma única vez ao ver um uçá entrar na toca. O marco global é salvo no Diário.
- Arte original reproduzível: `python tools/make_uca_assets.py`. Próxima: guaiamum, aratu, ostras, pesca e renovação ecológica (0.4.3d).

## Rodada 0.4.3d — Ecossistema do estuário
- Guaiamum: pontos de terra alta do mangue, longe da água e fora da faixa de maré. Caminhada lateral com carapaça azul, refúgio em toca própria. A preamar não obriga os que permanecem secos a se esconder. Renovação de vagas capturadas: 6–10 dias.
- Aratu: ocupa raízes de árvores do mangue em chão acessível. Ágil, foge por caminhada até a raiz e escala 17 px progressivamente; volta descendo quando seguro, sem captura durante a subida/descida. Renovação em 3–6 dias.
- Cada espécie recebe sprite e carne específicos; alimento assado na fogueira ou fogão. Uçá mantém slots, IDs e comportamento de 0.4.3c.
- Bancos de ostras em margem intermareal, em baixa expostos. Com adaga, a até 30 px e fora da água, colhem-se 2 ostras maduras; as pequenas permanecem e se renovam em 3–5 dias. O prazo fica no delta daquela região, inclusive após viagem/save. Não se pesca, coleta ou constrói dentro da água temporária nesta rodada.
- Água salobra permanente: pesca com vara e arpão identifica tainha na baixa/vazante, robalo na enchente/alta; mesma economia de filés já existente. Não altera potabilidade nem tipo de água original. Sem inventar populações infinitas de crustáceos/ostras.
- Novo marco do Diário: Tesouro do Estuário (25 XP de coleta) na primeira colheita sustentável confirmada. Arte reproduzível por `python tools/make_estuary_assets.py`. Próxima: 0.4.3e, construções adaptadas e navegação de canal.


### 0.4.3e — infraestrutura do estuário
- Kit de passarela (4 madeiras + 1 corda, bancada): 32×32, conectado à terra firme ou plataforma existente. Permite caminhada e passagem dos companheiros mesmo na preamar; não ocupa água funda. A colocação usa direção e prévia, inclusive no toque. Passarela não é píer/estaleiro nem concede desconto náutico.
- Palafita reutiliza as quatro etapas de arte: admite faixa de maré e água salobra rasa, desde que a porta sul tenha acesso seco ou passarela e a área esteja livre. Outras construções permanecem fora da zona inundável. Marco Casa sobre as Águas (40 XP de construção), somente quando concluída sobre terreno de mangue inundável.
- Canoa simples pode navegar a faixa intermareal de profundidade 2 na preamar. Na vazante ela encalha (sem movimento; E desembarca se seguro, ou aguarda). Retoma ao voltar a água. Reforçada e veleiro permanecem na água permanente; passarelas e palafitas bloqueiam cascos. Estado derivado da maré, não altera terreno/fingerprint.
- Canoa construída pode ser guardada em terra seca, pelo menu da embarcação ancorada, se houver área livre e relançamento permanente. Mantém desgaste e tipo; não duplica embarcação. Veleiro permanece atracado devido ao porte.
- Estruturas regionais no save (harbors; tipo opcional walkway), validação de coordenadas e limites; sem mudança do formato portátil.
- Próxima 0.4.3f: QA e balanceamento físico, incluindo Android.
- Diário de Fauna planejado na 0.4.6c ([DIARIO_FAUNA.md](DIARIO_FAUNA.md)); 3 curiosidades curtas por espécie, encontros distintos ao alcance contextual E/AGIR, progresso persistente. 0.5.0a incluirá regiões predominantemente de mangue por semente e comunidades ribeirinhas adaptadas em algumas delas; outras permanecerão selvagens.


## Rodada 0.4.3f — Fechamento do manguezal
- HUD informa próxima fase e tempo estimado em horas do jogo, também nos canais salobros. Cache de bordas de maré por região e revisão, invalidado ao mudar a faixa de inundação.
- Canoa em água temporária profunda o bastante para navegação: 78% da velocidade de propulsão; água salobra rasa permanente: 90%. Remada exige mais esforço; encalhada não gera marola.
- Pets usam plataformas como rotas de fuga e não retornam à faixa inundada por engano; estado de fuga é limpo ao chegar a uma plataforma.
- Plataformas não cobrem tocas, bancos de ostras ou roças; não geram alvos falsos de água/pesca nem permitem plantar em cima. Mantida a integração da palafita com acesso por passarela. Save rejeita plataformas sobrepostas.
- Pesquisa [DIARIO_FAUNA.md](DIARIO_FAUNA.md) incorporada: 40 espécies/entradas, 114 curiosidades fornecidas, 6 pendentes. Fontes apenas internas. Revisão de comportamento na 0.4.6c e revisão final na 0.5.0h, após novas espécies; naturalidade e diversão acima de realismo estrito.
- Próxima: 0.4.4a (bioma frio por geração procedural). Android real permanece a validar pelo autor.


## Rodada 0.4.4a — Regiões frias (gerador V5)
- O gerador V5 é o padrão de mundos novos. O V4 permanece congelado: saves, códigos e atribuição climática de regiões V1–V4 não são convertidos. O frio está disponível em mundos V5-E de 400×400 e nas três regiões da faixa fria por semente; a central permanece tropical. Código regional termina em -F quando frio, sem revelar o mapa antes da exploração.
- O gerador trabalha sobre relevo/hidrologia do V2 para regiões frias. Máscara climática determinística `cold[]` e altitude relativa `coldAltitude[]` (0–255; não são metros) criam costa, campos temperados, geada e cumes nevados. Neve em cerca de 13% da terra interior, não no mar. Água e colisões permanecem; trilhas, minérios, cavernas, lugares e sítios de vilas continuam.
- Textura de chão 32×32, três variantes por faixa, transições autotile, cores mais frias da costa e do mapa. Geada/neve são cobertura estática inicial; não há nova física de gelo, precipitação de neve ou sistema térmico nesta rodada. Solo firme continua caminhável.
- Retirada da flora tropical incompatível das regiões frias; árvores comuns temporárias e recursos minerais sobrevivem. Fauna nativa restrita provisoriamente a garças e corujas; companheiros trazidos de outras regiões continuam possíveis. Araucárias, pinhões e fauna nova virão nas próximas versões.
- Atlas usa quatro cores adicionais (d/e/f/g), mantendo neblina de áreas desconhecidas. O save registra apenas exploração/delta como antes; a assinatura V5 inclui máscaras frias. Carregamento regional sob demanda preservado.
- Próxima 0.4.4b: vegetação de frio original, recursos, sprites e colheita. 0.4.4c: climatologia, precipitação e sobrevivência térmica. Revisões comportamentais 0.4.6c e 0.5.0h permanecem.

## Rodada 0.4.4b — Flora das regiões frias
- Araucárias adultas e jovens, copas com geada, arbustos de altitude, capim e vegetação rasteira: variantes determinísticas sobre as posições originais do V5, sem alterar terreno, IDs ou fingerprint do mapa.
- Safra anual de pinhões: janela de 24 dias, defasada até oito dias por árvore; 2–5 sementes por adulta, bônus de coleta. Recolher com E e mão livre, sem derrubar a árvore; a próxima safra renova o recurso. Colheita persistente por região e árvore.
- Pinhão cru/assado no inventário, fogueira, corte de árvores e coleta de capim/gravetos. A copa adulta protege da chuva conforme o sistema vigente. Árvores antigas e altas permanecem disponíveis para madeira nobre/resina.
- Diário: Sementes da Serra, primeira coleta de pinhões, 20 XP de Coleta.
- Próxima: 0.4.4c, clima e sobrevivência térmica (ainda não ativos). Fauna fria segue 0.4.4d–g; QA 0.4.4h.

## Rodada 0.4.4c — Equilíbrio térmico global
- Índice corporal abstrato 0–100 persistido no save, ponto ideal 50: hipotermia (0–19), frio (20–39), conforto (40–59), calor (60–79), hipertermia (80–100). HUD usa uma única cor e marcador móvel, abaixo da hidratação.
- Clima local por bioma, altitude, hora e estação; nuvens, vento, chuva, imersão, esforço, sombra, roupas existentes, abrigos/casa/caverna/cabine e distância de fontes de calor. Neve/nevasca visual quando há precipitação nas zonas frias suficientemente baixas em temperatura; não congela a água.
- Exposição gradual, umidade corporal persistente e secagem; frio exige energia extra, calor exige hidratação; extremos reduzem mobilidade, causam dano e impedem regeneração passiva. Resistência ambiental permanece distinta. Sono simula clima e consumo de lenha, mantém piso não letal do sono legado.
- Conquista Além do Frio: noite fria com abrigo e conforto. Comando de teste `temperatura 50`; menu de comandos no celular também.
- Novas vestimentas térmicas e balanceamento fino: 0.4.5/0.4.4h. Próxima: gralha-azul e truta (0.4.4d).


## Rodada 0.4.4d — Gralha-azul e truta-arco-íris
- Gralhas-azuis em grupos de 2–4 nas regiões frias V5, encontradas junto às araucárias. Stream exclusivo e vagas acrescentadas após as antigas, mantendo fingerprint do mundo e IDs anteriores. Sem inclusão em regiões tropicais.
- Aves diurnas com percepção, alarme do bando, voo, pouso, descanso e busca de alimento por necessidades. Na safra preferem pinhões; forrageiam perto da vegetação nos outros períodos. Manchas de alimento renováveis sem consumir o loot do jogador, nem plantio espontâneo novo nesta rodada. Furtividade, captura e caça usam as mesmas regras das aves anteriores.
- Truta-arco-íris introduzida nos rios, lagos e vaus doces das regiões frias; não nas águas salobras ou marinhas. Pesca com vara/anzol/isca, ajuste de fisgada, arpão e filés existentes, sprite próprio.
- Sprites originais reproduzíveis em tools/make_cold_fauna.py. Testes de geração, IDs, pesca, alimentação, carregamento real e reimportação; validação visual em aparelho real permanece para o autor.
- Próxima: 0.4.4e (veado-campeiro).


## Rodada 0.4.4e — Veado-campeiro
- Pequenos grupos de 3–5 veados surgem, com espaçamento físico e um macho com galhada, nos campos abertos e zonas de geada V5; fêmeas têm sprite próprio. Geração determinística independente, vagas novas depois das gralhas.
- Atividade crepuscular, pastagem em vegetação rasteira, busca de água, descanso, alerta sensorial, dispersão e fuga com navegação física. Aviso do perigo é local ao grupo, com posição percebida congelada, sem retransmissões; reagrupamento frouxo em rotina, sem formar fila colada. Necessidades individuais têm prioridade.
- Caça com adaga e arma (duas flechas de ferro ou dois golpes de lança de ferro), 3 porções de carne, 1 couro cru. Carne assável na fogueira ou fogão; carne crua também pode ser segurada para familiarização do cachorro-do-mato. Couro fica para equipamentos da 0.4.5; renovação territorial de 12–20 dias, não diante da câmera. Fluxos de caça/pesca anteriores preservados.
- Sprites originais com quadros distintos de repouso, pastagem, caminhada, corrida e galhadas. Testes de habitat, grupos, alarme, caça, assado, renovação e save portátil.
- Próxima: 0.4.4f (graxaim-do-campo).


### Revisão artística 0.4.4e — etapa 1
- Revisão visual dos sprites de gralha-azul, veado-campeiro macho e fêmea, por geração de imagem a partir de referência de fauna original do Perdido (garça, coruja, gato-do-mato e sanhaço). Textura, anatomia, sombreamento e silhueta natural substituem desenhos provisórios.
- As três tiras mantêm dimensões, ordem, FPS, células, espelhamento e ponto de base; escala idêntica para macho e fêmea. Nenhuma mudança de IA, geometria do mapa, colisão ou persistência. Ferramenta de conversão `tools/import_fauna_art.py`, com transparência e recorte por quadro; protótipos protegidos de regravação acidental.
- Próxima revisão artística: uçá, guaiamum e aratu; depois peixes (tainha, robalo e truta). Prosseguir para o graxaim-do-campo com o padrão artístico retomado. 


### Revisão artística 0.4.4e — etapa 2 e abertura ilustrada
- Uçá, guaiamum e aratu: seis poses distintas (idle, walk0–3, eat) por folha, geradas com referência de fauna original. Atlas nativo 168×16, 196×18 e 120×13, respectivamente. Tocas anteriores preservadas pixel a pixel. Sem alteração de IA, colisões, habitat, captura ou saves.
- Tela de abertura: logo, barra com contagem real de imagens obrigatórias, indicador indeterminado durante preparação de atlas e leitura dos saves; oito dicas e sprites animados em ciclo de 6,5 segundos. Reutiliza os PNGs existentes, sem travar o jogo por erro das imagens decorativas. Adaptação para telas pequenas e preferência de movimento reduzido. Temporizador de inatividade reinicia quando há progresso; sem recarga automática ou exclusão de armazenamento.
- Próxima rodada: 0.4.4e-arte3 (tainha, robalo e truta); depois 0.4.4f (graxaim-do-campo).


### Revisão artística 0.4.4e — etapa 3 e polimento da abertura
- Tainha, robalo e truta-arco-íris: revisão de silhuetas, aletas, cores e textura a partir de uma folha de arte gerada com os peixes originais como referência estilística. Mantém três PNGs de 42×18 px, transparência e orientação original, sem alterar pesca, habitats, renderização ou formato de save.
- Conversão reproduzível com `tools/import_fish_art.py` (folha de três linhas: tainha, robalo, truta). Prompt de arte: pixel art nativa 42×18, ampliada, vista lateral com iluminação de cima; contorno escuro, paleta natural moderada, sombreamento em blocos; tainha prateada com duas dorsais, robalo com faixa lateral escura e truta com pintas e faixa rosada; todos para a direita, isolados em fundo transparente, sem elementos decorativos. Geração de imagem integrada.
- Abertura: remove a fração de elementos carregados do texto, mantém a porcentagem à direita da mensagem centralizada e reserva espaço simétrico. Barra continua representando a contagem efetiva. Evita reescrever o texto estável e percentual repetido; mantém dicas animadas, informação de rede, watchdog e diagnóstico de falhas.
- Próxima rodada: 0.4.4f (graxaim-do-campo, forrageamento e caça).


### Revisão artística 0.4.4e — etapa 4: flora
- Auditoria visual comparou todas as plantas introduzidas no manguezal e no bioma frio com árvores, arbustos e samambaias originais do Perdido. Os protótipos procedurais mostravam folhagem geométrica, pouca textura e troncos simplificados.
- Três folhas de imagens geradas com referência à arte vegetal original: (1) mangue-vermelho com raízes-escora arqueadas, mangue-preto com pneumatóforos e mangue-branco com folhagem mais clara; (2) araucária adulta, adulta com geada e jovem; (3) arbustos e capins comuns/com geada, samambaia fria, raízes aéreas, folhas na lama e pinhões no chão. Prompt comum: pixel art top-down 3/4, folhas agrupadas orgânicas, iluminação superior esquerda, contorno escuro fino, verde profundo e casca marrom texturizada, sprites isolados em fundo transparente. Geração de imagem integrada.
- Os 14 sprites foram convertidos com `tools/import_flora_art.py`, mantendo dimensões RGBA originais e âncora inferior central. Scripts de protótipo não sobrescrevem a arte existente sem `--prototype`. Sem mudanças no terreno, nas tabelas de objetos, na colisão, nas colheitas ou nos saves.
- Próxima rodada: 0.4.4f (graxaim-do-campo).


### Revisão artística 0.4.4e — etapa 5: embarcações e infraestrutura
- Auditoria posterior à flora confirmou diferenças de textura, volume e sombras nos cascos e no estaleiro; itens, terrenos e ostras também foram registrados para as próximas rodadas.
- Folha de geração integrada, referência estilística na canoa original e bancada original: estaleiro de carpintaria naval 40×40, com ferramentas e planta naval, e três materiais isolados (tábuas de convés com veios e nós, madeira curva de casco escuro e lona marfim com dobras). Pixel art top-down 3/4, iluminação superior esquerda, paleta marrom quente, transparência e borda escura.
- Conversão híbrida com `tools/import_nautical_art.py`: texturas e sombreamento aplicados às máscaras originais (alfa byte a byte idêntico), sem deslocar a geometria nativa dos 32 quadros do casco reforçado e 32 do casco do veleiro, 32 camadas da vela/cabine e quatro direções do píer. Mantém estágios de desgaste, vela recolhida/parcial, posições de passageiros e recorte do casco em terra.
- Estaleiro 40×40 com arte nova. Passarela de 32×32 em duas orientações, mesmo limite físico, novo atlas 64×32, fallback anterior preservado; kits náuticos ajustados à arte. Scripts de protótipo protegidos contra regravação por acidente.
- Testes: arte (dimensões e hashes de alfa, direções da passarela), píer/estaleiro/veleiro, canoa reforçada, palafitas e maré, companheiros e travessia regional. Nenhuma alteração de regras, colisões ou save.
- Próximas etapas: arte6 (terrenos e ostras), arte7 (ícones de itens/conquistas), 0.4.4f (graxaim-do-campo).


### Revisão artística 0.4.4e — etapa 6: terrenos e bancos de ostras
- Referência visual: tiles originais de mata e Caatinga. Geração de duas folhas: (1) cinco materiais de chão vistos diretamente de cima, pixel art nativa 32×32, lama úmida com pequenos brilhos/poças rasas sem alterar o terreno, campo verde-oliva, costa cinzenta de pequenas pedras, geada com cristais sobre capim e neve com detalhe azulado; (2) grupo de ostras irregulares bege/cinza sobre substrato escuro, e banco com duas pequenas ostras deixadas após colheita, 24×12 cada, transparente.
- Conversão `tools/import_terrain_art.py`: três variantes por material (15 tiles) com ajuste de paleta e bordas contínuas entre variantes, atlas opacos de 96×32 e 96×128, atlas RGBA de ostras 48×12 com os estados full/sparse preservados. Máscaras, posições de transição e geração de mundo inalteradas. Scripts antigos preservam a arte salvo reconstrução explícita de protótipos.
- Testes verificam dimensões, opacidade, continuidade de bordas, diferenças de variantes, transições e estados das ostras; geração determinística, maré, travessia regional e save portátil permanecem intactos.
- Entrega cumulativa Arte5 + Arte6, incluindo todos os arquivos da revisão náutica. Próxima: Arte7 (ícones de inventário e conquistas), em seguida 0.4.4f (graxaim-do-campo).


### Revisão artística 0.4.4e — etapa 7: inventário e Diário (12/12/2026)
- Geração de duas folhas 4×2 com referência aos ícones originais: aratu, guaiamum, uçá e ostras (cru/assado); carne de veado crua/assada, couro cru, pinhões crus/assados, lona dobrada, motivos de palafita e floco de neve. Prompt: pixel art de inventário 32×32 em perspectiva 3/4, contorno fino escuro, paleta natural, luz superior esquerda, volumes e texturas em clusters, fundo transparente, sem rótulos e sem pratos.
- Conversão com `tools/import_item_art.py`: 14 ícones RGBA 32×32; cinco medalhas RGBA 32×32 com moldura original reaproveitada e recolorida. Bronze para Guardião das Tocas, Tesouro do Estuário e Sementes da Serra; prata para Casa sobre as Águas e Além do Frio. Os 13 marcos originais não mudam, nem a interface de cadeado/check, IDs, XP ou condições.
- Testes de assets, distinção cru/assado, cinco medalhas bloqueadas/desbloqueadas e persistência em conjunto com testes náuticos, terrenos, cervos, mangue, equilíbrio térmico, pinhões e saves portáteis.
- Entrega cumulativa Arte5 + Arte6 + Arte7; encerra revisão artística dos recursos adicionados até 0.4.4e. Manter como regra a arte original de referência para novas espécies e recursos. Próxima rodada: 0.4.4f.

### 0.4.4f — Graxaim-do-campo (12/12/2026)

- Canídeo selvagem dos campos frios e geada, solitário e ativo sobretudo ao amanhecer/entardecer; 3–12 vagas por região conforme área e disponibilidade, espaçamento mínimo de 520 px no nascimento.
- Procura alimento natural (frutos e manchas de insetos), água doce, descanso e pequenas presas; a gralha-azul percebe sua aproximação e foge pelo ar, podendo alertar o grupo. Não captura aves voando, nem atravessa obstáculos para capturar. Aves capturadas renovam após três dias de jogo e o estado é salvo. Não adiciona domesticação, ataque ao jogador ou caça pelo jogador nesta etapa.
- Reutiliza a percepção, memória sensorial, planejamento por necessidades, navegação, colisão e rotas de fuga do sistema vivo. IDs da fauna anterior e geração do terreno preservados; novas vagas são adicionadas mesmo ao abrir regiões de saves anteriores.
- Arte: 12 poses em 46×28 px, escala nativa, contorno cromático, luz superior esquerda, pelagem cinza-terrosa e cauda escura; folha original com referência da fauna histórica, convertida por `tools/import_graxaim_art.py`; segue `docs/DIRECAO_DE_ARTE.md`.
- Próxima: 0.4.4g, pinguim-de-magalhães; depois 0.4.4h, balanceamento e QA do frio. Curiosidades do Diário e tanatose ficam para a revisão comportamental geral (0.4.6c), não antecipadas aqui.

- Hotfix da abertura da 0.4.4f: a próxima dica é lembrada entre carregamentos, evitando sempre começar pela garça; nove animais no rodízio, com o graxaim incluído. Sem atraso artificial na abertura.

### 0.4.4g — Pinguim-de-magalhães (12/12/2026)

- Ave marinha visitante de costas frias, grupos de 3–5 ao nascer, centros espaçados, IDs acrescentados ao fim da fauna anterior. Sem mudança no gerador de terreno ou formato de save.
- Visita sazonal no calendário fictício de 112 dias: chegada escalonada entre dias de ano 28–31 (índice iniciado em zero), permanência na época mais fria (Estiagem/Seca), saída escalonada entre dias 80–87. Na saída, desloca-se ao mar; a continuação da viagem oceânica é abstrata, não simula travessia entre regiões. Fora da janela de visita não há corpo interativo.
- Caminha na costa, nada com velocidade e sprite próprios no mar junto ao litoral (até dez tiles da terra, hotfix r2), não entra em lagoas ou rios; volta à terra para repousar. Percebe jogador e ruídos e tenta escapar para o mar. Busca manchas naturais de peixe por necessidade, com renovação/cooldown de 90 minutos; não desconta itens do jogador.
- Arte original: 12 poses nativas, célula 38×34 px, incluindo quatro passos e quatro quadros de natação. Sombra apenas em terra, marola na água, âncora consistente. Incluído no rodízio da abertura (10 animais); hotfix anterior segue cumulativo.
- Hotfix r2: exploração marinha até 480 px do centro do grupo e até 10 tiles da margem; ciclos de 28–46 s reais na água, salvo fadiga, anoitecer e migração. Mergulhos periódicos e na pesca, corpo parcialmente encoberto na superfície, silhueta/bolhas quando submerso e sem alvo de interação nesse estado. O carregamento de saves e novos mundos usa o painel de abertura com rodízio, animação e progresso da geração/restauração; sem tempo artificial ou novo formato de save.
- QA futuro 0.4.4h: revisar o tempo de atividade e descanso por espécie, deslocamentos espontâneos, transições terra–água e balanceamento térmico/ecológico; medir comportamento sem depender apenas da percepção do jogador. Na 0.4.6c, revisão geral da fauna com pesquisa e Diário, e na 0.5.0h continuidade em mapas extensos.

## Rodada 0.4.4h — Revisão do bioma frio
- Rotinas individuais nas quatro espécies frias: gralha diurna com pausa, veado ativo também de manhã/tarde, graxaim circula até a noite, pinguim permanece diurno com retorno à praia. Variação determinística de até 36 min, busca urgente no dia e término de buscas sem sincronização artificial. Veado/graxaim caminham em área maior; gralha realiza voos espontâneos; animações de alimentação falsas retiradas das escolhas ociosas. Corrigida a leitura do iterador de corpos físicos no reagrupamento dos veados, que podia interromper o quadro da partida durante a rotina.
- Simulação distante segmentada em horas, respeita alternância atividade/repouso e ausência migratória, sem criar capturas nem NPCs novos. Diagnóstico F3 mostra amostra dos últimos até 120 segundos simulados: tempo em movimento, repouso e distância; contadores efêmeros, sem telemetria externa nem alteração de saves.
- Calibração térmica: frio seco progride mais devagar, imersão e umidade continuam severas; abrigo acelera secagem, fonte de calor no frio deixa de sobreaquecer em repouso. Sem mudar mapa, sprites, geração ou receitas.
- Conhecimento regional aprovado: dez lendas, cinco aprendidas com líderes, trocas de ingredientes com moradores e curandeiro autônomo, primeiro preparo assistido e ritual. Ver [LENDAS_E_CURANDEIROS.md](LENDAS_E_CURANDEIROS.md); fases 0.4.6c/0.5.0a/0.5.2, preservando contas/nuvem 0.5.1a–f.
- Próxima: 0.4.4i, identidade dos sobreviventes; depois 0.4.5, equipamentos de exploração regional.

### 0.4.4i — Identidade dos sobreviventes (concluída)

Antes da 0.4.5, quatro perfis com orçamento igual de qualidades e XP, especialidades iniciais e talentos naturais integrados a furtividade, natação, vínculos e reparos. Seleção de personagens e landing pública apresentam os novos perfis. Saves existentes preservam XP e qualidades. Ver [PERSONAGENS.md](PERSONAGENS.md). QA de balanceamento em partidas prolongadas permanece parte da revisão geral.


## 0.4.5 — Equipamentos de exploração regional (concluída)
- Três espaços independentes (cabeça, corpo, pés), com uso e retirada no inventário. O save guarda a vestimenta, e perder/depositar o item desativa o efeito.
- Progressão orgânica: chapéu de palha, manto de fibras e sandálias sem bancada; couro curtido, casaco, gorro, botas, bússola e luneta com bancada. Penas, couro cru, sal, resina, ferro, quartzo e madeira nobre ganham usos de exploração.
- Roupas quentes protegem no frio, mas retêm calor em ambientes quentes; na chuva e na imersão, isolamento diminui. Calçados atenuam lama, jamais tornam água navegável a pé.
- Bússola atualiza rumo mesmo com o GPS desligado; luneta aumenta o alcance local de revelação diurna com visibilidade, sem descobrir outras regiões. Travessias mantêm seus requisitos existentes; o clima é recomendação, não bloqueio artificial.
- Nove ícones novos, compatíveis com o inventário nativo. Sobreposição visual de roupas nos sprites animados ainda não implementada; preservar a identidade dos quatro personagens. Reavaliação visual em etapa própria, sem mudar as proporções ou reexportar a landing.
- Detalhes, receitas e testes: [EQUIPAMENTOS_EXPLORACAO.md](EQUIPAMENTOS_EXPLORACAO.md).
- Próxima: 0.4.6a (jiboia); revisão geral 0.4.6c e expansão 0.5 preservadas.

### 0.4.5a — Primeira experiência
- Novas partidas têm metas opcionais, sem bloqueio de exploração: recursos, fabricação, montagem e acendimento da fogueira, primeira ferramenta.
- Fechar pelo X ou J; reativar no guia F4/? (Dicas). O progresso é global, persistido no save e preservado nas travessias. Partidas anteriores não recebem o tutorial automaticamente.
- HUD com nomes e percentuais das necessidades, resistência em lilás e hidratação em turquesa. Marcador de temperatura continua indicando equilíbrio, não graus nem uma porcentagem de saúde.
- Identificação por tipo de objeto, espécie e NPC identificado por região: apenas no primeiro encontro em alcance de interação, por até três segundos. No desktop permanece a ação E; no toque o AGIR mantém a ação contextual. F3 preserva o diagnóstico.
- A escolha normal é Jogar → personagem → começar; mundo aleatório 400×400, com código, tamanho e conversor JSON nas opções avançadas. Links compartilhados, saves existentes, K e mapa continuam funcionando.

### 0.4.6a — Jiboia
- Espécie terrestre de regiões quentes, poucos indivíduos solitários; fluxo de semente independente, preservando IDs anteriores.
- Pausas de emboscada, deslocamento lento, percepção, aproximação, bote com janela de fuga e constrição temporária. Calangos, saruês, teiús e aves terrestres são presas elegíveis; nenhuma ave em voo. Sem captura abstrata fora da região ativa.
- Refinamento r4: descanso, digestão e emboscada preferem a proximidade de pedras, arbustos, árvores e vegetação alta; usam o índice vivo e pontos livres de colisão. Sem cobertura acessível pode repousar no aberto, sem insistir em um caminho bloqueado. A camuflagem é uma redução de exposição para as presas, não invisibilidade: movimento revela a serpente, contato e obstáculos continuam relevantes. O bote de emboscada é curto e rápido; aproximações oportunistas têm limite de distância e tempo. Não captura presas dentro da água.
- Saciedade por 36 horas de jogo após a captura, persistida no save. O jogador não é presa: mordida defensiva, sem veneno, com aviso e recuo.
- Nove poses originais em pixel art; revisão r3: oito direções de locomoção, cinco perspectivas desenhadas individualmente e três espelhadas, quatro fases por direção, navegação diagonal restaurada, animação sincronizada à distância percorrida, conquista Silêncio da Serpente ao observar com E/AGIR e dica na abertura.
- Inclui correção cumulativa da inicialização com luneta e pílulas de qualidades separadas. Próxima: 0.4.6b; curiosidades e revisão geral permanecem na 0.4.6c.

### 0.4.6a-r5 — Correções de convivência nas vilas
- Caminhada lateral dos seis conjuntos corrigida sem redesenhar a arte; direção visual com histerese. Passagem de moradores com prioridade estável. Projeção da base das casas completas, incluindo o desnível da maloca do líder, usa o mesmo colisor na navegação e na cena.
- Jiboia reconhece moradores próximos e se afasta; moradores percebem, avisam e procuram distância segura. Não transfere mordida de NPC ao jogador.
- [Direção de diálogos](DIRECAO_DIALOGOS_NPCS.md): catálogo de falas condicionais por papel, personalidade, clima, bioma, relação, eventos e lendas. Conteúdo a produzir e integrar nas fases 0.4.6c/0.5.0a/0.5.2, preservando o cronograma de lendas/curandeiro.


### 0.4.6b — Grandes felinos
- Onça-pintada e onça-preta são a mesma espécie (`onca`); melânica é apenas a variante de pelagem, definida pelo habitat e pela semente/ID, registrada no save. Suçuarana (`sucuarana`) é outra espécie. Não existem na região do frio. Até seis vagas de cada espécie por mapa enorme, separadas por pelo menos 650 px ao nascer, longe do início e de áreas reservadas.
- Ciclo: patrulha do território, busca de água quando necessário, repouso preferencialmente perto de cobertura acessível, percepção de presas, espreita e perseguição limitada a três segundos; bote revalida distância e linha de visão. Presas renovam suas vagas em três dias. Fome baixa impede caça constante. Não caçam moradores, companheiros ou o personagem.
- Moradores reconhecem os felinos, comunicam perigo e desviam. Felinos evitam humanos percebidos e têm aviso antes de defesa próximo ao jogador; ataque sem veneno, 22 de dano, recuo e intervalo de 14 s. Camuflagem baixa exposição durante espreita ou repouso coberto, especialmente para variante melânica à noite.
- Natação em água doce, sem travessia marítima. Renderização mostra dorso/cabeça parcialmente submersos; a locomoção usa o atlas de marcha por distância, com velocidade reduzida. Não há ainda um ciclo de nado ou corrida desenhado especificamente.
- Arte original: seis atlas, 120 células (5 vistas-base + espelhos; quatro fases de marcha, parada, espreita, repouso, bote). A onça-preta compartilha silhueta e rosetas por troca de paleta. Prompts e normalização: [PROMPTS_GRANDES_FELINOS.md](PROMPTS_GRANDES_FELINOS.md).
- E/AGIR permite observar de uma distância segura, até 74 px durante o dia, 110 px com a luneta em condições favoráveis, 38 px à noite sem iluminação; sempre com linha de visão real. Três marcos: Rainha da Mata, Sombra da Mata (secreto) e Passos silenciosos. O Diário de Fauna completo permanece na 0.4.6c3.
- Próxima: 0.4.6c1, modelo de identidade dos moradores antes de integrar as falas em lotes. Expansão continental da 0.5 permanece.

### 0.4.6c1 — Identidade persistente de moradores
- Quatro vozes independentes de gênero, origem e profissão, traços graduais, valores, interesses e duas informações biográficas por perfil. O papel de origem permanece após mudanças de profissão.
- Memória limitada de encontros, dias distintos, ajuda, negociação, eventos sociais e falas recentes, integrada ao save. Reconhecer alguém não equivale a confiar nessa pessoa.
- Saudações e retornos diferenciados em execução; segurança e necessidades reais acima da conversa casual.
- Lotes 01 e 02 recebidos, 120 entradas/128 linhas; armazenados e validados. Integração integral e condições narrativas explícitas na 0.4.6c2. Ver [IDENTIDADE_NPCS.md](IDENTIDADE_NPCS.md).

### 0.4.6c2 — Diálogos contextuais
- Seis lotes preservados, 928 entradas e 120 pares; 70 histórias pessoais de cinco capítulos são sorteadas com identidade e reveladas em dias diferentes conforme confiança, com progressão persistente.
- Motor local seleciona por voz/papel, condição real, vínculo e memória recente. Condições ainda não implementadas mantêm as falas reservadas; segurança tem prioridade, sem testemunhos ou acontecimentos inventados.
- Conversas ambientais entre pares reais próximos do jogador, livres de modais, finalizadas quando o encontro é interrompido ou termina.
- Próxima: 0.4.6c3 (Diário de Fauna, conquistas e primeira revisão comportamental). Lendas, ingredientes e curandeiro permanecem na c4.

### 0.4.6c3 — Diário, conquistas e fauna
- Lotes 07/08 integrados ao catálogo, condicionados a fatos reais; 40 réplicas pendentes.
- Diário de 34 espécies, 102 fatos; E, alcance e linha de visão, sem obrigação de matar. Pesca e coleta registradas ao sucesso.
- 21 conquistas em eventos verificados, inclusive travessias transacionais.
- Saruê: imobilidade defensiva temporária quando encurralado, seguida de retomada da fuga; não é invulnerável. Demais aperfeiçoamentos de comportamento e medalhas visuais seguem no cronograma.

### 0.4.6c4a–f — moradores, lendas e curandeiro
Corpo de NPC renderizado em 40×64 (antes 48×64), com pé fixo no ponto de colisão; atlas original preservado. Ritmo base (px/s): passeio/social 20, carga 26, deslocamento normal 32, trabalho 38, urgência 60, fuga 95, ajustado por personalidade/cansaço e acelerado/desacelerado no agente ativo. Agenda distante utiliza a mesma base. Curandeiro com rotina, coleta finita, produção de cataplasma e serviço de lendas; ver LENDAS_E_CURANDEIROS.md. Próxima c4g: refinamento e revisão geral.


## O Veterano — 0.4.8a2

NPC raro, único por mundo e independente das rotinas de vila. Reutiliza física, navegação e colisão dos agentes, explora terreno conectado com destinos próprios e só encerra a presença fora de vista e longe do jogador. Agenda determinística e registro global no save. A personalidade não é procedural. Diálogo ramificado, memória e presentes serão integrados gradualmente conforme [VETERANO.md](VETERANO.md).


### 0.4.8b — Diálogo interativo

Motor reutilizável e catálogo próprio de 32 situações do Veterano, cada uma com três respostas e reações. Resolução única por encontro e histórico global persistente. A infraestrutura poderá ser aplicada aos moradores na 0.4.8e, sem misturar catálogos. A 0.4.8c acrescentará memória ativa, afinidade e presentes.


### 0.4.8c — Memória, afinidade, presentes e vau

40 novas situações do Veterano, com reconhecimento do último contato, relação individual e presentes opcionais de catálogo real. Resolução única com cooldown e estado global persistente. Correção da apresentação e do ritmo em água rasa/vau sem alterar a física dos moradores. Tesouros e pistas especiais ficam na 0.4.8d.


### 0.4.8d — Conhecimento, tesouros e sinais de relacionamento

32 situações adicionais do Veterano, 16 relacionadas a descobertas. A reserva só existe depois de uma pista aceita e validada, em caverna acessível da região atual; recompensas de catálogo fechadas, raras condicionadas à confiança e progressão. Coleta única, diário e persistência regional/global validados. Indicadores de relação em cinco rostos 16×16 durante 1,5 s depois da conversa, sem medidor numérico; a 0.4.8e reaproveitará a apresentação para moradores.


### 0.4.8e — Relações individuais e respostas dos moradores

O motor compartilha o diálogo com escolhas e os sinais de afinidade do Veterano, mas mantém catálogos próprios. A fala original é selecionada como antes, então as opções se adaptam ao assunto: urgência, clima, ofício, conselho, história, descoberta, reencontro ou reparação de uma conversa ruim. Cada morador possui afinidade persistente a partir da confiança anterior, modificada por postura e personalidade; uma alteração significativa por dia, sem spam. Despedida e cancelamento não penalizam. A relação afeta novas confidências, sem remover as existentes ou alterar serviços. Paginação preserva leitura de textos longos no celular.

### 0.4.8f — Núcleo do Veterano concluído

120 situações, 360 opções, catálogo de falas vistas além do histórico recente; conquista secreta após resposta confirmada e figura anônima na landing. Raridade, presentes, tesouros, travessias, água rasa, registros regionais, saves antigos e novos verificados em testes automatizados. Permanecem a validação física mobile e o balanceamento longo. Próximo: companheiros pessoais 0.4.8g1–g5.

### 0.4.8g1–g5 — Companheiros pessoais do Veterano (g1–g5 implementadas)

Quatro identidades: Eva (filhote brincalhona), Dolly (descanso observador), Marvel (afeto/proximidade), Marvin (cauteloso com estranhos). Até dois por encontro, Marvel e Marvin sempre juntos ou ausentes. Reusar física, navegação e estados de exploração/retorno sem incluir os memoriais no ciclo de caça ou no limite dos pets do jogador. O grupo entra e sai junto; saídas só fora de vista. O Veterano poderá ensinar, em conversa contextual aceita com relação cordial/confiança, a técnica ficcional “Paciência felina”: ganho ×2 por oferta aceita de filé de peixe ao gato-do-mato selvagem. Persistência global, sem duplicação, sem dispensar as regras originais de domesticação. Ver COMPANHEIROS_VETERANO.md e cronograma ROADMAP.md.



**Entrega g1–g2:** Eva possui atlas próprio em oito direções, instância única vinculada ao encontro, movimento lúdico entre seguir, explorar, retornar e esperar, colisão e persistência. O dono espera/reagrupa se ela ficar distante. Não entra na fauna caçável; ambos saem somente fora da visão. G3–g5 foram entregues nas rodadas seguintes.

**Entrega g3–g4:** interação especial, confiança individual sem farm social, evasão de ameaças e aprendizado permanente Paciência felina em diálogo contextual do Veterano. Apenas gato-do-mato selvagem: confiança por oferta aceita ×2, acumulável com o talento de Helena. Vaus incompatíveis são contornados; interiores não movem o grupo; travessia regional remove o encontro e conserva histórico global. G5 concluída na sequência abaixo.

**Entrega g5:** quatro identidades fixas, composições com zero, um ou dois gatos, dupla Marvel/Marvin indivisível, descanso de Dolly e interação distinta dos irmãos. 125 cenas/375 escolhas no Veterano. H1 implantada; próxima h2: acampamento elevado portátil, desmontado e levado pelo dono ao sair; abrigo temporário autônomo e fogueira apenas quando apropriada.


**0.4.8h1 — barraca com artes aprovadas:** atlas 96×104, aberta/fechada, mesma âncora, duas camadas no y-sort; corpo temporário, busca limitada por clareira, acesso e três posições internas reservadas. Terminal: `veterano chamar`, `veterano acampar`, `veterano fechar`, `veterano abrir`, `veterano recolher`. H2 permanece responsável pela montagem automática por clima, entrada física dos gatos/Veterano, fogueira, desmontagem autônoma e persistência. Teste isolado e teste de sessão aprovados; testes dos gatos adultos também aprovados. A suíte global parou em arquivo ausente na distribuição original (tests/estuary.test.mjs).


**0.4.8h2 — acampamento autônomo:** inicia busca a partir das 18h, durante noite, chuva forte ou chuva sustentada por 8 s reais de simulação; tenta clareira em busca limitada, aproxima-se antes de montar, espera preparação, conduz cada integrante pela abertura até posição interna sem teleporte. Oculta ocupantes dentro da lona, fecha a porta e permanece até amanhecer/tempo seco por 10 s. Fogo visual opcional em noite seca e vento moderado, em ponto livre afastado da lona e vegetação; usa arte e luz existentes, sem combustível, carvão, calor de gameplay, loot ou objeto persistente do jogador. Chuva apaga imediatamente. Na partida, abre, conduz gatos e Veterano para fora, recolhe após pausa. Ameaças/inundação/obstrução abortam montagem e liberam grupo à IA existente. Save opcional registra fase, posição, progresso por integrante, abertura e fogo; restauração valida limites e ocupação, legado sem camp permanece válido. Transição regional encerra encontro sem resíduo. Testes de sessão: noite com Marvel/Marvin, entrada sem teleporte, fogo em clareira controlada, chuva, save/restore, saída ao amanhecer, transição regional e recusa de save inválido. Testes dos quatro gatos e região passaram. QA visual no Android físico permanece pendente. Próxima: 0.4.9a.

### 0.4.9f–g — Calibração de subsistência e QA integrada
Metas de trabalho são 3 unidades de água e 2 de alimento por morador, até o teto de 100; não criam reservas intocáveis, nem alteram a capacidade/renovação da fonte. Morador, agricultor e turnos compatíveis de pescador/caçador/artesão podem reforçar o abastecimento mantendo a agenda e a autonomia. Chuva moderada permite tarefa essencial em expediente apenas com estoque crítico; trovoada/chuva forte suspendem coleta produtiva. Carga essencial já obtida pode voltar à casa com prioridade na chuva moderada, mas segurança e emergência fisiológica prevalecem. Fora da área ativa, o consumo usa estoque e fonte real, priorizando a necessidade; o replay amostra clima por intervalo, inclusive durante sono. Migração e saves anteriores mantidos. Ver QA_0.4.9f.md e QA_0.4.9g.md; validação física da 0.4.9h e histórias emergentes continuam pendentes.
