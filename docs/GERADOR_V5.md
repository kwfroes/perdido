# Gerador V5 — Bioma frio (0.4.4a)

## Contrato
- Novos mundos: V5-E-SEMENTE ou V5-G-SEMENTE; frio apenas E em regiões externas escolhidas pelo perfil climático determinístico.
- No exemplo V5-E-1808-1997, Oeste, Noroeste e Sudoeste são frios. A região central mantém a base V4.
- V1–V4 não sofrem migração automática. Para experimentar o novo bioma, criar V5 ou importar o save de teste.
- Modelo: costa até 4 tiles do mar; campos até quantil .67 das altitudes interiores, geada entre .67 e .87, neve acima de .87. Altitude relativa incorpora relevo e ruído espacial; não é altura em metros. A água fica navegável.
- As quatro máscaras e seus paletas estão em `js/world/generator5.js`, `js/world/constants.js` e `js/world/chunkedGround.js`. Arte reproduzível: `python tools/make_cold_tiles.py`.
- V5 não altera o formato portátil. Cartografia acrescenta d (costa), e (campo), f (geada), g (neve), sem abrir exploração. A máscara é reconstruída ao carregar a partir da semente e não armazenada no save.
- Frio funcional (termorregulação, mudanças de chuva/neve, proteção e roupas) está planejado na 0.4.4c. A vegetação especial fica na 0.4.4b. O jogo permanece livre para explorar sem bloqueio térmico novo nesta etapa.
