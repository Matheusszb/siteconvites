# Yasmym · 15 anos

Publicado em 22/12/2026 por solicitação do usuário. Cadastro `yasmin` criado com os dados do briefing, status ativo e confirmações abertas até o prazo informado. Link público: `https://mtsconvites.vercel.app/c/yasmin`; modelo: `https://mtsconvites.vercel.app/modelos/a99c080d5e1e36fd`. Não houve confirmação real durante a verificação. O toque no laço é habilitado após a hidratação para que o carregamento inicial não descarte a primeira interação.

Convite em `app/c/yasmin`, artes otimizadas em `public/convites/yasmin`. O slug acompanha a pasta fornecida pelo usuário; o nome exibido é **Yasmym**, confirmado pelo usuário e presente na arte original.

## Acesso e cadastro

- Prévia local: `/previa/yasmin`. Em produção, exige administrador; em desenvolvimento e deploys de preview fica disponível para revisão.
- Link de convidados: `/c/yasmin`. Consulta o cadastro existente e exige status ativo e convite não expirado. Não libera o evento apenas pela existência das artes.
- O cartão aparece em **Admin → Convites**. **Preparar cadastro** abre `/admin/convites?novo=yasmin` com os dados do briefing. Salvar o cadastro e escolher responsáveis usa o formulário administrativo existente.
- Dados: 20/02/2027 às 19h em Brasília; Fazenda São Raimundo, Casa da aniversariante; prazo até 10/02/2027 às 23h59min59s; WhatsApp `5599992057855`. As datas e o local do cadastro salvo prevalecem sobre os padrões. A agenda usa o mesmo horário do convite, exporta ICS e não inventa horário de término.

## Vídeo, música e localização

Vídeo e música adicionados a pedido do usuário em 22/12/2026. `abertura.mp4` vem de `Downloads/kling_20261222_VIDEO_Create_a_l_5459_0.mp4`: 3,041667 segundos, 1080 × 1916, 24 fps, sem faixa de áudio. Foi remultiplexado com cópia do fluxo H.264 e `faststart`, sem cortes, alteração de resolução ou remoção de elementos. `primeiro-quadro.webp` é extraído do primeiro quadro real. `musica.mp3` é a cópia integral de `Downloads/a-thousand-years-for-violin-and-piano-cover.mp3`, com 228,024 segundos.

`event.video`, `event.music` e `event.mapsUrl` em `app/c/yasmin/details.ts` centralizam os caminhos. `media.ts` só entrega arquivos locais existentes ao navegador. A música tenta iniciar no carregamento; se o navegador bloquear autoplay com som, o primeiro toque ou Enter/Espaço tenta novamente. Um único elemento `audio`, fora da abertura, toca em loop e conserva sua posição ao abrir, pular ou fechar o vídeo. O controle de música fica disponível desde o envelope; uma pausa manual não é revertida por outros toques. Falhas de rede são diferenciadas do bloqueio normal de autoplay.

O laço inicia diretamente o vídeo, que já contém a animação do envelope: as abas CSS não são repetidas sobre o filme. No fim, o quadro atual fica congelado e dissolve por 750 ms sobre o convite pronto, com luz dourada suave, sem limpar a fonte ou recarregar o vídeo. A posição da página é preparada antes da dissolução e a largura da barra de rolagem é compensada para evitar deslocamento. Movimento reduzido remove a transição prolongada. Falhas do vídeo, inclusive antes da hidratação, dão acesso ao convite; a música é independente. A vitrine usa a mesma mídia com os dados e a confirmação de demonstração.

Localização atualizada em 22/12/2026 com o link do Google Maps fornecido pelo usuário. A seção exibe um mapa incorporado no ponto `-5.4514018,-47.7161608` e **Como chegar** abre o link original. O mapa tem título acessível, dimensões estáveis e carregamento progressivo. A demonstração da vitrine continua sem o local real. Sugestões de presentes: roupas 36/M, calçados 38/39 e acessórios.

## Presenças e administração

Reutiliza `RSVP`, a Server Action `submit`, a validação, a proteção contra bots, as transações e a chave de idempotência já existentes. Nenhuma credencial é adicionada ao cliente. O tipo **15 anos** seleciona a celebração dourada de debutante. O WhatsApp só é oferecido após a gravação, com envio decidido pelo convidado. Na prévia, a validação funciona, mas nada é gravado e nenhuma mensagem de sucesso real é apresentada.

O login, RLS, pesquisa, acompanhantes, total de pessoas, edição, exclusão e exportação PDF/XLSX permanecem no painel existente `/admin` e `/painel/eventos/<id>`. Não se cria um segundo sistema de autenticação. Não foram cadastrados convidados reais durante os testes.

Ao salvar um evento com slug `yasmin`, seu modelo é criado pelo mecanismo existente de `invitation_models`. A pedido do usuário, a vitrine reutiliza o componente original com as informações, o mapa, as imagens, a música e a abertura originais. A confirmação usa o formulário original em modo de prévia, sem registrar presenças ou abrir WhatsApp.

## Artes e direção

As referências são os 17 PNGs originais em `convites/yasmin/imagens`, especialmente os dois envelopes. Não foram geradas artes por IA. A composição usa esmeralda `#005B32`, verde profundo `#00351D`, dourado `#D4AF37`, marfim `#FFF9E8`, Great Vibes nos nomes e Cormorant Garamond no conteúdo. O texto é HTML rastreável e as páginas privadas não são indexáveis.

`node scripts/prepare-yasmin.mjs` preserva os originais, otimiza as transparências para WebP, gera `artwork.json` com dimensões e exporta as capas do painel e da vitrine usando as próprias artes. Abaixo da primeira tela, as imagens usam carregamento progressivo. As dimensões evitam saltos. Efeitos podem ser pausados e respeitam movimento reduzido.

## Validação

Atualização de localização e tamanhos: `npm run check`, `npm run lint`, `npm test` (35 testes), `npm run build` e os 9 casos de `tests/yasmin-browser.spec.ts` passaram. Revisão visual com Playwright Chromium em 375px e 1440px confirmou o mapa real carregado, o marcador, o link original e a leitura das numerações, sem rolagem horizontal. O conector Playwright estava com o navegador em uso; a revisão utilizou a instalação local do projeto.

Verificações: `npm run check`, `npm run lint`, `npm test` (32 testes), `npm run build` e `npx playwright test tests/yasmin-browser.spec.ts --workers=1 --reporter=line` (9 casos, também executados com `--browser=webkit`). A interface verifica abertura, teclado, ausência de overflow em 360/390/1440px, acompanhantes, erro de nome, bloqueio de gravação na prévia, agenda, contagem, mapa pendente, acesso protegido, tentativa inicial de autoplay, desbloqueio no primeiro gesto, pausa manual, duração completa do vídeo, quadro congelado, continuidade do mesmo áudio e recuperação de vídeo indisponível. Os testes de PostgreSQL existentes cobrem transações, idempotência e isolamento por RLS. O build em modo produção também foi servido localmente: a prévia anônima retornou 404, o convite sem cadastro retornou 404 e `/admin` redirecionou para login.

A revisão visual usa Playwright porque o plugin Browser não está disponível nesta sessão. Pontos comparados com as artes e o briefing: proporção do envelope e região do laço, caligrafia e nome, princesa sem deformação, contraste esmeralda/marfim, ornamentação sem cobrir dados e leitura mobile. O texto do pergaminho foi reposicionado para não disputar espaço com o laço. O mapa usa o link e o ponto fornecidos pelo usuário. Autoplay com som depende da permissão do navegador; testes em WebKit não substituem iPhone físico.
