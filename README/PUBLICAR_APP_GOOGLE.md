# Como Publicar o App no Google Cloud Console

## Problema
O Google mostra o aviso "O Google não verificou este app" porque o aplicativo está em modo de teste.

## Solução Rápida (Para Você Usar)
1. Na tela de erro, clique em **"Avançado"**
2. Clique em **"Ir para financas-neon.vercel.app (não seguro)"**
3. Autorize o aplicativo
4. ✅ Pronto! Você poderá usar normalmente

## Solução Permanente (Para Todos os Usuários)

### Passo 1: Acessar Google Cloud Console
1. Acesse: https://console.cloud.google.com/
2. Selecione seu projeto

### Passo 2: Configurar Tela de Consentimento OAuth
1. Vá em **"APIs e Serviços"** > **"Tela de consentimento OAuth"**
2. Clique em **"EDITAR APP"**

### Passo 3: Preencher Informações do App

#### Informações do App
- **Nome do app**: Finanças Zen
- **Email de suporte do usuário**: chorstconsult@gmail.com
- **Logo do app**: (opcional) Faça upload de um logo 120x120px
- **Domínio do app**: financas-neon.vercel.app
- **Link da política de privacidade**: https://financas-neon.vercel.app/privacy (você precisa criar esta página)
- **Link dos termos de serviço**: https://financas-neon.vercel.app/terms (você precisa criar esta página)

#### Domínios Autorizados
Adicione:
- `financas-neon.vercel.app`
- `vercel.app`

#### Informações de Contato do Desenvolvedor
- **Email**: chorstconsult@gmail.com

### Passo 4: Configurar Escopos
1. Clique em **"ADICIONAR OU REMOVER ESCOPOS"**
2. Adicione os seguintes escopos:
   - `openid`
   - `email`
   - `profile`
   - `https://www.googleapis.com/auth/drive.appdata`
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/calendar.events`

### Passo 5: Adicionar Usuários de Teste (Modo Teste)
Se você quiser manter em modo teste mas adicionar usuários específicos:
1. Vá em **"Usuários de teste"**
2. Clique em **"ADICIONAR USUÁRIOS"**
3. Adicione os emails que podem usar o app:
   - chorstconsult@gmail.com
   - (outros emails que você quiser)

### Passo 6: Publicar o App (Remover Aviso)
1. Na tela de consentimento OAuth, clique em **"PUBLICAR APP"**
2. Confirme a publicação
3. **IMPORTANTE**: O Google pode solicitar verificação se você usar escopos sensíveis

## Status de Publicação

### Modo Teste (Atual)
- ⚠️ Mostra aviso "O Google não verificou este app"
- ✅ Funciona para até 100 usuários de teste
- ✅ Não precisa de verificação do Google
- ✅ Ideal para desenvolvimento e uso pessoal

### Modo Produção (Publicado)
- ✅ Não mostra aviso
- ✅ Funciona para qualquer usuário
- ⚠️ Pode precisar de verificação do Google (demora alguns dias)
- ✅ Ideal para aplicativo público

## Verificação do Google

Se você usar escopos sensíveis (como Calendar e Drive), o Google pode solicitar verificação:

### Documentos Necessários
1. **Política de Privacidade** - Explicar como você usa os dados
2. **Termos de Serviço** - Regras de uso do app
3. **Vídeo de Demonstração** - Mostrando como o app funciona
4. **Justificativa dos Escopos** - Por que você precisa de cada permissão

### Tempo de Verificação
- Geralmente 3-7 dias úteis
- Pode levar até 2 semanas

## Recomendação

Para o seu caso (uso pessoal/familiar):

1. **Mantenha em Modo Teste**
2. **Adicione usuários específicos** na lista de teste
3. **Clique em "Avançado" e "Continuar"** quando aparecer o aviso
4. **Não precisa publicar** se for apenas para você e sua família

## Criar Páginas de Política e Termos (Opcional)

Se você quiser publicar o app, precisa criar estas páginas:

### /privacy (Política de Privacidade)
```markdown
# Política de Privacidade - Finanças Zen

## Dados Coletados
- Email e nome (via Google OAuth)
- Dados financeiros inseridos por você
- Eventos de calendário (apenas os que você sincronizar)

## Como Usamos os Dados
- Armazenamos seus dados de forma segura no banco de dados
- Sincronizamos com Google Drive para backup (opcional)
- Criamos eventos no Google Calendar (opcional)
- Não compartilhamos seus dados com terceiros
- Não vendemos seus dados

## Seus Direitos
- Você pode exportar seus dados a qualquer momento
- Você pode deletar sua conta e todos os dados
- Você pode revogar acesso ao Google a qualquer momento

## Contato
chorstconsult@gmail.com
```

### /terms (Termos de Serviço)
```markdown
# Termos de Serviço - Finanças Zen

## Uso do Serviço
- Este é um aplicativo de gestão financeira pessoal
- Você é responsável pela segurança da sua conta
- Você é responsável pelos dados que insere

## Limitações
- O serviço é fornecido "como está"
- Não garantimos disponibilidade 100% do tempo
- Não somos responsáveis por perdas financeiras

## Privacidade
- Seus dados são privados e seguros
- Não compartilhamos com terceiros
- Você pode deletar seus dados a qualquer momento

## Contato
chorstconsult@gmail.com
```

## Solução Imediata

**Para você usar AGORA**:
1. Clique em "Avançado"
2. Clique em "Ir para financas-neon.vercel.app (não seguro)"
3. Autorize o app
4. ✅ Funcionará normalmente!

O aviso é apenas porque o app não foi verificado pelo Google, mas é seguro porque é o seu próprio app.
