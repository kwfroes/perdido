# Roadmap / Cronograma — PERDIDO

Documentos de referência (nesta pasta):
- `EXPERIENCIA_INICIAL.md` — prólogo, chegada costeira e trégua climática.
- `VETERANO.md` — NPC autoral raro, exploração autônoma, diálogos, presentes e descobertas.
- `COMPANHEIROS_VETERANO.md` — Eva, Dolly, Marvel e Marvin: arte, comportamento, grupos, proteção e aprendizado felino.
- `FERRAMENTAS_E_TIERS.md` — árvore de ferramentas, materiais e mineração (com as decisões tomadas).
- `MUNDO_VILAS_CAVERNAS.md` — continentes, ilhas de vila, vilas autônomas, cavernas, casa do jogador e missões (com as decisões tomadas).
- `GERADOR_V2.md` — gerador de mundo.
- `POVOS_E_CASAS.md` — povos, NPCs, casas e prompts de arte.
- `MISSOES.json` (vale sobre `MISSOES_resumo.csv`) — missões e falas da 6C.
- `PERDIDO_Rotinas_NPCs_6B.docx` e `PERDIDO_Relatorio_Correcoes_6B_A3.docx` — especificação da 6B e relatório de correções (guardar nesta pasta).
- Este é o **único** roadmap do projeto (a versão antiga `ROADMAP atualizado.md` foi removida).

## Estado atual (13/12/2026)
**Relógio:** 1 dia de jogo = 12 minutos reais (1 h de jogo = 30 s; 1 semana = 84 min; 30 dias = 6 h). Rotinas, produção, cultivo e viagens usam minutos de jogo.
**Versão atual:** `0.5.0h3` (2026-12-13).
**Etapa ativa:** 0.4.6c4g (refinamentos funcionais) e 0.4.7a–g (Identidade Viva IV-0–IV-6, revisão técnica e descobertas). 0.4.8a1–f (núcleo do Veterano, escolhas dos moradores, memória, afinidade, presentes, descobertas, sinais e cameo) implementadas. 0.4.8g1–g5 (quatro gatos, IA, interação, aprendizado felino, travessias e persistência) implementadas. 0.4.8h1–h2 (acampamento portátil) implementadas. 0.4.9a–c (prólogo e adaptação) implementadas e aprovadas na QA automatizada; 0.4.9d (auditoria de regressões náuticas, saves e estuário) e 0.4.9e (QA de estabilidade e testes de estresse) implementadas; 0.4.9f (calibração econômica) e 0.4.9g (QA integrada de 9 regiões, ameaças e companheiros) concluídas em ambiente automatizado; 0.4.9h física pendente; 0.4.9i–i4 (despertar animado, refinamento cinematográfico, controlador de poses, descanso à sombra e correção visual do manguezal) implementadas e aprovadas em QA automatizada; validação física e balanceamento em campo seguem pendentes; validar pistas em campo, ampliar os resolvedores, Android físico, balanceamento prolongado e fechamento de IV-6 seguem pendentes para homologação. 0.5.0a1–a6 implementadas: V6, plano continental/regional, V7 com biomas predominantes e adaptação de comunidades; V8 amplia lagos interiores e comunitários. 0.5.0b implementada: travessia continental a pé em V7/V8, persistência de embarcações e companheiros; QA automatizada aprovada. 0.5.0c implementada: gerador V9, rios ampliados, vegetação e habitats de água doce; QA automatizada. 0.5.0d implementada: capivaras semiaquáticas em V9; 0.5.0d1 implementada: carta natal V8/V9; 0.5.0d2–d3 implementadas: ciclo de vida piloto das capivaras, mortalidade unificada e saciedade por presa em V8/V9; 0.5.0d4 implementada: revisão artística das capivaras e vegetação aquática, observação de plantas sem alterar habitats ou saves; 0.5.0e implementada: jacaré-de-papo-amarelo em V9, emboscada, ciclo de vida e sprites direcionais das duas espécies; 0.5.0f implementada: sucuri-verde semiaquática com constrição de fauna, sprites direcionais, defesa sinalizada e ciclo de vida; 0.5.0f1 implementada: controlador de locomoção compartilhado e recuperação da folha direcional da jiboia; 0.5.0g implementada: três pescadores de água doce, pesca natural compartilhada, ciclo de vida e sprites próprios; 0.5.0h1 implementada: ciclo de vida de nove mamíferos, capacidade, migração, juvenis e QA em quatro regiões V9; 0.5.0h2 implementada: ciclo de vida de seis répteis/anfíbios, postura persistente, ninhos vinculados e metamorfose sem duplicação; 0.5.0h3 implementada: aves residentes, crustáceos, escorpião, migração sazonal e estoques de pesca/solo; preservação dos bancos e colônias; 0.5.0h4 seguinte.

**Narrativa:** briefing [DIRECAO_DIALOGOS_NPCS.md](DIRECAO_DIALOGOS_NPCS.md), produção em lotes; integração contextual na revisão 0.4.6c e missões/curandeiro nas fases já previstas.

**Padrão artístico permanente:** usar sprites originais aprovados do Perdido como referência para novas folhas de fauna/flora, estruturas, terrenos e ícones. Validar no tamanho nativo, transparência, perspectiva, âncoras e contratos de animação antes de integrar. Scripts de protótipo não devem substituir arte aprovada.

**Hotfix mapa (0.4.4e):** layout adaptável, legenda completa e coordenadas de clique alinhadas ao mapa desenhado. Testes automatizados em seis resoluções, GPS, atlas e zoom aprovados. Sem alterar o cronograma.

**Hotfix Android1 (0.4.4e):** confirmados 404 no sprite náutico e na associação Digital Asset Links. Recursos reapresentados e recuperação de imagens validada em testes; publicado pelo autor; associação Digital Asset Links verificada no endereço público. Confirmação da abertura e tela cheia no APK físico pendente. Ver [ANDROID_APK.md](ANDROID_APK.md).

**Landing pública (0.4.4h):** concluída a modernização para apresentar o jogo ao público do Instagram, com imagens reais, biomas, fauna, personagens, acesso direto e distinção entre o conteúdo atual e futuro. Manter a página atualizada conforme as próximas etapas; validação visual em navegador e celular físico pendente. Sem alterar o cronograma.

**Perfis dos personagens (0.4.4i):** [PERSONAGENS.md](PERSONAGENS.md). Novos jogos usam os perfis aprovados; saves existentes preservam atributos e experiência. A 0.4.5 implementa os equipamentos; ver [EQUIPAMENTOS_EXPLORACAO.md](EQUIPAMENTOS_EXPLORACAO.md).

**Cronograma vigente do projeto Mundo Vivo:** ver a sequência detalhada em [MUNDO_VIVO.md](MUNDO_VIVO.md). Decisões de 10/12/2026: 0.3.2b furtividade (agachar e rastejar); 0.3.3 cognição e planejamento; 0.3.4 fauna avançada, captura de aves e abelhas defensivas (uruçu preservada); 0.3.4c prévia dos personagens; 0.3.5a sociedade dos NPCs e sprites furtivos de Mateus; 0.3.5b mão ativa (equipar itens e ações contextuais) + atlas direcional do cachorro-do-mato; 0.3.5c refinamento da mão ativa (pegada e orientação); 0.3.5d cachorro-do-mato e familiarização + atlas direcional do gato-do-mato; 0.3.5e correções técnicas de F3, zoom e comandos móveis; 0.3.5f zoom e interface em planos independentes (1x–3x garantidos); 0.3.5g interface e controles (F4/? ajuda, M mapa, Consumíveis e roda sem zoom); 0.3.5h trabalho e inventários dos moradores; 0.3.5i cooperação e comunicação; 0.3.5j sociedade e economia das vilas; 0.3.5k companheiros autônomos com exploração e retorno livres, comandos, persistência e gestos adicionais; 0.3.6a fundação multirregional e cartografia; 0.3.6b ecossistema, simulação distante e perfis de biomas; 0.3.7 otimização; 0.4.0 expansão em grade 3×3 de regiões 400×400 (original no centro), 0.4.x biomas como manguezal e gelo. A expansão é criada/carregada sob demanda, com progressão e persistência regional; não é um único mapa todo em memória. Arte furtiva em quatro rodadas-alvo (Nawa, Cauã, Helena e Mateus), em paralelo à IA: [PROMPTS_FURTIVIDADE.md](PROMPTS_FURTIVIDADE.md).

**Próxima etapa anterior (referência):** 6B-B (clima nas rotinas, ferramentas e carga nos moradores, casas das vilas por dentro, despensa — especificação em `PERDIDO_Rotinas_NPCs_6B.docx`); a Interface 2 (minimapa com GPS e clique do mouse) já está pronta.

| Área | Situação |
|---|---|
| Mundo | ✔ Ilha por semente (200 e 400), rios, lagos, vaus, ilhotas, estações, clima, dia e noite |
| Sobrevivência | ✔ Vida, fome, energia, resistência; morte com trouxa; comida crua e assada |
| Ferramentas e metais | ✔ Pedra → ferro → prata/ouro → platina; desgaste; bancada; adaga |
| Fogo | ✔ Fogueira, forno, fogão de barro, carvão, fundição, sal |
| Canoa | ✔ Achada e nova; desgaste, conserto, quebra no mar (tábua), destroços |
| Cavernas | ✔ 6 por mundo (400x400), escuridão, tocha, lanterna, cristais, morcegos |
| Casa | ✔ Abrigo, cama, rede, baú, bancada, fogão; 3 estilos (taipa, oca, palafita) com interior; terreno limpo; interior com perspectiva (0.1.5 por código; **0.2.1: arte nova** de piso, lateral e rodapé nos 3 povos, térreo; o andar de cima ainda usa o piso antigo) |
| Progressão | ✔ XP (9 habilidades), Diário, qualidades fixadas dormindo |
| Lendas | ✔ 6 lendas (simples, curada com sal, ritual com poção); adaga obrigatória; carne |
| Caça e pesca | ✔ Lanças, arco e flechas, vara, anzol, minhoca, arpão |
| Roça | ✔ Enxada, pá, mandioca, milho, rega, roça abandonada; mato volta no chão parado |
| Água | ✔ Natação (perna, cintura, nado), fundo perigoso, cor por profundidade, correnteza dos rios, cheia |
| Interface | ✔ Menu, escolha de personagem, landing, logo, app instalável (service worker), celular |
| Casas nível 2–4 | ✔ Nível 2 (2 cômodos) e 3 (andar de cima) da casa do jogador; ruínas pelo mapa; nível 4 trancado até a 6C |
| Moradores (6B-A) | ✔ Identidade, lugares, rotas, semana com folgas, agenda como intenção, posição física, ativação 30/45 tiles, conversa |
| NPCs e vilas | ⏳ 12 folhas prontas e convertidas (caminhada e trabalho, homem e mulher, 3 povos: `assets/npcs/`); faltam crianças, idosos, líder, bebê, acessórios e ferramentas (`POVOS_E_CASAS.md`); a vila em si é a 6B |
| Ilhas de vila | ✔ 2 a 4 por mundo 400x400, tamanhos variados, com lagoa e lugar de vila; vilas dos 3 povos (casas pelo tamanho, casa do líder); ilha virgem pode ganhar vila; continente fica para depois |
| Caatinga | ✔ (0.2.0 + 0.2.1) Zonas de bioma por **semente** (gerador v3; 22% dos mundos sem Caatinga; costa e rios ficam verdes; ilha pequena nunca), chão seco/chuva, 29 plantas com troca por estação, **lajedos com toca e pedras com fresta**, 5 bichos (saruê, tatu-bola, calango; **cascavel e escorpião** com aviso, parte deles na boca da toca), calor, colheitas que dão água, **ninho de calango** (ovos enterrados, só na chuva), **tocas no chão**, **caveira de boi → capacete**. Falta: argila rachada, caça aos bichos perigosos, bichos entrando nos abrigos, continente (mesmo campo), açudes (ver pendências) |
| Hidratação e veneno | ✔ (0.1.6) Hidratação (beber rio, lago, cheia, talha, cabaça; mar piora), veneno (cura com tempo, descanso e comida; esforço mata; cataplasma de erva + argila dobra) |
| Missões | ⏳ Textos e regras em `docs/MISSOES.json`; entram na 6C |


### Persistência e retirada gradual do JSON (decisão de 11/12/2026)
- [x] **0.3.8a** — IndexedDB local com commit atômico por espaço, migração única dos três espaços, cópia anterior válida e aviso de recuperação. Mantém formato v1, fingerprints, importação/exportação legadas; testar migração em Android/PWA antes da próxima rodada.
- [x] **0.3.8b** — formato portátil `.perdido` binário versionado, gzip e AES-GCM autenticado; único formato de exportação pelo menu. Importação JSON apenas como legado, com aviso e conversão por nova exportação; preservar os fingerprints do terreno e dos agentes. Chave pública embutida no cliente: dificulta edição casual e detecta corrupção, não é anti-cheat confiável. Validação Android real pendente.
- [x] **0.3.8c** — endurecer validação (limites de tamanho, entidades, inventário, atlas e integridade), conversor legado sem ocupar espaço e comandos de diagnóstico no modo desenvolvedor. Testes de ida/volta, arquivos antigos e novos e rollback isolado; validação em navegador/Android real pendente.
- [x] **0.3.8d** — polimento de cartografia: nuvens pixel art opacas com massa, luz e sombra; textura contínua e cache por região; sem alterar exploração, gerador ou saves.
- [x] **0.4.0** — importação exclusivamente .perdido; conversor de recuperação JSON temporário até validar a migração em Android real. Travessia cardinal por mar com canoa construída e remo, requisitos de casco e vitais, carregamento progressivo, checkpoint de origem, validação de chegada, commit e rollback.
- [ ] **0.4.x** — balanceamento e testes físicos Android: FPS, memória, quota de nove regiões, travessia offline e retomada PWA; transporte seguro de pets; recursos, clima, fauna e terrenos de manguezal e gelo por versões de geração; retirar conversor após validar migração física.

## Cronograma consolidado — expansão 0.4.x (11/12/2026)

Este quadro consolida as propostas anteriores, sem descartar as funcionalidades. Marcos históricos abaixo continuam como registro. As especificações detalhadas estão em [MUNDO_VIVO.md](MUNDO_VIVO.md).

| Versão | Marco | Estado |
|---|---|---|
| 0.4.0 | Expansão 3×3, travessia transacional e saves | ✔ |
| 0.4.1a | Refinamento das travessias, navegação, chegada e retorno | ✔ |
| 0.4.1b | Tipos de mar, profundidade, cores e ondas; zonas determinísticas incluindo mar calmo, aberto, revolto e tempestuoso | ✔ |
| 0.4.1c | Ventos, correnteza marítima, deriva, desgaste e exaustão; integração com clima e habilidade de navegação | ✔ |
| 0.4.2a | Canoa reforçada, sprites, fabricação e melhorias com madeira nobre de árvore gigante e ferro; maior autonomia e resistência; bancada próxima a água navegável para fabricação/melhoria | ✔ |
| 0.4.2b | Embarque, transporte e desembarque de companheiros (1 na reforçada, gato OU cachorro), sprites a bordo, save sem duplicação, recuperação de naufrágio e acesso autônomo a casas/abrigos | ✔ |
| 0.4.2c | Píer de madeira e estaleiro costeiro (construção, atracação e lançamento); embarcação à vela com cabina acessível (abrigo móvel), 2 companheiros com acesso autônomo à cabina, compartimento de carga, propulsão pelo vento, menor esforço/desgaste e maior autonomia | ✔ |
| 0.4.2d | Balanceamento das embarcações, rotas e riscos marítimos, incluindo mar revolto | ✔ |
| 0.4.3a | Geração procedural, terreno, transições, água salobra e vegetação | ✔ |
| 0.4.3b | Marés, lama, movimentação, colisões e comportamento dos pets | ✔ |
| 0.4.3c | Caranguejo-uçá, sprites, tocas, percepção e captura | ✔ |
| 0.4.3d | Guaiamum, aratu, ostras, pesca e renovação ecológica | ✔ |
| 0.4.3e | Palafitas adaptadas, passarelas, navegação em canais, encalhe e armazenamento de canoas | ✔ |
| 0.4.3f | Balanceamento de canais, previsão de maré, proteção de plataformas/habitats, fuga de pets e QA | ✔ |
| 0.4.4a | Geração do bioma frio: campos, costa fria, altitude, neve e geada | ✔ |
| 0.4.4b | Araucárias, pinhões, vegetação, recursos e sprites | ✔ |
| 0.4.4c | Equilíbrio térmico global, hipotermia, hipertermia, neve, abrigo e aquecimento | ✔ |
| 0.4.4d | Gralha-azul e truta-arco-íris (introduzida); sprites e interações | ✔ |
| 0.4.4e | Veado-campeiro, grupos, fuga e caça | ✔ |
| 0.4.4e-arte1 | Revisão artística de gralha-azul e veado-campeiro (macho/fêmea), preservando atlas, escala e contrato | ✔ |
| 0.4.4e-arte2 | Revisão de uçá, guaiamum e aratu + tela inicial com progresso real, dicas e animação de fauna | ✔ |
| 0.4.4e-arte3 | Revisão de tainha, robalo e truta; mensagem de carregamento centralizada e somente percentual | ✔ |
| 0.4.4e-arte4 | Revisão de 14 sprites da flora do manguezal e bioma frio | ✔ |
| 0.4.4e-arte5 | Canoa reforçada, veleiro, cabine, vela, píer, passarela e estaleiro | ✔ |
| 0.4.4e-arte6 | Terrenos do manguezal e bioma frio, bancos de ostras | ✔ |
| 0.4.4e-arte7 | 14 ícones de inventário e cinco medalhas do Diário | ✔ |
| 0.4.4f | Graxaim-do-campo, forrageamento e caça | ✔ |
| 0.4.4g | Pinguim-de-magalhães, costa fria e migração sazonal | ✔ |
| 0.4.4h | Balanceamento e QA do bioma frio: temperatura, ecologia, períodos de atividade, movimento independente e telemetria de comportamento | ✔ |
| 0.4.4i | Identidade dos personagens: qualidades balanceadas, três habilidades iniciais, quatro talentos naturais, seleção e landing pública | ✔ |
| 0.4.5 | Progressão por equipamentos e exploração regional, proteção térmica e instrumentos | Concluída |
| 0.4.5a | Experiência inicial: HUD identificada, primeiras metas opcionais, menu simplificado, código do mundo discreto e identificação de entidades sem repetição | Concluída |
| 0.4.6a | Jiboia: locomoção serpentina, constrição, emboscada e saciedade | Concluída |
| 0.4.6b | Onça-pintada e onça-preta: variantes de Panthera onca e suçuarana (Puma concolor), IA compartilhada de grandes felinos, predação, território, percepção e observação | Concluída |
| 0.4.6c1 | Modelo de identidade dos NPCs: personalidade, voz, vínculos, história, memória e identidade determinística/persistente | Concluída |
| 0.4.6c2 | Diálogos contextuais, integração dos lotes de falas por perfil, relação e situação; continuidade e prevenção de repetição | Concluída |
| 0.4.6c3 | Diário de Fauna: três curiosidades por espécie em encontros distintos; conquistas e primeira revisão comportamental guiada pela pesquisa | Concluída |
| 0.4.6c4a | Proporção dos seis corpos NPC, âncoras e sombras | Implementada |
| 0.4.6c4b | Velocidade contextual, personalidade, carga, cansaço e desaceleração | Implementada |
| 0.4.6c4c | Curandeiro, seis variantes visuais modulares, rotina e abastecimento | Implementada |
| 0.4.6c4d | Dez lendas e efeitos; carne específica da garça | Implementada |
| 0.4.6c4e | Ensino com líderes, condições, reputação, escambo inicial | Implementada |
| 0.4.6c4f | Preparo assistido, autonomia após o primeiro, rituais, persistência | Implementada |
| 0.4.6c4g | Mais escambo e falas condicionais, atendimento autônomo, balanceamento, desempenho, Android/PWA, memória, quota e migração | Funcional: escambo, argila, assistência e diálogo; validação física e conteúdo restante pendentes |
| IV-0–IV-6 | Identidade Viva: catálogo de 1.000 perfis, integração incremental após auditoria; ver [IDENTIDADE_VIVA.md](IDENTIDADE_VIVA.md) | IV-0–IV-5 implementados incrementalmente; IV-6 técnica, campo pendente; não substitui a sequência 0.5.x |
| 0.5.0a | Ilhas gigantes, arquipélagos e continentes; regiões predominantemente de mangue por semente, comunidades adaptadas em parte delas e distribuição de professores de lendas | a1–a6 implementadas |
| 0.5.0b | Continuidade geográfica e travessia terrestre entre regiões | Implementada em V7/V8; QA automatizada |
| 0.5.0c | Rios maiores, vegetação aquática e habitats de água doce | Implementada em V9; grandes lagos mantidos; QA automatizada |
| 0.5.0d | Capivaras, grupos e fuga por água | Implementada em V9 |
| 0.5.0d1 | Cartografia inicial V8/V9: ilha natal e faixa marítima visíveis; demais ilhas e regiões sob neblina | Implementada; carta independente de exploração e pontos de interesse |
| 0.5.0d2 | Ciclo de vida — infraestrutura compartilhada e piloto das capivaras: nascimento, migração, crescimento e persistência | Implementada; QA automatizada, piloto V9 |
| 0.5.0d3 | Mortalidade unificada (caça e predação), renovação e saciedade por presa | Implementada; QA automatizada, demais espécies com reposição provisória |
| 0.5.0d4 | Revisão artística da fauna piloto e das plantas aquáticas; identificação sem colheita | Implementada; QA automatizada e inspeção visual |
| 0.5.0e | Jacarés, emboscada terrestre e aquática; revisão direcional de capivaras e jacarés | Implementada; QA automatizada, balanceamento em campo pendente |
| 0.5.0f | Sucuris, locomoção serpentina semiaquática e predação | Implementada; QA automatizada, balanceamento em campo pendente |
| 0.5.0f1 | Locomoção compartilhada das serpentes e inclusão explícita da folha de oito direções da jiboia | Implementada; QA automatizada |
| 0.5.0g | Lontra, martim-pescador-verde e biguatinga; cadeia alimentar aquática | Implementada; QA automatizada |
| 0.5.0h | Revisão final de toda a fauna e ecossistemas após inclusão das espécies: IA, colisão, percepção, habitat, caça, fuga, grupos, reprodução/renovação e balanceamento | Em andamento (h1 validada; h2–h5 pendentes) |
| 0.5.0i | Relevo real em três níveis, V10, com integração progressiva da hidrologia, navegação e gameplay | Planejada, após 0.5.0h |

### Política de geradores e subrodadas 0.5.0a (13/12/2026)

- **Janela móvel de dois geradores ativos:** atual e imediatamente anterior. V9 é o padrão de novos mundos; V8 recebe regressão de compatibilidade. V1–V7 ficam congelados, sem novos recursos, manutenção ou QA específica como requisito de entrega. Permanecem disponíveis enquanto não forem obstáculo; não remover saves nem converter automaticamente. V8/V9 são os geradores ativos. Quando V10 entrar, V8 passa a legado. A mesma política vale para versões seguintes.
- [x] **0.5.0a1** — V6, ilha central, arquipélagos com ilhas adicionais e regiões de ilha gigante. Geração determinística de 400×400; 200×200 permanece sem expansão. V5 intacto.
- [x] **0.5.0a2** — plano regional derivado da raiz, massa continental conectada entre duas regiões externas e fronteiras secas simétricas, mantendo corredores marítimos compartilhados; mapa gerado por região, sem revelar as demais. Travessias marítimas e saves verificadas. Ver [QA_0.5.0a2.md](QA_0.5.0a2.md).
- [x] **0.5.0a3** — V7: biomas predominantes por ilha e região, com manguezal de planície, caatinga, mata e frio; lagos/vaus doces e faixa continental de mata preservados. Ver [QA_0.5.0a3.md](QA_0.5.0a3.md).
- [x] **0.5.0a4** — comunidades V7 adaptadas ao bioma real da ilha; ritmo de produção, reservas de chuva/degelo, locais de atividade e acesso seco às casas, tradição local e ensino alternativo, apoio do líder quando curandeiro indisponível. Sem alterar mapa, casas ou roster. Ver [QA_0.5.0a4.md](QA_0.5.0a4.md). Reutilizar os seis acessórios de curandeiro; produzir ações especializadas faltantes na 0.5.2.
- [x] **0.5.0a5** — economia V7: cisternas sazonais por número de casas, fontes produtivas ampliadas, trabalho essencial e ajuda emergencial do líder em vilas pequenas. Limite de 10 moradores conservado; avaliar 14 após QA de campo e água doce; 24 somente após testes de desempenho e habitação. Ver [QA_0.5.0a5.md](QA_0.5.0a5.md).
- [x] **0.5.0a6** — lagos naturais maiores e lagoas comunitárias V8, hidrologia, acessos e saves validados; V7 intacto. Ver [QA_0.5.0a6.md](QA_0.5.0a6.md). Fauna aquática e travessia terrestre permanecem em suas etapas.
- [x] **0.5.0b** — travessia a pé na costura continental seca V7/V8, chegada segura, companheiros, cancelamento e rollback, embarcação estacionada e persistência regional. Ver [QA_0.5.0b.md](QA_0.5.0b.md). Sem mudar geradores ou formato de save.
- [x] **0.5.0c** — V9: rios com leitos ampliados conforme drenagem, vaus preservados, vegetação ribeirinha/flutuante em manchas e máscara de habitats (margem, raso, fundo, vau, corredeira, frio, vegetação), sem novas colisões ou fauna. V8 intacto, V7 congelado. Continuidade hidrológica transregional analisada: manter costura seca e corredores marítimos; rio compartilhado exigiria bacia regional e vazão/direção sincronizadas, não entregue. Ver [QA_0.5.0c.md](QA_0.5.0c.md).
- [x] **0.5.0d** — capivaras em V9, grupos de 3–5, nado e fuga, caça e renovação; saves conservados. Ver [QA_0.5.0d.md](QA_0.5.0d.md).
- [x] **0.5.0d1** — V8/V9: cartografia inicial exclusiva da ilha natal e faixa de mar de até oito tiles; outras ilhas e regiões não visitadas continuam ocultas. Mapa geográfico distinto da descoberta, sem XP, recursos ou pontos de interesse gratuitos. Recarga e travessias preservam carta e exploração. Ver [QA_0.5.0d1.md](QA_0.5.0d1.md).
- 0.4.9h continua pendente de homologação física. Demais fases e Modo História permanecem na ordem acordada.

### Ciclo de vida da fauna — implementação progressiva (planejada)

Criação de um sistema de população compartilhado por toda a fauna, sem substituir os comportamentos já validados. Ver [CICLO_VIDA_FAUNA.md](CICLO_VIDA_FAUNA.md).

- **0.5.0d2:** piloto das capivaras. Vagas territoriais existentes, reprodução quando existirem adultos reprodutivamente elegíveis no mesmo grupo/território, filhotes junto aos adultos, amadurecimento, imigração de adultos quando não houver população reprodutiva e habitat compatível. Save conserva estágios de vida e relógio; não alterar IDs nem gerador. QA de caça, predação, ausência regional, crescimento e extinção local.
- **0.5.0d3:** unificar mortalidade por caça e predação, desacoplar saciedade/digestão de reposição e calibrar demanda por presa, preservando vagas e compatibilidade.
- **0.5.0e–g:** novas espécies já projetadas com perfis de reprodução, maturação, dependência, sazonalidade e migração, usando a infraestrutura comum; ativar apenas após análise de habitat e QA individual.
- **0.5.0h1 — implementada / QA automatizada:** mamíferos existentes (veado, saruê, tatu, felinos, canídeos, morcego); grupos e territórios, juvenis solitários e dependentes, relação com caça e predadores. Sprites originais apenas escalados na renderização juvenil; arte etária específica poderá ser refinada posteriormente, sem bloquear o ciclo de vida.
- **0.5.0h2 — implementada / QA automatizada:** répteis e anfíbios (jabuti, teiú, calango, cascavel, jiboia e sapo-cururu); posturas reservam vagas, ninhos existentes podem ser vinculados, coleta de ovos cancela a postura vinculada, girino → sapo jovem → adulto sem duplicar IDs. Cascavel e jiboia têm nascimento vivíparo.
- **0.5.0h3 — implementada / QA automatizada:** oito perfis novos (aves residentes, três crustáceos, escorpião), posturas para martim-pescador/biguatinga, reposição sazonal de vagas migratórias de pinguins, estoques locais persistentes de peixes e minhocas; preservados bancos de ostras, mel e colônias existentes. Crustáceos conservam tocas, raízes e marés; ausência rural não cria agentes extras.
- **0.5.0h4 — próxima:** estoques ecológicos compartilhados entre fauna, jogador e NPCs (pesca, caça, coleta); preservar as rotinas das vilas, evitar dupla contabilização.
- **0.5.0h5:** QA e balanceamento integrado, cadeia alimentar, pressão de caça, população sem adultos, recuperação por imigração limitada, saves e desempenho. Sem multiplicação ilimitada ou aparição na tela. Revisão geral da fauna e ecossistemas antes do relevo.

Nenhum estado de nascimento será ativado retroativamente em saves antigos sem regra de fallback; os animais já existentes conservarão identidade, espécie, posição e fases existentes. Proteção para pets, gatos especiais e Veterano: não criar substitutos automáticos nem simular reprodução desses indivíduos. Aplicar somente o que for compatível com o gerador ativo e com a implementação específica da espécie.

### Etapa 0.5.0i — Relevo em três níveis (V10, planejada)

**Objetivo:** preservar a perspectiva 2D em pixel art, sem motor 3D. Nível 0: litoral, praias, mangues e planícies baixas; nível 1: terraços e encostas intermediárias; nível 2: serras, chapadas e áreas altas. O relevo faz parte da lógica do mapa, não apenas da decoração. Nem toda ilha precisa ter os três níveis.

| Subrodada | Entrega | Status |
|---|---|---|
| 0.5.0i1 | Protótipo V10: elevação determinística 0–2, elevação coerente entre regiões, praias e manguezais baixos, ilhas proporcionais e mapa de diagnóstico | Planejada |
| 0.5.0i2 | Arte de taludes, paredões pixel art, cantos, sombras, rampas naturais; desenho sem quinas de debug ou terras flutuantes | Planejada |
| 0.5.0i3 | Colisão vertical, travessia por rampas; IA, fauna, NPCs, pets, alcance de interação, spawn e segurança de rotas | Planejada |
| 0.5.0i4 | Hidrologia por gravidade, nascentes, lagos em cotas distintas, corredeiras e quedas-d’água; checar vazão, margem, costuras e evitar rios subindo | Planejada |
| 0.5.0i5 | Usos de gameplay (mirantes, caminhos, abrigo, terrenos seguros, rotas de caça), QA de todas as regiões, saves, PWA, desempenho e ativação V10 | Planejada |

**Compatibilidade:** V10 opt-in durante desenvolvimento; somente após QA torna-se padrão (V9 ativo anterior, V8 congelado). Saves antigos mantêm seu gerador, coordenadas e terreno; sem conversão automática. Elevação derivada da semente, sem armazenar um mapa duplicado no save. V9 continua sendo usado para a fauna das rodadas d–h. A semente 1808-1997 é referência de regressão, além de sementes variadas. Validar acessos a casas, recursos, portos, desembarque, rotas entre regiões, ausência de trechos isolados involuntários, visão/oclusão e custos de renderização antes da publicação.

### Etapa 0.5.1 — Contas, nuvem e estatísticas (planejada)

A etapa começa depois da 0.5.0i, sem substituir as rodadas de expansão e fauna já acordadas.

| Versão | Implementação | Situação |
|---|---|---|
| 0.5.1a | Projeto Supabase exclusivo, esquema de saves, perfis, RLS, revisão de limites e controle de revisão atômico | Pendente |
| 0.5.1b | Cadastro, login, recuperação de conta e sessão; modo visitante sem conta; exportação/importação de arquivos reservada a contas autenticadas | Pendente |
| 0.5.1c | Saves na nuvem, cópia local, associação voluntária de partidas existentes à conta e restauração segura | Pendente |
| 0.5.1d | Sincronização offline-first, conflitos entre dispositivos, backups e proteção contra sobrescrita | Pendente |
| 0.5.1e | Telemetria mínima e painel administrativo de estatísticas agregadas; eventos de jogo e indicadores de adoção | Pendente |
| 0.5.1f | QA PC/Android/PWA, troca de conta, isolamento de dados, offline, indicadores, custos e regressão | Pendente |

**Decisão:** visitantes continuam jogando e salvando localmente, sem login obrigatório; importação/exportação de arquivos .perdido (incluindo atalhos e conversores oferecidos pelo jogo) e sincronização com a nuvem serão benefícios de contas autenticadas quando a integração for publicada. Antes disso, os arquivos permanecem disponíveis normalmente. Implementação e métricas detalhadas: [SAVES.md](SAVES.md#contas-nuvem-e-estatísticas--planejamento).

### Etapa 0.5.2 — Curandeiros e conhecimento comunitário (planejada)

Após 0.5.1a–f, novos NPCs curandeiros com rotina, troca por profissão, ingredientes obtidos por conta própria ou junto aos moradores, primeiro preparo assistido e rituais. Parceiros de coleta e missões pequenas; preservar os sistemas de sociedade e reputação. Detalhes: [LENDAS_E_CURANDEIROS.md](LENDAS_E_CURANDEIROS.md).

### Etapa 0.6.0 — Modo História (planejamento futuro)

Modo opcional com sementes fixas validadas e progressão narrativa, sem substituir Sobrevivência nem antecipar funcionalidades da 0.5.x. Aguardar estabilização geográfica, ecossistema, contas/saves e conhecimento comunitário conforme cronograma vigente. Ver [MODO_HISTORIA.md](MODO_HISTORIA.md).

| Etapa | Escopo proposto | Situação |
|---|---|---|
| MH-0 | Seleção de modo, contrato de campanha, seed/versão do gerador e saves | Planejada |
| MH-1 | Cauã/Nawa: perda e busca; objetivos e pistas opcionais | Planejada |
| MH-2 | Helena/Mateus: expedição, investigação e busca de sobreviventes | Planejada |
| MH-3 | Conexões ambientais opcionais e progressão não linear, sem exigir encontro | Planejada |
| MH-4 | Desfechos, QA de viabilidade, regressão e homologação | Planejada |

MH são IDs de planejamento, não versões de lançamento definitivas. Não alterar biografias ou partidas nesta atualização documental. As histórias emergentes HE continuam independentes da campanha.

Pesquisa do Diário de Fauna: [DIARIO_FAUNA.md](DIARIO_FAUNA.md). Em edição pelo autor; desbloqueio somente ao alcance real de E/AGIR, sem obrigar a caça.

Compromissos transversais: manter IA, autonomia e ecologia dos agentes; sementes e fingerprints dos mundos já visitados; compatibilidade de saves; nuvens de exploração; controles mobile e desktop; pixel art; não carregar as nove regiões de uma só vez. As pendências anteriores de NPCs, missões, arte e ecossistema continuam no cronograma Mundo Vivo e nas seções específicas; não são canceladas por este quadro.

## Feito
- [x] 0.3.6b — perfis climáticos por semente (versionados; centro imutável), catálogo de biomas e elegibilidade local, renovação limitada de teiús, preparação de replay regional com trabalho, roça, fogo, fornos e sociedade. Travessia real e novos biomas permanecem na 0.4.x.
- [x] 0.3.6a — identidade regional, grade 3×3, sementes independentes, mapa local/mundial sob névoa de exploração, GPS sem revelar territórios desconhecidos, migração do histórico e envelope de estados regionais. Travessia real permanece na 0.4.0.
- [x] 0.3.5g — F4/? abre guia de controles com pausa, M abre o mapa, F1 fica com o navegador; no toque botão ?, barra compacta, categorias visíveis em tela estreita; Consumíveis inclui água doce da cabaça e remédios; roda do mouse rola listas sem zoom. Os registros históricos abaixo mantêm os nomes/teclas da época.
- [x] 0.3.5h — produção em lotes, inventário do trabalhador, transporte e entrega em casa, fontes compartilhadas renováveis, ferramentas e manutenção, fabricação de corda e adaptação à escassez. Save e abstração integrados.
- [x] 0.3.5i — avisos locais de perigo com memória indireta, pedidos de ajuda e produção cooperativa com entrega real, convites espontâneos e afinidade. Cooperação mais ampla, famílias e evolução da vila seguem para 0.3.5j.
- [x] 0.3.5j — doações e trocas, reputação por vila, refeições de conviventes, evolução semanal de adultos e ofícios, teste de 168 horas abstratas. Balanceamento em jogo real, genealogia, crianças e interiores habitados permanecem pendentes.
- [x] 0.3.5k — companheiros autônomos: vínculo, nomes predefinidos, espera/chamado, necessidades, retorno por navegação, persistência, poses caninas. Testes de locomoção/obstáculo/água e sessão Canvas; balanceamento real e gestos adicionais do gato ficam para refinamento.
- [x] Fase 0/1 — personagem, tileset, menu com semente, código do mundo
- [x] Fase 2A/2B — gerador v2 (200x200 e 400x400), rios por drenagem real (3 a 6 tiles), vaus, lagos, vegetação variável
- [x] Fase 2C (parte 1) — água animada (correnteza, ondas, marola)
- [x] Fase 2E — animais (9 espécies por habitat, comportamento, turno dia/noite) e sinais do ciclo
- [x] Fase 2F — ilhotas, minérios em jazidas, pitanga-anã, canoa navegável com ícone no mapa
- [x] Caminhada diagonal (8 direções)
- [x] Fase 3 — relógio, dia/noite, 4 estações, ciclo das frutíferas
- [x] Fase 3b — clima determinístico (aberto, nublado, chuva, trovoada), vento, poças, relâmpago
- [x] Fase 3c — objetos dinâmicos (delta sobre a semente), 3 espaços de save (pronto para Supabase), marca do mundo
- [x] Fase 4 — inventário (I), colheita à mão, pegar pedras
- [x] Fase 4b — picareta e machado de pedra, fabricar, derrubar árvores (toco + tora), quebrar rochas, golpe de corpo inteiro (mão vazia + ferramenta nos punhos)
- [x] Fase 4c — capim, fibra, corda, gravetos, osso, pedra lascada; receitas com corda; árvore velha só com machado de ferro; rocha grande só com picareta; prata só com picareta de ferro
- [x] Fase 4c.2 — desgaste: durabilidade (pedra 45, ferro 140, platina 450), barra no inventário, aviso a 20%, quebra ao zerar; golpe difícil gasta 3; ferramenta errada gasta 3 e rende metade
- [x] Terminal de desenvolvimento (tecla ', com código) substituindo as teclas de depuração
- [x] Remo no inventário (item `remo`, eterno; embarcar exige o remo, desembarcar não; saves antigos recebem o remo)
- [x] S1 — Vida, Fome e Energia (`js/systems/vitals.js`); comer na mochila (E / botão Comer); barras na HUD; fome zera em 2,5 dias; correr/remar/vau/golpes gastam; cansado (< 15%) não corre e golpeia mais devagar; morte → trouxa no local (no save e no mapa), acorda no início; morreu remando → canoa volta à praia com a trouxa ao lado; terminal `status`, `curar`, `vida/fome/energia/resistencia N`
- [x] P1 — 4 personagens (Nawa, Cauã, Helena, Mateus) com caminhada, diagonais, golpe e canoa próprios; cartões no Novo Jogo (`perdido.ultimo.character`); qualidades iniciais fixas no save (`traits`) modulando os status; `tools/build_explorer_assets.py`; corpo base dos NPCs em `assets/npcs/` (para a 6B)
- [x] 4d.1 Fogo — fogueira (5 pedras, 3 gravetos, 1 madeira) colocada no mundo com prévia verde/vermelha (E coloca, Esc cancela; no toque: Colocar, ✓ e ✕); acender; 1 madeira = ~2 h (máx. 8 h); chuva queima 2x, trovoada apaga; cada 2 h queimadas deixam 1 **carvão**; **assar** pitanga, siriguela e banana (alimentam mais); luz no chão à noite (recorta a escuridão, pisca com a chama); colocada não se retira; `js/systems/fire.js`, `tools/build_fire_assets.py`; save `fires`
- [x] S2 Resistência — 4ª barra; cai com trovoada (-20/h), chuva (-10/h), noite (-4/h) e Seca (-3/h), sobe +3/h com tempo bom e +40/h perto da fogueira acesa ("aquecido"); a qualidade Resistência suaviza a queda; zerada: esforço custa +50% e a vida não regenera (não tira vida)
- [x] 4d.2 Ferro — **argila** nas margens de rio/vau/lago (por semente; +2 por mancha; a pega fica no save); **forno de argila** (8 argilas + 6 pedras, mesmo modo de colocar da fogueira); fundição em fila (até 5), funciona longe e na chuva, ilumina e aquece; **picareta, machado e facão de ferro** (2 barras + madeira + corda; durabilidade 140); machado de ferro derruba a árvore velha (4 golpes); **facão**: capim rende 2, arbustos dão gravetos, planta de folhas largas dá 3 **folhas largas**; `js/systems/furnace.js`, `tools/build_iron_assets.py`; save `furnaces`
- [x] 4e.1 Nobres e platina — fundição: ferro 1 h, **prata** 1,5 h, **ouro** 2 h (2 minérios + 1 carvão), **platina** 3 h (4 lascas ou 2 minérios + 2 carvões); o forno oferece o metal mais raro que você tiver; picareta de ferro na platina rende só **lascas** (2); jazida de platina só com picareta de platina (3 minérios); **picareta e machado de platina** (2 platina + 1 ouro + madeira + corda) e **facão de platina** (2 platina + 1 prata); durabilidade 450; platina quebra pedra e derruba árvore em 1 golpe; ícones provisórios recoloridos (`tools/build_noble_assets.py`)
- [x] 4e.2 Ajustes — ícones definitivos dos metais nobres (`icones_nobres.png`); **carvão na fogueira** (1 carvão = 1,5 h; carvão queimado não vira carvão); **menu pequeno** na fogueira, no forno e na canoa (uma ação só: o E faz direto; várias: menu com 1..9/W/S/E/Esc ou toque); **etiqueta de tipo** na mochila (material, ferramenta + durabilidade, comida + o que dá, colocável); lista de receitas **rola** (já passava da altura da tela)
- [x] C1 Desgaste da canoa — a canoa achada aguenta 1,3 volta na maior ilha (borda calculada na geração; chuva 1,5x, trovoada 2x); **manchas por código** em 4 estágios (tiras dos 4 personagens e canoa vazia); barra da canoa no HUD e avisos em 50/25/10%; **conserto** (2 madeiras + 1 corda): em terra 30 min e sempre dá certo, no mar 1 h e falha 35%; na canoa achada cada conserto rende menos (25%, 20%, 16%...); **quebra no mar**: agarrado a uma tábua, a correnteza leva à praia mais próxima gastando energia (alcance 15 + energia x 0,35 tiles); longe demais: desmaia e a trouxa vai parar numa praia (regra fixa, a S4 não muda); **canoa nova** (10 madeiras + 4 cordas + machado de ferro; monta na beira da água; dura 3x; conserto sem perda; a antiga é desmontada); **remo de madeira** (2 madeiras + machado); terminal `canoa [<0..100> | quebrar | nova]`; `js/systems/canoeWear.js`, `js/engine/wear.js`, `js/ui/actionMenu.js`; save `boat.wear`, `boat.built`
- [x] C1.1 Destroço — personagens **boiando agarrados à tábua** (sprite próprio dos 4, frente e costas pela direção da correnteza, 2 quadros); pedaços boiando onde a canoa quebrou (somem em 60 s); **restos na praia** onde você chega (+2 madeiras); canoa partida em terra fica na praia (**desmontar: +4 madeiras**); `tools/build_wreck_assets.py`
- [x] Sprites de natação (S4 adiantado só na arte) — 4 personagens x 8 direções x 2 quadros, na escala do boiar; carregados, sem uso até a S4
- [x] R1 Refatoração — `session.js` (908 → ~420 linhas) dividido por assunto em `js/game/`: `gathering.js` (coleta, golpe, desgaste, comer, morte, trouxa), `stations.js` (fogueira, forno, argila), `placement.js` (estruturas colocáveis: usar item, prévia, validação, criação), `lighting.js` (escuridão e fontes de luz), `canoe.js` (canoa, desgaste, conserto, quebra, restos); instalados no protótipo da Session (`installMixins`, acusa método repetido); nenhum comportamento mudou (todas as suítes iguais); aviso não cobre mais as abas da mochila; manchas de desgaste não pegam mais o remo fora do casco; teste `r1.test.mjs`
- [x] 5A Cavernas — **multicena** (`js/game/caves.js`: objetos, índice, colisão, mudanças, câmera e mapa ativo trocam ao entrar/sair; relógio, mochila, status e fogo continuam); **6 entradas** por semente só no 400x400 (2 pequenas, 2 médias, 2 grandes, da mais perto para a mais longe; clareira em volta); **gerador** `js/world/cave.js` (autômato celular, só a maior região, saída na parede de cima, objetos por tamanho, morcegos); chão e paredes por autotile com rocha escurecendo longe do chão; **escuridão** na caverna com luz da saída (mais forte de dia), veios de quartzo (brilho ciano), tocha na mão, **tocha fixa** e **lanterna de quartzo** (luz sempre); a tocha na mão também ilumina a noite lá fora; **tocha** (madeira + fibra + resina = 2; ~3 h de jogo; acende a próxima sozinha; a água apaga); **resina** ao derrubar árvore alta (+2); **veios de quartzo e cristais** (quartzo, ametista, esmeralda, diamante) só com picareta de platina; **cristal solto** sai com a mão; ferro/prata/ouro/platina nas cavernas maiores; **ametista** amola a ferramenta mais gasta (+40%); morcegos levantam voo quando você chega perto; a caverna **abriga** do tempo (resistência não cai); só tochas fixas podem ser montadas lá dentro; morrer na caverna: a trouxa fica lá dentro e você acorda lá fora; save dentro da caverna volta dentro; mapa (F4) marca as cavernas visitadas; terminal `caverna [n | sair]`, `luz`; `tools/build_cave_assets.py`; teste `cave.test.mjs`
- [x] Tela de personagem — a escolha saiu do menu (que ficou só com jogos salvos, semente e tamanho) e virou o 2º passo do Novo jogo (`js/ui/charsel.js`): lista dos 4 à esquerda, personagem de **corpo inteiro** andando (frente, lado, costas) num palco, **ficha** com idade, origem, **história curta** e as 4 qualidades com barra (marca da média) e o **efeito real** de cada uma em texto (calculado das regras); Voltar retorna ao menu; teclado ↑↓/Enter/Esc; versão compacta para celular deitado; teste `tests/charsel.test.mjs`
- [x] Página inicial — a landing page virou o `index.html` da raiz (estilo e script continuam em `landing/`); o jogo passou para `jogar.html` (mesma pasta, nenhum caminho de código mudou); links antigos `index.html#seed=...` e `#touch` redirecionam para o jogo
- [x] Logo e ícones — `assets/icons/` (logo da landing, ícones 16/32/48 sem o anel para ficar legível, 180 para iPhone, 192/512 e 512 "maskable" para Android), `favicon.ico`, `manifest.webmanifest` (abre `jogar.html` em tela cheia e paisagem) ligado nas duas páginas
- [x] A1 Ajustes (impressões de jogo) — app instalável: `sw.js` + `js/sw-register.js` (rede primeiro para código, cache para imagens; a navegação vai sem opções extras, que faziam o Chrome recusar; só liga no site publicado) e manifest com `id` fixo e `start_url` `jogar.html?app=1`; HUD limpo (estatísticas só no F3; F1 mostra/esconde as teclas); exploradores alternam passo aberto e pés juntos de lado; **copa de árvore grande protege da chuva** (não da trovoada; aviso "abrigado da chuva"); **teiú nada** em rio, vau e lago e foge de lado quando encurralado; gato-do-mato menos raro (3 no 200x200, 5 no 400x400); pitanga-anã +50% e madura já a partir do 3º dia da safra; **broto** (tirado de árvore nova) entra no unguento; testes `a1.test.mjs`, `tests/sw.test.mjs`
- [x] 5B Casa do jogador (por fora) — `js/game/home.js`; kits na aba Fabricar e montados com o modo de colocar: **abrigo de palha** (4 madeiras, 6 folhas largas, 4 gravetos, 2 cordas; encaixa em cima da fogueira; embaixo dele chuva e trovoada não pegam você nem apagam o fogo), **cama de folhas** (8 folhas largas, 4 gravetos, 1 corda; dormir à noite 18h–5h ou com energia < 15%; acorda às 6h ou cochila 4 h; energia cheia, resistência +40, fome −15; fogo e forno andam o tempo dormido; vira o ponto onde você acorda ao desmaiar), **baú** (6 madeiras, 2 cordas; abas Mochila/Baú na mochila, E guarda/pega a pilha; 20 tipos x 50 de cada; ferramenta guardada mantém a durabilidade), **bancada** (5 madeiras, 4 pedras, 1 corda + machado; exigida para ferro, platina, canoa nova e lanterna), **casa** (base: 12 pedras + 4 madeiras; paredes: 12 argilas, 10 gravetos, 4 madeiras, 1,5 h; armação: 8 madeiras, 4 cordas, 1 h; telhado: 12 folhas largas, 10 capins, 2 cordas, 1,5 h; Esc interrompe sem gastar; pronta, protege da chuva e da trovoada em volta); save `homes`, `bed`; terminal `casa`, `bancada`, `dormir`; `tools/build_home_assets.py`; teste `home.test.mjs`
- [x] A2 Ajustes da caverna — saída da caverna em escala (64 → 104 px); **tocha presa à mão**: ponto da mão de cada quadro dos 4 personagens tirado da silhueta (`tools/build_hand_points.py` → `js/data/handPoints.js`), a tocha acompanha passos e braço e fica sempre na mesma mão (quadros espelhados usam a mão do outro lado); **personagem não treme mais com a tocha**: a luz que você carrega tem um miolo limpo sobre o corpo, as faixas de escuridão ficam numa grade fixa do mundo e o fogo pisca 8x/s em vez de a cada quadro (antes as bordas das faixas cruzavam o corpo e mudavam a cada pixel andado)
- [x] S3 XP — `js/systems/skills.js` + `js/game/progress.js`; 7 habilidades por uso (coleta, corte, mineração, fogo e cozinha, navegação, construção, exploração), nível 0..10 (30/80/150/240/360/510/700/930/1200/1520 XP), +2,5% por nível: coleta (chance de +1), corte e mineração (menos golpes; minério extra), fogo (lenha e carvão duram mais), navegação (canoa gasta menos, conserto no mar falha menos), construção (etapas da casa mais rápidas), exploração (menos energia); aviso ao subir; **Diário** com 10 marcos (primeira fogueira, árvore, rocha, barra de ferro, canoa, caverna, cristal, estrutura, casa, noite na cama) que dão XP extra; a XP vai para as qualidades (corte/mineração → vigor, coleta/fogo → metabolismo, navegação → fôlego, construção/exploração → resistência) e **só fixa dormindo** (120 XP = +1; até +15 por qualidade; teto 90; vida máxima recalculada); **morrer tira 10% de cada habilidade, que fica na trouxa e volta ao pegá-la** (barra apagada na aba mostra o que está na trouxa); aba **Habilidades** na mochila (Tab: Itens → Fabricar → Habilidades); save `skills`; teste `skills.test.mjs`
- [x] L0 Folha larga sem facão — **planta de folhas largas**: "Colher folhas" à mão (1–2; a planta fica; rebrota em 3 dias); **arbusto folhoso**: "Procurar folhas" (40% de 1 folha; nova tentativa em 2 dias) e, com facão, gravetos + 50% de 1 folha; **bananeira** com o cacho passado (podre ou já colhido): "Tirar folha" (1–2; uma vez por ciclo do cacho; só ~60% das bananeiras têm folha boa, sempre as mesmas); a coleta dá XP e o bônus de nível vale; pausa salva em `delta.harvest`; teste `leaves.test.mjs`
- [x] L1 Lendas — `js/systems/legends.js` + `js/game/legendsGame.js`; aba **Lendas** na mochila (Itens → Fabricar → Lendas → Hab.), preparo perto de fogueira acesa; 5 lendas: **Caldo de sapo** (sapo + erva + folha larga; resistência cai 50% mais devagar), **Sopa de jabuti** (jabuti + banana + broto; +25% vida máx.), **Gemada de coruja** (ovo de coruja + mel + 2 gravetos; correr/remar/golpear −30% energia), **Moqueca de teiú** (teiú + banana assada + folha larga; fome 30% mais lenta) e **Peixe do fundo** (peixe + resina + folha larga; fôlego +50%, vale na S4) — as duas últimas esperam a 5C; durações: **simples** 1 dia, **curada** 3 dias (+1 resina), **ritual** para sempre com metade da força (+1 quartzo; uma vez por lenda); não acumula (renova); **ícone do animal ao lado da barra do status** (pisca nos últimos 10%; moldura dourada no ritual); pegar com a mão: **sapo-cururu**, **jabuti** (filhote não), **ovo de coruja** (no pé do poleiro); teiú avisa que precisa de arco/lança; **erva** e **mel de uruçu** (colmeia; nova colheita em 4 dias) viraram coletáveis; animais pegos não voltam; marco "primeira lenda" no Diário; ícones recortados dos sprites dos animais (`tools/build_legend_icons.py`; o do peixe é provisório); save `legends`, `caught`; teste `legends.test.mjs`
- [x] AD Adaga e carne — **adaga** (1 barra de ferro + 1 osso + 1 corda, na bancada; sem desgaste): sem ela não se abate animal nem se prepara **nenhuma** lenda (lendas viram coisa do meio do jogo); com ela, sapo e jabuti viram **carne** na hora (não se guarda o animal vivo); o ovo de coruja continua saindo com a mão; **carne crua** mata pouco a fome e tira vida, **assada** na fogueira é boa comida (coxas de sapo, carne de jabuti, carne de teiú, filé de peixe e as 4 assadas); **ritual** pede a **Poção do ritual** (ametista + unguento, feita com a adaga); saves da L1 com sapo/jabuti na mochila viram carne; ícones definitivos de `icones_carne.png` (`tools/build_meat_icons.py PASTA`; o vapor das assadas é tirado para a carne ficar do tamanho da crua)
- [x] Casa por dentro + estilos por povo (fase A) — `js/game/houseIn.js` (mesma multicena da caverna; `cave.isHouse`); 3 estilos no nível 1, cada um com kit, 3 etapas e interior por peças (`tools/build_house_styles.py` → `assets/home/in_<estilo>.png`): **taipa** (quilombola; janela), **oca** (indígena; sem janela, penumbra de dia; **fogueira dentro** permitida; kit 4 madeiras + 8 gravetos + 2 cordas), **palafita** (ribeirinho; só na beira da água; kit 8 madeiras + 2 cordas); cômodo 9x7 com porta embaixo; dentro: clima não pega, resistência +5/h sozinha, o fogo de dentro esquenta o cômodo todo, luz do dia pela porta e janela (mais fraca na chuva), escuro à noite; móveis novos: **fogão de barro** (10 argilas + 4 pedras; assa como a fogueira, serve para lendas, a chuva não apaga; dentro ou fora), **rede** (dorme como a cama), **jirau** (decoração), **talha** (beber: +5 energia); dentro só cabem cama, rede, baú, bancada, fogão, jirau, talha e tocha fixa (fogueira só na oca); **dormir em casa**: resistência cheia e +50% da XP fixada; cama/rede de dentro vira o lugar de acordar (desmaiou: acorda dentro de casa); save dentro de casa volta dentro; estilo sugerido: oca para Nawa/Cauã, taipa para Helena/Mateus (o jogador escolhe o kit); teste `housein.test.mjs`
- [x] 5C.1 Caça e pesca — `js/game/hunt.js`; **lança de pedra** (madeira + pedra lascada + corda; 1 de dano) e **de ferro** (bancada; 2 de dano); facão também golpeia (1); **arco** (madeira + 2 cordas) e **flechas** de osso (3 ossos + 5 gravetos + 1 fibra = 10; 1 de dano) e de ferro (bancada; 2): o arco mira o bicho de caça à frente até ~6 tiles, a flecha voa por cima de pés de árvore e pedras, 50% volta para a mochila (+Caça); **teiú com 2 de vida**, ferido foge; caçar exige a **adaga** (sem ela, só explica); **vara** (madeira + corda) + **anzol** (osso: 1 osso = 2; ferro: bancada, 1 barra = 6) + **minhoca**: de frente para rio, lago ou mar a linha vai longe e a boia afunda depois de uns segundos; E na hora fisga (cedo: perde a isca; tarde: o peixe leva a isca e às vezes o anzol de osso); mar: cavala (2 filés), lago: tilápia, rio/vau: lambari; **arpão** (bancada): sombras de peixe na água rasa, 45% de acertar (+Pesca); **minhocas** aparecem no chão depois da chuva e somem quando seca (só isca); **sal**: pote com água do mar (3 argilas, feito na beira do mar) na fogueira acesa → ~2 h → 2 de sal (pote aparece no fogo); o sal **substitui a resina na lenda curada** e tempera a comida assada (+20%, gasta 1); habilidades novas **Caça** e **Pesca** (9 no total) e marcos "primeira caça" e "primeiro peixe"; Moqueca de teiú e Peixe do fundo agora são possíveis; terminal `caca`, `pesca`; `tools/build_hunt_assets.py`; teste `hunt.test.mjs`
- [x] 5C.2a (sem arte) — **resina sem derrubar**: na árvore alta, com adaga ou facão, o E abre "Árvore alta…" com Tirar resina (+1; a árvore fica; volta a escorrer em 3 dias) ou Cortar; árvore já começada segue cortando direto; **missões e falas** guardadas em `docs/MISSOES.json` (corrigidas para o jogo: estiagem, quartzo, lanterna, tag comida_assada, lealdade) e o resumo em `docs/MISSOES_resumo.csv` — para a 6B/6C/6D
- [x] 5C.2 Roça — `js/game/farm.js`; **enxada de pedra** (madeira + pedra lascada + corda) e **de ferro** (bancada): de frente para chão livre, **Capinar** (tira capim, flor, erva; vira terra limpa, salva) e **Abrir cova**; na cova, **plantar maniva** (mandioca: ~20 dias; raiz com a **pá**; +manivas) ou **semente de milho** (~12 dias; colhe com a mão: espigas + sementes); **Chuvas**: cresce 15% mais rápido; **Seca**: sem chuva precisa de **rega** (cabaça cheia, vale 1 dia; cabaça: 2 argilas + corda, enche em rio/lago); 3 dias seca → **murcha** (limpar libera a cova); **trovoada** pode derrubar milho alto (colhe metade); **pá de madeira/ferro**: **arranca tocos** (vira buraco, +1 madeira), +1 argila por mancha; **mandioca silvestre** nas clareiras dá manivas; **roça abandonada** (uma por mundo, às vezes numa ilhota): **casa velha** em ruína, estaca, covas com **milho velho** (sementes) e **mandioca pronta**; **terreno limpo**: a base da casa (3 estilos) só vai onde a pegada está livre — a prévia contorna o que atrapalha e diz o que limpar e com quê; comida: mandioca crua faz mal, assada sustenta; milho assado; a roça conta na **Coleta**; terminal `roca`; `tools/build_farm_assets.py`; teste `farm.test.mjs`. Roça abandonada e mandioca silvestre só no 400x400 (decisão do 200x200)
- [x] Casas fase B (arte) — níveis 2, 3, 4 e ruína dos 3 povos convertidos (`assets/home/<oca|casa|palafita>_<n2|n3|n4|ruina>.png`), peças do andar de cima e objetos do líder (`assets/home/up_*`, `lider_*`); prontos para a etapa "Casas e vilas" (a ruína da taipa já é a casa velha da roça abandonada)
- [x] S4 Natação — `js/world/depth.js` + `js/game/swim.js`; profundidade = distância da terra: **1º bloco água na perna** (anda a 80%), **2º na cintura** (como o vau), **3º ao 5º nadando** (sprite de nado nas 8 direções, 50% da velocidade, sem correr), **6º em diante fundo**: a correnteza não deixa passar ("Fundo demais"); a colisão da água passou a cobrir só o fundo; vale para mar, lago (o meio de lago grande vira fundo) e rio; vau continua sempre na cintura; **cor da água em degradê** (clara na beira, escurecendo até o fundo; blocos de 8 px em degraus); nadando gasta energia (parado, menos), **Fôlego** e a lenda **Peixe do fundo** reduzem o gasto; **energia zerada nadando: afoga devagar** (−1,2 vida/s, aviso piscando) até voltar ao raso; morrer na água leva a trouxa para a praia; nadando não monta, não pesca, não usa ferramenta e a tocha apaga; dá para subir na canoa ancorada pela água; desembarque só em terra; regra da canoa quebrada (tábua) não mudou; teste `swim.test.mjs`
- [x] Correnteza dos rios + fundo + cheia (regras confirmadas pelo autor em 25/11) — `js/world/current.js` + `js/game/river.js`; força por ponto: largura (beira 0,3 · cintura 0,6 · meio 1) x declive (remanso 0,6 · normal 1 · **corredeira** 1,8 nos 12% mais inclinados); vau no máx. 0,35; lago sem corrente; **nível do rio** por estação (Seca 0,6 · Estiagem 0,8 · Chuvas/Trovoadas 1) e pela umidade do chão (sobe depois da chuva e baixa devagar): chuva ~1,4, trovoada até 1,8; base 18 px/s (corredeira na trovoada ~58 px/s, mais forte que o nado); empurra quem nada (no vau, metade) e a **canoa**; nadar contra gasta até 2x; aviso "A correnteza está forte"; espuma andando na corredeira; rio **barrento** na cheia; **fundo** (6º bloco+) deixou de ser parede: dá para ir, mas a energia cai 3x e, zerada, a vida cai 3x; no mar fundo a corrente puxa para longe da ilha; **cheia** (nível ≥ 1,25): a margem do rio (não a do mar) vira água na perna e **mata a roça** que estiver nela, deixando o chão batido; **chão batido parado volta a ter mato** em 6 dias (Chuvas 1,5x → ~4 dias; Seca 0,5x → ~12 dias; Trovoadas 1,2x; brota a partir da metade) — vale para todo chão capinado e cova vazia; save `farm.regrow`; teste `river.test.mjs`
- [x] Casas e vilas (casa do jogador) — casa pronta abre o menu **Entrar / Ampliar**; **nível 2** (casa com alpendre, maloca, palafita com varanda; ~2x o custo do nível 1; 3 h de obra; a área nova precisa de terreno limpo) troca o sprite e o interior vira **2 cômodos** (15x7, parede no meio com passagem); **nível 3** (sobrado, maloca com jirau alto, sobrado de madeira; exige **madeira nobre** (2 por árvore velha derrubada) e 3 barras de ferro; 4 h) ganha **escada** e **andar de cima** em cena própria (piso do andar e guarda-corpo do povo); móveis, baú e fogo de dentro ficam onde estavam ao ampliar; dormir no andar de cima: acorda lá; save no andar de cima volta lá; **nível 4 aparece trancado** ("honra de uma vila", 6C); **3 a 5 ruínas** dos 3 povos pelo mapa 400x400 (palafita em ruína só perto da água), revirar uma vez dá madeira, corda, pedra, argila, osso e às vezes ferro (a casa velha da roça também); terminal `nivel <1..4>`; teste `levels.test.mjs`. Correções: a **casa velha da roça abandonada sumia ao carregar o jogo** (agora é salva e volta no lugar); o marco "primeira árvore" do Diário voltou a contar
- [x] NPCs (arte) — 12 folhas convertidas na escala do jogador (`tools/build_npc_sheets.py` → `assets/npcs/<povo>_<f|m>_<walk|work>.png`, `js/data/npcSprites.js`): caminhada 4 direções (esquerda espelhada) e as 6 poses de trabalho (agricultor, pescador, caçador, artesão, morador, guardião)
- [x] 6A Ilhas de vila — `js/world/generator2.js` passo 6c + `js/game/villages.js`; no 400x400, **2 a 4 ilhas novas** no mar aberto (a principal e as ilhotas não mudam): uma grande (~3.800–5.200 tiles) e as outras de 1.600–3.800, crescidas a partir do mar mais aberto (forma natural, canais de ≥14 tiles da principal e ≥18 entre elas); as grandes ganham **lagoa**; cada ilha tem um **lugar de vila** reservado; **ao menos uma começa com vila, no máximo metade**; povo sorteado por ilha; **casas pelo tamanho** (~1 a cada 700 tiles, 2 a 7; moradores previstos ~1,7 por casa, até 10 — chegam na 6B); arranjo por povo (aldeia em roda, ribeirinhos perto da água, quilombo espalhado); casa do líder (nível 4) com 4+ casas; nomes (Aldeia…, Comunidade…, Quilombo…); chegar perto mostra o nome, dá XP e marca no mapa (F4); **ilha virgem pode ganhar vila** (save `villages.founded`; terminal `vila n`); ruínas e roça abandonada não caem nas ilhas de vila; terminal `vila`, `vila ir n`; teste `isles.test.mjs`. **Atenção:** muda o mapa dos jogos salvos no 400x400
- [x] 6B pacote A (6B.1–6B.3) — `js/data/npcRoutines.js`, `js/systems/npcSchedule.js`, `js/game/npcs.js`; seguindo `PERDIDO_Rotinas_NPCs_6B.docx`: **moradores** pela semente (nome do povo, sexo, profissão pelo perfil do povo, líder sempre, guardião a partir de 4; família: líder na casa principal, os outros dividem as casas); **pontos de atividade** em terra da ilha (terreiro, roça, margem de pesca, atracadouro, mata, bancada, água/lagoa, posto de guarda; vagas por morador); **rotas** por A* só na caixa da ilha (casas bloqueiam, porta livre), em cache; **semana** 4 trabalho + 1 manutenção + 2 descanso, girada por morador (folgas distintas); **rotinas diárias** por profissão em minutos de jogo, deslocadas 10–30 min por morador; descanso com visita e passeio; ronda do guardião pela rota; **posição = função do relógio** (reconstrução direta: chegar depois de semanas mostra cada um no meio do que fazia, sem simular o passado); trabalho em **microtarefas** (pose, andar um pouco, olhar); em casa ficam escondidos e saem pela porta; **ativa a 30 tiles, desliga a 45** (histerese; longe nada roda); desenho na ordem certa com os animais; balão "Nome, profissão"; **E conversa** (fala por profissão; folga avisada; ele para e olha); sem nada novo no save (tudo pela semente); cesto carregado desenhado por código (provisório); teste `npcs.test.mjs` (23, em 2 mundos)
- [x] 6B-A3 Correções do relatório (`PERDIDO_Relatorio_Correcoes_6B_A3.docx`) — **01** conversão de tempo: o fator 60 sobrando fazia o trabalho e a ronda durarem frações de segundo (ciclo de 40 s virava ~0,7 s); agora 1 min de jogo = 0,5 s real, derivado da configuração do relógio; **02** sem caminho o A* devolve "sem rota" (nunca mais linha reta atravessando água ou casa): o morador espera onde está, a ronda fica no posto, sem erro e sem rota inválida no cache; **03** bloqueios incluem árvores, pedras e construções do jogador (não só casas); pontos de atividade e vagas só em tile livre; rotas e bloqueios refeitos quando o cenário muda perto da vila (verificação a cada 2 s); **04** sem teletransporte: cada tarefa parte de onde a anterior REALMENTE terminou (se ainda andava, continua dali), a microtarefa e a ronda partem do ponto de chegada, e depois de uma conversa o morador volta ao trajeto andando; a reconstrução determinística para vila distante continua; **05** as folgas são embaralhadas a cada semana (sempre 4 trabalho + 1 manutenção + 2 descanso, reprodutível por semente); **06** a animação vem da atividade e não só da profissão (agricultor na bancada ou na fonte fica neutro; pescador repara a rede com a pose de pesca; guardião em ronda usa a pose de guarda); **07** o XP da conversa só vale no primeiro encontro com cada morador (guardado no save: `villages.met`); **08** os percentuais de sexo por profissão são **pesos de geração ficcionais e ajustáveis**, nunca fatos históricos, sem exclusividade (todas as profissões acessíveis a todos); teste `npcs.test.mjs` com 44 verificações em 4 mundos
- [x] Correções das impressões de jogo (26/11) — **1** a chuva parava a cada golpe: o relógio e o clima pausavam com o golpe no ar; agora só pausam com menu ou mochila abertos; **2** árvore fina deixava toco grosso: tocos fino (11 px) e médio (20 px) feitos a partir do toco existente, escolhidos pelo tipo da árvore; **3** abelhas rígidas: 5 abelhas animadas por código voam em volta de cada colmeia ocupada (só de dia e sem chuva forte); **apagar tocha**: tecla T apaga e guarda o que sobrou, T de novo reacende dali (fica no save); **9** sombra de peixe com metade na areia: a sombra só nasce e só anda onde o retângulo inteiro (40x16) é água; **8** olhos e pescoço transparentes na canoa: furos de transparência DENTRO do contorno (que deixavam ver a água) preenchidos nos 4 personagens, na canoa, no nado e no boiar (`tools/fix_sprite_holes.py`; as células dos 4 personagens são diferentes: 84x70, 84x72, 80x74 e 82x76); **5** menu de Novo jogo: o 400x400 é o primeiro e o padrão ("recomendado") e o 200x200 mostra o aviso de que por ora não é atualizado (códigos antigos sem tamanho continuam abrindo o 200x200); **10** canoa ancorada na vertical: solução provisória por código (casco achatado com sombra), o sprite certo está no cronograma; teste `fixes.test.mjs`
- [x] NPCs (arte) — 12 folhas novas convertidas (`tools/build_npc_extra.py` → `assets/npcs/`, `js/data/npcExtra.js`): **líder** dos 3 povos (4 linhas: andar e fala), **crianças** e **idosos** (menino/menina, homem/mulher; criança 70% e idoso 96% do adulto), **bebê**, **8 acessórios** (chapéu largo, boné, chapéu velho, faixa de penas, coroa de penas, chapéu de couro, cesto nas costas, bolsa) e **9 ferramentas** (enxada, vara, rede, arco, lança, martelo, cesto, jarro, balde); ainda sem uso no jogo (entram na 6B-B e 6B-C)
- [x] Interface 3 (janela da mochila, Diário e rio alagado) — **HUD escondido com a janela aberta** (indicadores, relógio, dicas, joystick, AGIR e botões da direita somem; o aviso fica; só o Tab permanece) e **4 mini barras** (vida, fome, energia, resistência) na faixa das abas; **margens**: o card começa 11 px abaixo da linha, 25 px entre as abas de duração e o texto, e a etiqueta da lenda mostra a frase inteira (um `.slice(0, 60)` a cortava em "(quando"; o texto "(quando der para nadar)" foi retirado do efeito); **Diário com 13 medalhas** (`assets/items/diary_*.png`): em cor com selo ✓ quando feita, em cinza com cadeado quando não, e medalha grande de 44 px no card; **rio alagado com peças** (`assets/flood/f_*.png`, `tools/build_flood_assets.py`): cada tile de margem alagada escolhe a peça pelos 4 vizinhos; 16 combinações + 2 quadros de água cheia; a água foi recolorida para o turquesa do rio. Das duas folhas entregues foi usada a `rio_alagado` (cobre 12 das 16 combinações por si só; a `rio_alagado1`, 8). **Cantos internos (folha complementar `rio_canto`, 8 peças):** 4 peças de CANTO INTERNO (`assets/flood/c_<NW|NE|SE|SW>.png`), usadas quando a água continua nos 4 lados e UMA diagonal é chão (505 tiles num mundo de teste), e as 4 laterais que faltavam (W, NS, NEW, ESW), agora desenhadas de verdade em vez de montadas de duas metades. Das duas versões entregues foi usada a oliva (bordas abertas com 1,8% de filete; a dourada, 10%). A cor da água foi aproximada do rio do jogo (turquesa 62,160,172 com 16% de barro). **Limite que resta:** onde a faixa de areia tem mais de 1 tile, a grade de 32 px ainda mostra degraus entre as peças; e com 2 ou mais diagonais secas usa-se a peça cheia (não há canto duplo) **Não testado no celular real**
- [x] Cheia como parte do rio (0.1.3) — a margem alagada deixa de ser um sprite parado por cima do chão e vira **água do próprio rio**: `floodView` (`js/world/current.js`) refaz o chão com a margem como água (some a faixa de areia entre o rio e a cheia), a água animada anda no sentido do rio vizinho (60% da velocidade, listras mais fracas) e o **barro** da cheia passa a ser aplicado pela água animada, recortado pela máscara de água (não tinge mais o tile inteiro, com a areia). A cheia sobe em 3 s e recua em 5 s, em fusão. Só visual: colisão, profundidade (água na perna), roça e save são os de antes. `CONFIG.FLOOD_AS_RIVER = false` volta às peças antigas (`assets/flood/`, ainda usadas por esse caminho de reserva). Teste: `floodriver.test.mjs`. **Pendente (arte):** refazer os sprites de rio, mar e cheia; **pendente (código):** correnteza mais fraca perto da margem em todo o rio (hoje só a física faz isso; a animação anda igual no rio inteiro).
- [x] Caatinga — arte convertida (0.1.4), ainda fora do jogo: 5 animais (cascavel, escorpião, saruê, tatu-bola, calango) em `assets/animals/` (já carregam com o jogo, ninguém os usa), 29 plantas, rochas e restos em `assets/caatinga/` (com par seca/chuva), chão de 9 blocos sem emenda e 5 ícones. `python tools/build_caatinga_assets.py PASTA`; teste `caatinga.test.mjs`; detalhes em `docs/CAATINGA_ASSETS.md`. **Pendente:** hidratação (sede, beber, água do mar faz mal), perigo (veneno, cascavel que avisa e ataca, escorpião sob pedras), gerador v3 com chão-base por ilha, recolorir a faixa de areia da costa, definições dos animais e objetos.
- [x] 0.1.5 Interior com perspectiva — `drawHouseInside` (por código): piso sem o contorno de 1 px (refeito a partir do anel de dentro) e escurecido por estilo (`HOUSE_FLOOR_TINT`); laterais em faixa contínua (o miolo do pedaço de canto repetido + ponta); sombra de oclusão sob as paredes, gradiente de luz (fundo escuro, porta clara) e sombra sob cada móvel; vale para o andar de cima; teste `housein.test.mjs`
- [x] 0.1.6 Hidratação e veneno — `Vitals.water` e `Vitals.poison` (+ `poultice`); barra de água (e de veneno, só envenenado) na HUD; beber de frente para rio/lago/vau/cheia (menu "Água…" se houver cabaça ou vara), talha (+40), cabaça com água (+40, volta vazia), frutas; mar: −12; sede < 20% corta a energia pela metade, zero perde vida (9 h) e a água < 40% não regenera; Seca +35%, calor +30%, noite −20%, chuva −40%, dormindo −50%; veneno: sai com tempo, descanso (×2) e comida (×1,5), esforço aumenta a dose (golpear +2,5, correr +1,2/s), cataplasma (2 ervas + 1 argila) ×2 por 4 h; dormir não mata; terminal `hidratacao`, `veneno`; save; teste `hydration.test.mjs`
- [x] 0.2.0 Caatinga no jogo — **gerador v3** (`docs/GERADOR_V3.md`): mapa de bioma por tile (`world.zone`), apetite seco por semente, costa úmida, mata ciliar, início verde; vegetação da Caatinga (29 plantas, só os tipos secos no mundo; a estação troca o desenho); chão seco e com brotos (bordas pela forma do overlay terra/grama); calor (+30% de sede); saruê, tatu-bola, calango; **cascavel** (chocalha 1,4 s antes do bote; veneno 55) e **escorpião** (rente à pedra, escondido até chegar perto; veneno 25); colheitas que dão água: umbu, figo-da-índia, fruto de mandacaru, raquete (com lâmina); testes `generator3.test.mjs` e `caatinga_game.test.mjs`
- [x] 0.2.1 Ajustes e arte nova — **mapa (F4)**: faixa fixa de título (24 px) e de botões e legenda (58 px); o mapa encolhe um pouco, mas nada sai da tela (antes os botões passavam da borda e o título ficava sob o aviso de tela cheia do navegador). **HUD**: a linha de estado (abrigado da chuva, envenenado, com sede...) tem altura própria e a lanterna e a barra da canoa descem 12 px (antes a lanterna cobria a linha). **Equipamento** (cabeça e corpo, `js/game/gear.js`): caveira de boi (colhível no mundo, 'Pegar a caveira de boi') → **capacete de caveira** (caveira + corda + 2 folhas): calor da Caatinga de +30% para +15% de sede e chuva −15% de perda; **capa de folhas** (8 folhas + 2 cordas): chuva −40% e trovoada −25% de perda de resistência; vestir/tirar em I > Usar; vai no save. **Ninho de calango** (prop da fauna, só nas Chuvas e Trovoadas): cavar com pá dá de 2 a 8 ovos (fixos por ninho); vira cova; volta no ano seguinte (112 dias); ovo cru faz mal (−3 vida), assado alimenta. **Lenda Calango ligeiro** (ovo de calango + erva + 2 gravetos): Shift corre 20% mais rápido e gasta 10% menos energia (ritual: metade); ícone ao lado do da energia. **Ovo de coruja** agora dentro de um ninho (toco). **Abrigos**: `lajedo_toca`, `pedra_fresta` (obstáculos com boca de toca; escorpião e 60% das cascavéis nascem aí), `toca_chao` (decoração com bicho por perto). **Interior** com arte nova (piso sem contorno, lateral com topo e base, rodapé) nos 3 povos. **Trilha na Caatinga**: terra rachada, sem o contorno verde. Aviso de entrada na Caatinga mais curto. Cataplasma com o ícone definitivo. Testes: `gear.test.mjs` (novo), legends, generator3, cmd e os anteriores
- [x] 0.2.2 Luz, saves em arquivo, ovos e abrigos — **T**: apaga a tocha **e a lanterna** (antes a lanterna ficava sempre acesa e o T parecia não fazer nada quando havia lanterna); com a lanterna acesa a tocha não queima; T de novo acende a lanterna (ou a tocha guardada); `lanternOff` vai no save; a ajuda (F1) diz "T apagar/acender a luz". **Exportar/importar save** (menu, F2 salva antes): botão ⭳ em cada espaço baixa `perdido_<código>_dia<N>_espaco<N>.perdido.json` (envelope com versão do jogo, data e soma de verificação FNV-1a; o save é o mesmo do navegador/Supabase); "Importar save…" grava no 1º espaço vazio (ou no selecionado, perguntando antes de substituir); recusa arquivo cortado, alterado, de outro formato ou de versão mais nova do save; avisa se o arquivo veio de um jogo mais novo; `js/save/saveFile.js`, `docs/SAVES.md`. **Lenda Calango ligeiro** pede **8 ovos** (+ erva + 2 gravetos); ovos por ninho 2 a 8 com 8 raro (3%; 2 a 4 em 70%). **Abrigos**: calango (noite e chuva), saruê (dia e chuva) e tatu-bola (chuva) vão à boca da toca mais próxima (até 320 a 420 px) e somem lá dentro, saindo quando o tempo e a hora voltam; com o jogador perto agem pelo medo de sempre; `updateShelter` em `js/systems/fauna.js`. **Ninho de coruja** com 1 a 3 ovos (fixos pela posição, sem mexer no resto do mundo), tira-se um por vez, ovos desenhados dentro do toco, ninho vazio sem ovos; saves antigos aparecem vazios; marcas `ninho:` e `ovos:` não são mais descartadas quando o gerador muda. Testes: `light`, `shelter`, `saveio`, `savefile` (novos), `gear`.
- [x] Tela de comandos para o celular — `js/ui/secretCode.js`, `js/ui/commandPanel.js`, `js/data/commands.js`, `js/game/devTools.js`; **código secreto de toques**: **VIDA → RELÓGIO → CLIMA → VIDA → AGIR → AGIR → AGIR** (7 toques; os 4 primeiros nos indicadores do HUD, que não fazem nada ao toque; os 3 últimos no botão AGIR, que com o código armado é engolido e não age no jogo; no máximo 3 s entre os toques e 12 s no total; errou, zera; nada aparece na tela; vibra ao abrir); o ícone do CLIMA aparece também com o céu aberto; alternativa: segurar o relógio por 1,5 s; só no celular (no computador continua a tecla `'`); **HUD maior no toque** (vida, fome, energia, resistência e relógio 1,6x; área de toque maior que o desenho; os botões e o minimapa do GPS descem para baixo do relógio); **tela de comandos** em 3 colunas (6 categorias: Tempo, Personagem, Itens, Casa e obra, Mundo, Água e canoa | lista | card com descrição, opções para tocar, Executar e Resultado; o card rola quando não cabe); 40+ comandos vindos de uma TABELA (um comando novo = uma linha); linha de texto com teclado do celular (campo visível) e Enviar; tudo passa pelo mesmo `Terminal.run`; o jogo para enquanto a tela está aberta; Esc e ✕ fecham; teste `cmd.test.mjs` (44, inclui rodar toda opção de todo comando e 4.000 sequências aleatórias sem abrir por acaso)
- [x] Interface 2 — minimapa com GPS (`js/game/gps.js`, `js/ui/overview.js`): **marcar o destino no mapa F4** (clique do mouse, toque, ou setas + E/Enter; Shift anda mais rápido; Backspace/X limpa) com bandeirinha laranja, cursor e três botões clicáveis (GPS ligado/desligado, Limpar destino, Fechar); **GPS (tecla G ou o botão do mapa)**: liga o **minimapa** de 96 px no canto (a região de 96x96 tiles em volta de você, com você no centro, as vilas já vistas e o destino), a **bússola** (direção em 8 pontos e distância em tiles) e uma **seta redonda na borda da tela** com a distância quando o destino está fora da tela, ou um marcador sobre o lugar quando está à vista; marcar um destino liga o GPS sozinho; **ao chegar (≤ 3 tiles) o marcador some** com aviso; destino na água avisa "só de canoa"; sem sinal em caverna e dentro de casa; **save** `gps`; **clique do mouse na mochila** (abas, categorias, itens, receitas, botões, fora fecha) e no mapa (no celular continua o toque, sem duplicar); teste `gps.test.mjs` (28)
- [x] Interface 1 — mochila em 3 colunas (`js/ui/inventory.js`): **categorias à esquerda** (Itens: Tudo, Ferramentas, Comida, Montar, Materiais; Fabricar: Tudo, Básicos, Ferramentas, Caça e pesca, Roça, Montar; Lendas: Todas, Ativas; Habilidades: Habilidades, Diário), **grade de ícones com rolagem no meio** (a janela tem tamanho FIXO e não cresce na vertical; barra de rolagem, roda do mouse, setas e ▲▼ no toque) e **card do item à direita** (ícone grande, tipo, descrição, durabilidade, o que alimenta; na Fabricar: "Precisa:" com cada ingrediente em verde/vermelho, bancada/mar, motivo de não poder fabricar); a janela ficou **bem maior** (até 600x332 lógicos; abaixo dos indicadores de vida/fome; a barra de teclas some com ela aberta); tela estreita (celular deitado): categorias viram chips no topo e o card fica à direita; **Q troca a categoria**, Tab a aba; usar/comer/colocar respeita a lista filtrada; o baú, as lendas (3 durações no card) e as habilidades (nível, XP, bônus; Diário com ✓) usam o mesmo molde; tocar numa categoria ou aba escolhe direto; teste `ui.test.mjs` (29)
- [x] Mobile B — toque direto no inventário (abas, slots, receitas: 1º toque seleciona, 2º fabrica; botão Fabricar; [X]; tocar fora fecha), no diálogo (avança) e no mapa (fecha)
- [x] Teste da água: amostras por tipo espalhadas por todos os tiles (a grade fixa não achava os vaus)
- [x] Mobile A — paisagem obrigatória (aviso de girar + pausa), analógico 8 direções (borda = correr), AGIR com rótulo e segurar = golpes, Mochila/aba/Mapa/Menu/Zoom, menu rolável, tela cheia + trava paisagem (veja `MOBILE.md`)

## Próximas etapas (em ordem)

### 6B — Vilas autônomas (etapa atual)
Numeração dos itens: `PERDIDO_Rotinas_NPCs_6B.docx`. Entregue em pacotes jogáveis e testados.

| Pacote | Itens | Situação |
|---|---|---|
| **6B-A Moradores** | 6B.1 identidade e casas · 6B.2 navegação e pontos de interesse · 6B.3 rotina semanal e diária, reconstrução pelo relógio, ativação 30/45 tiles · correções 6B-A3 | ✔ |
| **6B-B Clima, trabalho visual e despensa** (parcial: Mundo Vivo 0.3.5h) | 6B.4 clima e estações (chuva e trovoada trocam tarefas expostas por manutenção ou descanso; nada de viagem perigosa) · 6B.5 ferramentas na mão, carregar coisas, entrar e sair de casa, casas das vilas por dentro · 6B.7 despensa (produção e consumo por população, profissão, estação e clima; consolidação de dias/semanas de ausência com o último instante no save, sem duplicar após carregar ou dormir; não mexe em roça nem recursos do jogador) | — |
| **6B-C Convivência e ciclo de vida** | 6B.6 conversas, refeições em família, visitas, brincadeiras, trabalho coletivo, reuniões; amizade individual preparada (sem IA generativa) · ciclo de vida simples por semana (ocupação de casas, mudança de profissão, famílias que chegam e saem, abandono; até 10 por vila) · 6B.8 desempenho no celular, save e saltos de tempo | crianças, idosos e líder entram quando as folhas chegarem |

**Regras da 6B:** os percentuais de sexo por profissão são **pesos de geração ficcionais** (`FEM_SHARE`), ajustáveis, nunca exclusivos; povos retratados com respeito; escassez baixa a prosperidade e cria necessidades; excedente prepara as trocas da 6D.
**Aceite 6B:** uma semana inteira com folgas distintas, moradores entrando em casa, rotas coerentes, adaptação ao clima, produção e consumo sem duplicar, e continuidade depois de salvar e carregar — testado também no navegador e **num celular de verdade durante 7 dias de jogo (84 min reais sem pausa)**.

### 6C — Missões, resgates e reputação
- 15 missões de `MISSOES.json` (lanterna depois da M06; casa nível 4 como honra).
- Missões únicas separadas dos **pedidos recorrentes** gerados pela despensa, sem obrigar o jogador a resolver tudo.
- Reputação da vila e amizade individual; desbloqueios graduais; criança que segue, bebê no colo e os demais resgates.
- M12/M13 preparadas para a 6D; M08/M09 revistas quando o continente vier.
- Diário com objetivos e recompensa; nunca dar recompensa duas vezes. **Aceite:** missões começam, avançam e terminam certo, inclusive depois de recarregar.

### 6D — Viagens, comércio e naufrágios
- Canoas de NPC entre ilhas; longe, a viagem é só duração e estado. Escambo por oferta e procura, sem moeda.
- Clima adia viagens; tempestade pode virar naufrágio e resgate; M12/M13. **Aceite:** trocas conservam estoques, viagens ficam no save, nada duplica.

### Fases seguintes (propostas — validar antes de cada uma)
| Fase | Conteúdo | Depende de | Prioridade |
|---|---|---|---|
| **7 Desenvolvimento comunitário** | prosperidade da vila; vila cresce sozinha dentro do que a ilha comporta; jogador ajuda, recupera ruínas e povoa ilhas virgens | 6B–6D | alta |
| **8 Expansão agrícola e doméstica** | feijão, abóbora, batata-doce, amendoim, frutíferas; irrigação; galinhas e patos; farinha, salga, secagem, defumação (**revisar a decisão de carne não estragar**); móveis e depósitos | roça, construção, 6B | alta |
| **9 Continente e expedições** | região maior (o 200x200 não muda), rios próprios, cachoeiras, ruínas, comunidades, cavernas profundas; esmeralda e diamante revistos; decidir geração e migração de saves antes | 6D | alta |
| **10 Eventos dinâmicos** | seca longa, enchente, safra farta, festa, migração; pouco frequentes, previsíveis pela semente | 6B–6D | média |
| **11 História e conclusão** | três caminhos; Selo de Honra, diamante e lendas como marcos; modo livre depois | 6C, 9 | alta |
| **12 Balanceamento e otimização** | FPS, memória, geração, save e NPCs em aparelhos reais; rever números para o dia de 12 min; conferir documentação contra o código | todas | essencial |
| **13 Versão 1.0** | regressão; desktop e Android (app instalado, cache, atualização, offline); saves e Supabase; acessibilidade; **congelar a geração v2** | 12 | essencial |
| **14 Expansões** (opcional) | novos povos, regiões, histórias — só depois da 1.0. Fora do escopo: multiplayer, diálogos por IA, moeda complexa | 13 | opcional |

**Identidade:** quatro pilares — **sobreviver, explorar, prosperar e pertencer**.

## Sprites que faltam (prompts em `POVOS_E_CASAS.md`)
As folhas de líder, crianças, idosos, bebê, acessórios e ferramentas **chegaram e estão convertidas**. Ainda faltam:

| Folha | Para | Sem ela |
|---|---|---|
| **Canoa vazia vista de frente e de trás** (ancorada com a proa para cima ou para baixo) | correção do item 10 | casco achatado por código (provisório) |
| Poses **sentar, comer, dormir e carregar nos braços** (por povo; opcional) | 6B-C | pose parada |
| **N9 Canoa de NPC e náufrago** | 6D | — |
| Parede interna da casa nível 2 (opcional) | acabamento | peça atual |

## Problemas e melhorias pendentes (impressões de jogo de 26/11)
Os que dava para corrigir sem arte e sem desenho novo foram **corrigidos nesta rodada** (ver "Feito"). Os demais:

| # | Item | Tipo | Tamanho | Onde entra |
|---|---|---|---|---|
| A | **Menu Fabricar** em 3 colunas | interface | — | ✔ **feito** (Interface 1) |
| B | **Inventário sem crescer na vertical** (rolagem; card à direita) | interface | — | ✔ **feito** (Interface 1) |
| C | **Aumentar a tela do "I"** | interface | — | ✔ **feito** (Interface 1) |
| D | **Minimapa com GPS**: marcar um lugar e apontar (seta e distância na borda da tela) | funcionalidade | — | ✔ **feito** (Interface 2) |
| E | **Canoa ancorada na vertical parece em pé** | arte | pequeno, mas precisa do sprite de frente/trás | quando a folha chegar |

**Pendente destes itens:** só o **E** (sprite da canoa vazia de frente e de trás). A mochila agora também responde ao **clique do mouse** (Interface 2).

## Decisões já tomadas para as próximas etapas
- **5B Casa**: por fora nesta etapa (cena de dentro na etapa seguinte); dormir à noite (18h–5h) ou com energia < 15%, sem perigo perto; acorda 6h com energia cheia, resistência +40, fome −15; desmaiar → acorda na última cama; baú 20 tipos x 50 de cada; bancada exigida para ferro, platina, canoa nova e lanterna; **cama de folhas**; abrigo de palha (4 madeiras, 6 folhas largas, 4 gravetos, 2 cordas) protege você e a fogueira da chuva. Prompts em `docs/PROMPTS_5B_CASA.md`.
- **S3 XP** (depois da 5B): habilidades por uso (coleta, corte, mineração, fogo/cozinha, navegação, construção, exploração), nível até 10, bônus até ~25%; marcos no Diário; a XP alimenta as 4 qualidades, fixadas ao dormir; **morrer tira 10% da XP de cada habilidade, que fica na trouxa e volta ao pegá-la** (qualidades já fixadas não se perdem).
- **L1 Lendas** (depois da S3): Caldo de sapo (resistência cai 50% mais devagar), Sopa de jabuti (+25% vida máx.), Peixe do fundo (fôlego +50%, vale com a S4), Moqueca de teiú (fome 30% mais lenta), Gemada de coruja (correr/remar/golpear −30% energia). Duração: simples 1 dia, curada 3 dias, ritual vitalícia com metade do efeito (1 vez por lenda); não acumula; ícone do animal ao lado do status (pisca no fim, moldura dourada se vitalícia). Sapo, jabuti e ovo de coruja na L1 (com a mão); teiú (arco/lança) e peixe (vara/arpão) a partir da 5C. Lança entra na 5C.
- Ordem: A1 ✔ → 5B Casa ✔ → S3 XP ✔ → L1 Lendas ✔ → casa por dentro ✔ → 5C.1 Caça e pesca ✔ → 5C.2 Roça ✔ → S4 Natação ✔ → Casas e vilas ✔ → 6A Ilhas de vila ✔ → 6B-A Moradores ✔ → Interface 1 ✔ → Interface 2 ✔ → **6B-B Clima, trabalho visual e despensa (próxima)** → 6B-C Convivência e ciclo de vida → 6C Missões → 6D Viagens → 7 Comunidade → 8 Roça e casa → 9 Continente → 10 Eventos → 11 História → 12–13 Versão 1.0

## Decisões da 5C.2 Roça (fechadas)
- **Terreno limpo** só para a **base da casa** (3 estilos) e a **roça**: a pegada inteira sem árvore, toco, pedra, arbusto e planta baixa; a prévia mostra o que atrapalha. Limpar: árvore → machado; pedra → picareta/mão; arbusto → facão; **planta baixa → enxada** (vira terra batida, salva); **toco → pá** (+1 madeira). Casas já feitas não mudam.
- **Enxada de pedra** barata no começo (além da de ferro); **pá de madeira** e **pá de ferro** (bancada): tocos, +1 argila por mancha, colher mandioca.
- **Mandioca**: maniva tirada da mandioca silvestre (clareiras); ~20 dias; raiz com a pá; crua faz mal, assada alimenta; devolve manivas. **Milho**: semente; ~12 dias; espiga (assada melhor) e sementes.
- **Água**: chuva rega; na Seca regar com **cabaça** (enche em rio/lago), senão para e depois morre. Plantar nas Chuvas rende mais; trovoada pode derrubar milho alto.
- **Roça abandonada**: em cada mundo, uma **casa velha** (ruína) com **roça mal arada** em algum lugar — às vezes numa ilhota — com pés velhos de milho e mandioca; é a primeira fonte de semente e maniva antes das vilas.
- **Habilidade**: a roça conta na **Coleta** (decidido: plantar e colher são coleta; não vale uma 10ª habilidade só para isso). Bônus de Coleta vale na colheita.
- Missões: o JSON vale sobre o CSV; criar quando entrarem `peixe_salgado`, `madeira_nobre`, `semente_milho`, `amuleto_vila`, `ponta_diamante`; a **lanterna fica trancada até a M06**; M08/M09 vão para o continente na 6A.

## Pendências anotadas (fazer quando couber)
- **Saves**: exportar/importar já existe (arquivo); falta ativar e completar o Supabase (adaptador inicial em `supabaseStore.js`; tela de login, sincronização offline e resolução de conflitos pendentes, previstas na 0.5.1); importar dentro do jogo (hoje só pelo menu); exportar todos os espaços de uma vez (backup); copiar o save como texto para o celular sem baixar arquivo.
- **Luz**: ícone da lanterna na HUD com estado (acesa/apagada); lanterna sem pilha? (hoje é eterna).
- Interior das casas: o piso do **andar de cima** (`up_<estilo>_piso0..3`) ainda é o antigo (com contorno): gerar a versão sem contorno no mesmo estilo do térreo; a lateral e o rodapé do andar de cima também.
- Caatinga: `item_argila_rachada` (ícone pronto, sem como obter: leito seco de rio?); açude que encolhe na estiagem (camada de nível da água); **caçar** saruê, tatu e calango; matar ou espantar cobra e escorpião (hoje só se evita); **bichos que dormem nas tocas de verdade** só existem para calango, saruê e tatu-bola (a cascavel e o escorpião continuam fixos na boca da toca; falta ela entrar e sair com o tempo; falta o jogador espiar a toca); transição grama↔Caatinga sem o contorno do overlay (hoje borda lisa); **continente** usa o mesmo campo (ajustar `SHARE` por tamanho de terra); manguezal como 2ª zona (`ZONE.MANGUEZAL`); lendas que ajudem na sede (caldo de umbu); cantil de couro quando houver couro.
- Equipamento: o capacete e a capa só aparecem no inventário e na HUD; **desenhar no personagem** exige redesenhar os 4 personagens em 8 direções (adiado). Outras peças (chapéu de palha, sandália) cabem nos mesmos dois espaços (cabeça, corpo). Durabilidade da roupa: sem desgaste por enquanto.
- Ninhos: jabuti (ninho) e ovos de sapo seguem como estavam; ovos de coruja não renascem (o ninho esvazia para sempre): decidir se renascem por estação.
- Lenda de velocidade: ícone de 14 px (o gerado ficou pequeno ao lado do de vida, 12 px): refazer em 12 px se ficar ruim na HUD.
- Aviso do navegador em tela cheia ("mova o mouse para a parte de cima") cobre o título do mapa: é do navegador; o título agora fica 24 px abaixo do topo.
- Veneno: mais fontes (planta venenosa `bush_berry`, sapo-cururu cru, lagarta); cura por lenda; cobra venenosa na mata.
- **Continente**: virou a **Fase 9**; ficou para depois (pesado agora: rios e drenagem próprios e falta de espaço no mapa). Esmeralda e diamante seguem nas cavernas grandes da ilha principal.
- Ilhas de vila não têm rio próprio (só a lagoa).
- Casas das vilas ainda não abrem por dentro nem têm moradores (6B).
- Casa nível 2: a parede entre os cômodos ficou discreta (2 blocos); pode ganhar uma peça própria.
- NPCs saíram um pouco mais encorpados que o jogador (estilo da arte); se incomodar, reduzir a escala para ~58 px.
- Caça: capivara implementada em 0.5.0d (V9), junto às espécies anteriores; cutia e demais expansões continuam previstas (6A).
- Pesca na canoa (pescar remando) ainda não existe.
- Carne não estraga (decidido por ora); o sal só tempera e cura lendas.
- Palafita: o **atracadouro** (canoa amarrada na escada) ainda não tem efeito próprio; por ora a canoa ancora na beira como em qualquer lugar.
- Casa por dentro: a escolha do estilo é pelo kit (não há tela de escolha); o estilo sugerido aparece só na decisão do ROADMAP — mostrar "(sugerida)" na aba Fabricar.
- Sprites `casa_luz` e móveis em uso, e as paredes laterais finas repetidas, podem ganhar acabamento visual depois. Docs de povos e prompts: `POVOS_E_CASAS.md` (entregue à parte; guardar em `docs/`).
- Casa por dentro (cena própria, como as cavernas): logo depois das lendas (decidido).
- Cama: sprites "desarrumada" e "seca" convertidos, ainda sem uso (ex.: cama velha depois de muitos dias); baú aberto e bancada em uso também.
- Dormir não checa "perigo por perto" (ainda não há animal hostil); entra com a caça (5C).
- Chuva desenhada continua caindo na tela mesmo embaixo da copa (só o efeito na resistência muda).
- Teiú nadando: desenho simples (só o dorso + marola); sprite próprio se incomodar.
- App instalável: o service worker já existe (A1); falta **confirmar no Android real** a abertura, o cache e a atualização (Fase 13).
- Cavernas: cantos internos do autotile (4 peças da folha) ainda não usados; rios rasos/fundos dentro da caverna (previstos) ficam para depois.
- Esmeralda e diamante estão nas cavernas grandes da ilha por enquanto (o documento previa o continente, 6A); usos: trocas (6B) e ponta de diamante (fim de jogo).
- Ícone da lanterna é provisório (o do quartzo). Decoração `crystal_quartzo` usada como veio grande.
- Cristal solto (pega com a mão) é uma exceção à regra "cristal só com platina", para a caverna render algo antes da platina.
- Monte de madeira da praia (`wreck_drift`): já convertido, falta espalhar como decoração/pista (6D).
- Ícone do kit da canoa nova é provisório (a canoa reduzida).
- Manchas: o remo ainda mancha onde passa POR CIMA do casco (fora dele, não).
- Facão como arma (dano em animais) entra com a caça (5C).
- Uso da prata além do facão: anzol de prata e trocas (5C/6B).
- Argila não volta depois de pega (há bastante); se faltar, fazer reaparecer depois das chuvas.
- Retratos dos cartões de personagem: conferir no navegador real (recorte do quadro parado, CSS).
- Mel (`item_honey`) ainda não é item: quando entrar, +18 fome, +15 energia, +8 vida.
- Trocar de personagem pelo terminal muda só o visual (as qualidades são as do início da partida).
- Clima: sapos buscando poças à noite/na chuva; vento desviando o voo de aves e morcegos.
- Minhocas no chão úmido na chuva (isca), sanhaço e garça indo atrás delas (entra com a pesca, 5C).
- Copas translúcidas quando o personagem passa atrás de árvore grande.
- Diagonais: quadros 1 e 3 repetem a perna da frente (regerar se incomodar).
- Ícone da canoa no mapa só depois de achar/fabricar (hoje: CONFIG.MAP_SHOW_CANOE).
- bush_berry vira planta venenosa (caça/confusão).
- Coco: derrubar com vara ou subir no coqueiro (com ferramenta).

## Decisões permanentes
- Fontes de verdade: este ROADMAP + os testes. A cada rodada, conferir o código contra o ROADMAP (ex.: `CONFIG.MAP_SHOW_CANOE` ligado é temporário de propósito).
- Simulação longe da câmera (fogo, forno, vilas, viagens) sempre em lógica pura, testável sem navegador.
- Pistas no mundo (fumaça, trilhas, destroços) antes de texto em balão (6A–6D).
- Canoa: a quebra no mar segue a regra da tábua/morte mesmo depois da S4.
- Mobile: só em paisagem; teclado e toque convivem; o toque alimenta o mesmo `Input` (sem regras duplicadas).
- Remo: eterno (sem desgaste).
- Morte: nunca apaga o save; os itens ficam numa trouxa onde o jogador morreu.
- Objetos colocados (fogueira...) não se retiram.
- Ordem: S1 → P1 → 4d.1 Fogo (+S2) → 4d.2 Ferro → 4e.1 Nobres → 4e.2 Ajustes + C1 Canoa → R1 Refatoração ✔ → 5A Cavernas ✔ → 5B → S3 → 5C → S4 → 6A… → 5A → 5B → S3 → 5C → S4 → 6A…
- **Ritual das lendas só no 400x400** (ametista só nas cavernas): decidido, o 200x200 não muda.
- O mapa **200x200 não recebe mais conteúdo novo**: platina, continentes, vilas e ilhas de vila só no 400x400.
- O gerador v2 segue sendo alterado no lugar (um jogador só); o save avisa quando o mundo mudou. Congelar numa v3 quando houver outros jogadores.
- Teclas de depuração ficam no terminal (não no teclado do jogo).

## Expansão planejada — fauna e geografia

- Continentes não exigem mapa único: compor massas terrestres contínuas com regiões de 400×400, bordas coerentes, rios compartilhados e transições a pé, preservando carregamento incremental e neblina. A ilha central continua ponto de referência; regiões podem ter grandes ilhas, arquipélagos ou segmentos continentais. Lagos grandes e vegetação de água doce precedem capivaras, jacarés e sucuris.
- Jiboia: segmentos que seguem trajetória, emboscada, constrição sem veneno, fome/saciedade; reaproveitar a locomoção na sucuri, semiaquática. As presas respondem naturalmente, sem depender do jogador.
- Onças são uma espécie, Panthera onca; variante melânica por semente, habitat e ID persistente. Pelagem não altera atributos arbitrariamente; camuflagem contextual. Probabilidades propostas (não prevalência universal): Caatinga 40,7%, Cerrado 17%, Mata Atlântica 14,6% como referência de jogo, Pantanal 0%; bioma frio sem ocorrência. Densidade baixa, território amplo, repouso, emboscada, perseguição curta, natação; caça por fome e saciedade. Sprites em quatro direções, caminhar, correr, furtividade, ataque, nado, repouso. Conquistas Rainha da Mata e Sombra da Mata por observação, sem precisar matar.
- Catálogo e critérios de conquistas: [CONQUISTAS.md](CONQUISTAS.md). Adicionar eventos conforme funcionalidade e revisar o Diário na 0.4.6c. A migração de mundos antigos segue prioridade reduzida durante testes, sem conversão automática de gerador.

### Diretrizes da pesquisa de fauna
- [DIARIO_FAUNA.md](DIARIO_FAUNA.md): pesquisa interna para orientar curiosidades e comportamento. Fontes permanecem apenas no documento, não no jogo. Priorizar jogabilidade, naturalidade e desempenho em vez de simulação científica exaustiva.
- Revisão inicial na 0.4.6c, revisão final na 0.5.0h, incluindo todas as espécies novas e antigas. Preservar mecânicas existentes até o respectivo refinamento.

## Mundo Vivo — Identidade Viva (12/12/2026)

- Catálogo 1.0.0 disponível e validado isoladamente; integração ainda não iniciada.
- Plano técnico, matriz de compatibilidade, migração de saves, fases IV-0–IV-6 e testes: [IDENTIDADE_VIVA.md](IDENTIDADE_VIVA.md).
- Preservar papéis, nomes de saves antigos, IDs de entidade, fingerprint, identidade persistente, agenda, combate/fuga, diálogos, lendas e economia. Sem amputações, tremores ou novas adaptações de mobilidade.
- Descobertas condicionadas ao conhecimento (0.4.7g): esconderijos de pertences em cavernas; pista permanente e coleta única. Próximas extensões: objetos perdidos com devolução, abrigos e locais ocultos, rotas verificadas, sinais de fauna rara, receitas e lendas com alvos válidos. Ver [IDENTIDADE_VIVA.md](IDENTIDADE_VIVA.md).
- Versões: 0.4.7a (IV-0/1), 0.4.7b (IV-2), 0.4.7c (IV-3), 0.4.7d (IV-4), 0.4.7e (IV-5), 0.4.7f (IV-6); subrodadas conforme testes. Não cancela etapas anteriores.


## Mundo Vivo — O Veterano (0.4.8)

Planejamento aprovado em 12/12/2026: [VETERANO.md](VETERANO.md). Frente seguinte à 0.4.7g, sem cancelar as demais pendências.
- 0.4.8a1 — ✔ atlas de oito direções, 40 quadros, correção frontal, contrato e testes de arte; marcha em cenário real na 0.4.8a2.
- 0.4.8a2 — ✔ encontro raro e único, exploração autônoma por terra conectada, inspeção ambiental e saída apenas fora de vista, sem limite forçado enquanto acompanhado; versão inicial sem presentes, validação em campo pendente.
- 0.4.8b — ✔ diálogo reutilizável com respostas, 32 situações autorais, escolha persistente e cancelamento sem resolução; teclado, mouse e toque.
- 0.4.8c — ✔ memória, afinidade, presentes condicionais, 40 novas situações (72 acumuladas), correção visual e de ritmo no vau; sem alteração da personalidade fixa.
- 0.4.8d — ✔ descobertas condicionadas do Veterano em cavernas verificadas, recompensas raras, coleta única, diário e cinco indicadores transitórios de afinidade.
- 0.4.8e — ✔ escolhas contextuais e sinais dos moradores, voz individual, afinidade persistente, memória de resposta e paginação de falas longas; preservados os catálogos, histórias, ofícios e serviços.
- 0.4.8f — ✔ catálogo final de 120 situações, memória de falas vistas, conquista secreta, cameo discreto sem identificação e revisão automatizada; balanceamento prolongado e Android físico pendentes.

O Veterano não é um quinto personagem jogável, não recebe perfil procedural e não é companhia permanente. Atlas, presença física, integração com renderizador e persistência global implementados. Diagnóstico: `veterano chamar`, `veterano status`, `veterano cancelar`. 125 situações implementadas (120 no núcleo f, +5 sobre companheiros em g3–g5), com 375 escolhas, memória, presentes e afinidade persistente. Acampamento portátil h1–h2 implementado. Prólogo 0.4.9a–c implementado; validação física pendente.

### Companheiros pessoais do Veterano — 0.4.8g

Decisão de 13/12/2026: integrar os gatos de Kevin como personagens especiais ligados ao Veterano, no máximo dois por encontro. Composições válidas com todos os assets aprovados: sozinho, Eva, Dolly, Eva + Dolly, Marvel + Marvin. Os irmãos nunca aparecem separados; cada gato conserva sua personalidade. Não são pets recrutáveis, não sofrem morte nem geram loot. A composição é determinística e persistida. A dica “Paciência felina”, ensinada em diálogo contextual com relação cordial ou confiança, duplica permanentemente o ganho de confiança por oferta aceita ao gato-do-mato selvagem.

| Versão | Implementação | Situação |
|---|---|---|
| 0.4.8g1 | Revisão visual e normalização do atlas de Eva, catálogo, presença única e escala de filhote | Concluída |
| 0.4.8g2 | Movimento autônomo, seguir/explorar/retornar, colisões e saída conjunta fora de visão | Concluída |
| 0.4.8g3 | Proteção, interações, diálogo contextual e aprendizado felino persistente | Concluída |
| 0.4.8g4 | Vaus, limites de cenas, transferência regional, restauração e QA | Concluída |
| 0.4.8g5 | Dolly, Marvel e Marvin; dois simultâneos, dupla indivisível, personalidade/arte e testes de grupo | Implementada |

Especificação em [COMPANHEIROS_VETERANO.md](COMPANHEIROS_VETERANO.md). As rodadas 0.4.8e–f fecharam o núcleo do Veterano. Segue o bloco g, antes da sequência 0.4.9 (prólogo).

### Acampamento portátil do Veterano — aprovado 0.4.8h

Ideia de 13/12/2026: barraca elevada portátil, verde-oliva, equipada com cobertura e entrada acessível para o Veterano e até dois companheiros. Acampamento temporário em clareira segura, com fogueira externa opcional em noite seca. A IA procura local, monta, abriga/descansa, reúne os gatos e desmonta; não cria base permanente nem item saqueável. Ver [VETERANO.md](VETERANO.md). Aprovado pelo criador: desmonta e guarda na mochila ao partir, sem estrutura fixa ou resíduos. Posterior à g5, antes do prólogo.

| Versão | Implementação | Situação |
|---|---|---|
| 0.4.8h1 | Artes definitivas aberta/fechada, posições internas reservadas, implantação experimental, colisão e ordenação visual | Implementada; teste de sessão aprovado |
| 0.4.8h2 | IA de acampamento por clima/horário, abrigo autônomo dos gatos, fogueira, desmontagem, persistência e QA | Implementada; sessão aprovada |

## Primeira experiência — Prólogo e adaptação (0.4.9a–c)

Registrar após as rodadas do Veterano e antes da expansão 0.5.0, sem cancelar etapas anteriores. Detalhes: [EXPERIENCIA_INICIAL.md](EXPERIENCIA_INICIAL.md).
- [x] 0.4.9a — chegada à praia segura, sem alterar a geração dos mapas; 48 horas de jogo de trégua de precipitação para partidas novas e revisão do objetivo introdutório.
- [x] 0.4.9b — prólogo breve: mar revolto, fade, personagem à deriva agarrado a destroço, fade e início na praia real; pensamento do personagem ao despertar sugere uma primeira ação de sobrevivência, sem missão obrigatória; pulável, leve e sem consumo de tempo/vitais.
- [x] 0.4.9c — variantes dos quatro personagens, respeitando as biografias; teclado, mouse e toque simulados, movimento reduzido e cache offline simulado.
- [ ] QA em aparelho físico Android/iOS, instalação PWA offline real e balanceamento de sobrevivência prolongada em mais sementes. Não declarar a rodada como homologada em aparelho real.
- Próxima expansão após validação e 0.4.9i: 0.5.0a; manter as pendências anteriores de Identidade Viva/Mundo Vivo.

### Auditoria de mecânicas — 0.4.9d
- [x] Regressão náutica: receita de reforço, multiplicador de durabilidade e limites de busca de margem corrigidos.
- [x] Persistência de natação e deriva; marcadores opcionais, validação semântica e recuperação segura sem alteração da versão do formato de save.
- [x] Estuário: comportamento específico, escalada e captura de crustáceos restaurados; regeneração e compatibilidade com saves históricos verificadas.
- [x] Recuperação da cobertura de testes de estuário e atualização de asserções legadas.
- [ ] QA prolongada: economia de sobrevivência em várias sementes e personagens; longo prazo do Mundo Vivo, viagens e interação de clima, acampamentos e fauna.
- [ ] QA em aparelho físico, incluindo perda de foco, retomada, desempenho, toque e instalação offline.
- Relatório e comandos: [QA_0.4.9d.md](QA_0.4.9d.md).


### Estabilidade e balanceamento (0.4.9e–h, antes de 0.5.x)

- [x] 0.4.9e — amostragem de oito chegadas, 36 cenários de vitais, duas aldeias em 30 dias de clima natural e controle aberto; seis checkpoints de acampamento; correções de cansaço, cataplasma, guia e preferência de recursos. Ver [QA_0.4.9e.md](QA_0.4.9e.md). Economia medida, sem alterar suas regras.
- [x] 0.4.9f — calibrar economia e IA: metas de abastecimento, trabalho essencial sob chuva moderada, necessidades críticas, prioridade de despensa e clima por intervalo na abstração. Comparação A/B: 3 sementes de 30 dias (natural e aberto) + 2 sementes em Seca/Trovoadas. Fontes, custo, migração e formato de save preservados. Carência reduzida, escassez ainda possível; balanceamento prolongado em campo permanece pendente. Ver [QA_0.4.9f.md](QA_0.4.9f.md).
- [x] 0.4.9g — QA ampliada: circuito de 10 travessias preparadas pelo motor em 9 regiões, 2 replays, portabilidade, companhia, conflito sede/chuva/ameaça, render Canvas e regressões. Testes em Node, não FPS de aparelho. Ver [QA_0.4.9g.md](QA_0.4.9g.md).
- [ ] 0.4.9h — QA em Android físico/PWA offline, partida prolongada sem atalhos e ajuste final de balanceamento. Pré-QA automatizada aprovada em 800×450 e 640×360 (toque, inventário, retrato bloqueado, saves, SW/boot simulados, menu desktop); sem homologação física. Avançar para 0.5.x conforme o roteiro anterior após validação e fechamento de 0.4.9i.

### Refinamento visual do despertar — 0.4.9i (implementado, 13/12/2026)
- [x] Sequência de poses deitado → sentado → joelho/apoio → em pé para os quatro personagens, usando a praia real, o pensamento existente e transição contínua ao idle. Controlador de poses reutilizável futuramente para sono/descanso, recuperação e NPCs, sem alterar física/vitais/saves nesta rodada. Preservar pular, movimento reduzido, fallback e desempenho; ver [EXPERIENCIA_INICIAL.md](EXPERIENCIA_INICIAL.md).
- [x] Auditar pacote Sprites do prólogo v4: quatro atlas de 448×64, 28 quadros RGBA, idle lateral idêntico ao jogo. Arte apta à integração com ressalvas; ver [QA_SPRITES_PROLOGO.md](QA_SPRITES_PROLOGO.md).
- [x] Integrar e testar 0.4.9i: abertura de 30 s, passagem de tubarão estritamente visual na deriva, poses com âncora fixa e retorno ao idle frontal antes da entrega. Fallback de atlas/terreno estreito, pular, movimento reduzido, saves e cache simulado testados. Ver [QA_0.4.9i.md](QA_0.4.9i.md).
- [ ] Homologação física e balanceamento da 0.4.9h seguem pendentes. Sequência 0.5.x inalterada.

### Mundo Vivo — histórias emergentes (planejamento HE)
- [x] Revisar as dez propostas contra a base 0.4.9e, identificar dependências, incompatibilidades, critérios de aceitação e integração gradual. Ver [HISTORIAS_EMERGENTES.md](HISTORIAS_EMERGENTES.md).
- [x] Adaptar as dez especificações à direção aprovada: narrativa emergente híbrida (eventos observáveis, ações abstratas com consequências e acontecimentos ficcionais de bastidores). Não exigir simulação física de cada acontecimento; evitar contradições, duplicação de recursos e consequências inventadas. Ver [HISTORIAS_EMERGENTES_V2.md](HISTORIAS_EMERGENTES_V2.md), especificação vigente. A história 7 pode narrar caçada bem-sucedida associada ao lote abstrato de carne, sem encenar abate de um animal físico.
- [ ] HE-0 — fundação de situações, fatos locais, decisões, acordos, testemunhas, cooldown, catálogo declarativo e saves (nenhum evento retroativo).
- [ ] HE-1 — 3 (perigo no caminho) e 5 (convite após fartura).
- [ ] HE-2 — 1 (vara e promessa de peixe) e 2 (água na seca); condicionadas à economia estabilizada.
- [ ] HE-3 — 4 (reserva medicinal) e 10 (companhia na trovoada).
- [ ] HE-4 — 6 (talha comunitária) e 7 (descanso da área de caça).
- [ ] HE-5 — 8 (passarela e maré) e 9 (ferro e píer); validar navegação, habitat e custeio antes.
- HE são IDs de planejamento, sem numeração de versão definitiva; após 0.4.9f/g/h e em coordenação com fases 0.5.x existentes. Não criar quests obrigatórias. Uma situação em destaque por vila, progressão autônoma e consequências verificáveis. A revisão documental original não iniciou a 0.4.9f; a rodada técnica posterior concluiu f/g sem ativar histórias.

### Subrodadas 0.4.9i1–i4 — poses, descanso e correção visual (13/12/2026)
- [x] 0.4.9i1 — refinar suspense marítimo (8,8 s; trajeto reduzido e imersão gradual); normalizar escala visual dos quadros intermediários, preservando atlas, âncora e idle. QA automatizada de prólogo aprovada.
- [x] 0.4.9i2 — controlador visual reutilizável de sentar/levantar, independente de física e vitais; unidade e regressão de prólogo aprovadas.
- [x] 0.4.9i3 — descanso ativo em chão seco à sombra, R/controle contextual, energia natural, sem imunidade; interrupção, sprites dos quatro protagonistas, vitais e save testados. Ver [QA_0.4.9i3.md](QA_0.4.9i3.md).
- [x] 0.4.9i4 — corrigir a transição mangue–mar: máscara única de maré/água animada, mistura contínua da salinidade e profundidade recortada nas bordas; preservar terreno, colisão, semente e saves. Ver [QA_0.4.9i4.md](QA_0.4.9i4.md).
- [ ] Futuro: arte seca dedicada, poses adicionais, descanso em outros locais e NPCs; eventual bônus de energia somente após balanceamento. Não incluídos na 9i3.
- Homologação física 0.4.9h e sequência 0.5.x mantidas.
