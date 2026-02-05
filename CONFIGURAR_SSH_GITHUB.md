# 🔑 Configurar SSH GitHub para Deploy

## Problema
A Coolify não consegue acessar o GitHub porque não tem a chave SSH configurada.

## Solução

### Passo 1: Gerar Chave SSH no Servidor

No terminal do servidor (Hostinger), execute:

```bash
ssh-keygen -t ed25519 -C "root@72.60.195.200" -f /root/.ssh/id_ed25519 -N ""
```

### Passo 2: Copiar Chave Pública

Execute:

```bash
cat /root/.ssh/id_ed25519.pub
```

**Copie toda a saída** (começa com `ssh-ed25519` e termina com `root@72.60.195.200`)

### Passo 3: Adicionar Chave no GitHub

1. Acesse: https://github.com/settings/keys
2. Clique em: **New SSH key**
3. Cole a chave copiada
4. Título: `financaskvm-kvm`
5. Clique em: **Add SSH key**

### Passo 4: Configurar Git no Servidor

Execute no terminal do servidor:

```bash
git config --global user.email "seu-email@github.com"
git config --global user.name "Seu Nome"
```

### Passo 5: Adicionar GitHub ao known_hosts

```bash
ssh-keyscan -H github.com >> /root/.ssh/known_hosts 2>/dev/null
```

### Passo 6: Testar Conexão

```bash
ssh -i /root/.ssh/id_ed25519 git@github.com
```

Você deve receber:
```
Hi Chorst09! You've successfully authenticated, but GitHub does not provide shell access.
```

### Passo 7: Tentar Deploy Novamente

Na Coolify, clique em **Deploy** novamente.

---

## Script Automático

Se preferir, execute tudo de uma vez:

```bash
cat > /root/setup-ssh.sh << 'EOF'
#!/bin/bash

echo "1. Gerando chave SSH..."
ssh-keygen -t ed25519 -C "root@72.60.195.200" -f /root/.ssh/id_ed25519 -N ""

echo ""
echo "2. Chave pública:"
cat /root/.ssh/id_ed25519.pub

echo ""
echo "3. Adicionando GitHub ao known_hosts..."
ssh-keyscan -H github.com >> /root/.ssh/known_hosts 2>/dev/null

echo ""
echo "4. Testando conexão..."
ssh -i /root/.ssh/id_ed25519 git@github.com 2>&1 | head -3

echo ""
echo "✅ SSH configurado!"
EOF

chmod +x /root/setup-ssh.sh
bash /root/setup-ssh.sh
```

---

## Troubleshooting

### Erro: "Permission denied (publickey)"

- Verifique se a chave foi adicionada no GitHub
- Aguarde 1-2 minutos para GitHub sincronizar
- Tente novamente

### Erro: "Could not resolve hostname"

- Verifique conexão de internet
- Tente: `ping github.com`

### Erro: "Host key verification failed"

Execute:
```bash
ssh-keyscan -H github.com >> /root/.ssh/known_hosts
```

---

## Próximos Passos

Após configurar SSH:

1. Na Coolify, clique em **Deploy**
2. Aguarde 5-10 minutos
3. Acesse: http://72.60.195.200/

---

## Dúvidas?

Se tiver problemas, execute no servidor:

```bash
cat /root/.ssh/id_ed25519.pub
```

E compartilhe a saída comigo.
