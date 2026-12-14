# QA — 0.5.0d — Capivaras (13/12/2026)

Base: 0.5.0c. Gerador padrão V9; V8 permanece ativo anterior. O relevo V10 e a proposta cartográfica são apenas planejamento, sem alteração do terreno ou da neblina nesta versão.

## Implementação
- Capivaras em grupos de 3–5 e até seis grupos por região V9 de 400×400; margens vegetadas de água doce, excluídos ambientes frios, salobros, mar e corredeiras. Fluxo de aleatoriedade independente, IDs acrescentados ao fim da fauna.
- 16 quadros de sprite original: repouso, vigilância, caminhada, corrida, alimentação e nado. No nado, imagem recortada na linha d'água e marola.
- Percepção visual/auditiva, alerta local intragrupo, fuga com navegação e colisões, nado próximo à margem, retorno à terra, bebida, pastejo com cooldown e repouso. Capivara elegível como presa da onça; não domesticável.
- Caça usa sistema existente: quatro pontos de vida, três porções de carne e um couro, assado no fogo. Ícones genéricos de carne reutilizados. Renovação territorial de animais caçados em 12–20 dias de jogo, sem criar filhotes simulados.
- Diário: 35 espécies e 105 curiosidades. Saves não mudam de schema; novos animais são derivados da semente. Estado transitório de fuga recalculado após recarga.

## Testes executados
| Teste | Resultado |
|---|---|
| tests/capybaras.test.mjs | 9 regiões V9, 180 animais em 45 grupos; V8 central sem capivaras; IDs/posições anteriores/sinais idênticos; fingerprint central 68a05008; habitat e determinismo |
| tests/browserless/capybaras.test.mjs | Sessão real sem navegador: fuga com colisões, alerta, nado, retorno à margem, bebida, pastejo, repouso, exportação/importação, recarga ferida, save anterior sem capivaras, caça, couro, assado e renovação |
| tests/animals.test.mjs --quick | 281/281 verificações de sprites, geração e simulação |
| tests/faunaDiary.test.mjs | 35 espécies, 105 curiosidades, registro e persistência |
| tests/bigCats.test.mjs | Regressão de predadores, variantes, caça, saciedade, oclusão e defesa |
| tests/version.test.mjs; tests/sw.test.mjs | Versionamento e cache PWA |

Mundo de referência: V9-E-1808-1997. Capivaras por região: NO 23, N 0 (frio), NE 25, O 14, C 26, L 18, SO 23, S 26, SE 25. V8-E-1808-1997: 0. Captura real da sessão: qa/0.5.0d-capivaras.png.

## Limites
Não foram realizados testes físicos em Android, balanceamento prolongado e encontros naturais com predadores em todas as regiões. A revisão integrada está prevista para 0.5.0h. Mergulho totalmente submerso e reprodução familiar com filhotes não estão implementados. Não houve alteração no gerador, na hidrografia ou nos mapas existentes. V10 será ativada somente após QA; saves antigos manterão sua versão original.
