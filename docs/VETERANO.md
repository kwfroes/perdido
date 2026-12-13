# Perdido — O Veterano
**Proposta de integração ao Mundo Vivo / Identidade Viva**  
**Revisão:** 1.5.0 — 0.4.8c: memória, afinidade, presentes e 72 situações; vaus corrigidos

## 1. Conceito
Kevin, criador de Perdido, aparece como um NPC único e raro, conhecido inicialmente como **O Veterano**. Chegou antes do jogador, aprendeu a sobreviver e tem objetivos próprios. É possível reencontrá-lo, mas nunca recrutá-lo. Não é um vendedor, distribuidor ilimitado de itens ou solução obrigatória para progredir.

Visual: rosto inspirado em Kevin Fróes, barba cheia, boné preto, vestimenta de explorador preta com pequenos detalhes brancos, mochila, botas e cinto de utilidades. Sua identidade deve permanecer reconhecível em qualquer bioma.

## 2. Sprites e animação
As duas folhas originais são referências de identidade. Refazer na linguagem visual de Mateus: cabeça e membros proporcionais, perspectiva 3/4, contorno estreito, agrupamentos de pixels e paleta carvão com contraste suficiente. Nova folha cardinal conceitual: 5 colunas (4 passos + idle separado), 4 linhas. As diagonais foram geradas na mesma referência; uma terceira folha corrigiu as passadas de frente e costas. Atlas final de 40 quadros, células lógicas de 48×64 e âncora (24,63). Oito linhas na ordem S,N,L,O,SE,SO,NO,NE; quatro passos e idle na coluna 4 (índice zero).

| Folha | Linha 1 | Linha 2 | Linha 3 | Linha 4 |
|---|---|---|---|---|
| Cardinais (nova) | S | N | L | O |
| Diagonais | SE | SO | NO | NE |

Validar visualmente cada orientação e sequência antes de montar o atlas definitivo. Recortar, harmonizar dimensões com o sprite real do jogador, normalizar a âncora nos pés, preservar transparência e usar interpolação nearest-neighbor. Não assumir que as folhas geradas já possuem células exatas para o motor. Vincular casco de colisão ao padrão de NPC, independente do tamanho da mochila. Usar direção do movimento, mantendo a última direção durante idle. Quadros de caminhada em loop; quinto quadro como idle dedicado. Verificar alternância dos passos e corrigir eventuais repetições.

Animações futuras opcionais: entregar item, consultar mapa, acenar, ajustar mochila. Para a primeira integração, reutilizar idle e interface de diálogo.

### Entrega 0.4.8a1

- `assets/npcs/veteran_walk.png`: 240×512, RGBA, 40 quadros, escala normalizada por direção; pivô de desenho nos pés.
- `js/data/veteranSprites.js`: contrato, orientação em oito setores, marcha pela distância percorrida e idle com última direção.
- `tools/prepare_veteran_atlas.py`: importação/recorte das folhas, sem redesenhar.
- `tests/veteranSprites.test.mjs`: verifica dimensões e seleção de quadro/direção.
- Sem carregar no boot ou incluir na lista de personagens: o consumo pelo renderizador e a aparição ficam para 0.4.8a2. Conferência visual a 3× e testes geométricos dos quadros feitos; teste de marcha em percurso real pendente da próxima rodada.

Prompts (geração de imagem a partir da identidade original e do sprite de Mateus): folha cardinal S,N,L,O, cinco poses por linha; folha diagonal SE,SO,NO,NE, cinco poses por linha; folha corretiva frontal S,N, cinco poses por linha, pernas opostas nos quadros 1/3, passagem nos 2/4 e idle no 5. Manter roupa carvão, boné, barba, mochila, detalhes brancos, cinto, paleta contida, contorno estreito e transparência.

## 3. Encontros e raridade
- ID permanente sugerido: npc_veterano_001; uma única instância por mundo.
- Aparecer organicamente em locais caminháveis, como trilhas, margens de rios e clareiras. Nunca surgir visivelmente diante do jogador.
- Compartilhar navegação, colisão e comportamento ambiental dos NPCs existentes; evitar criar um segundo motor de IA.
- Não tem existência física contínua: fora de encontros, só identidade, memória e agendamento existem no save. Ao aparecer, é um NPC físico real e não uma cena roteirizada.
- Durante o encontro, caminha por objetivos próprios em toda a massa terrestre conectada e caminhável: explora trilhas, margens, clareiras e vegetação; para para examinar plantas, pedras e marcas ambientais, descansa e procura abrigo quando necessário. Não consome recursos indispensáveis do jogador por simulação visual. Evita perigos e obstáculos. Rotas de longo alcance em etapas e orçamento de busca, sem varrer 400×400 por quadro.
- Depois do diálogo, volta à exploração autônoma. Não acompanha nem foge artificialmente do jogador. Pode ser seguido pela ilha indefinidamente enquanto permanece visível ou sob acompanhamento próximo.
- Desmaterializar somente após estar continuamente fora do retângulo visível da câmera com margem e sem perseguição próxima (janela inicial de 12 segundos reais, ajustável); não basta ficar atrás de uma árvore, nem vale teletransportar. Renovar a janela quando volta a ser visto. Nunca forçar desaparecimento por duração máxima enquanto observado. Se não houve conversa, o encontro também pode terminar quando essas condições ocorrerem.
- A mudança de região/interior encerra ou suspende a presença de forma segura, sem simulação de rota física em mapas descarregados e sem instâncias duplicadas; ao carregar save durante encontro, restaurar posição/estado ou reconciliar em ponto seguro fora da visão. O Veterano não percorre mares a pé. 
- Uma resolução de conversa/presente por encontro; novos contatos breves na mesma aparição não geram nova rolagem, recompensa ou afinidade. Balão curto contextual pode indicar que está seguindo viagem.
- Parâmetros iniciais de balanceamento (ajustáveis após testes): elegibilidade a partir do dia 3; uma avaliação por dia de jogo elegível; chance de 12%; intervalo mínimo de 5 dias de jogo após um encontro; sem novas rolagens ao recarregar o save.
- O intervalo usa tempo do mundo persistente, não tempo real. Probabilidades não são garantia de encontro.
- Encontros não dependem de missões obrigatórias, itens pagos ou condição de morte iminente.
- Evitar duplicação por transição de regiões ou interiores; não aparecer dentro de obstáculos, em água imprópria ou durante combate ativo.

### Entrega 0.4.8a2

- Disponível nos mundos enormes (400×400), a partir do terceiro dia: probabilidade de 12% por dia elegível, determinística pela semente do mundo central. Um dia sorteado continua elegível para uma tentativa segura de aparição; não há nova rolagem a cada tentativa. Intervalo mínimo de cinco dias após o encerramento.
- Surgimento em terra acessível, fora das câmeras atual e de destino. Usa os mesmos serviços de física e navegação dos moradores, com objetivos próprios, busca incremental e animação em oito direções. Pode examinar vegetação e pedras, descansar, procurar proximidade de árvores na chuva e evitar ameaças.
- Enquanto acompanhado, não existe limite de duração. Desaparece após 12 segundos contínuos fora da câmera (margem de 96 px) e longe do jogador (mais de 180 px); reenquadrá-lo reinicia a contagem. A travessia de região encerra o encontro sem duplicar o NPC.
- Na 0.4.8a2 apresentava-se como **Viajante** e tinha uma fala autoral breve, uma vez por encontro. A 0.4.8b mantém esse nome e substitui a fala pelas escolhas descritas abaixo. Não é recrutável.
- Estado único global versionado no save; saves antigos sem o campo são aceitos. Atlas opcional no carregamento: se indisponível, não materializa um personagem invisível nem impede iniciar o jogo.
- Diagnóstico pelo terminal: `veterano chamar` arma uma tentativa segura de encontro sem esperar o sorteio; `veterano status` consulta o estado; `veterano cancelar` cancela a busca de teste.

Validação automatizada: agenda e sorteios, sprites, integração com física e navegação, seguimento após diálogo, reaparelhamento da câmera, encerramento discreto, exportação/importação e transição de região. Percurso automatizado durante 42 segundos adicionais de seguimento após o diálogo; validação visual prolongada em navegador e Android físico permanece pendente. Não é uma garantia de que todos os corredores estreitos de todas as sementes sejam navegáveis.

## 4. Memória e relacionamento

### Personalidade fixa (autoral, não sorteada)

Prático, observador, paciente, reservado quanto à própria história, independente, cuidadoso com recursos, solidário sem ser ingênuo. Humor seco, discreto, sem caricatura; evita frases grandiosas e promessas que não pode cumprir. Explora por curiosidade e experiência, não para servir o jogador. Não assume papel, traços, medos, história ou falas aleatórias do catálogo Identidade Viva. É o mesmo indivíduo em todas as sementes; só o histórico daquele mundo, contexto e vínculo mudam. Sua disposição de ajudar pode evoluir, mas a identidade de base não.

Afinidade individual persistente de -100 a +100, inicialmente 0. Não confundir com reputação global. O jogador não precisa ver um medidor numérico: expressões, tom e ofertas sinalizam a relação.

| Faixa | Estado | Comportamento |
|---|---|---|
| -100 a -50 | Desconfiança | Evita prolongar contato; não oferece presentes |
| -49 a -15 | Reservado | Conversa breve; dicas genéricas ocasionais |
| -14 a 24 | Neutro | Pode oferecer recurso comum ou dica |
| 25 a 59 | Cordial | Mais chances de ajuda; dicas específicas |
| 60 a 100 | Confiança | Ajuda diferenciada e acesso eventual a descobertas raras |

Registrar encontros, escolhas significativas, promessas cumpridas, ajuda recebida, itens já entregues e pistas reveladas. Respostas repetidas sem contexto não geram afinidade infinita. Ações respeitosas podem recuperar relações negativas sem reiniciar memória. Não punir sistematicamente a recusa educada de ajuda.

## 5. Diálogo ramificado
Catálogo narrativo e de recompensas próprios do Veterano, separado das falas procedurais dos moradores. Compartilhar somente a infraestrutura de diálogo, contexto, navegação, inventário e descobertas. Nomes sugeridos para dados: `veteranDialogues.js` e `veteranGifts.js`, a confirmar na implementação. Organizar falas por primeiro encontro, reencontro, ambiente, observação, pedido de ajuda, recusa, confiança, despedida e pista. Cada nó tem condições e efeitos explicitamente permitidos. Interface existente de NPC, estendida se necessário para apresentar 2–4 respostas, com suporte a teclado, toque e tema do jogo. Sem alertas nativos. Permitir sair da conversa sem penalidade. Pausa e movimentação seguem as regras atuais do motor.

### Entrega 0.4.8b — escolhas reutilizáveis

- Motor `js/systems/dialogueChoices.js` independente de NPCs: apresenta uma situação com 2–4 escolhas, emite uma única resolução e devolve a reação textual. Sem execução de efeitos por texto; cada consumidor controla quais efeitos são permitidos.
- Catálogo exclusivo `js/data/veteranDialogues.js`: 32 situações, 96 opções e 96 reações, total 224 trechos. Os NPCs comuns continuam a usar os diálogos anteriores.
- Seleção por semente e encontro. Na primeira conversa resolvida, uma das oito aberturas. Nos reencontros, elegibilidade por contexto real (bioma, precipitação, noite, costa, fome, sede, cansaço e vida); prioridade para situações inéditas e, dentro delas, para as necessidades/situações presentes. Ao esgotar as elegíveis, reutilizar as menos recentes.
- Modal central com texto quebrado, opções por clique/toque, setas/W/S, teclas 1–4, E/Enter/Espaço e Esc/Sair. Reação final com Continuar. As barras/atalhos de toque ficam ocultos durante essa conversa para liberar a tela; diálogos simples mantêm o formato anterior.
- `active.dialogueId` persiste a situação aberta; cancelar antes de escolher não resolve a conversa nem altera o sorteio. `dialogueHistory` guarda até 64 escolhas resolvidas, com IDs estáveis de encontro, situação e resposta. A confirmação ocorre uma vez por encontro; compatível com saves anteriores sem esses campos. A personalidade continua fixa.
- Sem alteração de afinidade numérica nem presentes nesta versão. Os identificadores de resposta e suas posturas narrativas formam a base para 0.4.8c. Não há pistas reais nem recompensas nesta rodada: ficarão vinculadas aos resolvedores em 0.4.8d.
- Testes: todos os 96 caminhos e efeitos únicos, seleção por contexto e semente, não repetição, limites de histórico, navegação por teclado, toque simulado em várias resoluções e sessão real com cancelamento, resposta, save e viagem regional. Android físico pendente.

#### Distribuição narrativa aprovada (120 situações ao final)

| Categoria | Meta final | Em 0.4.8b | Em 0.4.8c | Em 0.4.8d | Em 0.4.8f |
|---|---:|---:|---:|---:|---:|
| Primeiro encontro | 8 | 8 | 8 | 8 | 8 |
| Reencontros | 12 | 6 | 12 | 12 | 12 |
| Sobrevivência | 12 | 6 | 10 | 12 | 12 |
| Animais e biomas | 12 | 4 | 9 | 12 | 12 |
| Navegação e exploração | 10 | 3 | 6 | 9 | 10 |
| Vilas e moradores | 8 | 0 | 2 | 5 | 8 |
| Histórias pessoais e reflexões | 12 | 2 | 6 | 8 | 12 |
| Ajuda e presentes | 12 | 0 | 10 | 11 | 12 |
| Rumores e descobertas | 16 | 0 | 0 | 16 | 16 |
| Perigo e clima | 8 | 3 | 5 | 6 | 8 |
| Desconfiança e conflitos | 6 | 0 | 3 | 4 | 6 |
| Despedidas | 4 | 0 | 1 | 1 | 4 |
| **Total** | **120** | **32** | **72** | **104** | **120** |

| Rodada | Novas situações | Acumulado |
|---|---:|---:|
| 0.4.8b | 32 | 32 |
| 0.4.8c | 40 | 72 |
| 0.4.8d | 32 | 104 |
| 0.4.8f | 16 | 120 |

### Exemplo A — primeiro encontro
Veterano: “Você também se perdeu? Já faz tempo que parei de contar os dias.”

| Resposta do jogador | Afinidade sugerida | Resultado possível |
|---|---:|---|
| “Estou tentando encontrar um caminho. Você conhece a região?” | +5 | Dica ambiental; chance de água ou comida |
| “Preciso de comida. Tem algo sobrando?” | 0 | Alimento, se houver disponibilidade |
| “Tenho algumas coisas. Precisa de ajuda?” | +8 | Conversa sobre necessidades; possibilidade de troca voluntária |
| “Não preciso de você. Saia da frente.” | -12 | Encerrar sem presente |

### Exemplo B — reencontro com confiança
Veterano: “Achei que não veria você tão cedo. Descobri algo interessante.”

- “O que encontrou?” → pista, se elegível.
- “Estou precisando de ferramentas.” → possibilidade de ferramenta ou material em vez de pista.
- “Guarde para você. Vou me virar.” → recusa cordial, sem perda de afinidade.
- “Me dê tudo o que tem.” → perda moderada de confiança; possível encerramento sem recompensa.

### Exemplo C — memória contextual
Se recebeu comida antes: “Aquelas provisões ajudaram?”
- “Ajudaram bastante, obrigado.” → reconhecimento único.
- “Acabei dividindo com outra pessoa.” → comentário contextual, se houver evento verificável.
- “Não quero falar sobre isso.” → encerramento neutro.

### Exemplo D — pedido de companhia
Veterano: “Não posso ir com você. Ainda tenho algo a fazer por aqui. Talvez a gente se encontre de novo.”

Condições dos nós: afinidade, encontros anteriores, flags de história, bioma, inventário e descobertas já reveladas. Separar texto, condição e efeito em dados. Aplicar efeitos apenas após confirmar a escolha.

## 6. Recompensas e equilíbrio
Resultados possíveis: nenhum item, informação, consumíveis, materiais, ferramenta, troca voluntária ou revelação de descoberta. Presentes não são automáticos.

Probabilidades experimentais por encontro elegível (depois da decisão de diálogo):

| Relação | Sem benefício material ou pista | Item comum | Item incomum | Pista |
|---|---:|---:|---:|---:|
| Desconfiança | 100% | 0% | 0% | 0% |
| Reservado | 75% | 20% | 0% | 5% |
| Neutro | 40% | 45% | 10% | 5% |
| Cordial | 25% | 40% | 20% | 15% |
| Confiança | 15% | 30% | 25% | 30% |

As respostas podem restringir os resultados elegíveis (inclusive encerrar a conversa). Normalizar pesos entre resultados possíveis ou devolver nenhum se o conjunto estiver vazio. Itens segundo catálogo real e progressão; não inventar IDs para recursos ainda inexistentes. Respeitar inventário, capacidade e regras de empilhamento. Caso cheio, oferecer retirada posterior ou recipiente persistente, sem perder ou duplicar o item.

Pistas de alto valor: somente com confiança, progressão compatível e limite sugerido de uma descoberta excepcional a cada 25 dias de jogo. Chance inicial de 10% dentro da categoria pista, não de todos os encontros. Kits de casa, barco e equivalentes dependem de disponibilidade no catálogo e balanceamento. Preferir revelar onde encontrar o kit, em vez de concedê-lo diretamente. Não contornar pré-requisitos de construção ou navegação.

### Entrega 0.4.8c — memória, afinidade e presentes

- Mais 40 situações autorais (72 acumuladas, 216 respostas selecionáveis e 216 reações). As novas situações incluem reconhecimento de gentileza, desentendimentos, pedidos de desculpas, presentes anteriores, intervalo desde a última conversa e reencontros em outras regiões. A memória utiliza a última escolha realmente registrada; não afirma que o jogador usou ou compartilhou um item sem confirmação.
- Relação persistente de -100 a +100. Gentileza +8; respeito +4; curiosidade +3; atitude prática +2; gratidão +8; generosidade declarada +10; aceitar ajuda +5; exigência -12; hostilidade -16. Recusa educada, independência, distância e pedido respeitoso não diminuem afinidade. Não exibir medidor numérico na HUD; conferência pelo terminal `veterano status`.
- A seleção preserva o controle de repetição e prioriza situações compatíveis com o estado real. Respostas reservadas/confiança, pedidos de ajuda e comentários de reencontro entram quando seus critérios forem verdadeiros. O Veterano continua independente e com a mesma personalidade.
- Catálogo de 13 itens reais: água em cabaça, alimentos, materiais e tocha; incomuns: mel, cataplasma, unguento e ferramentas de pedra. Remédios conforme ferimento ou veneno; ferramentas somente a partir do dia 8 e Construção nível 2, sem duplicar família de ferramenta já possuída. Não concede kits de casas/embarcações, armas de alto nível ou itens que ainda não existem.
- Presente é opcional e depende da resposta, afinidade, disponibilidade, necessidades, inventário e sorteio determinístico por encontro. A tabela de probabilidades acima é usada para pedidos e aceitações; presentes espontâneos em algumas respostas positivas usam 40% da probabilidade da faixa. Pistas da tabela ficam temporariamente no resultado sem presente. Sem presente se não houver item elegível; quantidade real informada na reação. Não há capacidade total de mochila no motor atual, então limites modestos por item evitam acúmulo e exceder o contrato do save.
- Um presente no máximo a cada cinco dias de jogo; incomuns a cada dez dias. Recusa e hostilidade nunca entregam presentes. Escolha, afinidade e inventário são resolvidos juntos de forma síncrona e serializados no mesmo save. Não reaplicar escolhas/passados da 0.4.8b ao migrar: nenhum presente retroativo; afinidade começa neutra. Mantém histórico de escolhas, último contato e último presente (com IDs, dia, região, item, quantidade), contador total e dia do último incomum.
- Correção adicional: ao atravessar o vau, a apresentação do Veterano passa a usar a profundidade real de água sob os pés, tingimento da perna ou cintura, espuma, ondas e a velocidade reduzida do jogador (55% no vau; 80% na água rasa). Pontes/passarelas continuam secas e o Veterano não nada no mar.
- QA automatizado: 10 mil sorteios de presentes, 216 caminhos de diálogo, layouts compactos, integridade de save, legado, transferência regional, oferta real sem duplicação, comparação de pixels no vau da região gerada. Testes visuais prolongados e Android físico ainda pendentes.

## 7. Descobertas ativadas por conhecimento
Integração com a proposta mais geral de rumores e tesouros do Mundo Vivo: outros NPCs também poderão revelar descobertas, mas O Veterano terá um conjunto particular.

Antes da conversa, o prêmio correspondente a um rumor ainda não existe fisicamente no mundo. Após o jogador aceitar/conhecer a pista, criar um registro persistente de descoberta e materializar o conteúdo uma única vez na região escolhida. Local pode ser caverna, ruína, abrigo abandonado, margem de rio ou esconderijo.

Fluxo:
1. Selecionar modelo de descoberta elegível pela relação, bioma e progressão.
2. Resolver um ponto acessível e compatível com o conteúdo; verificar colisões, conectividade e disponibilidade.
3. Gerar uma dica coerente com o ponto realmente selecionado.
4. Ao confirmar a conversa, persistir atomicamente a pista, posição, loot e estado da recompensa.
5. Materializar imediatamente se a região estiver carregada, ou quando for carregada posteriormente.
6. Registrar coleta única e manter o estado no save.

Exemplo: “Perto da caverna, procure a parede que parece ter desabado. Deixei uma caixa protegida da chuva.” A dica poderá revelar kit de construção de casa, componentes de barco, mapa, ferramentas ou recursos raros. Só oferecer localizações que existam e sejam navegáveis. Não gerar um tesouro se o jogador recusar ouvir a pista. Se a área já foi visitada, permitir retorno sem exigir um reset do mundo. Não colocar pistas em áreas inacessíveis ou alterar construções do jogador.

Pistas melhores com afinidade: direção aproximada, marco ambiental, distância qualitativa, informação sobre riscos. Evitar entregar coordenadas exatas por padrão. Diário de descobertas opcional guarda o texto e estado, sem revelar automaticamente a localização.

### Entrega 0.4.8d — descobertas especiais e reação visual

- 32 novas situações (104 acumuladas, 312 escolhas), sendo 16 de descobertas. O convite é hipotético até haver uma pista válida. Só ocorre após aceitar/conhecer a pista; recusa não cria tesouro, e descoberta não dá presente simultâneo.
- Chance experimental de pista por resposta elegível: 0%, 5%, 5%, 15%, 30% conforme a relação após a escolha. Intervalo mínimo de oito dias entre pistas; raro: 10% das pistas com confiança, intervalo de 25 dias e progressão compatível. A reserva comum contém corda, resina, ferro, prata, quartzo ou lona. Excepcional: base de casa com Construção 3, ou kit de canoa comum com Construção 3, machado de ferro e bancada náutica disponíveis, sem canoa já fabricada. Não concede reforçada ou veleiro. Instalação continua com as validações normais.
- Resolver somente cavernas desta região no mesmo componente terrestre (incluindo vaus); validar entrada livre, caminho interior por colisão e distância dos objetos/reservas anteriores. Dica informa direção/distância aproximada desde o encontro, quadrante, tamanho e setor interno. Se falhar, não criar nada nem oferecer um prêmio inexistente. Outras classes de esconderijos ficam para ampliação futura.
- Registro global do Veterano e registro local da caverna são cruzados na validação. Chave de recompensa fechada e estável; coleta única, exige alcance, luz e linha de visão. Diário também mostra pistas de regiões arquivadas. Saves anteriores aceitos sem gerar recompensas retroativas.
- Cinco rostos em pixel art 16×16: desconfiança, reservado, neutro, cordial, confiança. Aparecem acima do Veterano por 1,5 s após fechar o diálogo resolvido, sobem e desaparecem; não aparecem ao cancelar, não são persistidos nem exibem números. Mesmo estado visual pode ser reutilizado pelos moradores na 0.4.8e.
- QA automatizado: 50 mil sorteios, 312 escolhas, limites de raridade, fluxo de caverna real, recusa, save portátil, coleta única e arquivo regional. Balanceamento em partidas longas e Android físico pendentes.

### Entrega 0.4.8e — diálogo dos moradores

- Catálogo de respostas independente do Veterano: nove contextos interativos (apresentação, urgência, clima, histórias, descobertas, conselhos, trabalho, reconciliação e conversa cotidiana) e aviso de perigo imediato. Reações específicas quando o assunto requer precisão; voz acolhedora, reservada, pragmática e bem-humorada nas conversas sociais, dados do perfil e necessidades reais influenciam a reação.
- As falas originais do motor e o desbloqueio de histórias, segredos e tesouros continuam ocorrendo ao escutar a informação, mesmo se o jogador encerrar sem responder. Perigos mantêm aviso imediato sem respostas obrigatórias. Serviços de comércio, doação, lendas e curandeiro permanecem separados, sem criar promessas de ações fictícias.
- Ao escolher pela primeira vez, a afinidade individual parte da confiança calculada pelo histórico existente; depois escolhas significativas modificam o valor assinado −100..100 (uma por morador por dia). Respeito e gentileza favorecem vínculo; grosseria reduz; despedida/cancelamento não penalizam. Personalidade modifica magnitude. A confiança afeta as relações aceito/amigo e o acesso a novas histórias, ainda exigindo dias e contatos reais. Não modifica a reputação da vila nem relações entre NPCs.
- Memória individual persistente da última resposta significativa, com retomada contextual posterior e oportunidade de desculpas, sem repetição da mesma lembrança. Cinco sinais 16×16 por 1,5 s também nos moradores; nunca persistidos. Falas longas ganham leitura paginada em telas compactas antes das escolhas.
- Save anterior conserva a regra legada até a primeira resposta significativa. Registro opcional validado por ID, tempo, valor e região; sem efeito retroativo sobre histórias ou objetos já revelados.

### Entrega 0.4.8f — fechamento do núcleo autoral

- 16 novas situações, catálogo de 120 e 360 escolhas, distribuição por categoria concluída. Conjunto de falas vistas persistente, além do histórico recente de 64 escolhas, para não repetir enquanto houver inéditas elegíveis. Migração aproveita IDs conhecidos.
- Conquista secreta “Caminhos que se Cruzam”, liberada uma vez ao responder ao Viajante, não ao spawn nem à mera proximidade. Cameo visual em sprite original de costas na seção de expedição da landing page, sem nome, descrição ou destaque como personagem jogável.
- Regressões automatizadas de diálogos, relacionamento, descoberta, presentes, navegação, vau, saves e compatibilidade. A extensão dos companheiros segue em 0.4.8g1–g5. Testes físicos em Android e balanceamento longitudinal permanecem pendentes.

## 8. Persistência e contratos sugeridos
Estrutura ilustrativa, adaptar aos esquemas existentes:

```json
{
  "veteran": {
    "schemaVersion": 1,
    "npcId": "npc_veterano_001",
    "affinity": 0,
    "encounters": 0,
    "lastEncounterDay": null,
    "nextEligibleDay": 3,
    "lastEvaluatedDay": null,
    "lastExceptionalDiscoveryDay": null,
    "memoryFlags": [],
    "resolvedInteractions": [],
    "revealedDiscoveryIds": [],
    "pendingReward": null,
    "activeEncounter": null
  },
  "discoveries": []
}
```

Cada descoberta guarda ID estável, NPC de origem, modelo, seed, região e coordenadas resolvidas, texto da pista, loot resolvido, estado (revelada/materializada/coletada), data e versão. Registro único por descoberta. Não salvar apenas uma referência ao catálogo mutável quando o prêmio já tiver sido decidido.

Identificadores de interação e recompensa idempotentes impedem duplicação por clique duplo, recarga ou reentrada. Ao carregar, reconciliar registros pendentes sem aplicar efeitos duas vezes. Se o motor não dispõe de transações reais, persistir uma operação pendente e recuperar de forma determinística. Usar seed persistente por mundo/dia/encounter para sorteios estáveis. Validar dados antigos e valores fora de faixa.

Compatibilidade com saves: inicializar campos ausentes de modo não destrutivo, preservar entidades existentes, manter migração versionada e testada, não obter presentes retroativamente. Saves novos e antigos devem usar o mesmo contrato após migração.

## 9. Cronograma proposto
| Rodada | Entrega | Critério de conclusão |
|---|---|---|
| 0.4.8a1 | Arte: cardinal, diagonal, atlas e teste de marcha | 8 direções, 4 passos + idle, escala e âncora validadas |
| 0.4.8a2 | Encontro raro, exploração livre, despedida invisível — implementado | Sem teleporte visível ou duplicação nos testes; revisão prolongada em campo pendente |
| 0.4.8b | Motor reutilizável de escolhas + 32 situações — implementado | Teclado/toque; respostas contextuais |
| 0.4.8c | Memória, afinidade, presentes e 40 novas situações — implementado | Relação persistente, cooldown, sorteio estável e resolução única |
| 0.4.8d ✔ | Expandir descobertas da 0.4.7g para o Veterano | Pistas válidas, coleta única, itens raros calibrados |
| 0.4.8e ✔ | Estender motor de respostas e sinais de relação aos moradores | Catálogos separados, sem regressão de Identidade Viva |
| 0.4.8f ✔ | Revisão, diário, conquista secreta opcional, cameo na landing | Raridade, QA, desempenho e arte aprovados |

Incluir no ROADMAP como frente do Mundo Vivo, articulada com Identidade Viva. Os caminhos, interfaces e nomes dos módulos devem ser confirmados no código da versão em uso antes de alterar o projeto. Nenhuma rodada deve remover funcionalidades já validadas.

### Landing page (easter egg)

Depois de validar arte e encontro, inserir o Veterano discretamente em uma cena ambiental da landing (por exemplo, caminhando ao fundo de uma trilha da mata, parcialmente oculto pela vegetação). Sem nome, legenda explicativa, cartão de personagem, destaque de jogável ou revelação dos presentes. Usar arte coerente com a página e respeitar versão mobile; a aparição não deve interferir no botão de jogar nem alterar a grade fechada da fauna. Preferir imagem existente com composição autorizada ou nova arte ambiental, não um screenshot fictício apresentado como captura do jogo.

## 10. Testes de aceitação
- [ ] Oito direções e animações consistentes; sem cortes, deslocamento de âncora ou suavização dos pixels.
- [ ] NPC não duplicado entre regiões, saves ou recargas.
- [ ] Saída do NPC após interação; impossibilidade de recrutamento.
- [ ] O personagem pode segui-lo durante minutos; rotas cruzam diferentes áreas conectadas, inspeção de plantas, descanso e desvios naturais.
- [ ] Girar câmera, mudar zoom ou ocultar NPC por copa não provoca desaparecimento indevido; desaparece somente fora de vista e sem acompanhamento por tempo contínuo.
- [ ] Uma única resolução por encontro, inclusive após recarga durante a conversa.
- [ ] Personalidade permanece igual entre seeds e não herda falas genéricas, mas reage a memória e ambiente.
- [ ] Landing oculta identidade sem adicionar personagem jogável, spoiler ou alterar grade de animais.
- [ ] Todas as escolhas disponíveis funcionam no desktop e mobile.
- [ ] Resposta hostil pode resultar em nenhum item; recusa educada não é punida.
- [ ] Afinidade muda apenas uma vez por evento e conserva memória.
- [ ] Recompensas respeitam inventário, catálogo e progressão.
- [ ] Sorteio não pode ser repetido ao carregar o save.
- [ ] Descoberta inexistente antes da pista; materializada uma vez depois.
- [ ] Dica corresponde à localização real e acessível.
- [ ] Coleta persiste após sair e retornar à região.
- [ ] Kits excepcionais respeitam limites de raridade.
- [ ] Saves antigos abrem sem perda de progresso.
- [ ] NPCs comuns têm comportamento inalterado.
- [ ] Simular centenas de dias com seeds variadas e medir frequência e distribuição de recompensas.
- [ ] Conquista secreta opcional “Alguém que chegou antes” dispara apenas no primeiro encontro válido.

## 11. Direção narrativa
O Veterano não é um guia infalível, nem precisa explicar sua origem. Seu conhecimento deve surgir naturalmente nas conversas. Ele pode gostar ou não do jogador, lembrar de atitudes anteriores e decidir quanto compartilhar. Seu papel é tornar os encontros memoráveis, não encurtar toda a aventura.

> Não é alguém que deixou de estar perdido. É alguém que aprendeu a viver estando perdido.


## Extensão aprovada: companheiros pessoais (0.4.8g1–g5)

Ver [COMPANHEIROS_VETERANO.md](COMPANHEIROS_VETERANO.md). Após 0.4.8e–f, implementar Eva, Dolly, Marvel e Marvin como companheiros especiais permanentes do universo narrativo, mas presentes somente durante encontros do Veterano; máximo de dois simultâneos, irmãos Marvel/Marvin indivisíveis. A composição é determinada e persistida por encontro. Saída do grupo apenas fora da vista; jamais recrutáveis ou caçáveis. Personalidades e sprites individuais.

Diálogo contextual sobre os gatos, disponível com afinidade cordial/confiança (≥25), poderá ensinar permanentemente a dica “Paciência felina”. A escolha confirmada registra conhecimento no diário/save global, sem entregar item nem gerar tesouro. Multiplicar por dois apenas a confiança por alimento efetivamente aceito por gato-do-mato selvagem, acumulando multiplicativamente com talento de Helena, sem alterar intervalos, perigo, custos, limiar de vínculo ou outras espécies. Não repetir ou empilhar o aprendizado. A especificação detalha critérios e integração; não implementado na 0.4.8f.

**0.4.8g1–g2:** Eva implementada com atlas de 36 poses, composição determinística de encontro e exploração independente com retorno, física e saída conjunta. Diálogos felinos, ameaça ativa e Paciência felina ficam em g3; robustez de travessias em g4; demais gatos em g5.

**0.4.8g3–g4:** três cenas de companheiros, 123 cenas e 369 respostas acumuladas. Eva tem menu, receptividade, reação de fuga, memória individual; Paciência felina é conhecimento global aprendido com afinidade prévia ≥25 e confirmação explícita, dobrando somente a confiança de oferta aceita pelo gato-do-mato selvagem. Grupo contorna vaus, fica no exterior durante interiores e encerra na travessia regional; salva e restaura sem duplicação. G5 implementada posteriormente (ver abaixo).


## Aprovado — Acampamento portátil (0.4.8h1–h2)

Referência do criador: barraca verde-oliva elevada, com cobertura e abertura frontal, transportada na mochila. Arte em pixel art no mesmo estilo do jogo, proporções aproximadas 3×3 tiles visuais (confirmar com sprite de 48×64 do Veterano), estrutura dos pés e acesso frontal separados da cobertura no y-sort. Capacidade narrativa: Veterano + até dois gatos. Não precisa de novo interior carregável na primeira implementação: entradas animadas, posições reservadas no interior e oclusão coerente. Nunca deixar pés atravessarem a lona ou sobrepor o jogador.

- Estados: explorar, buscar clareira, montar, acampar, recolher, retornar à exploração. Chuva forte/sustentada ou anoitecer inicia busca; chuva breve pode ser tratada por abrigo natural. Mantenha margem de tempo antes de anoitecer e decisão com histerese para não montar/desmontar por variações curtas.
- Escolher solo seco estável, fora de maré/cheia, caminhos estreitos, troncos, rochas, estruturas, ameaças e corpos; acesso frontal alcançável para todos. Validar toda implantação antes de ativar, com busca limitada. Se não houver clareira, continua buscando abrigo natural e não cria a barraca dentro de objetos.
- Gatos entram/saem autonomamente conforme clima, proximidade e personalidade; Eva brinca no entorno seguro; Dolly descansa e observa; Marvel busca o dono; Marvin recua de estranhos. Irmãos continuam juntos, até dois simultâneos. Em clima adverso preferem abrigo, sem teleporte visível.
- Noite seca pode gerar uma única fogueira temporária em posição externa livre, separada da lona e da cobertura, respeitando vegetação/vento e condições do jogo. Reusar arte, luz e clima existentes, sem fornecer combustível, loot, construção, XP ou benefício permanente ao jogador. Apagar ao chover ou desmontar; nunca deixar fogo abandonado.
- O Veterano pode conversar na entrada/fora, sem transformar o acampamento em moradia fixa ou pet recrutável. Eventual hospitalidade ao jogador fica fora do primeiro escopo.
- Único acampamento ativo por encontro, integrado à presença global; não sumir se observado. Guardar posição, orientação, estado de montagem, ocupantes e fogueira quando aplicável; na saída regional, fim do encontro ou desmontagem, limpar apenas objetos temporários próprios (sem atingir fogueiras do jogador). Saves anteriores sem camp válidos.
- Testar noite, chuva breve/forte, ameaça, maré, colisão, dois gatos, ausência de clareira, saída do campo de visão, recarga, transição regional, renderização desktop/mobile. H1 implementada em modo experimental; autonomia e persistência na h2. Ao partir, desmonta, guarda toda a barraca e a leva consigo; não deixa estrutura fixa nem fogueira.

**Entrega 0.4.8g5:** Dolly, Marvel e Marvin têm atlas individuais e comportamentos distintos. Até dois gatos por encontro; irmãos juntos ou ausentes. As duas cenas adicionais elevam o catálogo a 125 cenas e 375 escolhas. Marvin não aceita carinho; Dolly descansa mais; Marvel procura proximidade. O acampamento portátil fica para h1–h2, com montagem e desmontagem temporárias.


**0.4.8h1 — barraca com artes aprovadas:** atlas 96×104, aberta/fechada, mesma âncora, duas camadas no y-sort; corpo temporário, busca limitada por clareira, acesso e três posições internas reservadas. Terminal: `veterano chamar`, `veterano acampar`, `veterano fechar`, `veterano abrir`, `veterano recolher`. H2 permanece responsável pela montagem automática por clima, entrada física dos gatos/Veterano, fogueira, desmontagem autônoma e persistência. Teste isolado e teste de sessão aprovados; testes dos gatos adultos também aprovados. A suíte global parou em arquivo ausente na distribuição original (tests/estuary.test.mjs).


**0.4.8h2 — acampamento autônomo:** inicia busca a partir das 18h, durante noite, chuva forte ou chuva sustentada por 8 s reais de simulação; tenta clareira em busca limitada, aproxima-se antes de montar, espera preparação, conduz cada integrante pela abertura até posição interna sem teleporte. Oculta ocupantes dentro da lona, fecha a porta e permanece até amanhecer/tempo seco por 10 s. Fogo visual opcional em noite seca e vento moderado, em ponto livre afastado da lona e vegetação; usa arte e luz existentes, sem combustível, carvão, calor de gameplay, loot ou objeto persistente do jogador. Chuva apaga imediatamente. Na partida, abre, conduz gatos e Veterano para fora, recolhe após pausa. Ameaças/inundação/obstrução abortam montagem e liberam grupo à IA existente. Save opcional registra fase, posição, progresso por integrante, abertura e fogo; restauração valida limites e ocupação, legado sem camp permanece válido. Transição regional encerra encontro sem resíduo. Testes de sessão: noite com Marvel/Marvin, entrada sem teleporte, fogo em clareira controlada, chuva, save/restore, saída ao amanhecer, transição regional e recusa de save inválido. Testes dos quatro gatos e região passaram. QA visual no Android físico permanece pendente. Próxima: 0.4.9a.
