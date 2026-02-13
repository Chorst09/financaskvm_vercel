# 🚀 EXECUTAR NO SERVIDOR - Comandos Rápidos

## 📋 Problema Identificado

1. ❌ Arquivo `postgres-backup-button.tsx` não existe no servidor
2. ❌ Nginx não configurado para `financas.chorstconsult.com.br`
3. ❌ DNS ainda não propagou

---

## ✅ SOLUÇÃO RÁPIDA

### Conectar ao Servidor

```bash
ssh root@72.60.195.200
# Senha: Ch@#horst1977#@
```

### Executar Script Único

```bash
cd /root/financaskvm

# Baixar e executar script
curl -o configurar-subdominio-e-backup.sh https://raw.githubusercontent.com/seu-repo/main/configurar-subdominio-e-backup.sh

# OU copiar manualmente o script e executar:
chmod +x configurar-subdominio-e-backup.sh
./configurar-subdominio-e-backup.sh
```

---

## 📝 OU Executar Comandos Manualmente

Se preferir executar passo a passo:

### 1. Adicionar arquivo faltante

```bash
cd /root/financaskvm

cat > src/components/backup/postgres-backup-button.tsx << 'EOF'
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

export function PostgresBackupButton() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [isExporting, setIsExporting] = React.useState(false);
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === 'admin';

  const handleExport = async () => {
    if (!session?.user) {
      toast({
        variant: "destructive",
        title: "Não autenticado",
        description: "Você precisa estar logado para fazer backup.",
      });
      return;
    }

    if (!isAdmin) {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: "Apenas administradores podem fazer backup do PostgreSQL.",
      });
      return;
    }

    setIsExporting(true);

    try {
      const response = await fetch('/api/backup/postgres-export', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erro ao criar backup');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      link.download = `postgres-backup-${timestamp}.dump`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "✅ Backup PostgreSQL Criado",
        description: "Backup do banco de dados exportado com sucesso.",
      });

    } catch (error) {
      console.error("Export failed:", error);
      toast({
        variant: "destructive",
        title: "Erro na Exportação",
        description: error instanceof Error ? error.message : "Não foi possível gerar o backup.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (!isAdmin) {
    return (
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>Backup PostgreSQL</AlertTitle>
        <AlertDescription>
          Apenas administradores podem fazer backup direto do PostgreSQL.
          Use o "Backup Completo (Banco de Dados)" acima.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <Button 
        onClick={handleExport} 
        disabled={isExporting}
        variant="outline"
        className="w-full"
        size="lg"
      >
        {isExporting ? (
          <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            Exportando PostgreSQL...
          </>
        ) : (
          <>
            <Database className="mr-2 h-4 w-4" />
            Backup PostgreSQL (.dump)
          </>
        )}
      </Button>

      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>Backup Técnico</AlertTitle>
        <AlertDescription className="text-xs">
          Formato nativo do PostgreSQL. Mais rápido para grandes volumes.
          Requer pg_restore para restaurar.
        </AlertDescription>
      </Alert>
    </div>
  );
}
EOF
```

### 2. Configurar Nginx

```bash
cat > /etc/nginx/sites-available/financas.chorstconsult.com.br << 'EOF'
server {
    listen 80;
    server_name financas.chorstconsult.com.br;

    access_log /var/log/nginx/financas.chorstconsult.access.log;
    error_log /var/log/nginx/financas.chorstconsult.error.log;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Ativar site
ln -s /etc/nginx/sites-available/financas.chorstconsult.com.br /etc/nginx/sites-enabled/

# Testar e recarregar
nginx -t && systemctl reload nginx
```

### 3. Rebuild aplicação

```bash
cd /root/financaskvm

# Backup do .env
cp .env.production .env.production.backup

# Limpar e rebuild
rm -rf .next
npm install
npm run build

# Reiniciar
pm2 restart financaskvm
pm2 list
```

---

## 🌐 CONFIGURAR DNS (Painel KingHost)

1. Acesse: https://painel.kinghost.com.br
2. Vá em: Domínios → chorstconsult.com.br → DNS
3. Adicione registro:
   - **Tipo**: A
   - **Nome**: financas
   - **Valor**: 72.60.195.200
   - **TTL**: 3600

4. Aguarde 5-30 minutos

5. Teste:
   ```bash
   ping financas.chorstconsult.com.br
   # Deve retornar: 72.60.195.200
   ```

---

## 🔐 INSTALAR SSL (Após DNS propagar)

```bash
# Instalar certbot
apt update
apt install -y certbot python3-certbot-nginx

# Obter certificado
certbot --nginx -d financas.chorstconsult.com.br

# Atualizar NEXTAUTH_URL
nano /root/financaskvm/.env.production
# Alterar para: NEXTAUTH_URL=https://financas.chorstconsult.com.br

# Reiniciar
pm2 restart financaskvm
```

---

## ✅ VERIFICAR

1. **Aplicação rodando:**
   ```bash
   pm2 list
   pm2 logs financaskvm --lines 20
   ```

2. **Nginx funcionando:**
   ```bash
   systemctl status nginx
   curl -I http://localhost:3000
   ```

3. **Arquivo criado:**
   ```bash
   ls -la /root/financaskvm/src/components/backup/postgres-backup-button.tsx
   ```

4. **Acessar no navegador:**
   - http://72.60.195.200
   - Login: chorstconsult@gmail.com / Chorst@2025
   - Ir em: Configurações → Backup
   - Verificar se aparece "Backup PostgreSQL (.dump)"

---

## 🎯 RESUMO

**O que será feito:**
1. ✅ Adicionar arquivo `postgres-backup-button.tsx`
2. ✅ Configurar Nginx para subdomínio
3. ✅ Rebuild da aplicação
4. ✅ Backup PostgreSQL funcionando

**O que você precisa fazer:**
1. 🔄 Configurar DNS na KingHost
2. 🔄 Aguardar propagação (5-30 min)
3. 🔄 Instalar SSL com certbot
4. 🔄 Atualizar NEXTAUTH_URL

---

## 📞 Se der erro

```bash
# Ver logs
pm2 logs financaskvm --lines 50
tail -f /var/log/nginx/error.log

# Verificar build
cd /root/financaskvm
npm run build

# Verificar arquivo
cat src/components/backup/postgres-backup-button.tsx | head -20
```

