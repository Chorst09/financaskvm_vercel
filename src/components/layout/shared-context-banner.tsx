'use client';

import { useActiveUserId } from '@/hooks/useActiveUserId';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, Edit, Shield, Info } from 'lucide-react';

export function SharedContextBanner() {
  const { isSharedData, sharedAccess, isViewer, isEditor, isAdmin } = useActiveUserId();

  if (!isSharedData || !sharedAccess) return null;

  const getIcon = () => {
    if (isViewer) return <Eye className="h-4 w-4" />;
    if (isEditor) return <Edit className="h-4 w-4" />;
    if (isAdmin) return <Shield className="h-4 w-4" />;
    return <Info className="h-4 w-4" />;
  };

  const getMessage = () => {
    const ownerName = sharedAccess.ownerName;
    if (isViewer) {
      return `Você está visualizando as finanças de ${ownerName} (somente leitura)`;
    }
    if (isEditor) {
      return `Você está editando as finanças de ${ownerName}`;
    }
    if (isAdmin) {
      return `Você está gerenciando as finanças de ${ownerName} (acesso total)`;
    }
    return `Você está acessando as finanças de ${ownerName}`;
  };

  return (
    <Alert className="mb-4 border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
      <div className="flex items-center gap-2">
        {getIcon()}
        <AlertDescription className="text-sm">
          {getMessage()}
        </AlertDescription>
      </div>
    </Alert>
  );
}
