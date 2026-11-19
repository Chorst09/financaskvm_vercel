// @ts-nocheck
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useLimitAlerts } from '@/hooks/useLimitAlerts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Wallet, Edit, Trash2, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { BankLogo } from '@/components/layout/BankLogo';
import { cn } from '@/lib/utils';
import { BankAccountForm } from '@/components/bank-accounts/bank-account-form';
import type { BankAccount, BankAccountFormData } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

export default function BankAccounts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { accounts, loading, error, addAccount, refetch } = useBankAccounts();
  const { criticalAccounts, accountsUsingLimit } = useLimitAlerts(accounts || []);
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-2xl border border-border/60 bg-card/70 px-6 py-4 text-sm text-muted-foreground shadow-xl backdrop-blur-md">
          Carregando contas bancárias...
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  if (error) {
    return (
      <div className="w-full p-8">
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-destructive">
          Erro ao carregar contas: {error}
        </div>
      </div>
    );
  }

  const safeAccounts = accounts || [];

  const handleOpenFormForAdd = () => {
    setEditingAccount(null);
    setShowForm(true);
  };

  const handleOpenFormForEdit = (account: BankAccount) => {
    setEditingAccount(account);
    setShowForm(true);
  };

  const handleAddBankAccount = async (data: BankAccountFormData) => {
    try {
      const success = await addAccount(
        data.bankName,
        data.accountNumber,
        data.accountType,
        data.balance,
        data.agency,
        data.accountLimit,
        data.logoKey,
        data.photoUrl
      );
      
      if (success) {
        setShowForm(false);
        if (refetch) {
          refetch();
        }
      }
      
      return success;
    } catch (error) {
      console.error('Error adding account:', error);
      return false;
    }
  };

  const handleUpdateBankAccount = async (data: BankAccount) => {
    try {
      const response = await fetch(`/api/bank-accounts/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankName: data.bankName,
          accountNumber: data.accountNumber,
          agency: data.agency,
          accountType: data.accountType,
          balance: data.balance,
          accountLimit: data.accountLimit,
          logoKey: data.logoKey,
          photoUrl: data.photoUrl,
        }),
      });

      if (response.ok) {
        toast({ title: "Conta atualizada", description: "A conta foi atualizada com sucesso." });
        setShowForm(false);
        if (refetch) {
          refetch();
        }
        return true;
      } else {
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível atualizar a conta." });
        return false;
      }
    } catch (error) {
      console.error('Error updating account:', error);
      toast({ variant: "destructive", title: "Erro", description: "Erro inesperado ao atualizar a conta." });
      return false;
    }
  };

  const handleDeleteAccount = async (id: string) => {
    try {
      const response = await fetch(`/api/bank-accounts/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast({ title: "Conta excluída", description: "A conta foi removida com sucesso." });
        if (refetch) {
          refetch();
        }
      } else {
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível excluir a conta." });
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({ variant: "destructive", title: "Erro", description: "Erro inesperado ao excluir a conta." });
    }
  };

  const totalBalance = safeAccounts.reduce((sum, acc) => sum + (acc?.balance || 0), 0);
  
  // Calcular estatísticas dos limites
  const accountsWithLimit = safeAccounts.filter(acc => acc?.accountLimit && acc.accountLimit > 0);
  const totalLimitUsed = (accountsUsingLimit || []).reduce((sum, acc) => sum + Math.abs(acc?.balance || 0), 0);
  const totalLimitAvailable = accountsWithLimit.reduce((sum, acc) => {
    const limitUsed = (acc?.balance || 0) < 0 ? Math.abs(acc.balance) : 0;
    return sum + Math.max(0, (acc?.accountLimit || 0) - limitUsed);
  }, 0);

  return (
    <div className="w-full space-y-5 p-3 sm:space-y-6 sm:p-4 md:p-6 lg:p-8">
      <ZenV2ModuleHeader
        title="Contas Bancárias"
        subtitle="Gerencie suas contas, saldos correntes e acompanhe o uso inteligente de limites."
        icon={Wallet}
        iconColor="emerald"
        badge="Instituições"
      >
        <button
          onClick={handleOpenFormForAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Nova Conta</span>
        </button>
      </ZenV2ModuleHeader>

      <ZenV2KpiCards
        cards={[
          {
            title: "Saldo Consolidado",
            value: `R$ ${totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: totalBalance >= 0 ? "Saldo positivo" : "Saldo devedor",
            isPositiveDelta: totalBalance >= 0,
            foot: "Soma de todas as contas",
            icon: Wallet,
            variant: totalBalance >= 0 ? "emerald" : "rose",
          },
          {
            title: "Contas Ativas",
            value: safeAccounts.length.toString(),
            delta: `${accountsWithLimit.length} com limite cadastrado`,
            foot: "Instituições bancárias conectadas",
            icon: Sparkles,
            variant: "cyan",
          },
          {
            title: "Limite Disponível",
            value: `R$ ${totalLimitAvailable.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Crédito pré-aprovado",
            foot: "Disponível para emergências",
            icon: Wallet,
            variant: "purple",
          },
          {
            title: "Limite Utilizado",
            value: `R$ ${totalLimitUsed.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: totalLimitUsed > 0 ? "Atenção a juros" : "Nenhum limite em uso",
            isPositiveDelta: totalLimitUsed === 0,
            foot: `${(accountsUsingLimit || []).length} conta(s) usando limite`,
            icon: Wallet,
            variant: totalLimitUsed > 0 ? "rose" : "amber",
          },
        ]}
      />

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-destructive">
          {error}
        </div>
      )}

      {/* Alertas de limite */}
      {(criticalAccounts || []).length > 0 && (
        <div className="rounded-xl border border-red-400/35 bg-red-50/80 px-4 py-3 text-red-700 backdrop-blur dark:bg-red-900/20 dark:text-red-300">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <h3 className="font-semibold">🚨 ATENÇÃO: Limites Críticos!</h3>
          </div>
          <p className="text-sm">
            {criticalAccounts.length} conta(s) com limite quase esgotado ou esgotado:
          </p>
          <ul className="text-sm mt-2 space-y-1">
            {criticalAccounts.map(acc => {
              const limitUsed = Math.abs(acc?.balance || 0);
              const limitUsagePercentage = acc?.accountLimit ? (limitUsed / acc.accountLimit) * 100 : 0;
              return (
                <li key={acc?.id} className="flex justify-between">
                  <span>• {acc?.bankName}</span>
                  <span className="font-semibold">{limitUsagePercentage.toFixed(1)}% usado</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {(accountsUsingLimit || []).length > 0 && (criticalAccounts || []).length === 0 && (
        <div className="rounded-xl border border-yellow-400/35 bg-yellow-50/80 px-4 py-3 text-yellow-700 backdrop-blur dark:bg-yellow-900/20 dark:text-yellow-300">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
            <h3 className="font-semibold">⚠️ Contas Usando Limite</h3>
          </div>
          <p className="text-sm">
            {accountsUsingLimit.length} conta(s) estão usando o limite da conta.
            Total usado: R$ {totalLimitUsed.toFixed(2)}
          </p>
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-border/70 bg-background/95 backdrop-blur-2xl sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}</DialogTitle>
            <DialogDescription>
              {editingAccount ? 'Atualize os dados da conta bancária.' : 'Preencha os dados da nova conta bancária.'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <BankAccountForm
              key={editingAccount?.id || 'new'} // Force re-render when switching between add/edit
              initialData={editingAccount}
              onAddBankAccount={handleAddBankAccount}
              onUpdateBankAccount={handleUpdateBankAccount}
              onSubmitSuccess={() => setShowForm(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {safeAccounts.map((account) => {
            const isNegative = (account?.balance || 0) < 0;
            const limitUsed = isNegative ? Math.abs(account?.balance || 0) : 0;
            const availableLimit = (account?.accountLimit || 0) ? (account.accountLimit - limitUsed) : 0;
            const limitUsagePercentage = (account?.accountLimit && account.accountLimit > 0) 
              ? (limitUsed / account.accountLimit) * 100 
              : 0;

            const accountTypeLabel = 
              account?.accountType === 'checking' ? 'Conta Corrente' :
              account?.accountType === 'savings' ? 'Conta Poupança' :
              account?.accountType === 'investment' ? 'Conta Investimento' :
              account?.accountType || 'Conta';
            
            return (
              <div key={account?.id} className="space-y-4">
              {/* Bank Account Card Visual */}
              <div className="relative w-full aspect-[1.586/1] rounded-2xl overflow-hidden shadow-2xl">
                {/* Background Image or Gradient */}
                {account?.photoUrl ? (
                  <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${account.photoUrl})` }}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900">
                    {/* Card Background Pattern */}
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32"></div>
                    </div>
                  </div>
                )}
                
                {/* Card Content Overlay */}
                <div className="relative h-full p-4 sm:p-6 flex flex-col justify-between text-white">
                  {/* Logo and Bank Name */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {!account?.photoUrl && (
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                          <BankLogo photoUrl={account?.photoUrl} logoKey={account?.logoKey} className="w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Account Number (simulated) */}
                  <div className="text-lg sm:text-xl font-mono tracking-wider drop-shadow-lg">
                    •••• •••• •••• ••••
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-xs opacity-70 drop-shadow">Tipo</div>
                      <div className="text-sm font-medium drop-shadow">{accountTypeLabel}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs opacity-70 drop-shadow">Saldo</div>
                      <div className="text-base sm:text-lg font-bold drop-shadow-lg">
                        R$ {(account?.balance || 0).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div className="rounded-xl border border-border/70 bg-background/70 p-4 backdrop-blur-sm space-y-3">
                <h3 className="font-semibold text-lg">{account?.bankName || 'Conta'}</h3>
                <p className="text-sm text-muted-foreground">{accountTypeLabel}</p>
                
                <div className="space-y-2 pt-2 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Número da Conta:</span>
                    <span className="font-mono font-medium">
                      {account?.accountNumber || 'N/A'}
                    </span>
                  </div>
                  
                  {account?.agency && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Agência:</span>
                      <span className="font-mono font-medium">{account.agency}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm pt-2 border-t">
                    <span className="text-muted-foreground">Saldo Atual:</span>
                    <span className={cn(
                      "font-semibold text-lg",
                      isNegative ? "text-destructive" : "text-green-600"
                    )}>
                      R$ {(account?.balance || 0).toFixed(2)}
                    </span>
                  </div>

                  {account?.accountLimit && account.accountLimit > 0 && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Limite Total:</span>
                        <span className="font-medium">
                          R$ {account.accountLimit.toFixed(2)}
                        </span>
                      </div>

                      {isNegative && (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Limite Usado:</span>
                            <span className="font-semibold text-yellow-600">
                              R$ {limitUsed.toFixed(2)}
                            </span>
                          </div>

                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Limite Disponível:</span>
                            <span className={cn(
                              "font-semibold",
                              availableLimit <= 0 ? "text-destructive" : "text-green-600"
                            )}>
                              R$ {Math.max(0, availableLimit).toFixed(2)}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <Progress 
                              value={Math.min(limitUsagePercentage, 100)} 
                              className="h-2"
                              indicatorClassName={
                                limitUsagePercentage > 90 
                                  ? 'bg-destructive' 
                                  : limitUsagePercentage > 70 
                                  ? 'bg-yellow-500' 
                                  : 'bg-green-600'
                              }
                            />
                            <p className="text-xs text-muted-foreground text-center">
                              {limitUsagePercentage.toFixed(1)}% do limite usado
                            </p>
                          </div>

                          {limitUsagePercentage > 90 && (
                            <div className="p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive font-semibold">
                              ⚠️ ATENÇÃO: Limite quase esgotado!
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-3 border-t">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleOpenFormForEdit(account)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1 text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4 mr-1" />
                        Excluir
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir a conta "{account?.bankName}"? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteAccount(account?.id || '')}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              </div>
            );
          })}
        </div>

        {safeAccounts.length === 0 && !showForm && (
          <Card className="border-dashed border-border/70 bg-background/60">
            <CardContent className="pt-6">
              <div className="py-8 text-center text-muted-foreground">
                Nenhuma conta cadastrada ainda
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cards de resumo abaixo dos cartões */}
        <div className="flex flex-col gap-6">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-2 border-green-200 dark:border-green-800 shadow-md">
            <CardHeader className="pb-2 sm:pb-3">
              <CardTitle className="text-sm sm:text-base font-semibold text-green-700 dark:text-green-400 flex items-center gap-2">
                <Wallet className="h-4 w-4 sm:h-5 sm:w-5" />
                Saldo Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-green-700 dark:text-green-400 break-words">
                R$ {totalBalance.toFixed(2)}
              </div>
              <p className="text-xs sm:text-sm text-green-600 dark:text-green-500 mt-1 sm:mt-2">Soma de todas as contas</p>
            </CardContent>
          </Card>

          {/* Card de informações sobre limites */}
          {accountsWithLimit.length > 0 && (
            <Card className={cn(
              "bg-gradient-to-br border-2 shadow-md",
              (accountsUsingLimit || []).length > 0 
                ? "from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 border-yellow-200 dark:border-yellow-800"
                : "from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800"
            )}>
              <CardHeader className="pb-2 sm:pb-3">
                <CardTitle className={cn(
                  "text-sm sm:text-base font-semibold flex items-center gap-2",
                  (accountsUsingLimit || []).length > 0 
                    ? "text-yellow-700 dark:text-yellow-400"
                    : "text-blue-700 dark:text-blue-400"
                )}>
                  <div className={cn(
                    "w-3 h-3 rounded-full",
                    (accountsUsingLimit || []).length > 0 ? "bg-yellow-500" : "bg-blue-500"
                  )}></div>
                  Limites
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Limite disponível</p>
                    <p className={cn(
                      "text-lg sm:text-xl font-bold break-words",
                      (accountsUsingLimit || []).length > 0 
                        ? "text-yellow-700 dark:text-yellow-400"
                        : "text-blue-700 dark:text-blue-400"
                    )}>
                      R$ {totalLimitAvailable.toFixed(2)}
                    </p>
                  </div>
                  {(accountsUsingLimit || []).length > 0 && (
                    <div>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Em uso</p>
                      <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                        R$ {totalLimitUsed.toFixed(2)}
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {(accountsUsingLimit || []).length > 0 
                      ? `${accountsUsingLimit.length} conta(s) usando limite`
                      : `${accountsWithLimit.length} conta(s) com limite`
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
