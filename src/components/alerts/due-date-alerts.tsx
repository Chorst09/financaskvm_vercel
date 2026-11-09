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
  Check,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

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
}

interface AlertsData {
  alerts: {
    overdue: DueDateAlert[];
    today: DueDateAlert[];
    upcoming: DueDateAlert[];
  };
  summary: {
    total: number;
    overdue: number;
    today: number;
    upcoming: number;
    totalAmount: {
      overdue: number;
      today: number;
      upcoming: number;
    };
  };
}

export function DueDateAlerts() {
  const [alertsData, setAlertsData] = React.useState<AlertsData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const paymentInFlight = React.useRef(new Set<string>());
  const [paying, setPaying] = React.useState<Set<string>>(new Set());
  const [dismissed, setDismissed] = React.useState<Set<string>>(new Set());
  const [paymentError, setPaymentError] = React.useState<{ id: string; message: string } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    fetchAlerts();
    // Atualizar a cada 5 minutos
    const interval = setInterval(fetchAlerts, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Escutar mudanças no localStorage para sincronizar quando previsões são alteradas
  React.useEffect(() => {
    const handleStorageChange = () => {
      console.log('📡 [ALERTS] Detectada mudança nos dados, atualizando alertas...');
      fetchAlerts();
    };

    // Escutar mudanças no localStorage
    window.addEventListener('storage', handleStorageChange);
    
    // Escutar evento customizado para mudanças locais
    window.addEventListener('forecastsUpdated', handleStorageChange);
    window.addEventListener('transactionsUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('forecastsUpdated', handleStorageChange);
      window.removeEventListener('transactionsUpdated', handleStorageChange);
    };
  }, []);

  const fetchAlerts = async () => {
    try {
      setError(null);
      const response = await fetch('/api/alerts/due-dates?days=7', { cache: 'no-store' });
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

  const handlePaid = async (alert: DueDateAlert) => {
    if (paymentInFlight.current.has(alert.id)) return;
    setPaymentError(null);
    paymentInFlight.current.add(alert.id);
    setPaying(new Set(paymentInFlight.current));
    try {
      const response = await fetch(`/api/alerts/due-dates/${encodeURIComponent(alert.id)}/paid`, {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
      });
      if (response.redirected) throw new Error('Sua sessão expirou. Entre novamente para confirmar o pagamento.');
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || 'Não foi possível salvar o pagamento. Tente novamente.');
      }
      setDismissed(prev => new Set(prev).add(alert.id));
      toast({
        title: alert.type === 'income' ? 'Recebimento confirmado!' : 'Pagamento confirmado!',
        description: `${alert.description} — vencimento ${new Date(alert.dueDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}. Alerta removido.`,
      });
      window.dispatchEvent(new Event('forecastsUpdated'));
    } catch (error) {
      setPaymentError({ id: alert.id, message: error instanceof Error ? error.message : 'Tente novamente.' });
      toast({ variant: 'destructive', title: 'Erro ao confirmar pagamento',
        description: error instanceof Error ? error.message : 'Tente novamente.' });
    } finally {
      paymentInFlight.current.delete(alert.id);
      setPaying(new Set(paymentInFlight.current));
    }
  };

  const handleSyncToCalendar = async (alertIds: string[]) => {
    try {
      const response = await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forecastIds: alertIds }),
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Sincronizado com sucesso!",
          description: `${data.synced} evento(s) adicionado(s) ao Google Calendar.`,
        });
      } else {
        const error = await response.json();
        toast({
          variant: "destructive",
          title: "Erro ao sincronizar",
          description: error.error || "Não foi possível sincronizar com o Google Calendar.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao sincronizar com o Google Calendar.",
      });
    }
  };

  const visibleAlerts = {
    overdue: (alertsData?.alerts.overdue ?? []).filter(a => !dismissed.has(a.id)),
    today: (alertsData?.alerts.today ?? []).filter(a => !dismissed.has(a.id)),
    upcoming: (alertsData?.alerts.upcoming ?? []).filter(a => !dismissed.has(a.id)),
  };
  const visibleTotal = visibleAlerts.overdue.length + visibleAlerts.today.length + visibleAlerts.upcoming.length;
  const totalAmount = (items: DueDateAlert[]) => items.reduce((sum, item) => sum + Math.abs(item.amount), 0);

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

  if (!alertsData || visibleTotal === 0) {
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

  const renderAlert = (alert: DueDateAlert) => {
    const isIncome = alert.type === 'income';
    const Icon = isIncome ? TrendingUp : TrendingDown;
    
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
          aria-label={`Ocultar alerta de ${alert.description}`}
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
          
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <CalendarIcon className="h-3 w-3" />
            <span>
              {new Date(alert.dueDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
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
          <Button
            size="sm"
            className="gap-2 bg-green-700 text-white hover:bg-green-800"
            type="button"
            disabled={paying.has(alert.id)}
            onClick={() => handlePaid(alert)}
            aria-label={`Confirmar ${isIncome ? 'recebimento' : 'pagamento'} de ${alert.description}`}
          >
            {paying.has(alert.id) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {paying.has(alert.id) ? 'Salvando...' : isIncome ? 'RECEBIDO' : 'PAGO'}
          </Button>
          {paymentError?.id === alert.id && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">{paymentError.message}</p>
          )}
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Alertas de Vencimento
              {visibleTotal > 0 && (
                <Badge variant="destructive">{visibleTotal}</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Acompanhe os vencimentos próximos e atrasados
            </CardDescription>
          </div>
          
          {visibleTotal > 0 && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchAlerts}
                className="gap-2"
              >
                <Clock className="h-4 w-4" />
                Atualizar
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const allIds = [
                    ...visibleAlerts.overdue,
                    ...visibleAlerts.today,
                    ...visibleAlerts.upcoming,
                  ].map(a => a.id);
                  handleSyncToCalendar(allIds);
                }}
                className="gap-2"
              >
                <CalendarIcon className="h-4 w-4" />
                Sincronizar com Google Calendar
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Vencidos */}
        {visibleAlerts.overdue.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <h3 className="font-semibold text-red-600 dark:text-red-400">
                Vencidos ({visibleAlerts.overdue.length})
              </h3>
              <span className="text-sm text-muted-foreground">
                Total: R$ {totalAmount(visibleAlerts.overdue).toFixed(2)}
              </span>
            </div>
            {visibleAlerts.overdue.map(renderAlert)}
          </div>
        )}

        {/* Hoje */}
        {visibleAlerts.today.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <h3 className="font-semibold text-orange-600 dark:text-orange-400">
                Vence Hoje ({visibleAlerts.today.length})
              </h3>
              <span className="text-sm text-muted-foreground">
                Total: R$ {totalAmount(visibleAlerts.today).toFixed(2)}
              </span>
            </div>
            {visibleAlerts.today.map(renderAlert)}
          </div>
        )}

        {/* Próximos */}
        {visibleAlerts.upcoming.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-blue-600" />
              <h3 className="font-semibold text-blue-600 dark:text-blue-400">
                Próximos 7 dias ({visibleAlerts.upcoming.length})
              </h3>
              <span className="text-sm text-muted-foreground">
                Total: R$ {totalAmount(visibleAlerts.upcoming).toFixed(2)}
              </span>
            </div>
            {visibleAlerts.upcoming.slice(0, 5).map(renderAlert)}
            {visibleAlerts.upcoming.length > 5 && (
              <p className="text-sm text-muted-foreground text-center">
                + {visibleAlerts.upcoming.length - 5} mais vencimentos
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
