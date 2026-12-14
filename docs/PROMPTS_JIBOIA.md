# Jiboia — arte 0.4.6a
Referências: cascavel do jogo e folha de fauna. Prompt usado:
> Production 2D pixel art sprite pose sheet for Perdido, Brazilian Boa constrictor, thick muscular brown/tan body, dark reddish-brown saddle markings, no rattle, dark eyes, realistic boa head. Same pixel density, earthy palette, dark one-pixel outlines, top-down 3/4 perspective, light from upper left. Nine isolated poses, 3 columns by 3 rows, heads right. Four S-curve locomotion phases, idle coil, raised-head alert, strike, tight constriction, thicker resting digestion. Transparent background, no labels, grid, cast shadow or smooth gradients. Readable at 60 × 34 logical px.
Importação: tools/import_boa_art.py <folha.png>; 9 células 64×34, escala comum, base alinhada, transparência sem halo. Medalha derivada da pose em repouso.

## Revisão r3: folha de locomoção direcional
Usar geração de imagens com a folha original de referência. Prompt: 
> Production sprite atlas for original game Perdido. Reference is the original Brazilian boa constrictor jiboia: brown golden muted reddish-brown saddle pattern, strong 1px outline, slender muscular long body, tapered tail, small realistic head, genuine retro pixel art. Exactly four columns × five rows, independent complete sprites and transparent padding. Each row: four distinct successive S-curve slither phases, one continuous elongated body, head at leading edge, same center and length. Fixed top-down three-quarter orthographic RPG camera, no rotating side images. Row 1 faces down (face toward viewer); row 2 faces up (back of head, dorsal surface); row 3 faces right; row 4 faces upper right; row 5 faces lower right. Upper-left light, no cast shadow, labels, grid, gradients, watermark or overlapping cells. Real transparency; native horizontal profile ~55 × 12 px, vertically foreshortened.

Importação: `python tools/import_boa_directional.py <folha.png>` produz `assets/animals/directional/jiboia_walk.png` (256 × 320 px; 20 células 64 × 64). A arte anterior de repouso, bote, constrição e digestão permanece intacta. Âncora [32,38]; quatro quadros acionados por distância real. O atlas lateral antigo é fallback se a folha nova estiver temporariamente indisponível.

## 0.5.0f1 — distribuição e integração
A folha direcional existente é incluída explicitamente na atualização incremental; o motor compartilha o controlador visual de ondulação com a sucuri, preservando oito direções na jiboia, as quatro da sucuri e a IA própria de cada uma.
