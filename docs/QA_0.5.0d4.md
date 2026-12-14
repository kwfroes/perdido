# QA 0.5.0d4 — revisão artística da fauna e flora aquática
13/12/2026 · revisão da d3, cumulativa desde d.

## Arte e integração
- Capivara adulta e juvenil redesenhadas com ferramenta integrada de geração de imagens. Referências: sprites originais de graxaim e teiú, folhagem do Perdido, fotografias anatômicas/botânicas fornecidas pelo autor e DIRECAO_DE_ARTE.md. Não usar polígonos de protótipo como arte final.
- Atlas adulto 832×34 e juvenil 544×24, 16 quadros cada, largura/altura das células já registradas no motor. Juvenil tem anatomia mais compacta, cabeça proporcionalmente maior e pelagem própria. Atlas de vegetação 256×32, oito variantes originais: duas folhas/duas flores (rosa e clara), duas taboas, dois juncos.
- Importação: recorte 4×4 ou 4×2, escala uniforme para cada animal, alfa binário para contorno nítido, âncora terrestre e linha de água. Não inclui mato, chão ou sombra no animal. Camada de água e efeitos seguem no motor.
- A descrição das plantas usa proximidade e direção do jogador. Quando houver água ao alcance, as opções de beber, encher cabaça e pescar são preservadas e a observação é acrescentada. Não cria loot, colisão, agente ou estado no save. Distribuição e máscara do gerador intocadas.

## Prompt-set de produção
- Adulto: naturalistic organic textured pixel art, top-down orthographic three-quarter facing right, muted earthy brown fur, chromatic dark contour, upper-left lighting; same individual in 4×4 poses: idle, look, walk 0–3, run 0–3, eat (head lowered), rest, swim 0–3. No grass, water, scenery, shadow, text or grid. Final cell 52×34.
- Juvenil: same conventions with distinctive compact infant proportions, relatively bigger blunt head, small rounded ears, short thick legs, warm caramel-brown fur; same frame order, no grass or environment. Final 34×24. Not a reduction of the adult.
- Vegetação: orthographic naturalistic pixel art with botanical anchors #0C2817 #153E21 #356027 #71962F, upper-left light, eight isolated poses in 4×2: two lily pad clusters with V slit and veins, two flower variants pink/cream-yellow, two cattail clumps with brown seed heads, two sedge clumps with slender blades. No water, background, labels, grid or shadows. Final cells 32×32.

## Validação executada
- tests/freshwaterArt.test.mjs: todas as 32 poses distintas, alfa binário, textura, ausência de pixels verdes de mato, posição de apoio/linha de água; 8 plantas distintas, limites de célula e consulta direcional.
- tests/animals.test.mjs --quick: 286/286.
- tests/freshwater9.test.mjs: nove regiões da semente 1808-1997; comparação de fingerprints com a QA da 0.5.0c: nove idênticos. Mesmas quantidades de plantas e vaus.
- tests/browserless/freshwaterArt.test.mjs: 960×540 e 390×700. Atlas carregado no motor, observação via E, hidratação no mesmo menu, itens inalterados, save válido.
- tests/browserless/populationLife.test.mjs: nascimento, renderização do filhote, crescimento, loot, save portátil e predação.
- tests/browserless/populationV8.test.mjs: V8 mantém caça, captura, predação, digestão e renovação.
- tests/browserless/hydration.test.mjs (V9): 49/49.
- tests/version.test.mjs: 20/20; tests/sw.test.mjs: 25/25.
- Inspeção visual de atlas em 4× e capturas reais do canvas: qa/0.5.0d4-comparacao.png, qa/0.5.0d4-capivaras.png, qa/0.5.0d4-ninfeias.png, qa/0.5.0d4-observacao.png, qa/0.5.0d4-mobile.png.

Limite: execução automatizada do jogo em canvas browserless; inspeção visual das capturas em desktop e viewport estreito. Não houve homologação de dispositivo físico nem aprovação artística final pelo autor. Próxima rodada: 0.5.0e (jacarés).
