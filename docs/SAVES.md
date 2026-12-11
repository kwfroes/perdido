# Saves do Perdido — 0.4.0

## Onde ficam
No navegador: IndexedDB transacional, três espaços. LocalStorage só quando a API IndexedDB não existe. A migração mantém o documento interno v1 e não apaga os saves legados. Com Supabase configurado, a interface de armazenamento é a mesma.
Limpar dados do site pode apagar partidas: exporte backups.

## Exportar e importar
No menu inicial (F2 salva e retorna; no toque, menu):
| Ação | Como |
|---|---|
| Exportar | Botão ⭳ no espaço. Baixa um arquivo binário .perdido. |
| Importar | Importar save…; escolha o arquivo .perdido. |
| Recuperar JSON anterior | Converter JSON legado; selecione o arquivo .json ou .perdido.json; importe o .perdido gerado. Não modifica nenhum espaço. |

A importação utiliza o primeiro espaço vazio ou pergunta antes de substituir um espaço ocupado. O formato portátil usa gzip e AES-GCM autenticado, com chave pública no cliente: protege de danos e edição casual, não é mecanismo antitrapaça. O envelope interno mantém versão, checksum e validação semântica. Limite de expansão: 25 MiB. Requer HTTPS ou localhost e navegador moderno.
Desde 0.4.0, JSON não é aceito na importação normal, somente no conversor temporário. Preserve o original até verificar o convertido. Arquivos .perdido de 0.3.8b e documentos locais v1 continuam aceitos.

## Travessias regionais
O save tem uma região ativa, atlas e arquivos de regiões que o jogador visitou. O inventário, a canoa, as habilidades, os vitais e o relógio são globais. A viagem confirma a gravação da origem, gera o vizinho sob demanda, verifica o fingerprint e a chegada marítima, aplica o histórico e só então grava e ativa o destino. Se falhar antes do commit, permanece na origem. IndexedDB fornece commit atômico e cópia anterior; não fechar o navegador durante uma gravação. Não há salvamento por quadro durante a tela de carregamento. Se uma região arquivada não corresponder ao gerador, a travessia é recusada em vez de sobrescrever seu histórico.

## Levar o save de computador para celular
1. F2, exportar espaço, transferir arquivo .perdido.
2. No celular, abrir jogo atualizado via HTTPS, Importar save…, escolher .perdido.
3. Continuar. Se for JSON antigo, converter antes de importar.
