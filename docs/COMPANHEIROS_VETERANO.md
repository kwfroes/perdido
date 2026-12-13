# Perdido — Eva e os companheiros do Veterano
Versão 1.3.2 | Planejamento aprovado para o Mundo Vivo | 13/12/2026

## 1. Propósito

Eva é uma homenagem à gatinha de Kevin Fróes, falecida ainda filhote. No mundo de Perdido, ela permanece jovem e acompanha o Veterano em suas viagens. O sistema deve permitir acrescentar outros gatos do criador, incluindo Dolly, Marvel e Marvin, sem reimplementar a IA para cada animal.

Este documento é uma especificação de desenvolvimento, não um patch executável. Deve ser integrado à frente do Veterano após o fechamento da rodada 0.4.8f, respeitando as rodadas 0.4.8e–f já programadas. Ver sequência 0.4.8g1–g5 abaixo.

## 2. Identidade visual e assets

Eva: pelagem felpuda creme/clara, marcas cinza na testa e nas bochechas, patas e orelhas acinzentadas, olhos azul-acinzentados, nariz escuro, cauda felpuda. Preservar as proporções de filhote, sem coleira ou acessórios.

Folha cardinal (16 poses): linhas L, O, S, N; quatro quadros por linha, primeiro em repouso seguido de três poses de caminhada.

Folha complementar (20 poses): linhas SE, SO, NO, NE; quatro quadros por linha. Última linha: sentada, dormindo enrolada, espreguiçando e olhando para cima.

Total de Eva: 36 poses conceituais. Confirmar visualmente cada quadro antes de recortar. As folhas geradas não são atlas final de produção. Consultar o sprite e o renderizador do gato atual para determinar tamanho nativo, convenção de direção, duração e âncora. Preservar escala menor de filhote, transparência e pixel art sem suavização. Não mudar o atlas dos gatos existentes. Se o motor usa menos direções, mapear diagonais para as animações disponíveis até habilitar as oito direções sem regressões.

Dolly: gata adulta de pelagem cinza e branca, cauda longa e felpuda, peito e patas brancos, focinho branco, nariz escuro, queixo cinza característico e olhos dourado-oliva. Manter proporções adultas. Duas folhas propostas no mesmo padrão de Eva, com poses especiais deitada de lado observando, deitada com patas estendidas, dormindo e sentada.

Sugestão de organização (adaptar aos diretórios reais):
- assets/sprites/companions/eva/ — folhas originais e atlas normalizado.
- Dados de identidade e animações separados da lógica de acompanhamento.
- Marvel: tigrado marrom e preto, focinho/peito e patas brancos, olhos amarelo-esverdeados. Marvin: preto, olhos amarelo-esverdeados. Ambos adultos, irmãos gêmeos, com atlas individuais de oito direções e poses especiais. Validar as folhas antes de ativar.

## 3. Catálogo de companheiros

IDs permanentes, independentes do nome exibido.

| ID | Nome | Identidade | Disponibilidade inicial |
|---|---|---|---|
| veteran_cat_eva | Eva | Filhote, homenagem | Ativa |
| veteran_cat_dolly | Dolly | Adulta, tranquila e observadora | Após validação dos assets |
| veteran_cat_marvel | Marvel | Adulto, tigrado com branco, afetuoso | Em dupla com Marvin |
| veteran_cat_marvin | Marvin | Adulto, preto, reservado com estranhos | Em dupla com Marvel |

Permitir novos registros no catálogo. Cada gato pode possuir sprite, escala, velocidade, personalidade, preferências, animações e diálogos próprios. Compartilhar a máquina de estados. Não reutilizar automaticamente a pelagem de Eva nos demais animais. Gatos adicionais permanecem desativados até seus assets e perfis individuais serem validados.

Contrato ilustrativo:
```json
{
  "id": "veteran_cat_eva",
  "displayName": "Eva",
  "ownerId": "npc_veterano_001",
  "species": "cat",
  "lifeStage": "kitten",
  "enabled": true,
  "protectedMemorial": true,
  "recruitable": false,
  "personality": {
    "curiosity": 0.95,
    "playfulness": 0.98,
    "restPreference": 0.15,
    "sociability": 0.6,
    "independence": 0.4
  }
}
```
Valores numéricos são sugestões ajustáveis. Os traços qualitativos de Eva e Dolly foram informados por Kevin.

### Personalidades individuais
- Marvel: afetuoso, gosta de encostar nas pessoas. Quando o Veterano parar, frequenta o estado de proximidade e pode encostar suavemente nas pernas, sentar perto ou descansar ao lado. Pode aproximar-se voluntariamente do jogador em contexto seguro; não presumir que aceita ser carregado.
- Marvin: reservado com estranhos; mantém distância do jogador, recua se este tentar tocar ou pegar nele. Não permitir que jogadores o carreguem ou forcem carinho, mesmo com afinidade alta. Pode permanecer perto de Marvel e do Veterano. Não transformar cautela em agressividade automática.
- Vínculo fraterno: Marvel pode se aproximar das pessoas enquanto Marvin observa de distância segura. Ambos procuram um ao outro ao retomar a marcha.
- Eva: extremamente brincalhona, raramente parada. Priorizar explorar, brincar, correr atrás de folhas e insetos e retornar; reduzir a probabilidade de longos descansos enquanto o Veterano estiver ativo.
- Dolly: também brincava, mas preferia deitar e observar em qualquer lugar. Priorizar descanso alerta, com cabeça erguida e patas estendidas, observação tranquila e retomada gradual da caminhada. Não confundir descanso com sono.
- Em paradas seguras, uma pode brincar enquanto a outra observa. Usar pesos e durações independentes; não sincronizar estados.
- Parâmetros iniciais de Dolly: curiosidade 0.55, brincadeira 0.45, preferência por descanso 0.90. Não inferir sociabilidade ou independência sem informação adicional.

## 4. Aparições e vínculo com o Veterano

- Eva pode acompanhar o Veterano desde a primeira implementação; inicialmente preferir que esteja presente na maior parte dos encontros elegíveis, sem exigir presença em todos.
- Reutilizar o sistema de raridade do Veterano: nenhuma rolagem de encontro independente de cada gato.
- Com outros gatos disponíveis, permitir que ele esteja sozinho, acompanhado por um ou por vários, conforme contexto e capacidade de navegação. Limite máximo de dois companheiros simultâneos do Veterano, independente do limite dos pets do jogador. Não ampliar sem decisão explícita futura. A dupla precisa de duas vagas; nunca truncá-la para preencher apenas uma vaga.
- Resolver a composição uma única vez por encontro, com seed persistente, sem mudar ao recarregar.
- Cada gato é único no mundo, nunca um spawn genérico de fauna.
- A presença do animal não modifica a chance de presentes ou tesouros automaticamente.
- Ao fim do encontro, o Veterano e seus companheiros partem juntos. Remover somente fora do campo de visão ou na transição segura de região.

### Regra indivisível dos irmãos gêmeos
Marvel e Marvin aparecem sempre juntos ou ambos ausentes. O sorteio seleciona unidades de composição: Eva, Dolly e a dupla Marvel + Marvin. Com limite de dois gatos, são válidos: nenhum, Eva, Dolly, Eva + Dolly ou Marvel + Marvin. A dupla ocupa as duas vagas e não acompanha Eva ou Dolly no mesmo encontro. Reservar duas vagas atomicamente e validar ambos os assets e pontos de navegação antes de materializar. Se um falhar, adiar ambos. Persistir os dois IDs e a unidade de grupo; corrigir saves incompletos sem duplicar. Entradas, saídas e transições são conjuntas. Podem ocupar posições diferentes, mas devem permanecer próximos e retornar um ao outro sem teleporte visível. Não sincronizar os ciclos de caminhada.

## 5. Comportamentos

Estados: seguir, explorar, retornar, aguardar, sentar, descansar, interagir e evitar perigo.

- Distância variável de acompanhamento: sugerir 1–3 tiles, com pequenas pausas e exploração local de até 4–5 tiles em área segura.
- Manter distâncias diferentes entre integrantes do grupo; evitar sobreposição, filas rígidas e movimento sincronizado.
- Quando o Veterano parar para conversar, os gatos podem aguardar, sentar ou investigar objetos próximos.
- Se ele retomar a marcha, retornar gradualmente e acompanhar.
- Reutilizar colisão, navegação e atualização de fauna/pets existentes. Evitar cálculo de caminho a cada frame; escalonar atualizações e reutilizar rotas quando possível.
- Gatos podem reagir a chuva, ruídos e ameaças afastando-se para local seguro; proteção não deve significar atravessar paredes ou ignorar a geografia.
- Em vaus, respeitar profundidade e renderização de oclusão pela água. Filhotes devem evitar águas profundas. Se não houver rota segura, o Veterano aguarda, contorna ou, em evolução futura com animação própria, carrega o gato. Não mostrar o animal caminhando sobre água.
- Em barco, usar posição de passageiro segura; na ausência de suporte, impedir embarque incompatível ou preservar o grupo em terra. Nunca deixar o gato abandonado por uma transição.
- Se houver bloqueio prolongado, recompor o grupo fora da visão em posição acessível, sem teleporte visível.

## 6. Proteção da homenagem

Eva e os demais companheiros pessoais não pertencem ao ciclo de caça, mortalidade ou domesticação da fauna comum.
- Sem dano fatal, fome letal, envelhecimento ou morte.
- Não podem ser capturados, vendidos, consumidos ou recrutados pelo jogador.
- Não geram loot nem experiência por agressão.
- Evitam combate; comportamento visual de fuga quando ameaçados. Não concedem vantagem de combate.
- O Veterano pode reagir negativamente à tentativa deliberada de maltratar um companheiro, sem punir acidentes de movimentação.
- A proteção vale apenas para os registros especiais, não muda a fauna ou os pets comuns.

## 7. Interação e diálogos

Ações contextuais: observar, chamar suavemente, oferecer carinho (se receptivo). Alimentar é opcional e respeita o inventário, sem ser necessário para sobrevivência do gato.

A receptividade pode variar por gato e por encontros anteriores; ela não compra a confiança do Veterano por repetição. Limitar alterações de afinidade a eventos significativos por encontro. Usar a interface atual de diálogos, com escolhas por toque/teclado e saída livre.

Exemplo de conversa:
- Jogador: “Qual é o nome dela?”
- Veterano: “Eva. É minha companheira de viagem.”
- Jogador: “Vocês estão juntos há muito tempo?”
- Veterano: “Menos tempo do que eu gostaria. Mas, por aqui, ainda temos muitos caminhos para percorrer.”

Outras falas sugeridas:
- “Ela é pequena, mas não perde uma oportunidade de explorar.”
- “Espera um pouco. A Eva ficou para trás.”
- “Gatos têm um jeito próprio de encontrar o caminho.”
- “Parece que ela gostou de você.”

Falas específicas de Dolly:
- “Essa é a Dolly. Se encontrar um lugar confortável, pronto.”
- “A Eva não para quieta. A Dolly prefere observar.”
- “Ela está descansando, mas está de olho em tudo.”

Falas dos irmãos: “São gêmeos. Onde um vai, o outro vai também.”; “O Marvel gosta de ficar encostado na gente.”; “O Marvin não gosta de estranhos. Melhor deixar ele quietinho.” Para futuros companheiros, confirmar suas personalidades com Kevin. Evitar contar a história real de perda dos animais como texto obrigatório do jogo.

### Aprendizado: Paciência felina (decisão de 13/12/2026)

Ensinamento opcional, concedido pelo Veterano somente quando o jogador estiver em relação **cordial ou confiança** (afinidade ≥ 25 antes da conversa), o assunto envolver seus gatos ou o gato-do-mato, e uma escolha explícita de interesse for confirmada. Não é presente, tesouro, domesticação automática nem efeito de passar ao lado do NPC. Priorizar a oportunidade inédita quando houver companheiro presente; após um encontro anterior com os gatos, pode ocorrer em diálogo contextual de recordação. Não prometer um encontro específico nem oferecer repetidamente após aprendizado.

Exemplo de fala (ficcional, mecânica do jogo): “Com os meus, aprendi que não adianta apressar a aproximação. Quando encontrar um gato-do-mato, mantenha-se baixo, não avance sobre ele. Mostre o filé de peixe cru, fique parado e deixe que ele se aproxime sozinho. Se recuar, dê espaço e tente outra vez.”

- Registrar uma única flag global persistente de conhecimento, sugerida `veteran.lessons.catFamiliarity = true`, com encontro e dia de aprendizado para validação e diário. Migrar saves antigos como não aprendido. Conhecimento continua válido mesmo se a afinidade diminuir depois; não pode ser acumulado ao ouvir a mesma dica novamente.
- Multiplicar apenas o ganho de confiança por oferta realmente aceita de alimento ao gato-do-mato selvagem (`species === 'gato'`, sem companion): ×2, aplicado no mesmo ponto de `familiarizeStep` que já confirma o consumo e soma `def.familiar.gain * ctx.trustMult`. Não dobrar o ganho ao simples contato, nem afetar cães, gatos memoriais ou demais espécies. Não diminuir a confiança necessária para vínculo.
- Manter o talento Amiga da fauna de Helena (×1,15) multiplicativo: ×2,30 no gato-do-mato enquanto não familiarizado como companheiro. Seu benefício continua aplicável aos demais animais nos moldes atuais.
- Base atual: 18 pontos por oferta aceita; vínculo aos 80. Sem outros modificadores: 5 ofertas a partir de 0; com ensino: 36 por oferta, 3 ofertas. Helena: 20,7 → 41,4; 4 → 2 ofertas. É uma velocidade de ganho dobrada, não promessa literal de metade do tempo de relógio, devido aos limiares discretos, fome, encontro e intervalos.
- Manter alimento debitado, limite atual de duas ofertas/dia por animal, intervalo mínimo de 180 minutos do jogo, postura/segurança, fome, percepção, atividade noturna, distância e perda de confiança ao assustar. Nada é concedido retroativamente e o bônus é limitado pelo clamp existente de 0–100.
- Incluir entrada no diário, por exemplo “Paciência felina — conselho do Viajante: espere que o gato-do-mato aceite a oferta por vontade própria.” Mostrar mensagem discreta de aprendizado uma única vez. Não expor flags/números na interface de conversa e não transformar a dica em desbloqueio obrigatório.

Critérios adicionais: recusa/cancelamento/afinidade insuficiente não ensina; relação cordial e confiança permitem a escolha; repetição não acumula; ofertas canceladas não ganham confiança; ganho normal dos demais animais e de Helena preservado; save, importação, viagem e reencontro mantêm a flag; os quatro gatos especiais nunca recebem efeitos de domesticação ou recrutamento.

## 8. Persistência e integração

Adicionar campos opcionais ao save do Veterano, com migração não destrutiva:
- versão do esquema de companheiros;
- IDs presentes neste encontro;
- conhecimento aprendido e registro idempotente da dica de familiarização;
- estado e posição de cada companheiro ativo, quando necessários à recuperação;
- memória individual de interações e receptividade;
- identificadores de efeitos já aplicados.

Posições transitórias podem ser derivadas do Veterano durante restauração, desde que em locais seguros e sem duplicação. Carregar saves antigos com estado inicial válido. Não modificar a afinidade já acumulada, presentes resolvidos ou descobertas registradas. Não usar índices da lista como identidade. Validar IDs desconhecidos e ignorar gatos desativados sem quebrar o save.

## 9. Rodadas propostas

| Rodada | Escopo |
|---|---|
| 0.4.8g1 | Validar atlas de Eva e escala; catálogo e instância única |
| 0.4.8g2 | Acompanhamento, exploração local, retorno e saída em conjunto |
| 0.4.8g3 | Descanso, interações, proteção e diálogo com memória; aprendizado da dica de familiarização do gato-do-mato |
| 0.4.8g4 | Travessias, interiores, embarcações e restauração segura |
| 0.4.8g5 | Suporte a múltiplos gatos e inclusão de Dolly, Marvel e Marvin conforme disponibilidade dos sprites |

Reaproveitar os sistemas existentes antes de criar novos. Os cinco incrementos sucedem à 0.4.8f, antes da experiência inicial 0.4.9; não renumerar nem substituir 0.4.8e–f. O núcleo 0.4.8f e as rodadas g1–g5 estão implementados; h1 implantada; próxima h2 (autonomia do acampamento portátil).

## 10. Critérios de aceitação

- [ ] Eva permanece reconhecível como filhote em todas as direções.
- [ ] Ciclos de caminhada têm alternância natural e âncora estável.
- [ ] Não há regressão visual ou funcional nos gatos existentes.
- [ ] Aparece apenas uma Eva por mundo e acompanha apenas o Veterano.
- [ ] Mantém distância variável; explora, para e retorna naturalmente.
- [ ] Não atravessa obstáculos, água profunda ou outras entidades.
- [ ] Permanece protegida sem gerar vantagem explorável.
- [ ] Interações não multiplicam afinidade, itens ou descobertas.
- [ ] O grupo não se perde ou duplica em saves, interiores e mudanças de região.
- [ ] Save anterior à implementação carrega corretamente.
- [ ] Múltiplos companheiros têm identidade, memória e animações independentes.
- [ ] Eva brinca com frequência e Dolly descansa observando, sem sincronização artificial.
- [ ] Dolly mantém as marcas faciais e a postura característica de descanso.
- [ ] Marvel e Marvin são ativados apenas após validação de ambos os atlas e aparecem sempre juntos, inclusive após recarga, transição ou falha de spawn.
- [ ] Marvel procura proximidade quando o Veterano para; Marvin recua de estranhos e não aceita ser pego.
- [ ] Com limite de uma vaga restante, a dupla não é selecionada parcialmente.
- [ ] Testes desktop/mobile e desempenho com grupos ativos.
- [ ] Grupo sem repetição, nenhum deles desaparece enquanto observado; o Veterano só encerra presença após todos fora da vista.
- [ ] Dica de Paciência felina, gatilhos sociais, multiplicador, não acumulação, talento de Helena e regras atuais de oferta validados.

## 11. Análise técnica dos arquivos recebidos

Pacote de referência: `Perdido-Companheiros-Veterano-1.2.0(1).zip` (seis PNGs e documento). Eva e Dolly: folhas de 16 + 20 poses conceituais cada. Marvel e Marvin: folhas de 9 linhas × 4 quadros, 36 poses cada. RGBA, dimensões originais variáveis de 1122×1402 a 1265×1244/1246×1263 e 1182×1330; total de imagens ~7,44 MB descompactadas. Não publicar folhas brutas no PWA. Recortar, validar orientação real, transparência das bordas, pixelização, escala e âncora por pose. Harmonizar densidade/contorno e contraste com o gato-do-mato; Eva/Dolly mais volumosas, Marvel/Marvin mais esguios, preservando suas pelagens e proporções. Marvin deve permanecer legível sobre mata e à noite sem clarear a pelagem irreconhecivelmente.

Referência do motor atual: `js/data/quadrupedSprites.js`, gato-do-mato com células 52×48, âncora 26×43, atlas 260×240; não copiar dimensões cegamente, pois os memoriais têm oito direções e poses próprias. `js/systems/companions.js` já oferece navegação, exploração, pausas e retorno de pets do jogador; compartilhar primitivas, não registrar os memoriais como pets do jogador ou fauna caçável (seu dono é o Veterano). `js/game/veteran.js` já tem agenda rara, movimento de terra e save global; ampliar corpo/rota/saída para o grupo, sem sorteios independentes. Validar posição de todos antes de materialização, separar suas colisões no índice, respeitar ameaça/água e evitar teleporte enquanto qualquer membro está visível.

O Veterano não navega em mar aberto nem entra em interiores hoje; a rodada 0.4.8g4 deve garantir segurança em vaus, limites de scene, arquivamento de região e restauração, sem inventar embarque ou interior incompatível. Qualquer nova navegação do Veterano requer rodada própria.

## 12. Direção afetiva

Os companheiros não são itens colecionáveis nem recompensas. São pequenos personagens com lugar no mundo, parte da vida do Veterano. Eva permanece com a aparência da época em que Kevin a conheceu e poderá continuar explorando ao lado dele.


## 13. Entrega 0.4.8g1–g2

- Eva normalizada em `assets/animals/companions/eva.png`: 144×324, 36 células de 36×36, âncora (18, 32), oito direções e quatro poses. Pelagem e proporções preservadas dos originais aprovados; arte do gato-do-mato intacta. Arquivo ~38 KB, somente atlas produzido é publicado. Ferramenta de reprodução: `tools/build_veteran_eva.py`.
- Catálogo `js/data/veteranCompanions.js`: IDs estáveis; na entrega g1–g2 somente Eva habilitada; os três adultos foram habilitados em g5. Sorteio determinístico de 80% dos encontros elegíveis quando o atlas está disponível. A posição real é validada antes de ativar o grupo; sem spawn independente.
- IA `js/systems/veteranCompanions.js`: exploração lúdica em raio de até 88 px, retorno, pausas e marcha pelo deslocamento físico; corpo separado (10×6), navegação compartilhada, rastro terrestre do Veterano e reagrupamento em caso de distância. Sem teleporte em jogo; fora da lista de fauna e de pets recrutáveis.
- Grupo não sai enquanto qualquer membro estiver observado; remoção conjunta. IDs/posição/direção/modo/sequência no registro global ativo, legado sem companheiros válido. Em g1–g2 evita água; travessias refinadas, reentrada de interiores, recuperação de bloqueios extremos em g4.
- Teste automatizado em sessão real simulada: 2.203 px de marcha, distância máxima 116 px, oito direções, quatro estados, sem atravessar obstáculos nem sobrepor o dono, render, exportação/importação, duplicação rejeitada, transição regional e saída conjunta. O motor continua sem interação direta com o gato (g3).
- Marvel e Marvin: usar as artes revisadas mais recentes (1.2.1, não assumir que 1.2.0 já contém a revisão). Dolly e dupla permanecem desativados.
- Rodadas restantes: g3 (interação, proteção ativa, dica), g4 (travessias e QA), g5 (outros gatos e grupos completos). Teste manual e Android físico pendentes.


## 14. Entrega 0.4.8g3–g4

- G3: menu contextual de Eva (observar, chamar suavemente, oferecer carinho se receptiva, deixar em paz), acionável por teclado/toque. Memória global individual por encontro, carinho altera receptividade própria no máximo uma vez por encontro, nunca a afinidade do Veterano. Eva recua de ameaças percebidas ou movimentos bruscos próximos e pode retornar ao dono. Não pertence à fauna caçável e não pode ser atacada/recrutada pelo menu. Alimentação opcional e punição por agressão deliberada não foram ativadas: não há ação de ataque aos memoriais.
- Três cenas contextuais adicionais (123 no total, 369 respostas): assunto sobre os gatos, ensinamento com companheiro presente ou memória de encontro anterior. Seleção prioritária quando disponível, espera após recusa; relação cordial/confiança >=25 antes da resolução e escolha explícita. Não gera presente/tesouro/XP. Diário registra Paciência felina; fonte de verdade `veteran.lessons.catFamiliarity` com dia e encontro. Memória `veteran.catMemory`. O save antigo sem esses registros é aceito.
- Ganho apenas na confirmação da oferta: gato-do-mato selvagem sem vínculo +36, Helena +41,4 (base 18 × 2 × 1,15); cachorro +22 sem talento e demais regras preservadas. Não muda limite de ofertas/intervalo, débito, limiar de vínculo nem outros animais.
- G4: Veterano acompanhado evita vau profundo e procura rota terrestre, sozinho ainda cruza normalmente. Em inundação de terreno previamente seco, Eva tenta sair por área rasa; pés ocultos pela lâmina de água e sem sombra seca. Sem natação em mar, embarque ou entrada em casas/cavernas (o grupo continua no exterior, congela durante interior e é restaurado ao sair). Transição regional encerra o encontro sem arquivar duplicatas e preserva memória, aprendizado, presentes, relação e descobertas. Reagrupamento só fora da vista após separação prolongada, em posição livre conectada ao dono; não desloca gato observado.
- QA: suíte de diálogos, limiar/cancelamento/recusa, oferta real e antispam, multiplicador Helena, cachorro inalterado, menu real, ameaça simulada, diário, save portátil, validação de futuro, vau real, renderizador com contrato Canvas de sete argumentos, interior caverna/casa e retorno, transição global, comportamento de g2 e regressões do Veterano. Balanceamento prolongado e Android físico continuam pendentes.
- G5 (planejamento original): habilitar apenas após validar os atlas de Dolly, Marvel e Marvin (versão revisada 1.2.1). Implementar seleção de composições de até dois e unidade indivisível dos irmãos; individualizar observação, afeto, cautela, diálogos e animação.

## 15. Entrega 0.4.8g5
Folhas aprovadas 1.2.1 convertidas para atlas de 176×396 (36 quadros de 44×44) dos três adultos, mantendo Eva intacta. Sorteio de cinco composições válidas e verificação dos dois atlas e pontos antes de ativar os irmãos. Dolly alterna descanso alerta e sono; Marvel se aproxima quando o Veterano ou jogador está parado; Marvin evita estranhos, não aceita carinho e permanece vinculado ao irmão. A memória é por ID, sem alterar o ensino felino. Dois novos assuntos contextuais; não entregam presentes. A recuperação fora de visão e a restauração verificam o grupo. A validação de save antigo não exige gatos; grupos inválidos novos não são aceitos. H1 implantada; próxima h2: autonomia e persistência.

QA automatizado g5: 500 sorteios reproduzíveis com as cinco composições; validação de atlas, dupla incompleta e memória individual. Sessão real simulada: 450 passos de 0,1 s por dupla, sem sobreposição de corpos, sem teleporte, sem entrar em água; irmãos percorreram mais de 1.200 px cada, separação máxima 100 px; Eva e Dolly percorreram 1.447 e 936 px, com 105 passos de descanso de Dolly. Testes de save, render e ausência de atlas, além das regressões existentes de Eva, lição, Veterano e descobertas. Suíte npm test aprovada. Android físico e observação prolongada em jogo continuam pendentes.


**0.4.8h1 — barraca com artes aprovadas:** atlas 96×104, aberta/fechada, mesma âncora, duas camadas no y-sort; corpo temporário, busca limitada por clareira, acesso e três posições internas reservadas. Terminal: `veterano chamar`, `veterano acampar`, `veterano fechar`, `veterano abrir`, `veterano recolher`. H2 permanece responsável pela montagem automática por clima, entrada física dos gatos/Veterano, fogueira, desmontagem autônoma e persistência. Teste isolado e teste de sessão aprovados; testes dos gatos adultos também aprovados. A suíte global parou em arquivo ausente na distribuição original (tests/estuary.test.mjs).


**0.4.8h2 — acampamento autônomo:** inicia busca a partir das 18h, durante noite, chuva forte ou chuva sustentada por 8 s reais de simulação; tenta clareira em busca limitada, aproxima-se antes de montar, espera preparação, conduz cada integrante pela abertura até posição interna sem teleporte. Oculta ocupantes dentro da lona, fecha a porta e permanece até amanhecer/tempo seco por 10 s. Fogo visual opcional em noite seca e vento moderado, em ponto livre afastado da lona e vegetação; usa arte e luz existentes, sem combustível, carvão, calor de gameplay, loot ou objeto persistente do jogador. Chuva apaga imediatamente. Na partida, abre, conduz gatos e Veterano para fora, recolhe após pausa. Ameaças/inundação/obstrução abortam montagem e liberam grupo à IA existente. Save opcional registra fase, posição, progresso por integrante, abertura e fogo; restauração valida limites e ocupação, legado sem camp permanece válido. Transição regional encerra encontro sem resíduo. Testes de sessão: noite com Marvel/Marvin, entrada sem teleporte, fogo em clareira controlada, chuva, save/restore, saída ao amanhecer, transição regional e recusa de save inválido. Testes dos quatro gatos e região passaram. QA visual no Android físico permanece pendente. Próxima: 0.4.9a.
