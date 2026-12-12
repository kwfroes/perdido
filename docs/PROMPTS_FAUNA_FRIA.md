# Fauna fria — prompts para refinamento de sprites

Os sprites desta etapa são originais, reproduzíveis pelo script tools/make_cold_fauna.py. Se o autor desejar substituir por arte gerada, manter rigorosamente o contrato de quadros e a escala nativa.

## Gralha-azul (0.4.4d)
Pixel art top-down 3/4 para jogo de sobrevivência tropical e serrano, Cyanocorax caeruleus, cabeça/pescoço/peito negros, corpo e longa cauda azulados; penas discretas, contorno escuro 1 px, paleta terrosa e azul sóbria, luz superior esquerda, sem sombra de chão, fundo transparente. Pássaro virado para a direita (jogo espelha). Tira horizontal de 10 quadros: idle, look, hop0, hop1, peck0, peck1, fly0 (asas abertas para cima), fly1 (horizontal), fly2 (para baixo), rest. Células 36×28 px, base estável, sem letras, números, grades ou margens extras. Exportar em assets/animals/gralha_azul.png.

## Truta-arco-íris (0.4.4d)
Peixe de água doce, pixel art de item, perfil virado à direita, dorso verde oliva prateado, faixa rosa lateral e pintas negras, ventre creme. Contorno escuro 1 px, fundo transparente, sem sombra ou texto, resolução 42×18 px. Exportar em assets/fish/peixe_truta.png.


## Veado-campeiro (0.4.4e)
Pixel art top-down 3/4 em escala do jogo, Ozotoceros bezoarticus adulto, pelagem marrom dourada, ventre claro, patas finas, porte médio, orelhas alertas. Macho com galhadas pequenas ramificadas; fêmea sem galhadas, mesmas proporções e alinhamento. Perfil voltado à direita (espelhado pelo motor), fundo transparente, contorno de 1px, sem sombra de chão, luz superior esquerda. Duas tiras de 12 células de 58×42 px: idle, look, walk0..3, run0..3, eat (cabeça abaixada), rest (deitado). Base dos quadros na última linha; preservar volume do corpo e passos distintos. Exportar assets/animals/veado_campeiro.png e veado_campeiro_f.png.
