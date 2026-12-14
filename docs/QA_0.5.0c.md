# QA — 0.5.0c — rios e habitats V9
13/12/2026. Pacote cumulativo b+c: aplicar sobre a **0.5.0a6** (ou 0.5.0b). Extrair na raiz do projeto, substituindo os arquivos. Manter backup do save/projeto. Sem migração automática de sementes ou versão do formato de saves.

## Geração e ambientes
- V9 400×400: mesma drenagem de relevo, com canais de até 7/9/11 tiles nos cursos de maior área drenada (3.000/4.800/7.200 tiles acumulados). A largura efetiva pode variar com a direção, confluências e limpeza de margens. Cabeceiras e vaus seguem a regra anterior. Validação de conectividade do gerador permanece obrigatória.
- Conserva os lagos da V8, lagoas de comunidades, profundidade, correnteza sazonal, cheias, salinidade e canais marítimos.
- Camada visual determinística: taboas/juncos na margem e nos rasos de corrente lenta; folhas de ninfeia e flores nos rasos dos lagos. Distribuição por mancha de ruído. Sem bloquear pés ou embarcações; sem colheita ou recurso extra nesta rodada. Ausente em áreas frias, água salobra/salgada, vaus, corredeiras e áreas reservadas. Atlas procedural cacheado (256×32) com desenho dos tiles visíveis; nenhuma imagem obrigatória externa.
- API para futuras espécies: `world.freshwater` (Uint8Array bitmask por tile), `world.freshwaterPlants` e `freshwaterAt(world,x,y)`, em `js/world/freshwater.js`. Flags BANK, SHALLOW (profundidade 1–2), DEEP (3+), FORD, RAPID, COLD e VEGETATED. Consultar também waterKind, profundidade e correnteza real antes de escolher movimento; máscara representa o habitat permanente, não inundação momentânea. Não adiciona capivaras/jacarés/sucuris.
- Continuidade hidrológica entre regiões investigada: cada mapa tem sua própria bacia; atravessar a costura com um rio exigiria entrada/saída compartilhada (largura, nível, vazão, direção, salinidade), uma passagem terrestre alternativa e validação de ambas as regiões. Nesta rodada mantemos a costura seca simétrica e rios locais, para não invalidar 0.5.0b. As 12 fronteiras e as travessias foram testadas.
- V9 gera novos mapas; V8 preservado e ativo para compatibilidade; V7 congelado e reproduzível. 200×200 continua fora das novidades regionais.

## Comparação controlada
Região NO da raiz V9-E-1808-1997, mesmo código/geografia/fluxo de semente, tentativa 0 em ambos os casos:
| Medida | Sem ampliação | Com ampliação |
|---|---:|---:|
| Tiles de rio | 4.215 | 5.852 |
| Tiles de rio com profundidade >=5 | 18 | 858 |
| Tiles de vau | 56 | 56 |

18 regiões V9 (duas sementes completas: 1808-1997 e QKTB-3QQP), todas com trechos de rio de profundidade >=5. Na primeira: 554 tiles de vau, 2.997 ninfeias/flor, 4.058 taboas e juncos altos; na segunda: 582 tiles de vau, 2.923 ninfeias/flor, 3.684 taboas/juncos. As margens tipo sedge estão contadas à parte nos dados brutos. Não são contagens de animais.
[Dados brutos](qa/0.5.0c-results.json), [mapa 1808-1997](qa/0.5.0c-mapa-v9.png), [captura real do lago](qa/0.5.0c-lago.png), [captura real do rio](qa/0.5.0c-rio.png) (sessão browserless do jogo).

## Testes executados
- `node tests/freshwater9.test.mjs` e `FRESH_ROOT=V9-E-QKTB-3QQP node tests/freshwater9.test.mjs`: 18 regiões, biomas, determinismo, habitats, margens, vaus, objetos, simetria de fronteiras.
- `FRESH_LEGACY=1 node tests/freshwater9.test.mjs`: 9 fingerprints V8 conferidos com o registro a6, nenhuma camada de plantas V9 nos mapas anteriores.
- `LAND_ROOT=V9-E-1808-1997 node tests/browserless/landTravel.test.mjs` (S ↔ SE), e V8-E-1808-1997 (L ↔ NE): ida, retorno, companheiro, barco/carga estacionados, cancelamento, rollback e save portátil.
- `node tests/browserless/freshwater9.test.mjs`: render real, save portátil, recarga, rio profundo, vau, encaixe de canoa e veleiro em água ampla.
- `CODE=V9-E-1808-1997 node tests/browserless/hydration.test.mjs`: 49/49.
- `CODE=V9-E-1808-1997 node tests/browserless/regionCircuit.test.mjs`: 10 viagens marítimas pelo motor, 9 regiões, persistência, 2 replays e companheiro único.
- `COMMUNITY_ROOTS=V9-E-1808-1997 node tests/browserless/communityHabitat.test.mjs`: 12 comunidades, 1.294 estações alcançáveis, 60 ensinos, 9 saves restaurados, 4 biomas.
- Menu (17/17), landing, validação de saves, travessias, versão (20/20), service worker (25/25), gerador V1 rápido (363/363), V3 rápido (28/28).
- Homologação física Android, balanceamento prolongado e teste completo de toda a suíte não realizados nesta entrega. Não confundir QA browserless com homologação física.

## Próxima etapa
0.5.0d — capivaras: seleção de margem vegetada, rasos, grupos e fuga para água. Esta camada ainda não define população nem comportamento de novos animais.
