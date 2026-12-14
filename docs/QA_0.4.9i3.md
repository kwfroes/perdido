# QA 0.4.9i3 — descanso à sombra
13/12/2026 · Patch incremental sobre 0.4.9i2.

## Implementação
R ou botão DESCANSAR ao encontrar chão seco e livre sob a copa existente. Usa os quadros 6–3 e 3–6 do controlador; lados espelháveis, sem reposicionar os pés, sem novo colisor e sem modificar atlas. A arte fornecida das poses intermediárias é reutilizada em escala normalizada; versões secas dedicadas não foram criadas. O personagem senta próximo à árvore, não se encosta fisicamente no tronco.

R, E/Enter/Espaço, Esc, C ou movimento iniciam a subida; após liberação o jogador volta a andar. Ações de coleta são bloqueadas durante a transição. Abrir janela, água/embarcação, risco de fauna, perda de sombra/área livre, falta de atlas e dano de abelhas interrompem a pose; avisos e ataques de fauna também. Fogueira, tocha acesa, sono, pesca, construção, interior e travessia não mudam sua mecânica. Tocha/lanterna ativa impede sentar nesta implementação.

Simulação permanece ativa, inclusive necessidades, clima, fauna, ataque e temperatura. A energia usa a recuperação normal do jogador parado; sombra usa ambiente e termorregulação existentes. Não há bônus novo, proteção artificial, avanço de tempo ou mudança de formato de save. Pose é transitória: save retomado em pé, na posição e vitais salvos. HUD informa comando; toque tem ação contextual independente do botão de furtividade.

## Testes
- npm run test:rest: controlador + quatro sessões Canvas reais em 960×540, 844×390, 640×360 e 1280×720. Árvore real e espaço livre, início e saída por teclado/toque lógico, movimento com analógico, E para levantar, energia e relógio, vulnerabilidade, aviso de fauna, janela, atlas ausente, falta de sombra, save e restauração. Todas aprovadas. Capturas inspecionadas em todos os personagens.
- npm run test:prologue: aprovado; 8 cenários, 25/25 cache simulado.
- npm run test:mobile-preqa: aprovado; menu, toque, inventário em 800×450 e 640×360, boot/cache.
- npm test: aprovado — 85 scripts encadeados, exit 0.
- python tools/version.py show: aprovado.

## Limites
Testes Node/Skia e Input/TouchState real com dimensões simuladas. DOM do botão no dispositivo, ergonomia e FPS físicos não homologados; 0.4.9h ainda pendente. Não inclui animação de NPCs, descanso ao redor de fogueira ou em qualquer terreno, nem bônus de energia sem validação de equilíbrio. A aparência temporária de Helena ainda utiliza o sprite fornecido; nenhuma mochila/inventário é criado. Sequência 0.5.x e Modo História preservados.
