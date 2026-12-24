# Ana Carolina · direção visual

Público: familiares e amigos convidados para os 15 anos. Objetivo: encantar na abertura e tornar simples consultar data, localização, presentes e confirmar a presença. Identidade: conto de fadas romântico inspirado em A Bela e a Fera, com acabamento de papelaria francesa e as dez artes fornecidas na pasta `convites/ana carolina`.

## Sistema visual

- Papel marfim `#fff9f2`, blush `#ebc8c3`, vinho para leitura `#72434a`, ouro antigo `#b58c48`, botão rosa escuro `#985b61`.
- Great Vibes 400 nos nomes e assinatura. Cormorant Garamond 500/600 nos títulos e texto editorial; Manrope nos controles e informações pequenas. Fontes locais já instaladas.
- Composição desktop: navegação fina, nome amplo à esquerda e princesa em retrato com topo em arco à direita. Abaixo: redoma e história, faixa de contagem, salão e celebração, mapa, presentes em listas expansíveis, confirmação, castelo panorâmico no encerramento.
- Mobile: nome e frase primeiro, retrato com altura contida, fluxo em uma coluna; contagem em quatro colunas e campos de 16px para evitar zoom involuntário.
- Retrato preserva suas cores e proporção, sem filtro. Transparências reais das flores, coroa e redoma. Castelo final recebe sombra vinho para legibilidade do texto; demais imagens não recebem banho de cor.
- Botões com borda fina dourada, cantos discretos, mínimo 48px de toque, foco vinho com respiro. Ícones Lucide delicados de 18–20px; elementos decorativos fora da árvore acessível.
- Movimento: abertura contínua com dois envelopes originais, laço em camadas, papel emergente, partículas leves e dissolução para a página. Revelação por IntersectionObserver; opção de pausar efeitos e suporte integral a movimento reduzido.

## Conteúdo e estados

Nome Ana Carolina; 15 anos; 24 de abril de 2027, sábado, 21h, America/Sao_Paulo. Endereço Av. de Santa Cruz, 5656 — Bangu, Rio de Janeiro/RJ. WhatsApp 5521997697320. Nenhum nome de salão, prazo de confirmação ou horário de encerramento foi fornecido: não inventar esses dados na interface.

Agenda ICS com instante UTC correto e sem duração inventada. Mapa por busca do endereço fornecido, sem coordenadas inventadas. As cinco categorias de presentes permanecem acessíveis antes da confirmação. Reutilizar formulário, validação, persistência transacional, proteção contra bots, recibo e painel existentes.

Música: o arquivo autorizado `musica.mp3` contém um trecho de 50 segundos da parte principal de Beauty and the Beast, interpretada por Ariana Grande e John Legend. O controle aparece e a reprodução começa somente após interação no envelope.

Abertura: o vídeo vertical enviado pelo responsável começa no toque no laço, ocupa o enquadramento completo sem repetição de abas CSS e termina na tela principal do convite. A música externa começa no mesmo gesto e o vídeo permanece sem áudio embutido. Redução de movimento e falhas usam o convite imediatamente, sem bloquear a entrada.

Privacidade: convite e prévia sem indexação; prévia pública só em desenvolvimento e deploy de preview, exigindo administrador em produção. Convite real respeita cadastro ativo, expiração e disponibilidade. Cadastro inicial em rascunho, confirmações fechadas até o responsável definir prazo e abertura.

## Referências de conceito

Conceitos gerados com Image Gen para orientar o layout, sem substituir as artes originais. Arquivos de referência em `docs/ana-carolina-design/`: abertura, principal, história e contagem, celebração e mapa, presentes, confirmação e encerramento. Os textos finais são HTML, controles nativos e imagens fornecidas pelo usuário.

O conceito de história inclui cenário junto à redoma; a implementação usa a redoma original com transparência sobre marfim. O envelope é animado com suas duas imagens existentes, sem inventar vídeo. Esses ajustes preservam o material fornecido.

## Prompts de conceito (Image Gen integrado)

Base: screenshots de interface nativa de um convite brasileiro premium de 15 anos para Ana Carolina, conto de fadas romântico inspirado em A Bela e a Fera, papel marfim `#fff9f2`, blush `#ebc8c3`, texto vinho `#72434a` e ouro antigo `#b58c48`. Cormorant Garamond, Great Vibes e controles discretos; luxo maduro, espaço livre, ornamentos delicados, sem grades genéricas de cards ou títulos promocionais inventados. Textos do briefing em português e controles implementáveis em HTML/CSS.

- `principal.png`: primeiro viewport desktop, imagem fornecida da princesa como referência, nome grande à esquerda, coroa, 15 anos, frase, data, confirmar presença; retrato em arco à direita, navegação fina e início da história abaixo.
- `abertura.png`: imagem fornecida do envelope como referência, monograma e laço preservados, fundo de cetim rosé, nome e idade acima, instrução de toque abaixo, moldura fina e partículas discretas.
- `historia-contagem.png`: redoma à esquerda, texto completo da história à direita; faixa blush abaixo com título, frase e quatro unidades de contagem em bordas douradas.
- `celebracao-mapa.png`: salão à esquerda e informações da celebração à direita, botão de agenda; abaixo, endereço e como chegar à esquerda e mapa claro à direita.
- `presentes.png`: texto e tiara à esquerda; cinco listas expansíveis à direita, roupas abertas com tamanhos G e M; sugestão de continuação para confirmação.
- `confirmacao-encerramento.png`: confirmação centrada sobre blush com coroa e botão; castelo ao pôr do sol abaixo, texto final sobre sombra vinho, assinatura e rodapé discreto.

Os conceitos servem à composição. Nenhuma dessas imagens é usada como interface rasterizada nem substitui as artes originais.
