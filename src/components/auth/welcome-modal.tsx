'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Cloud, Shield, Zap, Sparkles, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import { signIn } from 'next-auth/react';

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
}

export function WelcomeModal({ 
  open, 
  onClose,
}: WelcomeModalProps) {
  const [isConnecting, setIsConnecting] = React.useState(false);

  const handleConnectGoogle = async () => {
    setIsConnecting(true);
    try {
      // Usar NextAuth para fazer login com Google
      await signIn('google', { 
        callbackUrl: '/home',
        redirect: true 
      });
    } catch (error) {
      console.error('Erro ao conectar com Google:', error);
      setIsConnecting(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg overflow-hidden p-0">
        {/* Header com gradiente */}
        <div className="relative bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 p-8 text-white">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16" />
          
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-6 w-6 animate-pulse" />
              <span className="text-sm font-semibold uppercase tracking-wider">Bem-vindo!</span>
            </div>
            <h2 className="text-3xl font-bold mb-2">
              Finanças em Mãos
            </h2>
            <p className="text-blue-100 text-sm">
              Sua jornada financeira começa aqui 🚀
            </p>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="p-6 space-y-6">
          {/* Mensagem principal */}
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Quer fazer backup dos seus dados?
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Conecte sua conta Google para ter backup automático de todas as suas informações financeiras no Google Drive
            </p>
          </div>

          {/* Benefícios */}
          <div className="space-y-3">
            <div className="group flex items-start gap-4 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200/50 dark:border-blue-800/30 transition-all hover:shadow-md hover:scale-[1.02]">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center shadow-lg">
                <Cloud className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-1">
                  Backup Automático
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Seus dados são salvos automaticamente na nuvem, sem você precisar fazer nada
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            <div className="group flex items-start gap-4 p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10 border border-green-200/50 dark:border-green-800/30 transition-all hover:shadow-md hover:scale-[1.02]">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-1">
                  100% Seguro e Privado
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Apenas você tem acesso aos seus arquivos. Seus dados são criptografados
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            <div className="group flex items-start gap-4 p-4 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200/50 dark:border-amber-800/30 transition-all hover:shadow-md hover:scale-[1.02]">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center shadow-lg">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-1">
                  Acesso de Qualquer Lugar
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Seus dados sincronizados em todos os dispositivos, online ou offline
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Botões */}
          <div className="flex flex-col gap-3 pt-2">
            <Button 
              onClick={handleConnectGoogle} 
              disabled={isConnecting}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              size="lg"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Conectando com Google...
                </>
              ) : (
                <>
                  <Cloud className="h-5 w-5 mr-2" />
                  Conectar com Google
                  <ArrowRight className="h-5 w-5 ml-2" />
                </>
              )}
            </Button>
            <Button 
              onClick={onClose} 
              variant="ghost" 
              disabled={isConnecting}
              className="w-full h-11 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            >
              Agora não, ir para o sistema
            </Button>
          </div>

          {/* Nota de rodapé */}
          <div className="text-center pt-2 border-t border-gray-200 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-500">
              💡 Você pode conectar o Google Drive a qualquer momento em{' '}
              <span className="font-semibold text-blue-600 dark:text-blue-400">Configurações</span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
