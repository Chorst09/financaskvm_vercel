# Debug - Erro 500 no Netlify

## Correções Aplicadas

### 1. Middleware Adicionado
- ✅ Criado `src/middleware.ts`
- Adiciona headers CORS
- Logs de debug

### 2. Health Check Endpoint
- ✅ Criado `/api/health`
- Verifica status da API
- Mostra variáveis de ambiente configuradas

### 3. Melhor Tratamento de Erros
- ✅ Logs detalhados em `/api/price-search/web`
- Mensagens de erro mais claras
- Validação de JSON

### 4. Configuração do Netlify
- ✅ Atualizado `netlify.toml`
- Configurado external_node_modules para Prisma
- Incluídos arquivos necessários do Prisma

## Como Verificar

### 1. Testar Health Check
Acesse: `https://seu-site.netlify.app/api/health`

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "env": {
    "nodeEnv": "production",
    "netlify": true,
    "hasOpenAI": true,
    "hasGoogleMaps": true
  }
}
```

### 2. Verificar Logs do Netlify
1. Acesse https://app.netlify.com
2. Selecione seu site
3. Vá em "Functions"
4. Clique em uma função
5. Veja os logs

### 3. Testar Pesquisa de Preços
```bash
curl -X POST https://seu-site.netlify.app/api/price-search/web \
  -H "Content-Type: application/json" \
  -d '{
    "productName": "Cimento",
    "state": "SP",
    "city": "São Paulo"
  }'
```

## Possíveis Causas do Erro 500

### 1. Prisma Não Inicializado
**Sintoma**: Erro ao acessar qualquer rota

**Solução**:
- Configurar `DATABASE_URL` no Netlify
- Ou usar URL dummy: `postgresql://dummy:dummy@localhost:5432/dummy`

### 2. Variáveis de Ambiente Faltando
**Sintoma**: Erro em rotas específicas

**Solução**:
- Verificar `/api/health` para ver quais variáveis estão configuradas
- Adicionar variáveis faltantes no painel do Netlify

### 3. Timeout de Função
**Sintoma**: Erro após 10 segundos

**Solução**:
- Aumentar timeout no `netlify.toml`:
```toml
[functions]
  timeout = 30
```

### 4. Memória Insuficiente
**Sintoma**: Erro aleatório em funções

**Solução**:
- Otimizar código
- Reduzir dependências
- Usar plano pago do Netlify

## Logs Esperados

### Pesquisa Web (Sucesso)
```
[Web Search] Recebendo requisição...
[Web Search] Pesquisando produtos: Cimento
[Web Search] Encontrados 2 produtos
```

### Pesquisa Web (Erro)
```
[Web Search] Recebendo requisição...
[Web Search] Erro ao parsear JSON: SyntaxError: Unexpected token
```

### Pesquisa IA (Sucesso)
```
[AI Search] Gerando insights para: Cimento
[AI Search] Chave OpenAI disponível: true
[AI Search] Gerando insights com OpenAI...
[OpenAI] Status da resposta: 200
[AI Search] Insights gerados com sucesso
```

### Pesquisa IA (Fallback)
```
[AI Search] Gerando insights para: Cimento
[AI Search] Chave OpenAI disponível: false
[AI Search] Chave OpenAI não configurada, usando fallback local
```

## Checklist de Debug

- [ ] Health check retorna status "ok"
- [ ] Variáveis de ambiente configuradas
- [ ] Logs do Netlify sem erros
- [ ] Pesquisa web funciona
- [ ] Pesquisa IA funciona (ou fallback)
- [ ] Frontend carrega sem erros

## Próximos Passos

### Se Health Check Falhar
1. Verificar logs do Netlify
2. Verificar se o build foi bem-sucedido
3. Verificar se as funções foram criadas

### Se Health Check Funcionar mas Pesquisa Falhar
1. Verificar logs da função específica
2. Testar com cURL
3. Verificar console do navegador (F12)

### Se Tudo Funcionar Localmente mas Não no Netlify
1. Verificar diferenças de ambiente
2. Verificar variáveis de ambiente
3. Verificar versão do Node.js
4. Verificar dependências

## Comandos Úteis

### Testar Localmente
```bash
npm run dev
```

### Build Local
```bash
npm run build
```

### Limpar Cache
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Ver Logs do Netlify (CLI)
```bash
netlify logs:function price-search-web
```

## Suporte

Se o problema persistir:

1. **Logs do Netlify**: Copie os logs completos
2. **Health Check**: Compartilhe a resposta
3. **Console do Navegador**: Compartilhe os erros (F12)
4. **GitHub Issues**: Abra um issue com os detalhes
