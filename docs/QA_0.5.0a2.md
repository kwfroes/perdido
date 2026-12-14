# QA 0.5.0a1–a2 — expansão geográfica V6
13/12/2026 · Patch cumulativo sobre 0.4.9i4.

## Política
A janela de manutenção passa a ser a versão atual e a imediatamente anterior. V6 é padrão de novo jogo, V5 é a referência de compatibilidade. V1–V4 são legado congelado; continuam disponíveis, sem novos recursos/QA dedicada. Não converter automaticamente partidas entre geradores. Ao entrar V7, V5 passa a legado. O menu comunica a diferença. O formato de save continua v1.

## Entrega
- V6-E: grade 3×3 de regiões de 400×400; cada uma continua gerada sob demanda, não há pré-carga dos nove mundos.
- Plano determinístico por semente raiz: ilha Central preserva o papel de ponto de partida; três regiões de arquipélago, três de ilha gigante e duas partes adjacentes de continente na periferia. A posição e os contornos dependem da semente. A geometria local continua usando hidrologia, vegetação, praias, trilhas, objetos, cavernas, pesca, clima e fauna existentes.
- Arquipélagos: maior número de ilhas de vila, área alvo ajustada pelo espaço realmente disponível, para evitar quinas artificiais nas bordas do mapa. Gigantes: maior máscara de relevo e menos ilhotas decorativas.
- Continente: uma costura de terra contínua, seca e reservada, com corredores de mar compatíveis nos dois lados. Não altera a lógica de viagens por água. Reserva sem objetos sólidos para a futura travessia em terra. Rios ainda são calculados localmente; não são rios continentais contínuos nesta versão.
- 200×200 continua sem expansão. Sementes regionais V6 inseridas diretamente iniciam uma partida local, sem atlas completo (não são uma raiz). A abertura via save regional mantém o atlas.
- Códigos/gerador V5 mantidos; a função compartilhada de terreno só aplica o plano novo quando o despachante V6 fornece sua configuração. Nenhuma arte nova.

## Validação realizada
| Verificação | Resultado |
|---|---|
| Oito raízes V6 (1808-1997, QKTB-3QQP, CONTINENTE-03, ARQUIPELAGO-04, RODADA-005 a 008) | 72 regiões válidas; 96 fronteiras simétricas; 384 chegadas marítimas seguras (vela/canoa reforçada) |
| Repetição da geração central e pares continentais | Fingerprints e terrenos iguais; ilhas e biomas consistentes |
| Costuras | Toda a faixa seca conectada à massa principal; máscara compatível nos dois lados, corredor de mar e reserva de terreno verificados |
| Comunidades | Ao menos uma ilha de vila válida por região testada; 237 ilhas de vila no conjunto de 72 regiões |
| V5 | Cinco fingerprints registrados antes da alteração e conferidos após: 382b7d66, 23676ff4, 09a61fef, d28e455a, d7aaf425; códigos N/S preservados |
| Circuito regional | V6 e V5, 10 travessias cada, 9 regiões, companheiro transferido uma única vez, 2 replays, inventário e exportação/importação portáteis |
| Prólogo real Canvas/Skia | V6-E-1808-1997, chegada em praia segura, animação natural, save e retomada; região V6 direta em movimento reduzido |
| Menu | 17/17, código novo V6, legado, erros de geração; links da landing atualizados e testados |
| Slots | 23/23, criação, retorno, persistência, recuperação e confirmação de substituição; teste ajustado para pular prólogo antes de F2 |
| npm test | 87 scripts, exit 0; após ajuste de texto/link do menu, testes afetados foram repetidos e aprovados |
| Versionamento | 0.5.0a2 sincronizado |

Captura de cartografia técnica: V6-E-1808-1997; o mapa integral é diagnóstico externo, a névoa do atlas do jogo continua vigente. A massa principal das três regiões gigantes nesta semente tem ~67,8–76,5 mil tiles; Central ~48,1 mil. O continente (O/SO) tem duas massas principais conectadas, ~125 mil tiles somadas (inclui vaus na métrica). As costas foram refinadas após uma primeira inspeção para evitar ilhas cortadas em ângulos retos.

## Reprodução
```sh
npm run test:geography
GEO_ROOTS=V6-E-RODADA-005,V6-E-RODADA-006,V6-E-RODADA-007,V6-E-RODADA-008 npm run test:geography
CODE=V6-E-1808-1997 node tests/browserless/regionCircuit.test.mjs
node tests/browserless/regionCircuit.test.mjs
npm test
```

## Pendente (não incluído)
0.5.0a3: biomas predominantes e costuras visuais/climáticas; 0.5.0a4: adaptação de comunidades e distribuição garantida de professores; 0.5.0b: travessia terrestre real e continuidade hidrológica/geográfica; 0.4.9h: homologação física e balanceamento prolongado. Testes em Node/Canvas, não representam FPS de smartphone físico. O mapa técnico não é recurso de revelação do jogo.
