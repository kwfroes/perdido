# Perdido — hotfix Android1 (0.4.4e)

## 1. Abertura do jogo

Em 11/12/2026, a URL pública
`https://kwfroes.github.io/perdido/assets/boat/reinforced_hull.png`
retornava HTTP 404. O PNG de origem existe e é válido (448 × 800).
A falha era real no servidor, não apenas no cache do celular.

- Aplicar o patch Android1 sobre a versão 0.4.4e (inclusive Arte1).
- Publicar as pastas `assets`, `js` e o arquivo `sw.js` com seus caminhos originais.
- Conferir o PNG no endereço acima: deve aparecer como imagem, não uma página 404.
- Conferir que a implantação do GitHub Pages terminou.
- Fechar e reabrir o Perdido conectado à internet; quando necessário, usar
  **Tentar novamente**. Não apagar dados do navegador, IndexedDB ou saves.

O hotfix reapresenta os recursos gráficos incluídos desde 0.4.0, incluindo Arte1.
A abertura carrega até 10 imagens simultaneamente e apresenta progresso.
Falhas transitórias têm até duas novas tentativas online; a tentativa de recuperação
contorna o cache HTTP e o cache de imagens do service worker. Uma ausência permanente
continua sendo diagnosticada com o caminho original, sem disfarçar a falha.
A identidade, a versão 0.4.4e, o manifesto e o formato de save foram preservados.
O nome do modo de exibição na mensagem de erro não prova que a TWA foi validada.

## 2. Barra do navegador no APK PWABuilder

O APK criado pelo PWABuilder usa uma Trusted Web Activity (TWA).
Caso a propriedade do domínio não seja verificada para o pacote Android e seu
certificado de assinatura, o navegador pode apresentar a barra de uma Custom Tab.

Em 11/12/2026, o endereço obrigatório
`https://kwfroes.github.io/.well-known/assetlinks.json`
retornava HTTP 404. O domínio da TWA é a origem HTTPS inteira, não a pasta `/perdido/`.

### Publicação no endereço correto

1. Usar o **assetlinks.json original** que acompanha o APK no pacote PWABuilder.
2. Criar ou utilizar o repositório GitHub Pages de usuário **kwfroes.github.io**,
   na conta kwfroes. Não colocar apenas no repositório `perdido`.
3. Na raiz da fonte de publicação desse repositório, criar a pasta
   `.well-known` e copiar o JSON. Se já existir um assetlinks.json, mesclar as
   declarações válidas, nunca apagar as associações dos outros apps.
4. Para site estático simples, criar o arquivo vazio `.nojekyll` na raiz de
   publicação para impedir que o Jekyll ignore a pasta iniciada por ponto.
   Se já houver um site Jekyll, não o desativar: incluir `.well-known` na lista
   `include` do arquivo `_config.yml`.
5. Em Settings > Pages, usar a branch/pasta em que os arquivos estão no repositório
   de usuário (ou o fluxo de implantação já existente). Para repositório novo,
   pode usar branch main e / (root); um index.html simples é opcional para
   a associação, mas útil para a página principal.
6. Após o deploy, abrir:
   https://kwfroes.github.io/.well-known/assetlinks.json
   O endereço tem de devolver o JSON em HTTPS, HTTP 200, sem redirecionar e com
   Content-Type application/json. Confirmar que package_name e
   sha256_cert_fingerprints correspondem ao certificado do mesmo APK instalado.
7. Fechar totalmente o aplicativo e reabrir com internet. A revalidação pode
   demorar. Se necessário, testar após atualização do navegador ou reinício
   do dispositivo, sem desinstalar o jogo nem limpar armazenamento.
8. Se persistir, verificar com o Digital Asset Links e comparar a assinatura do
   APK. Se usar Google Play App Signing depois, incluir o SHA-256 do certificado
   de assinatura de distribuição da Play Store.

Nunca enviar `signing.keystore` ou `signing-key-info.txt` a terceiros.
O `assetlinks.json` foi criado para ser público. Guardar a chave e as credenciais
originais em local seguro, para conseguir atualizar o mesmo app futuramente.

### Organização de arquivos

    kwfroes.github.io/              (repositório de usuário)
      .nojekyll                     (site estático simples)
      .well-known/
        assetlinks.json             (original do PWABuilder)
    perdido/                        (repositório do jogo, separado)
      jogar.html
      manifest.webmanifest
      sw.js
      assets/boat/reinforced_hull.png

Publicar a associação na raiz do domínio não muda a URL nem o armazenamento da
aplicação existente. Não é necessário gerar outro APK se o JSON original
corresponder ao APK instalado. A confirmação final é no Android físico.

Referências oficiais:
- https://developer.chrome.com/docs/android/trusted-web-activity/
- https://developers.google.com/digital-asset-links/v1/getting-started
- https://docs.github.com/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Situação após Android1
- Autor publicou o patch e o repositório da origem. O arquivo público Digital Asset Links foi conferido; identificador e fingerprint idênticos ao JSON original do PWABuilder. Validação no dispositivo físico pendente.
- Arte2 melhora a tela de boot sem alterar manifesto, identidade, assinatura ou saves.
