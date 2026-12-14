# QA 0.5.0d2 — Capivaras e ciclo de vida
Data: 13/12/2026. Base: 0.5.0d1. Entrega cumulativa com d3.

## Implementação
- Perfil de ciclo de vida compartilhado e opcional, com nascimento, origem, maturação e migração por vaga.
- Capivaras com dois adultos no grupo: nascimento em vaga disponível após 12–20 dias. Filhote cresce em 12 dias, fora da vista e quando couber o corpo adulto.
- Se o grupo perdeu o par, apenas adulto de outro grupo conectado (mínimo de três adultos na origem). Sem fonte conectada, repetir avaliação em quatro dias. Migração abre vaga no doador, sem aumentar população.
- Sprite juvenil coerente com o adulto: 16 poses, 34×24 por quadro, caminhada, corrida, descanso, alimentação e nado. Colisão e loot próprios.
- Fila por relógio absoluto, atualização em intervalos e no retorno regional; não simula morte/caça distante.

## Testes executados
- tests/populationLife.test.mjs: nascimento, coesão com adulto, velocidade terrestre e aquática, atraso por colisão, crescimento, capacidade, imigração real, isolamento e fila idempotente.
- tests/browserless/populationLife.test.mjs: jogo real V9-E-1808-1997, renderização e colisões, save portátil, rejeição de maturação inválida, caça com loot juvenil, crescimento.
- tests/browserless/capybaras.test.mjs: reprodução do teste anterior de fuga, nado, alarme, retorno à margem, pastejo, sede, sono, ferimento, caça, cozimento, save e renovação.
- tests/animals.test.mjs --quick: sprites e simulação da fauna.
- Captura real do canvas: docs/qa/0.5.0d2-filhote.png.

## Limites
Não há sexo individual explícito, gestação ou ninhadas múltiplas. Imigração é deslocamento abstrato fora da área ativa, dentro da mesma região e em corredor de habitat válido. O ID representa a vaga; não um indivíduo eterno. Não houve QA física em Android nem balanceamento prolongado.
