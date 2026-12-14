# PERDIDO — Direção de arte e especificação de sprites

Revisão de 12/12/2026 — referência para toda arte nova a partir da versão 0.4.4f.

## 1. Identidade visual

**Pixel art naturalista, orgânica e texturizada, com perspectiva superior de três quartos (top-down 3/4), estética de RPG de sobrevivência 2D e paleta terrosa e botânica.**

Não é pixel art monocromática, de paleta fixa de 16 cores, nem arte vetorial ou isométrica. A câmera é ortogonal, sem convergência de perspectiva; o terreno aparece de cima, enquanto objetos revelam partes de sua face frontal e altura. A intenção é natureza reconhecível, rica em volume e detalhes, sem realismo fotográfico.

## 2. Escala e rasterização

- Unidade de mundo: **32×32 pixels por tile**; pixels lógicos quadrados. Mantenha a densidade de detalhe coerente com a escala física do objeto no jogo.
- Personagens: célula 48×64 px, âncora inferior central (24,63). A silhueta não precisa preencher toda a célula.
- Exemplos de sprites reais: árvore madura 82×109; samambaia 54×40; canoa 82×26; mangue-vermelho 84×88; araucária adulta 96×144; peixe novo 42×18. Ícones recentes 32×32, medalhas antigas 22×22, novas 32×32.
- PNG RGBA com fundo transparente para entidades e objetos; terrenos opacos, em células nativas de 32×32. Manter tamanho, orientação, ponto de contato e ordem dos quadros do contrato de cada asset.
- Renderização com nearest-neighbor (imageSmoothingEnabled=false e image-rendering: pixelated). Não aplicar blur, antialiasing de contorno visível nem escalas fracionárias desnecessárias na visualização.
- Pode existir variação tonal fina dentro da silhueta: a arte original tem centenas ou milhares de valores RGB por sprite. Não converter toda a arte para uma paleta estritamente indexada sem motivo. Buscar coerência perceptiva, não um limite artificial de cores.

## 3. Paleta representativa

Amostragem dos arquivos originais/revisados (agrupamento cromático em seis cores por grupo); valores são âncoras aproximadas, não as únicas cores autorizadas.

| Família | Sombra profunda | Base escura | Tom médio | Luz |
|---|---|---|---|---|
| Folhagem | #0C2817 | #153E21 | #356027 | #71962F |
| Madeira e casca | #2B1B0F | #442E1B | #764A27 | #B27D47 |
| Caatinga | #A4673F | #C17945 | #CA8048 | #E4A168 |
| Lama de mangue | #574D3D | #605642 | #6A5D46 | #7C725A |
| Campo frio e geada | #64725B | #738161 | #868779 | #9CAA9A |
| Neve | #9CAA9A | #CEDFE6 | #DDEBEF | #F1EEE7 |
| Fauna azul/cinza | #24242C | #384776 | #525665 | #ADABA5 |
| Plumas claras | #525665 | #ADABA5 | #E5E1DA | #F1EEE7 |

- Sombras cromáticas esverdeadas ou amarronzadas, não preto absoluto uniforme.
- Cores naturais, com saturação moderada e seletiva; luzes um pouco mais quentes que as sombras nas regiões tropicais.
- O frio usa cinzas, verde-oliva e azuis suaves, sem perder separação entre geada e neve.
- Evitar neon, contraste global excessivo, cores chapadas e brilhos artificiais.

## 4. Forma, luz e textura

- Contorno exterior escuro e colorido, em geral próximo de 1 px nativo nos trechos de separação, de intensidade variável. A borda pode ser suavizada internamente pela própria paleta, sem halo externo.
- Luz predominante de cima e à esquerda; sombras inferiores e à direita. Não desenhar sombra projetada no PNG quando o motor já a renderiza.
- Sombreamento por grupos orgânicos de pixels: pequenas massas, submassas, detalhes localizados. Utilizar cerca de 3–5 faixas perceptuais de luz/sombra por material, com variações internas. Isso não equivale a 3–5 cores únicas.
- Folhas sobrepostas em grupos irregulares; troncos com veios, bifurcações e raízes naturais. Não empilhar círculos lisos nem desenhar galhos como linhas rígidas.
- Animais com anatomia legível, proporção naturalista ligeiramente estilizada, silhueta reconhecível e contrastes específicos de cada espécie; sem olhos exagerados ou contornos de cartoon grosso.
- Madeira, pele, penas, pedra, conchas e tecido devem ser distinguíveis pela sua textura, não apenas pela cor.
- Terrenos sem borda ou sombra de objeto, com variações de pequena escala e continuidade nas juntas. Evitar padrões grandes e repetitivos.

## 5. Regras de animação e integração

- Usar sprites aprovados do próprio Perdido como referência visual e de escala em cada nova folha.
- Manter identidade anatômica e paleta em todos os quadros; evitar tremor do tronco/corpo, alterações aleatórias de comprimento ou variação de escala.
- Preservar ponto de apoio dos pés e contrato de célula, ordem, direções e poses já declarados no motor.
- Camadas de vela/casco/cabine e equipamentos precisam manter encaixes e transparência. Não alterar colisões, receitas, habitats ou saves numa revisão puramente visual.
- Não sobrescrever arte aprovada com os geradores de protótipos.

## 6. Prompt-base de produção

> Original PERDIDO game sprite, organic naturalistic textured pixel art, orthographic top-down three-quarter view, native 32×32 tile density, proportional to the attached approved Perdido references. Muted earthy and botanical palette, dark chromatic one-pixel contour where needed, warm upper-left lighting, deep colored shadows, carefully clustered pixels and organic irregular forms, convincing material textures, readable at native size. Crisp pixels, no smooth vector gradients, no photorealistic rendering, no exaggerated cartoon proportions. Transparent background for objects; no cast shadow when the engine supplies it, no labels or watermark. Place every complete frame within its designated cell, consistent silhouette, anchor, scale, anatomy and palette across all frames. [SUBJECT / exact cell dimensions / frames / directions / reference sprites].

Para terreno, substituir o trecho de transparência por “opaque seamless orthographic top-down terrain, no object outline, three compatible 32×32 variations”.

## 7. Critérios de aceitação

- [ ] Referência original do Perdido incluída e comparada lado a lado.
- [ ] Silhueta, perspectiva, iluminação e paleta coerentes.
- [ ] Legível em 1x; pixels nítidos em 2x e 3x.
- [ ] Dimensões nativas, transparência e âncoras corretas.
- [ ] Folha de animação com todos os quadros esperados, sem saltos visuais.
- [ ] Terreno sem emendas visíveis ou objetos deslocados sobre o chão.
- [ ] Teste de carregamento/renderização aprovado; regras e saves preservados.
- [ ] Arte final revisada antes de publicação; não tratar protótipo como arte definitiva.

A compatibilidade técnica pode ser testada automaticamente; a consistência estética precisa também de inspeção visual no jogo, em tela desktop e mobile.

## Referência de implementação — 0.4.4f

Graxaim-do-campo: folha horizontal de 12 quadros, célula 46×28 px, âncora inferior central. Ordem: idle, look, walk0–3, run0–3, eat, rest. PNG transparente, orientado para a direita (espelhamento no motor), sem sombra incorporada. Prompt-base de geração: same native pixel density as Perdido's original ocelot reference; naturalistic grey-brown South American pampas fox; upper-left lighting, muted earthy clusters, one dark chromatic contour, top-down 3/4 side view, transparent background; twelve poses arranged in 4 columns × 3 rows with wide gutters, anatomically consistent; no gradients, text or antialiasing. Usar `tools/import_graxaim_art.py` para recorte e alinhamento.

## Referência de implementação — 0.4.4g

Pinguim-de-magalhães: atlas de 12 quadros de 38×34 px, âncora inferior central. Ordem idle, look, walk0–3, rest, preen, swim0–3. Luz superior esquerda, costas carvão azulado, ventre creme, duas faixas escuras no peito, cabeça reconhecível; branco de plumagem permitido no interior, sem halo. Poses aquáticas têm corpo horizontal, não desenhar água na folha; o motor produz marola. Prompt-base: organic naturalistic textured pixel art matching Perdido's original animal density, Magellanic penguin with double dark breast bands, top-down 3/4 side view facing right, muted charcoal and cream, consistent anatomy, 4×3 isolated poses on transparent background, no text or shadows; four walking phases and four distinct surface swimming phases. Converter com `tools/import_penguin_art.py`.

## Vitrine pública — retratos de fauna (0.4.4i)

Os retratos da landing em `assets/landing/fauna_hd/` são peças ilustrativas independentes do motor. As 14 espécies/companheiros foram redesenhados a partir dos sprites existentes, preservando paleta, silhueta e estilo; podem ter mais detalhes que a sprite operacional. Não substituir os atlas de animação, nem alterar colisões ou escalas do mundo com esses retratos. Os WebP sem perdas preservam a transparência e são carregados sob demanda.

Aprovado atlas de 1254×1254, quatro colunas e quatro linhas (as duas últimas células vazias), separado por `tools/build_landing_fauna_hd.py`. Ordem: garça, jabuti, teiú, coruja; tatu-bola, uçá, guaiamum, aratu; gralha-azul, veado-campeiro, graxaim-do-campo, pinguim-de-magalhães; gato-do-mato, cachorro-do-mato.

**Diretriz para geração da vitrine:** utilizar os sprites oficiais lado a lado como referência de espécie, paleta e ângulo; redesenhar retratos completos com maior definição, agrupamentos de pixels nítidos, contornos escuros seletivos e naturais, luz superior esquerda, proporções reconhecíveis e fundo transparente. Sem texto, sombras projetadas, vetores, 3D, gradientes lisos ou elementos extras. Tatu-bola com carapaça bege segmentada, focinho pequeno, orelhas e patinhas. Atlas com espaço entre retratos para recorte seguro. Conjunto gerado por ferramenta de imagem integrada e separado sem redesenho programático.

## Vitrine pública — retratos dos sobreviventes (0.4.4i)

Retratos de corpo inteiro da Nawa, Cauã, Helena e Mateus em `assets/landing/personagens_hd/`, gerados com referência às poses frontais dos quatro sprites existentes. A composição conserva fisionomia, cabelo, tons de pele, roupas, acessórios e paleta individual. Maior definição para a apresentação pública; não substituir folhas de caminhada, furtividade, combate ou seleção do jogo. WebP de alta qualidade com canal alfa, carregamento sob demanda e áreas maiores nos cartões responsivos.

**Diretriz de geração:** uma linha horizontal com quatro personagens adultos isolados em celas de mesma largura (ordem Nawa, Cauã, Helena, Mateus), corpo inteiro de frente, braços relaxados, pés visíveis, margem entre silhuetas, pixel art detalhada, contornos seletivos escuros, luz quente superior esquerda e cores terrosas. Preservar exatamente os trajes originais (Nawa e Cauã com roupas claras e pés descalços; Helena com colete, lenço e botas; Mateus com camisa azul, calça verde e botas). Sem cenário, texto, sombras lançadas, armas ou alterações de aparência. Separação pelo script `tools/build_landing_personagens_hd.py`; retratos gerados com ferramenta de imagem integrada.

### Revisão de proporções — retratos v2

A revisão HD aproxima os retratos das proporções estilizadas dos sprites originais: cabeça maior em relação ao corpo, tronco e pernas mais compactos, contornos escuros definidos e agrupamentos de pixels mais visíveis. Preservar os traços faciais, silhuetas, vestimentas, paleta e expressão da primeira versão. Referências de geração: a folha de retratos HD como identidade e detalhes; os quatro sprites frontais originais como autoridade de proporção e linguagem visual. Evitar anatomia semirrealista alongada e microtexturas fotográficas. Manter corpos inteiros, fundo transparente, sem sombras ou novos acessórios. Atlas gerado com ferramenta de imagem integrada e recortado pelo script `tools/build_landing_personagens_hd_v2.py`. A landing aponta para `assets/landing/personagens_hd_v2/` para evitar cache dos retratos anteriores; os sprites operacionais permanecem intactos.


## 0.4.5 — Ícones de equipamentos de exploração
Nove ícones originais para o inventário, em PNG RGBA 32×32, com silhueta ocupando até 28×28, contornos escuros quentes, iluminação superior esquerda, clusters de pixels e paleta terrosa. Metal discreto, couro marrom, fibras palha/oliva. Couro curtido mais escuro que o cru para distinguir em grade. Importação por `tools/import_exploration_art.py`; as ilustrações são sprites de inventário, não camadas sobre o personagem.

### Curandeiros — 0.4.6c4c
Seis combinações (indígena, quilombola e ribeirinho, ambos os sexos) usam o corpo original corrigido em 40×64 e sobreposição direcional de bolsa/ervas. Atlas de acessórios gerado e normalizado, 6 colunas × 3 linhas (frente, costas, perfil), células 24×28, transparência real e espelhamento do perfil. Não são seis novos corpos completos; preservam as animações e proporção do jogo. Validar o encaixe no movimento e nas atividades no jogo em escala nativa.


## 0.5.0d4 — Refinamento das capivaras e vegetação aquática

As folhas procedurais anteriores eram protótipos, não arte definitiva. A revisão usa geração de imagens integrada com referência dos sprites aprovados (graxaim, teiú, folhagem) e as referências anatômicas e botânicas trazidas pelo autor. Importação por tools/import_freshwater_art.py: apenas recorte, redução uniforme, normalização do alfa e alinhamento, sem desenho de polígonos para substituir a arte. Os scripts de protótipo foram desativados para evitar sobrescrita.

- Capivara adulta e juvenil: folhas distintas, orientadas para a direita, com 16 poses. Contratos nativos preservados: 52×34 e 34×24, em tiras 832×34 e 544×24. Pelagem naturalista castanha, filhote mais compacto, focinho, olhos e orelhas característicos. Apoio terrestre fixo, nado alinhado à região que o motor recorta (22 e 16 pixels). Sem mato, água, terreno ou sombra projetada. O gesto de pastejo é a cabeça que baixa; beber usa o mesmo gesto. 
- Vegetação: atlas 256×32, duas variantes por tipo (ninfeia sem flor, com flor rosa/amarela, taboa e junco), transparência e paleta botânica. Nenhum novo colisor; máscara de geração imutável. Identificação e descrição pelo E, mantendo as opções de uso da água.
- A partir daqui, a avaliação artística inclui comparação visual com um sprite aprovado, inspeção do atlas em escala ampliada e captura do próprio jogo. Validações de dimensões e alfa isoladamente não homologam a arte. Não inserir elementos de cenário nos quadros de agentes.

### 0.5.0e — répteis e capivaras direcionais
Jacaré-de-papo-amarelo (jacare, jacare_f), referência anatômica de adulto e juvenil fornecida pelo autor: escamas texturizadas, papo amarelado discreto, cauda com faixas, sem cenário. Tiras laterais de 16 poses, adulto 72×38 e filhote 44×25. Norte e sul de capivaras e jacarés (adultos e filhotes) são arte original independente, não rotação geométrica. Caminhada, nado e poses estáticas ancorados em células e linha de superfície; corrida usa ciclo em cadência superior. Leste/oeste usam a arte lateral existente espelhada, norte/sul selecionados pelo deslocamento real. Sem vegetação incorporada ou alfa residual.

### Sucuri-verde — 0.5.0f
Arte original de adulto e juvenil, com oliva escuro, manchas ovais, contraste localizado e silhueta serpentina. Tiras de 16 poses (82×64 adulto; 48×40 juvenil): quatro fases laterais, quatro norte, quatro sul, repouso, alerta, constrição e digestão. Oeste é espelhado; norte/sul não são rotações. Cadência por distância percorrida, sem cenário ou piso incorporado. Importação em tools/import_anaconda_art.py, com escala comum e transparência binária. Água é uma camada do motor.

### Locomoção compartilhada das serpentes — 0.5.0f1
Jiboia mantém cinco vistas originais com quatro fases por vista (norte, sul, leste e duas diagonais à direita, mais três espelhos), total de oito direções. A folha 256×320 é incluída explicitamente no patch, com o metadado correspondente. Sucuri mantém as quatro direções originais e pode movimentar-se fisicamente na diagonal. Ambas usam a mesma função de acompanhamento de deslocamento real, histerese e fase por distância, respeitando a cadência individual e sem rotação de imagem. Não altera as poses de repouso/ataque ou as regras de caça, terreno e água.

### Pescadores de água doce — 0.5.0g
Arte original baseada nas fotografias de referência fornecidas pelo autor, pixel art naturalista, proporção 3/4, iluminação superior esquerda, contorno escuro discreto e paleta terrosa dessaturada; transparência sem cenário, vegetação ou sombra fixa. Lontra-neotropical alongada, castanho-acinzentada e garganta clara; martim-pescador-verde pequeno, oliva, peito ferrugem e colar claro; biguatinga pescoço alongado, bico agudo, corpo escuro e plumagem clara nas asas.
- Lontra: 20 quadros em cada folha (adulto 56×40, jovem 36×27), quatro passos laterais, quatro de costas, quatro de frente, quatro de nado lateral e quatro poses. Direções laterais espelhadas; nado para cima/baixo usa orientação frontal/traseira com submersão visual.
- Martim: 12 quadros em cada folha (36×29 e 26×20); biguatinga: 12 quadros (66×47 e 42×32). Repouso, alerta, pesca, refeição, quatro fases de voo, nado, mergulho e secagem. Aves usam voo lateral espelhado, não oito direções desenhadas.
- Importação reproduzível: tools/import_river_hunters.py. Células transparentes, alinhamento em terra e voo centrado, realces limitados à paleta do jogo. Não se inclui nenhuma foto ou folha intermediária no patch.

### 0.5.0h1 — representação juvenil provisória
Os nove mamíferos revisados usam o mesmo atlas adulto original, incluindo poses, direções e variantes; a escala juvenil de 68% é aplicada em tempo de renderização com o ponto de apoio preservado. Nenhuma simplificação, vegetação embutida ou novo arquivo de sprite. Diferenças anatômicas próprias de filhotes e atlas exclusivos são refinamento artístico futuro; os ciclos de vida já são funcionais.
