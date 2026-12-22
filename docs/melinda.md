# Melinda — 4 anos

Na vitrine `/modelos`, a entrada da Melinda reutiliza `Birthday` e `Content` do convite original: vídeo completo, fotografia, decoração, data e local da arte. O link do modelo permanece o mesmo. Apenas o botão de presença é substituído pela demonstração `DemoResponse`, com o mesmo desenho rosa e sem abrir a conversa do responsável nem gravar dados. O convite público `/c/melinda` mantém sua confirmação original. O aviso do modelo identifica que os dados pertencem à arte original.

A capa quadrada da vitrine é `public/convites/melinda/modelo.webp`, composta com a fotografia e as artes originais, sem cortar o nome ou o retrato. Para regenerá-la sem alterar a capa horizontal, execute `node scripts/capa-melinda.mjs --modelo`.

Implementação em `app/c/melinda/`, mídias em `public/convites/melinda/` e prévia em `/previa/melinda` (desenvolvimento, deploy de preview ou administrador autenticado). A rota pública `/c/melinda` segue o mesmo cadastro, status ativo e expiração dos outros convites. Nenhuma confirmação é gravada no banco por esta experiência.

## Antes de publicar

Em `app/c/melinda/details.ts`, **WHATSAPP_RESPONSAVEL** contém o telefone autorizado e confirmado para esta festa: `5547988479921` (+55 47 98847-9921). O botão abre diretamente essa conversa com a mensagem “Olá! 💖 Confirmo minha presença na festa de 4 anos da Melinda! 🎀” preenchida. A pessoa decide quando enviar; abrir a conversa não registra presença no sistema. Se a configuração voltar a ficar vazia ou inválida, o botão fica acessível pelo teclado, informa indisponibilidade e não possui link; a prévia e o console sinalizam a pendência e o registro fica restrito à revisão. Não usar o número comercial da MTS Arts.

Cadastrar/ativar o convite com slug **melinda** no fluxo administrativo existente quando estiver pronto. Dados desta arte: Melinda, 4 anos; 11/01/2027 às 19h (America/Sao_Paulo); Dream Magic; Rua 456, 201. O conteúdo desta edição está em HTML em `Content.tsx`.

## Vídeo e arte

**VIDEO_SRC** aponta para `/convites/melinda/abertura.mp4`. É a cópia integral de `convites/MELINDABARBIE/vide completo.mp4`: 36,316 segundos, 1080 × 1912, 30 fps, com faixa de áudio original. Nenhum corte, loop, trilha adicional ou repetição da cena 6 foi acrescentado. A proporção original, muito próxima de 9:16, é preservada por `object-fit: contain`.

`primeiro-quadro.webp` foi extraído do instante zero do mesmo vídeo e serve apenas para exibir imediatamente seu primeiro quadro enquanto carrega. Se substituir o filme, atualizar também esse quadro. Os cinco arquivos `web/*.webp` são cópias dos originais fornecidos. Já estão no DOM e carregam durante a abertura.

**VIDEO_HOTSPOT**: o CTA gravado não está visível em 33,0 s e está visível em 33,5 s; ativação em 33,3 s. Região de referência: esquerda 15%, topo 86%, largura 70%, altura 8%. Coordenadas calculadas sobre as dimensões intrínsecas, excluindo faixas de contain e atualizadas no resize. Conferir tempo/posição se trocar a montagem; definir `enabled: false` se o CTA não existir. Nenhum botão visual adicional é desenhado sobre a arte; só o foco de teclado fica visível.

Ao abrir, pausar o mesmo elemento de vídeo e preservar o quadro durante o crossfade de 650 ms. Brilho suave parte do laço/envelope. Redução de movimento elimina o brilho, a transição e os movimentos decorativos. Balões fazem um ciclo lento de 5 s; o carro chega uma única vez em 1,2 s. Falta do arquivo no servidor ou falha no navegador abre diretamente o convite e sinaliza no console para desenvolvimento.

## Validação

`npm run check`, `npm run lint`, `npm test`, `npx playwright test tests/melinda-browser.spec.ts --workers=1 --reporter=line` (servidor em `127.0.0.1:3000`). No PowerShell com scripts desabilitados, usar `npm.cmd` e `npx.cmd`.

Os testes cobrem 360 × 800, 390 × 844 e 1440 × 900, teclado, ausência de overflow horizontal, movimento reduzido, bloqueio de autoplay, play com som, pausa, controle de som, pular, área invisível com contain em retrato/paisagem/desktop, quadro congelado, final automático e falha de mídia. A URL do WhatsApp é verificada com um telefone fictício exclusivamente no teste, sem abrir a conversa nem enviar mensagem.

Direção visual: salão rosa contínuo, lustre/cortinas/janelas preservados, pérola, framboesa `#94103f`, ouro champanhe, Great Vibes local para nome/idade e Manrope local para informações. Protótipo visual de referência gerado antes da implementação; composição refinada após inspeção em navegador. Testes locais usam Chromium/Playwright, pois o plugin Browser não está disponível na sessão. Safari/iOS físico ainda precisa de homologação, sobretudo políticas de áudio e áreas seguras reais.

Resultado da primeira edição em 20/12/2026: 26 testes de unidade/integração e 7 de navegador aprovados; checagem TypeScript, lint e build de produção aprovados. Ausência real do arquivo também conferida com restauração do vídeo em seguida. Nenhum erro de aplicação no console. Revisão visual direta das capturas com `view_image`: salão, laço, hierarquia do nome, enfeites e CTA; textos em HTML conferidos com o pedido. Quando falta o telefone, a prévia mostra a pendência abaixo da composição.

Referência de composição: `C:/Users/facep/.codex/generated_images/01a29506-7ace-7930-a66c-7527f4446891/exec-378edb86-f02c-4747-a2f6-1eb5d0a99b38.png`. As artes entregues são os arquivos originais do usuário, não essa imagem de conceito.

## Ampliação com foto, contagem e mapa

A pedido do responsável, o convite final foi ampliado para duas seções contínuas e aproximadamente duas telas de rolagem no celular. A largura máxima passou de 580 para 1000 px no desktop, com nome e fotografia lado a lado. Em celular, a foto aparece inteira abaixo do nome; a continuação contém contagem regressiva, informações da festa, pin de localização e confirmação. O link “Veja os detalhes da festa” permite saltar diretamente à segunda seção pelo teclado ou toque. As rotas e a abertura em vídeo foram preservadas.

`public/convites/melinda/melinda.webp` é a fotografia enviada pelo usuário, convertida de PNG para WebP em 960 × 1440, com transparência preservada, sem alteração de rosto, corpo ou vestido. `PORTRAIT_SRC` centraliza seu caminho. A imagem otimizada tem aproximadamente 212 kB.

`MAPS_URL`, em `details.ts`, é o link exato fornecido pelo responsável: `https://www.google.com/maps/search/?api=1&query=Dream+Magic+Itapema+SC&query_place_id=ChIJcT3TWJqv2JQRfWLwCGECQ-o`. O pin abre esse lugar em outra aba. O endereço escrito continua sendo o informado no briefing e na arte do vídeo. `STARTS_AT` centraliza a data da contagem, com fuso `-03:00`; no horário da festa ela é substituída por uma mensagem, sem números negativos.

Validação da ampliação: 27 testes de unidade/integração, 9 de navegador, TypeScript, lint e build aprovados. Verificado em 360 × 800, 390 × 844 e 1440 × 900, sem overflow horizontal ou erros de aplicação. Testes novos cobrem rolagem e ordem de foco, carregamento da foto, abertura do pin com Place ID fornecido e término da contagem às 19h de Brasília. Capturas desktop e mobile inspecionadas com `view_image`, comparando salão, foto inteira, nome, continuidade das seções e ações. A foto original é usada na implementação. Referência atualizada: `C:/Users/facep/.codex/generated_images/01a29506-7ace-7930-a66c-7527f4446891/exec-a813016d-d16f-4510-b071-09ae89f86bfd.png`.

Confirmação por WhatsApp ativada após confirmação explícita do nono dígito pelo responsável. O teste de navegador abre o destino em uma aba interceptada, confere telefone e texto decodificado e verifica ausência de POSTs. Nenhuma mensagem real é enviada durante a validação. Após a ativação: 27 testes de unidade/integração, 10 testes de navegador, TypeScript, lint e build de produção aprovados; botão e destino conferidos em celular e desktop.

## Capa do painel e compartilhamento

`public/convites/melinda/compartilhamento.jpg` é a capa horizontal de 1200 × 630 para o cartão administrativo e os metadados Open Graph. Substitui a miniatura que mostrava apenas a parede do salão. Tem a foto original da Melinda, nome e idade legíveis em miniatura, laço, flores e balões da identidade da festa. A abertura continua usando o primeiro quadro do vídeo completo.

O fundo horizontal `web/capa-salao.webp` foi gerado a partir da referência visual do salão. A fotografia não foi gerada nem alterada: o script `node scripts/capa-melinda.mjs` monta as artes originais e os textos em HTML/CSS com as fontes locais, renderiza a 2× com Chromium e exporta o JPEG otimizado. Essa capa pode ser regenerada sem depender de um serviço externo. A proporção corresponde à área da miniatura existente no painel.

## Link externo indisponível — correção em 21/12/2026

O cadastro `melinda` estava em `draft`, por isso a rota pública retornava 404. Após a solicitação de liberação do link externo, o status foi alterado para `active` e a abertura anônima de `/c/melinda` foi conferida com resposta 200, vídeo e link de confirmação presentes. Datas, prazo e demais dados do cadastro foram preservados.

Links administrativos antigos (`/previa/melinda` e `/c/melinda?preview=1`) passam a redirecionar visitantes sem sessão de administrador para `/c/melinda`. Administradores autenticados continuam acessando a prévia. A rota de destino continua consultando o cadastro e respeitando status e expiração, portanto a prévia não libera um rascunho para visitantes.
