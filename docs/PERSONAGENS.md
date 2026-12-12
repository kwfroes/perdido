# Identidade dos sobreviventes — 0.4.4i

Decisão de 12/12/2026: tornar a experiência inicial distinta sem bloquear atividades, equipamentos ou progressão. Cada perfil soma 216 pontos em quatro qualidades (referência 50), com duas favoráveis, uma desfavorável e uma neutra. O orçamento numérico não garante equivalência de eficácia: revisar depois de partidas prolongadas.

| Personagem | Vigor | Metabolismo | Fôlego | Resistência | Habilidades iniciais |
| --- | ---: | ---: | ---: | ---: | --- |
| Nawa — A rastreadora | 66 | 56 | 50 | 44 | Exploração 2, Coleta 1, Caça 1 |
| Cauã — O navegador | 58 | 44 | 64 | 50 | Navegação 2, Pesca 1, Corte 1 |
| Helena — A naturalista | 50 | 64 | 44 | 58 | Coleta 2, Fogo e cozinha 1, Exploração 1 |
| Mateus — O construtor | 56 | 42 | 50 | 68 | Construção 2, Mineração 1, Corte 1 |

Cada partida nova inicia com 80 + 30 + 30 = 140 XP nas habilidades (níveis 2/1/1). Nenhuma XP pendente, marco de Diário ou ponto de melhoria é concedido de forma retroativa. A XP inicial segue as regras normais de perda e recuperação. Todas as habilidades podem evoluir independentemente da identidade.

## Talentos naturais

- **Passos silenciosos (Nawa):** fator 0,90 na intensidade do som de deslocamento agachado/rastejando. Não muda o ruído em pé, o campo visual, a detecção de outros sentidos ou a velocidade.
- **Filho das águas (Cauã):** fator 0,90 no vetor de correnteza ao nadar (e na carga contra a corrente). Não muda a corrente do mundo, barcos ou deslocamento a pé na água.
- **Amiga da fauna (Helena):** fator 1,15 no ganho de confiança ao concluir uma oferta aceita. Não muda o consumo, a saciedade, os limites de ofertas, a necessidade de calma ou os critérios de vínculo.
- **Mãos habilidosas (Mateus):** fator 0,90 na duração do conserto na praia, píer ou estaleiro; custo e recuperação iguais. Conserto em mar segue a duração normal.

## Persistência e interface

A distribuição e XP iniciais só se aplicam a partidas novas. Saves carregam qualidades e XP já gravadas, sem somar bônus de origem; saves legados sem esses campos usam qualidades anteriores e XP zero. Os talentos são derivados do personagem salvo e não requerem mudança no formato portátil. A troca de personagem pelo terminal de desenvolvimento altera visual e talento, não os atributos ou XP existentes. A tela de escolha e a landing exibem perfis, especialidades, vantagens, desvantagens e talentos.

## Validação prevista

Verificar criação dos quatro perfis, níveis, coeficientes efetivos de ação, serialização e restauração (inclusive save legado), travessias e compatibilidade com a interface. Testar tempo médio de exploração, alimentos, construção, pesca, vínculo, clima e riscos marítimos durante sessões reais; reajustar se uma especialidade se tornar dominante. Próxima etapa: 0.4.5.
