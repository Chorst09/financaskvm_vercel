# Cadastro e vencimento do teste gratuito

O cadastro consulta `/api/public/plans`, excluindo a oferta antiga Teste de R$ 1,00. A opção virtual `trial` (7 Dias Grátis) permanece disponível.

`provisionFamily` registra o vencimento em `trialEndsAt` e `families.planExpiresAt`, com prazo de 7 × 24 horas. `getFamilyContext` chama `assertFamilyAccess` a cada consulta aos dados financeiros e nega o acesso quando `planExpiresAt <= now`. Não depende de cron nem da renovação do JWT. A verificação legada em `/api/user/check-access` também nega trials vencidos.

`ProtectedRoute` verifica o acesso ao abrir a aplicação, a cada minuto, ao retornar o foco e no vencimento informado pela API. O servidor confirma o vencimento antes do redirecionamento para `/license-expired`. Falhas de verificação não liberam a área protegida.

Teste de regressão em `src/lib/tenancy/policy.test.ts`: permite acesso um milissegundo antes do prazo, nega no instante exato e depois dele; permite acesso com plano pago válido.

Release publicada e validada por HTTPS: `/var/www/financaszen-release-20261030-trial-expiry`. Release anterior preservada: `/var/www/financaszen-release-20261030-remove-teste`. Sem migração de banco. Os 34 testes passaram e o build com validação TypeScript foi concluído. Cadastro, lista de planos, chunks JavaScript, login e CSRF verificados antes e depois da ativação. Chunks anteriores preservados.
