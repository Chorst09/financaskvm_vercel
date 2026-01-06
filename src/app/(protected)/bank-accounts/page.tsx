'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useLimitAlerts } from '@/hooks/useLimitAlerts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Wallet, Edit, Trash2 } from 'lucide-react';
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
import { getBankColors, detectBankLogoKey } from '@/lib/bank-colors';
import { cn } from '@/lib/utils';

interface BankAccount {
  id: string;
  name: string;
  accountNumber: string;
  agency?: string;
  accountType: string;
  balance: number;
  accountLimit?: number;
  updatedAt: string;
  logoKey?: string;
  photoUrl?: string;
}

export default function BankAccounts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { accounts, loading, error, addAccount } = useBankAccounts();
  const { criticalAccounts, accountsUsingLimit } = useLimitAlerts(accounts);
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    accountNumber: '',
    agency: '',
    accountType: 'corrente' as 'corrente' | 'poupança' | 'investimento',
    balance: '',
    accountLimit: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading' || loading) {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  if (!session) {
    return null;
  }

  const handleOpenFormForAdd = () => {
    setEditingAccount(null);
    setFormData({
      name: '',
      accountNumber: '',
      agency: '',
      accountType: 'corrente',
      balance: '',
      accountLimit: '',
    });
    setShowForm(true);
  };

  const handleOpenFormForEdit = (account: BankAccount) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      accountNumber: account.accountNumber,
      agency: account.agency || '',
      accountType: account.accountType as any,
      balance: account.balance.toString(),
      accountLimit: account.accountLimit?.toString() || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingAccount) {
      // Atualizar conta existente
      const response = await fetch(`/api/bank-accounts/${editingAccount.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          accountNumber: formData.accountNumber,
          agency: formData.agency || undefined,
          accountType: formData.accountType,
          balance: parseFloat(formData.balance) || 0,
          accountLimit: parseFloat(formData.accountLimit) || undefined,
        }),
      });

      if (response.ok) {
        toast({ title: "Conta atualizada", description: "A conta foi atualizada com sucesso." });
        window.location.reload(); // Recarregar para atualizar a lista
      } else {
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível atualizar a conta." });
      }
    } else {
      // Adicionar nova conta
      const success = await addAccount(
        formData.name,
        formData.accountNumber,
        formData.accountType,
        parseFloat(formData.balance) || 0,
        formData.agency || undefined,
        parseFloat(formData.accountLimit) || undefined
      );

      if (success) {
        toast({ title: "Conta adicionada", description: "A conta foi criada com sucesso." });
      }
    }

    setFormData({
      name: '',
      accountNumber: '',
      agency: '',
      accountType: 'corrente',
      balance: '',
      accountLimit: '',
    });
    setShowForm(false);
    setEditingAccount(null);
  };

  const handleDeleteAccount = async (id: string) => {
    const response = await fetch(`/api/bank-accounts/${id}`, {
      method: 'DELETE',
    });

    if (response.ok) {
      toast({ title: "Conta excluída", description: "A conta foi removida com sucesso." });
      window.location.reload();
    } else {
      toast({ variant: "destructive", title: "Erro", description: "Não foi possível excluir a conta." });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  
  // Calcular estatísticas dos limites
  const accountsWithLimit = accounts.filter(acc => acc.accountLimit && acc.accountLimit > 0);
  const totalLimitUsed = accountsUsingLimit.reduce((sum, acc) => sum + Math.abs(acc.balance), 0);
  const totalLimitAvailable = accountsWithLimit.reduce((sum, acc) => {
    const limitUsed = acc.balance < 0 ? Math.abs(acc.balance) : 0;
    return sum + Math.max(0, (acc.accountLimit || 0) - limitUsed);
  }, 0);

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Contas Bancárias</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">Gerencie suas contas</p>
        </div>
        <Button onClick={handleOpenFormForAdd} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          <span>Nova Conta</span>
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Alertas de limite */}
      {criticalAccounts.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <h3 className="font-semibold">🚨 ATENÇÃO: Limites Críticos!</h3>
          </div>
          <p className="text-sm">
            {criticalAccounts.length} conta(s) com limite quase esgotado ou esgotado:
          </p>
          <ul className="text-sm mt-2 space-y-1">
            {criticalAccounts.map(acc => {
              const limitUsed = Math.abs(acc.balance);
              const limitUsagePercentage = acc.accountLimit ? (limitUsed / acc.accountLimit) * 100 : 0;
              return (
                <li key={acc.id} className="flex justify-between">
                  <span>• {acc.name}</span>
                  <span className="font-semibold">{limitUsagePercentage.toFixed(1)}% usado</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {accountsUsingLimit.length > 0 && criticalAccounts.length === 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400 px-4 py-3 rounded-lg">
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}</DialogTitle>
            <DialogDescription>
              {editingAccount ? 'Atualize os dados da conta bancária.' : 'Preencha os dados da nova conta bancária.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nome da Conta</label>
                <Input
                  type="text"
                  placeholder="Ex: Conta Corrente"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Número da Conta</label>
                <Input
                  type="text"
                  placeholder="Ex: 123456"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  required
                  disabled={!!editingAccount}
                  className={editingAccount ? 'bg-muted' : ''}
                />
                {editingAccount && (
                  <p className="text-xs text-muted-foreground mt-1">O número da conta não pode ser alterado</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Agência (Opcional)</label>
                <Input
                  type="text"
                  placeholder="Ex: 1234"
                  value={formData.agency}
                  onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tipo</label>
                <select
                  value={formData.accountType}
                  onChange={(e) => setFormData({ ...formData, accountType: e.target.value as any })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="corrente">Corrente</option>
                  <option value="poupança">Poupança</option>
                  <option value="investimento">Investimento</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  {editingAccount ? 'Saldo Atual' : 'Saldo Inicial'}
                </label>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Limite da Conta (Opcional)</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.accountLimit}
                  onChange={(e) => setFormData({ ...formData, accountLimit: e.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button type="submit" className="w-full sm:w-auto">
                {editingAccount ? 'Atualizar' : 'Adicionar'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="w-full sm:w-auto">
                Cancelar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 sm:gap-7 lg:gap-10">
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
            accountsUsingLimit.length > 0 
              ? "from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 border-yellow-200 dark:border-yellow-800"
              : "from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800"
          )}>
            <CardHeader className="pb-2 sm:pb-3">
              <CardTitle className={cn(
                "text-sm sm:text-base font-semibold flex items-center gap-2",
                accountsUsingLimit.length > 0 
                  ? "text-yellow-700 dark:text-yellow-400"
                  : "text-blue-700 dark:text-blue-400"
              )}>
                <div className={cn(
                  "w-3 h-3 rounded-full",
                  accountsUsingLimit.length > 0 ? "bg-yellow-500" : "bg-blue-500"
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
                    accountsUsingLimit.length > 0 
                      ? "text-yellow-700 dark:text-yellow-400"
                      : "text-blue-700 dark:text-blue-400"
                  )}>
                    R$ {totalLimitAvailable.toFixed(2)}
                  </p>
                </div>
                {accountsUsingLimit.length > 0 && (
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Em uso</p>
                    <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                      R$ {totalLimitUsed.toFixed(2)}
                    </p>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {accountsUsingLimit.length > 0 
                    ? `${accountsUsingLimit.length} conta(s) usando limite`
                    : `${accountsWithLimit.length} conta(s) com limite`
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {accounts.map((account) => {
          const logoKey = account.logoKey || detectBankLogoKey(account.name);
          const colors = getBankColors(account.name);
          
          // Calcular uso do limite
          const isNegative = account.balance < 0;
          const limitUsed = isNegative ? Math.abs(account.balance) : 0;
          const availableLimit = account.accountLimit ? account.accountLimit - limitUsed : 0;
          const limitUsagePercentage = account.accountLimit && account.accountLimit > 0 
            ? (limitUsed / account.accountLimit) * 100 
            : 0;
          
          // Determinar cor do saldo baseado no status
          const getBalanceColor = () => {
            if (isNegative) {
              if (limitUsagePercentage > 90) return 'text-red-600 dark:text-red-400';
              if (limitUsagePercentage > 70) return 'text-orange-600 dark:text-orange-400';
              return 'text-yellow-600 dark:text-yellow-400';
            }
            return 'text-green-600 dark:text-green-400';
          };
          
          return (
            <Card 
              key={account.id} 
              className={cn(
                "hover:shadow-xl transition-all duration-200 border-2 overflow-hidden",
                colors.border,
                "hover:border-primary/50",
                isNegative && limitUsagePercentage > 90 && "ring-2 ring-red-500/50"
              )}
            >
              <div className={cn("h-2 bg-gradient-to-r", colors.from, colors.to)} />
              <CardHeader className="pb-2 sm:pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <BankLogo 
                      logoKey={logoKey} 
                      photoUrl={account.photoUrl}
                      className="w-6 h-6 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base sm:text-lg font-semibold truncate">{account.name}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm capitalize mt-1">{account.accountType}</CardDescription>
                    </div>
                  </div>
                  <Wallet className={cn("w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0", colors.text)} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Número</p>
                    <p className="font-mono text-sm sm:text-base mt-1 break-all">{account.accountNumber}</p>
                    {account.agency && (
                      <>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium mt-2">Agência</p>
                        <p className="font-mono text-sm sm:text-base mt-1">{account.agency}</p>
                      </>
                    )}
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Saldo</p>
                    <p className={cn("text-2xl sm:text-3xl font-bold mt-1 break-words", getBalanceColor())}>
                      R$ {account.balance.toFixed(2)}
                    </p>
                    
                    {/* Informações do limite quando negativo */}
                    {isNegative && account.accountLimit && account.accountLimit > 0 && (
                      <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                          <p className="text-xs font-semibold text-yellow-700 dark:text-yellow-400">
                            USANDO LIMITE DA CONTA
                          </p>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-yellow-600 dark:text-yellow-400">Limite usado:</span>
                            <span className="font-semibold text-yellow-700 dark:text-yellow-300">
                              R$ {limitUsed.toFixed(2)}
                            </span>
                          </div>
                          
                          <div className="flex justify-between text-xs">
                            <span className="text-yellow-600 dark:text-yellow-400">Limite disponível:</span>
                            <span className={cn(
                              "font-semibold",
                              availableLimit <= 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"
                            )}>
                              R$ {Math.max(0, availableLimit).toFixed(2)}
                            </span>
                          </div>
                          
                          <div className="mt-2">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-yellow-600 dark:text-yellow-400">Uso do limite:</span>
                              <span className="font-semibold text-yellow-700 dark:text-yellow-300">
                                {limitUsagePercentage.toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-yellow-200 dark:bg-yellow-800 rounded-full h-2">
                              <div 
                                className={cn(
                                  "h-2 rounded-full transition-all duration-300",
                                  limitUsagePercentage > 90 ? "bg-red-500" :
                                  limitUsagePercentage > 70 ? "bg-orange-500" : "bg-yellow-500"
                                )}
                                style={{ width: `${Math.min(limitUsagePercentage, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                          
                          {limitUsagePercentage > 90 && (
                            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                              <p className="text-xs text-red-700 dark:text-red-400 font-semibold">
                                ⚠️ ATENÇÃO: Limite quase esgotado!
                              </p>
                            </div>
                          )}
                          
                          {availableLimit <= 0 && (
                            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                              <p className="text-xs text-red-700 dark:text-red-400 font-semibold">
                                🚨 LIMITE ESGOTADO!
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* Mostrar limite total quando positivo */}
                    {!isNegative && account.accountLimit && account.accountLimit > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Limite disponível: R$ {account.accountLimit.toFixed(2)}
                        </p>
                      </div>
                    )}
                    
                    {account.updatedAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Atualizado em {formatDate(account.updatedAt)}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenFormForEdit(account as any)}
                      className="flex-1"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Editar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir a conta "{account.name}"? Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteAccount(account.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {accounts.length === 0 && !showForm && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8 text-gray-500">
              Nenhuma conta cadastrada ainda
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
