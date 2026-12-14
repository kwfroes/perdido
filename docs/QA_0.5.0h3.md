# QA — 0.5.0h3
Patch incremental sobre 0.5.0h2. Nenhum PNG ou gerador alterado.

## Testes aprovados
- `tests/remainingFauna.test.mjs`: oito perfis novos, recrutamento, maturação, persistência de postura, migração conservativa, barreira aquática, extinção e tolerância a relógio fracionário.
- `tests/wildStocks.test.mjs`: capacidade local, componentes separados, salinidade, intervalos e recuperação após ausência, solo, compatibilidade com V1–V7 e persistência.
- `tests/browserless/remainingFauna.test.mjs`: sessões com motor e Canvas reais da semente V9-E-1808-1997 (seis espécies), Nordeste (escorpião) e Norte (gralha/pinguim); render, save, maturação, cancelamento de postura da coruja, proteção dos juvenis de crustáceos, sazonalidade e capacidade. Pesca no lago, esgotamento, ausência de gasto de isca em estoque vazio, reapertura, recuperação, arpão sem duplicação e minhocas.
- Regressões de unidade: mammalLife, reptileLife, populationLife, riverHunters, ecology, birds, penguins, uca, estuary, tides, saveValidation (22 rejeições semânticas), faunaDiary. animals --quick: 373/373.
- Regressões de sessão: populationV8, riverHunters, hunt, gear (54/54), birds, bees (22/22), defensiveBees, estuary, coldFauna, penguins, populationLife, mammalLife e reptileLife.
- Saves portáteis legados V4 de marés/manguezal (0.4.3b) e uçá (0.4.3c): captura, renovação, marés, três crustáceos, bancos de ostras, pesca salobra, assados e reimportação.
- Versionamento 20/20 e service worker 25/25.

## Limites
- V8 e V9 recebem o novo ciclo. V1–V7 conservam as regras de renovação e coleta anteriores.
- Não há reprodução local de pinguim. O escorpião tem ciclo disponível quando a ecologia registra sua remoção; não se acrescentou uma ação de caça.
- A fase larval dos crustáceos e ninhos sem prop compatível são abstratos; nenhum sprite foi criado.
- Peixes e minhocas usam estoques de oportunidades por componente conectado dentro de setor de 8×8 tiles; não são simulação de biomassa. Colônias e bancos existentes não foram substituídos.
- O débito de pesca natural e de trabalho dos NPCs será assunto da h4. Não foi executada a suíte integral, homologação física ou balanceamento de longo prazo.
