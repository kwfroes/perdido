# Modo mobile (paisagem + toque)

Baseado no plano `plano_de_implementação_mobile_paisagem_e_touch.md`, com estas decisões:
- Correr = empurrar o analógico até a borda (≥ 85% do raio). Não há botão Correr.
- Toque e teclado convivem. O toque chama `Input.press/release`, então jogador, canoa, golpe repetido e menus usam as mesmas regras.
- Testar no PC: abra `jogar.html#touch` (ou `?touch=1`) e use o modo dispositivo do navegador (F12).

## Arquivos
| Arquivo | Papel |
|---|---|
| `js/ui/touchState.js` | lógica pura: analógico → WASD/Shift (zona morta 15%), AGIR (segurar = E), toques únicos, rótulo do AGIR |
| `js/ui/touchControls.js` | DOM: monta só com `matchMedia` + `document.body` + toque (o harness não tem, testes antigos intactos); orientação, `visualViewport`, tela cheia e trava paisagem no Jogar |
| `jogar.html` / `css/main.css` | viewport sem zoom e com `viewport-fit=cover`, `#rotate-overlay`, controles com áreas seguras, menu rolável em altura ≤ 480 px |
| `js/main.js` | `app.blocked` (retrato) pausa a partida; `touch.sync()` por quadro |
| `js/ui/hud.js` | no toque: balão sem "E" e sem a barra de teclas |

## Layout
- Esquerda embaixo: analógico.
- Direita embaixo: AGIR, com o rótulo da ação: Bater, Colher, Embarcar, Avançar, Fabricar...
- Direita em cima, abaixo do relógio: Mochila, Aba (só com a mochila aberta), Mapa, Zoom (só se a escala permitir), Ajuda (?) e Menu (salva e volta).

## Mobile B — toque nas janelas do canvas ✔
- `Inventory.draw()` grava as áreas (`hits`) e `hitTest(x, y)` diz o que foi tocado; `Session.tapAt(x, y)` aplica.
- Inventário: abas; slot seleciona; receita: 1º toque seleciona, 2º fabrica; botão **Fabricar**; **[X]** ou tocar fora fecha.
- Diálogo: toque completa o texto e depois fecha (mostra "[toque]" em vez de "[E]"). Mapa: toque fecha.
- Coordenadas: `(clientX - rect.left) / renderer.scale`. No teclado nada muda (sem [X] nem botão Fabricar).

## Pendências para o aparelho real
- Ajustar tamanho dos botões e do analógico depois do teste no celular.
- 4d: botões ✓/✕ para colocar objetos no mundo.

### Terminal e zoom (0.3.5e)
- Para abrir a tela de comandos, segure o relógio por 1,5 s sem arrastar. Também funciona a sequência VIDA → RELÓGIO → CLIMA → VIDA → AGIR ×3 (12 s no total, 3 s por intervalo).
- Toque na linha de comando para abrir um campo de texto nativo visível com Enviar/Fechar.
- Zoom de 1x até pelo menos 3x, sem mudar a escala da interface; os botões aparecem quando há outro nível disponível.

### Guia de controles (0.3.5g)
- Toque no botão ? para abrir a ajuda, que pausa o jogo. Use Anterior/Próximo e X.
- Barra de atalhos em duas colunas em telas horizontais baixas; categorias da mochila ocupam toda a largura em telas estreitas.
- Mapa no teclado: M. Ajuda: F4 ou ?. A roda do mouse agora apenas rola listas.

### 0.3.6c — abertura do PWA Android (correção experimental)
O vídeo mostrou que o ícone do launcher não abre corretamente, embora o Chrome consiga abrir o app instalado. Portanto o manifesto inicia em `standalone` com orientação livre, evitando pedir fullscreen/rotação durante a criação da janela do sistema. O jogo permanece horizontal; o aviso de girar continua, e Novo jogo/Continuar pede fullscreen e paisagem mediante gesto. IDs, escopo, URL inicial e saves permanecem os mesmos. Ao aparecer a tela PERDIDO, o HTML foi alcançado; se não aparecer nada, o problema pode estar antes do carregamento da página (launcher/WebAPK/Chrome). Quando módulos ou imagens falham, a tela inicial exibe diagnóstico e botão de recarga manual. Se a abertura demorar, o aviso aparece após 20 segundos. Retomada da janela refaz o ajuste do Canvas. O SW não exclui caches de outros projetos. Testes automatizados verificam o manifesto, diagnóstico e SW, mas a hipótese da abertura Android precisa ser validada no aparelho real. Após publicar, confirme a versão no navegador; exporte os saves antes de reinstalar, sem apagar dados do Chrome. O Android pode manter metadados do manifesto instalado até atualizar/reinstalar.

### 0.3.6d — apresentação da instalação (PWABuilder)
O relatório apresentado não tinha erros obrigatórios; o único aviso destacado era a ausência de capturas. O manifesto inclui capturas reais do jogo (computador e celular em paisagem), categorias de jogos/entretenimento, descrição ampliada, direção de texto e preferência explícita pelo PWA. Não há aplicativo nativo associado nem classificação IARC registrada; não inventar esses dados ou adicionar permissões desnecessárias. As mudanças da 0.3.6c continuam presentes; estes metadados melhoram a experiência de instalação, não comprovam a correção do launcher Android. Validar novamente após publicar e conferir os caminhos das capturas.

**Histórico:** Kevin confirmou em 11/12/2026 que aplicou 0.3.6d. O resultado da abertura pelo ícone do Android ainda não foi confirmado; manter esta investigação separada do Mundo Vivo.
