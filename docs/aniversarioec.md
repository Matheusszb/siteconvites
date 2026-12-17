# Três Brindes à Beira-Mar

A [prévia local](http://127.0.0.1:3000/previa/eremilson-e-carlos) usa o briefing. Ela permite revisar o formulário e baixar uma amostra sem validade, sem gravar no banco nem abrir o WhatsApp. Pelo painel, a prévia privada de `/c/eremilson-e-carlos?preview=1` exige administrador e usa o cadastro real.

A migração `20261216201419_beach_birthday.sql` cria o rascunho privado, oculto no catálogo. A publicação do evento usa o status ativo e a do modelo usa `invitation_models.visible`. A demonstração em `/modelos` mantém os cinco vídeos, o monograma e o fluxo do convite. Os nomes Elisa e Caio, os retratos gerados, as datas e o endereço de exemplo são independentes do cadastro. O mapa indica a Praia do Forte. A confirmação usa um grupo fictício e só gera um ingresso sem validade no navegador. O catálogo e os links compartilhados usam `modelHosts` e o mesmo identificador de modelo. O limite inicial do convite real é o padrão de 20 pessoas por grupo. O prazo inicial coincide com o início do evento. A região “Porto das Dunas, Aquiraz, Ceará” mantém a navegação oculta. O endereço completo do evento é cadastrado no painel. O ponto do Apple Maps em `app/c/eremilson-e-carlos/location.ts` alimenta o mapa integrado, os links de navegação e o calendário. Se o endereço mudar, atualize também o ponto. Enquanto houver divergência, as rotas passam a usar a busca pelo endereço atualizado. Os responsáveis precisam estar cadastrados e vinculados em **Admin → Convites → Gerenciar**.

## Mídia

Para gerar novamente a abertura, coloque os cinco originais numerados de `1.mp4` a `5.mp4` em `convites/aniversarioec/entrada`. Execute `node scripts/entrada-aniversarioec.mjs` com FFmpeg no PATH ou indique o executável em `FFMPEG`. O script gera os vídeos H.264 em 9:16, imagens WebP e dois efeitos sonoros. Reinicie o servidor ou refaça o build para atualizar o catálogo. Os arquivos prontos já estão em `public/convites/eremilson-e-carlos`.

O quarto vídeo termina após 68 quadros. O primeiro contato acontece no quadro 27 a 24 fps. A abertura sincroniza o brilho e o som extraído desse vídeo pelo tempo de reprodução. O quinto vídeo usa somente o som do brilho final. Ao trocar os originais, revise os cortes em `scripts/entrada-aniversarioec.mjs` e o valor de `contactSeconds` em `app/c/eremilson-e-carlos/presentation.ts`.

Os nove PNGs e os três retratos foram otimizados em WebP. A praia e a piscina ilustrativas, a trilha instrumental com ondas e o efeito de cristal foram produzidos para a prévia. O link do Airbnb dá acesso às imagens da propriedade enquanto não há galeria local.

Para incorporar as mídias originais, use os seguintes nomes em `convites/aniversarioec`. Execute `node scripts/aniversarioec.mjs` na raiz e reinicie o servidor ou refaça o build. O importador aceita fotos JPG, JPEG, PNG, WebP e AVIF, corrige a orientação, remove metadados e mantém as proporções. Só os arquivos da lista são importados. A pasta pública é acessível por URL, inclusive com o evento em rascunho.

- As fotos `eremilson.jpeg`, `carlos.jpeg` e `juntos.jpeg` aparecem apenas nos respectivos brindes.
- `casa-01.jpg`, `casa-02.jpg` e seguintes compõem a galeria da propriedade.
- `cena-01.png` até `cena-06.png` fornecem as imagens estáticas. O quarto quadro deve mostrar as taças separadas.
- `01-praia.mp4`, `02-chegada-casa.mp4`, `03-piscina-tacas.mp4`, `04-brinde.mp4` e `05-revelacao.mp4` devem estar prontos para a web, preferencialmente H.264, AAC, faststart. A reprodução avança ao final real de cada arquivo. O importador copia os vídeos sem recodificar.
- `musica.mp3` opcional substitui a trilha. Os vídeos rodam sem áudio embutido. As mídias aprovadas para o modelo ficam em `public/modelos/brindes/`. Preserve a separação dos retratos e das mídias do evento ao atualizar essa pasta.

A gravação pública passa pela proteção da plataforma e pela função `record_beach_group`, restrita ao servidor. O link de WhatsApp só é montado após a gravação. O convidado decide se quer enviar a mensagem. Os dados privados ficam na lista do evento, com os filtros e exportações existentes e o novo CSV.
