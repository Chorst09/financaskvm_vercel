# Publicação em produção por SSH

Destino atual: `root@209.50.241.25`, porta `22`. Aplicação: `/var/www/financaszen`. Processo PM2: `financaszen`, porta `3005`. URL: https://financaszen.com.br.

Não usar Vercel para esta instalação. Os scripts antigos e o workflow `deploy-kvm.yml` referem-se a instalações anteriores e não são o procedimento atual. Credenciais devem permanecer fora do repositório.

## Verificação e publicação

1. Executar `npm test`, `npm run typecheck` e `npm run build`. O build deve validar TypeScript.
2. Conferir diferenças entre o código do servidor e o repositório, preservando correções já publicadas. Registrar o commit a publicar.
3. Criar um diretório de release separado em `/var/www`, transferir somente os arquivos necessários ao runtime e verificar os hashes. Não incluir `.env*`, exports financeiros nem `backup-recovery-*` no pacote local.
4. Copiar as configurações de ambiente do servidor para a release com permissões restritas. Preservar também arquivos públicos e uploads existentes. Instalar dependências com `npm ci --legacy-peer-deps` dentro da release.
5. Fazer o build no Linux e executar um smoke test em porta local alternativa antes da troca. Preservar os chunks estáticos anteriores para clientes com abas abertas.
6. Para alterações de banco, fazer backup antes. Aplicar somente as migrations revisadas e necessárias, sem `db push` ou reset automático. A migration Pluggy deste conjunto é aditiva: cria `pluggy_items`, três colunas opcionais em `transactions` e seus índices.
7. Manter a instalação anterior como backup, ativar a release no caminho estável `/var/www/financaszen` e reiniciar somente o processo PM2 `financaszen`.
8. Validar login, CSRF, APIs e páginas autenticadas, chunks JavaScript e o proxy HTTPS. Se falhar, restaurar o caminho anterior e reiniciar o mesmo processo.

## Previsões

A página inclui projeção de seis meses, distribuição por cartão e despesas por categoria. Os valores seguem o mês de competência, sem deslocamento pelo fuso horário. Cartões com categorias personalizadas entram na distribuição; despesas de cartão já estão incluídas no total de despesas. O botão Atualizar consulta o banco e o formulário só mostra sucesso após a persistência.

## Open Finance / Pluggy

A integração necessita de `PLUGGY_CLIENT_ID` e `PLUGGY_CLIENT_SECRET` no ambiente do servidor. `PLUGGY_WEBHOOK_URL` é opcional e deve usar HTTPS, apontando para `/api/pluggy/webhook`. Nenhuma chave é enviada ao navegador. A associação de um item é validada com a Pluggy antes de gravar; webhooks usam o vínculo já armazenado e só importam contas dessa conexão. Os testes automatizados usam mocks e não conectam bancos reais.
