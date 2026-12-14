# QA — 0.5.0f1
Correção incremental a partir da 0.5.0e (inclui a rodada f).

## Escopo
- Atlas direcional original da jiboia (256×320; 20 quadros originais, oito direções com espelho), incluído explicitamente no ZIP junto ao metadado.
- Controlador de locomoção compartilhado: histerese, animação por distância real, quatro fases e cadência por espécie; não gira o sprite.
- Sucuri mantém quatro direções visuais; jiboia mantém oito. Ambas podem mover-se fisicamente na diagonal. IA, habitats, colisão, presas, veneno, poses e saves não são modificados por esta correção.
- Cache PWA atualizado. Sem reinstalação de d4/e, sem mudança de seed.

## QA aprovado
- tests/jiboia.test.mjs: oito direções, 32 seleções de quadros, movimento diagonal físico, colisão, desvio, emboscada, constrição, digestão e defesa.
- tests/anacondas.test.mjs: nove sucuris na V9-E-1808-1997; geração, defesa, caça, direções e fauna anterior preservada.
- tests/browserless/anacondas.test.mjs: carregamento do atlas de jiboia no motor; 32 quadros renderizados de verdade pelo Canvas, oito direções e espelhos; sucuri em terra e água, nas quatro direções, dois estágios, física, caça, renovação, save e saciedade.
- tests/version.test.mjs: 20/20; tests/saveValidation.test.mjs: validação semântica, legado e roundtrip.
- Homologação em dispositivo físico permanece pendente.
