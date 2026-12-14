# QA — 0.5.0h1
Patch incremental sobre 0.5.0g. Nenhum PNG novo ou alterado.
## Aprovação automatizada
- tests/mammalLife.test.mjs: nove perfis, nascimento, maturação, colisão, capacidade, migração com doador, barreira oceânica, extinção local, espera fora da vista, fila persistente, sexos de veado, remoção de poleiro, companheiros e seguimento juvenil.
- tests/browserless/mammalLife.test.mjs: motor e Canvas reais em quatro regiões V9 da semente 1808-1997. Nascimento, render, save, crescimento, juvenis dependentes não atacam, caça de veado juvenil sem couro. Central: cachorro-do-mato, onça, suçuarana, morcego. Norte: veado, graxaim. Nordeste: saruê, tatu. Leste: gato-do-mato.
- Regressões unitárias: populationLife, riverHunters, bigCats, graxaim, deer, companions, saveValidation, faunaDiary.
- Regressões de sessão: riverHunters, populationLife, populationV8, companions, bigCats, deer.
- Sem mudança no gerador, IDs ou formato estrutural dos saves. Não altera atlas, fauna anterior nem os gatos do Veterano. V1–V7 seguem no comportamento anterior; V8/V9 recebem os perfis.
## Limites
- Escala juvenil provisória com o atlas original; não representa diferenças anatômicas específicas de filhotes. Deslocamento de adultos migrantes é abstrato, dentro da região.
- Homologação física e balanço prolongado continuam pendentes (h5).
- h2/h3 não incluídas: as fases de ovos, ninhos e girinos e a distinção entre aves residentes, migrantes, colônias, pesca e coleta merecem testes próprios. Não se declara h2/h3 concluídas.

Versionamento: 20/20. Service worker: 25/25. Todos os testes citados acima passaram; não foi executada a suíte completa do projeto.
