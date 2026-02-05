'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Crown, Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function MakeAdminPage() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { update } = useSession();

  const handleMakeAdmin = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/make-admin', {
        method: 'POST',
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          title: 'Sucesso!',
          description: 'Você foi promovido para administrador. Atualizando sessão...',
        });
        
        // Atualizar a sessão imediatamente
        await update();
        
        // Redirecionar para a página de usuários admin para confirmar acesso
        setTimeout(() => {
          window.location.href = '/admin/users';
        }, 1000);
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro',
          description: result.error || 'Erro ao promover usuário',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Erro ao conectar com o servidor',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <Crown className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
          <CardTitle>Promover para Admin</CardTitle>
          <CardDescription>
            Clique no botão abaixo para se tornar administrador e acessar o menu de gestão de usuários e planos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleMakeAdmin} 
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Promovendo...
              </>
            ) : (
              <>
                <Crown className="w-4 h-4 mr-2" />
                Tornar-se Admin
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
