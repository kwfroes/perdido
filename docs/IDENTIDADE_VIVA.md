# Mundo Vivo — Identidade Viva 1.0.0
## Análise e plano de integração | 12/12/2026

Base inspecionada: patch cumulativo Perdido 0.4.6c4f, com ROADMAP indicando c4g como próxima rodada; catálogo entregue Identidade Viva 1.0.0 (1000 perfis em cinco lotes, aproximadamente 3 MB descompactados). O patch não é o repositório integral: npcIdentity.js, agentMind.js, perception.js, npcSocial.js, villageTrade.js e a implementação de agentsToJSON/restauro não estão presentes, embora importados. Nenhum teste de integração do motor foi executado. Todas as propostas abaixo são planejadas.

## Diagnóstico por campo

| Campo | Ponto real de integração | Decisão |
|---|---|---|
| id, schema_version | populateVillage, identidade por seed, agentsToJSON | Novo perfilId opcional e versão do catálogo; não substituir id de entidade |
| nome, gênero | populateVillage já define name, sex f/m por povo e papel | Reaproveitar em mundos novos; preservar nomes existentes nos antigos; mapear masculino/feminino |
| idade | Não há consumidor confirmado | Exibir opcionalmente; sem envelhecimento automático |
| aparência | sheet povo_sex, NPC_BODY 40×64, healer_gear | Manter sprites/âncoras atuais; mapear apenas recursos existentes; aparência restante reservada |
| velocidade | npcPace, easedNpcPace e npcSchedule (ativo e distante) | Usar fator moderado 0,90–1,10, neutro em 50; preservar categorias e urgência |
| visão/audição | HUMAN_SENSES em npcStep; percepção de jogador/fauna, SoundField | Derivar configuração única por NPC, clamp inicial 0,8–1,2; condições sensoriais já refletidas, sem penalidade extra |
| força, agilidade, resistência, destreza, vitalidade | necessidades, cargo, trabalho, fuga existentes | Exigem integração específica; não modificar carga máxima, vida ou velocidade indiscriminadamente |
| raciocínio, memória, atenção, aprendizagem, autocontrole | agentMind e memória referenciada | Reservar até inspeção integral e definição de consumidores |
| personalidade | identity.traits e mind.traits: diligence, curiosity, caution, patience, sociability | Adaptar disciplina, curiosidade, cautela derivada de coragem, paciência, sociabilidade para escala 0–1 após confirmar defaults; demais somente quando consumidores existirem |
| temperamento | diálogo e contexto existentes | Inicialmente narrativo; humor dinâmico novo com persistência limitada |
| traços especiais | catálogo de efeitos propostos | Nenhum ativo automaticamente; lista branca por sistema e testes |
| condições sensoriais | visão/audição base | Informação descritiva; sem duplicar modificadores ou novos sprites |
| profissões | ROLES, PROFILES, WEEK, DAY_T, FEM_SHARE | Adaptar IDs; manter papel da vila como autoridade |
| habilidades | workSeconds, workJob, canProduce, produce, npcLegends | Adaptar eficiência de trabalho primeiro; não usar Skills do jogador como estado NPC |
| medos | ameaça percebida, reportedDanger, shelter, choose | Novo modificador contextual; jamais desativar fuga obrigatória |
| hábitos | dayTasks, weekShift, tarefas de rotina | Horário/atividade opcional dentro de janelas seguras; sem quebrar turnos ou compromissos |
| preferências | diálogo, rotina, doação/escambo | Narrativas inicialmente; IDs de itens reais exigem adaptação |
| motivações | choose, planejamento | Futuro: bônus de pontuação com limites e disponibilidade |
| comunicação | identity.voice, npcDialogue, selectPlayerDialogue/selectSocialDialogue | Adaptar estilos somente após conhecer enumeração de vozes; manter antirrepetição |
| história | biographyProfile, biographyOf, identity facts e storyStage | Não sobrescrever arcos de cinco etapas existentes; inserir falas adicionais progressivas |
| segredos | confiança/reputação, diálogos, lendas | Novo estado de revelação; alvos nulos não geram missão/recompensa |

### Profissões: contrato de adaptação

| Catálogo | Papel motor | Status |
|---|---|---|
| agricultor, pescador, cacador, artesao, curandeiro | mesmos IDs | Correspondência direta |
| guarda | guardiao | Alias |
| lider_comunitario | lider | Alias |
| sem profissão (lista vazia) | morador | Fallback |
| coletor, comerciante, explorador, cozinheiro, aprendiz | nenhum papel dedicado | Reservar; atividades similares não equivalem a cargos |

A vila deve continuar sendo construída com os papéis atuais, por povo. ensureVillageHealers pode promover um NPC depois da criação; nunca trocar o perfil por causa da promoção. Identidade, origem profissional e ocupação atual são campos distintos. Não bloquear líderes/guardiões/curandeiros por falta de candidatos: aplicar fallback legado, registrar diagnóstico, nunca reutilizar ID. Preservar FEM_SHARE, sprites, casas e população. Para mundos antigos, não mudar nome ou papel mesmo se a compatibilidade catalogada não for ideal.

### Traços
- Primeiros candidatos: passos discretos/pesados, somente após confirmar emissão de som NPC e quem a consome; atualmente se confirmou escuta do NPC, não a emissão.
- Instinto protetor/mediador/vingativo/conciliador/fofoqueiro/discreto: comunidade, memória, convites, relações e diálogos; exigem adaptadores.
- Sono leve/pesado: hoje percepção ignora NPC oculto; exige despertar com estímulo interno/externo.
- Caseiro/explorador: respeitar A* limitado à ilha; não permitir atravessar água ou regiões automaticamente.
- Afinidade animal/protetor natureza: confirmar suporte da fauna a NPC, não transferir vínculo do jogador.
- Calor/frio: confirmar necessidades térmicas NPC; sistema thermal por si só não prova suporte.
- Contador de histórias: diálogo adicional condicionado à voz e à relação.
- Colecionador/acumulador/inventivo/oportunista/supersticioso: regras novas de coleta/estoque/decisão, sem interferir na economia enquanto não testadas.
- Atributos extremos geram rótulos derivados, sem traços redundantes.

## Carregamento e alocação

1. Preparar catálogo antes da construção síncrona de Session/NpcMixin: loader atual usa fetch assíncrono e structuredClone; não inserir await em populateVillage sem redesenhar boot. Pré-carregar índice + lotes necessários na etapa de loading; fallback legado se indisponível.
2. Criar índice compacto por gênero e profissão, evitando procurar todos os lotes ao gerar cada vila; ordem determinística por world key, região, vila e slot. Reservar IDs em registro global do mundo/atlas; sorteio estável não garante unicidade sozinho. Persistir mapa entidade→perfil; evitar dependência da ordem de visita ao gerar, ou preservar alocação já registrada quando a ordem divergir.
3. Cache dos lotes, dados imutáveis em runtime; copiar apenas estado mutável. Testar offline, URL relativa à PWA, SW e transição de versão. Nunca baixar o catálogo a cada interação.
4. Separar feature flags por fase; uma falha de catálogo não pode impedir abrir save, nem causar troca silenciosa de perfil.

## Persistência

- Manter id existente (v.isle:slot), fingerprint, seed, world code, origem/role, casas, vínculos, eventos, recent, storyStage/storyDay, mind, social, work e demais dados existentes.
- Novo campo opcional profileId + profileCatalogVersion; estado dinâmico em campos próprios versionados; não salvar todo JSON.
- O registro global usa chave regional + id local. Nunca reutilizar perfil para outro NPC, inclusive falecido/partido, no mesmo mundo. Se exceder 1000, fallback legado, nunca duplicar.
- Saves anteriores: manter modo legado por padrão; migração explícita e idempotente opcional, com backup, preservando nome, voz, fatos, arco narrativo e relações. Não converter gerador nem alterar fingerprint. Não migrar 200×200.
- Saves novos: manter ID já reservado mesmo em falha temporária de catálogo; estado legado provisório até recuperação. Versão desconhecida: fallback sem sobrescrever reserva. Campos inválidos/duplicados: validação delimitada e recuperação conforme política vigente.
- Confirmar serialização real de agentsToJSON, restauro, atlas regional, saveValidation e limites antes de alterar SAVE_VERSION; não basta aceitar campos no validador.
- Segredos revelados: guardar IDs válidos, com limite de 3 por NPC. Alvo resolvido por região/entidade/receita real; nulo permite apenas narrativa segura. Confiança 0–100 deve ser traduzida ao sistema existente, não confundida com reputação da vila.

## Cronograma — subetapas IV (sem substituir c4g ou 0.5.x)

| Rodada | Escopo | Estimativa | Critério de aceite |
|---|---|---|---|
| IV-0 | Auditoria do repo integral, contratos de identidade/save, baseline, ajustes do catálogo e testes | 1 rodada | Testes antigos passam; matriz completa; nomes/aliases e IDs válidos |
| IV-1 | Loader, índice, PWA, registro global, feature flag, persistência e fallback | 1–2 rodadas | ID estável após salvar/reabrir/visitar regiões; zero duplicatas; offline |
| IV-2 | Atributos, adapter mind/identity, percepção e ritmo contextual | 1–2 rodadas | Neutro preserva baseline; ameaça obrigatória, A*, proporções e ambos os modos de agenda intactos |
| IV-3 | Profissões existentes, habilidades e hábitos | 1–2 rodadas | Curandeiros e líderes preservados; estoque conservado; sem produção duplicada; rotina alcançável |
| IV-4 | Temperamento/humor, voz, relações, traços sociais | 2 rodadas | Continuidade de arco; limites de memória; sem repetição indevida |
| IV-5 | Histórias, confiança, segredos e resolução segura de alvo | 1–2 rodadas | Nenhuma missão sem alvo; revelação única; save/restauro íntegros |
| IV-6 | Balanceamento, Android/PWA, 3×3, desempenho e regressão geral | 1–2 rodadas | Testes de carga e duração; sem regressões; rollback por flag |

Congelar atribuição de versões oficiais até terminar c4g e verificar o ROADMAP integral atual. Estimativa de 8–12 rodadas de desenvolvimento, não dias garantidos.

## Regressão e aceite transversal

- Testes puros: mapa de aliases, escala e clamps, indisponibilidade, 1000 IDs, dois mundos independentes, regiões visitadas em ordens diferentes, colisões de ID, promoção de curandeiro, seed determinística, save antigo/novo/corrompido, retorno de região, troca de versão offline.
- Ativo/distante: agenda mantém npcPace na mesma base; medir não atravessar obstáculos, não teletransportar, não correr na rotina. Preservar histerese de ativação e cache A*.
- Percepção: ampliar consulta espacial junto do raio máximo quando necessário; manter LOS, noite, chuva, override específico de serpente, touch, alerta comunitário, áudio e furtividade.
- Trabalho: manter WORK_LIMIT=3, fontes finitas, ferramentas, consumo atômico, despensa e reservas; limitar mudanças ao tempo de execução inicialmente.
- Diálogos/lendas: preservar ensino, preparo assistido, escambo, reputação, contexto, arcos e falas recentes; validar em browserless e navegador.
- Desempenho: medir baseline e novo em mesma seed, mesma cena e dispositivo; sem novos fetches por frame, sem O(N²) global, sem carregar nove regiões; medir tamanho de save e memória/cache.
- Mobile: Android real, modo offline, paisagem, toque e controles desktop; sem alterações de UI nesta rodada de documentação.

## Pendências de qualidade do catálogo antes de ativar

Os resumos são combinatórios, não mil biografias literárias independentes. Revisar repetição narrativa, gramática, diversidade por povo e compatibilidade cultural sem estereótipos. O schema aceita aparência abstrata sem mapeamento de assets. Revisar hábitos contraditórios e distribuição de traços raros; todos os efeitos têm status planejado. Conferir IDs e valores de cada efeito por lista branca, nunca executar código vindo do JSON. O pacote é independente; não sobrescrever os arquivos de motor.


## Integração no motor — 0.4.7a–b

- Catálogo original de 1.000 perfis validado contra o schema 1.0.0, empacotado como módulo JS estático (aprox. 2 MB sem compressão). Carregado uma vez no boot, pelo mecanismo normal de cache de código do PWA. Não depende de API externa. Sem catálogo, o motor continua; partidas novas sem catálogo começam em modo legado. A validação física offline no Android permanece pendente.
- Registro global opcional `npcProfiles`: versão e mapa região|ID de entidade → ID de perfil. Reserva também NPCs que partiram, limita a 4096 chaves (máximo 1000 IDs únicos); o sentinela legacy indica ausência de candidato. Não reatribui perfil após promoção ou viagem. Não persiste cópia de atributos, nem altera fingerprint. Saves antigos e 200×200 continuam legados; não existe migração automática. Versões desconhecidas preservam registros sem ativar efeitos.
- Nomes e sprites continuam os do povo e da geração original; nomes literários do catálogo são referência autoral, ainda não substituem nomes em jogo. Candidatos são escolhidos por gênero e papel compatível, com fallback quando esgotados; há apenas 5 perfis femininos de liderança e 14 masculinos. Profissões sem papel correspondente estão reservadas.
- IV-2 inicial: velocidade ±10% fora de fuga, visão/audição ±15%, cinco tendências mentais ±0,10 (limitadas de 0 a 1). O valor neutro 50 preserva a base; os sentidos de contato, LOS, prioridades de perigo e regras físicas continuam intactos. Consulta espacial aumenta apenas com visão aprimorada. Não cria penalidades térmicas, deficiências ou traços não implementados. Memória, histórias, identidade narrativa e condições sensoriais do catálogo ainda não recebem efeitos próprios.
- IV-4 a IV-6 detalhadas nas seções posteriores; Android físico, cloud e migração explícita permanecem pendentes.



## 0.4.7c — IV-3: ofícios, habilidades e hábitos (integração inicial)

- A profissão do motor permanece a autoridade: nenhum cargo novo, promoção automática, exclusão de líder ou curandeiro. A habilidade catalogada correspondente à tarefa (nível 0–5) modula o tempo de produção em até ±15% e o desgaste inteiro de ferramenta (10–14 pontos por lote, base 12). Sem habilidade catalogada, o efeito é neutro; não equivale a nível zero.
- Mapeamentos: agricultura → roça; pesca → pesca; caça/rastreamento → caça; coleta → fibra, água e argila; herbologia/coleta → ervas; preparo_remedios/cura → cataplasma; artesanato → corda. Nenhum efeito sobre combate, habilidade do jogador, preço ou receitas. A abstração por hora usa o mesmo fator com arredondamento determinístico por agente, tarefa e hora; preserva a frequência de abastecimento urgente de água, capacidade das fontes, desgaste, insumos, capacidade de carga e limite de três lotes. Segue sendo uma aproximação, não uma reprodução quadro a quadro. Não há crédito de produção acumulado em novos campos de save.
- Hábitos efetivos: acordar_cedo/caminhar_amanhecer antecipam o primeiro horário de vigília em 15 minutos; dormir_tarde adia o sono noturno em 20 minutos; descansar_tarde desloca o repouso opcional de dias não laborais em 15 minutos. Cuidar_plantas favorece passear na roça; contemplar_por_do_sol favorece locais junto à água; atividades_solitarias/explorar_arredores podem transformar uma visita da folga em passeio, exceto quando visitar_amigos está presente. Preferência de ambiente litoral/campo seleciona pontos existentes para passeios. Organizar_ferramentas antecipa manutenção preventiva apenas sem escassez. Esses efeitos indicam tendências, não garantem encontro com fauna, observação do amanhecer ou evento narrativo.
- Agenda continua determinística, com os mesmos tipos de tarefa, dias de trabalho e descanso, horários de refeições, casas e regras de rota. O sistema ativo mantém prioridade de necessidades, clima e perigo.
- Demais hábitos (canto, coleções, fogueira, histórias, refeições sociais específicas etc.), preferências, habilidades não associadas a ofícios e profissões sem suporte permanecem dados reservados para futuras rodadas. Não inventamos efeitos que o motor não suporta.
- Saves com identidade carregam os efeitos automaticamente por perfil imutável; saves legados mantêm comportamento original. Sem nova estrutura de persistência.


## 0.4.7d — IV-4: personalidade social

- O estilo catalogado seleciona uma das quatro vozes já escritas (acolhedora, reservada, prática, bem-humorada). Verbosidade só ordena alternativas igualmente elegíveis; não corta frases, não ignora condições e não muda o arco biográfico original. Os NPCs sem catálogo continuam com a voz antiga.
- Humor contextual: necessidades altas suprimem a categoria humor; temperamentos alegres/entusiasmados e calmos admitem humor, enquanto temperamentos mais reservados tendem a diálogos sóbrios. Ajuda recebida recentemente é um contexto de gratidão derivado de um evento real. Perigo, urgências e atividades críticas continuam prioritários.
- Empatia, cooperação e desconfiança modulam ganho de afinidade (3–7 por conversa; 2–6 por ajuda real, base 5/4). Preferências de companhia influenciam seleção entre parceiros disponíveis; generosidade e cooperação dão preferência moderada na seleção de ajudantes válidos. Nada cria vínculo sem encontro ou ajuda concluída, nem gera hostilidade automática.
- Confiança individual (0–100): função de contatos válidos, dias distintos e tendências de lealdade/desconfiança. Não altera reputação da vila nem os marcos antigos de amizade. Sem novo contador de humor ou confiança no save.

## 0.4.7e — IV-5: histórias e segredos pessoais

- Os 1.000 marcos e vínculos catalogados são apresentados em primeira pessoa, sem revelar os nomes literários substitutos. O arco antigo de até cinco capítulos tem prioridade; a nova história vem depois (ou quando não existe arco). Requer jogador aceito, contato fresco e confiança >=45. Um relato novo por dia.
- 466 segredos pessoais, promessas, conflitos antigos e experiências de identidade/apelido foram convertidos para primeira pessoa; requerem vínculo de amizade e o limiar individual de confiança. Não alteram o nome de jogo. Cada segredo revelado fica registrado pelo ID, sem repetição. 452 segredos dependentes de contexto não verificável (rota, ponto, fauna, receita, tesouro, lenda etc.) continuam reservados: todos os alvos originais são nulos. Nada cria recompensa, missão, coordenada ou aprendizagem fictícia.
- Persistência opcional `identity.catalogStory`: ID do perfil, histórico revelado, último dia e lista de até três segredos. Validação exige IDs únicos, prefixo correspondente ao perfil, vínculo com registro região|NPC e dia coerente com a gravação da região. Sem mudança de SAVE_VERSION. Dados antigos intactos. Mesmo com catálogo temporariamente ausente, o estado narrativo permanece preservado.

## 0.4.7f — IV-6: revisão automatizada

- Teste de estresse de registro/narrativas: nove regiões lógicas, 900 moradores sintéticos, 601 atribuições compatíveis e 299 fallbacks por esgotamento de combinações; nenhuma duplicação. Registro 18.348 bytes, narrativas de teste 151.831 bytes (JSON sem compressão, não tamanho total de save). Restauração com catálogo ausente e posterior reativação sem perda de progresso.
- Sessão integrada testa história/segredo, exportação portátil, restauração, repetição bloqueada, arquivo da região e rejeição de IDs/datas inconsistentes. Testes de regressão incluem economia, segurança, rotas, flora/fauna, geração e cache PWA.
- Pendências explícitas: Android físico, desempenho em dispositivo real, um ciclo de teste prolongado de gameplay e resolução de segredos dependentes de alvos válidos; migração explícita de saves legados e integração cloud permanecem no roadmap. Não se declara encerrada a validação de campo.

## 0.4.7g — descobertas condicionadas ao conhecimento

- Primeiro resolvedor de gameplay para os 44 segredos do tipo `tesouro_enterrado` (evento `iniciar_busca`). Confiança e vínculos continuam obrigatórios; a pista substitui a confidência somente quando uma caverna existente contém uma posição alcançável. A busca cardinal verifica o espaço dos pés e a colisão física em pequenos passos, inclui os objetos atuais e reserva distâncias entre esconderijos. Sem alvo válido, o segredo permanece não revelado. Nenhuma alteração no gerador ou fingerprint.
- O NPC indica tamanho da caverna, direção e distância aproximada em tiles (apresentados como passos) em relação à vila, e setor interior. O diário (Inventário → Hab. → Pistas) registra a fala resumida, região e nome; não abre nuvens automaticamente nem marca a posição exata. A descoberta pode acontecer numa caverna já explorada.
- O esconderijo usa o sprite existente de trouxa, sem brilho da trouxa de morte. Só é materializado ao entrar na caverna depois da pista; exige proximidade, luz e linha de visão para recolher. Conteúdo moderado e determinístico (materiais já existentes, sem itens lendários ou diamantes); XP de exploração uma única vez. Não reaparece.
- `caves.discoveries` opcional (ID, caverna, posição, fonte, pista, claimed); pertence à região. O arquivo regional e a exportação portátil conservam os registros e o diário consulta também regiões arquivadas. Validador rejeita pontos/IDs duplicados, limites inválidos e registros sem segredo revelado e perfil da região. Sem mudança de versão do formato.
- Plano incremental: (1) tesouros em cavernas — implementação inicial; (2) objetos perdidos com entrega ao dono, esconderijos terrestres, ruínas e abrigos; (3) rotas e pontos de interesse com validação de acessibilidade; (4) sinais de fauna rara e encontros contextuais; (5) receitas, remédios e lendas com aprendizagem real e integração às condições de cada ofício. Cada resolvedor precisa de critério de acesso, informação persistente e prevenção de duplicidade. Os 408 outros segredos dependentes de alvo permanecem reservados. Não criar animais, rotas ou receitas genéricas apenas para preencher falas. As 466 confidências pessoais anteriores continuam disponíveis.
- Testar em dispositivo físico a clareza das pistas e o balanceamento das recompensas; não alterar a sequência 0.5.x sem revisão do cronograma.
