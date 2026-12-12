# Lendas, conhecimentos e curandeiros — decisões de 12/12/2026
Planejamento aprovado por Kevin; efeitos, preços e XP são parâmetros iniciais, sujeitos a testes. Não altera o funcionamento das seis lendas existentes na 0.4.4h.

## Catálogo-alvo (dez lendas)
| Lenda | Conhecimento | Benefício simples/curada | Ritual (permanente, metade) | Ingredientes novos ou atuais |
|---|---|---|---|---|
| Caldo de sapo | Inicial | −50% perda de resistência | −25% | Receita atual |
| Sopa de jabuti | Inicial | +25% vida máxima | +12,5% | Receita atual |
| Gemada de coruja | Inicial | −30% esforço | −15% | Receita atual |
| Moqueca de teiú | Inicial | −30% perda de fome | −15% | Receita atual |
| Calango ligeiro | Inicial | +20% corrida; −10% esforço | +10%; −5% | Receita atual |
| Peixe do fundo | Aprendido | +50% fôlego | +25% | Receita atual |
| Caldo do sertão | Aprendido | −30% perda de hidratação | −15% | 4 umbus, 2 figos-da-índia, 1 mel |
| Força do mangue | Aprendido | −30% penalidade de movimento/energia na lama | −15% | 2 carnes de guaiamum, 2 ostras, 1 erva |
| Caldo da araucária | Aprendido | −30% velocidade de resfriamento | −15% | 6 pinhões, 1 mel, 2 ervas |
| Passos de garça | Aprendido | −25% ruído apenas agachado/rastejando | −12,5% | 1 carne de garça (não peixe), 2 ervas, 1 mel |

Simples 1 dia; curada 3 dias com sal; ritual com poção, vitalício e metade do efeito. Adaga e fogueira na preparação própria; curandeiro utiliza sua estação/utensílios. Não alterar visão dos animais com Passos de garça, nem substituir proteção térmica ou hidratação. Revisar empilhamento de efeitos. As lendas são ficcionais, não alegações sobre práticas culturais reais.

## Líderes e aquisição
| Lenda bloqueada | Vila apta | Condição inicial proposta |
|---|---|---|
| Peixe do fundo | Pesqueira | Reputação 8 + doação de 8 filés |
| Caldo do sertão | Caatinga | Reputação 25 + 5 cabaças de água (recipientes vazios devolvidos) |
| Força do mangue | Manguezal | Reputação 25 + 8 madeiras e 4 cordas para estruturas |
| Caldo da araucária | Região fria | Reputação 25 + 10 porções assadas |
| Passos de garça | Com caçadores | Reputação 60 e Caça nível 3; reconhecimento, sem cobrança |

- Usar reputação por vila existente; líder oferece 'Aprender lenda', requisitos e motivo. Conhecimento permanente por partida, global entre regiões e persistente após morte, sem pagamento repetido. Mostrar cadeados/pistas na mochila.
- A semente e a oferta de vilas não podem tornar uma lenda impossível. Garantir professores alcançáveis ou alternativas coerentes (por exemplo líder de vila pesqueira que conhece a região); não exigir chegar ao bioma difícil usando a própria lenda ainda bloqueada.
- O líder ensina a receita; moradores oferecem ingredientes de seu ofício, mediante pedido/doação/escambo, respeitando estoques, produção, reserva da vila e renovação ecológica. Jogador pode coletar tudo pessoalmente. Caçador (carne por flechas), coletor (mel por fibras/corda), curandeiro (ervas por coleta/ajuda), pescador, artesão, agricultor. Sem geração infinita ou consumo duplo de recursos.
- Primeiro preparo de lenda aprendida: curandeiro realiza/ensina, com ingredientes reunidos. Depois, simples e curada independentes (ou serviço opcional); ritual depende de curandeiro. As cinco lendas iniciais continuam preparáveis sozinho nas modalidades simples/curada. Não revogar rituais já concluídos em saves.
- Curandeiro é profissional autônomo com rotina, descanso, coleta, preparo de remédios/unguentos/cataplasmas, atendimento a feridos/doentes, trocas, ensino e rituais. Coletor pode ser profissão posterior ou função de morador; NPCs não ficam congelados aguardando jogador. Adicionar apenas fluxos quando houver curandeiro acessível, com alternativa em comunidades sem especialista.
- Conquistas 'Sabedoria compartilhada' (primeiro ensino real por líder) e 'Guardião das tradições' (todas aprendidas) com IDs e XP únicos, sem premiar simples abertura de menus.

## Cronograma e dependências
- **0.4.6c:** catálogo de dez lendas, balanceamento, estrutura de conhecimento bloqueado, integração inicial com líder e teste de persistência; não bloquear permanentemente nenhuma receita sem professor disponível.
- **0.5.0a:** comunidades regionais e distribuição dos professores por bioma/atividade, garantia de oportunidades por semente.
- **0.5.2:** curandeiro, coleta/escambo de ingredientes entre moradores, primeiro preparo assistido, rituais e pequenas missões. A 0.5.1a–f já é reservada para contas/Supabase e não deve ser sobrescrita: a proposta de curandeiro originalmente citada como 0.5.1 é renumerada para 0.5.2 para preservar o cronograma aprovado.
- Validação: PC/toque, estados conhecido/preparo aprendido/ritual, save portátil/nuvem, troca regional, inventário e reserva, recusa por falta de estoque/reputação, ações canceladas, retenção de conhecimento, ausência de professor e regras de empilhamento.
