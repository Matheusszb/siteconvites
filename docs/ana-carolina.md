# Ana Carolina · 15 anos

Convite implementado em `app/c/ana-carolina`, com prévia local em **http://127.0.0.1:3000/previa/ana-carolina**. Usa as dez imagens fornecidas em `convites/ana carolina`, otimizadas sem alterar os originais. O envelope abre com animação em CSS usando as duas imagens existentes. Conteúdo, botões, contagem e formulário são elementos reais da página.

## Recursos

Data: 24 de abril de 2027, sábado, 21h, America/Sao_Paulo. Endereço: Av. de Santa Cruz, 5656 — Bangu, Rio de Janeiro/RJ. Contagem real, agenda ICS sem duração inventada, mapa pelo endereço informado, cinco categorias expansíveis de presentes com todos os itens do briefing e formulário com responsável, WhatsApp, quantidade e acompanhantes.

A confirmação reutiliza a Server Action, validação, verificação contra bots, transação, idempotência e recibo existentes. O WhatsApp para `5521997697320` só é aberto após uma gravação confirmada, com mensagem preenchida, sem enviar automaticamente. Consulta, exclusão e exportação PDF/XLSX seguem no painel protegido existente. Não foi registrada presença real nos testes.

O arquivo autorizado de Beauty and the Beast não estava na pasta. O suporte de áudio está pronto e só aparece quando existe `musica.mp3`, `musica.m4a` ou `musica.ogg` em `public/convites/ana-carolina/`. Para preparar novamente as imagens e copiar a faixa da pasta original, executar `node scripts/prepare-ana-carolina.mjs`. Reprodução apenas após interação, com controle de pausa.

## Cadastro e acesso

Rascunho criado no Supabase do projeto `site convite`, ID `8eaf9f0d-6448-4ecf-bfae-c112c945ebdc`. Registro verificado com `status=draft`, `accepting=false`, modelo oculto e zero confirmações. SQL idempotente em `supabase/seeds/ana-carolina.sql`; não altera cadastro já existente.

O briefing não define prazo de confirmação. O banco exige esse campo, então o rascunho inicial usou o início do evento como limite técnico. Na publicação autorizada, as confirmações ficam abertas até esse instante; um prazo de organização anterior pode ser definido no painel. A vitrine mantém o modelo oculto.

Gerenciamento: `/admin/convites/8eaf9f0d-6448-4ecf-bfae-c112c945ebdc`. Link de convidados: `https://mtsconvites.vercel.app/c/ana-carolina`, condicionado ao cadastro ativo e à validade. A prévia é acessível em desenvolvimento e deploys de preview; em produção exige administrador. Na entrega inicial, o convite ainda não havia sido publicado.

## Publicação autorizada

Em 24/12/2026 o usuário solicitou a publicação. O fluxo utiliza a integração GitHub–Vercel existente, com revisão em branch e produção na `main`. Após o deploy concluído, o cadastro é ativado com confirmações abertas até o início da festa, 24/04/2027 às 21h em Brasília, usando o limite já cadastrado. O prazo pode ser ajustado no painel. Nenhum responsável é associado a outra conta por suposição; o administrador mantém acesso à lista de presenças. A demonstração da vitrine continua oculta. A faixa de música autorizada segue pendente.

## Validação e revisão visual

`npm.cmd run check`, `npm.cmd run lint`, `npm.cmd test` (47 testes), `npm.cmd run build` e os cinco casos de `tests/ana-carolina-browser.spec.ts` passaram. Os mesmos cinco casos também passaram em WebKit. Verificados 360, 390, 768 e 1440px, teclado, abertura com e sem movimento reduzido, retorno do foco, acompanhantes, erros, ausência de gravação na prévia, mapa, agenda e pausa dos efeitos. O Playwright do conector informou navegador em uso; a inspeção utilizou o Playwright local do projeto.

O build de produção foi servido localmente para verificar proteção: prévia anônima e convite sem acesso ativo retornaram 404; `/admin` redirecionou para `/login`. Nenhuma configuração de autenticação, RLS ou proteção contra bots foi relaxada.

Conceitos em `docs/ana-carolina-design/`, gerados com Image Gen como referência de composição. O primeiro viewport foi comparado com `view_image` à captura de implementação em 1487 × 1058, dimensão nativa do conceito principal. Também foram inspecionadas capturas desktop das seções e o mobile completo. Capturas finais em `entregas/ana-carolina-*.webp`; a captura específica de mapa mobile verifica o iframe já carregado, que pode não pintar em capturas longas fora da área visível.

| Ponto de comparação | Evidência e ajuste |
| --- | --- |
| Conteúdo | Nome, frase, idade, data, CTA e navegação conferidos. Nenhuma chamada promocional acrescentada ao primeiro viewport. |
| Composição | Nome à esquerda e retrato em arco à direita no desktop; uma coluna no celular. Sem cortes de texto ou rolagem horizontal. |
| Tipografia | Great Vibes, Cormorant Garamond e Manrope locais. Nome e CTA ampliados após a primeira inspeção para se aproximarem da hierarquia do conceito. |
| Paleta | Marfim, blush, vinho e dourado mantidos. Botões contrastantes, bordas finas, foco visível. |
| Imagens | Cores e proporções das artes preservadas. Removida a duplicação borrada do envelope no fundo e usada a própria textura de cetim; recorte do retrato e transparências conferidos. |
| Espaçamento e continuação | História, contagem, celebração, mapa, presentes, presença e encerramento mantêm a ordem e o ritmo definidos. Encerramento ganhou área de imagem e sombra para leitura. Fundo parallax limitado à própria seção. |
| Interação | Abertura contínua, agenda baixada com UTC correto, cinco listas expansíveis, modal e acompanhantes funcionais. Gravação real não foi simulada como sucesso. |

Implementação verificada visualmente contra os conceitos. Adaptações intencionais: uso exclusivo das artes fornecidas, ícones Lucide e fontes reais instaladas, redoma transparente sobre o papel em lugar do cenário inventado no conceito, castelo noturno vertical no mobile e animação dos dois envelopes em lugar de vídeo novo. Sem discrepâncias materiais pendentes na revisão; música e liberação do convite seguem os estados descritos acima.
