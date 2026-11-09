# Alertas de vencimento — 30/10/2026

## Resultado

As nove parcelas confirmadas pelo usuário, totalizando R$ 3.536,68, foram baixadas pela API da aplicação. Uma consulta ao banco confirmou `paidAt` em todas as nove. A API retornou zero alertas antes e depois da publicação, inclusive via HTTPS.

O botão PAGO agora valida o conteúdo da resposta, identifica redirecionamento por sessão expirada, limita a espera a 20 segundos e apresenta erros junto ao botão. O tipo do botão foi definido explicitamente para evitar submissão de formulário. A conciliação existente foi preservada: o ensaio com dados reais detectou regressão na proposta de alterá-la, e essa proposta foi removida antes da publicação.

## Publicação verificada

| Item | Resultado |
| --- | --- |
| URL | https://financaszen.com.br |
| Release ativa | `/var/www/financaszen-release-20261030-alerts` |
| Release anterior preservada | `/var/www/financaszen-release-20261030-family` |
| Build ID | `WTay9CuwjoxFUIkgKA1qD` |
| Código alterado | Somente `src/components/alerts/due-date-alerts.tsx` |
| SHA-256 do componente | `0f10d41c243a853edacbb25e78d9b887f9556871ff63e0c725ee58dcdbac7e12` |
| Referência base | `287d1a68707f072ed2c59e462bbb3b13d74247b5` mais a versão de famílias já publicada |
| Build | Linux x86-64, Next.js 16.1.6, webpack, TypeScript aprovado em processo separado |
| Arquivos estáticos anteriores | 471 preservados e comparados por SHA-256 |
| Banco | Sem migração; somente as nove baixas expressamente autorizadas |
| Processo | Somente `financaszen` reiniciado no PM2, porta 3005 |

A ativação trocou atomicamente o link `/var/www/financaszen`, com retorno automático da aplicação em caso de falha nos testes. A execução terminou com sucesso. A versão anterior permanece disponível para retorno compatível com o mesmo banco; não restaurar o banco para desfazer apenas uma alteração de interface.

## Validação

- 29 testes gerais aprovados na versão final, localmente e no servidor.
- Na cópia isolada do banco: confirmação persistida, alerta removido, total reduzido de oito para sete e repetição preservando a data do primeiro pagamento.
- A nova release foi testada com o banco real em porta local alternativa, sem gravações: zero alertas, parcelas pagas excluídas, dez consultas de páginas/APIs e 34 arquivos estáticos aprovados.
- A validação foi repetida após a ativação em `localhost:3005` e em HTTPS, exigindo zero alertas.
- O PID do PM2 foi conferido com o diretório da nova release; o estado do PM2 foi salvo e o timer de monitoramento permanece ativo.
- Após a publicação, a VPS tinha 3,9 GB de memória disponível.

## Evidências e preparação

Arquivos restritos em `/root/financaszen-backups/deploy-20261030-alerts/`:

- `nine-payments-before.json` e `nine-payments-confirmed.json`: estado anterior e confirmação das nove parcelas. IDs, descrições, datas e valores foram conferidos antes da baixa.
- `database.dump`: backup consistente anterior às baixas, restaurado no banco isolado `fz_alerts_check_20261030`; SHA-256 `36b94b59fc35c32c595fcd9a0d5c90d2941e4b8aa09a1f6463f91fc100aebd13`.
- `final-build.log`, `clone-verification.log`, `canary-verification.log`, `activated-verification.log`, `https-verification.log`, `source-hashes.txt` e `deployment-verified.json`.
- `run.cjs`, `verify.cjs` e `activate.py`: execução e validação; o teste de gravação exige explicitamente o banco isolado e a porta local 3062.

Durante a primeira preparação, a VPS deixou de responder e foi reiniciada pelo usuário. A compilação final foi executada por serviço transitório com limites de 3,2 GB de memória e um núcleo de CPU; terminou com sucesso, pico de 2,7 GB e duração de 2min42s. Os serviços auxiliares de teste foram encerrados antes da ativação.

A revisão automática bloqueou inicialmente um teste de baixa real. A confirmação específica das nove parcelas foi recebida antes da execução autorizada. Nenhuma senha foi registrada no repositório.
