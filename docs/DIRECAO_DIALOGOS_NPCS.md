# PERDIDO — Direção narrativa e solicitação de falas dos NPCs
**Documento para produção de conteúdo — 12/12/2026.** Entregar os lotes progressivamente; não é necessário produzir tudo numa resposta. Este documento é um briefing, não uma especificação de funcionalidades já disponíveis.

## 1. O que é Perdido
Jogo de sobrevivência e exploração em ilhas brasileiras procedurais, pixel art, com mata, caatinga, manguezal e regiões frias. Quatro protagonistas (Nawa, Cauã, Helena e Mateus). Nenhum é o herói escolhido: as comunidades têm vida independente, famílias, rotinas, profissões, tarefas, estoques, necessidades, reputação, vínculos, chuva, perigos e encontros. O jogador pode visitar, ajudar, trocar, aprender, explorar ou simplesmente ir embora. O tom é acolhedor, humano, direto e às vezes bem-humorado, sem transformar habitantes em distribuidores de tutoriais.

Comunidades ficcionais inspiradas em contextos indígenas, quilombolas e ribeirinhos brasileiros. Não representar todos os povos indígenas como uma cultura única, nem presumir que profissão, gênero ou origem determinem caráter. Não atribuir rituais, crenças, poderes, expressões linguísticas específicas ou costumes inventados a povos reais. As lendas do jogo são mecânicas ficcionais, não recomendações alimentares/medicinais, nem práticas tradicionais reais. Evitar caricaturas, fonética estereotipada, paternalismo e exotização. A profissão é experiência pessoal, não personalidade única.

## 2. Personagens e papéis
| ID | Papel | Vocabulário e assuntos preferenciais |
|---|---|---|
| lider | líder | decisões, comunidade, conflitos pequenos, estoques, reputação, histórias e conhecimentos; sem autoridade infalível |
| agricultor | agricultor/a | terra, chuva e estiagem, colheita, sementes, roça, trabalho e desperdício |
| pescador | pescador/a | água, vento, peixes, corrente, maré, equipamento, travessias e retorno |
| cacador | caçador/a | rastros, animais, silêncio, cautela, alimentação, limites e observação |
| artesao | artesão/ã | madeira, fibra, corda, ferramentas, reparos, barcos, aprendizagem do ofício |
| guardiao | guardião/ã | patrulha, visitantes, segurança, tempestades, animais e advertências |
| morador | morador/a | rotina, família, relações, eventos cotidianos, abastecimento, lazer |
| curandeiro | curandeiro/a (planejado) | escuta, cuidado, preparo de lendas ficcionais, coleta, atendimento, aprendizagem |
| coletor | coletor/a (planejado) | ervas, folhas, frutos, mel, coleta responsável, lugares seguros |

Cada papel deve ter 4 vozes possíveis (não são novas profissões): **reservada**, **acolhedora**, **pragmática**, **bem-humorada**. Variar o ritmo sem exagerar. Não usar fala universal de toda a comunidade. O mesmo NPC conserva sua voz ao longo da partida.

## 3. Lotes prioritários — quantidade recomendada
Produza primeiro um lote piloto de 40 falas (5 de cada um dos 7 papéis atuais + 5 de segurança), para validação do tom. Depois envie lotes de 60–120 entradas JSON cada. A distribuição é a meta por conjunto, não uma exigência de completar tudo de uma vez.

| Grupo | Quantidade de variantes | Total |
|---|---:|---:|
| Papéis atuais: cotidiano de ofício, primeira saudação, revisita, história pessoal, conselho, humor, trabalho ocupado, folga | 8 categorias × 12 por papel × 7 papéis | 672 |
| Curandeiro e coletor planejados: mesmas categorias | 8 × 12 × 2 | 192 |
| Estados universais (lista abaixo) | 16 contextos × 10 | 160 |
| Comunidades: vida cotidiana e ambiente, sem generalizar suas culturas | 3 comunidades × 24 | 72 |
| Biomas: mata, caatinga, mangue, frio | 4 × 24 | 96 |
| Encontros sociais entre NPCs (pares curtos) | 12 situações × 8 pares | 96 pares |
| Lendas bloqueadas: cadeia de missão por fase | 5 lendas × 8 fases × 5 | 200 |
| Ingredientes: oferta, escassez, troca, recusa, agradecimento | 9 papéis × 5 × 4 | 180 |
| Curandeiro: primeiro preparo, repetição, ritual, problema, sucesso | 5 × 12 | 60 |
| Lendas iniciais: pistas e comentários | 5 × 8 | 40 |
**Meta:** 1.672 falas individuais + 96 pares sociais (1.864 linhas de fala, se cada par tiver duas). Pode ampliar depois; qualidade e condições corretas importam mais do que quantidade.

## 4. Contextos de disparo
Contextos universais (16): amanhecer, noite, chuva, pós-chuva, estoque baixo de alimento, estoque baixo de água, carregando recursos, fome, sede, cansado, tarefa urgente, descansando, ajudando outro morador, encontro combinado, aviso de perigo, perigo passou. Perigo deve variar por espécie conhecida e contexto: jiboia, cascavel, escorpião, abelhas, futuro felino e ameaça genérica; NPC comenta somente aquilo que viu ou ouviu de outro morador.
- Reputação (desconhecido/visitante/aceito/amigo de confiança): mudar cordialidade, nunca insultar automaticamente. Primeiro encontro não pode aparecer após reconhecimento. Não assumir vínculo de amizade apenas por repetição rápida.
- Clima/bioma: mencionar chuva, frio, lama, maré, estiagem somente quando a condição correspondente existir. Não afirmar que haverá chuva amanhã se o jogo não tem previsão.
- Família e comunidade: usar nomes apenas se a informação foi registrada; não inventar parentescos, casamento, morte, idade ou profissão futura. Não afirmar «estive com alguém» sem encontro ocorrido.
- Falas de ação não substituem o sistema: não prometer entregar item que falta no estoque, ensinar receita bloqueada sem requisito, oferecer cura inexistente, gerar prêmio por fala ou revelar posição secreta de entidade.

## 5. Lendas e missões (conteúdo planejado; preservar o cronograma)
Catálogo aprovado no arquivo LENDAS_E_CURANDEIROS.md. As cinco lendas iniciais são Caldo de sapo, Sopa de jabuti, Gemada de coruja, Moqueca de teiú e Calango ligeiro. O jogo já tem seis receitas, mas a sexta, Peixe do fundo, será aprendida com líderes quando o sistema de conhecimento estiver pronto. As receitas dão benefícios fictícios. Não tratar como conselhos reais.
| ID previsto | Lenda aprendida | Professor e condição proposta | Ingredientes |
|---|---|---|---|
| peixe_fundo | Peixe do fundo | vila pesqueira: reputação 8, doação 8 filés | 1 filé, 1 resina, 1 folha larga |
| caldo_sertao | Caldo do sertão | caatinga: reputação 25, 5 cabaças com água; vazias devolvidas | 4 umbus, 2 figos-da-índia, 1 mel |
| forca_mangue | Força do mangue | manguezal: reputação 25, 8 madeiras + 4 cordas | 2 carnes de guaiamum, 2 ostras, 1 erva |
| caldo_araucaria | Caldo da araucária | região fria: reputação 25, 10 porções assadas | 6 pinhões, 1 mel, 2 ervas |
| passos_garca | Passos de garça | vila com caçadores: reputação 60, Caça nível 3; sem cobrança | 1 carne de garça, 2 ervas, 1 mel |

IDs novos são propostas; poderão ser mapeados na integração. Não decidir efeitos diferentes dos aprovados. O líder inicia a aprendizagem, não entrega automaticamente ingredientes. O jogador pode coletar ou negociar cada ingrediente, reunir tudo e buscar o curandeiro para o primeiro preparo; depois poderá preparar versões simples/curadas por conta própria. Ritual é serviço especial planejado. Preparos simples duram um dia; curados três, com sal; ritual permanente com metade do efeito, uma vez por lenda. Nenhuma receita deve ficar impossível por causa da semente.

### Oito fases por lenda aprendida
1. `quest_hint`: sugestão/pista sem revelar receita nem mistério inteiro.
2. `quest_offer`: líder explica por que ensina apenas a quem demonstra confiança.
3. `quest_locked`: requisito não atingido; informação objetiva, sem humilhar.
4. `quest_ready`: condição cumprida, falta confirmação explícita (não consome nada).
5. `quest_learned`: confirmação de ensino, receita já registrada.
6. `quest_ingredients`: direcionar a profissionais e alternativas de coleta, sem prometer estoque.
7. `quest_prepare`: curandeiro verifica ingredientes; explicar preparo assistido e falta de itens quando aplicável.
8. `quest_complete`: após preparo real, comentário sobre domínio da receita; sem repetir prêmio.

Para cada lenda, escrever falas diferentes por etapa, mais variantes de recusa/ausência de requisito. Exemplo de diálogos condicionais (originais, não tratar como texto obrigatório):
- Líder, oferta Peixe do fundo: «Quem conhece essas águas aprende a respeitar o fundo. Ajude a abastecer a comunidade e eu lhe mostro uma receita que guardamos há tempos.»
- Pescador, ingrediente ainda não comprado: «Posso separar um filé, se houver peixe sobrando depois da partilha. Pergunte pelo preço.»
- Curandeiro, faltando erva: «O restante está aqui. Ainda falta a erva — volte com ela e terminamos juntos.»

## 6. Formato de entrega
Um JSON UTF-8 válido (array), sem comentários, sem Markdown por dentro, IDs únicos, sem duplicatas semânticas, sem comandos que alterem inventário. Cada entrada tem:
- `id` estável, minúsculas e underscores.
- `role`: um dos IDs da tabela, ou `any` quando universal.
- `context`: ID em inglês snake_case, conforme categorias. Use `first_meet`, `return_visit`, `work`, `personal_story`, `advice`, `humor`, `busy`, `day_off` para os oito grupos profissionais; para estados use IDs autoexplicativos e declare seu significado no lote.
- `voice`: reserved, warm, practical, playful ou any.
- `when`: objeto declarativo opcional; condições exatas, nunca código executável. Omitir condição quando não precisar dela. Campos sugeridos: povo, biome, weather, time, threat, reputation, known, quest, quest_state, item, stock (available/unavailable), role_other. A integração mapeará só condições realmente disponíveis.
- `text`: 1–2 frases naturais, preferencialmente 50 a 155 caracteres, máximo 220. Nada de narrador ou rubrica teatral.
- `reply`: somente para pares sociais, frase de outro NPC no mesmo diálogo.

Use placeholders somente quando a condição garantir o dado: `{player}`, `{npc}`, `{village}`, `{friend}`, `{resource}`, `{item}`, `{amount}`, `{missing}`. Não inventar nomes fixos de NPCs. Evitar gênero rígido na string quando a profissão pode ser de qualquer gênero. Não escrever frases que possam ficar gramaticalmente impossíveis ao substituir.
Exemplo:
```json
[
  {"id":"pescador_work_001","role":"pescador","context":"work","voice":"practical","when":{},"text":"Consertei minha rede de manhã. Se romper de novo, vou ter de voltar mais cedo."},
  {"id":"any_threat_jiboia_001","role":"any","context":"danger","voice":"any","when":{"threat":"jiboia"},"text":"Tem uma jiboia por perto. Vamos dar espaço a ela."},
  {"id":"lider_peixe_offer_001","role":"lider","context":"quest_offer","voice":"warm","when":{"quest":"peixe_fundo","quest_state":"available"},"text":"Se puder ajudar com a pesca da comunidade, depois conversamos sobre uma receita antiga."}
]
```

## 7. Como o motor deve usar as falas (futura integração)
Seleção por prioridade: perigo/urgência → missão ativa e fase → transação explícita → ação atual → relação/histórico → clima e rotina → fala neutra por profissão. Não concatenar quatro saudações automáticas. Missão só avança por ação validada, não pelo texto. Repertórios por condição, rodízio por NPC e memória das últimas falas (evitar repetir as últimas 4–6, ou consumir sem reposição por grupo); se não houver variante elegível, fallback neutro. Falas de NPCs entre si só em encontros reais, breves e contextuais, sem caixas de diálogo bloqueantes. O NPC pode encerrar a conversa para atender perigo/necessidade. Localização ou fatos que o jogador ainda não descobriu exigem condições. Usar os IDs para tradução e testes de cobertura.

## 8. Prompt para encomendar as falas
Copie este documento inteiro e dê a instrução a seguir à IA de texto:
> Você é roteirista de jogos. Produza o lote piloto (40 falas) conforme a direção narrativa, as categorias, as condições e o formato JSON deste documento. Não altere regras de gameplay, não invente novas culturas, fatos da partida, recompensas ou mecânicas. Dê personalidade às falas, mantendo consistência com profissão e voz. Verifique IDs únicos, variedade real, placeholders corretos e limites de texto. Entregue somente JSON válido. Depois, aguarde a validação do tom e o próximo lote.

Após aprovar o piloto, substituir «lote piloto» por uma categoria e o intervalo de IDs do lote (ex.: «100 falas de pescador, contextos work e advice, IDs 001–100»). Guardar cada lote separado, evitando reescrever as anteriores. 

## 8. Produção recebida — 0.4.6c1
- Lote 01: 40 entradas piloto; lote 02: 80 entradas, incluindo oito pares sociais. Total: 120 entradas, 128 linhas de fala.
- Originais: `docs/dialogos/lotes/`. Ambos validados estruturalmente por `python3 tools/validate_dialogue_lots.py`.
- Modelo em execução: [IDENTIDADE_NPCS.md](IDENTIDADE_NPCS.md). A rodada c1 usa um banco demonstrativo de saudações e reencontros; o catálogo integral entra na c2.
- Para os próximos lotes, preservar o mesmo formato, IDs exclusivos, condições explícitas, e ampliar principalmente a variedade de cada voz, reencontros, cotidiano e interações sociais. Não criar fatos sobre o jogador ou NPCs que dependam de eventos ainda não ocorridos.
- Condições ainda não implementadas na simulação ficam reservadas, nunca interpretadas como verdade por padrão.

## 9. Recebimento e análise dos lotes 03–06
| Lote | Entradas | Pares | Foco |
|---|---:|---:|---|
| 01 | 40 | 0 | Piloto |
| 02 | 80 | 8 | Rotina e estados universais |
| 03 | 88 | 16 | Memória, vínculos, encontros e precisão de relatos |
| 04 | 120 | 0 | Mata, caatinga, mangue e frio |
| 05 | 240 | 96 | Voz por papel e conversas em pares |
| 06 | 360 | 0 | 70 histórias pessoais em cinco capítulos + 10 frases |
| Total | 928 | 120 | 1.048 linhas faladas |

Todos possuem IDs exclusivos e estrutura válida. As 70 sequências têm cinco etapas e uma única voz e função de origem. A 0.4.6c2 compila os seis lotes e ativa as entradas apenas quando seus disparadores existem e são satisfeitos. Algumas falas têm condições adicionais revisadas no compilador. Para os próximos lotes, priorizar interações factuais que o motor já mede (trabalho genérico, clima, visitas, folga, necessidades e conversas espontâneas), ampliar vozes por papel/bioma, e escrever as cadeias de lendas com pré-requisitos explícitos. Não confundir catálogo recebido com a quantidade de falas elegíveis em cada encontro.

## Recepção dos lotes 07 e 08 (0.4.6c3)
| Lote | Registros | Observação |
|---|---:|---|
| 07 | 360 | 280 complementos biográficos, 80 vínculos |
| 08 | 360 | Curandeiro, lendas, negociação; 40 aberturas sociais sem réplica |
| Total acumulado | 1648 | 120 pares completos, 1768 linhas faladas |
Originais arquivados sem reescrita; condições sem suporte do motor permanecem fechadas. Para completar as 40 aberturas, escrever somente a réplica da voz/função interlocutora, mantendo ID e contexto.

### c4f — integração parcial do lote 08
Ações de curandeiro conferidas na rotina e estoque; falas de coleta/retorno de ervas e preparo de cataplasma dependem de ação real e disponibilidade. Ensino e preparo são menus funcionais; diálogo narrativo específico e ofertas adicionais ficam na c4g. Não usar frases que afirmem atendimento ou coleta inexistentes.
