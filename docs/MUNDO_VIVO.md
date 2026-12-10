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
| 0.3.5c | Fauna e familiarização + arte do felino | Cachorro-do-mato, alimentação oferecida, confiança gradual; atlas de locomoção do gato-do-mato em paralelo |
| 0.3.5d | Companheiros | Seguir em faixa de conforto, explorar e reencontrar; gestos e estados adicionais dos dois animais, comandos, necessidades, colisão e persistência |
| 0.3.6 | Ecossistema, persistência e arquitetura multirregional | Interações, população, recursos e simulação distante; coordenadas regionais, sementes derivadas, deltas e transição de regiões com migração de save |
| 0.3.7 | Otimização | Orçamento de IA por quadro, teste em múltiplas sementes e celulares, balanceamento |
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

### 0.3.5c — Familiarização e nova espécie
Introduzir o **cachorro-do-mato** como fauna própria e aproveitar o **gato-do-mato** existente. A possibilidade de criar vínculos com esses animais é uma liberdade ficcional do jogo, não uma representação de domesticação real nem incentivo a ter fauna silvestre como pet. Cães e gatos domésticos nos povoados poderão ser espécies separadas posteriormente.

| Animal | Perfil inicial de jogo | Item oferecido | Benefício futuro (0.3.5d) |
|---|---|---|---|
| Gato-do-mato (existente) | Discreto, desconfiado, atividade noturna, caça pequena | Filé de peixe cru | Perceber pequenos animais/rastros próximos, alertar discretamente |
| Cachorro-do-mato (novo) | Cauteloso, explorador, mais ativo no crepúsculo; bordas da mata e caatinga (configuração inicial de balanceamento) | Carne crua de ave ou teiú | Alertar para perigo, investigar rastros próximos |

- Reusar a IA de fauna, necessidades, Utility AI (`agentMind.js`), percepção, memória, navegação e corpos físicos; adicionar objetivos de investigar alimento e familiarizar, não um segundo motor de NPCs. A nova espécie recebe perfil sensorial, habitat, dieta, velocidades, corpo, animações e regras de fuga próprios. Gerar IDs estáveis sem renumerar animais preexistentes, manter fingerprint/geração do terreno e conferir migração de saves.
- Alimento na mão é um estímulo local, condicionado a alcance, fome, percepção e risco; não funciona como ímã através de paredes. Com aproximação silenciosa, o animal pode investigar por iniciativa própria; corrida, fogo próximo, ataques e perigo geram recuo. Não obrigá-lo a aproximar-se.
- Ação explícita **Oferecer** registra uma oferta a um animal próximo. Debitar exatamente uma unidade somente quando o animal aceita/consome, revalidando estoque e contexto; cancelar se o alvo fugir, ficar indisponível ou houver outra ação invalidante. Sem consumo duplicado, sem recompensa repetida por E. Fome/saciedade, intervalos e ganhos limitados por dia de jogo evitam exploração.
- Evolução individual: selvagem → curioso → tolerante → familiarizado → companheiro (última mudança entra em 0.3.5d). Registrar confiança e lembrança do jogador; violência reduz confiança, ameaça interrompe aproximação. Não prometer tempo fixo de domesticação: calibrar com o ciclo de 12 min e testes. Não exige capturar nem ferir o animal.
- Persistir confiança pelo ID da fauna junto do estado já salvo. Não recriar indivíduos diferentes toda vez que saem da área ativa.

### 0.3.5d — Companheiros autônomos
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

## Refinamento de 0.3.5b–d — animação e autonomia dos companheiros

### Locomoção animal: direções e atlas
A fauna existente já se desloca em vetores livres, mas grande parte das folhas terrestres é lateral, vista para a direita e espelhada para a esquerda. Para companheiros acompanhando trajetos longos e curvas, esse visual não é suficiente. Não alterar a inteligência para restringir a caminhada a oito ângulos: quantizar **só o desenho**, por vetor de deslocamento real após colisões, com histerese perto do limite angular para não alternar linhas freneticamente. Quando parado, preservar direção ou olhar para o estímulo.

| Rodada | Arte paralela | Critério |
|---|---|---|
| 0.3.5a | Mateus (último humano) | 2 atlas furtivos, 8 direções |
| 0.3.5b | Cachorro-do-mato, locomoção | 5 vistas-base: frente, costas, direita, diagonal superior direita e inferior direita; demais espelhadas; caminhada/repouso |
| 0.3.5c | Gato-do-mato, locomoção | Mesmas 5 vistas, identidade do gato existente preservada; reutilizar arte também na fauna selvagem, se validada |
| 0.3.5d | Complementos de ambos | Trote/corrida, farejar, sentar/deitar, comer, alerta, descanso. Dividir por espécie/folha em subrodadas se a revisão exigir |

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
