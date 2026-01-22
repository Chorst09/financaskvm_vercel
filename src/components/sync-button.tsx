"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Database, Trash2 } from 'lucide-react';

export function SyncButton() {
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState('');

  const handleForceSync = async () => {
    setSyncing(true);
    setMessage('');

    try {
      // Definir flag para forçar sincronização
      localStorage.setItem('financasZen_forceSync', 'true');
      
      setMessage('🔄 Sincronização forçada iniciada...');
      
      // Recarregar a página para aplicar a sincronização
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error) {
      console.error('Erro na sincronização:', error);
      setMessage('❌ Erro na sincronização');
      setSyncing(false);
    }
  };

  const handleClearAndSync = () => {
    setSyncing(true);
    setMessage('🧹 Limpando localStorage...');

    // Limpar dados específicos
    const keysToRemove = [
      'financasZenVehicles',
      'financasZenForecastItems',
      'financasZenVehicleExpenses'
    ];

    let removed = 0;
    keysToRemove.forEach(key => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
        removed++;
      }
    });

    // Limpar todas as chaves que começam com financasZen
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('financasZen') && !keysToRemove.includes(key)) {
        localStorage.removeItem(key);
        removed++;
      }
    });

    setMessage(`✅ ${removed} chaves removidas. Recarregando...`);
    
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-2 p-4 border rounded-lg bg-muted/50">
      <h3 className="font-semibold text-sm">🔄 Sincronização de Dados</h3>
      
      <div className="flex gap-2">
        <Button
          onClick={handleForceSync}
          disabled={syncing}
          size="sm"
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          Forçar Sync
        </Button>
        
        <Button
          onClick={handleClearAndSync}
          disabled={syncing}
          size="sm"
          variant="outline"
          className="flex items-center gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Limpar & Sync
        </Button>
      </div>

      {message && (
        <p className="text-xs text-muted-foreground mt-1">
          {message}
        </p>
      )}
      
      <p className="text-xs text-muted-foreground">
        Use se os dados não estiverem aparecendo corretamente.
      </p>
    </div>
  );
}