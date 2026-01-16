'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Clock, Check, Crown, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function FirstLoginWelcome() {
  const { data: session } = useSession();
  const [showWelcome, setShowWelcome] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState(30);

  useEffect(() => {
    const checkFirstLogin = async () => {
      if (!session?.user) return;

      const user = session.user as any;
      
      // Verificar se é trial e se é primeiro login
      if (user.licenseStatus === 'trial' && user.trialEndsAt) {
        // Verificar se já mostrou a mensagem antes
        const hasSeenWelcome = localStorage.getItem(`welcome_shown_${user.id}`);
        
        if (!hasSeenWelcome) {
          // Calcular dias restantes
          const now = new Date();
          const trialEnd = new Date(user.trialEndsAt);
          const diffTime = trialEnd.getTime() - now.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          setDaysRemaining(diffDays);
          setShowWelcome(true);
        }
      }
    };

    checkFirstLogin();
  }, [session]);

  const handleClose = () => {
    if (session?.user) {
      const user = session.user as any;
      // Marcar como visualizado
      localStorage.setItem(`welcome_shown_${user.id}`, 'true');
    }
    setShowWelcome(false);
  };

  if (!showWelcome) return null;

  return (
    <Dialog open={showWelcome} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="mx-auto mb-4 w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <DialogTitle className="text-2xl text-center">
            Bem-vindo ao Finanças Zen! 🎉
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Sua conta foi aprovada com sucesso
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Card de Trial */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-green-900">
                  Período de Teste Gratuito
                </h3>
                <p className="text-green-700 text-sm">
                  Você tem {daysRemaining} dias de acesso completo
                </p>
              </div>
            </div>
            <div className="bg-white/60 rounded-lg p-4 border border-green-200">
              <p className="text-sm text-green-800 font-medium mb-2">
                ⚠️ Importante:
              </p>
              <p className="text-sm text-green-900">
                Você está usando a <strong>versão de teste por {daysRemaining} dias</strong>. 
                Após esse período, será necessário adquirir um plano para continuar usando o sistema.
              </p>
            </div>
          </div>

          {/* Funcionalidades Incluídas */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <Check className="w-5 h-5 text-blue-600" />
              O que você pode fazer durante o trial:
            </h4>
            <ul className="space-y-2">
              {[
                'Gestão completa de transações',
                'Controle de contas bancárias e cartões',
                'Relatórios e análises detalhadas',
                'Previsões financeiras',
                'Backup automático no Google Drive',
                'Todas as funcionalidades premium'
              ].map((feature, index) => (
                <li key={index} className="flex items-center text-sm text-blue-800">
                  <Check className="w-4 h-4 mr-2 text-blue-600 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Aviso sobre Planos */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Crown className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-purple-900 mb-1">
                  Após o período de teste
                </h4>
                <p className="text-sm text-purple-800">
                  Você receberá avisos quando faltar 5 dias para o término do seu trial. 
                  Escolha um plano para continuar aproveitando todas as funcionalidades.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={handleClose}
            className="flex-1"
            size="lg"
          >
            Começar a Usar
          </Button>
          <Link href="/plans" className="flex-1">
            <Button 
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Crown className="w-4 h-4 mr-2" />
              Ver Planos
            </Button>
          </Link>
        </div>

        <p className="text-xs text-center text-gray-500">
          Você pode ver os detalhes do seu trial a qualquer momento no seu perfil
        </p>
      </DialogContent>
    </Dialog>
  );
}
