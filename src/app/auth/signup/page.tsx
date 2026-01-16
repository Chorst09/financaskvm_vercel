'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { registerUser } from '@/lib/api-client';
import { Check, ArrowRight, ArrowLeft, CheckCircle, Clock, Mail, Crown } from 'lucide-react';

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
  const { toast } = useToast();
  const [step, setStep] = useState(1); // 1 = dados, 2 = plano, 3 = sucesso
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
  const [inviteToken, setInviteToken] = useState<string | null>(null);

  useEffect(() => {
    // Capturar callbackUrl e inviteToken da URL
    const urlParams = new URLSearchParams(window.location.search);
    const callback = urlParams.get('callbackUrl');
    const isTrial = urlParams.get('trial') === 'true';
    const token = urlParams.get('inviteToken');
    
    // Se tem token de convite, pular seleção de plano
    if (token) {
      setInviteToken(token);
      setSelectedPlan('invite'); // Marca como convite
      setCallbackUrl(callback || `/families/accept-invite/${token}`);
      // NÃO carregar planos se for convite
      setLoadingPlans(false);
    } else {
      // Só carregar planos se NÃO for convite
      fetchPlans();
      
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
        displayName: '30 Dias (Trial Gratuito)',
        durationDays: 30,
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

  const handleNextStep = (e: React.FormEvent) => {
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

    // Se é convite, pular seleção de plano e criar conta direto
    if (selectedPlan === 'invite') {
      handleSubmit(e);
      return;
    }

    // Avançar para seleção de plano
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Se é convite, não precisa de plano
    if (selectedPlan !== 'invite' && !selectedPlan) {
      setError('Por favor, selecione um plano');
      return;
    }

    setLoading(true);

    try {
      // Registrar usuário com plano selecionado
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          planId: selectedPlan === 'trial' || selectedPlan === 'invite' ? null : selectedPlan,
          isTrial: selectedPlan === 'trial',
          isInvite: selectedPlan === 'invite', // Marca como convite
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Erro ao criar conta');
      } else {
        // Se é convite, redirecionar para LOGIN (não signup success)
        // Após login, será redirecionado automaticamente para aceitar convite
        if (selectedPlan === 'invite' && callbackUrl) {
          toast({
            title: 'Conta criada!',
            description: 'Faça login para aceitar o convite.',
          });
          // Adicionar autoAccept=true para aceitar automaticamente após login
          const callbackWithAutoAccept = callbackUrl.includes('?') 
            ? `${callbackUrl}&autoAccept=true`
            : `${callbackUrl}?autoAccept=true`;
          router.push(`/auth/signin?callbackUrl=${encodeURIComponent(callbackWithAutoAccept)}`);
          return;
        }
        
        // Se escolheu plano PAGO, redirecionar DIRETO para checkout
        if (selectedPlan !== 'trial' && selectedPlan !== 'invite') {
          // Redirecionar imediatamente para o checkout
          router.push(`/checkout?planId=${selectedPlan}&email=${encodeURIComponent(email)}`);
          return;
        }
        
        // Se é TRIAL, mostrar tela de sucesso (aguardando aprovação)
        setStep(3);
      }
    } catch (err) {
      setError('Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-2xl">
        {step === 1 && (
          <>
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Criar Conta</CardTitle>
              <CardDescription>
                {inviteToken 
                  ? '🎉 Você foi convidado! Preencha seus dados para aceitar o convite.'
                  : 'Preencha seus dados para começar'
                }
              </CardDescription>
              {inviteToken ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-blue-800">
                    <strong>ℹ️ Convite Especial:</strong> Você não precisa escolher plano. 
                    Ao criar sua conta, você terá acesso aos dados compartilhados pela família que te convidou.
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">1</div>
                    <span className="text-sm font-medium text-blue-600">Seus Dados</span>
                  </div>
                  <div className="flex-1 h-px bg-gray-300"></div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-bold">2</div>
                    <span className="text-sm text-gray-500">Escolher Plano</span>
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <form onSubmit={handleNextStep} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nome Completo</label>
                  <Input
                    type="text"
                    placeholder="Seu nome completo"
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
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Confirmar Senha</label>
                  <Input
                    type="password"
                    placeholder="Digite a senha novamente"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {inviteToken ? (
                    <>
                      Criar Conta e Aceitar Convite
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  ) : (
                    <>
                      Próximo: Escolher Plano
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>

              <div className="text-center text-sm">
                Já tem conta?{' '}
                <Link href="/auth/signin" className="text-blue-600 hover:underline">
                  Fazer login
                </Link>
              </div>
            </CardContent>
          </>
        )}

        {step === 2 && (
          <>
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Escolha seu Plano</CardTitle>
              <CardDescription>
                Selecione o plano ideal para você
              </CardDescription>
              <div className="flex items-center gap-2 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm">
                    <Check className="w-5 h-5" />
                  </div>
                  <span className="text-sm text-gray-500">Seus Dados</span>
                </div>
                <div className="flex-1 h-px bg-gray-300"></div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">2</div>
                  <span className="text-sm font-medium text-blue-600">Escolher Plano</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-3">
                  {loadingPlans ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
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
                              selectedPlan === plan.id ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200'
                            } ${
                              plan.id === 'trial' 
                                ? 'border-green-500 bg-green-50/50' 
                                : ''
                            }`}
                          >
                            {plan.id === 'trial' && (
                              <div className="absolute -top-3 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                ⭐ RECOMENDADO
                              </div>
                            )}
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-semibold text-lg">{plan.displayName}</p>
                                <p className="text-sm text-muted-foreground">
                                  {plan.durationDays} dias de acesso completo
                                </p>
                              </div>
                              <p className={`text-xl font-bold ${plan.id === 'trial' ? 'text-green-600' : 'text-primary'}`}>
                                {plan.price === 0 ? 'GRÁTIS' : `R$ ${plan.price.toFixed(2).replace('.', ',')}`}
                              </p>
                            </div>
                            {plan.features && plan.features.length > 0 && (
                              <ul className="space-y-1 mt-3">
                                {plan.features.map((feature, index) => (
                                  <li key={index} className="flex items-center text-sm text-muted-foreground">
                                    <Check className="h-4 w-4 mr-2 text-green-500 flex-shrink-0" />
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
                </div>

                {selectedPlan === 'trial' ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>ℹ️ Importante:</strong> Sua conta será ativada após aprovação do administrador. 
                      Você receberá um email quando sua conta for aprovada.
                    </p>
                  </div>
                ) : (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <p className="text-sm text-purple-800">
                      <strong>💳 Pagamento:</strong> Você será redirecionado para o checkout para efetuar o pagamento. 
                      Após a confirmação, seu acesso será liberado automaticamente.
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setStep(1)}
                    disabled={loading}
                    className="flex-1"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1" 
                    disabled={loading || loadingPlans || !selectedPlan}
                  >
                    {loading ? (
                      selectedPlan === 'trial' ? 'Criando conta...' : 'Processando...'
                    ) : (
                      selectedPlan === 'trial' ? 'Criar Conta' : 'Ir para Pagamento'
                    )}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </>
        )}

        {step === 3 && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                Cadastro Efetuado com Sucesso!
              </CardTitle>
              <CardDescription className="text-base">
                Bem-vindo ao Finanças Zen, {name}!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6 text-center">
                <Clock className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-yellow-900 mb-2">
                  Aguardando Aprovação do Administrador
                </h3>
                <p className="text-yellow-800">
                  Sua conta foi criada com sucesso e está aguardando aprovação. 
                  Isso geralmente acontece em até 24 horas.
                </p>
              </div>

              {selectedPlan !== 'trial' && (
                <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6 text-center">
                  <Crown className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-purple-900 mb-2">
                    Plano Selecionado
                  </h3>
                  <p className="text-purple-800 mb-3">
                    Você escolheu um plano pago. Após a aprovação da sua conta, 
                    você receberá um email com o link para efetuar o pagamento.
                  </p>
                  <div className="bg-white/60 rounded-lg p-3 border border-purple-200">
                    <p className="text-sm text-purple-900">
                      <strong>Plano:</strong> {plans.find(p => p.id === selectedPlan)?.displayName}
                    </p>
                    <p className="text-sm text-purple-900">
                      <strong>Valor:</strong> R$ {plans.find(p => p.id === selectedPlan)?.price.toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <Mail className="w-10 h-10 text-blue-600 mb-3" />
                <h4 className="font-semibold text-blue-900 mb-2">Próximos Passos</h4>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li className="flex items-start">
                    <Check className="w-4 h-4 mr-2 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>O administrador recebeu um email com sua solicitação</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="w-4 h-4 mr-2 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>Você receberá um email quando sua conta for aprovada</span>
                  </li>
                  {selectedPlan !== 'trial' && (
                    <li className="flex items-start">
                      <Check className="w-4 h-4 mr-2 mt-0.5 text-blue-600 flex-shrink-0" />
                      <span>Após aprovação, você receberá o link para pagamento</span>
                    </li>
                  )}
                  <li className="flex items-start">
                    <Check className="w-4 h-4 mr-2 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>
                      {selectedPlan === 'trial' 
                        ? 'Após aprovação, você terá 30 dias de trial gratuito' 
                        : 'Após o pagamento, você terá acesso completo ao sistema'}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={() => router.push('/auth/signin')}
                  className="w-full"
                  size="lg"
                >
                  Ir para Login
                </Button>
                <Button 
                  onClick={() => router.push('/')}
                  variant="outline"
                  className="w-full"
                >
                  Voltar para Página Inicial
                </Button>
              </div>

              <p className="text-center text-sm text-gray-600">
                Enviamos um email de confirmação para <strong>{email}</strong>
              </p>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
