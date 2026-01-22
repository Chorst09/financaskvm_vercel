'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { LogoDisplay } from '@/components/branding/logo-display';
import { registerUser } from '@/lib/api-client';
import { Check } from 'lucide-react';

interface LicensePlan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
}

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [plans, setPlans] = useState<LicensePlan[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [callbackUrl, setCallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchPlans();
    
    // Capturar callbackUrl da URL
    const urlParams = new URLSearchParams(window.location.search);
    const callback = urlParams.get('callbackUrl');
    const isTrial = urlParams.get('trial') === 'true';
    
    if (callback) {
      setCallbackUrl(decodeURIComponent(callback));
      
      // Se há um plano específico no callback, extrair o planId
      const planIdMatch = callback.match(/planId=([^&]+)/);
      if (planIdMatch) {
        const planId = planIdMatch[1];
        setSelectedPlan(planId);
      }
    }
    
    // Se é trial, não precisa selecionar plano
    if (isTrial) {
      setSelectedPlan('trial');
    }
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      const data = await response.json();
      
      // Adicionar plano TRIAL gratuito no início
      const trialPlan: LicensePlan = {
        id: 'trial',
        name: 'trial',
        displayName: '7 Dias (Trial Gratuito)',
        durationDays: 7,
        price: 0,
        features: [
          'Acesso completo ao sistema',
          'Gestão de contas bancárias',
          'Gestão de cartões de crédito',
          'Relatórios básicos',
          'Suporte por email',
        ],
      };
      
      const allPlans = [trialPlan, ...data];
      setPlans(allPlans);
      setSelectedPlan('trial'); // Seleciona TRIAL por padrão
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não correspondem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    // Verificar se é trial ou se tem plano selecionado
    const urlParams = new URLSearchParams(window.location.search);
    const isTrial = urlParams.get('trial') === 'true';
    
    if (!isTrial && !selectedPlan) {
      setError('Por favor, selecione um plano');
      return;
    }

    setLoading(true);

    try {
      // Registrar usuário com plano selecionado ou trial
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          planId: isTrial ? null : selectedPlan,
          isTrial: isTrial,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Erro ao criar conta');
      } else {
        // Após cadastro bem-sucedido, redirecionar diretamente para pagamento
        if (callbackUrl && callbackUrl.includes('planId=')) {
          // Extrair planId do callbackUrl
          const planIdMatch = callbackUrl.match(/planId=([^&]+)/);
          if (planIdMatch) {
            const planId = planIdMatch[1];
            router.push(`/checkout?planId=${planId}&email=${encodeURIComponent(email)}`);
          } else {
            router.push('/plans');
          }
        } else {
          // Se não há plano específico, vai para página de planos
          router.push('/plans');
        }
      }
    } catch (err) {
      setError('Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex justify-center mb-4">
            <div className="flex items-center gap-3">
              <LogoDisplay 
                className="h-12 w-auto"
                showText={false}
              />
              <span className="text-2xl font-bold text-blue-600">Finanças Zen</span>
            </div>
          </div>
          <CardTitle className="text-2xl">Criar Conta</CardTitle>
          <CardDescription>
            {callbackUrl ? 
              'Crie sua conta para continuar com a compra do plano selecionado' : 
              'Crie sua conta'
            }
          </CardDescription>
          {callbackUrl && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="font-medium">Passo 1: Criar conta</span>
                <div className="flex-1 h-px bg-gray-300"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <span className="text-gray-500">Passo 2: Pagamento</span>
              </div>
              <p className="text-xs">💳 Após criar sua conta, você será direcionado para finalizar a compra com segurança</p>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nome</label>
              <Input
                type="text"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Senha</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Confirmar Senha</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-3">
              <Label className="text-base font-semibold">Selecione seu Plano</Label>
              {loadingPlans ? (
                <div className="text-center py-4 text-muted-foreground">
                  Carregando planos...
                </div>
              ) : (
                <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan}>
                  {plans.map((plan) => (
                    <div key={plan.id} className="flex items-start space-x-3 space-y-0 relative">
                      <RadioGroupItem value={plan.id} id={plan.id} />
                      <Label
                        htmlFor={plan.id}
                        className={`flex-1 cursor-pointer p-4 border-2 rounded-lg hover:bg-muted/50 transition-all ${
                          plan.id === 'trial' 
                            ? 'border-green-500 bg-green-50/50' 
                            : 'border-gray-200'
                        }`}
                      >
                        {plan.id === 'trial' && (
                          <div className="absolute -top-3 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                            GRÁTIS
                          </div>
                        )}
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold">{plan.displayName}</p>
                            <p className="text-sm text-muted-foreground">
                              {plan.durationDays} dias
                            </p>
                          </div>
                          <p className={`text-lg font-bold ${plan.id === 'trial' ? 'text-green-600' : 'text-primary'}`}>
                            {plan.price === 0 ? 'GRÁTIS' : `R$ ${plan.price.toFixed(2)}`}
                          </p>
                        </div>
                        {plan.features && plan.features.length > 0 && (
                          <ul className="space-y-1">
                            {plan.features.map((feature, index) => (
                              <li key={index} className="flex items-center text-xs text-muted-foreground">
                                <Check className="h-3 w-3 mr-1 text-green-500" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        )}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
              <p className="text-xs text-muted-foreground">
                * Sua conta será ativada após aprovação do administrador
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading || loadingPlans}>
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </Button>
          </form>

          <div className="text-center text-sm">
            Já tem conta?{' '}
            <Link href="/auth/signin" className="text-blue-600 hover:underline">
              Fazer login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
