'use client';

import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CreditCard, LogOut, Check } from 'lucide-react';

interface LicensePlan {
  id: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
}

export default function LicenseExpiredPage() {
  const { data: session } = useSession();
  const [plans, setPlans] = useState<LicensePlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data);
      }
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (planId: string) => {
    try {
      const response = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Se tiver URL de checkout (Stripe/Mercado Pago)
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          // Pagamento manual - mostrar instruções
          alert(`
Instruções de Pagamento:

Plano: ${data.plan.name}
Valor: R$ ${data.plan.price.toFixed(2)}

${data.nextSteps.join('\n')}

Chave PIX: ${data.paymentInstructions.key}
          `);
        }
      } else {
        throw new Error('Erro ao criar checkout');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao processar pagamento. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Licença Expirada
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Olá <strong>{session?.user?.name}</strong>!
            </p>
            <p className="text-gray-600">
              Sua licença expirou. Para continuar usando o sistema, escolha um dos planos abaixo:
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Button 
                variant="outline" 
                onClick={() => signOut({ callbackUrl: '/auth/signin' })}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Fazer Logout
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Planos */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            <div className="col-span-full text-center py-8">
              <p>Carregando planos...</p>
            </div>
          ) : (
            plans.map((plan) => (
              <Card key={plan.id} className="relative">
                {plan.displayName.includes('12 Meses') && (
                  <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-blue-600">
                    Mais Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-lg">{plan.displayName}</CardTitle>
                  <div className="text-3xl font-bold text-blue-600">
                    R$ {plan.price.toFixed(2)}
                  </div>
                  <p className="text-sm text-gray-500">
                    {plan.durationDays} dias de acesso
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full" 
                    onClick={() => handlePurchase(plan.id)}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Escolher Plano
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Contato */}
        <Card className="mt-8">
          <CardContent className="text-center py-6">
            <p className="text-gray-600 mb-4">
              Precisa de ajuda ou tem dúvidas sobre os planos?
            </p>
            <Button variant="outline">
              Entrar em Contato
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
