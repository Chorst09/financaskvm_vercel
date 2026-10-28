# Instruções do projeto

Leia `/Users/carloshorst/.codex/RTK.md`.

## Deploy

- A hospedagem atual é o servidor SSH `root@209.50.241.25`, porta `22`. Não usar Vercel; referências antigas no repositório estão desatualizadas.
- Aplicação: `/var/www/financaszen`, um link simbólico para a versão ativa.
- Processo PM2: `financaszen`; Next.js na porta `3005`.
- Preparar e compilar uma nova versão antes de trocar o link da aplicação e reiniciar o processo. Preservar a versão anterior para retorno.
- Não registrar senhas no repositório.
