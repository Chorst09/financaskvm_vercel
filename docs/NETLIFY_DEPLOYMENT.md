# Deploy no Netlify - Guia Completo

## Problema: "Server error" no Netlify

### Causas Comuns:

1. **Variáveis de ambiente não configuradas**
2. **Conflito de rotas de API**
3. **Configuração incorreta do Next.js**
4. **Build falhando**

## Solução Implementada

### 1. Removido Conflito de Rotas
- ✅ Deletado `src/app/api/price-search/route.ts` (antigo)
- ✅ Mantidos endpoints separados:
  - `src/app/api/price-search/web/route.ts`
  - `src/app/api/price-search/ai-insights/route.ts`

### 2. Ajustada Configuração do Next.js
- ✅ Removido `output: 'standalone'` que causava problemas no Netlify
- ✅ Mantido `images.unoptimized: true` para Netlify

### 3. Criado `.env.production`
- ✅ Template para variáveis de ambiente de produção

## Configuração no Painel do Netlify

### Passo 1: Acessar Configurações
1. Acesse https://app.netlify.com
2. Selecione seu site
3. Vá em "Site settings" > "Environment variables"

### Passo 2: Adicionar Variáveis de Ambiente

#### Obrigatórias:
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua-chave-aqui
```

#### Opcionais (para funcionalidades específicas):
```
# Google OAuth (para backup no Google Drive)
NEXT_PUBLIC_GOOGLE_API_KEY=sua-chave-aqui
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=seu-client-id-aqui
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id-aqui

# OpenAI (para pesquisa de preços com IA)
OPENAI_API_KEY=sk-proj-sua-chave-aqui

# Mercado Livre (futuro)
MERCADO_LIVRE_API_KEY=sua-chave-aqui
```

### Passo 3: Trigger Deploy
1. Vá em "Deploys"
2. Clique em "Trigger deploy" > "Clear cache and deploy site"

## Verificação de Build

### Logs do Netlify

Procure por erros nos logs:

```bash
# Build bem-sucedido:
✓ Compiled successfully
✓ Generating static pages
✓ Finalizing page optimization

# Erro comum:
Error: Cannot find module '@/lib/types'
```

### Comandos de Build

O Netlify usa:
```bash
prisma generate && DATABASE_URL='postgresql://dummy:dummy@localhost:5432/dummy' npm run build
```

## Troubleshooting

### Erro: "Module not found"
**Causa**: Imports incorretos ou arquivos faltando

**Solução**:
1. Verifique se todos os arquivos existem
2. Verifique os imports (case-sensitive)
3. Limpe o cache: `npm run clean` e `npm install`

### Erro: "Server error" em produção
**Causa**: Variáveis de ambiente não configuradas

**Solução**:
1. Configure todas as variáveis no painel do Netlify
2. Trigger novo deploy
3. Verifique os logs

### Erro: "Function timeout"
**Causa**: Função serverless demorando muito

**Solução**:
1. Otimize as funções de API
2. Adicione timeout no `netlify.toml`:
```toml
[functions]
  node_bundler = "esbuild"
  timeout = 30
```

### Erro: "Build failed"
**Causa**: Erro de compilação

**Solução**:
1. Teste localmente: `npm run build`
2. Verifique os logs do Netlify
3. Corrija os erros de TypeScript/ESLint

## Configuração Atual

### netlify.toml
```toml
[build]
  command = "prisma generate && DATABASE_URL='postgresql://dummy:dummy@localhost:5432/dummy' npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "20"
  NPM_FLAGS = "--legacy-peer-deps"
  NETLIFY = "true"
  NEXT_TELEMETRY_DISABLED = "1"
  SKIP_ENV_VALIDATION = "true"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[functions]
  node_bundler = "esbuild"
```

### next.config.ts
```typescript
{
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: process.env.NETLIFY === 'true',
  },
}
```

## Verificação Pós-Deploy

### 1. Verificar Homepage
- Acesse: https://seu-site.netlify.app
- Deve carregar sem erros

### 2. Verificar Pesquisa de Preços
- Acesse: https://seu-site.netlify.app/renovations/[id]/price-search
- Digite "Cimento"
- Clique em "Pesquisar Preços"
- Deve retornar resultados

### 3. Verificar Logs
- Painel do Netlify > Functions
- Verifique se as funções estão sendo executadas

## Monitoramento

### Métricas Importantes
- Build time: < 5 minutos
- Function execution: < 10 segundos
- Error rate: < 1%

### Alertas
Configure alertas no Netlify para:
- Build failures
- Function errors
- High error rate

## Suporte

Se o problema persistir:

1. **Logs do Netlify**: Verifique os logs detalhados
2. **Suporte Netlify**: https://answers.netlify.com
3. **GitHub Issues**: Abra um issue no repositório

## Checklist de Deploy

- [ ] Variáveis de ambiente configuradas
- [ ] Build local funciona (`npm run build`)
- [ ] Conflitos de rotas resolvidos
- [ ] Cache limpo no Netlify
- [ ] Deploy triggered
- [ ] Homepage carrega
- [ ] Pesquisa de preços funciona
- [ ] Logs sem erros
