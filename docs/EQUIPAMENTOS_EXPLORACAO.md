# Equipamentos de exploração — 0.4.5

Objetivo: preparar expedições sem portas invisíveis ou obrigatoriedade de fabricar todos os equipamentos. Os riscos de clima e marinaria existentes continuam valendo.

## Receitas

| Item | Ingredientes | Bancada | Uso |
|---|---|---|---|
| Chapéu de palha | 6 fibras, 2 folhas largas, 1 corda | Não | Cabeça; sol e Caatinga |
| Manto de fibras | 10 fibras, 4 penas, 2 cordas | Não | Corpo; frio inicial |
| Sandálias trançadas | 6 fibras, 2 cordas | Não | Pés; lama leve |
| Couro curtido | 1 couro cru, 1 sal, 1 resina | Sim | Material; produz 1 por fabricação |
| Casaco de couro | 3 couros curtidos, 4 fibras, 1 corda | Sim | Corpo; frio avançado |
| Gorro de couro | 1 couro curtido, 2 penas, 1 fibra | Sim | Cabeça; frio |
| Botas de couro | 2 couros curtidos, 2 fibras, 1 corda | Sim | Pés; frio e lama |
| Bússola | 1 barra de ferro, 1 madeira, 1 resina | Sim | Instrumento passivo |
| Luneta | 2 quartzos, 1 barra de ferro, 1 madeira nobre | Sim | Instrumento passivo |

Couro cru vem do veado-campeiro; sal é obtido aquecendo o pote de água salgada; o manto usa penas de aves encontráveis antes da travessia. O curtimento é uma abstração de fabricação do jogo. As vestimentas e instrumentos têm limite de fabricação de uma unidade na mochila, assim como os equipamentos anteriores. Não têm barra de desgaste nesta rodada.

## Efeitos e limites
- Inventário > Ferramentas > Vestir/Tirar. Cabeça, corpo e pés são independentes; trocar só substitui a peça do mesmo espaço. Roupas ficam na mochila. Perca a peça e o efeito some. Instrumentos funcionam na mochila sem usar a mão ativa.
- Chapéu: multiplica a exposição solar e o excesso de sede por 0,40; não reduz o calor ambiente. Capacete de caveira e capa de folhas continuam com as funções anteriores.
- Manto, casaco, gorro e botas: isolamento nominal de 40%, 60%, 18% e 10% do déficit térmico respectivamente, somado até 84%. Chuva/vento continuam perigosos, isolamento reduzido pela umidade/imersão. Roupas quentes elevam o calor em clima quente, especialmente o casaco; trocar pelo chapéu e roupas leves faz sentido.
- Sandálias e botas reduzem a penalidade de velocidade da lama em 25% e 50%, respectivamente, sem afetar a maré, profundidade ou capacidade de nadar. Também reduzem a parcela de esforço atribuída à lama; outras parcelas de esforço permanecem.
- Bússola mostra o rumo atual do personagem ou da embarcação no HUD, inclusive se GPS desligado; não aponta uma rota por obstáculos.
- Luneta: raio da descoberta local de 3 para 5 células de 4 tiles (12 para 20 tiles de raio nominal), de 29 para 81 células numa área sem bordas. Entre 6h e 18h e chuva inferior a 0,3; sem nevasca, nado, caverna, casa ou cabine. Não revela regiões ainda não visitadas, não retira descobertas quando guardada, não gera visão omnisciente sobre fauna. Em mapas menores sem atlas regional não altera a descoberta.
- O menu de travessia pode sugerir proteção térmica para regiões frias V5 e água para regiões de perfil seco; avisos de bloqueio e transporte de pets prevalecem. Não abre a névoa nem muda as condições de passagem.
- Sem alteração do gerador, sementes, sprites dos quatro sobreviventes ou estilos HD da landing. Assim como os itens vestíveis anteriores, a roupa tem efeito e indicação no inventário, sem redesenho da roupa no sprite em movimento. Futuras sobreposições precisam respeitar todas as posturas/animações.

## Testes

`node tests/explorationGear.test.mjs` — nove receitas, slots, calor, frio, imersão, lama, instrumentos, revelação persistente e conselhos de travessia.

`node tests/browserless/explorationGear.test.mjs` — motor real em Canvas: carrega nove ícones, fabrica, veste, desenha HUD/inventário, exporta e importa o save portátil, verifica recarga e perda do item.

Teste manual recomendado: importar o save de teste, vestir e tirar equipamentos, ir para região fria ou lama, comparar a barra térmica e a velocidade; observar o rumo e revelar atlas com luneta durante o dia e depois à noite.

Validação desta entrega: suíte `npm test` completa e teste Canvas dedicado aprovados. O save auxiliar conserva o atlas C/O/S e os companheiros Marvel e Caju do save massivo anterior, com os itens adicionais e matérias-primas; regiões não visitadas permanecem ocultas.
