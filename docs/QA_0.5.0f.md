# QA — 0.5.0f
13/12/2026 • Sucuri-verde

## Escopo
- V9: até três territórios em margens quentes de água doce, sem mar ou água salobra.
- Quatro direções de deslocamento (leste/oeste espelhados, norte/sul nativos), quatro fases por orientação e poses de repouso, alerta, constrição e digestão. Adultos e filhotes com folhas próprias, sem vegetação incorporada. Comparativo dos sprites reais: qa/0.5.0f-sucuri.png.
- Caça com aproximação, alerta e constrição de presas menores, soltura em caso de falha, digestão de 12–72h. Defesa do adulto com aviso, mordida de 16 HP, sem veneno nem imobilização; canoa protegida e filhote foge.
- Mesma infraestrutura de renovação, maturação, migração e save de d2–e. Registro no Diário e loot de idade diferenciada.

## Verificações aprovadas
- V9-E-1808-1997: nove sucuris em três núcleos; população de fauna anterior, IDs e props idênticos ao catálogo sem sucuri. V8 não recebe sucuris. Geração determinística, bloqueios de águas marinhas/salobras/frias/rápidas.
- tests/anacondas.test.mjs: seleção de presa, constrição, liberação por obstáculo, digestão, defesa, fuga do jogador, canoa, filhotes e direções.
- tests/browserless/anacondas.test.mjs: sessão real do motor com Canvas; quatro direções em terra e na água, ambos os estágios; entrada e retorno da água com física real; restore de save anterior, dano e proteção embarcada, caça, renovação, crescimento e saciedade persistida.
- tests/animals.test.mjs: 360/360 verificações de sprites, habitats e simulação.
- tests/populationLife.test.mjs: nascimento com adultos, maturação, imigração com doador e isolamento sem reposição espontânea.
- Regressões: jiboia (capturas/escapes); jacaré unitário e sessão; capivara em oito regiões V9 habitáveis; V8 (caça, coleta, predação, save e renovação); oito tiras direcionais das espécies prévias; 37 espécies e 111 curiosidades; save semântico e versão (20/20).

## Entrega
Patch incremental sobre 0.5.0d3: inclui d4/e/f e somente arquivos novos ou de conteúdo diferente do pacote d3, com histórico e QA em texto. Capturas de QA antigas não são necessárias para jogar e não acompanham o patch reduzido. Não substitui saves nem exige novo mundo.
Balanceamento prolongado, teste em aparelhos físicos e integração de toda a cadeia trófica seguem pendentes.
- Sessões de regressão adicionais passaram: grandes felinos, capivaras e identificação da flora de água doce.
