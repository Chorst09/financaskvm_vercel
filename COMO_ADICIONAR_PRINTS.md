# 📸 Como Adicionar Prints na Documentação

## ✅ Documentação Criada com Sucesso!

A documentação completa do sistema foi criada em:
- **Página:** `/documentation` (acessível pelo menu)
- **Link:** Adicionado na página de Configurações

## 📋 Onde Adicionar os Prints

A documentação está estruturada em **5 abas principais**:

### 1. **Visão Geral**
- Introdução ao sistema
- Principais recursos

### 2. **Financeiro**
- ✅ Categorias
- ✅ Transações
- ✅ Contas Bancárias
- ✅ Cartões de Crédito

### 3. **Planejamento**
- ✅ Dashboard
- ✅ Metas Financeiras
- ✅ Previsões Financeiras
- ✅ Investimentos
- ✅ Veículos

### 4. **Análises**
- ✅ Analytics
- ✅ Análise Mensal
- ✅ Previsto vs Realizado
- ✅ Perfil do Usuário
- ✅ Importação de Dados

### 5. **Administração**
- ✅ Configurações
- ✅ Painel Administrativo
- ✅ Reformas
- ✅ Viagens

## 🎯 Como Adicionar os Prints

Cada seção da documentação tem um marcador amarelo indicando onde adicionar o print:

```
📸 Adicione aqui um print da [funcionalidade]
```

### Opção 1: Adicionar Imagens Diretamente no Código

1. Tire os prints de cada tela do sistema
2. Salve as imagens na pasta `public/docs/` (crie se não existir)
3. Edite o arquivo `src/app/(protected)/documentation/page.tsx`
4. Substitua os marcadores por:

```tsx
<div className="border rounded-lg overflow-hidden">
  <img 
    src="/docs/nome-do-print.png" 
    alt="Descrição da funcionalidade"
    className="w-full"
  />
</div>
```

### Opção 2: Criar um Componente de Galeria

Você pode criar um componente que exibe as imagens em um carrossel ou galeria.

### Opção 3: Usar Links Externos

Se preferir hospedar as imagens externamente (Imgur, Google Drive, etc.):

```tsx
<div className="border rounded-lg overflow-hidden">
  <img 
    src="https://url-da-imagem.com/print.png" 
    alt="Descrição"
    className="w-full"
  />
</div>
```

## 📝 Lista de Prints Necessários

Marque conforme for adicionando:

- [ ] Dashboard principal
- [ ] Lista de transações
- [ ] Formulário de transação
- [ ] Gestão de categorias
- [ ] Gestão de contas bancárias
- [ ] Gestão de cartões de crédito
- [ ] Metas financeiras
- [ ] Previsões financeiras
- [ ] Investimentos
- [ ] Gestão de veículos
- [ ] Simulador de viagens
- [ ] Analytics (gráficos)
- [ ] Análise mensal
- [ ] Previsto vs Realizado
- [ ] Página de perfil
- [ ] Página de importação
- [ ] Página de configurações
- [ ] Painel administrativo (usuários)
- [ ] Painel administrativo (licenças)
- [ ] Painel administrativo (planos)
- [ ] Gestão de reformas
- [ ] Gestão de viagens

## 🎨 Dicas para os Prints

1. **Resolução:** Use prints em alta resolução (1920x1080 ou superior)
2. **Formato:** PNG ou JPG (PNG preferível para qualidade)
3. **Conteúdo:** Mostre dados de exemplo realistas
4. **Privacidade:** Não inclua dados pessoais reais
5. **Consistência:** Use o mesmo tema (claro ou escuro) em todos os prints
6. **Anotações:** Considere adicionar setas ou destaques em funcionalidades importantes

## 🚀 Testando a Documentação

1. Acesse o sistema
2. Vá em **Configurações**
3. Clique em **Guia Completo** na seção Documentação
4. Navegue pelas abas para ver todas as funcionalidades documentadas

## 📞 Suporte

Se precisar de ajuda para adicionar os prints ou personalizar a documentação, entre em contato!

---

**Desenvolvido com ❤️ para o Finanças em Mãos**
