# PERDIDO — Auditoria de mecânicas 0.4.9d
Data: 13/12/2026. Base: 0.4.9c (após 0.4.8h2 e prólogo a–c).
Escopo: revisão de regressões, testes reproduzíveis e alterações pontuais. Não é uma homologação
exaustiva de todo o jogo. A expansão 0.5.x e as decisões de Identidade Viva continuam no ROADMAP.

## Falhas reproduzidas e soluções

| Prioridade | Falha observada | Correção implementada | Cobertura |
|---|---|---|---|
| Alta | Receita de reforço acessava CANOE.UPGRADE inexistente; interrompia a ação. | Constante única com 10 madeiras nobres, 2 madeiras, 4 barras de ferro e 2 cordas. | Canoa e reforço: testes de sessão. |
| Alta | Construção direta de canoa reforçada recebia durabilidade de uma canoa comum fabricada. | Orçamento comum 3× o inicial, reforçado 6×; recuperação de orçamento ausente de veleiro 12×. Reforço no banco conserva o mecanismo de desgaste/reparo existente. | Testes de orçamento, construção, reforço. |
| Alta | Salvar na natação ou à deriva e recarregar devolvia o jogador ao começo do mapa. | Marcadores opcionais de água e deriva; restauração pelo mapa/fingerprint e pelo estado da embarcação; caminho à margem recalculado com limite de 50 tiles, sem confiar em um percurso contido no arquivo. Posição impossível conserva fallback seguro. | Natação, naufrágio, recarga, validação, energia, chegada à costa e save legado sem marcador. |
| Alta | O guaiamum procurava refúgio na preamar mesmo em terreno seco; o aratu já não escalava raízes. | Recuperado o comportamento específico da 0.4.3d: uçá reage à preamar, guaiamum reage a inundação/percepção, aratu sobe e desce gradualmente. | Cenários históricos do estuário e do uçá, escalada e recarga durante escalada. |
| Alta | Captura furtiva restrita ao uçá, embora outras duas espécies tivessem alimentos e recursos próprios. | Recuperada captura de crustáceos por comportamento, alcance e alimento da espécie; impede captura durante refúgio/subida/descida, usa mãos livres, postura e visibilidade; agenda renovação ecológica. | Captura das três espécies, alimentos e renovação em testes históricos. |
| Média (QA) | Dois testes referenciados por package.json estavam ausentes. | Recuperados testes originais de geração e compatibilidade do estuário e adicionados testes autônomos de coleta, maré, renovação, pesca e persistência. | npm test e test:mechanics; save legado opcional em test:estuary:legacy. |
| Média (QA) | Testes antigos de canoa e abelha pressupunham menu antigo e primeira interação direta. | Atualizadas asserções para refletir menu de embarque/reparo e observação inicial do Diário da Fauna, sem alterar jogabilidade. | Canoa e 16 colônias defensivas. |

## Preservação

- Sem alteração de gerador, assets, personagens, prólogo, IA de acampamento ou catálogo de NPCs.
- A versão/estrutura fundamental de saves é mantida. Os marcadores são opcionais; saves antigos sem marcadores conservam o comportamento anterior.
- A durabilidade numérica explícita de uma embarcação já salva é respeitada. Uma canoa reforçada construída antes desta correção pode conservar o orçamento antigo; não há migração presumindo se foi construída diretamente ou reforçada depois.
- Posição incompatível ou mapa divergente retorna à posição segura em vez de confiar em dados aquáticos inválidos.
- Saves históricos de 0.4.2c (veleiro), 0.4.3a (manguezal), 0.4.3b (marés), 0.4.3c (uçá) e 0.4.3d (estuário) foram usados em testes de regressão. Não são redistribuídos no patch.
- Atualização de versão e cache para 0.4.9d. Substituir apenas os arquivos do patch sobre 0.4.9c.

## Testes executáveis

```sh
npm test
npm run test:mechanics
npm run test:prologue
# Opcional: arquivo histórico original, fornecido separadamente
OLD_TEST_SAVE=/caminho/Perdido-Teste-Uca-0.4.3c.perdido npm run test:estuary:legacy
OLD_TEST_SAVE=/caminho/Perdido-Teste-Mares-Manguezal-0.4.3b.perdido npm run test:uca:session
```

**Resultado da rodada:** npm test (81 comandos de suites, mais geração do estuário importada), npm run test:mechanics e npm run test:prologue concluídos com código de saída 0. Canoa: 51/51; natação: 23/23; service worker: 20/20. Os cinco cenários históricos também passaram. Foram exercitadas 51 suites distintas de sessão selecionadas, incluindo as históricas e as novas; não equivale a toda a coleção de testes.

Além das suites acima, foram exercitadas sessões simuladas do motor para construção, mineração/
ferramentas, inventário, necessidades, clima, caça, cultivo, furtividade, percepção, NPCs e Identidade
Viva, companheiros, acampamento do Veterano, navegação, ecologia, saves e viagens. Não confundir o
harness de sessão sem navegador com teste visual em dispositivo físico.

## Pendências de validação e propostas (sem alterar gameplay nesta rodada)

| Risco potencial | Proposta | Prioridade |
|---|---|---|
| Sobrevivência demasiado fácil ou difícil conforme semente, clima ou personagem. | Simular vários dias de jogo com sementes e quatro perfis, medindo acesso inicial a água, alimentos, abrigo, gastos de energia e distância segura. | Alta |
| Sobreposição de estados de IA: chuva, abrigo, fuga, pesca, sono, acompanhamento e travessias. | Testes combinatórios de estados e jornadas prolongadas; verificar que agentes retomam objetivo válido após interrupções. | Alta |
| Salvamento em transições, estruturas e marés extremas. | Matriz de roundtrip por cena/bioma/horário, inventário e companheiros; simular interrupção abrupta entre operações. | Alta |
| Queda de FPS, memória, controles de toque e atualização de cache em dispositivos móveis. | Testar Android físico e, se disponível, iOS; comparar FPS, retomada em segundo plano e instalação offline real. | Média/alta |
| Economia de longo prazo e exploração das nove regiões. | Simulação/partidas prolongadas de escassez, reposição, comércio, desgaste, população e fauna; ajustar parâmetros somente após medir. | Média |

O objetivo é fechar QA de 0.4.9 antes de ampliar os sistemas na 0.5.x. Os pontos pendentes são
riscos de cobertura/balanceamento, não falhas confirmadas.
