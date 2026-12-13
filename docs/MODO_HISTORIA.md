# Perdido — Modo História

Planejamento aprovado em 13/12/2026 · alvo proposto 0.6.0 · não implementado.
Base: 0.4.9g. Sem alterações de código ou saves.

## Direção

Preservar Sobrevivência, suas sementes, liberdade e Mundo Vivo. O modo História oferece início reproduzível, progressão e desfechos narrativos apoiados em sobrevivência, navegação, exploração, relações e conhecimento. O jogador mantém liberdade entre objetivos.

| Protagonista | Origem da jornada | Motivação |
|---|---|---|
| Cauã | Sai da aldeia, mergulha próximo aos recifes e é levado pela correnteza. | Sobreviver, orientar-se e encontrar caminho de volta. |
| Nawa | Sai para procurar o irmão desaparecido; também se perde. | Rastrear sinais de Cauã, manter-se viva e tentar voltar. |
| Helena | Sobrevive ao naufrágio da expedição compartilhada com Mateus. | Investigar a região, aprender com a natureza e os moradores e encontrar uma saída. |
| Mateus | Sobrevive ao mesmo naufrágio e se separa da expedição. | Procurar indícios e possíveis sobreviventes. |

Hoje Nawa e o irmão estavam juntos na canoa durante a tempestade. A campanha proposta altera esse evento para uma busca posterior ao desaparecimento dele. Revisar futuramente a biografia, seleção, falas da abertura e fatos de campanha em conjunto. Não modificar retroativamente partidas. A arte de despertar serve às duas versões.

## Conectar as duas duplas, sem coincidência obrigatória

Recomenda-se que as histórias aconteçam numa mesma região costeira ou corredor marítimo, em momentos compatíveis; não precisam ter sido causadas pela mesma tempestade.

- Nawa, enquanto investiga a costa, pode encontrar um destroço da embarcação da expedição. Uma pista de que houve outros náufragos, não indicação de que o irmão estava no barco.
- Helena ou Mateus podem cruzar uma comunidade costeira que soube do desaparecimento de uma pessoa da região, se houver cronologia, localização e fonte coerentes. A informação complementa a descoberta do território sem desviar o objetivo principal.
- Alternativa de menor custo: um marco costeiro compartilhado, observado de perspectivas diferentes.

Usar no máximo uma ligação significativa no protótipo e testar se ela acrescenta algo à descoberta. Se geografia ou cronologia não sustentarem a conexão, manter as duplas independentes. Não forçar parentesco, encontro, tempestade única ou embarcação conjunta. Cauã e Nawa podem reencontrar-se, assim como Helena e Mateus, se houver condições narrativas e técnicas; nenhum encontro é obrigatório.

## Implementação incremental

| Etapa | Trabalho e gate |
|---|---|
| MH-0 | Seleção Sobrevivência/História, catálogo de campanhas, manifesto de geração e persistência. Validar mapas alcançáveis e compatibilidade. |
| MH-1 | Cauã/Nawa, início distinto, busca de sinais, objetivos que funcionam com exploração existente. Testar cada personagem independentemente. |
| MH-2 | Helena/Mateus, testemunhos, destroços, conhecimento e busca de sobreviventes. Reusar profissões/talentos onde fizer sentido. |
| MH-3 | Ligações indiretas opcionais e consequências narrativas. Teste de coerência temporal e espacial; remover ligação artificial. |
| MH-4 | Desfechos, QA de rotas, PC/mobile/offline e migração; preservar Sobrevivência e saves da 0.5.1. |

## Mundo, sementes e saves

- Selecionar seed fixa validada após expansão geográfica 0.5.0. Registrar seed, versão do gerador, parâmetros, topologia e âncoras narrativas; seed sozinha não garante o mesmo mapa depois de atualizar o gerador.
- Preferir mapa compartilhado pelas duplas, com pontos iniciais e datas específicas, se geração e rotas de sobrevivência sustentarem a proposta. Seeds independentes também são válidas; não simular sincronização de tempo entre partidas distintas.
- Cada campanha funciona offline, em save próprio. Contrato conceitual: modo survival/story, ID/versão de campanha, seed/versão do gerador, protagonista, capítulo, fatos/pistas descobertos, decisões e estado de objetivos. Definir nomes finais após auditoria do formato vigente em MH-0.
- Saves sem modo continuam Sobrevivência. Não converter partidas antigas, sobrescrever slots ao trocar modo ou inventar eventos passados. Fixar geração ou oferecer compatibilidade explícita se o manifesto mudar.
- Reusar Mundo Vivo, fauna, vitais, inventário, clima, navegação, reputação, companheiros e rotinas; acrescentar camada declarativa, não um segundo motor. Fatos ficcionais de bastidores podem existir sem encenar fisicamente cada evento, com fonte plausível e sem contradições. Protagonista ausente que vire NPC exige regra de identidade e persistência própria, sem duplicá-lo.
- HE-0–5 independentes do modo; reaproveitar futuramente infraestrutura validada de fatos, testemunhas e eventos, sem torná-los obrigatórios.

## Aceitação

Quatro protagonistas jogáveis, progressão e desfecho possíveis sem encontro obrigatório; pontos reproduzíveis sob manifesto fixo; objetivos não bloqueados por morte de NPC, perda de item, passagem do tempo ou destruição sem alternativa; pistas não duplicáveis; saves novos e antigos, nuvem conforme 0.5.1, offline e retomada sem repetição de prólogo. Regressão de Sobrevivência. Não antecipar na 0.4.9i nem substituir 0.5.0a–h, 0.5.1 ou 0.5.2.
