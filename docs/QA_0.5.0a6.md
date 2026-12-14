# QA — 0.5.0a6 — grandes lagos V8

Aplicar sobre 0.5.0a5. V8, 400×400, usa a mesma pipeline regional com opt-in exclusivo: bacias internas irregulares preenchidas pela drenagem, teto de depressões naturais aumentado de 500 para 2.600 tiles; lagoas comunitárias maiores quando relevo/área permitem. Preserva costura e faixa costeira, não converte água salgada e usa as regras de margens, profundidade e água doce já existentes. V7 mantém seus mapas e saves; V6 vira legado sem remoção. 200×200 permanece fora da expansão geográfica. Nenhuma nova fauna, rio ampliado independente, cisterna visual ou população ampliada.

## Geração real — semente 1808-1997

| Região | Bioma regional | Tiles de lago | Maior lago | Lagoas em ilhas comunitárias |
|---|---|---:|---:|---:|
| NO | manguezal | 6586 | 1691 | 4 |
| N | mata | 5156 | 1046 | 5 |
| NE | mata | 6054 | 1317 | 1 |
| O | caatinga | 8015 | 1440 | 1 |
| C | mata | 4941 | 1370 | 2 |
| L | mata | 4671 | 1184 | 1 |
| SO | gelo | 12322 | 2550 | 2 |
| S | mata | 7991 | 1090 | 3 |
| SE | mata | 6092 | 1394 | 4 |

Nove regiões com pelo menos um lago acima de 500 tiles; 23 ilhas comunitárias com lagoa, 12 comunidades ocupadas, 11 com água doce e uma dependente da chuva. V7 tinha 11 comunidades, 6 com água doce. A região de gelo usa a lógica já implementada (lagos classificados como água doce); congelamento de lagos não faz parte desta rodada.

## Validações executadas
- `node tests/lakes8.test.mjs`: geração de nove regiões, margens doces sem salinidade, casas em terra, nenhum objeto sobre lago, costuras simétricas, biomas, determinismo; fingerprints das nove regiões da V7 1808-1997 preservados (execução separada do bloco de legado).
- `COMMUNITY_ROOTS=V8-E-1808-1997 node tests/browserless/communityHabitat.test.mjs`: 12 comunidades, 1.309 estações alcançáveis, 60 ensinos, 9 saves restaurados, quatro biomas.
- `CODE=V8-E-1808-1997 node tests/browserless/regionCircuit.test.mjs`: 10 travessias marítimas, 9 regiões, 2 replays, companheiro único e save portátil.
- `CODE=V8-E-1808-1997 node tests/browserless/hydration.test.mjs`: 49/49.
- `node tests/browserless/menu.test.mjs`: 17/17; landing e economia unitária aprovadas.
- Dados brutos: [qa/0.5.0a6-results.json](qa/0.5.0a6-results.json).

Não é homologação física Android nem teste anual populacional em V8. Não foi aumentado o limite de 10 NPCs. A 0.5.0b mantém a travessia terrestre; 0.5.0c restante trata rios, vegetação e habitats aquáticos.

Regressão adicional: 9 regiões da V8-E-QKTB-3QQP, todas com lago maior que 500 tiles, 29 ilhas comunitárias com lagoa e 12 comunidades; maior lago observado 2.614 tiles (a união de depressões e fechamento de estreitamentos pode superar o teto da etapa inicial). Testes de gerador V1 (363/363), V3 (238/238), mangue (28/28), frio (27/27) aprovados. Suíte `npm test` completa da base a5 aprovada; a6 validada pelos testes direcionados e integrados acima, não por uma segunda execução completa da suíte.
