# Gleidson & Irene

Convite de casamento em 29/12/2026, às 16h, no horário de Teresina (UTC−3). Identidade de papel marfim, cetim bordô, rosas vermelhas e detalhes dourados. Todos os elementos de imagem do convite são derivados dos originais em `convites/Gleidson & Irene/imagens/`.

## Acesso e publicação

- Prévia local: `http://127.0.0.1:3000/previa/gleidson-e-irene`. Em produção, essa rota exige um administrador. Em desenvolvimento e em deployments de preview da Vercel, a prévia funciona sem autenticação e nunca envia confirmações.
- Convite público: `https://mtsconvites.vercel.app/c/gleidson-e-irene`.
- Administração: `/c/gleidson-e-irene/admin`, que exige login e encaminha para a lista de convidados do evento com as permissões existentes do Supabase.

O evento utiliza o projeto Supabase já conectado à plataforma. O acesso público depende do status **ativo** no painel e do deploy de produção na Vercel, integrado à branch `main` do repositório. O modelo da vitrine permanece oculto. Os responsáveis podem ser vinculados no painel quando suas contas forem informadas; nenhum acesso foi atribuído a outra pessoa. A prévia não habilita gravações nem abre o WhatsApp.

Convites pessoais mantêm `noindex` e URL canônica, com imagem de compartilhamento própria de 1200 × 630. Não entram no sitemap público da vitrine.

## Informações e mídia

`app/c/gleidson-e-irene/details.ts` centraliza nomes, data, textos, locais, contato, presentes e caminhos de mídia. Os horários de contagem usam o instante com offset explícito `2026-12-29T16:00:00-03:00`.

A abertura usa as quatro artes fornecidas em camadas CSS com perspectiva, aba articulada, lacre independente e cartão emergente. Há opção de pular, foco no título ao concluir e respeito a movimento reduzido. A música começa somente após o toque no lacre e possui controle de pausa.

A trilha é um recorte de 50 segundos do MP3 de **Love Me Like You Do — Ellie Goulding** enviado pelo usuário, de 3:08 a 3:58 do arquivo original. O recorte tem volume ajustado para fundo musical, entrada de 1,2 segundo e saída de 3 segundos. Os parâmetros ficam em `app/c/gleidson-e-irene/music.json`; o arquivo integral fornecido permanece em `convites/Gleidson & Irene/imagens/musica-original.mp3`. A versão de reprodução usa o nome próprio `love-me-like-you-do.mp3` para evitar cache da trilha anterior.

A recepção usa três novas imagens fornecidas pelo usuário: jantar à luz de velas em destaque, banquete de carnes e massas e picanha na brasa. A composição tem molduras douradas finas, fundo de cetim bordô discreto e preço entre divisórias. No celular, a foto principal antecede os detalhes e as duas fotos menores encerram a seção. As informações da churrascaria e o botão do mapa foram preservados.

`node scripts/prepare-gleidson.mjs` gera as 13 cópias WebP, capa, imagem de compartilhamento e recorte musical em `public/convites/gleidson-e-irene/`. O script utiliza Sharp e FFmpeg; pode receber o executável pelo ambiente `FFMPEG`. Os originais não são alterados.

Os três JPEGs de QR Code são cópias byte a byte dos fornecidos. `pix.json` contém os payloads lidos desses mesmos arquivos, sem reconstrução do QR. Valores originais: Bronze R$ 75,00, Prata R$ 100,00 e Ouro R$ 125,00; destinatário `GLEIDSON RIBEIRO LOPES`. As imagens ampliam em diálogo; a cópia possui confirmação e alternativa de seleção manual quando a área de transferência não está disponível.

## Confirmações e segurança

Os campos do formulário aparecem somente após tocar em “Confirmar presença”, com foco inicial no nome do convidado.

A migração `20261222170754_gleidson_wedding.sql`, já aplicada, adiciona `attendance` e `message` a `rsvp_submissions`. Os campos herdam o RLS existente por evento. A RPC `record_wedding_group` é `security invoker`, acessível somente ao `service_role`, e usa uma transação para convidados e respostas. Respostas negativas não consomem capacidade; reenvios iguais retornam o mesmo recibo.

O formulário reutiliza a verificação de bots, validação e ação de servidor existentes. O WhatsApp foi incluído no formulário para identificar os grupos segundo o schema da plataforma. Os dados são gravados antes de abrir a mensagem para `+55 86 99567-8819`. Se a nova aba for bloqueada, o link permanece na confirmação. A mensagem inclui nomes, presença, acompanhantes, telefone, mensagem opcional e recibo; seu envio depende do visitante no WhatsApp.

O painel existente oferece pesquisa, totais, nomes dos acompanhantes, exclusão e exportação em PDF/CSV/XLSX, incluindo resposta e mensagem aos noivos. Credenciais administrativas permanecem exclusivamente no servidor.

## Verificação

- `npm run check`, `npm run lint`, `npm test` e `npm run build`.
- `npx playwright test tests/gleidson-browser.spec.ts --workers=1` e a mesma execução com `--browser=webkit`: teclado, abertura, Pix, ampliação/fechamento, acompanhantes, ausência, validação e prévia sem envio em 360, 390, 768 e 1440 px.
- O teste PostgreSQL cobre idempotência, capacidade, ausência e bloqueio da RPC para `anon` e `authenticated`, além do isolamento de convidados por evento.
- A transação de gravação foi conferida também no Supabase conectado, com rollback; nenhum convidado de teste permaneceu.
- A auditoria Supabase não identificou problemas nas alterações. A configuração preexistente de proteção contra senhas vazadas continua desabilitada; veja a [documentação de proteção de senhas do Supabase](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
