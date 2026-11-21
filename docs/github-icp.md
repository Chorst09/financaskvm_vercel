# GitHub e deploy no ICP

Repositorio oficial escolhido pelo proprietario: https://github.com/Chorst09/financaskvm_vercel
Branch utilizada: `main`. O remoto local correspondente chama-se `financaskvm_vercel`; `origin` atualmente aponta para outro repositorio. Sempre indicar o remoto explicitamente.

## Estado em 21/11/2026

A VPS recebeu o codigo por ZIP, sem sincronizacao Git ou deploy automatico. O usuario confirmou restauracao do backup, login MASTER e HTTPS. O container ativo chama-se `financaszen`, usa a rede `icontainer-network`, porta interna 3000 e publicacao `127.0.0.1:3005`. O Nginx do ICP usa rede host e encaminha o dominio para essa porta.

Configuracao privada da aplicacao: `/opt/financaszen-config/app.env`. Banco: PostgreSQL 17, container `postgresql_17`, base `financaszen`. Nao copiar credenciais para o GitHub. A aplicacao precisa de `NEXTAUTH_SECRET` no ambiente ao criar o container; `docker restart` nao carrega alteracoes de env-file.

## Commit e push no Mac

Revisar os arquivos alterados com `git status` e `git diff`. Selecionar apenas codigo/configuracoes sem segredos com `git add CAMINHOS_REVISADOS`, depois:

```sh
git diff --cached --stat
git commit -m "Preparar deploy Docker no ICP e restauracao de backup"
git push financaskvm_vercel main
```

Antes do primeiro push, revisar os arquivos sensiveis ja rastreados: ambientes reais, exports financeiros e `public/Backup`. `.gitignore` nao os remove do indice nem do historico. Nao usar `git add .` como atalho. Nao forcar push para resolver divergencias. Commit e push publicam somente o codigo. O deploy na VPS continua sendo uma etapa separada, executada pelo procedimento abaixo.

## Deploy manual na VPS

Depois da limpeza e do push, obter um checkout do repositorio oficial em uma pasta nova na VPS (diferente da pasta recebida por ZIP). Para repositorio privado, configurar acesso de leitura por chave de deploy; nunca incluir token em URL ou comando compartilhado. Atualizar por `git pull --ff-only`, conferir a revisao e executar da raiz desse checkout:

```sh
git remote -v
git status --short
git rev-parse HEAD
bash tools/deploy-icp.sh "$(git rev-parse --short=12 HEAD)"
```

Executar com arvore limpa e sem outro deploy simultaneo. A tag deve ser unica; uma repeticao da mesma revisao pode usar um sufixo de tentativa. O script constroi antes de parar a versao atual, testa autenticacao numa instancia temporaria sem porta publica e troca somente o container web. Conserva o container anterior e tenta retorno se o novo nao passar na verificacao. Existe uma breve interrupcao durante a troca de porta. Ao final, verificar login, dashboard e dados reais. As verificacoes automaticas nao comprovam todos os fluxos de negocio ou a compatibilidade de uma alteracao de schema.

Nao executar bootstrap, seed ou restauracao do JSON a cada deploy. Alteracoes de banco exigem backup e revisao propria antes da publicacao; o script nao migra nem restaura o banco. Uma volta ao container anterior nao desfaz mudancas no banco.

Os workflows antigos em `.github/workflows/deploy.yml` e `deploy-kvm.yml` ainda usam caminhos/PM2 de outra instalacao. Nao executa-los para publicar no ICP. Nenhum workflow automatico de publicacao Docker foi habilitado nesta preparacao.

## Atualizacao com uma linha

O script `tools/update-icp.sh` cria ou atualiza `/opt/financaszen-github`, verifica remoto/branch/arvore limpa, bloqueia deploys simultaneos e chama o deploy Docker existente. Requer Git, Docker, curl e flock instalados, alem da configuracao privada e da imagem administrativa ja usadas nesta VPS.

O acesso anonimo ao endpoint raw do repositorio retornou 404. Usar Git autenticado na VPS; nao colocar tokens na URL nem em comandos compartilhados. O comando abaixo busca o script da branch main do repositorio oficial e o executa. O script foi verificado sintaticamente; o deploy completo depende do ambiente da VPS.

Em Server -> Terminal do ICP:

```sh
bash -c 'set -e; p=/opt/financaszen-github; r=https://github.com/Chorst09/financaskvm_vercel.git; if [ ! -e "$p" ]; then git clone --branch main --single-branch "$r" "$p"; fi; test "$(git -C "$p" remote get-url origin)" = "$r"; git -C "$p" fetch origin main; git -C "$p" show FETCH_HEAD:tools/update-icp.sh > /opt/financaszen-update.sh; bash /opt/financaszen-update.sh'
```

Publica a versao atual de main, sem alterar o banco. Se a autenticacao Git falhar, configurar uma chave de deploy com acesso de leitura ao repositorio e repetir o comando.
