# QA 0.5.0d3 — Mortalidade e saciedade
Data: 13/12/2026. Base: d2; patch cumulativo d–d3.

## Implementação
- Caça, captura manual, captura de caranguejo e predação passam pelo mesmo registro de vaga, quando a espécie dispõe de perfil de renovação em V8/V9. Não há loot em predação.
- Um ID só pode abrir uma vaga ativa; remoção imediata de corpo e alvo de interação. Ausências legadas com returnAt convertem-se mantendo o prazo original.
- Renovação em dias e saciedade em horas de jogo independentes; alimento de presas juvenis menor. Felinos grandes 8–72 h, pequenos predadores 5–30 h, jiboia 8–48 h. Conserva as presas já reconhecidas.
- Campos opcionais de saciedade e vida; nenhuma alteração na semente, fingerprint ou gerador. V1–V7 mantêm regras legadas.
- Para as demais espécies, a reposição de vagas ainda é provisória; reprodução, estágios específicos, estoques compartilhados e equilíbrio trófico serão refinados em e–h5.

## Testes executados
- tests/populationLife.test.mjs: fila única, data, remoção sem duplicação, diferença de saciedade, migração de ausências legadas.
- tests/browserless/populationLife.test.mjs: V9, predação sem loot, persistência de saciedade, save antigo.
- tests/browserless/populationV8.test.mjs: V8-E-1808-1997, ave abatida, sapo capturado sem loot duplicado, jiboia e digestão persistente, renovação de ave.
- tests/bigCats.test.mjs e tests/jiboia.test.mjs: comportamento anterior e novos caminhos de predação com intervalo por presa.
- tests/ecology.test.mjs, tests/birds.test.mjs, tests/graxaim.test.mjs, tests/uca.test.mjs, tests/saveValidation.test.mjs, tests/portableSave.test.mjs, tests/version.test.mjs, tests/sw.test.mjs.
- QA automatizada em Node e execução do canvas real no harness browserless. Não representa homologação no navegador físico ou Android, nem equilíbrio ecológico de longo prazo.

Próxima etapa: 0.5.0e, jacarés.
