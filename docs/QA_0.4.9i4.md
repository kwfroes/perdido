# QA 0.4.9i4 — margem do mangue e mar
13/12/2026 · Patch incremental para 0.4.9i3.

## Causa e correção
A camada antiga da maré sobrescrevia a costa já composta. Quando um vizinho alagava, permaneciam cantos de areia da máscara anterior. A água salobra ainda usava folhas de cor discreta por tile, causando retângulos visíveis.
- Chão (inclusive vista da cheia) e água animada compartilham a máscara de água natural + maré.
- Autotiles são recompostos na mudança de estágio; não se sobrepõe mais outra costa à antiga.
- Cor salobra interpolada por cantos compartilhados, preservando pixels de areia/espuma e transparência. Cache de variantes limitado a 384 por folha; cache de chunks permanece limitado.
- Cor de profundidade segue a água efetiva, recortada pela máscara nas bordas salobras e inundadas.
- Nenhuma alteração no gerador, TideField, colisão, natação, salinidade para consumo, pesca, fauna, inventário, objetos, esquema de save ou progressão.

## QA automatizada
- npm test: 86 scripts encadeados, exit 0.
- npm run test:shore-visual: V5-E-QKTB-3QQP, trecho de mangue em (253,66), fingerprint 382b7d66 antes/depois; V4-E-1808-1997, (205,55), fingerprint 23676ff4. Estágios 2→0→1→2, máscaras de água, continuidade de cor, terreno/zona/elevação/salinidade inalterados, animação desligada, vista da cheia quando disponível. Capturas Canvas reais inspecionadas na semente V5 (mesma semente do relato, não necessariamente mesmas coordenadas).
- Regressões browserless: water 38/38, floodriver 28/28, river 17/17, swim 23/23, marine e mangrove aprovados. Testes de natação, cheia, mar e maré repetidos após recorte final de profundidade.
- tides: save portátil real de 0.4.3a restaurado com duas regiões, dois pets, marés e evacuação por caminhada.
- npm run test:prologue: 8 cenários + cache simulado 25/25.
- python tools/version.py show: sincronizado.

## Limites
Correção dos artefatos visuais de água e costa, não remoção de ilhas reais. Pixel art e formato de terreno preservados. QA Node/Skia, não teste físico em Android nem medição de FPS em dispositivo real. 0.4.9h física segue pendente; cronograma 0.5.x e Modo História mantidos.
