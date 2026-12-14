# QA — 0.5.0a5 — economia comunitária V7

- Cisternas simuladas (não são estruturas novas do jogador), 140 unidades por casa, mínimo 70; início com 14 unidades legadas, chuva determinística abastece; sem dessalinização e sem água grátis em seca ou carregamento.
- Capacidade e renovação de fontes produtivas por infraestrutura; metas de despensa 5 águas e 3 comidas por morador, limitadas a 100. Lotes V7 até 3/hora seca e 2/hora de chuva moderada essencial; trovoada bloqueia trabalho. Ferramentas, coleta e entrega continuam obrigatórias.
- Revezamento de trabalhadores, apoio limitado do líder de vilas até cinco moradores somente no turno de bancada. Guardas e curandeiros preservados. V6 não recebe essas mudanças.
- Simulação real fora da tela, 112 dias (4 estações), sementes regionais da raiz V7-E-1808-1997. Roster de cada região fixado para isolar a economia; não aplica migração na prova. Inspeciona necessidade por pessoa/hora >=85, estoques, cap e round-trip de save real. Não equivale a simulação visual contínua nem homologação física.

| Região / ilha | Bioma | Fonte | NPCs | Horas comida zero | Horas água zero | Fome crítica | Sede crítica | Fonte no começo da seca |
|---|---|---|---:|---:|---:|---:|---:|---:|
| NO / 101 | manguezal | fresh | 10 | 14 | 44 | 0% | 0.06% | 43 |
| NO / 104 | manguezal | rain | 5 | 0 | 54 | 0% | 0.01% | 406 |
| N / 101 | gelo | rain | 5 | 42 | 87 | 0% | 0.03% | 415 |
| NE / 101 | manguezal | fresh | 7 | 20 | 74 | 0% | 0.22% | 25 |
| O / 102 | manguezal | rain | 3 | 184 | 302 | 0.26% | 0.72% | 274 |
| C / 101 | mata | fresh | 10 | 0 | 15 | 0% | 0% | 36 |
| L / 102 | manguezal | fresh | 7 | 18 | 31 | 0% | 0.02% | 25 |
| L / 101 | caatinga | fresh | 7 | 70 | 141 | 0% | 0.15% | 25 |
| SO / 102 | manguezal | rain | 3 | 61 | 248 | 0.01% | 0.12% | 274 |
| S / 101 | caatinga | rain | 3 | 188 | 284 | 0% | 0.09% | 276 |
| SE / 102 | caatinga | fresh | 7 | 22 | 60 | 0% | 0.01% | 24 |

As 11 comunidades permanecem com fontes limitadas; nenhuma excede 0,72% de sede crítica ou 0,26% de fome crítica. Há falta intermitente na despensa, especialmente nas vilas de três habitantes, e prosperidade variável. Isso não autoriza aumentar automaticamente a população: provar 14 com habitação e migração em rodada posterior. Repetir a prova com diferentes raízes, e medir IA detalhada no dispositivo real. A travessia continental e a expansão aquática continuam no ROADMAP; os grandes lagos foram antecipados para a6, em V8, sem mudar os mapas V7.

Comandos: `node tests/communityEconomy.test.mjs`, `node tests/economyBalance.test.mjs`, `node tests/npcWork.test.mjs`, `npm run test:community-economy:session`. Dados brutos em [qa/0.5.0a5-results.json](qa/0.5.0a5-results.json).

Regressão integrada: 9 regiões, 1.188 estações alcançáveis, 55 ensinos possíveis e 9 restaurações; circuito de 10 travessias, 8 arquivos regionais, 2 replays, companheiro único e save portátil aprovados.
