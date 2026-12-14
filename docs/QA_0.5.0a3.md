# QA — 0.5.0a3 / Gerador V7 — 13/12/2026

## Escopo entregue
V7 gera o plano regional a partir do código raiz, preservando a topologia V6 (ilha central,
arquipélagos, ilhas gigantes e duas regiões continentais adjacentes). Cada semente cria
uma região predominantemente de manguezal, uma de caatinga e uma fria; outras são
predominantemente de mata, inclusive as duas conectadas por terra. Ilhas secundárias
recebem perfis próprios. Não é um catálogo de mapas pré-fabricados.

- Manguezal: floresta de planície baixa, margens sujeitas a maré e água salobra costeira/fluvial.
  Lagos e vaus conservam água doce; áreas de início, sítios e entorno de água doce são preservados.
- Caatinga: mata ciliar, pequenas praias, flora e recursos próprios já existentes; o núcleo
  pode ocupar quase toda uma ilha, sem exigir 100% dos tiles secos (água e transições são úteis).
- Frio: flora e subzonas frias já implementadas. Nenhum sprite novo necessário.
- V6 fica ativo para compatibilidade. V1–V5 continuam reconhecidos como legado congelado.
- Nenhuma migração de mundos existentes. V7-G mantém a base compacta sem expansão.
- Novos jogos recebem código V7; região derivada aberta isoladamente não vira centro de atlas.
- Comunidades e distribuição de curandeiros: a4; passagem continental a pé: 0.5.0b.
  A costura é compatível, mas a travessia terrestre ainda não foi implementada.

## Validação automatizada
- `tests/biomes7.test.mjs`: três raízes, 27 regiões, 36 fronteiras; determinismo de
  cada região de mangue, predominância real, água doce, sítios e biomas nas costuras.
- Raízes 1808-1997, QKTB-3QQP e CONTINENTE-03: regiões de mangue 85%, 84%, 85%;
  caatinga 75%, 73%, 71%; frio 100% da área terrestre. Em todas, há ilhas
  com >85% de mangue e massas terrestres com >70% de caatinga.
- `tests/geography6.test.mjs`: nove fingerprints V6 registrados antes de alterar o código
  permaneceram idênticos. Teste das fronteiras e chegadas seguras.
- `CODE=V7-E-1808-1997 node tests/browserless/regionCircuit.test.mjs`:
  dez travessias, nove regiões, companheiro único, dois replays, save e portabilidade.
- `CODE=V7-E-REG-NO-FXEZ31-M node tests/browserless/mangroveVisualCheck.mjs`:
  contornos compartilhados, maré 0/1/2, água salobra, terreno e fingerprint intactos.
- Regressão de geradores, frio, manguezal, landing, versionamento, SW, regiões,
  viagens, menu e slots: aprovadas.
- Inspeção do mapa de diagnóstico: `V7-E-1808-1997`, renderização dos dados reais
  do gerador, não uma imagem conceitual. Capturas de maré renderizadas no Canvas.

- Regressão completa: `npm test` passou (88 scripts), incluindo 36 regiões V6 em quatro raízes e 192 chegadas seguras.
- Três raízes V7 adicionais (ARQUIPELAGO-04, MANGUE-05, CAATINGA-06) passaram; total de 54 regiões V7 e 72 fronteiras.
- Circuito real V6 (10 travessias) e prólogo V7 (quatro personagens, save e retomada) aprovados.

## Limites
QA automatizada em Node e Canvas, não homologação em Android físico, nem
balanceamento prolongado. A distribuição das comunidades por bioma permanece
para a4. Não substituir saves V6 com a mesma semente textual por V7.
