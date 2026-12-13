# PERDIDO — QA de estabilidade 0.4.9e
Base 0.4.9d. Data 13/12/2026.
Esta rodada amplia a cobertura; não homologação integral de uma campanha jogada por humanos.

## Regressões corrigidas

1. **Cansaço após recarga.** A 20% de energia, um personagem que já havia ficado cansado (abaixo de 15%) deveria continuar cansado até 25%. O save anterior não guardava a histerese e carregar permitia correr antes de descansar. Novo campo opcional booleano `vitals.tired`, preservando o comportamento de saves anteriores. Verificação de sessão e de validação semântica.
2. **Cataplasma e descanso.** Com 10 minutos de efeito restante e 150 de veneno, dormir 240 minutos antes aplicava o multiplicador para as 4 horas inteiras (veneno final 38,4 em vez de 91,875). Passa a integrar somente durante o intervalo restante; subdivisão durante sono e proporção durante atualização normal. A duração, as taxas e a regra de sono não letal permanecem.
3. **Orientação inicial.** O guia indicava cortar arbustos com pedra, ação não suportada; a primeira instrução também procurava toras antes de explicar a pedra e o corte de árvore. Agora ensina a pegar pedra, derrubar árvore comum e obter gravetos pelo galho caído, facão ou receita de madeira com machado. Nenhuma receita nova ou recurso gratuito.
4. **Preferência de chegada.** O critério buscava toras já no solo, embora sejam produto do corte. Usa árvore comum derrubável, pedra pequena e capim. Não altera gerador, objetos, fingerprint nem partidas existentes; mantém fallback costeiro e trégua de precipitação.

## A. Chegadas e recursos (grade de terra)

Busca por passos cardinais de 32px, pé e pontos intermediários livres, risco de maré excluído. Água avaliada pela função real `waterAhead`. Recursos próximos a até 34px de um ponto da grade são candidatos, não garantia de interação/colheita nem trajetória ótima. Limite 125 passos (4000px). O teste não muda objetos nem concede recursos. Cada mapa também tem roundtrip de posição, personagem e cansaço.

| Mundo | Personagem | Água doce | Árvore comum/tora | Pedra | Capim | Fruta madura |
|---|---|---:|---:|---:|---:|---:|
| V5-E-1808-1997 | Nawa | 1536 | 608 | 256 | 160 | 448 |
| V5-E-QA-0001 | Cauã | 352 | 96 | 384 | 96 | 3520 |
| V5-E-QA-0002 | Helena | 1056 | 352 | 384 | 32 | 736 |
| V5-E-QA-0003 | Mateus | 768 | 288 | 192 | 96 | 160 |
| V5-E-QA-0004 | Nawa | 800 | 32 | 224 | 32 | 960 |
| V5-E-QA-0005 | Cauã | 32 | 128 | 1056 | 128 | 1888 |
| V5-G-QA-0006 | Helena | 64 | 1184 | 1760 | 64 | 1728 |
| V2-G-TESTE-0001 | Mateus | 32 | 128 | 128 | 96 | 512 |

Distâncias aproximadas em pixels de jogo; todos os pontos iniciais foram praias seguras. Fruta madura pode ficar muito distante (3520px em uma semente); ampliar amostragem antes de decidir se a quantidade de alimentos deve mudar.

## B. Vitais

36 cenários = 4 personagens × 3 climas × 3 sementes de clima, horizonte de 7 dias, sem reposição até o óbito e com provisões/abrigo controlados. Usa Vitals, clima e exposição térmica reais, passo de 5 min de jogo, não uma simulação de coleta. O frio inclui casaco, gorro, botas e calor/abrigo no cenário controlado.

| Bioma | Sem recurso/abrigo — morte (h de jogo) | Provisões e abrigo controlados |
|---|---:|---|
| Mata | 47,50–48,92 | 0 mortes em 12 cenários |
| Caatinga | 34,25–37,92 | 0 mortes em 12 cenários |
| Frio extremo | 11,83–13,25 | 0 mortes em 12 cenários |

Os 36 cenários mantiveram valores finitos nos limites. Sobrevida sem provisões é observação do modelo, não meta de dificuldade; a chegada principal não é no frio extremo. Teste não demonstra disponibilidade real de recursos nem que o jogador sempre sobrevive.

## C. Aldeias — maior risco descoberto

Simulação abstrata de 30 dias por semente, atualização horária, clima natural real, 3 recargas por mundo. 360 atualizações curtas em modo detalhado perto de vila por semente, sem render. A carência é a proporção de observações morador-hora com fome OU sede >=85. Estoques e identidades permaneceram válidos; datas de prática e produção não foram alteradas. Migração é funcionalidade intencional, mas a frequência exige balanceamento.

| Semente | Clima | Carência crítica | Moradores do início ao fim | Despensa final (alimento/água) |
|---|---|---:|---:|---:|
| V5-E-1808-1997 | Natural | 32,98% | 9 → 5 | 3 / 0 |
| V5-E-QA-0001 | Natural | 33,75% | 10 → 6 | 0 / 0 |
| V5-E-1808-1997 | Aberto | 2,77% | 9 → 6 | 8 / 0 |
| V5-E-QA-0001 | Aberto | 1,02% | 10 → 8 | 28 / 5 |

Conclusão: chuva bloqueia produção abstrata e agrava carência, porém a água também fica escassa com clima aberto. O sistema de migração reage à escassez prolongada conforme suas regras, não é falha de persistência.

Experimento temporário (revertido, não embarcado): permitir necessidade >=90 interromper abrigo/sono para buscar fontes finitas, salvo em trovoada. Carência crítica caiu para 7,13% e 9,03%, mas os estoques e migração seguiram frágeis (5 e 6 moradores no fim). O teste indica que resolver apenas a decisão de emergência não resolve a economia. Deve-se validar paridade com IA detalhada e sem inventar recursos.

Proposta 0.4.9f:
- contabilizar entradas, saídas, capacidade e horas de trabalho de cada fonte, medir demanda diária;
- abastecimento de emergência com fonte real e trabalho compartilhado, sem fazer todos abandonarem os ofícios;
- reserva de água/alimento para chuva e eventualmente captação de água pluvial como mecânica separada, sem geração gratuita ilimitada;
- ajustar regras apenas após A/B por estação, semente e tamanho da vila; comparar carência, dias de estoque zero, recuperação pós-chuva, migrações, produção e conservação de recursos;
- falhas reais de fonte/estoque devem continuar possíveis: não abolir migração, escassez, clima ou necessidades.

## D. Companheiros, desempenho e saves

- Seis checkpoints consecutivos de acampamento (aproximação, montagem, entrada, repouso, saída e recolhimento), mesmos Marvel e Marvin, nenhuma perda de identidade ou salto de posição, desmontagem final.
- Suítes anteriores de acampamento, companheiros em travessia e naufrágio, natação e saves aquáticos reexecutadas.
- Nas sessões detalhadas de duas aldeias, orçamento de navegação <=128 unidades por atualização e uma aldeia ativa. Tempo de update Node, sem render: valores dependem da máquina; não afirmar FPS de Android.
- Próximas etapas: conflito simultâneo entre ameaça, sede, chuva e compromissos nos NPCs, simulação de 9 regiões, performance com render em aparelho físico, jornadas humanas longas.

## Reprodução

```sh
npm test
npm run test:stress
npm run test:prologue
# Controle de clima aberto (mesmos mapas, horas e recargas)
WORLD_STRESS_WEATHER=clear node tests/browserless/worldStress.test.mjs
```

Os testes de sessão usam o harness já existente do projeto e skia-canvas (`npm install --no-save skia-canvas`, se necessário). Os relatórios JSON por cenário são emitidos no terminal. Não precisam de saves privados. O teste econômico registra carência sem asserção de limite ainda não aprovado; invariantes estruturais são obrigatórias.

**Resultados finais:** suíte geral (82 comandos de testes) e prólogo concluídos com código 0; todos os quatro novos testes de estresse executados com sucesso; sete regressões de sessão aprovadas (campAuto, companionTravel, aquaticSave, vitals, hydration, onboarding, optimization). Dados por cenário: [qa/0.4.9e-results.json](qa/0.4.9e-results.json). Em 0.4.9e, não houve alteração econômica.
