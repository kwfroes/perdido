# Histórico de versões — PERDIDO

Formato: MAIOR.MENOR.CORREÇÃO[letra]. Mais novo no topo. Como mudar: `python tools/version.py bump patch -m "texto"` (docs/VERSIONAMENTO.md).

## 0.2.2 (2026-11-28)
- T apaga e acende a lanterna também; exportar e importar save pelo menu (F2); lenda Calango ligeiro pede 8 ovos e ninho com 8 é raro; bichos se abrigam nas tocas; ninho de coruja com 1 a 3 ovos

## 0.2.1 (2026-11-28)
- Mapa e HUD sem sobreposição; equipamento (capacete de caveira, capa de folhas); ninho e ovo de calango, lenda Calango ligeiro; abrigos de bicho (lajedo com toca, pedra com fresta, toca); ovo de coruja no ninho; interior com arte nova; trilha na Caatinga

## 0.2.0 (2026-11-28)
- Interior da casa com perspectiva (0.1.5), hidratação e veneno (0.1.6), gerador v3 com Caatinga por semente: plantas, chão, bichos, cascavel e escorpião, colheitas que dão água

## 0.1.4 (2026-11-28)
- Caatinga: arte convertida (5 animais, 29 plantas/rochas/restos com par seca/chuva, chao sem emenda e 5 icones), ainda fora do jogo; tools/build_caatinga_assets.py e caatinga.test.mjs. Corrige a cor de profundidade na borda da cheia (swim.js)

## 0.1.3 (2026-11-28)
- Cheia como parte do rio: a margem alagada vira agua do proprio rio (chao refeito, sem a faixa de areia entre rio e cheia), corre no sentido do rio e leva o barro recortado pela agua; sobe em 3 s e recua em 5 s. version.py corrigido para CHANGELOG com quebras de linha do Windows

## 0.1.2 (2026-11-28)
- Abelhas: retiradas as 5 pintadas e paradas do sprite da colmeia; 10 animadas por colmeia (4 de casa e 6 campeiras que vao as flores num raio de 6 tiles)

## 0.1.1 (2026-11-27)
- Abelhas: 10 por colmeia (4 de casa e 6 campeiras que procuram flores num raio de 6 tiles, pairam e voltam), visíveis (3x2 px, asas e sombra) e só de dia. Restaurados o teste da cheia (flood.test.mjs) e a nota dos cantos internos do rio no ROADMAP.

## 0.1.0 (2026-11-27)
- Versionamento adotado: uma só fonte (js/version.js), comando tools/version.py, versão visível no menu, no terminal e na tela de comandos. Número inicial provisório: corrigir com  python tools/version.py set X.Y.Z

