# Diário de conquistas — PERDIDO
Planejamento aprovado para desenvolvimento incremental (0.4.3b). Não confundir com Lendas (rituais com efeitos), nem substituir os 13 marcos atuais. Os nomes e XP abaixo são parâmetros iniciais, salvo os marcos explicitamente marcados como implementados.

## Princípios
- A conquista reconhece uma ação significativa, confirmada pelo jogo, e não simplesmente um clique, teleporte de teste ou item no inventário.
- Uma vez por partida, ID estável em `skills.journal`; persiste ao morrer, salvar, importar e trocar de região. Não repetir prêmio ao voltar à mesma região nem por simples reabertura do save. Eventos de ações anuladas/fracassadas não contam.
- As conquistas acompanham a história do personagem: exploração, construção, navegação, sobrevivência, comunidade, animais e observação. Não premiar extermínio indiscriminado, domesticação de animais perigosos ou sofrimento.
- Bronze (simples), prata (progressão) e ouro (rara), medalhas pixel art com cadeado e descrição no Diário. Conquistas secretas mostram pista sem revelar espécie rara, até desbloquear. Categoria, contagem e filtro no mobile/desktop; preservar interface validada.
- XP moderado de habilidade existente (10–60), sem bônus repetitivo. Social/observação usa exploração até que uma habilidade específica seja avaliada. Eventos com condição composta usam contadores/flags globais persistidos, de preferência sem duplicar dados que o atlas e saves já mantêm.
- Adicionar conquistas quando a funcionalidade correspondente estiver pronta. Priorizar eventos já existentes antes dos marcos dependentes de biomas futuros. Testar idempotência, travessia, save, morte e ação real; testes podem simular confirmação local.

## Catálogo proposto
| ID | Conquista | Condição objetiva | Habilidade / XP | Nível |
|---|---|---|---|---|
| navegar_primeira_regiao | Além do Horizonte | primeira travessia regional confirmada e chegada salva | Navegação 30 | Bronze |
| navegar_retorno | O Caminho de Volta | chegar novamente a região antes visitada via viagem confirmada | Navegação 25 | Bronze |
| reforcar_canoa | Casco de Ferro | concluir canoa reforçada com receita válida | Construção 35 | Prata |
| veleiro | Ao Sabor do Vento | construir e lançar veleiro | Navegação 50 | Prata |
| mar_revolto | Contra as Ondas | cruzar mar revolto navegando por distância mínima e chegar em água calma com casco íntegro | Navegação 40 | Prata |
| tempestade | Depois da Tempestade | sobreviver a tempestade real a bordo após exposição contínua e chegar em segurança | Navegação 50 | Ouro |
| atlas_completo | Cartógrafo dos Nove Mares | visitar as nove regiões por travessias válidas | Exploração 60 | Ouro |
| porto | Porto Seguro | primeiro píer terminado e embarcação atracada | Construção 30 | Bronze |
| estaleiro | Mestre do Estaleiro | concluir estaleiro | Construção 40 | Prata |
| reparo_porto | Marujos de Volta | consertar casco desgastado em píer/estaleiro | Navegação 20 | Bronze |
| casa_ampliada | Lar em Crescimento | concluir ampliação da casa para nível 2 | Construção 30 | Prata |
| segundo_andar | Um Teto Mais Alto | concluir nível 3 | Construção 40 | Prata |
| primeira_colheita | O Que a Terra Dá | colher primeira plantação madura própria | Coleta 25 | Bronze |
| comunidade_visita | Gente da Ilha | primeira conversa válida com morador | Exploração 10 | Bronze |
| comunidade_troca | Troca Justa | concluir troca com NPC usando itens efetivamente debitados/creditados | Exploração 20 | Bronze |
| comunidade_doacao | Mãos que Ajudam | doar recurso de necessidade aceito pela vila | Exploração 20 | Bronze |
| comunidade_amizade | Entre Amigos | alcançar relação positiva persistente com morador mediante interações válidas | Exploração 30 | Prata |
| comunidade_ajuda | Um por Todos | contribuir para resolver necessidade comunitária comprovada | Exploração 40 | Prata |
| lenda_ensinada | Sabedoria compartilhada | primeiro conhecimento adquirido de líder com requisitos atendidos | Exploração 25 | Bronze |
| lendas_todas | Guardião das tradições | aprender todas as lendas bloqueadas | Exploração 50 | Ouro |
| animal_oferta | Um Gesto de Confiança | primeira oferta de alimento efetivamente aceita | Exploração 15 | Bronze |
| companheiro_gato | Amigo da Mata | formar vínculo com gato-do-mato | Exploração 30 | Prata |
| companheiro_cao | Lealdade Selvagem | formar vínculo com cachorro-do-mato | Exploração 30 | Prata |
| companhia_dupla | Juntos na Jornada | ambos os companheiros vinculados, sem duplicação | Exploração 40 | Prata |
| pet_mar | Companheiros de Bordo | transportar e desembarcar com sucesso um pet em outra região | Navegação 35 | Prata |
| pet_cabine | Todos a Salvo | dois pets protegidos em cabina durante chuva forte | Navegação 30 | Prata |
| furtividade_ave | Passos de Folha | aproximar-se de garça furtivamente sem disparar fuga | Caça 25 | Prata |
| abelha | Doce Recompensa | coletar mel após controlar enxame com método válido | Coleta 25 | Bronze |
| mangue | Entre Raízes | explorar em terra um manguezal natural | Exploração 20 | Bronze |
| mare | Entre Marés | observar baixa e alta no mesmo estuário, com deslocamento efetivo | Exploração 30 | Prata |
| uca | Guardião das Tocas | observar caranguejo-uçá retornar à toca (implementado 0.4.3c) | Exploração 20 | Bronze |
| ostras | Tesouro do Estuário | colher ostras de forma sustentável (implementado 0.4.3d) | Coleta 25 | Bronze |
| palafita | Casa sobre as Águas | concluir palafita adaptada ao mangue (implementada na 0.4.3e) | Construção 40 | Prata |
| pinhao | Sementes da Serra | recolher pinhões sem derrubar a araucária (implementado 0.4.4b) | Coleta 20 | Bronze |
| frio | Além do Frio | dormir uma noite fria protegido, com equilíbrio térmico (implementado 0.4.4c) | Exploração 35 | Prata |
| jiboia | Silêncio da Serpente | observar jiboia em seu habitat sem atacá-la (implementada em 0.4.6a) | Exploração 30 | Prata |
| onca | Rainha da Mata | observar onça-pintada com percepção/linha de visão reais (implementada 0.4.6b) | Exploração 35 | Prata |
| onca_preta | Sombra da Mata | observar onça melânica em liberdade, sem precisar atacar (implementada 0.4.6b, secreta) | Exploração 50 | Ouro |
| sucuarana | Passos silenciosos | observar suçuarana em liberdade (implementada 0.4.6b) | Exploração 30 | Prata |
| continente | Terra sem Fim | primeira travessia terrestre entre regiões (0.5.0b) | Exploração 35 | Prata |
| capivara | À Beira do Lago | observar grupo de capivaras em repouso (0.5.0d) | Exploração 20 | Bronze |
| jacare | Olhos sobre a Água | detectar jacaré oculto antes de uma emboscada (0.5.0e) | Exploração 35 | Prata |
| sucuri | Mistério das Profundezas | observar sucuri em ambiente de água doce (0.5.0f) | Exploração 45 | Ouro |
| fauna | Olhar Naturalista | observar espécies distintas por bioma, sem exigir caça | Exploração 50 | Ouro |
| ecos | Testemunha da Natureza | presenciar uma interação predador-presa independente do jogador | Exploração 30 | Prata |

## Cronograma
- 0.4.3c–f: implementar marcos pertinentes junto aos recursos/animais novos e validar os eventos existentes de mangue.
- 0.4.6c: revisão transversal do Diário, ícones, categorias, conquistas de navegação, construção, NPCs e companheiros já disponíveis; sem interromper as etapas de bioma.
- 0.5.0a–g: integrar marcos continentais e de observação à medida que as espécies/habitats chegarem.

## Revisão visual (0.4.4e-arte7)
- Cinco conquistas implementadas da expansão receberam a moldura original do Diário em bronze/prata conforme o catálogo, com motivos próprios. Condições, XP, IDs, bloqueio e persistência inalterados.

## Entregues na 0.4.6c3
21 marcos novos: fauna (10 espécies), fauna_completa (34 × 3), comunidade_visita, comunidade_doacao, comunidade_troca, comunidade_amizade, animal_oferta, companheiro_gato, companheiro_cao, companhia_dupla, primeira_colheita, reforcar_canoa, veleiro, pier (construção; distinta do futuro porto atracado), estaleiro, reparo_porto, casa_ampliada, segundo_andar, navegar_primeira_regiao, navegar_retorno, atlas_completo. Os três últimos são gravados no save preparado da viagem; o checkpoint original não ganha XP no cancelamento. Os novos marcos sem sprite próprio usam marcação visual simples; medalhas e demais propostas ficam para refinamento. XP e nomes finais em js/systems/skills.js.

### c4f
- Sabedoria compartilhada: primeiro aprendizado real junto a líder (25 XP exploração).
- Guardião das tradições: aprendizado efetivo das cinco receitas bloqueadas (50 XP exploração).
