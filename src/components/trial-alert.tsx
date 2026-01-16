'use client';

import { useSession } from 'next-auth/react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, Crown } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function TrialAlert() {
  const { data: session } = useSession();
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!session?.user) return;

    const user = session.user as any;
    
    // Verificar se é trial
    if (user.licenseStatus !== 'trial' || !user.trialEndsAt) {
      setShow(false);
      return;
    }

    // Calcular dias restantes
    const now = new Date();
    const trialEnd = new Date(user.trialEndsAt);
    const diffTime = trialEnd.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    setDaysRemaining(diffDays);

    // Mostrar alerta apenas se faltar 5 dias ou menos
    if (diffDays <= 5 && diffDays > 0) {
      setShow(true);
    } else if (diffDays <= 0) {
      // Trial expirado
      setShow(true);
    } else {
      setShow(false);
    }
  }, [session]);

  if (!show || daysRemaining === null) return null;

  // Trial expirado
  if (daysRemaining <= 0) {
    return (
      <Alert className="border-red-500 bg-red-50 dark:bg-red-950 mb-6">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <AlertTitle className="text-red-800 dark:text-red-200 font-bold">
          ❌ Seu período de teste expirou
        </AlertTitle>
        <AlertDescription className="text-red-700 dark:text-red-300">
          <p className="mb-3">
            Para continuar usando o Finanças Zen, você precisa adquirir uma licença.
          </p>
          <Link href="/plans">
            <Button size="sm" className="bg-red-600 hover:bg-red-700">
              <Crown className="w-4 h-4 mr-2" />
              Ver Planos e Preços
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  // Trial expirando em breve
  const getAlertColor = () => {
    if (daysRemaining === 1) return 'border-red-500 bg-red-50 dark:bg-red-950';
    if (daysRemaining <= 2) return 'border-orange-500 bg-orange-50 dark:bg-orange-950';
    return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950';
  };

  const getTextColor = () => {
    if (daysRemaining === 1) return 'text-red-800 dark:text-red-200';
    if (daysRemaining <= 2) return 'text-orange-800 dark:text-orange-200';
    return 'text-yellow-800 dark:text-yellow-200';
  };

  const getIconColor = () => {
    if (daysRemaining === 1) return 'text-red-600';
    if (daysRemaining <= 2) return 'text-orange-600';
    return 'text-yellow-600';
  };

  return (
    <Alert className={`${getAlertColor()} mb-6`}>
      <Clock className={`h-5 w-5 ${getIconColor()}`} />
      <AlertTitle className={`${getTextColor()} font-bold`}>
        ⏰ Seu período de teste expira em {daysRemaining} {daysRemaining === 1 ? 'dia' : 'dias'}
      </AlertTitle>
      <AlertDescription className={getTextColor()}>
        <p className="mb-3">
          Não perca o acesso! Escolha um plano agora e continue organizando suas finanças com tranquilidade.
        </p>
        <div className="flex gap-2">
          <Link href="/plans">
            <Button size="sm" variant="default">
              <Crown className="w-4 h-4 mr-2" />
              Ver Planos
            </Button>
          </Link>
          <Link href="/profile">
            <Button size="sm" variant="outline">
              Ver Detalhes do Trial
            </Button>
          </Link>
        </div>
      </AlertDescription>
    </Alert>
  );
}
