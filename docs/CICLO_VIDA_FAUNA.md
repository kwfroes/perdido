# Mundo Vivo — Ciclo de vida e recuperação das populações

**Estado:** piloto d2, mortalidade d3 e perfis e–h3 implementados; h4–h5 planejadas.
**Objetivo:** substituir reposições artificiais por nascimento, crescimento e imigração, mantendo o equilíbrio ecológico, os saves e os custos de execução.

## Diagnóstico da 0.5.0d

- `js/systems/ecology.js` conserva vagas territoriais e prazos para teiú, veado, capivara e três espécies de caranguejo. A renovação cria um indivíduo a partir da vaga original, sem verificar adultos, idade ou parentesco.
- `js/systems/fauna.js`, `js/systems/bigCats.js`, `js/systems/serpents.js` e `js/game/hunt.js` usam mecanismos diferentes para predação/caça/captura. O fluxo natural de predação geralmente marca o animal ausente e o reativa após um intervalo.
- Jabutis já possuem sprite e variante jovem; isso não é uma transição de vida dinâmica. Girinos, ovos e ninhos e outros recursos existentes devem ser integrados, não duplicados.
- `js/save/agentState.js` conserva posição, mente e ferimentos; `ecology` guarda vagas pendentes. O estágio de maturação dinâmico ainda precisa de persistência explícita.
- `js/save/regionCatchup.js` permite atualização em regiões ausentes. A simulação nova deverá reconciliar nascimento e crescimento por tempo de jogo absoluto.

## Regra de reposição

1. Calcular a capacidade local original (vagas do gerador), ocupação por animais vivos de todas as idades e vagas livres.
2. Procurar adultos elegíveis da própria espécie no mesmo grupo ou território compatível. Para reprodução sexuada, exige-se um par compatível, ou abstração equivalente por espécie; filhotes e companheiros especiais nunca contam como reprodutores.
3. Havendo adultos elegíveis, registrar reprodução local com prazo e limite de ninhada. Só preencher vagas livres; se não houver adultos suficientes, aguardar ou permitir imigração adulta limitada.
4. Sem adultos, **não criar filhotes**. A recuperação depende de imigração adulta a partir de habitat conectado ou fonte ecológica externa plausível; se o local estiver isolado, permanecer temporariamente vazio. Não reiniciar um grupo com um animal jovem abandonado.
5. Após nascimento, avançar o estágio de vida por relógio de jogo: juvenil → adulto. Para espécies que põem ovos ou passam por metamorfose, ovo/larva são estágios específicos. Sem duplicar indivíduo/capacidade ao trocar estágio.
6. Predação e caça usam as mesmas regras de vaga aberta; captura, estoque, desova e colônia usam abstrações específicas. Nunca reativar o mesmo ferimento, memória ou vínculo de um indivíduo morto.

## Piloto: capivaras (0.5.0d2)

- Grupos existentes de 3–5, mesma semente, habitat e IDs das vagas. Se uma vaga ficar disponível, reservar para filhote quando o grupo tiver adultos elegíveis.
- Prazo de reprodução e amadurecimento configuráveis em dias de jogo; não reproduzir os tempos biológicos literalmente, calibrar no jogo. Inicialmente até a capacidade existente, sem explosão populacional.
- Filhote com sprite próprio, escala/colisão menores, velocidade compatível e coesão com um adulto próximo. Seguir em terra, nadar junto, fugir com o grupo. Só nasce em margem segura, fora da vista da câmera; não teletransportar.
- Se não houver adulto, aguardar chegada de adultos migrantes em margem/habitat plausível. O sistema diferencia nascimento de imigração; sem nascimento durante extinção local. Se o último adulto morrer após o nascimento, juvenis sobreviventes continuam existindo e amadurecem, sem gerar novas ninhadas antes disso.
- Crescimento transita sprite, colisão e capacidades; adiar transição visual quando não couber ou estiver em cena. Reavaliar loot/vida de jovens e interações de caça, percepção e diário sem duplicar entradas de espécie.

## Perfis por espécie (catálogo comum)

Campos conceituais: `speciesId`, `populationMode` (indivíduo, grupo, estoque, colônia), `reproductionMode`, `minBreeders`, `breedingWindow`, `birthDelayGameDays`, `broodSize`, `maturityGameDays`, `juvenileDependency`, `juvenileSprite`, `localCapacity`, `immigrationDelayGameDays`, `immigrationHabitat`, `seasonalMigration`. Valores numéricos serão calibrados por espécie nas rodadas correspondentes.

| Família ecológica | Aplicação |
|---|---|
| Capivaras e veados | Grupo familiar, filhotes acompanhantes, amadurecimento |
| Outros mamíferos terrestres e morcegos | Território ou colônia, reprodução local quando houver elegibilidade; filhote dependente ou dispersão conforme espécie |
| Répteis | Ovos/ninhos para ovíparos ou filhotes vivos para espécies vivíparas, sem impor grupos a espécies solitárias |
| Anfíbios | Ovos → girinos → jovens adultos; água e sazonalidade |
| Aves | Ninhos/ovos → jovens; aves migrantes retornam pelo ciclo sazonal, não são tratadas como mortas durante ausência |
| Crustáceos, moluscos e peixes | Larvas/juvenis e estoques/cardumes agregados quando apropriado; habitat aquático, marés e dispersão |
| Insetos e outros recursos vivos | Colônias/estoques, renovação sazonal; não materializar milhares de agentes |

## Persistência e desempenho

- Separar ID da vaga territorial e geração do animal. Salvar estágio, nascimento/amadurecimento, origem e vínculos essenciais; não salvar animações ou caminhos transitórios.
- Campos opcionais, defaults seguros para saves anteriores e validação contra espécie, geração, datas e território; não modificar fingerprint ou seed. Continuar janela V9/V8. Preservar saves V1–V7 sem exigir novas mecânicas.
- Atualizar eventos de população por intervalos e nas transições de região, não a cada quadro. Renderizar e simular física detalhada apenas na área ativa. Limitar contagens a capacidade, impedir reprodução repetida no mesmo tick e manter migração/retorno idempotentes.
- Preservar indivíduos especiais, pets e vínculos. Não substituir um companheiro morto/desaparecido automaticamente.
- A noção de imigração é ecológica; não pressupõe que toda espécie atravesse o mar ou que seja necessário simular a travessia em tempo real.

## Critérios de QA

- Vaga livre com adultos elegíveis → juvenil após prazo, mesma espécie/grupo, nenhum aumento acima da capacidade.
- Sem adultos elegíveis → nenhuma ninhada; imigração adulta somente com habitat/fonte plausível; território isolado pode permanecer vazio.
- Último adulto morto com filhotes existentes → filhotes preservados, crescem no prazo; não criam novos filhotes.
- Caça, predação, capturas, grupos simultâneos, migração sazonal, mudanças de região e sono longo não duplicam eventos nem agentes.
- Capivara juvenil nasce e se move em segurança, muda sprite/colisão e amadurece após prazo; save portátil e recarga preservam estágio e prazo, saves 0.5.0d continuam válidos.
- Revisão de sprites, caça, loot, colisão, predadores, recursos, performance e ecossistema da semente 1808-1997 e sementes adicionais.

## Cronograma

0.5.0d1: cartografia inicial entregue. 0.5.0d2: base e capivaras entregues. 0.5.0d3: unificação de mortalidade e saciedade por presa entregues. 0.5.0e–g: novas espécies usam a base. 0.5.0h1–h3: integração de todos os grupos existentes; h4: estoques compartilhados entre fauna, jogadores e NPCs; h5: equilíbrio trófico e QA. Relevo V10 e contas permanecem na sequência prevista.


## Implementação d2–d3

- Capivaras: dois adultos elegíveis (sem sexo individual explícito neste piloto); 12–20 dias de jogo para uma vaga, maturação em 12 dias. Grupo sem par recebe adulto de grupo conectado apenas se doador tiver pelo menos três adultos. Sem fonte, nova tentativa em quatro dias. A vaga do doador entra na mesma fila. IDs continuam sendo vagas, não identidades permanentes.
- Juvenil: sprites 34×24, 16 quadros a partir das poses adultas, 2 pontos de vida, 1 carne, sem couro, velocidades 18/68/48 (caminhada/corrida/nado). Adulto 52×34, 4 pontos de vida, 3 carnes e 1 couro.
- life opcional com origem, estágio e datas absolutas; mealUntil opcional para felinos/canídeos. Jiboia continua usando boaDigestUntil.
- Em V8/V9, caça, captura manual, caranguejos e predação de presas já existentes usam a mesma fila de vagas. Intervalos da caça de aves são mantidos; capivara/veado 12–20 dias, teiú 8–14; novos intervalos para saruê, tatu, jabuti, calango e cururu. Ausências antigas de predação/aves são convertidas preservando o prazo original. Não reabilitar capturas históricas permanentes sem data.
- Saciedade independe da reposição. Felinos grandes: 8–72 horas conforme tamanho da presa, jiboia 8–48, pequenos predadores 5–30. Jovens têm menor valor alimentar. Não acrescenta relações de caça, nem cria mortes fora da região/área simulada.
- As demais espécies ainda usam reposição provisória conforme vagas antigas; reprodução e migração específicas, estoques compartilhados, balanço trófico e QA prolongada permanecem previstos em e–h5.

## Implementação 0.5.0e — jacaré-de-papo-amarelo
- V9: até quatro núcleos territoriais de 3–4 vagas, em margens quentes de água doce. Sem oceano, correntezas rápidas, água fria ou salobra. Núcleo é agrupamento ecológico, não um bando seguindo o mesmo líder.
- Dois adultos elegíveis no núcleo permitem nascimento fora da vista: 18–28 dias de renovação, 18 de maturação. Se não houver par, imigração somente por corredor conectado e doador com três adultos ou mais; nova tentativa após seis dias. A fase de ovos/ninho explícitos e cuidado parental permanece para a revisão h.
- Filhote tem 3 HP, 1 carne, sem couro; adulto 6 HP, 3 carnes, 1 couro. Caça natural de presas pequenas, inclusive capivaras juvenis, com saciedade de 12–72 horas. Adultos ameaçam humanos próximos e podem dar bote na água; filhotes fogem. Não caça companheiros.
- Vagas, geração, vida e saciedade continuam usando os mesmos campos opcionais do save. Nenhuma renumeração de fauna prévia.

## Implementação 0.5.0f — sucuri-verde
- V9: até três territórios ecológicos de três vagas cada, em margem quente de água doce; sem bando ou seguimento obrigatório. Sem água salobra ou mar.
- Dois adultos elegíveis, renovação em 20–32 dias, maturação em 20; migração somente com corredor conectado e doador com três adultos ou mais. Nova tentativa em oito dias; nunca gera filhote sem adultos.
- Constrição de fauna elegível, soltura se a captura falhar ou for interrompida, digestão de 12–72 horas. Filhote caça presas pequenas e foge do jogador; adultos defendem-se com mordida sinalizada, sem peçonha ou imobilização do jogador.
- Adulto 6 HP, três carnes e um couro; juvenil 3 HP, uma carne e sem couro. Campos opcionais existentes life e mealUntil.

## Implementação 0.5.0g — pescadores de água doce
- V9: até 9 lontras, 12 martins-pescadores e 9 biguatingas por região elegível, em núcleos de três vagas; não são bandos obrigatórios. V8 não muda.
- Lontra: renovação em 15–25 dias, maturidade em 16, nova tentativa em 6. Martim: 8–14, 9 e 4. Biguatinga: 12–20, 12 e 5. Dois adultos no núcleo; imigração adulta somente com três adultos no núcleo doador e corredor conectado, sem criar biomassa. Ovos/ninhos visíveis ficam para h3.
- Filhotes têm sprites próprios, velocidades e HP menores. Juvenis de todas essas espécies são presas elegíveis de jacaré e sucuri; submersos ou em voo não são capturados. Mudança de estágio é adiada em voo/mergulho.
- Alimentação: manchas renováveis de pesca de margem, com espera de 90 minutos de jogo compartilhada com garças. Não retiram peixe do inventário/estoque do jogador; essa integração permanece em h4.

## Implementação 0.5.0h1 — demais mamíferos
Nove perfis novos em V8/V9, sem renumerar ou aumentar as vagas do gerador. Os seis perfis anteriores continuam ativos.

| Espécie | Renovação (dias) | Maturação (dias) | Reprodução |
|---|---:|---:|---|
| Veado-campeiro | 12–20 | 20 | Mesmo grupo, macho e fêmea |
| Saruê | 8–12 | 12 | Dois adultos de territórios próximos |
| Tatu-bola | 12–18 | 16 | Dois adultos de territórios próximos |
| Gato-do-mato | 18–28 | 18 | Dois adultos, juvenil dependente |
| Cachorro-do-mato | 18–26 | 18 | Dois adultos, juvenil dependente |
| Graxaim-do-campo | 18–26 | 18 | Dois adultos, juvenil dependente |
| Onça-pintada | 25–40 | 30 | Dois adultos, juvenil dependente |
| Suçuarana | 24–38 | 28 | Dois adultos, juvenil dependente |
| Morcego | 10–18 | 10 | Dois adultos próximos e poleiro existente |

- Tempos são parâmetros de jogo, não reprodução real. Espécies sem sexo explícito usam abstração de dois adultos; o veado utiliza o dimorfismo já registrado.
- Núcleos solitários não são convertidos em bandos: proximidade é avaliada entre vagas territoriais de terra firme. O animal pode seguir rotina independente.
- Migração: mesma espécie e corredor terrestre conectado, doador com pelo menos três adultos, sem atravessar mar nem criar biomassa. Tentativa em seis dias se não houver fonte. Sem população adulta recuperável, a vaga permanece vazia. Não simula migração entre regiões nesta rodada.
- Filhotes reutilizam atlas existentes, em 68% do tamanho, com colisão proporcional e velocidade reduzida; nenhum arquivo de imagem foi substituído. Nos carnívoros dependentes, seguem adultos próximos, fogem de ameaças, descansam, procuram água e fazem deslocamentos locais. Não executam ataques de adulto; filhote de veado rende uma carne, sem couro.
- Vínculos de companheiros adultos mantidos; filhotes não são recrutáveis. O Veterano e seus gatos não fazem parte dessas vagas.
- Poleiros removidos não recebem novas gerações. Ausências e maturação seguem o relógio e não materializam animais na área visível.
- Próxima rodada h2: integrar os ninhos de calango/jabuti, os ovos de sapo e os girinos já existentes sem duplicar vagas/recursos nem quebrar a coleta de ovos. H3: separar residentes de migrantes e colônias/estoques, preservando marés e ciclos de pesca.


## Implementação 0.5.0h2 — répteis e anfíbios

Seis perfis adicionais, total de 21 espécies com ciclo individual; V8/V9, sem alteração da geração.

| Espécie | Prazo inicial de renovação (dias) | Incubação (dias) | Maturidade após nascimento (dias) |
|---|---:|---:|---:|
| Jabuti-piranga | 14–22 | 6 | 24 |
| Teiú | 8–14 | 5 | 18 |
| Calango | 4–7 | 3 | 10 |
| Cascavel | 18–28 | — vivípara | 20 |
| Jiboia | 20–32 | — vivípara | 24 |
| Sapo-cururu | 4–7 | 2 | 10 (4 em estágio larval) |

- Dois adultos elegíveis no território conectado; migração de adulto de área doadora com pelo menos três exemplares, como h1. Timings são parâmetros condensados de jogo. Sem par ou doador, nova tentativa em seis dias.
- Postura tem a mesma vaga original ID; guarda espécie, progenitor, data de postura/eclosão e posição em `ecology.broods`. Ninhos já gerados, quando compatíveis próximos, vinculam uma postura por ninho; onde não há prop, existe incubação abstrata, sem sprite, item ou agente extra. A coleta do ninho vinculado de calango cancela a postura sem mudar a quantidade de ovos da receita. Calango e cururu iniciam postura nas chuvas/trovoadas.
- Ovos observacionais e recursos preexistentes continuam como sinais/estoques abstratos; a postura representa um recrutamento viável, não a contagem integral dos ovos do ninho. Após eclosão, o recurso preexistente permanece independente; não gera outro animal por si só.
- Girino gerado em água doce rasa (lago/vau; sem água salobra) usa o atlas girino. Depois de quatro dias, procura margem segura conectada à vaga natal e muda para sapo jovem com o mesmo ID; maturação dez dias após eclosão. Se estiver visível ou margem indisponível, aguarda. Os grupos estáticos sazonais de girinos continuam como sinais ambientais e não se transformam em novos sapos.
- Jabutis iniciais jovens passam a amadurecer aos 24 dias e usam seu sprite original próprio. Outros jovens reutilizam arte existente em 68% do tamanho; jiboia mantém oito direções e só caça presas pequenas quando jovem. Cascavel conserva aviso e defesa venenosa. Coleta direta de jovens de jabuti/sapo não concede carne.
- Saves anteriores sem `broods` continuam válidos; posturas e estágio larval são opcionais. Nenhum ID, semente ou atlas de arte alterado. Nenhum processamento visual de ovos extras.
- Limite: maturação e eclosão dependem de espaço seguro fora da visão; sem simulação de ovos segundo a segundo. Aves e ciclos de estoques restantes seguem para h3; homologação física e calibração em h5.


## Implementação 0.5.0h3 — demais animais e estoques

Total de 29 perfis individuais, mais o visitante sazonal pinguim-de-magalhães. V8/V9, sem alterar a geração, os sprites ou IDs.

| Espécie | Renovação inicial (dias) | Incubação/recrutamento (dias) | Maturação (dias) |
|---|---:|---:|---:|
| Sanhaço | 3 | 3 | 8 |
| Garça | 5 | 4 | 12 |
| Gralha-azul | 4 | 3 | 10 |
| Coruja | 12–18 | 5 | 15 |
| Uçá | 4–7 | 3 | 9 |
| Guaiamum | 6–10 | 4 | 12 |
| Aratu | 3–6 | 3 | 8 |
| Escorpião | 10–16 | — vivíparo | 12 |
| Martim-pescador (perfil existente) | 8–14 | 3 | 9 |
| Biguatinga (perfil existente) | 12–20 | 4 | 12 |

- Postura ocupa vaga única, com dois adultos elegíveis próximos e corredor conectado. Ninho existente de coruja pode estar vinculado: recolher o último ovo cancela a postura, sem mudar receita, quantidade ou persistência do recurso. Sem ninho compatível a postura é abstrata. Coruja precisa de poleiro existente. Aves jovens mantêm o atlas original reduzido; martim/biguatinga preservam seus sprites próprios.
- Crustáceos: fase larval agregada na incubação, não cria larvas visíveis ou novos agentes. O jovem ocupa sua própria vaga/toca/raiz fixa; não é capturável. Adultos conservam fuga, abrigo conforme a maré e captura furtiva. Migração transfere um adulto de núcleo doador conectado em manguezal (três adultos ou mais), abrindo sua antiga vaga, nunca duplicando contagem.
- Escorpião: registro de ciclo vivíparo e maturação disponível quando a vaga é removida; mantém veneno, aviso, esconderijo e ausência de caça direta. Não acrescenta abate de coruja, escorpião ou pinguim pelo jogador.
- Pinguim: visitante, não reproduz localmente. Se vaga for perdida por mortalidade ecológica, aguarda a próxima chegada anual escalonada. Visita e partida existentes não são alteradas.
- Girinos ambientais mantidos como sinais sazonais; o sapo-cururu h2 contém o estágio larval real.

| Grupo abstrato | Capacidade ou recuperação |
|---|---|
| Peixes (mar, lago, rio/vau, estuário e água fria) | 6 capturas por componente dentro de setor de 8×8 tiles; +1 a cada 12 horas de jogo |
| Minhocas | 3 coletas por componente de solo em setor de 8×8; +1 a cada dia; aparição condicionada à umidade existente |
| Ostras | Banco existente: 2 maduras por coleta, 3–5 dias de recuperação, maré baixa; pequenas ficam |
| Uruçu | Colônia existente, 4 dias para nova coleta de mel, voo sob clima/horário existente |
| Abelhas defensivas | Colônia existente e recuperação configurada, sem matar/recriar enxames a cada coleta |

- Peixes não viram agentes: vara e arpão debitam uma unidade apenas em captura bem-sucedida. Filés e tipos de peixe continuam iguais; tainha/robalo usam o mesmo cardume estuarino, com seleção por maré. Ponto esgotado impede gastar isca; sombra não sinaliza mais um cardume vazio. Solo esgotado não gera minhocas. Recompensa por perícia existente mantida.
- A unidade é oportunidade de captura/coleta, não cálculo de biomassa nem contagem literal de ovos. Setores não compartilham estoque através de terra ou tipos de água distintos dentro do setor; um lago grande pode possuir vários estoques adjacentes. Estado só é registrado em `delta.harvest` quando houve retirada e é descartado na recuperação ao consultar; saves regionais já guardam esse campo. Nenhum save estrutural novo.
- Não há transferência de estoque entre setores nem débito dos NPCs/garças nesta rodada; h4 integra os consumidores. Tempos e capacidades são parâmetros de jogo a calibrar em h5. V1–V7 conservam os ciclos anteriores.
- Correção de tolerância numérica nos horários de incubação/maturação: frações do relógio não invalidam posturas legítimas.
