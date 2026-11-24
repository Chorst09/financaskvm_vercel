// @ts-nocheck
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useLimitAlerts } from '@/hooks/useLimitAlerts';
import { Button } from '@/components/ui/button';
import { Plus, Wallet, Edit, Trash2, Sparkles, Landmark, AlertTriangle, ShieldCheck } from 'lucide-react';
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
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

function getBankTheme(bankName?: string) {
  const name = (bankName || '').toLowerCase();
  if (name.includes('nubank') || name.includes('roxinho')) {
    return {
      gradient: 'from-[#3A054A] via-[#820AD1] to-[#1E0230]',
      shadow: 'shadow-[0_12px_35px_rgba(130,10,209,0.35)]',
      border: 'border-purple-500/40',
      badge: 'bg-purple-500/20 text-purple-200 border-purple-500/30',
    };
  }
  if (name.includes('inter')) {
    return {
      gradient: 'from-[#1F1203] via-[#FF7A00] to-[#662800]',
      shadow: 'shadow-[0_12px_35px_rgba(255,122,0,0.35)]',
      border: 'border-orange-500/40',
      badge: 'bg-orange-500/20 text-orange-200 border-orange-500/30',
    };
  }
  if (name.includes('itaú') || name.includes('itau')) {
    return {
      gradient: 'from-[#17110A] via-[#EC7000] to-[#0A2540]',
      shadow: 'shadow-[0_12px_35px_rgba(236,112,0,0.35)]',
      border: 'border-amber-500/40',
      badge: 'bg-amber-500/20 text-amber-200 border-amber-500/30',
    };
  }
  if (name.includes('bradesco')) {
    return {
      gradient: 'from-[#2B0409] via-[#CC092F] to-[#120004]',
      shadow: 'shadow-[0_12px_35px_rgba(204,9,47,0.35)]',
      border: 'border-rose-500/40',
      badge: 'bg-rose-500/20 text-rose-200 border-rose-500/30',
    };
  }
  if (name.includes('santander')) {
    return {
      gradient: 'from-[#2A0202] via-[#EC0000] to-[#140000]',
      shadow: 'shadow-[0_12px_35px_rgba(236,0,0,0.35)]',
      border: 'border-red-500/40',
      badge: 'bg-red-500/20 text-red-200 border-red-500/30',
    };
  }
  if (name.includes('brasil') || name.includes('bb')) {
    return {
      gradient: 'from-[#07162C] via-[#003882] to-[#FFCC00]/30',
      shadow: 'shadow-[0_12px_35px_rgba(0,56,130,0.35)]',
      border: 'border-blue-400/40',
      badge: 'bg-blue-500/20 text-blue-200 border-blue-500/30',
    };
  }
  if (name.includes('caixa')) {
    return {
      gradient: 'from-[#041C32] via-[#005CA9] to-[#F37021]/30',
      shadow: 'shadow-[0_12px_35px_rgba(0,92,169,0.35)]',
      border: 'border-cyan-400/40',
      badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-500/30',
    };
  }
  if (name.includes('c6')) {
    return {
      gradient: 'from-[#121212] via-[#262626] to-[#050505]',
      shadow: 'shadow-[0_12px_35px_rgba(255,255,255,0.12)]',
      border: 'border-white/20',
      badge: 'bg-slate-700/30 text-slate-200 border-white/20',
    };
  }
  // Default institucional Emerald/Blue
  return {
    gradient: 'from-[#06181B] via-[#0D3944] to-[#04131A]',
    shadow: 'shadow-[0_12px_35px_rgba(16,185,129,0.25)]',
    border: 'border-emerald-500/30',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30',
  };
}

export default function BankAccounts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { accounts, loading, error, refetch } = useBankAccounts();
  const safeAccounts = Array.isArray(accounts) ? accounts.filter(Boolean) : [];
  const { criticalAccounts, accountsUsingLimit } = useLimitAlerts(safeAccounts);
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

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
      const response = await fetch('/api/bank-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast({ title: "Conta criada", description: "A conta foi cadastrada com sucesso." });
        setShowForm(false);
        if (refetch) refetch();
        return true;
      } else {
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível cadastrar a conta." });
        return false;
      }
    } catch (error) {
      console.error('Error creating account:', error);
      toast({ variant: "destructive", title: "Erro", description: "Erro inesperado ao cadastrar a conta." });
      return false;
    }
  };

  const handleUpdateBankAccount = async (id: string, data: BankAccountFormData) => {
    try {
      const response = await fetch(`/api/bank-accounts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast({ title: "Conta atualizada", description: "A conta foi atualizada com sucesso." });
        setShowForm(false);
        if (refetch) refetch();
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
        if (refetch) refetch();
      } else {
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível excluir a conta." });
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({ variant: "destructive", title: "Erro", description: "Erro inesperado ao excluir a conta." });
    }
  };

  const totalBalance = safeAccounts.reduce((sum, acc) => sum + (acc?.balance || 0), 0);
  const accountsWithLimit = safeAccounts.filter(acc => acc?.accountLimit && acc.accountLimit > 0);
  const totalLimitUsed = (accountsUsingLimit || []).reduce((sum, acc) => sum + Math.abs(acc?.balance || 0), 0);
  const totalLimitAvailable = accountsWithLimit.reduce((sum, acc) => {
    const limitUsed = (acc?.balance || 0) < 0 ? Math.abs(acc.balance) : 0;
    return sum + Math.max(0, (acc?.accountLimit || 0) - limitUsed);
  }, 0);

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-blue-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-cyan-600/10 blur-[140px]" />

      {/* Cabeçalho V2 */}
      <ZenV2ModuleHeader
        title="Contas Bancárias"
        subtitle="Gerencie suas contas, saldos correntes e acompanhe o uso inteligente de limites."
        icon={Landmark}
        iconColor="emerald"
        badge="Instituições"
      >
        <button
          onClick={handleOpenFormForAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Nova Conta</span>
        </button>
      </ZenV2ModuleHeader>

      {/* 4 Cards KPI Neon Glass */}
      <ZenV2KpiCards
        cards={[
          {
            title: "Saldo Consolidado",
            value: `R$ ${totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: totalBalance >= 0 ? "Saldo positivo disponível" : "Saldo em uso de cheque especial",
            foot: "Soma de todas as contas",
            icon: Landmark,
            variant: totalBalance >= 0 ? "emerald" : "rose",
          },
          {
            title: "Limite Total Contratado",
            value: `R$ ${accountsWithLimit.reduce((sum, a) => sum + (a.accountLimit || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: `${accountsWithLimit.length} contas com limite`,
            foot: "Cheque especial aprovado",
            icon: ShieldCheck,
            variant: "cyan",
          },
          {
            title: "Limite Disponível",
            value: `R$ ${totalLimitAvailable.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: totalLimitUsed > 0 ? `R$ ${totalLimitUsed.toFixed(2)} em uso` : "Nenhum limite em uso",
            foot: "Margem livre para emergências",
            icon: Wallet,
            variant: totalLimitUsed > 0 ? "amber" : "emerald",
          },
          {
            title: "Contas Conectadas",
            value: safeAccounts.length.toString(),
            delta: "Bancos e corretoras",
            foot: "Instituições cadastradas",
            icon: Landmark,
            variant: "purple",
          },
        ]}
      />

      {/* Alertas de Limite em Vidro Escuro Neon */}
      {(criticalAccounts || []).length > 0 && (
        <div className="rounded-2xl sm:rounded-3xl border border-rose-500/40 bg-rose-950/30 p-4 sm:p-5 text-rose-300 backdrop-blur-xl shadow-[0_0_25px_rgba(244,63,94,0.15)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 shrink-0">
              <AlertTriangle className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-white">
                Atenção: Limite Bancário Crítico!
              </h3>
              <p className="text-xs text-rose-200/80">
                {criticalAccounts.length} conta(s) com limite quase esgotado ou negativo.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {criticalAccounts.map(acc => {
              const limitUsed = Math.abs(acc?.balance || 0);
              const limitUsagePercentage = acc?.accountLimit ? (limitUsed / acc.accountLimit) * 100 : 0;
              return (
                <span key={acc?.id} className="px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-200">
                  {acc?.bankName}: {limitUsagePercentage.toFixed(0)}% usado
                </span>
              );
            })}
          </div>
        </div>
      )}

      {(accountsUsingLimit || []).length > 0 && (criticalAccounts || []).length === 0 && (
        <div className="rounded-2xl sm:rounded-3xl border border-amber-500/40 bg-amber-950/30 p-4 sm:p-5 text-amber-300 backdrop-blur-xl shadow-[0_0_25px_rgba(245,158,11,0.15)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400 shrink-0">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-white">Contas Usando Limite</h3>
              <p className="text-xs text-amber-200/80">
                {accountsUsingLimit.length} conta(s) estão utilizando cheque especial. Total em uso: R$ {totalLimitUsed.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialog Form */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="font-headline text-white text-lg">
              {editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              {editingAccount ? 'Atualize os dados da conta bancária.' : 'Preencha os dados da nova conta bancária.'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <BankAccountForm
              key={editingAccount?.id || 'new'}
              initialData={editingAccount}
              onAddBankAccount={handleAddBankAccount}
              onUpdateBankAccount={handleUpdateBankAccount}
              onSubmitSuccess={() => setShowForm(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Container Principal Glassmorphism das Contas */}
      <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-6 lg:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              Instituições & Contas Ativas
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Controle de saldos correntes, poupanças e contas de investimentos da família.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
            {safeAccounts.length} {safeAccounts.length === 1 ? 'conta cadastrada' : 'contas cadastradas'}
          </span>
        </div>

        {safeAccounts.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
              <Landmark className="h-8 w-8 stroke-[1.8]" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-white">Nenhuma conta bancária cadastrada</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Cadastre suas contas correntes e poupanças para acompanhar seus saldos e conciliar seus lançamentos.
              </p>
            </div>
            <button
              onClick={handleOpenFormForAdd}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              Cadastrar Primeira Conta
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-7">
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
                account?.accountType || 'Conta Corrente';

              const theme = getBankTheme(account?.bankName);

              return (
                <div
                  key={account?.id}
                  className="group relative flex flex-col rounded-3xl border border-white/10 bg-[#07131D]/90 backdrop-blur-xl overflow-hidden shadow-[0_12px_35px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-white/20 hover:-translate-y-1"
                >
                  {/* Cartão Visual da Instituição */}
                  <div className="p-4 sm:p-5 pb-0">
                    <div
                      className={cn(
                        "relative w-full aspect-[1.586/1] rounded-2xl overflow-hidden p-5 flex flex-col justify-between border transition-transform duration-300 group-hover:scale-[1.02]",
                        "bg-gradient-to-br",
                        theme.gradient,
                        theme.border,
                        theme.shadow
                      )}
                    >
                      {/* Reflexo holográfico */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-60" />

                      {/* Topo do Cartão Bancário */}
                      <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center p-1 border border-white/20 shadow-md">
                            <BankLogo photoUrl={account?.photoUrl} logoKey={account?.logoKey} className="w-6 h-6 object-contain" />
                          </div>
                          <div>
                            <span className="font-black text-sm text-white tracking-wide drop-shadow-md">
                              {account?.bankName}
                            </span>
                            <span className="block text-[10px] text-white/70 uppercase tracking-widest font-semibold">
                              {accountTypeLabel}
                            </span>
                          </div>
                        </div>

                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-black/30 text-white/90 border border-white/15">
                          Ativa
                        </span>
                      </div>

                      {/* Saldo Central do Cartão */}
                      <div className="relative z-10 my-auto">
                        <span className="block text-[10px] text-white/70 uppercase tracking-wider font-semibold">
                          Saldo Disponível
                        </span>
                        <div className={cn(
                          "text-xl sm:text-2xl font-black tracking-tight drop-shadow-lg",
                          isNegative ? "text-rose-400" : "text-emerald-300"
                        )}>
                          R$ {(account?.balance || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>

                      {/* Rodapé do Cartão */}
                      <div className="relative z-10 flex items-end justify-between text-white text-[11px] font-mono">
                        <div>
                          <span className="block text-[9px] text-white/60 font-sans uppercase">Agência</span>
                          <span>{account?.agency || '0001'}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[9px] text-white/60 font-sans uppercase">Conta</span>
                          <span>{account?.accountNumber || '•••• •••-•'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detalhes da Conta */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {account?.accountLimit && account.accountLimit > 0 ? (
                      <div className="space-y-2">
                        <div className="flex justify-between items-baseline text-xs">
                          <span className="text-slate-400 font-medium">Limite Contratado:</span>
                          <span className="font-extrabold text-cyan-300">
                            R$ {account.accountLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="flex justify-between items-baseline text-xs">
                          <span className="text-slate-400 font-medium">Margem Disponível:</span>
                          <span className={cn(
                            "font-extrabold text-sm",
                            availableLimit <= 0 ? "text-rose-400" : "text-emerald-400"
                          )}>
                            R$ {Math.max(0, availableLimit).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>

                        {/* Barra de Limite */}
                        <div className="space-y-1 pt-1">
                          <div className="w-full bg-slate-950/80 rounded-full h-2 overflow-hidden border border-white/5 p-0.5">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                limitUsagePercentage > 85
                                  ? "bg-gradient-to-r from-red-500 to-rose-600 shadow-[0_0_10px_rgba(244,63,94,0.6)]"
                                  : limitUsagePercentage > 40
                                  ? "bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                                  : "bg-gradient-to-r from-emerald-400 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                              )}
                              style={{ width: `${Math.min(limitUsagePercentage, 100)}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>{limitUsagePercentage.toFixed(0)}% do limite em uso</span>
                            <span>{availableLimit > 0 ? 'Seguro' : 'Atenção'}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-2xl bg-slate-950/40 border border-white/5 flex items-center justify-between text-xs">
                        <span className="text-slate-400">Sem limite especial cadastrado</span>
                        <span className="text-emerald-400 font-bold">100% Saldo Próprio</span>
                      </div>
                    )}

                    {/* Ações Rápidas */}
                    <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenFormForEdit(account)}
                        className="flex-1 rounded-xl border-white/10 bg-slate-950/60 text-slate-200 hover:bg-slate-800 hover:text-white text-xs font-semibold"
                      >
                        <Edit className="h-3.5 w-3.5 mr-1 text-cyan-400" />
                        Editar
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 rounded-xl border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 text-xs font-semibold"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Excluir
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-headline text-white">
                              Confirmar Exclusão
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400 text-xs">
                              Tem certeza que deseja excluir a conta <strong>{account?.bankName}</strong>? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white">
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteAccount(account?.id || '')}
                              className="rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold"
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
        )}
      </div>
    </div>
  );
}
