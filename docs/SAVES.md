# Saves do Perdido

## Onde ficam
Até o Supabase entrar: no **navegador** (localStorage), em 3 espaços (`perdido.save.1..3`). Cada espaço é um JSON (`js/save/saveData.js`, `SAVE_VERSION = 1`). O mesmo formato vai para o Supabase depois (`js/save/supabaseStore.js`).
Limpar os dados do site apaga os saves: **exporte uma cópia** de vez em quando.

## Exportar e importar (0.2.2)
No menu inicial (a tecla **F2** salva o jogo e volta para ele):

| Ação | Como |
|---|---|
| **Exportar** | botão **⭳** no espaço. Baixa `perdido_<código>_dia<N>_espaco<N>.perdido.json` |
| **Importar** | **Importar save…** abaixo da lista, escolha o arquivo |

**Onde o arquivo entra:** no primeiro espaço **vazio**. Se os três estiverem ocupados, no espaço selecionado, e o jogo **pergunta antes de substituir**. Depois é só **Continuar**.

**O que o jogo confere antes de aceitar** (`js/save/saveFile.js`, o mesmo `validateSave` do jogo):
- é um JSON e tem menos de 25 MB;
- o envelope é do Perdido (`format: "perdido-save"`) ou é um save cru (o mesmo JSON, sem envelope);
- a soma de verificação (FNV-1a) bate: um arquivo **cortado ou editado** é recusado;
- tem código de mundo, relógio, jogador e mudanças do mundo; a versão do save não é mais nova que a do jogo.
Se o arquivo veio de uma versão **mais nova do jogo**, ele abre, com um aviso.

**Se o mundo mudou entre versões** (o gerador foi alterado), o jogo faz a pergunta de sempre: "Carregar mesmo assim" ou "Começar de novo".

## Formato do arquivo
```json
{ "format": "perdido-save", "gameVersion": "0.2.2", "exportedAt": "2026-11-28T12:00:00.000Z",
  "slot": 1, "check": "a1b2c3d4", "data": { "version": 1, "code": "V3-E-ABCD-2345", "fingerprint": "...", "clock": {}, "player": {}, "delta": {}, "...": "..." } }
```
`check` é uma proteção contra acidente (arquivo cortado, copiado errado), **não** contra trapaça: quem quiser editar o save refaz a soma.

## Levar o save do computador para o celular
1. No computador: F2, **⭳** no espaço, guarde o arquivo (OneDrive, e-mail, cabo).
2. No celular: abra o jogo, no menu **Importar save…**, escolha o arquivo.
3. Continuar. (O jogo do celular precisa ser de uma versão igual ou mais nova.)
