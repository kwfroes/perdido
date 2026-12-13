# Mundo Vivo — análise das dez histórias emergentes
Data: 13/12/2026 | Base: 0.4.9e | Status: avaliação de desenho e código; não implementado.

Origem: pacote "Perdido — 10 histórias emergentes", dez propostas, inventário de mecânicas, arquitetura e matriz de implementação. O pacote se baseava na 0.4.8h2 (commit 458820a); a revisão usa a 0.4.9e local, incluindo as correções de estabilidade do prólogo e dos vitais. A revisão confronta as propostas com os módulos executáveis da base 0.4.9e. Não são dez quests nem dez funcionalidades prontas. A composição narrativa é nova; as situações devem surgir da simulação e ser opcionais.

## Decisão geral

**Revisão de direção (13/12/2026):** acontecimentos de bastidores podem ser ficcionais ou simulados de forma abstrata, sem exigir que o motor encene cada ato. As especificações executáveis revisadas estão em [HISTORIAS_EMERGENTES_V2.md](HISTORIAS_EMERGENTES_V2.md) e prevalecem sobre as restrições mais estritas desta auditoria original. Mantêm-se as lacunas técnicas, a conservação de recursos e a necessidade de não contradizer fatos visíveis.

Aprovar as dez **como conceitos**, com escopos diferentes e condicionantes abaixo. As histórias 3 e 5 são as mais próximas do motor atual; 1 é um piloto de persistência e acordos; 2 é ótima após a estabilização da economia; 4, 6, 7, 8, 9, 10 exigem extensões específicas. Nenhuma deve ser vinculada a nomes fixos, perfis específicos, seed obrigatória ou presença garantida de determinados profissionais. Usar papel, disponibilidade, características de Identidade Viva e relações reais, sem reatribuir o perfil de um NPC existente.

## Matriz de viabilidade

| # | Situação | Base real | Falha/lacuna | Parecer |
|---|---|---|---|---|
| 1 | A linha da vara antes da chuva | Desgaste, reparo, fibra, corda, pescador e carga | Reparo atual gratuito e automático; promessa necessita origem rastreável | Piloto médio, depois de 9f/g |
| 2 | Quem bebe, quem espera | Estoque, roteamento por escassez, trocas, ajuda e migração | A crise já é frequente; a troca de água no próprio limiar não é permitida | Condicional ao balanceamento 9f |
| 3 | O caminho que a onça fechou | Percepção local, ameaça, aviso, fuga, fauna e patrulha | Não há bloqueio coletivo de caminho nem aviso iniciado pelo jogador | Alta viabilidade; primeiro piloto leve |
| 4 | A reserva da curandeira | Insumos, estoque medicinal, troca, veneno e cataplasma | Entrega reservada não existe; cuidado não pode congelar veneno ou reiniciar efeito | Média; transação específica |
| 5 | Um lugar na conversa depois da fartura | Excedente, encontros, refeição de conviventes, migração | Convite ao jogador e sua presença não existem | Alta; contrapeso positivo à crise |
| 6 | A argila de duas bocas | Argila, cataplasma, trabalho, kit/sprite de talha | Artesão sem coleta de argila na rotina; talha pública e reserva inexistentes | Média/alta; projeto comunitário |
| 7 | O rastro que não era caça | Felino, predação, caça abstrata, fontes renováveis | Carne NPC não corresponde a presa física; descanso precisa valer no LOD | Média; separar ecologia de produção |
| 8 | A passarela da maré alta | Marés, passarelas, proteção de habitat, ostras e crustáceos | NPC não colhe ostras/uçá nem ganha trajeto por passarela | Alta complexidade; recortar |
| 9 | Ferro com limite | Caverna, mineração, forno, píer | Madeira reconhecida em estoque/troca, sem cadeia produtiva NPC; ferro ausente; obra paga pelo jogador | Mais complexa; última |
| 10 | Quem espera na trovoada | Vínculo, espera, chamada, clima, abrigo em casa, travessia | Beiral comunitário, alimentação pela vila e retomada de modo não existem | Média; evento raro, opcional |

## Auditoria por história

### 1 — A linha da vara antes da chuva
- Evidência: npcWork.js define vara em fishing_spot, desgaste de lotes e reparo abaixo de 12 (ou 24 para hábito preventivo com estoque confortável), até condição 85. repairWork restaura ferramentas sem consumir material; abstractWork também repara durante chuva. O dano não significa que uma linha arrebentou: só afirmar desgaste, salvo fato de quebra registrado.
- villageTrade.js aceita fibra/corda; npcLegends.js já troca file_peixe diretamente de carga do pescador acima de limiar de alimento; deliver converte peixe em food genérico, sem origem por espécie. Promessa não pode sacar um peixe do estoque de comida indiferenciado.
- Implementar reparo material localizado, bloqueando o caminho de reparo gratuito **apenas para a vara envolvida** no modo ativo e abstrato. Preservar reparos comuns e evitar pescador permanentemente bloqueado. Material é consumido uma vez, na etapa correta, não por cada frame. Acordo reserva um lote de peixe futuro rastreável (mesma unidade de produção), não cria peixe, não retém a carga indefinidamente; libera à despensa ao expirar ou se houver urgência, podendo adiar/perdoar. Pagamento usa file_peixe existente (cru, requer preparo); não inventar item nem punição por recusa. Não implementar roubo se não houver interação física real.
- Aceitação: reparo autônomo/com doação/com ajuda, alimento que não conserta vara, expiração, pescador indisponível/migrante, recarga durante entrega e chuva em ambas simulações.

### 2 — Quem bebe, quem espera
- Evidência: workTask já alterna agricultor/morador entre farm e water_source; pescador troca apenas turno dock quando falta água. npcCommunity conhece estoque por observação recente; pantryReservations concede intenções conforme necessidade, não é reserva material permanente. Sob chuva/sono, decisões são limitadas; a QA 9e mostrou carência mesmo sem chuva.
- Gatilho sugerido usa água < max(3, residentes×2), mas tradeQuote exige saldo após retirada >= max(4, residentes×2). Logo a troca de água **não pode** ocorrer enquanto esse gatilho persistir. Mantê-la bloqueada (ou permitir após recuperação), não furar reserva para criar drama.
- Política temporária, consultiva, com limite absoluto e prioridade de emergência, abrigo, segurança, sono e folga. Não obrigar pescador a deixar todo turno de pesca; não prometer chuva encher despensa. A vila resolve por conta própria. Ajustar indicadores após 9f para ser evento raro, não crise recorrente.
- Aceitação: fonte finita, sem criar água, papéis ausentes, recuperação/escassez, chuva, migração, troca bloqueada e retorno distante.

### 3 — O caminho que a onça fechou
- Evidência: npcCommunity propaga threat direto a NPCs presentes próximos e cria reportedThreat temporário (até 16 minutos de jogo); agentMind serializa espécie/kind, coordenadas, validade; npcDialogue expõe perigo. bigCats.canObserveCat permite observar, mas diário não comprova testemunha NPC.
- Não tratar rótulos ambush/serpent/bigcat como espécies persistidas; usar identificadores do animal real (ex. onca, jiboia), posição aproximada, região, horário e fonte verificável. O "fechamento" inicial deve ser interrupção/evitação local de trabalho, não barreira física ou decreto global. Guardião não combate nem escolta. Ameaça expira, sem posição atualizada magicamente. Confirmar observação do jogador apenas por percepção independente; relato ouvido não vira testemunho visual.
- Aceitação: animal presente/ausente, linha de visão, aviso confirmado e não confirmado, recarga após expiração, perigo concorrente e região descarregada; sem ferimento NPC inventado.

### 4 — A reserva da curandeira
- Evidência: npcWork produz cataplasma por 2 ervas + 1 argila, carga seguida de entrega; npcLegends exige estoque > reserva 1 para troca. hydration rejeita aplicação sobre tratamento em andamento e Vitals.applyPoultice aplica duração existente; 9e corrigiu duração durante descanso. O veneno do jogador é uma mecânica ficcional, não cuidado médico real.
- Adicionar ação nova com validação em execução (estoque, profissional, proximidade, veneno > 0, poultice == 0, segurança) e consumo de exatamente uma unidade somente se aplicação bem-sucedida. Não permitir comprar a última unidade por troca comum, curar instantaneamente, transformar lenda em antídoto ou prometer reposição sem produção. Espera não garante sobrevivência: vitais continuam; oferecer saída, sem obrigar o jogador a esperar. Usar disponibilidade real do papel, não somente população.
- Aceitação: uso em curso, estoque mudou no menu, recusa, aplica uma vez, chuva, recarga, profissional sai, sem insumos; atendimento nunca ocorre distante.

### 5 — Um lugar na conversa depois da fartura
- Evidência: villageSociety calcula excedente com min(food,water) >= população×1,7 e poucos casos críticos; chegada potencial após 3 dias de excedente e prosperidade >=70, sujeita à capacidade/revisão. npcCommunity cria _invite bilateral NPC–NPC com afinidade >=18 e cancela por chuva/urgência; refeição familiar depende de mesma casa e tarefa family, não de convite público; _familyMeal tem persistência.
- Novo convite externo com validade absoluta, sem usar _invite como se o jogador fosse NPC, sem bloquear os dois moradores nem inventar refeição coletiva. Sentar pode ser inicialmente presença no espaço real; aceitar apenas se encontro efetivamente ocorrer. Refeições de moradores permanecem com consumo próprio; nenhuma comida gratuita ao jogador. Migração é possibilidade da sociedade, não prêmio por aceitar.
- Aceitação: aceitar, recusar sem penalidade, atraso, ausência, risco, despensa cai, convite cancelado, vários NPCs, carregamento no meio e sem duplicar refeição.

### 6 — A argila de duas bocas
- Evidência: clay_bank capacidade 4, renovação por tempo, curandeiro desvia se faltar argila; artesão não faz talha ou coleta argila de rotina. kit_talha custa 6; cataplasma custa 1 argila por unidade; npcLegends troca argila mantendo 2 de reserva; donate não aceita argila hoje.
- Definir 2 argilas como reserva proposta para duas unidades medicinais, dependentes de quatro ervas, não custo de uma cataplasma. Adicionar projeto/recipiente comunitário com ID próprio, posição segura, capacidade e saldo de água reais; transferir água da fonte/despensa, nunca criar água/capacidade efetiva gratuitamente. Interface e colisão não devem confundir com propriedade do jogador, duplicar talha ou permitir desmontagem/saque grátis. Água já baixa não melhora por construir recipiente sozinho. Reservar e consumir somente quantidades disponíveis; todas as trocas e produção devem respeitar reserva ou política explícita de urgência. Em chuva, produção externa pausada; fabricação distante deve ter custo e fase validadas.
- Aceitação: projeto interrompido/abandonado, restituição só do material ainda reservado, cura e obra disputando argila, estoque no teto, desfecho sem água criada, save e LOD.

### 7 — O rastro que não era caça
- Evidência: hunting_area é contador finito de produção de carne (capacidade 5), independente do indivíduo caçado; artesão reutiliza esse local como fiber, um job separado. Fauna/ecology registram predação e renovações reais; a presença de território próximo pode fundamentar um rastro narrativo de bastidores, registrado como tal; não é necessário renderizar uma pegada ou encenar o encontro.
- Gatilho pode usar felino presente/percebido ou indício narrativo coerente com fauna e território, registrado no episódio. A carne de um lote de caça produzida pelo motor pode receber origem narrativa de caça bem-sucedida sem associar o evento a um animal físico específico. Descanso limita hunting_area para carne, não fibra por engano. Redirecionar caçador para alternativa caminável compatível, respeitar mesma regra em workTask e abstractWork; permitir suspensão por necessidade crítica. A fonte abstrata renova naturalmente; não prometer retorno de veado físico ou aumento de população por descanso sem acoplamento ecológico novo. Se jogador caça, só afirmar quebra/testemunho quando área, espécie, ação e presença forem verificáveis.
- Aceitação: sem felino não dispara; renovação da fonte e fauna medidas separadamente; descanso expira longe, fome vence, não repete história 3 simultaneamente.

### 8 — A passarela da maré alta
- Evidência: tides.js tem ciclo 720 minutos; harbor valida habitat, terreno, ancoragem e kit; manguezal tem ostras e tocas/crustáceos. O motor de NPC usa npcTerrain e tarefas abstratas; não há coleta NPC de ostras/uçá, navegação nova sobre passarela, nem cadeia de madeira comunitária de obra.
- Primeiro recorte: conflito sobre acesso do **jogador**; pescador pode esperar/retomar ocupação atual, não coletar espécies que não estão em GOODS. Testar viabilidade geométrica de ambos os traçados com validadores reais, kits e saída segura em todas as marés. O trajeto curto sobre habitat é rejeitado pelo jogo, não alternativa construível. Uma passarela parcial não vira acesso seguro da vila por flag; só confirmar benefício NPC quando navegação real for implementada e testada. Sem aumento artificial da despensa por 'coleta' que não ocorreu. Doar ostras/uçá preparados também exige ampliar DONATIONS (hoje só quatro alimentos assados).
- Aceitação: ausência de habitat/cais, maré alta/baixa e recarga, parcial, proteção, sem item gratuito, navegação e estoque inalterados na versão recortada.

### 9 — Ferro com limite
- Evidência: kit_pier custa 20 madeira + 6 corda + 2 barra_ferro, exige bancada e machado de ferro/platina; forno usa 2 minerio_ferro + 1 carvão por barra, 60 min de jogo cada. Portanto duas unidades de minério não bastam para duas barras: são quatro minérios e dois carvões. Confirmar disponibilidade de ferramentas e carvão. Madeira possui suporte parcial (restoreVillageWork e troca de artesão), mas não JOB/produção de madeira; ferro não é bem da vila.
- Começar acordo usando estoque do jogador, ou criar estoque e contribuição explícitos posteriormente. Não entregar barras à vila e exigir que o jogador pague as mesmas barras outra vez na receita; escolher um único fluxo de custeio transacional. Obra só existe se colocada com regras do harbor. Contador deve usar baseline da caverna identificada no momento do acordo e atos ocorridos depois; deltas antigos ou minério de outra origem não provam violação. Voltar com pedra/metal não prova quantidade extraída; só diálogo voluntário ou entrega observada, sem onisciência e sem recompensa por dano. Não tornar caverna, morcegos, minério ou projeto garantidos; sem NPC minerador.
- Aceitação: caverna ausente, quatro minérios/duas barras, falta de carvão/machado, origem anterior ao acordo, excedente não revelado, recarga de forno, entrega e obra sem duplicação ou custo duplo.

### 10 — Quem espera na trovoada
- Evidência: companions.js exige trust >=80, até dois companheiros, comandos follow/wait/call e restrições de distância/terra/abrigo; companionTravel usa shelter com identificador de casa, posição e restauração; animal em shelter não aceita comandos comuns. LOD ignora companheiro regional. Veterano e seus gatos possuem outra IA (veteranCamp): não confundir os sistemas.
- Beiral de casa NPC é âncora nova, não interior do jogador. Validar cobertura térmica real, rota, colisor, capacidade, retorno de wait/follow com âncora original / segura; não prometer invulnerabilidade. Alimento/água da vila para animal não existe: se adicionado, transação com reserva e necessidade, sem confundir alimento humano com alimentação familiar. Previsão usa weatherAt e trégua inicial/condições de precipitação fria, sem anunciar temporal inexistente. Não alterar confiança por narrativa fictícia. Se ausência/viagem interromper, liberar abrigo e preservar regras de companionTravel; sem duplicar ou abandonar animal.
- Aceitação: chamar fora de alcance e após abrigo, medo, reserva baixa, espera/seguir, save, troca de região, naufrágio, beiral inválido, sem companheiro ou temporal; preservar Veterano e linhagem independente.

## Fundação comum — antes das histórias

- Reusar sociedade, identidade, memória, eventos/resolvedores de diálogo e vínculos; não criar uma segunda IA de NPC. Ver npcStories.js, npcDialogue.js, npcResponses.js, dialogueChoices.js, npcIdentity.js, agentMind.js e villageSociety.js. O perfil fornece predisposições, não causa nem prova de evento.
- Catálogo JSON declarativo versionado (10 modelos iniciais), IDs estáveis; regras e efeitos tipados/com allowlist no motor, sem executar código do JSON. Separar estado da situação, fatos observáveis, acordos, ações, testemunhas e apresentação. Uma situação em destaque por vila; outras necessidades continuam. Situações leves não exigem o sistema completo de promessa.
- Chave por região+vila+tipo+serial; IDs de NPCs estáveis (não nome ou índice); guardar prazos em minutos absolutos de jogo; limite de históricos/eco/cooldown e ações idempotentes. Acordo se resolve/expira mesmo se ator migra, vila muda ou jogador ignora. Evitar eventos repetidos por cruzar limiar: histerese, episódio novo e cooldown. Memória só do que ocorreu, testemunha direta/relato distintos; relato não dá radar.
- Toda ação revalida estado atual, reserva, presença, inventário e capacidade; sem débito parcial, dupla recompensa ou replay de diálogo. Reservas não retiram estoque duas vezes. Preservar invariantes de escassez, produção, carga, comida, água e tempo. Não transformar doações nem eventos em gerador de reputação.
- Prioridades invariantes: segurança/urgência fisiológica, clima/abrigo, descanso/folga e rotinas do motor prevalecem sobre história; escolha do jogador não é comando hierárquico. Se o gatilho deixa de existir, adaptar ou encerrar sem punição, não manter fato falso.
- Save: snapshots de vila em agentState (food/water/work/society) são ponto de extensão; validar tipo/versão/IDs, fase e prazos, saldo/projetos existentes, transação concluída e tamanho na camada de restauração e exportação. Dados ausentes = nenhuma situação retroativa; inválidos = arquivar com segurança, sem criar/conceder/cobrar bens. Não mudar formato sem necessidade; testar importação antiga, exportação, recarga em cada fase e múltiplas regiões. Preservar estado de campanha já existente. LOD deve consumir recursos equivalentes, concluir/pausar/expirar, sem inventar presença, coleta especializada ou conversa.
- O diário, se houver, registra fatos passados, nunca objetivos compulsórios. Sem setas, marcador obrigatório, botão aceitar missão ou penalidade por ignorar; mundo segue vivendo. Falas culturalmente respeitosas, sem estereótipos, sem inventar ritos/práticas reais.
- Atribuir personalidades como pesos de escolha e reações apenas onde o personagem realmente tem dados e opções viáveis; não refazer o catálogo de 1.000 perfis nem alterar seus IDs.

## Integração em rodadas (sem alterar versões já reservadas)

| Rodada | Escopo | Portão de entrada |
|---|---|---|
| 0.4.9f | Estabilizar economia, medir demanda/capacidade/reservas, paridade de LOD | QA 9e; nenhuma história ativa |
| 0.4.9g/h | QA integrada e físico/PWA conforme ROADMAP | Economia validada; preservar cronograma |
| HE-0 | Infra comum: situação, fatos, cooldown, save, resolvedor, catálogo declarativo | 9f/g/h aprovadas |
| HE-1 | #3 e #5: perigo e pertencimento | HE-0; validar cena mínima e testemunhas |
| HE-2 | #1 piloto de acordo e #2 escassez | Conservação material e garantia de não repetição; métricas de 9f aprovadas |
| HE-3 | #4 e #10: cuidado e companhia | Prioridades, tratamento, abrigo/viagem |
| HE-4 | #6 e #7: projeto e descanso | Estoques, reservas, LOD/renovação |
| HE-5 | #8 e #9: obras costeiras e mineração | Navegação/obra, custeio e habitat validados |

HE-* são IDs de planejamento, não versões liberadas; encaixe e numeração oficial em 0.5.x ou subrodada aprovada separadamente, sem substituir as expansões já planejadas. Preferir habilitar situações individualmente por configuração de teste antes de habilitar catálogo inteiro. Priorizar #3 como teste de baixo risco; #1 continua sendo o piloto completo de promessa, em vez de tornar a fundação dependente logo de reparar todo o sistema econômico.

## Critério de aprovação por rodada
Testes determinísticos partindo de estados reais reproduzíveis, todos os desfechos (inclusive sem jogador), ausência de gatilho, papéis/recursos faltantes, cooldown e interferências (fome, sede, chuva, perigo, sono, migração); estoque/inventário reconciliados antes/depois; saves legados e roundtrip em cada fase; ativo vs distante; perfis distintos; teste visual do que o jogador vê e do que NPC pode saber; regressões existentes. Não declarar história jogável apenas porque os módulos base passam seus testes.

## Verificação desta revisão
Executados com sucesso nove testes existentes: npcWork, villageSociety, npcCommunity, npcLegends, npcSocial, companions, tides, ecology e saveValidation. Confirmam a cobertura atual dos módulos, não a execução das histórias propostas. Nenhuma alteração de código, versão, sprites, save ou mecânica nesta entrega; somente três arquivos de documentação.
