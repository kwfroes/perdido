# QA — 0.5.0g
Patch incremental sobre 0.5.0f1 (aplicar na raiz do jogo).
## Escopo
- V9: lontra, martim-pescador-verde e biguatinga; 6 folhas com 88 quadros originais, adultos e juvenis.
- Lontra: andar/correr/nadar, mergulhar, retornar à margem; martim: voo, mergulho rápido e retorno; biguatinga: voo, mergulho, nado e secagem das asas. Fuga de ameaças, observação, caça e ciclo de vida.
- Pesca natural: mancha de margem partilhada pela fauna, 90 minutos de recuperação; sem alteração do estoque de pesca do jogador.
- Novos registros no Diário, 40 espécies / 120 fatos. V8 e fingerprint/IDs anteriores da V9 permanecem intactos.
## QA aprovado
- tests/riverHunters.test.mjs: semente V9-E-1808-1997 com 9 lontras, 12 martins e 9 biguatingas em núcleos de 3; pesca, retorno, cooldown, presas juvenis, habitat, V8, determinismo e compatibilidade de slots.
- tests/browserless/riverHunters.test.mjs: seis atlases carregados, Canvas 2D real (Skia), quatro direções da lontra e aves espelhadas, caminhada/nado com física real, caça sem duplicação, nascimento, maturação, save antigo/novo e persistência de cooldown.
- tests/animals.test.mjs --quick: 373/373 verificações.
- Regressões: tests/anacondas.test.mjs, caimans.test.mjs, capybaras.test.mjs, populationLife.test.mjs, faunaDiary.test.mjs, saveValidation.test.mjs.
- Regressões de sessão: tests/browserless/anacondas.test.mjs, tests/browserless/bigCats.test.mjs. Versionamento 20/20 e PWA 25/25.
## Limites
- Homologação em dispositivo físico não realizada; avaliação visual e equilíbrio prolongado em campo ficam pendentes, assim como a revisão h1–h5.
- Ninhos, ovos, pouso em galhos e estoque compartilhado com o jogador não foram implementados nesta etapa.
