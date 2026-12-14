# QA — 0.5.0b — travessia terrestre continental
Data: 13/12/2026. Base: 0.5.0a6. Aplicar somente os arquivos do patch.

## Escopo
- Ação E/AGIR na borda terrestre declarada entre as duas regiões conectadas do continente (não qualquer ilha/borda). Faixa seca nos dois lados, sem atravessar água.
- Confirmação, energia/hidratação mínimas de 20, chegada a 4 tiles da borda; inventário, relógio, habilidades e identidade globais acompanham o jogador.
- Companheiros em modo seguir, próximos e aptos a caminhar, são transferidos com identificadores persistentes; os demais ficam na região original.
- Embarcações ficam na região original, com posição, casco, desgaste, reparos e carga arquivados. O remo é parte do inventário global. Região sem embarcação não ganha uma de graça.
- Se o destino marítimo já tem embarcação estacionada, a travessia com outra embarcação fica bloqueada para evitar sobrescrita. Sistema atual suporta uma embarcação por região, não uma frota.
- Salvamento transacional em duas etapas; cancelamento, erro de geração, chegada insegura ou falha de gravação não efetivam a travessia.
- Conquista de exploração terrestre. Sem alterar geradores V7/V8, seeds, mapa ou esquema v1 dos saves. Campo opcional de arquivo regional; backups antes de atualizar. Não retornar a executáveis antigos após criar arquivos regionais com embarcações estacionadas.

## Reprodução
- V8-E-1808-1997: continente Leste ↔ Nordeste.
- V7-E-1808-1997: continente Oeste ↔ Sudoeste.
- A ilha central continua insular. Navegue até a região continental, desembarque, encontre a passagem seca na borda voltada à outra região e use E/AGIR. Não são todas as bordas.
- A QA browserless usa a sessão do jogo, menu, input e persistência reais sob ambiente simulado; posiciona barco/jogador/companheiro para preparar cada cenário, sem testar toda a caminhada desde a praia inicial.

## Testes
- `npm run test:land:session` (V8) e `LAND_ROOT=V7-E-1808-1997 npm run test:land:session` (V7): ida e volta, pet único, veleiro estacionado, carga, inventário, relógio, exportação e importação portátil, cancelamento e rollback de quota; rejeição de arquivo com barco inválido.
- Regressão marítima: `node tests/browserless/travel.test.mjs`.
- Validação, atlas e portabilidade: `node tests/regionTravel.test.mjs`, `node tests/regions.test.mjs`, `node tests/saveValidation.test.mjs`, `node tests/portableSave.test.mjs`.
- Versionamento e service worker: `node tests/version.test.mjs` (20/20), `node tests/sw.test.mjs` (25/25).
- Guia de controles, menus, toque simulado e pausa: `node tests/browserless/controls.test.mjs`.
- Homologação manual de caminhada integral, controles físicos de celular e balanceamento prolongado permanecem pendentes.

## Próxima rodada
0.5.0c: rios maiores, vegetação aquática e ambientes de água doce. Lago grande já foi entregue na a6. Mudanças de topologia requerem novo gerador V9, não modificação retroativa de V7/V8. Investigar continuidade hidrológica das costuras sem comprometer travessias terrestres. V8/V9 tornam-se ativos nessa rodada.
