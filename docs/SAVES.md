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


## Contas, nuvem e estatísticas — planejamento

Decisões para a etapa 0.5.1, após 0.5.0h. Nenhuma destas regras altera a versão 0.4.4c.

| Recurso | Visitante | Conta autenticada |
|---|---|---|
| Jogar sem internet | Sim | Sim, com partida local disponível |
| Salvar/carregar no dispositivo | Sim | Sim |
| Exportar/importar arquivo .perdido pelo jogo | Não | Sim |
| Importar save legado/conversor oficial | Não | Sim, enquanto suportado |
| Backup e sincronização na nuvem | Não | Sim, quando conectado |
| Trocar de dispositivo | Sem sincronização | Sim |

- Não apagar jogos locais nem exigir reinício ao criar uma conta. Oferecer associação voluntária dos três slots existentes. Não misturar saves de contas diferentes ou visitante sem consentimento; logout mantém dados privados isolados.
- Validar sessão antes de permitir os caminhos de importação/exportação na interface, atalhos e terminal; tratar expiração e perda de conexão. Visitante não pode usar esses caminhos. Não prometer DRM absoluto em jogo executado no navegador. Validação do formato permanece independente da autorização de uso da interface.
- IndexedDB continua como fonte local de trabalho, com cópia anterior e fila de sincronização; nuvem armazena revisões e estado persistente, não sprites ou mapas gerados. Usar controle de revisão atômico no servidor, não apenas timestamp do dispositivo. Conflitos preservam ambas as versões até confirmação. RLS, limites de tamanho e validação dos saves devem ser revisados para o mundo 3×3.
- Autosaves locais não dependem de requisição remota. Sincronizar eventos consolidados e saves em intervalos razoáveis, em marcos relevantes e ao sair quando possível. Manter fila após interrupção/reinício.
- Cadastro, login, recuperação e mensagens de erro no tema do Perdido; sem diálogos nativos do navegador.

### Estatísticas administrativas

Objetivos: acompanhar adesão à conta, atividade, experiência e qualidade técnica. Não é ranking público nem requisito para jogar. Painel separado do jogo, protegido por autorização administrativa no servidor, com filtros de período, versão e classe de dispositivo (PC/mobile).

| Grupo | Indicadores iniciais |
|---|---|
| Adoção | Contas criadas, jogadores autenticados ativos por dia/semana/mês, proporção de novos/retornantes; adesão visitante → conta somente quando mensurável com consentimento |
| Sessões | Sessões, tempo efetivo em jogo, duração média/mediana, retenção D1/D7/D30; separar sessões de contas e visitantes consentidos |
| Gameplay | Personagens escolhidos, regiões e biomas visitados, travessias, naufrágios, mortes e causas, construções, conquistas e domesticações |
| Saves | Slots ocupados, tamanho médio e p95, importações/exportações, sincronizações, erros, conflitos, último sucesso |
| Qualidade | Versão, plataforma, falhas de carregamento e desempenho agregado; excluir telemetria de testes/dev quando identificada |

- Registrar eventos de alto nível, com IDs idempotentes e fila local quando autorizado; enviar em lotes, sem rastrear coordenadas ou cada ação/quadro. Separar eventos de gameplay de registros operacionais necessários à sincronização.
- Minimizar dados, explicar a coleta e oferecer desativação de telemetria opcional; não registrar senha, e-mail no evento, texto livre, conteúdo do inventário/save, localização real ou fingerprint do dispositivo. Para visitantes, priorizar contagens agregadas de sessões mediante opção de participação, sem tentar identificá-los de forma persistente. Métricas de usuários únicos devem distinguir contas de estimativas de visitantes.
- Agregação no servidor, acesso administrativo restrito, retenção definida antes da publicação e exclusão de dados vinculados à conta quando solicitada. Eventos do cliente não são prova inviolável (modo dev e saves importados); distinguir testes sempre que possível.
- Dimensionar armazenamento, volume de eventos e tráfego após testes; medir o tamanho real dos documentos internos, não confundir o tamanho comprimido do .perdido com o tamanho no banco.

#### 0.4.5a: experiência inicial
Campo opcional global `onboarding` (sem mudança da versão do save): habilitação das dicas, marcos de recursos/fogo/ferramenta e até 4096 identificadores de descobertas. Saves antigos sem este campo não recebem metas por padrão. O campo permanece com o jogador durante as travessias e não é duplicado por região.
