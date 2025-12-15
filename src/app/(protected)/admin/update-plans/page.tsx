'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

export default function UpdatePlansPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const updatePlans = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/update-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        toast({
          title: 'Sucesso',
          description: 'Planos atualizados com sucesso!',
        });
      } else {
        throw new Error(data.error || 'Erro ao atualizar planos');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Atualizar Planos</h1>
        <p className="text-muted-foreground">
          Force a atualização dos valores dos planos para os valores corretos
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Atualização de Planos
          </CardTitle>
          <CardDescription>
            Esta ação irá atualizar todos os planos com os valores corretos:
            <br />• 30 Dias: R$ 29,90
            <br />• 12 Meses: R$ 299,90
            <br />• 24 Meses: R$ 499,90
            <br />• 36 Meses: R$ 699,90
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={updatePlans}
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Atualizando...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Atualizar Planos Agora
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              Resultado da Atualização
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Ações Realizadas:</h4>
                <ul className="space-y-1">
                  {result.results?.map((item: any, index: number) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      {item.action === 'updated' ? 'Atualizado' : 'Criado'}: {item.plan.displayName} - R$ {item.plan.price.toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Planos Finais:</h4>
                <div className="grid gap-2 md:grid-cols-2">
                  {result.finalPlans?.map((plan: any) => (
                    <div key={plan.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="font-medium">{plan.displayName}</div>
                      <div className="text-sm text-gray-600">
                        R$ {plan.price.toFixed(2)} • {plan.durationDays} dias
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  <span className="font-medium">Atualização concluída com sucesso!</span>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  Os valores dos planos foram atualizados. Aguarde alguns minutos para que as mudanças sejam refletidas no site.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-600">
            <AlertTriangle className="h-5 w-5" />
            Importante
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• Esta ação atualiza os planos diretamente no banco de dados</li>
            <li>• As mudanças podem levar alguns minutos para aparecer no site</li>
            <li>• Limpe o cache do navegador se necessário (Ctrl+F5)</li>
            <li>• Teste em modo incógnito para verificar as mudanças</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}