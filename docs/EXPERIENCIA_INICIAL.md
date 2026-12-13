# Perdido — Prólogo e primeiros dias
**Planejamento de 12/12/2026 e implementação de 13/12/2026 — 0.4.9a–c.**
Implementada sobre a 0.4.8h2; não cancela o cronograma anterior. Extensão da primeira experiência (0.4.5a).

## Objetivo

Fazer o jogador entender por que está perdido antes de assumir o controle e ter tempo de aprender as regras básicas de sobrevivência antes do primeiro temporal. Manter a liberdade e as dificuldades naturais, não criar um tutorial obrigatório.

## 0.4.9a — Chegada à praia e trégua climática
- Atualmente o gerador escolhe uma clareira de grama/terra afastada da água; a sessão instancia o personagem em world.start. Não alterar o gerador, a semente, as rotas existentes ou IDs de recursos para obter uma praia. Resolver um ponto de chegada separado, somente na criação de uma partida nova.
- Selecionar deterministicamente areia da costa oceânica da ilha principal da região central, fora da maré perigosa, com espaço para os pés e trajetória caminhável até o interior; evitar obstáculos, áreas reservadas, ilhotas isoladas, barrancos e ameaças imediatas. Priorizar uma entrada próxima a recursos básicos, não gerar loot especial. Validar depois de montar os colisores e permitir alternativa costeira segura (caso não exista areia válida, usar margem terrestre adjacente ao oceano e nunca água ou terreno bloqueado). Preservar a clareira antiga como fallback de último caso, registrado para diagnóstico; testar muitas sementes para que o fallback não seja necessário em condições normais.
- Não modificar posição de saves retomados/importados, pontos de retorno, travessias ou respawn.
- Calendário começa hoje no dia 1 às 06:30, na estação das Chuvas. Proposta: 48 horas de jogo sem precipitação, da chegada às 06:30 do dia 3 (cerca de 24 minutos reais com relógio ativo). Dias 1 e 2 secos durante a aventura; terceiro dia retoma as probabilidades normais, sem tempestade obrigatória.
- Permitir nuvens, vento, calor/frio, noite, marés, necessidades, animais e outros riscos normais. Sem chuva, trovoada, relâmpagos nem neve durante a janela de adaptação. O temporal do prólogo ocorreu ANTES da chegada e não depende do clima ao vivo.
- Política global por partida nova, não uma proteção que reinicia ao recarregar, dormir ou viajar. Persistir um marcador/corte absoluto de minutos de jogo. Saves anteriores sem a política não recebem trégua retroativa. Não alterar as tabelas base das estações nem o algoritmo de sorteio das partidas antigas.
- Aplicar de forma coerente em weatherAt/wetnessAt, Weather.update, simulação durante sono e região descarregada, transições e consumidores de clima (chuva, umidade, fogueiras, agricultura, fauna, mar, temperatura, precipitação fria); sem chuvisco residual vindo do dia anterior. No fim da janela, transição gradual a partir de tempo seco, sem tempestade forçada. Comandos explícitos de depuração mantêm precedência para testes.
- Objetivos opcionais da 0.4.5a continuam: recursos → fogueira → primeira ferramenta; sugerir abrigo antes de noites/tempestades, sem bloquear exploração.

## 0.4.9b — Prólogo cinematográfico compartilhado

Usar 3 cenas breves (25 segundos na implementação 0.4.9b–c, ampliadas a 30 segundos na 0.4.9i):
1. À deriva: embarcação pequena ou barco da expedição no mar revolto ao anoitecer/noite. Ondas, vento, chuva e balanço moderado; escurecer/fade para preto, sugerindo o acidente, sem violência explícita.
2. Naufrágio: abrir gradualmente com vinheta, personagem agarrado a um destroço, corrente e espuma. Silhueta/roupa do personagem escolhido, movimento suave, sensação de incerteza. Fade para preto.
3. Despertar: clarear para a cena REAL da praia, na posição segura já calculada, amanhecer com mar calmo. A partir daí, HUD e primeiro objetivo opcional; entregar o controle, sem teleportar nem mover o jogador depois. Exibir um pensamento do personagem ao acordar, que contextualiza a chegada e sugere uma primeira ação.

Direção de arte: usar a linguagem pixel art do jogo; reaproveitar água, marolas, chuva, destroços, efeitos de iluminação e embarcações existentes quando coerentes. Gerar apenas as poses náufragas específicas ou cenário que faltar. Camadas leves em Canvas (céu, mar, embarcação/destroço, personagem, texto, vinheta), em vez de quatro vídeos pesados; manter proporções e renderização nearest-neighbor. Sons opcionais e leves (mar/vento); respeitar preferências e evitar flashes rápidos. Cena não deve transformar um temporal cinematográfico em dano/bônus real.

A abertura é uma camada não interativa antes de assumir a partida, com relógio/vitais pausados, sem consumir recursos. Botão Pular visível em qualquer momento, teclado (Esc) e toque; modo de movimento reduzido com quadros estáticos e transições suaves. Somente partidas novas, nunca ao carregar/continuar, importar, morrer ou atravessar regiões. Se o recurso visual falhar, usar versão textual/simples ou pular para a praia; nunca bloquear abertura no Android/offline. Persistir conclusão no primeiro save, independentemente de assistir/pular.

## 0.4.9c — Variações narrativas e refinamento

As biografias atuais já distinguem origens: Nawa pescava de canoa com o irmão, Cauã era mergulhador puxado pela correnteza, Helena e Mateus estavam na mesma expedição. Não transformar todos em passageiros do mesmo barco. Compartilhar mar e transições; variar embarcação (canoa, expedição) e falas. Para Cauã, substituir a primeira tomada de embarcação pela costa/recifes vista a partir da água; manter tronco/destroço já descrito em sua história. Ajustar apenas a referência de Helena ao caderno, colocando-a agarrada a destroço com o caderno protegido, sem criar item inicial novo.

### Pensamento ao acordar — orientação natural

A última frase funciona como a primeira dica jogável, em primeira pessoa, sem termos técnicos. Exemplo comum: “Parece que a tempestade passou... Preciso descobrir onde estou.” Em seguida (ou como parte da mesma frase), sugerir uma prioridade concreta: procurar comida, água ou um lugar seguro para montar abrigo. Usar textos próprios de cada personagem em coerência com sua história. Apresentar uma única mensagem breve e dispensável ao despertar, nunca repetir ao retomar o save nem exigir que o jogador a siga. Evitar prometer recursos ou abrigos que não tenham sido validados na região. A orientação não cria uma missão obrigatória e não substitui os objetivos opcionais da 0.4.5a; se o jogador os desativou, a frase narrativa continua breve e não reativa o tutorial. Variantes contextuais podem priorizar a necessidade mais urgente comprovada, sem inventar dano, fome ou sede. 

### Texto proposto (pensamento em primeira pessoa, não narração técnica)

| Personagem | Mar revolto | À deriva | Praia |
|---|---|---|---|
| Nawa | Não esperava que o mar mudasse tão depressa. | Onde está meu irmão? Preciso chegar a algum lugar. | A tempestade passou. Preciso descobrir onde estou e procurar alimento. |
| Cauã | A corrente está forte demais. | Meus braços estão cansados… não posso soltar. | Terra, finalmente. Preciso encontrar água e recuperar as forças. |
| Helena | A tempestade chegou antes de alcançarmos a costa. | Não sei para onde o mar está me levando. | Não reconheço esta praia. Preciso procurar água e um lugar seguro. |
| Mateus | Esse mar não vai nos dar passagem. | Só preciso me manter à tona até encontrar terra. | Estou vivo. Preciso encontrar um lugar seguro para passar a noite. |

As falas são rascunhos; não revelam localização da vila, objetivo final ou encontro com Veterano. Texto curto e legível, uma frase por tomada, sem narração longa. Encerramento já no mundo: objetivo discreto opcional, não aviso de sobrevivência repetitivo.

## Testes de aceitação
- Muitos mundos 400×400/200×200: ponto inicial costeiro, areia seca, ilha principal, colisão válida, saída para terra; sem alterações de seed e fingerprint do mapa.
- Mesma seed e política produzem mesma chegada; retomada conserva posição; nunca reaparece prólogo ao restaurar.
- Janela de 48 h seca em múltiplas sementes, fronteiras em segundos/minutos, relógio acelerado, dormir, viajar/recarregar; depois clima determinístico normal; saves anteriores intactos.
- Todos os quatro personagens, textos e visuais coerentes; pular a qualquer momento entrega exatamente a mesma partida.
- Validar desktop, Android paisagem e movimento reduzido; falha de imagem e offline não bloqueiam; status/fome/sede/tempo não avançam na abertura; nenhuma dependência nova no carregamento normal de saves.
- Confirmar em testes de primeira experiência se jogador consegue reunir recursos, fazer fogo e buscar abrigo sem pressão climática prematura, mantendo os demais riscos.

## Implementação 0.4.9c
- Chegada: busca determinística em território caminhável a partir de world.start, praia seca preferencial, distância de ameaças próximas e preferência por recursos existentes. Fallback costeiro ou início original válido; não há mudança no mundo gerado. A busca não garante ausência de riscos futuros.
- Clima: corte absoluto salvo em onboarding.graceUntil. Dia 3 às 06:30 termina a trégua; previsão natural retorna gradualmente em 30 minutos de jogo. O cálculo é utilizado no clima ativo, sono e replay regional. Saves antigos não recebem o benefício.
- Prólogo: 0–6s incidente marítimo, 6–14s deriva, 14–25s despertar na área real. Nawa usa canoa; Cauã nado/correnteza/tronco; Helena e Mateus barco da expedição. Artes já existentes, sem vídeos ou objetos persistentes extras. A posição é definida antes da animação e o save novo é gravado normalmente.
- Movimento reduzido: pula a abertura mantendo a chegada e a trégua. Sem clarões cinematográficos. Esc, Enter, Espaço ou botão Pular.
- Testes em Canvas real via Skia em Node, integração das quatro variantes, dimensões desktop e móvel paisagem simuladas, sementes V1/V2/V5, save/exportação, clima e cache simulado. Android/iOS físico, offline PWA físico e equilíbrio de toda a primeira jornada continuam pendentes.

## Refinamento artístico futuro — despertar e levantar na praia
Aprovado para planejamento em 13/12/2026. Não implementado na 0.4.9e. Preservar as cenas e o mapa real aprovados; não substituir o prólogo por vídeo nem alterar tempo, vitais, chegada ou biografias.

- Criar sequência de aproximadamente sete poses por personagem (Nawa, Cauã, Helena e Mateus): deitado → levantar cabeça → apoiar a mão → sentar → apoiar joelho → levantar → idle normal. O pensamento existente aparece ao despertar/sentar; finalizar naturalmente no sprite em pé, com entrega de controle única. Sete poses são referência artística (28 poses no total), não requisito de duração fixa.
- Respeitar escala, pixel art, paleta, proporções, direção de luz e ponto de apoio no chão; atlas transparente, mesma âncora de pé e sem deslocar o colisor real. Manter duração global similar ao prólogo atual; controle, pular e modo reduzido continuam disponíveis; imagem ausente usa a cena atual.
- Projetar um controlador visual reutilizável de pose/transição (deitado, sentado, levantando, em pé). Separar apresentação de física/IA/vitais para uso futuro em sono, descanso, recuperação de queda/naufrágio e NPCs quando o contexto permitir. Não criar incapacidade, queda, reanimação, dano, teleporte ou alteração automática da mecânica de sono só por existir sprite. Para uso durante gameplay, definir interrupção por ameaça/controle e duração de ação real em rodada própria.
- Aceitação: quatro personagens, continuidade com idle existente, praia real sem recorte, ausência de salto/colisor extra, pular em qualquer quadro, movimento reduzido, offline, tela móvel/desktop e save retomado sem repetir prólogo. Validar a reutilização em teste independente antes de conectar a outra mecânica.
- Subrodada implementada: 0.4.9i. Pacote v4 auditado contra as folhas da 0.4.9g; quatro atlas integrados e testados no motor em Canvas. Ver [QA_SPRITES_PROLOGO.md](QA_SPRITES_PROLOGO.md). A 0.4.9h física segue pendente.
- Os quadros pertencem à apresentação. Manter as biografias atuais nesta rodada; a revisão de Nawa e histórias interligadas pertencem ao futuro [Modo História](MODO_HISTORIA.md).


## Implementação 0.4.9i (13/12/2026)

- 0–6 s: incidente marítimo. 6–16 s: deriva, vulto de tubarão passa ao fundo entre 8,5 e 14,5 s, sem entidade ou dano. 16–30 s: praia real, despertar de sete poses, pensamento e retorno ao idle frontal.
- Fade até ~17,3 s; deitado até 18,2 s, acorda até 19,3 s, apoia até 20,5 s, sentado até 23,2 s (pensamento), joelho até 24,4 s, levanta até 25,5 s, idle lateral até 28 s, idle frontal até 30 s. Não altera orientação persistente.
- Atlas opcionais, 448×64; âncora (32,63) compatível com (24,63) da folha regular. Evita poses deitadas se não houver espaço lateral seco e caminhável; conserva animação anterior se atlas ausente em local livre; caso estreito usa idle frontal. Sem movimentar spawn.
- Sem alteração de narrativa/biografias, física, tempo/vitais, inventário, seed ou formato de save. Testes de Canvas, skip/retomada, cache e fallback; homologação física pendente. Ver [QA_0.4.9i.md](QA_0.4.9i.md).
