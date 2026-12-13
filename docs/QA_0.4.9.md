# PERDIDO — Entrega 0.4.9c (cumulativa a–c)

**Data:** 13/12/2026. **Base:** 0.4.8h2. **Tipo:** patch incremental, apenas arquivos novos/alterados.
Extraia na raiz do projeto sobre essa versão, conservando as pastas e permitindo a substituição dos arquivos.
Os sprites referenciados já fazem parte do pacote original; não há vídeo nem asset pesado novo.

## Escopo implementado
- 0.4.9a: ponto de chegada independente do gerador; praia seca caminhável, riscos imediatos avaliados, preferência por recursos próximos e fallback de terra firme. A trégua natural dura 48h de jogo; termina no dia 3 às 06:30 e o clima natural retorna suavemente em 30 minutos. A política não se reinicia ao dormir, recarregar ou viajar.
- 0.4.9b: 25s em três fases, incidente marítimo, deriva e despertar no mundo real, com fades, água, chuva, embarcações e destroços do motor. A cena não avança relógio, IA, inventário, delta, tempo de jogo ou vitais.
- 0.4.9c: Nawa, Cauã, Helena, Mateus; biografias preservadas, pensamento de sobrevivência, opção de pular em qualquer fase, Esc/Enter/Espaço, botão de toque/mouse e início direto se redução de movimento ativa.
- Save: campo opcional onboarding.graceUntil. A versão do formato não foi alterada. Saves antigos não ganham trégua retroativa, não são deslocados e não repetem abertura. Salvar durante a abertura grava a sessão já na chegada: continuar retoma jogável.

## Verificações executadas
| Verificação | Resultado |
|---|---|
| npm run test:prologue | Aprovado: unidade, oito cenários de sessão (quatro personagens, quatro códigos V1/V2/V5 em 100, 200 e 400 tiles, redução de movimento), simulação climática em sono e replay regional, service worker |
| Render de fases | Canvas 2D real (Skia), quadros de mar/deriva/praia e playback integral de 25s; dimensões 960×540, 844×390, 1280×720 |
| Entrada e saída | Esc, mouse, toque simulado e conclusão natural; relógio, posição, itens, delta e vitais preservados |
| Save importado/exportado pelo menu | 27/27 (fixture atualizada para gerador V5 e fluxo de prólogo; importação não o repete) |
| Clima, jogo, save, toque, casa | 17/17, 40/40, 23/23, 36/36, 33/33 nas respectivas sessões |
| Cache offline simulado | 20/20; incluindo módulos novos e destroços após carregamento online |
| Gerador V1/V2/V3 | 961/961, 1112/1112, 57/57; sementes, invariantes e determinismo |
| Outros | onboarding, validação/portabilidade de saves, perfis, marés, travessia regional real, artes náuticas, acampamento do Veterano e companheiros aprovados em suites direcionadas |

## Limitações e achados
- A validação mobile acima é simulada, não homologação em dispositivo Android/iOS. Instalação/retomada offline em aparelho físico e balanceamento prolongado em muitas sementes permanecem no ROADMAP. Não se afirma aprovação de toda a suite histórica.
- Regressão preexistente: tests/browserless/canoe.test.mjs falhou na 0.4.9c e na cópia 0.4.8h2, ambas em js/game/canoe.js:44. CANOE.UPGRADE não existe em js/systems/canoeWear.js. Não foi alterado nesta entrega: precisa de rodada náutica própria. A abertura usa apenas as artes do naufrágio, não a mecânica de reforço real.
- O script npm test da base referencia tests/estuary.test.mjs, que não está no pacote recebido. Foram usadas suites direcionadas; o novo comando npm run test:prologue é autônomo (requer skia-canvas para a sessão browserless).
