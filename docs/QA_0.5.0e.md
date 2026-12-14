# QA — 0.5.0e
13/12/2026 • Jacaré-de-papo-amarelo + direção de capivaras e jacarés

## Escopo
- V9: habitat de água doce quente, margens, até quatro núcleos territoriais.
- Emboscada e defesa com aviso de 0,85 segundo, bote curto, revalidação de distância/visibilidade, recuperação e intervalo de 10 segundos. Nadador vulnerável; canoa protegida. Sem veneno ou perseguição longa.
- Adulto e juvenil com caça e loot, diário de fauna, saciedade e renovação por vaga. Capivaras evitam a água quando percebem jacarés adultos.
- Arte original: duas tiras laterais de jacaré (16 quadros cada), oito tiras adicionais norte/sul (12 quadros cada). Adultos/filhotes, dois mamíferos/répteis, sem cenário pintado, sem giro artificial; velocidade de corrida usa a cadência do ciclo vertical. O ponto de apoio do jacaré voltado ao norte compensa a cauda.
- As imagens de origem são geradas; os scripts de importação só recortam, reduzem e normalizam o alfa/âncoras. A referência visual foi fornecida pelo autor. Comparativo de sprites reais em qa/0.5.0e-direcoes.png.

## Evidência verificada
- V9-E-1808-1997: 13 jacarés em 4 núcleos; fingerprint 68a05008; fauna e props anteriores idênticas ao catálogo sem jacaré. Sem jacarés V8.
- Teste de AI: aviso, ataque, fuga do jogador, proteção da canoa, bloqueio por obstáculo, predação de capivara jovem, saciedade e filhote não agressivo.
- Ciclo de vida: nascimento, maturação, migração com doador e isolamento sem reposição espontânea, capivaras e jacarés.
- 329/329 verificações de animais (modo quick), incluindo as novas folhas.
- Oito tiras direcionais: 96 quadros inspecionados por teste, alfa binário, bases alinhadas/linha de água e poses não vazias.
- Regressão de capivaras: 180 indivíduos em 8 regiões V9 habitáveis; V8 e região fria não recebem capivaras. Roster anterior e props preservados.
- V8: caça, coleta, predação, digestão, save e renovação passaram.
- Versão: 20/20 verificações; diário 36 espécies.

## Limites
Não se trata de homologação física em celular, nem teste de uma partida longa. Ovos/ninhos visíveis, cuidado parental específico, equilíbrio ecológico prolongado e relevo continuam no ROADMAP. Não houve migração obrigatória de save/gerador, mudança de fingerprint ou alterações em V1–V7.

## Sessões finais aprovadas
- O motor seleciona os oito atlas norte/sul em terra/nado; 24 poses renderizadas com Canvas real, sem exceção. Sessão V9: carga de gráficos, save anterior, mordida na água e proteção embarcada, caça, filhote, maturação, loot e saciedade em recarga. Captura real em qa/0.5.0e-jacares.png.
- Capivaras: fuga com colisões, alarme, nado, retorno, bebida, pastejo, repouso, save portátil, ferimento, caça, preparo e renovação.
- Grandes felinos: atlas, observação, dano não venenoso, save portátil.
- Hidrografia de todas as nove regiões V9: profundidade, vaus, vegetação, costuras, biomas e determinismo.
