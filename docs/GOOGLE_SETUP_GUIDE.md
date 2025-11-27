# 🔧 Guia Completo: Configuração Google APIs

## 📋 O que você precisa configurar

Para o Google Drive funcionar, você precisa de **4 credenciais**:

1. ✅ `NEXT_PUBLIC_GOOGLE_API_KEY` - API Key (você já tem)
2. ✅ `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - OAuth Client ID (você já tem)
3. ❌ `GOOGLE_CLIENT_SECRET` - OAuth Client Secret (**FALTA**)
4. ✅ `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` - Maps API (opcional, você já tem)

---

## 🚀 Passo a Passo Completo

### 1️⃣ Acessar Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Faça login com sua conta Google
3. Selecione ou crie um projeto

---

### 2️⃣ Habilitar APIs Necessárias

#### Google Drive API

1. No menu lateral, vá em **APIs e Serviços** → **Biblioteca**
2. Pesquise por "**Google Drive API**"
3. Clique em **ATIVAR**

#### Google OAuth2 API (Userinfo)

1. Pesquise por "**Google+ API**" ou "**People API**"
2. Clique em **ATIVAR**

---

### 3️⃣ Configurar Tela de Consentimento OAuth

1. Vá em **APIs e Serviços** → **Tela de consentimento OAuth**
2. Escolha **Externo** (para qualquer usuário Google)
3. Clique em **CRIAR**

#### Preencha as informações:

- **Nome do app**: Finanças Zen
- **E-mail de suporte do usuário**: seu-email@gmail.com
- **Logotipo do app**: (opcional)
- **Domínio do app**: (deixe em branco por enquanto)
- **E-mail do desenvolvedor**: seu-email@gmail.com

4. Clique em **SALVAR E CONTINUAR**

#### Adicionar Escopos:

5. Clique em **ADICIONAR OU REMOVER ESCOPOS**
6. Adicione os seguintes escopos:
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/userinfo.profile`
   - `https://www.googleapis.com/auth/userinfo.email`

7. Clique em **ATUALIZAR** e depois **SALVAR E CONTINUAR**

#### Usuários de Teste (Modo de Teste):

8. Adicione seu email como usuário de teste
9. Clique em **SALVAR E CONTINUAR**

#### Publicar o App (Opcional - para produção):

10. Para permitir qualquer usuário, clique em **PUBLICAR APLICATIVO**
11. Confirme a publicação

---

### 4️⃣ Criar Credenciais OAuth 2.0

1. Vá em **APIs e Serviços** → **Credenciais**
2. Clique em **+ CRIAR CREDENCIAIS** → **ID do cliente OAuth**
3. Escolha **Aplicativo da Web**

#### Configure:

- **Nome**: Finanças Zen Web Client
- **Origens JavaScript autorizadas**:
  ```
  http://localhost:3003
  http://localhost:3000
  https://seu-dominio.com (se tiver)
  ```

- **URIs de redirecionamento autorizados**:
  ```
  http://localhost:3003
  http://localhost:3000
  https://seu-dominio.com (se tiver)
  ```

4. Clique em **CRIAR**

#### Copie as Credenciais:

Uma janela aparecerá com:
- ✅ **ID do cliente**: `821215759239-xxx.apps.googleusercontent.com` (você já tem)
- ❌ **Chave secreta do cliente**: `GOCSPX-xxxxxxxxxxxxx` (**COPIE ISSO!**)

---

### 5️⃣ Obter API Key (você já tem, mas caso precise)

1. Vá em **APIs e Serviços** → **Credenciais**
2. Clique em **+ CRIAR CREDENCIAIS** → **Chave de API**
3. Copie a chave gerada
4. (Opcional) Clique em **RESTRINGIR CHAVE** para adicionar restrições

---

### 6️⃣ Configurar .env.local

Abra o arquivo `.env.local` e atualize:

```bash
# Google Drive & OAuth
NEXT_PUBLIC_GOOGLE_API_KEY=AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E
NEXT_PUBLIC_GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx  # ⚠️ COLE AQUI O CLIENT SECRET

# Google Maps (opcional)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBawqFS8_gnCd9dr3eAhSro2elNUQOV5tM
```

---

## ✅ Verificar Configuração

### Teste 1: Verificar Variáveis

Execute no terminal:

```bash
node -e "console.log('API Key:', process.env.NEXT_PUBLIC_GOOGLE_API_KEY?.substring(0, 10) + '...'); console.log('Client ID:', process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.substring(0, 20) + '...'); console.log('Client Secret:', process.env.GOOGLE_CLIENT_SECRET ? 'Configurado ✅' : 'FALTANDO ❌');"
```

### Teste 2: Testar no App

1. Reinicie o servidor: `npm run dev`
2. Faça login no sistema
3. Vá em **Configurações**
4. Procure pela seção de **Google Drive**
5. Clique em **Conectar Google Drive**
6. Deve abrir a tela de consentimento do Google

---

## 🔍 Diagnóstico de Problemas

### Erro: "redirect_uri_mismatch"

**Causa**: A URL do seu app não está autorizada

**Solução**:
1. Copie a URL exata que aparece no erro
2. Vá em **Credenciais** → Edite seu OAuth Client
3. Adicione a URL em **Origens JavaScript autorizadas** E **URIs de redirecionamento**
4. Salve e aguarde 5 minutos

### Erro: "API has not been used in project"

**Causa**: Google Drive API não está habilitada

**Solução**:
1. Vá em **APIs e Serviços** → **Biblioteca**
2. Pesquise "Google Drive API"
3. Clique em **ATIVAR**

### Erro: "invalid_client"

**Causa**: Client ID ou Client Secret incorretos

**Solução**:
1. Verifique se copiou corretamente as credenciais
2. Certifique-se de não ter espaços extras
3. Verifique se o Client ID termina com `.apps.googleusercontent.com`

### Erro: "access_denied"

**Causa**: App em modo de teste e usuário não está na lista

**Solução**:
1. Vá em **Tela de consentimento OAuth**
2. Adicione o email do usuário em **Usuários de teste**
3. OU publique o app clicando em **PUBLICAR APLICATIVO**

---

## 📝 Checklist Final

Antes de testar, verifique:

- [ ] Google Drive API está habilitada
- [ ] Tela de consentimento OAuth está configurada
- [ ] Escopos corretos foram adicionados
- [ ] Credenciais OAuth 2.0 foram criadas
- [ ] URLs do app estão autorizadas (localhost:3003)
- [ ] `.env.local` tem todas as 4 variáveis
- [ ] `GOOGLE_CLIENT_SECRET` está preenchido (não é "your-google-client-secret")
- [ ] Servidor foi reiniciado após alterar .env

---

## 🎯 Próximos Passos

Após configurar:

1. ✅ Reinicie o servidor
2. ✅ Faça login no sistema
3. ✅ Teste a conexão com Google Drive
4. ✅ Faça um backup de teste
5. ✅ Verifique se o arquivo aparece no Google Drive

---

## 📞 Suporte

Se ainda tiver problemas:

1. Verifique o console do navegador (F12)
2. Verifique os logs do servidor
3. Use a página de **Diagnóstico** em Configurações
4. Consulte: https://developers.google.com/drive/api/guides/about-sdk

---

**Última atualização**: 27/11/2025
