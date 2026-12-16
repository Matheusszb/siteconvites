# Checklist de revisão da MTS Arts Convites

Revisão realizada em 16/12/2026 para https://mtsconvites.vercel.app.

| Área | Resultado e alcance da verificação |
| --- | --- |
| Página inicial | Aprovada em Chromium e WebKit, nas larguras de 360 e 1440 px. Conteúdo, títulos, imagens e botões identificados. |
| Navegação e atendimento | Testes existentes aprovados para troca de apresentação, acesso do cliente e WhatsApp. |
| Catálogo público | Galeria e link individual disponíveis sem login. Após a mudança de funcionamento, modelos são permanentes e continuam disponíveis ao desativar, arquivar ou excluir o evento. |
| Privacidade dos modelos | Datas e locais de exemplo, sem telefone privado, endereço original ou chamada de gravação de presença. |
| Convite | Abertura, capa, atalhos, agenda e endereço cobertos pelos testes de navegador. |
| Formulário de presença | Testadas validações de nomes, DDD, +55 e grupos de até 20 pessoas na prévia, sem enviar registros reais. |
| Animações e acessibilidade | Testes de área de toque, foco, diálogo, movimento reduzido e ausência de transbordamento aprovados. |
| Autenticação | Rotas privadas sem sessão redirecionaram ao login em ambos os navegadores. Credenciais reais e envio de e-mails não foram usados. |
| Administração | Visão geral, clientes, configurações e edição do convite renderizadas em ambiente isolado com API simulada. |
| Painel do cliente | Lista de eventos, conta, detalhes e convidados renderizados em ambiente isolado. |
| Vínculos | Testes de seleção de responsáveis e de perda e recuperação de acesso após desvincular e vincular aprovados no PostgreSQL isolado. |
| Convidados | Pesquisa e retorno vazio conferidos no navegador. Edição com identificador inválido apresentou mensagem sem chamar o banco. |
| Operações no banco | Testes de edição, cancelamento, presença individual, exclusão e remoção em cascata aprovados no PostgreSQL isolado. |
| Exportações | PDF e XLSX baixados pelo painel isolado. Arquivos reabertos e conteúdo do convidado fictício conferido. |
| Duplicação e limites | Testes existentes de chave de reenvio, idempotência, capacidade e prazo aprovados. |
| Autorização | RLS ativa nas oito tabelas públicas do projeto real, incluindo o registro permanente de modelos. Testes de acesso negado entre clientes e de bloqueio da exclusão de modelos pelo painel aprovados no PostgreSQL isolado. |
| Segurança de dependências | npm audit completo e de produção sem vulnerabilidades conhecidas na data desta revisão. |
| Regras e índices | Migração audit_policy_indexes aplicada ao projeto correto. Confirmada uma política por operação e corrigido o índice da chave de notificações. |
| Saúde do Supabase | Verificações de saúde, desempenho e segurança concluídas. Nenhum alerta crítico reportado. Pendências abaixo. |
| SEO e compartilhamento | Revisados títulos, domínio padrão, metadados, sitemap e robots. Conta ganhou título próprio. |
| Erros de navegação | Página inexistente respondeu 404. Nenhuma tela vazia, imagem quebrada ou exceção JavaScript detectada nas 48 visitas públicas. |
| Código | TypeScript, lint e build de produção aprovados. |
| Testes | 12 testes automatizados e 6 testes de navegador aprovados. Verificações adicionais temporárias em Chromium e WebKit. |

Correções desta revisão

- Operações de convidados e exclusão de convite retornam uma mensagem para identificadores inválidos.
- Redefinição por link aplica no servidor o limite de 12 a 128 caracteres já usado no cadastro de senhas.
- Endereço padrão de compartilhamento corrigido para mtsconvites.vercel.app.
- Título da página Minha conta incluído.
- Políticas de escrita do banco separadas por operação, mantendo as condições de autorização existentes.
- Índice composto de notificações adicionado para a chave estrangeira.

Pendências e limites

- A proteção contra senhas vazadas permanece desativada no Supabase. O recurso depende do plano Pro ou superior e não houve contratação nem alteração de plano. Referência em https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection.
- O Supabase reporta índices ainda sem uso como informação, incluindo o índice recém-criado. Foram mantidos para consultas e integridade referencial.
- Fluxos autenticados e mutações foram testados com API simulada ou PostgreSQL isolado. Não foram alteradas senhas, convidados, clientes ou vínculos reais para realizar a auditoria.
- Não foram enviados e-mails ou mensagens de WhatsApp, nem executada uma confirmação real em produção.
- Os testes de navegador usam Playwright instalado porque o plugin Browser não está disponível nesta sessão. WebKit fornece cobertura do motor do Safari, sem substituir testes em aparelhos iOS físicos.
- A publicação é acionada pelo push na branch main usando a integração GitHub–Vercel existente. Nenhum novo webhook foi criado.
