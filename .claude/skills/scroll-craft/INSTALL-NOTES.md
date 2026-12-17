# Scrollcraft neste projeto

Origem: https://github.com/nateherkai/scroll-craft (MIT), commit 75d81f74e83692add18cd7a8a8e078b8a887a579, skill v0.3.1.

- Claude Code: `.claude/skills/scroll-craft` (skill de projeto, carregada automaticamente).
- Codex/outros agentes: `.agents/skills/scroll-craft` (link simbólico para a mesma pasta).
- Workspace de builds e registro de fingerprints: `scrollcraft/` na raiz do repositório.

Primeira execução:

```bash
node .claude/skills/scroll-craft/scripts/doctor.mjs
node .claude/skills/scroll-craft/scripts/workspace.mjs --ensure
```

`playwright-core` só é necessário para a etapa de verificação e deve ser instalado dentro da pasta do build, não no package.json do app. `KIE_AI_API_KEY` é opcional (só para gerar imagens) e nunca deve ser commitada.
