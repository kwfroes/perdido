# QA — 0.5.0d1 — Cartografia inicial (13/12/2026)

Base: 0.5.0d. Patch cumulativo inclui todos os arquivos da 0.5.0d e esta rodada; aplicar sobre 0.5.0c (ou 0.5.0d). Geradores ativos V8/V9, mapas regionais 400×400; V1–V7 e mapas sem atlas preservados.

## Implementação
- Carta geográfica da região Central: identifica a ilha do ponto de nascimento utilizando conectividade terrestre e água doce interna (lagos, rios, vaus). Faixa de mar até oito tiles, exclusivamente através de água salgada, sem atravessar terra de outras ilhas.
- Máscara exata por tile para o mapa local; miniatura de 100×100 para mapa mundial. A carta não altera gerador, fingerprint, objetos, inventário, fauna, habilidades, GPS ou descobertas reais.
- Exploração real continua separada. Pontos de interesse, vilas, cavernas e canoa não são desbloqueados pela carta; recursos e NPCs não aparecem. Porcentagem exibida representa exploração efetiva, não área cartografada. Outras ilhas e regiões continuam ocultas até visita real.
- Save mantém campo opcional atlas.birthChart (10.000 caracteres, miniatura da Central); máscara local derivada da semente. Saves 0.5.0d em Central ganham a carta na primeira recarga; saves antigos em outra região ganham a carta na próxima visita à Central, sem carregar a região vizinha antecipadamente. Ida/volta preserva mapa e histórico. Save v1 permanece.
- ROADMAP inclui 0.5.0d2/d3 e 0.5.0h1–h5 (planejamento de ciclo de vida e ecologia compartilhada); não implementados nesta rodada.

## Testes aprovados
| Teste | Resultado |
|---|---|
| tests/birthCartography.test.mjs | Ilha sintética (ilha vizinha a 1 tile, lago, faixa, ilhota desconectada), V9 e V8 1808-1997 e outra semente V9, 100% da terra natal, todas as outras ilhas ocultas na carta, impressão digital e migração de save |
| tests/browserless/birthCartography.test.mjs | Canvas real V9, mapas local/mundial, POI secreto, exploração/XP intactos, save portátil e recarga; 1000×650 e 390×844 |
| tests/browserless/atlas.test.mjs | Regressão de mapas e navegação V3 |
| tests/regions.test.mjs; tests/optimization.test.mjs | Envelope atlas, transição, máscara, cache, serialização |
| tests/browserless/landTravel.test.mjs | V8, travessias marítimas/terrestres, pet, veleiro, rollback, relógio e save portátil |
| tests/browserless/explorationGear.test.mjs | Luneta, GPS, equipamentos, exploração, save |
| tests/portableSave.test.mjs; tests/saveValidation.test.mjs | Roundtrip e validação semântica |
| tests/version.test.mjs; tests/sw.test.mjs | 20/20 verificações de versão e 25/25 PWA |

## Resultados da semente 1808-1997
| Gerador | Terra natal visível | Mar inicial | Terra de outras ilhas oculta | Terra natal não revelada | Fingerprint |
|---|---:|---:|---:|---:|---|
| V9 | 55492 | 9153 | 5935 | 0 | 68a05008 |
| V8 | 56565 | 9154 | 5795 | 0 | 22bb473e |
| V9 COSTA-TESTE | 67429 | 10062 | 2584 | 0 | 05ac3ba0 |

Valores em tiles. O mapa novo inicia com 29 células de exploração real na posição inicial (0,3%); carta é exclusivamente visual.

Capturas do motor: qa/0.5.0d1-ilha-natal.png, qa/0.5.0d1-mundo.png, qa/0.5.0d1-mobile.png.

Limites: QA automatizada Canvas e testes de lógica; não executado Android físico. Não houve alteração de mecânica da fauna nesta rodada; os testes da 0.5.0d constam de QA_0.5.0d.md.
