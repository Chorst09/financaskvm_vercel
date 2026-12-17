# Publicação em produção por SSH

Destino atual: `root@209.50.241.25`, porta `22`. Aplicação: `/var/www/financaszen`. Processo PM2: `financaszen`, porta `3005`. URL: https://financaszen.chorstconsult.com.br/.

Esta é a única hospedagem do projeto. Os scripts antigos e o workflow `deploy-kvm.yml` referem-se a instalações anteriores e não são o procedimento atual. Credenciais devem permanecer fora do repositório.

## Verificação e publicação

1. Executar `npm test`, `npm run typecheck` e `npm run build`. O build deve validar TypeScript.
2. Conferir diferenças entre o código do servidor e o repositório, preservando correções já publicadas. Registrar o commit a publicar.
3. Criar um diretório de release separado em `/var/www`, transferir somente os arquivos necessários ao runtime e verificar os hashes. Não incluir `.env*`, exports financeiros nem `backup-recovery-*` no pacote local.
4. Copiar as configurações de ambiente do servidor para a release com permissões restritas. Preservar também arquivos públicos e uploads existentes. Instalar dependências com `npm ci --legacy-peer-deps` dentro da release.
5. Fazer o build no Linux e executar um smoke test em porta local alternativa antes da troca. Preservar os chunks estáticos anteriores para clientes com abas abertas.
6. Para alterações de banco, gerar um backup consistente, restaurá-lo em um banco descartável e comparar os dados por contagem e hash. Guardar cópia fora do servidor e conferir seus hashes. Antes da migração, ativar a manutenção no proxy, pausar `financaszen-watchdog.timer` e `financaszen-watchdog.service`, parar somente `financaszen` no PM2 e confirmar que não restam conexões ao banco. O watchdog reinicia processos parados; ele precisa permanecer pausado durante a janela. Gerar e validar um novo backup final com as gravações paradas. Aplicar somente as migrations revisadas e necessárias, sem `db push` ou reset automático, preferindo uma transação que confira a preservação dos dados antes do commit. Migrações históricas parcialmente aplicadas exigem revisão específica, nunca baseline automático de todas as pendências.
7. Manter a instalação anterior como backup, testar a nova release com o banco real em porta local alternativa enquanto a manutenção estiver ativa, ativar a release no caminho estável `/var/www/financaszen` por troca atômica do link e reiniciar somente o processo PM2 `financaszen`.
8. Validar login, CSRF, APIs e páginas autenticadas, chunks JavaScript e o proxy HTTPS. Se falhar, restaurar o caminho anterior e reiniciar o mesmo processo.

Reativar `financaszen-watchdog.timer` após os testes, salvar o estado do PM2 e conferir o resultado do watchdog. Manter o modo de manutenção até concluir a validação local da versão ativada. Uma recuperação completa de banco após reabrir o site precisa preservar e reconciliar as gravações posteriores ao backup.

O deploy de famílias de 30/10/2026 e os caminhos de recuperação estão registrados em `README/DEPLOY_FAMILIAS_20261030.md`.

## Previsões

A página inclui projeção de seis meses, distribuição por cartão e despesas por categoria. Os valores seguem o mês de competência, sem deslocamento pelo fuso horário. Cartões com categorias personalizadas entram na distribuição; despesas de cartão já estão incluídas no total de despesas. O botão Atualizar consulta o banco e o formulário só mostra sucesso após a persistência.

## Open Finance / Pluggy

A integração necessita de `PLUGGY_CLIENT_ID` e `PLUGGY_CLIENT_SECRET` no ambiente do servidor. `PLUGGY_WEBHOOK_URL` é opcional e deve usar HTTPS, apontando para `/api/pluggy/webhook`. Nenhuma chave é enviada ao navegador. A associação de um item é validada com a Pluggy antes de gravar; webhooks usam o vínculo já armazenado e só importam contas dessa conexão. Os testes automatizados usam mocks e não conectam bancos reais.

## Tarefas agendadas (cron)

A verificação diária de licenças roda pelo crontab do servidor, chamando a rota protegida por `CRON_SECRET` (mesmo valor do `.env` da aplicação):

```cron
0 12 * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" http://127.0.0.1:3005/api/cron/check-licenses >/dev/null
```
