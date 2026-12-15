# Revisão visual e origem da arte

Os conceitos e as imagens de papelaria foram produzidos pela ferramenta integrada ImageGen. Os textos e controles do site são HTML, não fazem parte das imagens. As quatro artes foram convertidas para WebP com Sharp. Não há fotografias dos noivos nem uma abertura de envelope simulada. Os envelopes são recursos da página comercial.

## Conferência em navegador

O navegador integrado estava indisponível. A inspeção foi feita no Chromium do Playwright com capturas em 1536 × 1024 (tamanho nativo do conceito da página institucional), 1024 × 768, 844 × 390, 390 × 844 e 375 × 812. A comparação visual usou view_image tanto nos conceitos quanto nas capturas da implementação. O comando npm run test:browser reproduz as capturas em test-results.

| Elemento | Comparação e ajustes |
| --- | --- |
| Cabeçalho | A marca serifada e o ramo dourado ficam à esquerda. Mantidos navegação central e acesso contornado à direita. No celular a navegação entre as três telas passa para os controles sobre a foto e os destaques. |
| Tipografia | A primeira captura mostrava duas letras quase encostadas entre as linhas. Foram ampliadas a entrelinha e a largura da segunda linha em itálico. |
| Composição | A foto de seda ocupa a largura no desktop, com o envelope e o selo à direita. No celular a imagem passa para baixo do texto, com o selo visível. O corte e as sombras variam em relação à referência gerada. |
| Paleta e controles | Conferidos verde escuro, marfim, botão de WhatsApp, botão secundário e setas. O fundo das setas ficou mais escuro para preservar a leitura sobre a seda. |
| Texto da primeira tela | Título, parágrafo, navegação e ações principais correspondem à referência. As descrições de abertura e painel na faixa inferior foram reescritas para explicar o vídeo e a lista. Os ícones são Lucide. |
| Painéis | Navegação lateral, estado selecionado e números foram conferidos em desktop. A lista do cliente usa menu recolhível e controles empilhados em celular. O teste usou dados descartáveis. |
| Casamento | Corrigida a diagonal do monograma. A capa usa peônias e data em papel marfim. Versículo, horário, local e prazo seguem o briefing, que prevalece sobre o texto ilustrativo do conceito. O seletor do grupo vem antes dos nomes. |

O conceito é uma referência de direção visual. A implementação preserva a composição e a hierarquia, com diferenças nos traços do logotipo, no desenho de ícones, nas fontes e na fotografia. A arte gerada para a capa não substitui o futuro vídeo.

## Prompts usados

### Conceitos

**Página comercial** · exec-dab4bb37-de64-41f7-95ae-927225ea92d1.png

High fidelity desktop website design screenshot 1536x1024, complete concise Brazilian homepage MTS Arts Convites for bespoke digital wedding invitations. Exquisite magazine art direction. Single seamless full bleed warm cream silk flatlay photograph under header and hero with LARGE angled deep forest green handmade paper envelope with intricate embossed gold botanical detailing, round metallic gold botanical wax seal, ivory peonies and wispy greenery, soft sun shadows, right half. Left pale empty ivory silk negative space with dark forest large fine high contrast editorial serif heading on TWO lines 'Convites digitais' and italic 'personalizados.' Below modest 2-line sans 'Uma abertura cinematográfica para o seu evento e um painel exclusivo para acompanhar cada confirmação.' Below solid deep green soft round pill WhatsApp icon 'Falar pelo WhatsApp' and nearby secondary text play circle 'Ver experiência'. Slim header slightly transparent ivory with faint bottom rule, left bespoke thin gold floral lineart logo beside dark serif 'MTS Arts' with tiny spaced CONVITES below, center 'Início' 'Experiência' 'Painel do cliente', right outline pill user icon 'Área do Cliente'. Bottom hero right small elegant two circular carousel arrows and 01 — 03 pagination. Below full-width ivory features strip three equal inline columns thin separators gold refined thin line icons feather, clapperboard and users left of short serif titles 'Design exclusivo', 'Abertura cinematográfica', 'Painel do cliente' with small sans description, minimal footer. No badges. Realistic code native UI. No extra content.

**Painéis e acesso** · exec-7593c685-9d16-4351-bc14-dff806324a4d.png

Coordinated product design sheet for MTS Arts Convites supporting views. One primary complete desktop SaaS dashboard with white sidebar, gold line flower mark and MTS Arts serif logo, Lucide icons Visão geral, Clientes, Convites, Configurações, Sair. Offwhite main area with dark forest green primary buttons, clean sans, Visão geral, simple rows of counts all zero, Próximos eventos, Confirmações recentes empty, no fake activity. Beside it mobile login Área do Cliente e-mail senha Entrar Recuperar senha over ivory silk and mobile guest list Convidados with search filters export PDF XLSX add guest. Practical code-native UI. Responsive. Restrained and elegant.

**Casamento** · exec-431217fa-0f7c-49e9-bb83-50fe85f9cf03.png

Portrait wedding digital invitation mobile design complete first cover. Full bleed textured ivory cotton paper, delicately hand painted botanical watercolor border with lush ivory peonies, olive sage leaves top left and bottom right framing generous negative space center, touches of gold. Very refined. Thin gold V & T monogram, centered large dark olive elegant fine serif Valéria then gold italic ampersand then Thiago stacked, spaced date 16 . 01 . 2027 and tiny down chevron. Code native text. No devices or photos. Also show second mobile screen alongside with matching verse, countdown, date, Restaurante Bodegon, Como chegar, Confirmar Presença and a third screen with RSVP dialog numeric stepper name and WhatsApp.

### public/atelie.webp

Extract and recreate JUST the original beautiful full bleed hero photo from this design as production photography for a web background. DELETE every single text, line, interface element, button, arrows, navigation, header, features. Extend the silky ivory fabric photograph to all edges of a wide landscape 2:1 photo. Keep gorgeous dark deep forest green rough paper envelope with intricate gold foil botanical sprigs and botanical round gold wax seal large on RIGHT half angled as in reference, center seal at x74% y55%, peony blossoms and delicate sprigs framing it on the right and bottom. Keep entire left 45% calm light ivory silk in soft sunlight, empty, very pale creamy silk, no objects or harsh shadows on left. Luxurious photorealistic, tactile shadows. NO text or UI whatsoever.

### public/cetim.webp

Create a different luxurious wedding stationery photograph in this exact composition and aspect ratio, similar silky light cream background. Keep the left 45 percent empty light fabric, all objects on right half only, same sunlight. Replace green invitation envelope by a different design envelope in wine-red handmade paper with a champagne pink silk ribbon, pale blush roses, deep red wax seal with gold botanical embossing. Editorial photorealistic luxury. No text. Wide 2:1

### public/azul.webp

Create a different luxurious wedding stationery photograph in this exact composition and aspect ratio, similar silky light cream background. Keep the left 45 percent empty light fabric, all objects on right half only, same sunlight. Replace green invitation envelope by a different design envelope in powder blue handmade paper with a delicate soft blue ribbon, white hydrangeas and blue delphinium flowers, silver wax seal. Editorial photorealistic luxury. No text. Wide 2:1

### public/convites/valeria-e-thiago/peonias.webp

Generate just ONE single tall vertical blank watercolor fine wedding stationery illustration matching the leftmost panel of this reference. 9:18 aspect. Cover entire canvas with warm ivory #F8F4E9 subtle paper grain. Refined lush delicate hand painted botanical cluster of creamy white peonies, natural sage and olive green leaves and tiny gold leaf sprigs at top left corner extending across top, matching at bottom right corner spreading across bottom. Keep center 55% vertically blank clean paper for text. No letters, no monogram, no text, no lines, no icons, no other screens, no borders, no mockup, full bleed artwork.
