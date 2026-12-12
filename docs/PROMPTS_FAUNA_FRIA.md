# Fauna fria — prompts para refinamento de sprites

Os sprites iniciais eram protótipos reproduzíveis pelo script tools/make_cold_fauna.py. Na revisão 0.4.4e-arte1, gralha e veados passaram a arte gerada usando os sprites originais de garça, gato, coruja e sanhaço como referência de estilo. Manter rigorosamente o contrato de quadros e a escala nativa. Converter a folha RGBA com tools/import_fauna_art.py; os protótipos não são regravados na execução padrão.

## Gralha-azul (0.4.4d)
Pixel art top-down 3/4 para jogo de sobrevivência tropical e serrano, Cyanocorax caeruleus, cabeça/pescoço/peito negros, corpo e longa cauda azulados; penas discretas, contorno escuro 1 px, paleta terrosa e azul sóbria, luz superior esquerda, sem sombra de chão, fundo transparente. Pássaro virado para a direita (jogo espelha). Tira horizontal de 10 quadros: idle, look, hop0, hop1, peck0, peck1, fly0 (asas abertas para cima), fly1 (horizontal), fly2 (para baixo), rest. Células 36×28 px, base estável, sem letras, números, grades ou margens extras. Exportar em assets/animals/gralha_azul.png.

## Truta-arco-íris (0.4.4d)
Peixe de água doce, pixel art de item, perfil virado à direita, dorso verde oliva prateado, faixa rosa lateral e pintas negras, ventre creme. Contorno escuro 1 px, fundo transparente, sem sombra ou texto, resolução 42×18 px. Exportar em assets/fish/peixe_truta.png.


## Veado-campeiro (0.4.4e)
Pixel art top-down 3/4 em escala do jogo, Ozotoceros bezoarticus adulto, pelagem marrom dourada, ventre claro, patas finas, porte médio, orelhas alertas. Macho com galhadas pequenas ramificadas; fêmea sem galhadas, mesmas proporções e alinhamento. Perfil voltado à direita (espelhado pelo motor), fundo transparente, contorno de 1px, sem sombra de chão, luz superior esquerda. Duas tiras de 12 células de 58×42 px: idle, look, walk0..3, run0..3, eat (cabeça abaixada), rest (deitado). Base dos quadros na última linha; preservar volume do corpo e passos distintos. Exportar assets/animals/veado_campeiro.png e veado_campeiro_f.png.


## Revisão artística 0.4.4e-arte1 — prompt efetivamente aplicado
- Referência de estilo: quatro quadros de cada animal original, gato-do-mato, garça-branca, coruja e sanhaço, sem copiar suas espécies. Textura natural com grupos de pixels orgânicos, sombreamento superior esquerdo, contorno descontínuo escuro de 1 px, cores terrosas, anatomia 3/4 top-down. Fundo transparente, sem sombra, textos ou marcas.
- Macho: grade 4×3, 12 poses, na ordem idle, alerta, walk0–3, run0–3, pastagem e repouso. Galhada ramificada natural, pelagem dourada com ventre creme, pernas finas, vista à direita. Fêmea: edição da mesma folha masculina, sem galhada, orelhas naturais, proporção e poses preservadas.
- Gralha: grade 5×2, 10 poses na ordem idle, alerta, hop0–1, peck0–1, fly0–2 e repouso; cabeça, garganta e peito negros, asas e cauda azul profundo.
- Geradas pelo ImageGen integrado. Converter as três folhas com recorte em grade, uma escala compartilhada para macho/fêmea, alinhamento na base e transparência limpa. O motor mantém a ordem e células existentes de 58×42 e 36×28.

## Revisão artística 0.4.4e-arte2 — crustáceos (prompts aplicados)
Referência: sprites originais do Perdido, pixel art natural top-down 3/4, paleta contida, contorno escuro 1 px, luz superior esquerda. Uma grade de 3×2 por espécie, seis células isoladas transparentes: idle, walk0, walk1, walk2, walk3, eat (pinça perto da boca). Anatomia e escala coerentes entre poses, sem texto, sombra no solo ou cenário.
- Uçá (Ucides cordatus): carapaça cinza-oliva azulada, pernas e pinças marrom alaranjado, duas pinças de porte semelhante; não confundir com caranguejo-violinista.
- Guaiamum (Cardisoma guanhumi): carapaça azul ardósia, patas azul-cinza, pinça maior robusta azul clara, outra menor.
- Aratu (Goniopsis cruentata): carapaça achatada vinho escuro, patas acobreadas e pinças vermelho-tijolo, silhueta ágil.
- Conversão: tools/import_crab_art.py UCA.png GUAIAMUM.png ARATU.png; recorte 3×2, escala uniforme por espécie, base alinhada, alfa binário. Mantém o sétimo quadro de toca do uçá e do guaiamum intacto. Não execute os protótipos com --force-prototypes se quiser preservar a arte revisada.
