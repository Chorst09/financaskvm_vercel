"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  Bell, 
  Calendar as CalendarIcon, 
  Clock, 
  TrendingDown, 
  TrendingUp,
  X,
  CheckCircle,
  CreditCard
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { signIn } from 'next-auth/react';

interface DueDateAlert {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  dueDate: string;
  daysUntilDue?: number;
  daysOverdue?: number;
  severity: 'critical' | 'high' | 'medium';
  isCardBill?: boolean;
  creditCardId?: string;
  creditCardName?: string;
}

interface CreditCardSummary {
  id: string;
  name: string;
  totalAmount: number;
  itemCount: number;
  dueDate: string;
  daysUntilDue?: number;
  items: DueDateAlert[];
}

interface AlertsData {
  alerts: {
    overdue: DueDateAlert[];
    today: DueDateAlert[];
    upcoming: DueDateAlert[];
    creditCards: DueDateAlert[];
  };
  summary: {
    total: number;
    overdue: number;
    today: number;
    upcoming: number;
    creditCards: number;
    totalAmount: {
      overdue: number;
      today: number;
      upcoming: number;
      creditCards: number;
    };
  };
}

export function DueDateAlerts() {
  const [alertsData, setAlertsData] = React.useState<AlertsData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [dismissed, setDismissed] = React.useState<Set<string>>(new Set());
  const [paying, setPaying] = React.useState<Set<string>>(new Set());
  const [error, setError] = React.useState<string | null>(null);
  const [daysFilter, setDaysFilter] = React.useState<number>(7);
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(new Set());
  const [expandedCards, setExpandedCards] = React.useState<Set<string>>(new Set());
  const [googleConnected, setGoogleConnected] = React.useState<boolean | null>(null);
  const [googleEmail, setGoogleEmail] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    fetchAlerts();
    checkGoogleConnection();
    // Atualizar a cada 5 minutos
    const interval = setInterval(fetchAlerts, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [daysFilter]); // Recarregar quando mudar o filtro

  const checkGoogleConnection = async () => {
    try {
      const response = await fetch('/api/auth/google-status');
      if (response.ok) {
        const data = await response.json();
        setGoogleConnected(data.connected);
        setGoogleEmail(data.email);
      }
    } catch (error) {
      console.error('Erro ao verificar conexão Google:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      setError(null);
      const response = await fetch(`/api/alerts/due-dates?days=${daysFilter}`);
      if (response.ok) {
        const data = await response.json();
        setAlertsData(data);
      } else {
        console.error('Erro ao buscar alertas:', response.status);
        setError('Não foi possível carregar os alertas');
      }
    } catch (error) {
      console.error('Erro ao buscar alertas:', error);
      setError('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = (alertId: string) => {
    setDismissed(prev => new Set(prev).add(alertId));
  };

  const handleMarkAsPaid = async (alert: DueDateAlert) => {
    try {
      setPaying(prev => new Set(prev).add(alert.id));
      
      // Não marcar faturas de cartão como pagas (são apenas lembretes)
      if (alert.isCardBill) {
        toast({
          title: "ℹ️ Fatura de Cartão",
          description: "Faturas de cartão são apenas lembretes. Registre o pagamento manualmente se necessário.",
        });
        handleDismiss(alert.id);
        return;
      }
      
      // Criar transação marcando como paga
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: alert.description,
          amount: alert.amount,
          type: alert.type,
          categoryName: alert.category,
          date: new Date().toISOString(),
          status: 'completed',
        }),
      });

      if (response.ok) {
        toast({
          title: "✅ Marcado como pago!",
          description: `${alert.description} foi registrado como pago.`,
        });
        
        // Remover da lista de alertas
        handleDismiss(alert.id);
        
        // Atualizar lista
        fetchAlerts();
      } else {
        const error = await response.json();
        console.error('Erro ao marcar como pago:', error);
        toast({
          variant: "destructive",
          title: "Erro ao marcar como pago",
          description: error.error || "Não foi possível registrar o pagamento.",
        });
      }
    } catch (error) {
      console.error('Erro ao marcar como pago:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao marcar como pago.",
      });
    } finally {
      setPaying(prev => {
        const newSet = new Set(prev);
        newSet.delete(alert.id);
        return newSet;
      });
    }
  };

  const handleSyncToCalendar = async (alertIds: string[]) => {
    try {
      // Filtrar apenas IDs de previsões (não incluir faturas de cartão)
      const forecastIds = alertIds.filter(id => !id.startsWith('card-'));
      
      if (forecastIds.length === 0) {
        toast({
          title: "ℹ️ Nenhuma previsão para sincronizar",
          description: "Faturas de cartão não podem ser sincronizadas diretamente.",
        });
        return;
      }

      console.log('🔄 Sincronizando com Google Calendar...');
      console.log('   IDs:', forecastIds);

      const response = await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forecastIds }),
      });

      const data = await response.json();
      console.log('   Resposta:', data);

      if (response.ok) {
        toast({
          title: "✅ Sincronizado com sucesso!",
          description: `${data.synced} evento(s) adicionado(s) ao Google Calendar.`,
        });
      } else {
        console.error('Erro na resposta:', data);
        
        // Mensagem mais clara para o usuário
        let errorMessage = data.error || "Não foi possível sincronizar com o Google Calendar.";
        
        if (data.error && data.error.includes('conectado com o Google')) {
          errorMessage = "Você precisa conectar sua conta Google primeiro. Clique em '⚙️ Configurar Google' acima e faça login com sua conta Google.";
        }
        
        toast({
          variant: "destructive",
          title: "Erro ao sincronizar",
          description: errorMessage,
          duration: 7000,
        });
      }
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao sincronizar com o Google Calendar.",
      });
    }
  };

  const handleDisconnectGoogle = async () => {
    try {
      const response = await fetch('/api/auth/google-disconnect', {
        method: 'POST',
      });

      if (response.ok) {
        setGoogleConnected(false);
        setGoogleEmail(null);
        toast({
          title: "✅ Desconectado",
          description: "Sua conta Google foi desconectada com sucesso.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível desconectar a conta Google.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao desconectar conta Google.",
      });
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  const toggleCard = (cardId: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  };

  // Agrupar compras de cartão por cartão
  const groupCreditCardPurchases = (alerts: DueDateAlert[]): CreditCardSummary[] => {
    const cardMap = new Map<string, CreditCardSummary>();
    
    alerts.forEach(alert => {
      if (alert.creditCardId) {
        const existing = cardMap.get(alert.creditCardId);
        if (existing) {
          existing.totalAmount += Math.abs(alert.amount);
          existing.itemCount += 1;
          existing.items.push(alert);
        } else {
          cardMap.set(alert.creditCardId, {
            id: alert.creditCardId,
            name: alert.creditCardName || 'Cartão',
            totalAmount: Math.abs(alert.amount),
            itemCount: 1,
            dueDate: alert.dueDate,
            daysUntilDue: alert.daysUntilDue,
            items: [alert],
          });
        }
      }
    });
    
    return Array.from(cardMap.values());
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Alertas de Vencimento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Carregando alertas...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
            <Bell className="h-5 w-5" />
            Alertas de Vencimento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-yellow-600 dark:text-yellow-400">
            ⚠️ {error}
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchAlerts}
            className="mt-2"
          >
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!alertsData || alertsData.summary.total === 0) {
    return (
      <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
            <Bell className="h-5 w-5" />
            Alertas de Vencimento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-600 dark:text-green-400">
            ✅ Nenhum vencimento próximo. Tudo em dia!
          </p>
        </CardContent>
      </Card>
    );
  }

  const visibleAlerts = {
    overdue: alertsData.alerts.overdue.filter(a => !dismissed.has(a.id)),
    today: alertsData.alerts.today.filter(a => !dismissed.has(a.id)),
    upcoming: alertsData.alerts.upcoming.filter(a => !dismissed.has(a.id)),
    creditCards: alertsData.alerts.creditCards?.filter(a => !dismissed.has(a.id)) || [],
  };

  // Separar compras de cartão das outras despesas
  const creditCardPurchases = {
    overdue: visibleAlerts.overdue.filter(a => a.creditCardId),
    today: visibleAlerts.today.filter(a => a.creditCardId),
    upcoming: visibleAlerts.upcoming.filter(a => a.creditCardId),
  };

  const otherAlerts = {
    overdue: visibleAlerts.overdue.filter(a => !a.creditCardId),
    today: visibleAlerts.today.filter(a => !a.creditCardId),
    upcoming: visibleAlerts.upcoming.filter(a => !a.creditCardId),
  };

  // Agrupar compras por cartão
  const groupedCards = {
    overdue: groupCreditCardPurchases(creditCardPurchases.overdue),
    today: groupCreditCardPurchases(creditCardPurchases.today),
    upcoming: groupCreditCardPurchases(creditCardPurchases.upcoming),
  };

  const daysOptions = [
    { value: 1, label: '1 dia' },
    { value: 2, label: '2 dias' },
    { value: 3, label: '3 dias' },
    { value: 7, label: '7 dias' },
    { value: 15, label: '15 dias' },
    { value: 30, label: '30 dias' },
  ];

  const renderCardSummary = (cardSummary: CreditCardSummary, severity: 'critical' | 'high' | 'medium') => {
    const isExpanded = expandedCards.has(cardSummary.id);
    
    const severityConfig = {
      critical: {
        bg: 'bg-red-50 dark:bg-red-950/20',
        border: 'border-red-200 dark:border-red-800',
        text: 'text-red-700 dark:text-red-400',
        badge: 'destructive' as const,
      },
      high: {
        bg: 'bg-orange-50 dark:bg-orange-950/20',
        border: 'border-orange-200 dark:border-orange-800',
        text: 'text-orange-700 dark:text-orange-400',
        badge: 'default' as const,
      },
      medium: {
        bg: 'bg-blue-50 dark:bg-blue-950/20',
        border: 'border-blue-200 dark:border-blue-800',
        text: 'text-blue-700 dark:text-blue-400',
        badge: 'secondary' as const,
      },
    };

    const config = severityConfig[severity];

    return (
      <Alert key={cardSummary.id} className={cn(config.bg, config.border)}>
        <CreditCard className={cn("h-4 w-4", config.text)} />
        <AlertTitle className={config.text}>
          Fatura {cardSummary.name}
        </AlertTitle>
        <AlertDescription className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">
              Total: <strong>R$ {cardSummary.totalAmount.toFixed(2)}</strong>
            </span>
            <Badge variant={config.badge} className="text-xs">
              {cardSummary.itemCount} {cardSummary.itemCount === 1 ? 'compra' : 'compras'}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <CalendarIcon className="h-3 w-3" />
            <span>
              Vencimento: {format(new Date(cardSummary.dueDate), "dd/MM/yyyy", { locale: ptBR })}
            </span>
            {cardSummary.daysUntilDue !== undefined && (
              <Badge variant="outline" className="text-xs">
                {cardSummary.daysUntilDue === 0 ? 'Hoje' : `${cardSummary.daysUntilDue} ${cardSummary.daysUntilDue === 1 ? 'dia' : 'dias'}`}
              </Badge>
            )}
          </div>
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => toggleCard(cardSummary.id)}
            className="w-full gap-2"
          >
            {isExpanded ? '▼' : '▶'} Visualizar Compras ({cardSummary.itemCount})
          </Button>
          
          {isExpanded && (
            <div className="mt-2 space-y-1 pl-4 border-l-2 border-gray-300">
              {cardSummary.items.map(item => (
                <div key={item.id} className="text-sm flex justify-between">
                  <span>{item.description}</span>
                  <span className="font-medium">R$ {Math.abs(item.amount).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </AlertDescription>
      </Alert>
    );
  };

  const renderAlert = (alert: DueDateAlert) => {
    const isIncome = alert.type === 'income';
    const Icon = alert.isCardBill ? CreditCard : (isIncome ? TrendingUp : TrendingDown);
    
    const severityConfig = {
      critical: {
        bg: 'bg-red-50 dark:bg-red-950/20',
        border: 'border-red-200 dark:border-red-800',
        text: 'text-red-700 dark:text-red-400',
        badge: 'destructive' as const,
      },
      high: {
        bg: 'bg-orange-50 dark:bg-orange-950/20',
        border: 'border-orange-200 dark:border-orange-800',
        text: 'text-orange-700 dark:text-orange-400',
        badge: 'default' as const,
      },
      medium: {
        bg: 'bg-blue-50 dark:bg-blue-950/20',
        border: 'border-blue-200 dark:border-blue-800',
        text: 'text-blue-700 dark:text-blue-400',
        badge: 'secondary' as const,
      },
    };

    const config = severityConfig[alert.severity];

    return (
      <Alert key={alert.id} className={cn(config.bg, config.border, 'relative')}>
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-6 w-6 p-0"
          onClick={() => handleDismiss(alert.id)}
        >
          <X className="h-4 w-4" />
        </Button>
        
        <Icon className={cn("h-4 w-4", config.text)} />
        <AlertTitle className={config.text}>
          {alert.description}
        </AlertTitle>
        <AlertDescription className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">
              {isIncome ? 'Receita' : 'Despesa'}: <strong>R$ {Math.abs(alert.amount).toFixed(2)}</strong>
            </span>
            <Badge variant={config.badge} className="text-xs">
              {alert.category}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <CalendarIcon className="h-3 w-3" />
            <span>
              {format(new Date(alert.dueDate), "dd/MM/yyyy", { locale: ptBR })}
            </span>
            {alert.daysOverdue !== undefined && (
              <Badge variant="destructive" className="text-xs">
                {alert.daysOverdue} {alert.daysOverdue === 1 ? 'dia' : 'dias'} atrasado
              </Badge>
            )}
            {alert.daysUntilDue !== undefined && (
              <Badge variant="outline" className="text-xs">
                {alert.daysUntilDue === 0 ? 'Hoje' : `${alert.daysUntilDue} ${alert.daysUntilDue === 1 ? 'dia' : 'dias'}`}
              </Badge>
            )}
          </div>
          
          <div className="flex gap-2 mt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleMarkAsPaid(alert)}
              disabled={paying.has(alert.id)}
              className="gap-2"
            >
              {paying.has(alert.id) ? (
                <>Processando...</>
              ) : (
                <>
                  <CheckCircle className="h-3 w-3" />
                  Marcar como Pago
                </>
              )}
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Alertas de Vencimento
                {alertsData.summary.total > 0 && (
                  <Badge variant="destructive">{alertsData.summary.total}</Badge>
                )}
              </CardTitle>
              <CardDescription>
                Acompanhe os vencimentos próximos e atrasados
              </CardDescription>
            </div>
            
            {alertsData.summary.total > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const allIds = [
                        ...visibleAlerts.overdue,
                        ...visibleAlerts.today,
                        ...visibleAlerts.upcoming,
                      ].map(a => a.id).filter(id => !id.startsWith('card-')); // Excluir IDs de cartão
                      handleSyncToCalendar(allIds);
                    }}
                    className="gap-2"
                    disabled={googleConnected === false}
                  >
                    <CalendarIcon className="h-4 w-4" />
                    Sincronizar com Google Calendar
                  </Button>
                  {googleConnected === false && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => signIn('google', { 
                        callbackUrl: '/alerts',
                        prompt: 'select_account'
                      })}
                      className="gap-2 text-xs"
                    >
                      ⚙️ Conectar com Google
                    </Button>
                  )}
                </div>
                {googleConnected === true && googleEmail && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-green-500"></span>
                      Conectado: {googleEmail}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDisconnectGoogle}
                      className="h-6 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      Desconectar
                    </Button>
                  </div>
                )}
                {googleConnected === false && (
                  <div className="flex items-center gap-2 text-xs text-orange-600">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                      Não conectado ao Google
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Filtro de dias */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Mostrar vencimentos em:</span>
            {daysOptions.map(option => (
              <Button
                key={option.value}
                variant={daysFilter === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => setDaysFilter(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Vencidos */}
        {(otherAlerts.overdue.length > 0 || groupedCards.overdue.length > 0) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <h3 className="font-semibold text-red-600 dark:text-red-400">
                  Vencidos ({otherAlerts.overdue.length + groupedCards.overdue.reduce((sum, c) => sum + c.itemCount, 0)})
                </h3>
                <span className="text-sm text-muted-foreground">
                  Total: R$ {(
                    otherAlerts.overdue.reduce((sum, item) => sum + Math.abs(item.amount), 0) +
                    groupedCards.overdue.reduce((sum, c) => sum + c.totalAmount, 0)
                  ).toFixed(2)}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleSection('overdue')}
              >
                {expandedSections.has('overdue') ? '▼ Ocultar' : '▶ Visualizar Vencimentos'}
              </Button>
            </div>
            
            {expandedSections.has('overdue') && (
              <>
                {groupedCards.overdue.map(card => renderCardSummary(card, 'critical'))}
                {otherAlerts.overdue.map(renderAlert)}
              </>
            )}
          </div>
        )}

        {/* Hoje */}
        {(otherAlerts.today.length > 0 || groupedCards.today.length > 0) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-orange-600" />
                <h3 className="font-semibold text-orange-600 dark:text-orange-400">
                  Vence Hoje ({otherAlerts.today.length + groupedCards.today.reduce((sum, c) => sum + c.itemCount, 0)})
                </h3>
                <span className="text-sm text-muted-foreground">
                  Total: R$ {(
                    otherAlerts.today.reduce((sum, item) => sum + Math.abs(item.amount), 0) +
                    groupedCards.today.reduce((sum, c) => sum + c.totalAmount, 0)
                  ).toFixed(2)}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleSection('today')}
              >
                {expandedSections.has('today') ? '▼ Ocultar' : '▶ Visualizar Vencimentos'}
              </Button>
            </div>
            
            {expandedSections.has('today') && (
              <>
                {groupedCards.today.map(card => renderCardSummary(card, 'high'))}
                {otherAlerts.today.map(renderAlert)}
              </>
            )}
          </div>
        )}

        {/* Próximos */}
        {(otherAlerts.upcoming.length > 0 || groupedCards.upcoming.length > 0) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-blue-600 dark:text-blue-400">
                  Próximos {daysFilter} {daysFilter === 1 ? 'dia' : 'dias'} ({otherAlerts.upcoming.length + groupedCards.upcoming.reduce((sum, c) => sum + c.itemCount, 0)})
                </h3>
                <span className="text-sm text-muted-foreground">
                  Total: R$ {(
                    otherAlerts.upcoming.reduce((sum, item) => sum + Math.abs(item.amount), 0) +
                    groupedCards.upcoming.reduce((sum, c) => sum + c.totalAmount, 0)
                  ).toFixed(2)}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleSection('upcoming')}
              >
                {expandedSections.has('upcoming') ? '▼ Ocultar' : '▶ Visualizar Vencimentos'}
              </Button>
            </div>
            
            {expandedSections.has('upcoming') && (
              <>
                {groupedCards.upcoming.map(card => renderCardSummary(card, 'medium'))}
                {otherAlerts.upcoming.map(renderAlert)}
              </>
            )}
          </div>
        )}

        {/* Faturas de Cartão */}
        {visibleAlerts.creditCards.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-purple-600" />
                <h3 className="font-semibold text-purple-600 dark:text-purple-400">
                  Faturas de Cartão ({visibleAlerts.creditCards.length})
                </h3>
                <span className="text-sm text-muted-foreground">
                  Total: R$ {alertsData.summary.totalAmount.creditCards.toFixed(2)}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleSection('creditCards')}
              >
                {expandedSections.has('creditCards') ? '▼ Ocultar' : '▶ Visualizar Vencimentos'}
              </Button>
            </div>
            
            {expandedSections.has('creditCards') && visibleAlerts.creditCards.map(renderAlert)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
