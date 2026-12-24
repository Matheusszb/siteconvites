# Lucília & Pedro Henrique

Convite implementado a partir do briefing e dos arquivos em `convites/Lucília & Pedro Henrique`. Os arquivos originais foram preservados. As dez artes estão distribuídas na abertura, primeira página, versículo, locais, presentes, formulário e encerramento. A galeria usa oito fotografias do casal, após a retirada de `foto-3.webp` a pedido dos noivos em 24/12/2026; fotos dos locais e capturas de texto não entram como fotos do casal. Os botões de presença, presentes e locais aparecem abaixo da primeira foto. Os locais identificam a igreja Matriz Mãe de Deus e o salão Casarão Eventos.

Prévia local: <http://127.0.0.1:3000/previa/lucilia-e-pedro-henrique>. Execute `npm run dev` na raiz. A prévia não grava dados nem simula sucesso. Em produção, a prévia exige administrador; ambientes de desenvolvimento e Vercel Preview seguem a convenção existente do projeto.

Rota dos convidados: `https://mtsconvites.vercel.app/c/lucilia-e-pedro-henrique`. Ela exige registro ativo no Supabase. A publicação foi autorizada em 23/12/2026 e utiliza a integração GitHub–Vercel existente, pela branch `main`. As confirmações foram liberadas a pedido do usuário, mantendo o limite técnico já cadastrado no início da cerimônia. Um prazo de organização anterior pode ser definido posteriormente pelo painel, sem mudar o endereço do convite.

A galeria `/modelos` inclui a prévia personalizada deste casamento, com uma capa do casal e o mesmo componente visual e animação do original. A prévia pública é acessada pelo link permanente do modelo e não exige login. Usa `previewData` sem identificador do evento e nunca envia confirmações. Os dados e as artes do convite original são mostrados, seguindo a convenção dos modelos de Gleidson & Irene e Yasmym. A rota `/previa/...` continua destinada à revisão administrativa em produção.

## Direção visual e implementação

Papel marfim `#F7F3E9`, azul-marinho `#14283F`, champagne `#B99B61`, oliva `#586E4D`. Texto dourado usa um tom mais escuro `#81642F` para leitura sobre marfim. Great Vibes nos nomes, Cormorant Garamond nos textos e Manrope nos controles, com fontes locais. Composição aberta, linhas finas, retrato em arco e proporções naturais na galeria. Botões arredondados na apresentação; formulário com controles retangulares e rótulos visíveis. Ícones Lucide de traço simples.

Conceitos gerados com a ferramenta integrada Image Gen, usando um briefing coordenado: abertura mobile em papel azul com envelope e lacre LP; hero desktop com nomes à esquerda e retrato em arco à direita; alianças e narrativa editorial; contagem regressiva e dois locais em aquarela; presente Pix e formulário botânico; encerramento mobile. Referências em `docs/lucilia-design/`. Os textos e as fotos do briefing prevalecem sobre qualquer conteúdo ilustrativo dessas referências. Nenhuma fotografia gerada nos conceitos substitui as fotos fornecidas no site.

O vídeo fornecido em 24/12/2026 substitui a abertura anterior. Os 121 quadros são preservados integralmente (5,042 s), em H.264 Main/yuv420p, 1080 × 1916, 24 fps, sem áudio e com `faststart`. O novo original fica em `convites/Lucília & Pedro Henrique/abertura-kling-20261224.mp4`; o anterior é preservado. Vídeo e imagens usam nomes `v2` para evitar o cache da abertura anterior. O primeiro quadro é o pôster e o último é exportado para conferência. A capa de compartilhamento é independente do vídeo. Nenhuma marca ou identificação do arquivo original é removida.

O vídeo começa somente ao tocar no lacre. Seu evento `ended` inicia a dissolução para o site; um temporizador não antecipa o final da reprodução. O pôster só é ocultado quando há quadro apresentado. Se o arquivo falhar, a reprodução for recusada ou ficar sem progresso, a abertura em camadas CSS continua disponível. Há botão de pular e o foco volta ao título ao concluir. Movimento reduzido encurta a dissolução e elimina os movimentos da alternativa CSS; a reprodução do vídeo permanece voluntária.

A música é uma cópia byte a byte de `public/convites/ana-laura-e-joao-victor/musica.mp3`, salva como `musica-ana-laura-e-joao-victor.mp3` neste convite. Começa dentro do toque no lacre e continua em loop depois da abertura, a 40% do volume do elemento de áudio. O botão flutuante permite pausar e retomar; estados acompanham a reprodução real.

Movimento da foto inicial e entradas suaves com Motion. Galeria em dialog nativo, com botões, teclado, Escape e gestos de deslizar. Imagens WebP mantêm transparência e proporções; o carregamento é responsivo com Next Image. Metadados de compartilhamento e favicon LP próprios. Convite pessoal fica fora da indexação e do sitemap público.

## Lista de presentes

Os botões e links existentes de presentes abrem um dialog nativo com os 48 itens e valores fornecidos, organizados em cinco categorias. O convite e seus botões mantêm o layout. `lib/lucilia-gifts.ts` centraliza o catálogo. Cada cartão permite escolher um presente e copiar exatamente `wedding.pix`, sem acrescentar valor ou transformar a chave. O retorno informa o valor a digitar no banco; falhas revelam a chave selecionável para cópia manual. Copiar não registra pagamento nem reserva itens.

A escolha acompanha o formulário e pode ser alterada ali: vou presentear, já presenteei (informação do convidado), não vou presentear ou escolher depois. É opcional. O servidor valida o item pelo catálogo e grava a descrição junto da mensagem usando a RPC existente. Assim, aparece no painel e nas exportações de mensagem sem alterar o banco. A mensagem e a descrição respeitam juntas o limite de 1.000 caracteres. Clientes anteriores continuam válidos sem campos de presente. Nenhum presente é marcado como pago; não há verificação bancária nem bloqueio de cotas.

## Configuração pendente

Edite `app/c/lucilia-e-pedro-henrique/details.ts` para cidade, estado, coordenadas, WhatsApp dos responsáveis, música, lista externa, imagem QR Pix e prazo de resposta. Os campos ainda não fornecidos ficam vazios. O horário está configurado em `-03:00`, seguindo o fuso padrão do projeto; confirme o fuso do local antes de publicar.

Mapas interativos OpenStreetMap aparecem apenas com coordenadas; links de rota Google Maps exigem coordenadas ou endereço com cidade e estado. Não existem marcadores aproximados nem links ambíguos para endereços incompletos. A chave Pix é `64999954519` e não é usada como WhatsApp. O botão de música aparece somente quando há arquivo configurado. O QR exige uma imagem válida fornecida pelos responsáveis, sem inventar recebedor. Presentes ficam acessíveis independentemente da resposta de presença.

O prazo em configuração controla o texto do convite. O prazo efetivo e a abertura das confirmações são controlados pelo cadastro do evento no painel; mantenha os dois sincronizados ao definir um prazo.

## Supabase e painel

A migração `supabase/migrations/20261223170208_lucilia_wedding.sql` adiciona a categoria adulto/criança e a transação exclusiva deste convite. Herda as políticas RLS existentes, mantém RPC público de escrita restrito ao servidor e cria o evento inicialmente como rascunho, com confirmações fechadas. Foi aplicada e verificada no projeto `site convite` em 23/12/2026. A publicação posterior ativa o registro; o usuário solicitou também a liberação das confirmações. O limite técnico de `deadline` coincide com o início do evento e pode ser antecipado pelo painel quando o prazo de organização for informado.

A produção reutiliza a configuração Supabase e a proteção antispam existentes na Vercel. Credenciais não foram adicionadas ao repositório nem copiadas para o ambiente local. A migração foi aplicada pela conexão Supabase do projeto da plataforma, confirmada pelos cadastros dos outros convites. Nenhum convidado real foi criado para testar. As contas reais dos noivos ainda precisam ser indicadas e vinculadas pelo painel; nenhum acesso foi atribuído a outros clientes.

A verificação remota confirmou a categoria em `guests`, a função `record_lucilia_group` e a ausência de permissão de execução para `anon` e `authenticated`; apenas o servidor pode usá-la. Uma transação com rollback verificou gravação de adultos/crianças, reenvio e recusa no banco real, sem manter registros de teste. A auditoria não reportou alertas específicos da nova categoria ou função. Os avisos preexistentes sobre proteção de senhas vazadas e RLS sem políticas em `invitation_models` permanecem documentados no checklist da plataforma; a tabela de modelos é consultada pelo servidor.

O envio reutiliza validação Zod, proteção antispam e prevenção de duplicidades da plataforma. Confirmações e recusas incluem mensagem opcional. Cada nome acompanha sua categoria; recusas não entram na contagem de confirmados. O resumo WhatsApp aparece somente depois da gravação e apenas com destino configurado.

O painel existente em `/painel` usa Supabase Auth e autorização por vínculo com o evento: busca, filtros, nomes, telefone, mensagens, recusas, edição, categoria adulto/criança, cancelamento e exclusão. A lista mostra total, adultos, crianças e registros sem classificação. Exportações PDF, CSV e XLSX incluem categoria, resposta e mensagem. Inclusões manuais sem categoria ficam explicitamente como não classificadas, podendo ser corrigidas em Editar → Salvar categoria.

Documentação consultada: [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/nextjs), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText), changelog e guias locais do Next.js instalado.

## Verificação

`npm run check`, `npm run lint`, `npm test`, `npm run build` e `npx playwright test tests/lucilia-browser.spec.ts --reporter=line`. A suíte PostgreSQL local aplica todas as migrações e verifica gravação, recusas, categorias, limite de capacidade, reenvio, conflito e isolamento por evento. A suíte de navegador verifica abertura por teclado, foco, movimento reduzido, galeria, cópia Pix, campos dinâmicos, recusa sem acompanhantes e ausência de envio na prévia em 320, 390, 768 e 1440 px. A validação local não substitui um envio em homologação com o Supabase e a proteção antispam configurados.

Na revisão de 24/12, as quatro larguras também verificam a abertura da lista pelo botão existente, a cópia do Pix nos 48 cartões, os valores do retorno, a seleção no formulário, as quatro opções de presente e o foco ao fechar. Um teste separado cobre falha de cópia com seleção manual da chave. O PostgreSQL local verifica a gravação da descrição do presente na mensagem, e a validação rejeita itens forjados e textos acima do limite. A cópia real no navegador foi conferida com `navigator.clipboard.readText()`, além da cobertura automatizada. A nova abertura é testada integralmente, incluindo espera pelo toque e alternativa quando o vídeo falha.

Reprocessamento dos recursos: `node scripts/prepare-lucilia.mjs`. Requer as imagens originais e gera recursos próprios deste convite sem alterar os arquivos de origem.

Reprocessamento da abertura e trilha: `node scripts/prepare-lucilia-opening.mjs [caminho-do-original.mp4]`. O caminho opcional importa uma cópia do original. Usa FFmpeg local (ou `FFMPEG` no ambiente), gera vídeo, pôster, último quadro e `opening.json`, e copia a trilha já existente do outro convite, preservando a capa do casal.

## Capa para WhatsApp e painel

`share.json` centraliza a imagem horizontal `capa-casal-v2.jpg` (1200 × 630), a miniatura `capa-casal-v2.webp` (1080 × 1080) e a revisão `casal-2`. O convite e o modelo público usam a imagem horizontal em Open Graph; a página do convite também define Twitter Card. O painel mostra a capa horizontal, e a galeria usa a versão quadrada. Os botões de cópia e WhatsApp deste convite acrescentam `?v=casal-2`, permitindo compartilhar um endereço atualizado sem mudar o endereço canônico nem as confirmações.

O fundo botânico foi produzido com Image Gen integrado; fotografia e letras são compostas em HTML/CSS com as fontes locais. A foto `ensaio.webp` é usada diretamente, sem gerar rostos ou retocar as pessoas. O fonte está em `scripts/design/lucilia-capa.html`; `node scripts/prepare-lucilia-cover.mjs` exporta as duas versões pelo Chromium local. Os caminhos antigos `modelo.webp` e `compartilhamento.jpg` recebem cópias de compatibilidade. Os scripts de vídeo não voltam a substituir a capa por um envelope. A imagem em mensagens já enviadas pode depender do cache do aplicativo; novos envios usam a revisão atualizada.
