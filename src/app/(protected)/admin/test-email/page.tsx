'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mail, Send, CheckCircle, AlertTriangle } from 'lucide-react';

export default function TestEmailPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const testPaymentEmail = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await fetch('/api/test-payment-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        toast({
          title: 'Sucesso!',
          description: 'Email de teste enviado para chorstconsult@gmail.com',
        });
      } else {
        throw new Error(data.error || 'Erro ao enviar email');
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
        <h1 className="text-2xl font-bold">Teste de Email de Pagamento</h1>
        <p className="text-muted-foreground">
          Teste o envio de notificação por email quando um pagamento é aprovado
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Teste de Notificação de Pagamento
          </CardTitle>
          <CardDescription>
            Este teste simula o envio de email que acontece quando um pagamento é aprovado pelo Mercado Pago.
            O email será enviado para: <strong>chorstconsult@gmail.com</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">📧 Dados do Email de Teste:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>Cliente:</strong> João Silva (TESTE)</li>
              <li>• <strong>Email:</strong> joao.teste@email.com</li>
              <li>• <strong>Plano:</strong> 12 Meses (TESTE)</li>
              <li>• <strong>Valor:</strong> R$ 299,90</li>
              <li>• <strong>Destinatário:</strong> chorstconsult@gmail.com</li>
            </ul>
          </div>

          <Button
            onClick={testPaymentEmail}
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <Send className="h-4 w-4 mr-2 animate-pulse" />
                Enviando Email de Teste...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Enviar Email de Teste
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
              Email Enviado com Sucesso!
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">
                  ✅ Email de notificação enviado para chorstconsult@gmail.com
                </p>
                <p className="text-sm text-green-700 mt-2">
                  Verifique sua caixa de entrada (e spam) para confirmar o recebimento.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Dados Enviados:</h4>
                <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                  {JSON.stringify(result.testData, null, 2)}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-600">
            <AlertTriangle className="h-5 w-5" />
            Como Funciona em Produção
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">1</div>
              <p>Cliente realiza pagamento via Mercado Pago</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">2</div>
              <p>Mercado Pago envia webhook para <code>/api/webhooks/mercadopago</code></p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">3</div>
              <p>Sistema cria licença automaticamente no banco de dados</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">4</div>
              <p><strong>Email é enviado automaticamente para chorstconsult@gmail.com</strong></p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}