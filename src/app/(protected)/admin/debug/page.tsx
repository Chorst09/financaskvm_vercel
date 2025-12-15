'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function DebugPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [userId, setUserId] = useState('');
  const { toast } = useToast();

  const testAuth = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/test-auth');
      const data = await response.json();
      setResults({ type: 'auth', status: response.status, data });
      
      if (response.ok) {
        toast({ title: 'Sucesso', description: 'Autenticação OK' });
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: data.error });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Erro na requisição' });
    } finally {
      setLoading(false);
    }
  };

  const testFull = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/test-full');
      const data = await response.json();
      setResults({ type: 'full', status: response.status, data });
      
      if (response.ok) {
        toast({ title: 'Sucesso', description: 'Teste completo OK' });
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: data.error });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Erro na requisição' });
    } finally {
      setLoading(false);
    }
  };

  const testUserOperation = async (action: string) => {
    if (!userId) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Digite um ID de usuário' });
      return;
    }

    setLoading(true);
    try {
      let response;
      
      if (action === 'get') {
        response = await fetch(`/api/admin/users/${userId}`);
      } else if (action === 'update') {
        response = await fetch(`/api/admin/users/${userId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'rejected' }),
        });
      } else if (action === 'delete') {
        response = await fetch(`/api/admin/users/${userId}`, {
          method: 'DELETE',
        });
      }

      const data = await response?.json();
      setResults({ type: `user-${action}`, status: response?.status, data });
      
      if (response?.ok) {
        toast({ title: 'Sucesso', description: `Operação ${action} realizada` });
      } else {
        toast({ variant: 'destructive', title: 'Erro', description: data?.error || 'Erro na operação' });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Erro na requisição' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Debug - Teste de Funcionalidades</h1>
        <p className="text-muted-foreground">Teste as funcionalidades de autenticação e operações de usuário</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Teste de Autenticação</CardTitle>
            <CardDescription>Verifica se a autenticação está funcionando</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={testAuth} disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Testar Autenticação
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Teste Completo</CardTitle>
            <CardDescription>Testa autenticação + banco de dados</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={testFull} disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Teste Completo
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Teste de Operações de Usuário</CardTitle>
          <CardDescription>Testa as operações que estão falhando</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="userId">ID do Usuário</Label>
            <Input
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Digite o ID do usuário para testar"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button onClick={() => testUserOperation('get')} disabled={loading || !userId}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Buscar Usuário
            </Button>
            <Button onClick={() => testUserOperation('update')} disabled={loading || !userId}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Reprovar Usuário
            </Button>
            <Button onClick={() => testUserOperation('delete')} disabled={loading || !userId} variant="destructive">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Excluir Usuário
            </Button>
          </div>
        </CardContent>
      </Card>

      {results && (
        <Card>
          <CardHeader>
            <CardTitle>Resultado do Teste</CardTitle>
            <CardDescription>
              Tipo: {results.type} | Status: {results.status}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(results.data, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}