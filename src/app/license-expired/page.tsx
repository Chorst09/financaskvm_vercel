'use client';

import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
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
  const [selectedPlan, setSelectedPlan] = useState<string>('');

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data);
        // Selecionar o plano de 12 meses por padrão
        const defaultPlan = data.find((p: LicensePlan) => p.durationDays === 365);
        if (defaultPlan) setSelectedPlan(defaultPlan.id);
      }
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedPlan) {
      alert('Por favor, selecione um plano');
      return;
    }

    try {
      const response = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlan }),
      });

      if (response.ok) {
        const data = await response.json();
        
        const checkoutUrl = data.isSandbox && data.sandboxCheckoutUrl ? data.sandboxCheckoutUrl : data.checkoutUrl;

        if (checkoutUrl) {
          window.location.href = checkoutUrl;
        } else {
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* Header com Alerta */}
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-red-900 mb-2">
                  Seu plano expirou
                </h2>
                <p className="text-red-800">
                  Contrate um novo plano para continuar usando o sistema
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card de Planos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Escolha seu plano</CardTitle>
            <CardDescription>
              Selecione o plano ideal para você
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Carregando planos...</p>
              </div>
            ) : (
              <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan}>
                {plans.map((plan) => (
                  <div key={plan.id} className="relative">
                    <RadioGroupItem
                      value={plan.id}
                      id={plan.id}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={plan.id}
                      className="flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all hover:border-blue-300 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-lg">{plan.displayName}</h3>
                          <p className="text-sm text-gray-600">{plan.durationDays} dias</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">
                            R$ {plan.price.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center text-sm text-gray-700">
                            <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            <div className="flex gap-3 pt-4">
              <Button 
                className="flex-1" 
                size="lg"
                onClick={handlePurchase}
                disabled={!selectedPlan || loading}
              >
                <CreditCard className="w-5 h-5 mr-2" />
                Contratar Plano
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => signOut({ callbackUrl: '/auth/signin' })}
              >
                <LogOut className="w-5 h-5 mr-2" />
                Sair
              </Button>
            </div>

            <p className="text-xs text-center text-gray-500 pt-2">
              Após a contratação, seu acesso será liberado automaticamente
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
