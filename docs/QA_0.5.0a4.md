# QA — 0.5.0a4 / Comunidades e professores — 13/12/2026

## Implementação
- V7 de 400×400: bioma comunitário derivado da maioria dos tiles terrestres da ilha.
  V6, V1–V5 e mapas compactos não recebem estas alterações. Nenhum gerador é modificado.
- A economia usa fatores modestos e determinísticos: mata favorece plantio/caça/ervas;
  mangue favorece pesca e argila, desfavorece plantio; caatinga e frio tornam alguns
  trabalhos mais demorados. A mesma produtividade relativa entra na simulação detalhada
  e na abstração horária; capacidades, ferramentas, insumos, carga e estoque continuam finitos.
- Fonte de água: prioriza margem de água doce alcançável. Se ausente, abstrai reserva
  local de chuva, recarregada somente pelos períodos naturais de chuva/trovoada;
  no caso de neve disponível, pode recorrer à reserva de degelo com renovação limitada.
  Não é uma nova construção ou receita de coleta para o jogador. A reserva usa o site
  existente no save; estoque não reinicia ao carregar.
- Locais de trabalho e aproximações das casas são calculados na maior componente seca
  e navegável da ilha. Portas de casas em faixa de maré recebem ponto de aproximação seco
  na agenda dos NPCs, mantendo casas originais e sem viagem instantânea. Rotas planejadas e pontos de trabalho
  não usam tiles potencialmente inundáveis. Colisores permanecem respeitados.
- Tradições locais das lendas ganham prioridade e desconto já existente de 10 pontos
  de reputação frente a alternativas. Todas as cinco receitas continuam ensináveis
  por liderança; custos de ensino, nível de caça, estoque e conhecimento já adquirido
  preservados. Líder seguro apoia se curandeiro ausente/recolhido/bloqueado/ameaçado.
- A situação da vila mostra seu bioma e o tipo de fonte. Não alterar arquitetura,
  nomes, população, IDs, perfis, profissão, nem etnia das comunidades por bioma.
  Sem novos sprites ou mudança nas regras do preparo independente.

## Testes
- `tests/communityHabitat.test.mjs`: especialização, fonte finita sem chuva,
  recarga quando chove, save sem reposição grátis, tradição local e ensino alternativo
  com custos reais, V6 não ativado.
- `tests/browserless/communityHabitat.test.mjs`: duas raízes V7
  (1808-1997 e QKTB-3QQP), 18 regiões, 22 comunidades, 2381 slots de trabalho
  e acesso roteáveis pela componente seca; 110 combinações vila/lenda ensináveis
  via condições de reputação/estoque; 18 roundtrips de saves mantendo casas e identidades.
- Circuito V7 1808-1997: 10 travessias, 9 regiões, companheiro único, replays e portabilidade.
- Ajuste detectado durante QA: porta de vila ribeirinha em região leste ficava
  na zona de maré; aproximação seca corrigida sem trocar os objetos existentes.

- Regressão completa: `npm test` passou (89 scripts), incluindo fingerprints V6 e biomas V7.
- Fixture representativa de save a3 sem ecologia: reabertura da ilha central V7 preservou conhecimento, inventário, 13 porções de água da despensa, seis unidades da fonte, casas e roster.
- Reserva de degelo validada em teste de unidade, sem reposição instantânea; as comunidades das duas sementes usaram fontes doces ou chuva.

## Limites
- Compatibilidade com saves verificada em QA automatizada; não houve homologação
  em dispositivo físico nem balanceamento prolongado da economia de todas as sementes.
- Fontes de chuva e degelo são abstrações locais do trabalho de NPC, não novos sprites
  ou itens. Animações e ensino/preparo mais elaborados dos curandeiros continuam na 0.5.2.
- A próxima rodada 0.5.0b trata da passagem continental a pé; a4 não a ativa.
