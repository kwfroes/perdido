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
| 0.3.5 | Moradores | Trabalho com resultados, ferramentas, estoque, clima, relações, diálogo contextual |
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
