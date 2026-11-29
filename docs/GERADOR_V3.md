# Gerador v3 — zonas de bioma por semente

**Resumo:** o v3 é o v2 (relevo, rios, ilhas, vilas, vegetação) **mais** um mapa de bioma por tile (`world.zone`) e a vegetação e a fauna de cada zona. Hoje só existe a **Caatinga**. Códigos `V2-...` continuam gerando exatamente o mundo do v2 (sem zonas); mundos novos usam `V3-...`.

## Por que uma passagem sobre o v2

- Mundos e saves antigos não mudam: o v3 chama o v2 com a mesma semente e só depois acrescenta o bioma. Terreno, água, ilhas, canoa, início e jazidas saem iguais (teste `tests/generator3.test.mjs`).
- Só no **400×400**. O 200×200 continua sem conteúdo novo (`V3-G-...` é o mapa do v2, sem zonas).

## O mapa de bioma é um campo, não uma lista de ilhas

Uma função de aridez sobre o mapa inteiro (ruído por semente + quanto o ponto está longe do mar). Serve para a ilha principal, as ilhas de vila e, no futuro, o **continente** (que será só mais terra no mesmo campo; nada fixo no mapa).

1. **Apetite seco da semente.** A semente sorteia quanto do mundo é Caatinga: **22% dos mundos não têm nenhuma**; nos demais, de **5% a 22%** da terra. O ruído decide **onde** (por quantil: o mundo tem a quantidade sorteada, onde o campo for mais seco).
2. **Costa úmida.** Só entra mancha a **9 tiles ou mais do mar** (`SEA_MIN`). Ilha pequena não tem miolo: **nunca vira Caatinga**. Ilhas de vila maiores podem ter mancha.
3. **Mata ciliar.** Nada de Caatinga a **3 tiles ou menos** de rio, lago ou vau (o verde que sobra no sertão). O juazeiro, que fica verde o ano todo, nasce de 4 a 7 tiles da água.
4. **Início verde.** Nada a menos de **50 tiles** do ponto de partida.
5. **Bordas orgânicas e sem pontinhos** (filtro de maioria, 2 passadas); **manchas com menos de 700 tiles somem**.

Parâmetros em `P3` (`js/world/generator3.js`). Medido em 30 mundos 400×400: 8 sem Caatinga; os outros de 6% a 23%; de 2 a 7 manchas por mundo; mancha em ilha de vila em cerca de 1 mundo em 6.

## O que muda dentro da zona

- **Vegetação:** a da mata sai (árvores, frutíferas, arbustos, folhas, flores, colmeias; fica um terço da erva, que entra no cataplasma). Entra a da Caatinga (`js/data/caatingaObjects.js`), em células de 2×2 tiles, com moitas (ruído), obstáculos afastados (sobra sempre passagem; testado: ≥ 95% do chão livre alcançável) e **nada na trilha, nos lugares a descobrir nem a 16 tiles do lugar da vila**. O mundo guarda só os tipos **secos**; a estação troca o desenho.
- **`biome[]`:** vira `BIOME.CAATINGA` (a trilha continua clareira). Cavernas podem abrir na Caatinga.
- **Chão:** terra batida (algumas rachadas) na seca; terra com brotos na chuva. As bordas da mancha usam a mesma forma das 47 peças terra/grama, preenchida com a terra da Caatinga (`assets.grass_caat`, montada ao carregar).
- **Fauna:** saruê (noite), tatu-bola (se enrola quando assustado), calango (dia) e os perigosos: **cascavel** (chocalha antes de picar) e **escorpião** (nasce rente a pedra, tronco ou lajedo; fica escondido até você chegar perto). Densidade pela área de Caatinga do mundo.
- **Clima:** calor de dia na zona: a sede cresce 30% mais depressa (`env.heat`).

## Estações da Caatinga

| Estação | Chão | Plantas |
|---|---|---|
| Chuvas | brotos | catingueira, umbuzeiro e arbusto folhados (umbu na árvore); mandacaru florido; palmatória florida; capim verde; florzinhas |
| Estiagem | terra batida e rachada | tudo seco |
| Seca | idem | idem |
| Trovoadas | brotos | umbuzeiro com fruto; mandacaru florido; palmatória **com figo**; capim verde |

## Perigos (cascavel e escorpião)

Máquina de estados em `js/systems/fauna.js` (`updateAmbush`): repouso → alerta (você chegou perto; aparece o aviso) → chocalho/pinças (último aviso: `windup` segundos) → bote (pica se você ainda estiver ao alcance) → recuo → repouso. Se você se afasta, volta ao repouso sem picar. Quem está na canoa ou nadando não é alcançado.

| | aviso | chocalho | bote | último aviso | veneno |
|---|---|---|---|---|---|
| Cascavel | 92 px | 66 px | 36 px | 1,4 s | 55 |
| Escorpião | 46 px (sai de baixo da pedra) | 46 px | 22 px | 0,9 s | 25 |

## Ligar a outros biomas (manguezal e continente)

Um bioma novo = um valor em `ZONE`, um campo próprio (por exemplo "maré" e "água salobra" para o manguezal), uma tabela de vegetação e as definições de fauna com `habitat.biomes: ['NOVO']`. O **continente** entra como mais terra no mesmo mundo: o campo de aridez e as distâncias do mar já valem para ele (com um continente, o miolo passa de 9 tiles do mar com facilidade e as manchas podem ser maiores: ajustar `SHARE` por tamanho de terra).
