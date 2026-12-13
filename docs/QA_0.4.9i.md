# QA 0.4.9i — despertar animado e suspense marítimo

13/12/2026 · Base 0.4.9g · 0.4.9h física não homologada.

## Entrega

- Prólogo 30 s: acidente 0–6, deriva 6–16, despertar 16–30. Tubarão cruza o fundo entre 8,5 e 14,5 s, sombra e barbatana desenhadas em Canvas, sem entidade, IA, dano, colisão ou RNG.
- 28 poses, quatro atlas transparentes 448×64, total de 59.157 bytes. Pensamento durante a pose sentada a partir de 20,5 s. Idle lateral idêntico ao original, depois idle frontal a partir de 28 s para liberar o controle com a orientação inicial preexistente.
- Sistema visual separado (js/data/prologueSprites.js), sem alteração de postura ou física. Usa o mapa real, âncora fixa e largura de espaço lateral verificada. Se terreno estreito/não praia, idle frontal; se atlas falha em praia livre, fallback da animação anterior. Nenhum spawn é deslocado.
- Carregamento opcional com timeout, cache após carregamento; GIFs/prévias fora do jogo. Sem modificações do formato de save, biografias, fauna, horário, inventário, trégua climática, geração ou regras de sobrevivência.
- Planejamento do Modo História 0.6.0 incluído; fases 0.5.x/HE preservadas. Não implementa campanha.

## Verificações executadas

| Verificação | Resultado |
|---|---|
| Unitário de atlas/âncora/7 poses/duração/tubarão | Aprovado |
| Integração Canvas (Skia) nas 8 configurações: 4 protagonistas, V1/V2/V5, desktop e paisagem mobile simulados | Aprovado |
| Execução natural de 30 s; skip em diferentes fases com Esc, Enter, Espaço, clique e toque | Aprovado |
| Movimento reduzido: abertura omitida e chegada/trégua preservadas | Aprovado |
| Atlas ausente ou dimensões inválidas e terreno estreito (fallback forçado durante render) | Aprovado |
| Clock, vitais, player, itens, delta e fingerprint; retomada e save legado | Aprovado |
| Clima durante sono/reentrada regional e chegada determinística | Aprovado |
| Service worker: 25/25 verificações, inclusive 4 atlas e módulo novos em cache offline simulado | Aprovado |
| Teste adicional 640×360 paisagem, Helena e toque | Aprovado |
| Capturas do Canvas de cada protagonista, várias poses e deriva | Inspecionadas |
| Regressão geral npm test | Aprovado — 84 scripts encadeados, exit 0 |

Os quatro atlas integrados foram comparados previamente com as folhas do jogo (quadro 7 idêntico em RGBA). Capturas reais do render demonstraram que o conjunto funciona na praia em escala nativa. A diferença de volume de Helena nas poses em relação ao idle permanece uma ressalva estética da arte fornecida (principalmente o volume nas costas); não se alterou o sprite oficial, inventário nem a aparência permanente.

## Comandos

npm run test:prologue
npm test
python tools/version.py show
INTRO=1 CHARACTER=explorer_f W=640 H=360 SKIP=touch SKIP_AT=11.5 node tests/browserless/prologue.test.mjs

## Limites e pendências

Ambiente Node com Canvas real, não navegador/aparelho físico. Android/iOS, instalação offline real, fluidez/FPS físico, balanceamento prolongado em campo e homologação 0.4.9h continuam pendentes. Não promover a animação de levantar a uma ação de gameplay nesta rodada. Nenhum tubarão novo integra a fauna.
