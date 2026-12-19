# Aniversário de Moisés Alves

Prévia local: `http://127.0.0.1:3000/previa/aniversariomoises` (`npm run dev`).
Rota do convite: `/c/aniversariomoises`.

Os originais estão nesta pasta. O site utiliza as cópias WebP e o vídeo de aproximadamente 10 segundos em `public/convites/aniversariomoises`. Os dois vídeos fornecidos foram unidos com uma dissolvência curta na ordem: portas abrindo → câmera entrando. O primeiro quadro serve como pôster da abertura; o último permanece como fundo da primeira tela, no mesmo enquadramento. Para importar novamente: `node scripts/import-moises.cjs` (FFmpeg disponível pela variável `FFMPEG` ou no caminho local indicado no script).

Edite `config.ts` para alterar nome, idade, data, local, WhatsApp, horário, endereço, mapa e música. Na página pública e na prévia do administrador, data, horário, local, endereço e prazo vêm do evento salvo no painel. A configuração local é usada quando o banco não está disponível na prévia de desenvolvimento. Um endereço repetido igual ao nome do local não gera um mapa impreciso. A música enviada pelo usuário foi extraída do vídeo de WhatsApp para `public/convites/aniversariomoises/musica.mp3`. Começa apenas após interação e pode ser pausada e retomada durante e após a abertura.

A página inclui mensagem pessoal, detalhes do encontro, contagem regressiva, arquivo de calendário, orientações para confirmar presença, dúvidas e contato. O calendário usa o horário de Brasília e não inventa uma duração para a festa.

## Publicação e confirmações

O convite reutiliza a gravação, validação, proteção contra robôs e painel existentes. Não foi criado um evento com horário fictício no banco.

O convite aparece em **Admin → Convites**, mesmo antes do cadastro do evento. Use **Ver convite** para acessar a prévia privada e **Preparar cadastro** para abrir o formulário com nome, local, slug e WhatsApp preenchidos. Quando houver um evento salvo, a mesma entrada oferece **Gerenciar** e **Confirmações**, sem duplicar a listagem.

Quando o horário e o prazo de confirmação forem definidos, cadastre o evento no painel administrativo existente usando o slug **aniversariomoises**, nome **Moisés Alves**, data **13/02/2027**, local **Associação – Bairro Penha** e WhatsApp **(35) 99855-3654**. Configure o endereço real e os organizadores autorizados. Confira o limite por grupo, o prazo, o status ativo e a opção de receber confirmações. Mantenha os dados do evento e `config.ts` consistentes.

Use as variáveis Supabase e a verificação contra robôs já descritas no `.env.example`/README do projeto. A prévia aceita o preenchimento e valida os campos, mas informa que nenhuma confirmação foi enviada. A rota pública só fica disponível com o evento ativo e o banco configurado. Falhas de gravação nunca exibem sucesso.

As confirmações ficam vinculadas ao ID e ao slug deste evento. O painel `/painel` mantém o controle de acesso por evento, busca, totais, exclusão com confirmação e exportação PDF. Após uma gravação válida, o convidado pode escolher enviar a mensagem ao WhatsApp de Moisés.
