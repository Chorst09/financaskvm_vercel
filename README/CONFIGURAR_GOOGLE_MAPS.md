# 🗺️ Configurar Google Maps API

## Problema
O simulador de viagem precisa da API do Google Maps para calcular rotas, distâncias e pedágios automaticamente.

## Solução: Configurar Google Maps API

### 1. Acessar Google Cloud Console
- Acesse: https://console.cloud.google.com/
- Faça login com sua conta Google

### 2. Criar/Selecionar Projeto
- Crie um novo projeto ou selecione um existente
- Anote o nome do projeto

### 3. Ativar APIs Necessárias
Vá em "APIs e Serviços" > "Biblioteca" e ative:
- **Maps JavaScript API** (para exibir mapas)
- **Directions API** (para calcular rotas)
- **Places API** (para busca de endereços)

### 4. Criar Chave de API
1. Vá em "APIs e Serviços" > "Credenciais"
2. Clique em "Criar Credenciais" > "Chave de API"
3. Copie a chave gerada

### 5. Configurar Restrições (Recomendado)
1. Clique na chave criada
2. Em "Restrições de aplicativo":
   - Selecione "Referenciadores HTTP (sites)"
   - Adicione: `localhost:3003/*` e seu domínio de produção
3. Em "Restrições de API":
   - Selecione "Restringir chave"
   - Marque: Maps JavaScript API, Directions API, Places API

### 6. Adicionar no Projeto
Edite o arquivo `.env.local` e adicione:
```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua_chave_aqui
```

### 7. Reiniciar Servidor
```bash
npm run dev
```

## Custos
- Google oferece $200 de crédito gratuito por mês
- Uso típico do simulador fica dentro do limite gratuito
- Monitore o uso no console

## Alternativa Sem API
Se não quiser configurar a API, você pode:
1. Usar calculadoras online para obter a distância
2. Inserir manualmente a distância em km
3. O sistema calculará combustível baseado no consumo do veículo

## Verificação
Após configurar, o simulador deve:
- ✅ Carregar o mapa
- ✅ Permitir busca de endereços
- ✅ Calcular rotas automaticamente
- ✅ Mostrar pedágios na rota

## Troubleshooting

### Erro: "This page can't load Google Maps correctly"
- Verifique se a chave está correta no `.env.local`
- Confirme que as APIs estão ativadas
- Verifique as restrições de domínio

### Erro: "API key not valid"
- Confirme que copiou a chave completa
- Verifique se não há espaços extras
- Teste a chave em uma nova aba incógnita

### Mapa não carrega
- Verifique o console do navegador para erros
- Confirme que reiniciou o servidor após adicionar a chave
- Teste em modo incógnito para evitar cache