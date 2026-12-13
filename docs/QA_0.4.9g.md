# 0.4.9g — QA integrada, regressões e pré-QA mobile
13/12/2026 | Base 0.4.9f. Esta rodada amplia cobertura; único refinamento de gameplay após calibração f: entregar carga essencial durante chuva moderada, em vez de permanecer preso à rotina de coleta.

## Circuito de regiões
Teste novo regionCircuit (V5-E-1808-1997): C → N → NO → O → SO → S → SE → L → NE → N → C. Dez preparações reais de travessia com prepareTravel/safeArrival, nove mundos 400×400 e sessões restauradas; rota e tempo avançados pelo teste, não navegados manualmente. Um companheiro vinculado embarcado (identidade transferida conservada), arquivos regionais sem duplicação, carga global intacta, posição marítima válida, necessidades e estoques finitos, validação em cada save. Reentrada N após 14 dias e C após 18 dias; replay de 14 dias em ambos, respeitando janelas de ausência. Nove regiões conhecidas, oito arquivadas, exportação e importação portátil idênticas ao save, recarga final sem replay repetido. O teste de travessia pela UI simulada também passa (cancelamento, erro de geração, falha de gravação e retorno).

## Interferências e performance
Teste novo villageConflict: 9 moradores, despensa vazia, sede urgente e trovoada; moradores não saem à fonte; ameaça imediata vence sede/abrigo; em tempo aberto/chuva moderada, sede urgente volta à coleta. Na última verificação acrescentamos carga sintética de 3 cabaças, provocamos o retorno do NPC à casa sob chuva moderada e conferimos que exatamente as 3 unidades entraram na despensa e saíram da carga. 300 atualizações próximas à vila, 12 renders reais Canvas/Skia, troca de clima, necessidades/estoques validados e roundtrip de save. Orçamento de navegação <=128. Nesta execução: p95 update 2,91 ms e render 22,40 ms, viewport interno 800×450, máximo 128 unidades. Não representa FPS do navegador ou celular. Teste agentsWorld passou com 18 corpos de fauna densa, 600 quadros, sem sobreposição, além de produção, entrega, pedidos de ajuda, refeições, ameaça e socialização. Resultados detalhados [qa/0.4.9g-results.json](qa/0.4.9g-results.json).

## Regressões executadas
Suíte geral e prólogo na f; sessões: optimization, campTransitionStress (6 fases e mesma dupla Marvel/Marvin), veteranCampAuto, companionTravel, aquaticSave, travel, survivalStress, hydration, onboarding, save, saveio. Testes de física/nav, 24 direções cardinais nas 9 regiões, PWA boot/SW simulado, versões, legado e exportação também aprovados. Relações, Identidade Viva, campismo, vitais, geração e colisões preservados.

## 0.4.9h — pré-QA automatizada apenas
| Verificação | Resultado |
|---|---|
| Toque, analógico, inventário, mapa, diálogo, bloqueio retrato (Canvas e entrada simulada) | 36/36 em 800×450; 36/36 em 640×360 |
| Inventário, coleta, ferramentas e persistência | 63/63 em 800×450; 63/63 em 640×360 |
| Menu desktop DOM simulado (1920×1080) | 17/17 após adaptar teste para pular prólogo com Esc antes de F2 |
| Prólogo quatro personagens, teclado/toque e movimento reduzido | aprovado na suíte existente |
| SW/boot, caches, atualização, saves antigos e portátil | aprovação automatizada |
| Android/iOS real, launcher, instalação/desinstalação, offline real, perda de foco/retomada, desempenho em aparelho, jornada real longa | **Pendente**; não simulados como se fossem físicos |

O teste de menu injeta deliberadamente falha de geração e mundo inválido; os erros são esperados e o teste confirma recuperação. A primeira tentativa antiga não concluiu o fluxo, pois F2 é suspenso pelo prólogo; o teste usa Esc agora, tal como o jogador. Não foi modificada a UI do jogo.

A versão 0.4.9h não foi liberada. Para homologação: exportar save antes do teste, abrir/continuar nova e antiga partida, validar prólogo/pular, rotação, toque contínuo, menu, travessia, save, retorno após perda de foco, teste de rede desligada após precache e relançamento pelo ícone do PWA em Android; verificar sessão prolongada com consumo de bateria e memória reais. Sem alteração não testada.

## Reproduzir
```sh
npm run test:world-living
npm run test:mobile-preqa
npm test
npm run test:prologue
```
Os testes browserless usam o harness existente e skia-canvas. Não representam aparelho físico.

## Fechamento e verificação do patch
Suíte geral (83 comandos) reexecutada na versão 0.4.9g após o refinamento de entrega; código de saída 0. As suítes test:world-living e test:mobile-preqa também concluíram com código 0; o teste de entrega foi repetido após a correção. O ZIP cumulativo f–g foi extraído sobre uma cópia isolada da 0.4.9e, a versão tornou-se 0.4.9g e os testes economyBalance e villageConflict passaram nessa cópia. Nenhuma história emergente foi ativada, nenhuma imagem foi substituída, formato de saves preservado.
