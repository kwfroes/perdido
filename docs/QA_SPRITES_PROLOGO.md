# Auditoria de sprites do prólogo v4 — 0.4.9i

13/12/2026 · Base 0.4.9g · Pacote: Sprites do prólogo v4 — 4 personagens.zip.
Auditoria de arquivos, pixels e código; nenhuma integração implementada ou homologação em dispositivo.

## Resultado: aptos para integração

| Arte | ID real | Folha original | Atlas | Individuais | Idle lateral |
|---|---|---|---|---|---|
| Nawa | female | player_sheet.png | 448×64 RGBA | 7/7 iguais | Idêntico |
| Cauã | male | player_male_sheet.png | 448×64 RGBA | 7/7 iguais | Idêntico |
| Helena | explorer_f | explorer_f_sheet.png | 448×64 RGBA | 7/7 iguais | Idêntico |
| Mateus | explorer_m | explorer_m_sheet.png | 448×64 RGBA | 7/7 iguais | Idêntico |

Validação via Pillow: 28 células de 64×64, transparência de 0 a 255 nos atlas; nenhum pixel visível toca bordas laterais x=0 ou 63. Os 28 PNG individuais coincidem byte a byte em RGBA com recortes dos atlas. Quadro 7 coincide byte a byte em RGBA com célula original (48×64, coluna 4, linha 2, índices a partir de zero) deslocada +8 em x dentro de 64×64. Âncoras compatíveis: original (24,63), novo (32,63). Quatro PNG somam cerca de 58 KiB comprimidos, sem carregar GIFs, prévias ou quadros individuais.

## Observações visuais

A prévia mostra sequência legível e boa identificação dos personagens. Há diferença de volume/proporção entre as poses inéditas e o idle mais estreito, especialmente de 6 para 7. A mochila/volume nas costas de Helena nas poses novas não aparece com a mesma leitura no idle; verificar se parece desaparecer e, se perceptível no render nativo, corrigir antes de publicar. Nawa gira a cabeça inicialmente, o que pode ser natural. Quadros deitados são largos por desenho; não deformar. Alguns novos quadros ocupam a última linha y=63 pelo apoio no chão; verificar que não houve recorte indesejado. Inspeção estática: continuidade temporal ainda precisa ser vista em execução.

## Integração proposta (auditoria anterior à 9i)

A abertura de 25 s já existe em js/game/prologue.js: mar (0–6s), deriva (6–14s), praia (14–25s). drawShorePlayer hoje rotaciona o idle frontal; substituir apenas a apresentação em terra quando o atlas for válido. Registrar atlas opcionais em assets.js, verificar dimensões, mapear os quatro IDs, posicionar a célula no mundo com âncora (player.x-32,player.y-63), arredondar conforme renderer e manter pixel art sem interpolação. Não modificar coordenadas, footprint, física, relógio ou inventário. Conferir chão real: corpo deitado ocupa largura maior, pode invadir água/decorativos; usar fallback ou espelhamento validado se necessário, sem mover spawn.

Ritmo inicial: manter deitado durante fade (14–15,3 s), quadro 1 visível, quadro 2 acorda, 3 apoio, 4 sentado (pensamento), 5 joelho, 6 levanta, 7 idle até liberação. Ajustar tempos sugeridos (900/700/700/1000/700/700 ms) à cena; manter 25 s. Coordenar pensamento existente a partir de 18 s com pose sentada. Preservar textos atuais nesta rodada.

**Detalhe importante:** Player inicializa facing='down', mas quadro 7 é right. Igualdade de pixels evita salto somente se a primeira imagem em gameplay também for idle lateral. No término normal, estabelecer orientação lateral coerente ou transição visual explícita ao frontal. Pular e movimento reduzido não podem causar diferenças mecânicas; não alterar facing de save retomado. Fallback conserva animação atual.

SW guarda imagens solicitadas por uso; planejar os quatro atlas opcionais no carregamento normal para disponibilidade após primeira partida online, validar reinício offline. Falha não bloqueia partida. Controlador estritamente visual, reutilizável depois para sono/descanso, queda, recuperação e NPCs; essas mecânicas não entram na 9i.

## Checklist 9i (auditoria inicial, consulte execução abaixo)

- [ ] Quatro personagens e todos os quadros em Canvas, praia real, sombra/camadas e passagem 6→7→gameplay sem salto espacial; corrigir ressalvas visuais se preciso.
- [ ] Chegada costeira e fallback, obstáculos/água/decorativos e zoom.
- [ ] Esc/Enter/Espaço/toque em todas as fases, movimento reduzido, atlas ausente/inválido, offline depois do cache e saves antigos.
- [ ] Comparar tempo, vitais, posição, colisor, seed/fingerprint, save e liberação do controle; sem repetição ao retomar.
- [ ] QA automatizada PC e dimensões móveis, regressão e desempenho. Android/iOS físico continua pendente na 9h e homologação final.


## Resultado da integração (0.4.9i)

A duração foi ampliada de 25 para 30 segundos a pedido do autor. O pensamento aparece no quadro sentado (20,5 s). Render lateral até 28 s, então idle frontal (olha à frente antes do controle), sem mudar facing. Cena de deriva ganhou tubarão em silhueta pixelada e rastro sutil, puramente cinematográfico. Não usar os GIFs; quatro atlas PNG carregados opcionalmente. A pose deitada é condicionada à existência de espaço lateral caminhável e seco; fallback mantém chegada. Visualmente as poses funcionam em escala nativa; a diferença de volume de Helena segue ressalva artística (sem criar/remover mochila ou item real). Critérios testados e pendências físicas no [QA_0.4.9i.md](QA_0.4.9i.md).
