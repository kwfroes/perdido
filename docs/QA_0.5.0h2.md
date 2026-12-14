# QA — 0.5.0h2
Patch incremental sobre 0.5.0h1. Nenhum PNG novo nem alterado.

## Testes aprovados
- `tests/reptileLife.test.mjs`: seis perfis (jabuti, teiú, calango, cascavel, jiboia, cururu); postura persistente; eclosão; metamorfose; maturação; migração adulta conservando população; extinção; coleta de ninho; seca e água salobra; jabuti inicial; câmera; ausência longa e descarte de postura inválida.
- `tests/browserless/reptileLife.test.mjs`: seis espécies no motor e Canvas reais, V9-E-1808-1997 (jabuti, teiú, jiboia, cururu) e Nordeste da mesma semente (calango, cascavel). Render em poses/direções; save JSON e restauração de postura/juvenil/larva, coleta real de ninho com pá, cancelamento de postura, proteção contra abate direto de larva, maturação e validação do save.
- Regressões de unidade: mammalLife, populationLife, riverHunters, anacondas, caimans, jiboia, ecology, faunaDiary, saveValidation. animals --quick: 373/373 verificações (sprites, geração, comportamento).
- Regressões de sessão: populationV8, populationLife, mammalLife, jiboia, anacondas, caatinga_game (51/51), gear (54/54), a1 (17/17). Versionamento 20/20 e service worker 25/25.
- Vaga por indivíduo permanece a mesma. Nenhuma alteração no algoritmo do gerador, ID, fingerprint ou atlas. Campos novos são opcionais; saves de h1 continuam legíveis. Coleta de ovos de calango e ano de reposição preservados; não duplica carne em captura de jovens.

## Limites e pendências
- Ninhos nem sempre existem na posição necessária; o restante das posturas é abstrato. Recursos e sinais originais não são removidos depois da eclosão, porque não representam cada ovo viável individualmente. Girinos sazonais antigos são ambientação, não recrutamento adicional.
- A metamorfose espera margem livre e ocorrência fora da câmera. Tempos de jogo não são tempos biológicos; balanço a longo prazo e homologação física continuam pendentes.
- H3 não incluída: aves, colônias, cardumes e estoques de outros grupos exigem testes próprios. Não foi executada toda a suíte do projeto.
