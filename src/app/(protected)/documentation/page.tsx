"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ZenV2ModuleHeader } from "@/components/v2/zen-v2-module-header";
import { ZenV2KpiCards } from "@/components/v2/zen-v2-kpi-cards";
import { 
  Home, 
  LayoutDashboard, 
  ArrowLeftRight, 
  Building2, 
  CreditCard, 
  Tags, 
  Target, 
  TrendingUp, 
  Car, 
  Hammer, 
  Plane, 
  BarChart3, 
  Calendar,
  Settings,
  Shield,
  FileText,
  Users
} from "lucide-react";

export default function DocumentationPage() {
  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Documentação do Sistema"
        subtitle="Guia completo de arquitetura, módulos e funcionalidades integradas do Finanças Zen."
        icon={FileText}
        iconColor="cyan"
        badge="Base de Conhecimento"
      />

      <ZenV2KpiCards
        className="mb-6"
        cards={[
          {
            title: "Módulos Integrados",
            value: "14 Módulos",
            delta: "100% integrados",
            foot: "Dashboard, Transações, 3D e mais",
            icon: LayoutDashboard,
            variant: "emerald",
          },
          {
            title: "Segurança de Tenancy",
            value: "Multilocatário",
            delta: "Dados isolados por família",
            foot: "Prisma multi-tenant schema",
            icon: Shield,
            variant: "cyan",
          },
          {
            title: "Design System",
            value: "Neon Glass V2",
            delta: "Dark mode de alto contraste",
            foot: "Tailwind CSS + Lucide Icons",
            icon: Target,
            variant: "purple",
          },
          {
            title: "Engine Gráfica 3D",
            value: "Tridimensional",
            delta: "Prismas e iluminação vetorial",
            foot: "Suporta projeção Sweet Home 3D",
            icon: TrendingUp,
            variant: "amber",
          },
        ]}
      />

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 h-auto gap-1 p-1">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="financial">Financeiro</TabsTrigger>
          <TabsTrigger value="planning">Planejamento</TabsTrigger>
          <TabsTrigger value="analysis">Análises</TabsTrigger>
          <TabsTrigger value="admin">Administração</TabsTrigger>
        </TabsList>

        {/* VISÃO GERAL */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Bem-vindo ao Finanças Zen
              </CardTitle>
              <CardDescription>
                Sistema completo de gestão financeira pessoal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                O <strong>Finanças Zen</strong> é uma aplicação completa para gerenciar suas finanças pessoais,
                com recursos avançados de controle de receitas, despesas, investimentos e muito mais.
              </p>
              
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold mb-2">🎯 Principais Recursos:</h3>
                <ul className="space-y-1 text-sm">
                  <li>✅ Controle completo de transações (receitas e despesas)</li>
                  <li>✅ Gestão de múltiplas contas bancárias</li>
                  <li>✅ Controle de cartões de crédito com limite</li>
                  <li>✅ Categorização inteligente de gastos</li>
                  <li>✅ Metas financeiras e acompanhamento</li>
                  <li>✅ Gestão de investimentos</li>
                  <li>✅ Controle de veículos e despesas</li>
                  <li>✅ Gestão de reformas e viagens</li>
                  <li>✅ Análises e relatórios detalhados</li>
                  <li>✅ Backup automático no Google Drive</li>
                  <li>✅ Sistema de licenças e permissões</li>
                </ul>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">📱 Como Navegar:</h3>
                <p className="text-sm text-muted-foreground">
                  Use o menu lateral para acessar as diferentes seções do sistema. 
                  Cada módulo possui funcionalidades específicas detalhadas nas abas desta documentação.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MÓDULOS FINANCEIROS */}
        <TabsContent value="financial" className="space-y-6">

          {/* Dashboard */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5 text-blue-500" />
                Dashboard
              </CardTitle>
              <CardDescription>Visão geral das suas finanças</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                O Dashboard é a página inicial do sistema, oferecendo uma visão consolidada de todas as suas finanças.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📊 Informações Exibidas:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Saldo Total:</strong> Soma de todas as contas bancárias</li>
                  <li><strong>• Receitas do Mês:</strong> Total de entradas no período</li>
                  <li><strong>• Despesas do Mês:</strong> Total de saídas no período</li>
                  <li><strong>• Saldo do Mês:</strong> Diferença entre receitas e despesas</li>
                  <li><strong>• Gráficos:</strong> Visualização de gastos por categoria</li>
                  <li><strong>• Transações Recentes:</strong> Últimas movimentações</li>
                  <li><strong>• Metas Financeiras:</strong> Progresso das suas metas</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> O Dashboard é atualizado em tempo real conforme você adiciona transações.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print do Dashboard</p>
              </div>
            </CardContent>
          </Card>

          {/* Transações */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowLeftRight className="h-5 w-5 text-green-500" />
                Transações
              </CardTitle>
              <CardDescription>Gestão completa de receitas e despesas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Módulo central para registrar e gerenciar todas as suas movimentações financeiras.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Adicionar Transação:</strong> Registre receitas ou despesas rapidamente</li>
                  <li><strong>• Filtros Avançados:</strong> Filtre por data, tipo, categoria, conta ou cartão</li>
                  <li><strong>• Edição Rápida:</strong> Modifique transações existentes</li>
                  <li><strong>• Exclusão:</strong> Remova transações indesejadas</li>
                  <li><strong>• Busca:</strong> Encontre transações por descrição</li>
                  <li><strong>• Exportação:</strong> Exporte dados para análise externa</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📝 Campos de uma Transação:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Descrição:</strong> Nome ou descrição da transação</li>
                  <li><strong>• Valor:</strong> Montante da transação</li>
                  <li><strong>• Tipo:</strong> Receita (entrada) ou Despesa (saída)</li>
                  <li><strong>• Data:</strong> Data da transação</li>
                  <li><strong>• Categoria:</strong> Classificação da transação</li>
                  <li><strong>• Conta Bancária:</strong> Conta de origem/destino (opcional)</li>
                  <li><strong>• Cartão de Crédito:</strong> Cartão utilizado (opcional)</li>
                  <li><strong>• Status:</strong> Pendente, Concluída ou Cancelada</li>
                </ul>
              </div>

              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Use categorias para organizar melhor seus gastos e facilitar análises futuras.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui prints da lista de transações e do formulário</p>
              </div>
            </CardContent>
          </Card>

          {/* Contas Bancárias */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-purple-500" />
                Contas Bancárias
              </CardTitle>
              <CardDescription>Gerencie suas contas correntes e poupanças</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Cadastre e acompanhe o saldo de todas as suas contas bancárias em um só lugar.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Adicionar Conta:</strong> Cadastre novas contas bancárias</li>
                  <li><strong>• Visualizar Saldo:</strong> Acompanhe o saldo atualizado de cada conta</li>
                  <li><strong>• Editar Informações:</strong> Atualize dados das contas</li>
                  <li><strong>• Excluir Conta:</strong> Remova contas não utilizadas</li>
                  <li><strong>• Múltiplas Contas:</strong> Gerencie quantas contas precisar</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📝 Informações da Conta:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Nome:</strong> Identificação da conta (ex: "Banco X - Corrente")</li>
                  <li><strong>• Número da Conta:</strong> Número identificador</li>
                  <li><strong>• Tipo:</strong> Corrente, Poupança, etc.</li>
                  <li><strong>• Saldo Atual:</strong> Calculado automaticamente com base nas transações</li>
                </ul>
              </div>

              <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> O saldo é atualizado automaticamente quando você registra transações vinculadas à conta.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de contas bancárias</p>
              </div>
            </CardContent>
          </Card>

          {/* Cartões de Crédito */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-orange-500" />
                Cartões de Crédito
              </CardTitle>
              <CardDescription>Controle seus cartões e limites disponíveis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Gerencie seus cartões de crédito, acompanhe limites e controle gastos mensais.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Adicionar Cartão:</strong> Cadastre novos cartões de crédito</li>
                  <li><strong>• Controle de Limite:</strong> Defina e acompanhe o limite de cada cartão</li>
                  <li><strong>• Saldo Utilizado:</strong> Veja quanto já foi gasto no período</li>
                  <li><strong>• Limite Disponível:</strong> Calcule automaticamente o limite restante</li>
                  <li><strong>• Datas de Vencimento:</strong> Configure dia de fechamento e vencimento</li>
                  <li><strong>• Editar/Excluir:</strong> Gerencie seus cartões facilmente</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📝 Informações do Cartão:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Nome:</strong> Identificação do cartão (ex: "Visa Gold")</li>
                  <li><strong>• Últimos 4 Dígitos:</strong> Identificação segura do cartão</li>
                  <li><strong>• Limite Total:</strong> Valor máximo disponível</li>
                  <li><strong>• Saldo Atual:</strong> Quanto já foi utilizado</li>
                  <li><strong>• Dia de Fechamento:</strong> Dia que fecha a fatura</li>
                  <li><strong>• Dia de Vencimento:</strong> Dia do pagamento da fatura</li>
                </ul>
              </div>

              <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Vincule transações aos cartões para controlar automaticamente o limite disponível.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de cartões de crédito</p>
              </div>
            </CardContent>
          </Card>

          {/* Categorias */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tags className="h-5 w-5 text-pink-500" />
                Categorias
              </CardTitle>
              <CardDescription>Organize suas transações por categorias</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Crie e gerencie categorias personalizadas para classificar suas receitas e despesas.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Categoria:</strong> Adicione categorias personalizadas</li>
                  <li><strong>• Tipo:</strong> Defina se é categoria de receita ou despesa</li>
                  <li><strong>• Cores:</strong> Personalize com cores para fácil identificação</li>
                  <li><strong>• Editar:</strong> Modifique nome, tipo ou cor</li>
                  <li><strong>• Excluir:</strong> Remova categorias não utilizadas</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📋 Exemplos de Categorias:</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-green-600">Receitas:</p>
                    <ul className="ml-4">
                      <li>• Salário</li>
                      <li>• Freelance</li>
                      <li>• Investimentos</li>
                      <li>• Outros</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-red-600">Despesas:</p>
                    <ul className="ml-4">
                      <li>• Alimentação</li>
                      <li>• Transporte</li>
                      <li>• Moradia</li>
                      <li>• Lazer</li>
                      <li>• Saúde</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-pink-50 dark:bg-pink-950 p-4 rounded-lg border border-pink-200 dark:border-pink-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Use categorias específicas para ter análises mais detalhadas dos seus gastos.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de categorias</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PLANEJAMENTO */}
        <TabsContent value="planning" className="space-y-6">
          
          {/* Metas Financeiras */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-red-500" />
                Metas Financeiras
              </CardTitle>
              <CardDescription>Defina e acompanhe seus objetivos financeiros</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Estabeleça metas financeiras e acompanhe seu progresso em direção aos seus objetivos.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Meta:</strong> Defina objetivos com valor alvo e prazo</li>
                  <li><strong>• Acompanhar Progresso:</strong> Visualize quanto já economizou</li>
                  <li><strong>• Atualizar Valor:</strong> Adicione contribuições para a meta</li>
                  <li><strong>• Prazo:</strong> Defina data limite para alcançar o objetivo</li>
                  <li><strong>• Categorização:</strong> Organize metas por categoria</li>
                  <li><strong>• Barra de Progresso:</strong> Visualização gráfica do andamento</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📝 Informações da Meta:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Nome:</strong> Descrição do objetivo (ex: "Viagem para Europa")</li>
                  <li><strong>• Valor Alvo:</strong> Quanto você precisa economizar</li>
                  <li><strong>• Valor Atual:</strong> Quanto já foi economizado</li>
                  <li><strong>• Prazo:</strong> Data limite para alcançar a meta</li>
                  <li><strong>• Categoria:</strong> Classificação da meta (opcional)</li>
                  <li><strong>• Progresso:</strong> Percentual alcançado</li>
                </ul>
              </div>

              <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Defina metas realistas e atualize regularmente para manter a motivação!
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print das metas financeiras</p>
              </div>
            </CardContent>
          </Card>

          {/* Investimentos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                Investimentos
              </CardTitle>
              <CardDescription>Acompanhe sua carteira de investimentos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Registre e monitore todos os seus investimentos em um único lugar.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Adicionar Investimento:</strong> Cadastre novos ativos</li>
                  <li><strong>• Tipos Diversos:</strong> Renda fixa, variável, fundos, etc.</li>
                  <li><strong>• Valor Inicial:</strong> Registre o valor investido</li>
                  <li><strong>• Valor Atual:</strong> Atualize o valor de mercado</li>
                  <li><strong>• Rentabilidade:</strong> Calcule ganhos/perdas automaticamente</li>
                  <li><strong>• Data de Compra:</strong> Histórico de quando investiu</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📝 Informações do Investimento:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Nome:</strong> Identificação do ativo</li>
                  <li><strong>• Tipo:</strong> Renda Fixa, Renda Variável, Fundos, Criptomoedas, etc.</li>
                  <li><strong>• Valor Inicial:</strong> Quanto foi investido</li>
                  <li><strong>• Valor Atual:</strong> Valor de mercado atualizado</li>
                  <li><strong>• Data de Compra:</strong> Quando o investimento foi feito</li>
                  <li><strong>• Rentabilidade:</strong> Percentual de ganho/perda</li>
                </ul>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950 p-4 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Atualize regularmente os valores para ter uma visão precisa do seu patrimônio.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de investimentos</p>
              </div>
            </CardContent>
          </Card>

          {/* Previsões */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-indigo-500" />
                Previsões Financeiras
              </CardTitle>
              <CardDescription>Planeje receitas e despesas futuras</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Crie previsões de receitas e despesas recorrentes para melhor planejamento financeiro.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Previsão:</strong> Defina receitas/despesas futuras</li>
                  <li><strong>• Recorrência:</strong> Configure frequência (mensal, anual, etc.)</li>
                  <li><strong>• Comparação:</strong> Compare previsto vs realizado</li>
                  <li><strong>• Alertas:</strong> Receba notificações de vencimentos</li>
                  <li><strong>• Categorização:</strong> Organize por categorias</li>
                </ul>
              </div>

              <div className="bg-indigo-50 dark:bg-indigo-950 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Use previsões para contas fixas como aluguel, internet, assinaturas, etc.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print das previsões financeiras</p>
              </div>
            </CardContent>
          </Card>

          {/* Veículos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5 text-cyan-500" />
                Veículos
              </CardTitle>
              <CardDescription>Gerencie veículos e suas despesas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Cadastre seus veículos e acompanhe todas as despesas relacionadas (combustível, manutenção, etc.).
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Cadastrar Veículo:</strong> Registre carros, motos, etc.</li>
                  <li><strong>• Despesas:</strong> Controle gastos com combustível, manutenção, IPVA, seguro</li>
                  <li><strong>• Simulador de Viagens:</strong> Calcule custos de viagens</li>
                  <li><strong>• Histórico:</strong> Acompanhe todas as despesas do veículo</li>
                  <li><strong>• Manutenções:</strong> Agende e registre manutenções</li>
                </ul>
              </div>

              <div className="bg-cyan-50 dark:bg-cyan-950 p-4 rounded-lg border border-cyan-200 dark:border-cyan-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Use o simulador de viagens para planejar custos antes de viajar!
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de veículos</p>
              </div>
            </CardContent>
          </Card>

          {/* Reformas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hammer className="h-5 w-5 text-amber-500" />
                Reformas
              </CardTitle>
              <CardDescription>Gerencie projetos de reforma e construção</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Controle orçamentos, gastos e progresso de reformas e projetos de construção.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Projeto:</strong> Cadastre novas reformas</li>
                  <li><strong>• Orçamento:</strong> Defina o valor planejado</li>
                  <li><strong>• Controle de Gastos:</strong> Registre despesas do projeto</li>
                  <li><strong>• Status:</strong> Planejamento, Em Andamento, Concluído</li>
                  <li><strong>• Datas:</strong> Início e previsão de término</li>
                  <li><strong>• Progresso:</strong> Acompanhe quanto já foi gasto vs orçamento</li>
                </ul>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Mantenha o orçamento atualizado para evitar surpresas financeiras!
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de reformas</p>
              </div>
            </CardContent>
          </Card>

          {/* Viagens */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5 text-sky-500" />
                Viagens
              </CardTitle>
              <CardDescription>Planeje e controle gastos de viagens</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Organize suas viagens, defina orçamentos e acompanhe todos os gastos durante o período.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">✨ Funcionalidades:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Viagem:</strong> Cadastre novos destinos</li>
                  <li><strong>• Orçamento:</strong> Defina quanto pretende gastar</li>
                  <li><strong>• Período:</strong> Data de início e fim da viagem</li>
                  <li><strong>• Despesas:</strong> Registre gastos durante a viagem</li>
                  <li><strong>• Controle:</strong> Compare gasto real vs orçamento</li>
                  <li><strong>• Destino:</strong> Registre para onde está indo</li>
                </ul>
              </div>

              <div className="bg-sky-50 dark:bg-sky-950 p-4 rounded-lg border border-sky-200 dark:border-sky-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Planeje com antecedência para aproveitar melhor seu orçamento de viagem!
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da gestão de viagens</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ANÁLISES */}
        <TabsContent value="analysis" className="space-y-6">
          
          {/* Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-violet-500" />
                Analytics
              </CardTitle>
              <CardDescription>Análises detalhadas das suas finanças</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Visualize gráficos e relatórios detalhados sobre seus hábitos financeiros.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📊 Análises Disponíveis:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Gastos por Categoria:</strong> Veja onde seu dinheiro está indo</li>
                  <li><strong>• Evolução Temporal:</strong> Acompanhe tendências ao longo do tempo</li>
                  <li><strong>• Comparação de Períodos:</strong> Compare meses/anos diferentes</li>
                  <li><strong>• Receitas vs Despesas:</strong> Análise de fluxo de caixa</li>
                  <li><strong>• Gráficos Interativos:</strong> Visualizações dinâmicas</li>
                  <li><strong>• Exportação:</strong> Exporte relatórios para análise externa</li>
                </ul>
              </div>

              <div className="bg-violet-50 dark:bg-violet-950 p-4 rounded-lg border border-violet-200 dark:border-violet-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Use os filtros de período para identificar padrões de gastos sazonais.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui prints dos gráficos de analytics</p>
              </div>
            </CardContent>
          </Card>

          {/* Análise Mensal */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-teal-500" />
                Análise Mensal
              </CardTitle>
              <CardDescription>Resumo detalhado mês a mês</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Visualize um resumo completo das suas finanças mês a mês.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📊 Informações Exibidas:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Total de Receitas:</strong> Soma de todas as entradas do mês</li>
                  <li><strong>• Total de Despesas:</strong> Soma de todas as saídas do mês</li>
                  <li><strong>• Saldo do Mês:</strong> Diferença entre receitas e despesas</li>
                  <li><strong>• Gastos por Categoria:</strong> Distribuição detalhada</li>
                  <li><strong>• Comparação com Mês Anterior:</strong> Evolução percentual</li>
                  <li><strong>• Principais Despesas:</strong> Maiores gastos do período</li>
                </ul>
              </div>

              <div className="bg-teal-50 dark:bg-teal-950 p-4 rounded-lg border border-teal-200 dark:border-teal-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Revise mensalmente para identificar oportunidades de economia.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da análise mensal</p>
              </div>
            </CardContent>
          </Card>

          {/* Previsto vs Realizado */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-fuchsia-500" />
                Previsto vs Realizado
              </CardTitle>
              <CardDescription>Compare planejamento com execução</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Compare suas previsões financeiras com os valores realmente gastos/recebidos.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📊 Análises Disponíveis:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Comparação por Categoria:</strong> Previsto vs realizado por categoria</li>
                  <li><strong>• Variação Percentual:</strong> Quanto você desviou do planejado</li>
                  <li><strong>• Alertas:</strong> Identifique categorias com gastos acima do previsto</li>
                  <li><strong>• Gráficos Comparativos:</strong> Visualização lado a lado</li>
                  <li><strong>• Histórico:</strong> Acompanhe a precisão do seu planejamento</li>
                </ul>
              </div>

              <div className="bg-fuchsia-50 dark:bg-fuchsia-950 p-4 rounded-lg border border-fuchsia-200 dark:border-fuchsia-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Use esta análise para ajustar suas previsões e melhorar o planejamento futuro.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da comparação previsto vs realizado</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ADMINISTRAÇÃO */}
        <TabsContent value="admin" className="space-y-6">
          
          {/* Configurações */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-slate-500" />
                Configurações
              </CardTitle>
              <CardDescription>Personalize e configure o sistema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Gerencie configurações gerais, backup e sincronização de dados.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">⚙️ Opções Disponíveis:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Gerenciar Categorias:</strong> Acesso rápido à gestão de categorias</li>
                  <li><strong>• Importar Dados:</strong> Importe transações em massa via CSV</li>
                  <li><strong>• Backup Google Drive:</strong> Sincronize automaticamente com a nuvem</li>
                  <li><strong>• Backup Local:</strong> Exporte/importe dados em arquivo JSON</li>
                  <li><strong>• Histórico de Backups:</strong> Restaure versões anteriores</li>
                  <li><strong>• Trocar Conta Google:</strong> Altere a conta de sincronização</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">☁️ Backup e Sincronização:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Automático:</strong> Dados salvos automaticamente no Google Drive</li>
                  <li><strong>• Manual:</strong> Crie backups versionados quando quiser</li>
                  <li><strong>• Restauração:</strong> Restaure o último backup ou escolha do histórico</li>
                  <li><strong>• Local:</strong> Exporte para arquivo JSON no seu computador</li>
                  <li><strong>• Importação:</strong> Restaure dados de arquivo local</li>
                </ul>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Faça backups manuais antes de grandes alterações nos dados!
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui prints da página de configurações</p>
              </div>
            </CardContent>
          </Card>

          {/* Painel Admin */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-red-600" />
                Painel Administrativo
              </CardTitle>
              <CardDescription>Gestão completa do sistema (apenas administradores)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Área exclusiva para administradores gerenciarem usuários, licenças e planos.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">👥 Gestão de Usuários:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Listar Usuários:</strong> Visualize todos os usuários cadastrados</li>
                  <li><strong>• Aprovar/Rejeitar:</strong> Gerencie solicitações de acesso</li>
                  <li><strong>• Alterar Status:</strong> Ative, suspenda ou desative contas</li>
                  <li><strong>• Definir Permissões:</strong> Atribua roles (usuário, diretor, admin)</li>
                  <li><strong>• Visualizar Detalhes:</strong> Informações completas de cada usuário</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">🎫 Gestão de Licenças:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Licença:</strong> Atribua licenças aos usuários</li>
                  <li><strong>• Planos Disponíveis:</strong> 30 dias, 12 meses, 24 meses, 36 meses</li>
                  <li><strong>• Status:</strong> Ativa, Expirada, Trial, Suspensa</li>
                  <li><strong>• Renovação:</strong> Configure renovação automática</li>
                  <li><strong>• Histórico:</strong> Acompanhe todas as licenças do usuário</li>
                  <li><strong>• Chaves Únicas:</strong> Cada licença possui uma chave exclusiva</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">💳 Gestão de Planos:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Criar Plano:</strong> Defina novos planos de licença</li>
                  <li><strong>• Configurar Preços:</strong> Estabeleça valores para cada plano</li>
                  <li><strong>• Duração:</strong> Configure período de validade</li>
                  <li><strong>• Features:</strong> Defina recursos incluídos em cada plano</li>
                  <li><strong>• Ativar/Desativar:</strong> Controle disponibilidade de planos</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">🔍 Diagnósticos:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Status do Sistema:</strong> Verifique saúde do sistema</li>
                  <li><strong>• Logs:</strong> Acesse logs de erros e atividades</li>
                  <li><strong>• Estatísticas:</strong> Métricas de uso do sistema</li>
                  <li><strong>• Conexões:</strong> Monitore integrações (Google Drive, etc.)</li>
                </ul>
              </div>

              <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm">
                  ⚠️ <strong>Atenção:</strong> Esta área é restrita a administradores. Alterações aqui afetam todos os usuários do sistema.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui prints do painel administrativo</p>
              </div>
            </CardContent>
          </Card>

          {/* Perfil do Usuário */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Perfil do Usuário
              </CardTitle>
              <CardDescription>Gerencie suas informações pessoais</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Visualize e edite suas informações de perfil e configurações de conta.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">👤 Informações do Perfil:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Nome:</strong> Seu nome completo</li>
                  <li><strong>• Email:</strong> Endereço de email cadastrado</li>
                  <li><strong>• Foto:</strong> Avatar do perfil (Google ou upload)</li>
                  <li><strong>• Status da Conta:</strong> Ativa, Pendente, Suspensa</li>
                  <li><strong>• Licença:</strong> Status e validade da sua licença</li>
                  <li><strong>• Data de Cadastro:</strong> Quando você se registrou</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">🔐 Segurança:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>• Alterar Senha:</strong> Atualize sua senha de acesso</li>
                  <li><strong>• Autenticação Google:</strong> Login via conta Google</li>
                  <li><strong>• Sessões Ativas:</strong> Gerencie dispositivos conectados</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Mantenha suas informações atualizadas para melhor experiência no sistema.
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da página de perfil</p>
              </div>
            </CardContent>
          </Card>

          {/* Importação de Dados */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                Importação de Dados
              </CardTitle>
              <CardDescription>Importe transações em massa</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Importe múltiplas transações de uma vez usando arquivos CSV.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📥 Como Importar:</h4>
                <ul className="space-y-2 text-sm">
                  <li><strong>1. Prepare o Arquivo:</strong> Crie um CSV com as colunas necessárias</li>
                  <li><strong>2. Selecione o Arquivo:</strong> Faça upload do CSV</li>
                  <li><strong>3. Mapeie os Campos:</strong> Associe colunas do CSV aos campos do sistema</li>
                  <li><strong>4. Revise:</strong> Confira os dados antes de importar</li>
                  <li><strong>5. Importe:</strong> Confirme para adicionar as transações</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">📋 Formato do CSV:</h4>
                <div className="bg-muted p-3 rounded text-xs font-mono">
                  data,descricao,valor,tipo,categoria<br/>
                  2024-01-15,Supermercado,250.00,despesa,Alimentação<br/>
                  2024-01-20,Salário,5000.00,receita,Salário
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm">
                  💡 <strong>Dica:</strong> Exporte suas transações atuais para ver o formato correto do CSV!
                </p>
              </div>

              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-semibold">📸 Adicione aqui um print da página de importação</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Seção de Ajuda Adicional */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>❓ Precisa de Mais Ajuda?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="font-semibold">📧 Suporte</h3>
              <p className="text-sm text-muted-foreground">
                Entre em contato com o administrador do sistema para dúvidas ou problemas técnicos.
              </p>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-semibold">🎓 Tutoriais</h3>
              <p className="text-sm text-muted-foreground">
                Explore cada módulo do sistema para descobrir todas as funcionalidades disponíveis.
              </p>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-semibold">💾 Backup Regular</h3>
              <p className="text-sm text-muted-foreground">
                Lembre-se de fazer backups regulares dos seus dados, especialmente antes de grandes alterações.
              </p>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-semibold">🔒 Segurança</h3>
              <p className="text-sm text-muted-foreground">
                Seus dados são criptografados e armazenados com segurança. Nunca compartilhe sua senha.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground py-8">
        <p>Finanças Zen - Sistema de Gestão Financeira Pessoal</p>
        <p className="mt-1">Versão 1.0 - Desenvolvido com ❤️</p>
      </div>
    </div>
  );
}
