# MTS Arts Convites

Propriedade da MTS Arts. Desenvolvimento de Matheus de Souza Carvalho. Projeto proprietário para convites digitais independentes e organização de presença.

## Jamyle • 15 anos

Abra [o convite](http://127.0.0.1:3000/c/jamyle) com `npm run dev`. Sem credenciais, a prévia local permite consultar o convite e testar o formulário. Para gravar, configure as variáveis de [.env.example](.env.example) e a proteção de confirmações descrita abaixo.

1. Aplique as migrações da plataforma até [jamyle.sql](supabase/migrations/20270101000000_jamyle.sql). Execute o [cadastro inicial](supabase/seeds/jamyle.sql) uma vez. Ele ativa o convite e usa o início da festa como prazo inicial de confirmação.
2. Entre em `/login` com uma conta administradora e acesse `/c/jamyle/admin`. Confira endereço, data, prazo e limite por grupo. O mapa aparece quando o local for preenchido.
3. Cadastre presentes, dados Pix e MP3 autorizado. Confira o recebedor no aplicativo do banco antes de divulgar. A galeria e o áudio usam arquivos públicos do bucket `jamyle`. A remoção no painel retira a referência do convite. A exclusão definitiva do arquivo é feita no Storage.
4. Na Vercel, defina a URL pública e as variáveis do Supabase, mantendo a chave secreta apenas no servidor. Faça o deploy e confira uma confirmação e sua exportação em PDF no painel.

## Rodar localmente

Use Node.js 24 e npm. No terminal do VS Code, na raiz do repositório, execute `npm ci` e `npm run dev`. Acesse [a página comercial](http://127.0.0.1:3000/) ou a [prévia de Valéria e Thiago](http://127.0.0.1:3000/previa/valeria-e-thiago).

A prévia de revisão existe em desenvolvimento e em deployments de Preview da Vercel. Usa as informações do briefing sem depender do banco e permite testar a interface, sem enviar dados. O servidor de desenvolvimento fica em 127.0.0.1. A rota pública /c/valeria-e-thiago permanece indisponível até existir um registro ativo no Supabase. Em produção a prévia administrativa exige sessão de administrador. A prévia local não reflete alterações do banco.

Sem credenciais é possível abrir a apresentação, o login e a recuperação, mas nenhuma senha é autenticada e nenhuma presença é registrada. Não há usuário ou senha padrão.

## Supabase e ambiente

1. Crie um projeto dedicado. Não aplique o esquema sobre tabelas de outro sistema. No SQL Editor, execute os arquivos de [supabase/migrations](supabase/migrations) em ordem de nome, uma vez por banco. O primeiro cria as tabelas, as políticas e o rascunho de Valéria e Thiago. O segundo cria as operações de presença. O terceiro inclui a expiração opcional do convite. Para bancos com as duas primeiras migrações instaladas, aplique apenas [20261215152521_invitation_expiration.sql](supabase/migrations/20261215152521_invitation_expiration.sql). Para futuras versões, aplique somente novas migrações e mantenha um histórico por ambiente. Confira os avisos dos Advisors depois da aplicação.
2. Em Authentication, desabilite novos cadastros públicos e login anônimo. Mantenha e-mail e senha. Configure a URL do site e os redirecionamentos permitidos para o domínio exato do ambiente e a rota /nova-senha. Em desenvolvimento use http://127.0.0.1:3000. Configure SMTP próprio para os envios a clientes, valide o remetente e os limites de envio.
3. Em Authentication → Email Templates, configure os links abaixo. O clique abre o formulário. A aplicação consome o token somente ao enviar a senha. Não habilite rastreamento de links pelo serviço de e-mail. Consulte os [modelos de e-mail](https://supabase.com/docs/guides/auth/auth-email-templates) e a [configuração SSR](https://supabase.com/docs/guides/auth/server-side/nextjs).
4. Copie .env.example para .env.local. Preencha as variáveis da tabela. Reinicie o servidor após mudar variáveis. Em produção refaça o build.
5. Exponha apenas o esquema public na Data API para estas tabelas e funções. Mantenha private fora dos esquemas expostos. Não desabilite RLS. As tabelas não dão acesso a anon. As páginas públicas consultam no servidor apenas os campos necessários e nunca retornam a lista ou a chave privada.

**Invite user**

```html
<a href="{{ .SiteURL }}/nova-senha?token_hash={{ .TokenHash }}&amp;type=invite">Ativar minha conta</a>
```

**Reset password**

```html
<a href="{{ .SiteURL }}/nova-senha?token_hash={{ .TokenHash }}&amp;type=recovery">Definir nova senha</a>
```

| Variável | Uso |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Origem canônica sem barra final. Em produção, use https://mtsconvites.vercel.app. |
| NEXT_PUBLIC_SUPABASE_URL | URL do projeto dedicado. |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Chave publicável do mesmo projeto. |
| SUPABASE_SECRET_KEY | Chave secreta de servidor com permissão administrativa. Nunca use o prefixo público. |
| NEXT_PUBLIC_COMMERCIAL_WHATSAPP | Opcional. O contato comercial padrão é (32) 98482-1127. Para substituí-lo, informe o número com DDD, com ou sem 55. |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Chave pública de um widget Cloudflare Turnstile para o domínio autorizado. |
| TURNSTILE_SECRET_KEY | Segredo do widget, só no servidor. |

O formulário público exige verificação no servidor antes da gravação. Com as duas chaves Turnstile, usa [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), confere o domínio configurado e exige a ação rsvp. Na Vercel, quando ambas estão ausentes no build, usa [BotID Basic](https://vercel.com/docs/botid) nos envios para `/c/*`. Uma chave isolada ou uma verificação recusada bloqueia o envio. Fora da Vercel, configure as duas chaves. Após alterações, faça um novo deploy e confira a proteção no painel em Configurações. Não faça logs de senhas, tokens, nomes ou telefones.

## Primeiro administrador

No painel do Supabase crie o usuário em Authentication → Users com e-mail verificado e senha única forte gerada em um gerenciador. Confirme a posse da caixa postal, confira o UUID na tela e substitua os dois valores abaixo no SQL Editor protegido. Use uma conta dedicada. Nunca conceda administração por metadados ou por um endereço informado pelo navegador.

```sql
begin;
do $$
declare owner_id uuid := 'SUBSTITUA-PELO-UUID';
begin
  insert into public.profiles(id,name,email)
    select id,'Matheus de Souza Carvalho',email from auth.users
    where id=owner_id and email='SUBSTITUA-PELO-EMAIL' and email_confirmed_at is not null;
  if not found then raise exception 'Confira a conta e o e-mail'; end if;
  insert into public.platform_roles(user_id) values(owner_id);
end $$;
commit;
```

Entre em /login e confira o redirecionamento para /admin. Guarde acesso ao painel Supabase com MFA. Se precisar revogar um administrador, remova o vínculo em platform_roles e desative o perfil pelo SQL Editor, revogando também as sessões no Auth.

## Operação

- Em **Clientes → Novo cliente**, a opção padrão é **Usuário e senha**. Escolha um usuário único de 3 a 32 caracteres, com letras sem acento, números, hífen ou sublinhado e começando por letra ou número. Crie uma senha exclusiva de pelo menos 12 caracteres. Nome e telefone são opcionais. Vincule a conta em **Convites → Gerenciar → Clientes responsáveis** e salve. Entregue as credenciais em particular e oriente o cliente a trocar a senha em **Minha conta**. Se ele esquecer, confirme a identidade antes de definir uma nova em **Clientes → Editar**. A senha atual não pode ser consultada.
- O [Supabase Auth](https://supabase.com/docs/reference/javascript/auth-signinwithpassword) utiliza um identificador técnico com o sufixo reservado `@login.mtsarts.invalid` para essas contas. Esse valor ocupa o campo email existente em Auth e profiles. Não é uma caixa postal. O cadastro é feito pela [API administrativa](https://supabase.com/docs/reference/javascript/auth-admin-createuser) sem envio de convite. O usuário entra apenas com o nome de usuário e a senha. Não edite o identificador diretamente no Supabase. O cadastro público deve permanecer desativado.
- Para usar um endereço real, escolha **Convite por e-mail**. Esse fluxo requer os modelos e o SMTP descritos acima. Um link expirado pode ser substituído usando a recuperação de senha. Se o envio funcionar mas o perfil falhar, confira o UUID em Auth e crie o perfil ausente sem atribuir cargo. Ao editar o e-mail, o administrador altera também o login e confirma o novo endereço no Auth. Confirme a identidade e a posse do novo e-mail antes dessa operação.
- Desmarcar **Acesso ativo** bloqueia o acesso aos eventos no servidor e no banco. Para remover somente um vínculo, desmarque o responsável no convite. A lista de responsáveis aceita várias contas.
- Em **Convites**, cadastre o evento e salve como rascunho. Use slug com letras minúsculas sem acento, números e hífens. Os horários são de Brasília. Defina prazo com horário exato. Para o primeiro casamento o prazo vai até 23h59min59s de 06/01/2027. O limite por grupo começa em 20, pode variar de 1 a 200 e o teto total é opcional.
- O status ativo libera a página. Desmarcar **Confirmações abertas** mantém o convite visível e encerra os envios públicos. Desativar, arquivar ou voltar a rascunho bloqueia a página. A exclusão confirmada remove dados relacionados em cascata. Prefira arquivar quando ainda precisar consultar a lista.
- O WhatsApp do casamento está em branco. Configure o destino de cada evento com DDD. Após a gravação, o navegador tenta abrir wa.me e também oferece um link. A pessoa precisa tocar em Enviar no aplicativo. Sem número a confirmação termina no próprio site. Abrir a conversa compartilha os dados do grupo com o WhatsApp. Revise essa comunicação com os responsáveis.
- O cliente entra em /painel. Uma única associação abre diretamente o evento. Em **Lista de convidados**, pode buscar, filtrar, adicionar grupos, editar nomes, corrigir o telefone compartilhado e marcar presença individual. Cancelar remove o grupo inteiro da contagem e mantém o histórico. O registro manual é permitido mesmo após o fechamento público, respeitando os limites. PDF e XLSX exportam a seleção filtrada.
- As telas abertas consultam novamente os dados a cada 20 segundos enquanto visíveis. Há uma notificação por formulário no banco, privada aos responsáveis autorizados. O aviso de nova confirmação é relativo à tela aberta. Marcar como vista dispensa o aviso naquela sessão da tela.

## Modelos criados

- Compartilhe `/modelos` ou use **Admin → Convites → Copiar link do modelo** para enviar uma única demonstração. O endereço do modelo permanece igual ao editar o cadastro.
- Todo cadastro mantém uma cópia permanente em `invitation_models`, atualizada automaticamente por um trigger ao inserir ou editar o evento. Rascunhos, ativos, desativados e arquivados aparecem na vitrine. Excluir o evento mantém o modelo e seu link. O acesso dos convidados ao evento real continua exigindo status ativo.
- A tabela dos modelos não tem chave estrangeira para o evento nem acesso direto por contas do painel. Só contém os nomes, o tipo e o slug da arte, além dos identificadores e controles internos. A demonstração continua usando data e local ilustrativos.
- Para remover um modelo, peça ao Codex no VS Code para definir `visible = false` em `public.invitation_models`, identificando o registro pelo UUID original do evento. Não apague apenas a linha, pois um novo salvamento poderia recriá-la. A marcação de remoção permanece mesmo se o evento for editado depois. Não existe botão de exclusão de modelos no painel.
- Apenas os nomes e o tipo de evento aparecem com dados ilustrativos. A demonstração não envia confirmações. Revise os nomes e o tipo antes de salvar e mantenha contatos e endereços fora desses campos.
- Um cadastro novo usa a apresentação padrão. Ao desenvolver a página personalizada, inclua uma capa `modelo.webp` e, se houver, uma abertura `modelo.mp4` em `public/convites/<slug>/`. Revise os arquivos para remover datas, locais e contatos, inclusive do áudio e de cada quadro do vídeo. Para personalizar também o corpo do modelo, reutilize o componente visual com os dados de exemplo e `DemoResponse`, como no casamento de Valéria e Thiago.

## Novo convite com o Codex no VS Code

1. Crie o cadastro e defina o slug. Peça ao Codex para criar app/c/meu-evento/page.tsx e os recursos em public/convites/meu-evento/. Crie composição, tipografia e componentes próprios. Use CSS Modules ou um seletor exclusivo na raiz. Não inclua listas, dados privados ou segredos nos arquivos estáticos. Todos os recursos de public podem ser consultados por URL.
2. Use o exemplo funcional abaixo. A consulta exige o slug da pasta e o status ativo, ou uma prévia autorizada. A aplicação só gera um índice de arquivos existentes, nunca o visual de um convite. O componente RSVP herda os estilos e permite personalizar .btn, dialog, .step e os campos sob o seletor do evento.
3. A celebração usa o tipo de evento do cadastro. Casamentos, aniversários infantis e festas de 15 anos têm movimentos próprios. O componente herda as fontes `--type`, `--plain` e `--script` e a paleta do convite. Para personalizar, defina `--rsvp-primary`, `--rsvp-accent`, `--rsvp-background` e as cores `--rsvp-confetti-1` a `--rsvp-confetti-3` na raiz do tema. O perfil infantil também aceita as cores 4 e 5.
4. Reinicie o servidor após criar, renomear ou remover páginas e mídias. O next.config.ts atualiza lib/catalog.json na inicialização e no build. Não edite o índice à mão. A revisão do código da página deve conferir se o slug consultado corresponde ao da pasta. Ao mudar o slug do cadastro, mova também a página, os caminhos e seus recursos.
5. Revise a prévia administrativa, o prazo e os vínculos. Publique o código antes de mudar o registro para ativo. Abra o link final em uma janela sem sessão e valide o fluxo completo em homologação.

```tsx
import { accepting } from '@/lib/model'
import { invitation } from '@/app/invitation/public'
import RSVP from '@/app/invitation/RSVP'

export default async function Page({searchParams}: {
  searchParams: Promise<{preview?: string}>
}) {
  const preview = (await searchParams).preview === '1'
  const e = await invitation('meu-evento', preview)
  return <main className="meu-evento">
    <h1>{e.title}</h1>
    {preview || accepting(e)
      ? <RSVP id={e.id} slug={e.slug} limit={e.per_group} preview={preview}/>
      : <p>Confirmações encerradas.</p>}
  </main>
}
```

## Valéria & Thiago

A página de revisão `/previa/valeria-e-thiago` usa os dados do briefing sem gravar confirmações. Acrescente `?modo=capa` para pular o envelope, `?modo=quadro` para ver o último quadro em 9:16 sem controles ou `?modo=compartilhamento` para conferir a composição horizontal de 1200 × 630. Para o Kling, capture apenas o quadro em 1080 × 1920. No painel administrativo, acesse **Visão geral** ou **Convites** e clique em **Ver convite**. Com o registro do casamento, a prévia privada usa os dados do banco. Se o slug ainda estiver ausente, **Preparar rascunho** abre um formulário preenchido. Salvar é uma ação separada. Em produção, a prévia com dados do briefing exige sessão de administrador.

As seis artes fornecidas estão otimizadas em WebP em `public/convites/valeria-e-thiago/`. A capa usa o monograma original e as quatro ilustrações transparentes. Use a arte do envelope como quadro inicial. Coloque o vídeo vertical definitivo em `abertura.mp4` e a trilha opcional em `musica.mp3` nessa pasta e refaça o build. O toque abre diretamente a capa quando o vídeo está ausente. A reprodução inline termina antes de iniciar a música. Se o navegador bloquear o áudio, há um botão para iniciá-lo. Confira a transição no celular com o MP4 final.

Localize o registro pelo slug `valeria-e-thiago` em **Convites**. A primeira migração já cria esse rascunho. Confira a data, o endereço, o limite por grupo e os clientes autorizados antes de ativar. A expiração opcional controla o acesso ao convite inteiro e pode ser apagada para reativá-lo. O prazo de confirmação inclui o último segundo escolhido. Deixe o WhatsApp de destino vazio até receber o número dos noivos. A mensagem só é preparada depois da gravação e depende do envio pelo convidado.

O vídeo definitivo de abertura já está incluído. O painel consulta os vínculos persistidos em event_members e mostra os responsáveis vinculados. **Desvincular responsáveis** remove o acesso desses clientes ao evento, preservando o convite, seu status e todas as confirmações. **Vincular Valéria e Thiago** restaura o vínculo sem alterar a publicação. Se houver nomes ambíguos, use **Gerenciar → Clientes responsáveis**.

O painel dos responsáveis mostra confirmações, convidados individuais, telefone, quantidade por grupo e data da confirmação. **Lista de convidados → Exportar PDF** exporta o resultado dos filtros aplicados. O XLSX também está disponível. **Editar** e **Excluir convidado** estão disponíveis em cada pessoa, incluindo convidados cancelados. A exclusão individual ajusta a quantidade e escolhe o primeiro nome restante como responsável do grupo. Excluir a última pessoa também remove a confirmação e suas notificações. Para remover todos de uma vez, use **Editar → Excluir grupo inteiro** na linha do responsável. **Cancelar confirmação do grupo** conserva os dados com status cancelado. As alterações exigem autorização no servidor e no banco.

## Lucília & Pedro Henrique

A [prévia local](http://127.0.0.1:3000/previa/lucilia-e-pedro-henrique) inclui abertura animada, as dez artes fornecidas, galeria com nove fotos originais, Pix e formulário com adultos, crianças e recusas. A prévia não envia dados. A integração de produção e os campos pendentes estão descritos em [docs/lucilia-e-pedro-henrique.md](docs/lucilia-e-pedro-henrique.md).

## Segurança e testes

Confira [as políticas de RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) e [a autorização no servidor do Next.js](https://nextjs.org/docs/app/guides/authentication). A leitura privada usa a sessão em cada requisição. As alterações de convidados verificam permissão no banco. A gravação de grupos é reservada ao servidor, bloqueia o evento durante a operação e usa uma chave de idempotência. Um reenvio do mesmo formulário na mesma aba tenta reutilizar a chave. Uma nova aba ou outro dispositivo pode representar uma nova inscrição. Confira possíveis duplicações operacionais pelo painel.

Defina com o responsável uma finalidade e um prazo de retenção. Limite o acesso às exportações, não envie dados para ferramentas de análise e apague dados vencidos. Faça backups e teste a restauração antes de mudanças destrutivas. Em caso de exposição de segredo, rotacione-o no provedor e atualize as variáveis.

| Comando | Verificação |
| --- | --- |
| npm test | PGlite com PostgreSQL descartável, papéis e auth.uid de teste, migrações, autorização, transação, limites, prazo, idempotência, vínculo, cancelamento, telefone e WhatsApp. |
| npm run lint | Análise estática de app, lib e testes. |
| npm run check | Tipagem TypeScript. |
| npx playwright install chromium | Instalação inicial do navegador de testes. |
| npm run test:browser | Com npm run dev na porta 3000, sem credenciais, testa apresentação, proteção de rotas, prévia e formulário. |
| npm audit | Avisos conhecidos das dependências. |
| npm run build | Build de produção e geração das rotas. |

Antes de abrir ao público, teste em um Supabase de homologação com SMTP e Turnstile reais. Valide os e-mails, login dos dois perfis, troca de senha, logout, tentativas cruzadas com contas distintas, revogação, prazo, gravação com e sem WhatsApp e atualização em duas sessões. Teste concorrência em duas conexões disputando a última vaga. O banco embutido executa em uma conexão. Valide também vídeos, áudio e abertura do WhatsApp em iOS e Android reais.

## GitHub, Vercel e custos

Revise o conteúdo do commit e mantenha segredos, arquivos .env e exportações de convidados fora do Git. Envie uma branch de revisão ao repositório conectado à Vercel. Verifique a prévia e aplique as novas migrações compatíveis no ambiente correspondente antes de integrar à main.

Para uso comercial, o [Hobby da Vercel é restrito ao uso pessoal não comercial](https://vercel.com/docs/limits/fair-use-guidelines). O [Pro da Vercel](https://vercel.com/pricing) parte de US$ 20 por mês. O [Supabase](https://supabase.com/pricing) possui plano gratuito com cotas e Pro a partir de US$ 25 por mês. São referências em dólar. Confira assentos, projetos, computação, armazenamento, tráfego de vídeos, SMTP, impostos, excedentes e políticas vigentes antes de contratar.
