"use client";

import * as React from 'react';
import { DueDateAlerts } from '@/components/alerts/due-date-alerts';

export default function AlertsPage() {
  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Alertas de Vencimento</h1>
        <p className="text-muted-foreground mt-1">
          Acompanhe suas contas próximas do vencimento e sincronize com o Google Calendar
        </p>
      </div>
      
      <DueDateAlerts />
    </div>
  );
}
