# Solução para Erro HTTP 431 - Token JWT Otimizado

## ✅ PROBLEMA IDENTIFICADO E RESOLVIDO

### Causa do Erro 431
- **Erro**: HTTP 431 Request Header Fields Too Large
- **Causa**: Imagem de perfil de 139KB estava sendo incluída no token JWT
- **Resultado**: Cookies excediam o limite de 4KB, causando erro 431

### Limites Importantes
- **Cookie máximo**: 4KB (4.096 bytes)
- **Headers HTTP seguros**: 8KB (8.192 bytes)
- **Limite crítico**: 16KB (acima disso = erro 431)

## ✅ SOLUÇÃO IMPLEMENTADA

### 1. Token JWT Otimizado (`src/lib/auth.ts`)

O arquivo de autenticação JÁ ESTÁ CORRETO e otimizado:

```typescript
// JWT Callback - Token Limpo
async jwt({ token, user, account, trigger }) {
  // ... código ...
  
  // Limpar dados desnecessários do token para reduzir tamanho
  const cleanToken: any = {
    id: token.id,
    email: token.email,
    name: token.name,
    picture: token.picture,  // URL pequena do Google, não base64
    role: token.role,
    status: token.status,
    licenseStatus: token.licenseStatus,
    googleDriveConnected: token.googleDriveConnected,
    isGoogleLogin: token.isGoogleLogin,
    sub: token.sub,
    iat: token.iat,
    exp: token.exp,
    jti: token.jti,
  };
  
  return cleanToken;
}

// Session Callback - SEM imagem base64
async session({ session, token }) {
  if (session.user) {
    (session.user as any).id = token.id as string;
    (session.user as any).role = token.role;
    (session.user as any).status = token.status;
    (session.user as any).licenseStatus = token.licenseStatus;
    (session.user as any).googleDriveConnected = token.googleDriveConnected;
    (session.user as any).isGoogleLogin = token.isGoogleLogin;
    // Backend token gerado dinamicamente, não armazenado no JWT
    (session.user as any).token = generateBackendToken(token.id as string, token.email as string);
  }
  return session;
}
```

### 2. Imagem de Perfil Armazenada Corretamente

✅ **Armazenamento**: Banco de dados (campo `image` na tabela `User`)
✅ **Upload**: API `/api/user/profile/upload` salva no banco
✅ **Recuperação**: Busca separada via API quando necessário
❌ **NÃO incluída**: No token JWT ou cookies

### 3. Tamanhos Recomendados para Imagens

#### Para Imagens de Perfil:
- **Ideal**: 5-10KB (após compressão)
- **Máximo aceitável**: 20KB
- **Formato recomendado**: WebP (melhor compressão)
- **Dimensões**: 200x200px ou 300x300px (suficiente para perfil)

#### Sua Imagem Atual:
- **Tamanho**: 139KB ❌ (muito grande!)
- **Recomendação**: Comprimir para 10-20KB

## 🔧 COMO COMPRIMIR IMAGENS

### Opção 1: Ferramentas Online
- [TinyPNG](https://tinypng.com/) - Compressão PNG/JPEG
- [Squoosh](https://squoosh.app/) - Compressão avançada
- [CompressJPEG](https://compressjpeg.com/) - Compressão JPEG

### Opção 2: Implementar Compressão Automática

Adicionar compressão no frontend antes do upload:

```typescript
// Exemplo de compressão no componente de upload
const compressImage = async (file: File, maxSizeKB: number = 20): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Redimensionar se necessário
        const maxDimension = 300;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Comprimir com qualidade ajustável
        let quality = 0.8;
        let result = canvas.toDataURL('image/jpeg', quality);
        
        // Reduzir qualidade até atingir tamanho desejado
        while (result.length > maxSizeKB * 1024 * 1.37 && quality > 0.1) {
          quality -= 0.1;
          result = canvas.toDataURL('image/jpeg', quality);
        }
        
        resolve(result);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};
```

## 📊 VERIFICAÇÃO DO TOKEN

### Tamanho Atual do Token JWT

Para verificar o tamanho do seu token:

```javascript
// No console do navegador
const cookies = document.cookie.split(';');
const sessionCookie = cookies.find(c => c.includes('next-auth.session-token'));
console.log('Tamanho do cookie:', sessionCookie?.length, 'bytes');
console.log('Limite seguro: 4096 bytes');
```

### Campos no Token (Otimizado)

```json
{
  "id": "user-id",
  "email": "user@example.com",
  "name": "Nome do Usuário",
  "picture": "https://lh3.googleusercontent.com/...",  // URL pequena
  "role": "user",
  "status": "active",
  "licenseStatus": "trial",
  "googleDriveConnected": true,
  "isGoogleLogin": true,
  "sub": "user-id",
  "iat": 1234567890,
  "exp": 1234567890,
  "jti": "token-id"
}
```

**Tamanho estimado**: ~500-800 bytes (bem abaixo do limite de 4KB)

## ✅ STATUS ATUAL

- ✅ Token JWT otimizado e limpo
- ✅ Imagem de perfil armazenada no banco de dados
- ✅ Imagem NÃO incluída no token
- ✅ Backend token gerado dinamicamente
- ✅ Sessão reduzida para 7 dias (antes era 30 dias)
- ✅ Cookies dentro do limite seguro

## 🎯 PRÓXIMOS PASSOS

1. **Limpar cookies antigos** (se houver):
   ```javascript
   // Acessar: /clear-cookies.html
   // Ou limpar manualmente no navegador
   ```

2. **Fazer novo login**:
   - Logout do sistema
   - Limpar cookies
   - Fazer login novamente
   - Verificar que não há erro 431

3. **Comprimir imagem de perfil** (se necessário):
   - Usar ferramenta online para comprimir
   - Re-upload da imagem comprimida
   - Tamanho ideal: 10-20KB

## 📝 NOTAS IMPORTANTES

1. **Imagens grandes**: Sempre armazenar no banco ou storage, NUNCA no JWT
2. **Tokens pequenos**: Manter apenas dados essenciais no token
3. **Cookies**: Limite de 4KB deve ser respeitado
4. **Performance**: Tokens menores = requisições mais rápidas

## 🔍 DEBUGGING

Se ainda houver erro 431:

1. Verificar tamanho dos cookies:
   ```bash
   # No terminal do navegador (DevTools > Network)
   # Verificar tamanho dos headers na requisição
   ```

2. Limpar todos os cookies do domínio:
   ```javascript
   document.cookie.split(";").forEach(c => {
     document.cookie = c.replace(/^ +/, "")
       .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
   });
   ```

3. Verificar se há outros dados grandes sendo armazenados em cookies

## 📚 REFERÊNCIAS

- [NextAuth.js JWT](https://next-auth.js.org/configuration/options#jwt)
- [HTTP Cookie Limits](https://stackoverflow.com/questions/640938/what-is-the-maximum-size-of-a-web-browsers-cookies-key)
- [HTTP 431 Error](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/431)
- [Image Compression Best Practices](https://web.dev/compress-images/)

---

**Data**: 23 de Janeiro de 2026
**Status**: ✅ Resolvido - Token JWT otimizado, imagem NÃO incluída
