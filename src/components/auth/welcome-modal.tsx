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
import { Cloud, Shield, Zap, X } from 'lucide-react';

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
  onConnectDrive: () => void;
}

export function WelcomeModal({ 
  open, 
  onClose, 
  onConnectDrive 
}: WelcomeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center justify-between">
            <span>Bem-vindo ao Finanças em Mãos! 🎉</span>
          </DialogTitle>
          <DialogDescription>
            Seus dados estão seguros conosco
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            Gostaria de conectar sua conta <strong>Google Drive</strong> para fazer backup 
            automático dos seus dados?
          </p>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <Cloud className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">Backup Automático</p>
                <p className="text-xs text-muted-foreground">
                  Seus dados são salvos automaticamente na nuvem
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
              <Shield className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">100% Seguro</p>
                <p className="text-xs text-muted-foreground">
                  Apenas você tem acesso aos seus arquivos
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
              <Zap className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">Acesso Offline</p>
                <p className="text-xs text-muted-foreground">
                  Funciona mesmo sem internet
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={onConnectDrive} className="w-full" size="lg">
            <Cloud className="h-4 w-4 mr-2" />
            Conectar Google Drive
          </Button>
          <Button 
            onClick={onClose} 
            variant="outline" 
            className="w-full"
          >
            Agora não
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          Você pode conectar o Google Drive depois em <strong>Configurações</strong>
        </p>
      </DialogContent>
    </Dialog>
  );
}
