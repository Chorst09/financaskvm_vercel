"use client";

import * as React from 'react';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useForecasts } from '@/hooks/useForecasts';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { CreditCardForm } from '@/components/credit-cards/credit-card-form';
import type { CreditCard } from '@/lib/types';
import { PlusCircle, Edit, Trash2, CreditCard as CardIcon, Sparkles, Calendar, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { BankLogo } from '@/components/layout/BankLogo';
import { getCategoryByName } from '@/components/transactions/categories';
import { Progress } from '@/components/ui/progress';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { cn } from '@/lib/utils';

function getCardTheme(bankName?: string) {
  const name = (bankName || '').toLowerCase();
  if (name.includes('nubank') || name.includes('roxinho')) {
    return {
      gradient: 'from-[#3A054A] via-[#820AD1] to-[#1E0230]',
      shadow: 'shadow-[0_12px_35px_rgba(130,10,209,0.35)]',
      border: 'border-purple-500/40',
      accent: 'text-purple-300',
      pill: 'bg-purple-500/20 text-purple-200 border-purple-500/30',
    };
  }
  if (name.includes('inter')) {
    return {
      gradient: 'from-[#1F1203] via-[#FF7A00] to-[#662800]',
      shadow: 'shadow-[0_12px_35px_rgba(255,122,0,0.35)]',
      border: 'border-orange-500/40',
      accent: 'text-orange-300',
      pill: 'bg-orange-500/20 text-orange-200 border-orange-500/30',
    };
  }
  if (name.includes('itaú') || name.includes('itau')) {
    return {
      gradient: 'from-[#17110A] via-[#EC7000] to-[#0A2540]',
      shadow: 'shadow-[0_12px_35px_rgba(236,112,0,0.35)]',
      border: 'border-amber-500/40',
      accent: 'text-amber-300',
      pill: 'bg-amber-500/20 text-amber-200 border-amber-500/30',
    };
  }
  if (name.includes('bradesco')) {
    return {
      gradient: 'from-[#2B0409] via-[#CC092F] to-[#120004]',
      shadow: 'shadow-[0_12px_35px_rgba(204,9,47,0.35)]',
      border: 'border-rose-500/40',
      accent: 'text-rose-300',
      pill: 'bg-rose-500/20 text-rose-200 border-rose-500/30',
    };
  }
  if (name.includes('santander')) {
    return {
      gradient: 'from-[#2A0202] via-[#EC0000] to-[#140000]',
      shadow: 'shadow-[0_12px_35px_rgba(236,0,0,0.35)]',
      border: 'border-red-500/40',
      accent: 'text-red-300',
      pill: 'bg-red-500/20 text-red-200 border-red-500/30',
    };
  }
  if (name.includes('brasil') || name.includes('bb')) {
    return {
      gradient: 'from-[#07162C] via-[#003882] to-[#FFCC00]/30',
      shadow: 'shadow-[0_12px_35px_rgba(0,56,130,0.35)]',
      border: 'border-blue-400/40',
      accent: 'text-yellow-300',
      pill: 'bg-blue-500/20 text-blue-200 border-blue-500/30',
    };
  }
  if (name.includes('c6')) {
    return {
      gradient: 'from-[#121212] via-[#262626] to-[#050505]',
      shadow: 'shadow-[0_12px_35px_rgba(255,255,255,0.12)]',
      border: 'border-white/20',
      accent: 'text-slate-200',
      pill: 'bg-slate-700/30 text-slate-200 border-white/20',
    };
  }
  if (name.includes('xp')) {
    return {
      gradient: 'from-[#0B0C10] via-[#1F2833] to-[#C5A059]/30',
      shadow: 'shadow-[0_12px_35px_rgba(197,160,89,0.25)]',
      border: 'border-amber-400/30',
      accent: 'text-amber-300',
      pill: 'bg-amber-500/20 text-amber-200 border-amber-500/30',
    };
  }
  // Default moderno Dark Emerald / Deep Cyan
  return {
    gradient: 'from-[#07131D] via-[#0F3942] to-[#041A22]',
    shadow: 'shadow-[0_12px_35px_rgba(16,185,129,0.25)]',
    border: 'border-teal-500/30',
    accent: 'text-teal-300',
    pill: 'bg-teal-500/20 text-teal-200 border-teal-500/30',
  };
}

export default function CreditCardsPage() {
  const {
    cards: creditCards = [],
    addCard: addCreditCard,
    updateCard: updateCreditCard,
    deleteCard: deleteCreditCard,
    loading,
    error,
  } = useCreditCards() || {};
  const { forecastItems = [] } = useForecasts() || {};
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingCreditCard, setEditingCreditCard] = React.useState<CreditCard | null>(null);
  const { toast } = useToast();

  // Calcular gastos previstos por cartão
  const cardForecasts = React.useMemo(() => {
    const forecasts: Record<string, number> = {};
    
    forecastItems.forEach(item => {
      if (item.type === 'expense' && item.creditCardId) {
        const categoryConfig = getCategoryByName(item.category);
        if (categoryConfig?.isCreditCard) {
          forecasts[item.creditCardId] = (forecasts[item.creditCardId] || 0) + Math.abs(item.amount);
        }
      }
    });
    
    return forecasts;
  }, [forecastItems]);

  const handleOpenFormForEdit = (card: CreditCard) => {
    setEditingCreditCard(card);
    setIsFormOpen(true);
  };

  const handleOpenFormForAdd = () => {
    setEditingCreditCard(null);
    setIsFormOpen(true);
  };

  const handleFormSubmitSuccess = () => {
    setIsFormOpen(false);
    setEditingCreditCard(null);
  };

  const handleDeleteCreditCard = async (id: string) => {
    if (!id || typeof id !== 'string' || id.trim().length < 5) {
      toast({ 
        variant: "destructive", 
        title: "Erro", 
        description: "ID do cartão inválido. Recarregue a página e tente novamente." 
      });
      return;
    }
    
    try {
      const success = await deleteCreditCard(id);
      if (success) {
        toast({ title: "Cartão excluído", description: "O cartão de crédito foi removido com sucesso." });
      } else {
        const errorMessage = error || "Não foi possível excluir o cartão.";
        toast({ 
          variant: "destructive", 
          title: "Erro", 
          description: errorMessage 
        });
      }
    } catch (err) {
      console.error('Erro ao excluir cartão:', err);
      toast({ 
        variant: "destructive", 
        title: "Erro", 
        description: "Erro inesperado ao excluir o cartão." 
      });
    }
  };

  const totalLimit = creditCards.reduce((acc, card) => acc + (card.creditLimit || 0), 0);
  const totalInvoices = creditCards.reduce((acc, card) => acc + (cardForecasts[card.id] || 0), 0);
  const totalAvailable = Math.max(0, totalLimit - totalInvoices);

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-rose-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[140px]" />

      {/* Cabeçalho V2 com Glassmorphism Neon */}
      <ZenV2ModuleHeader
        title="Cartões de Crédito"
        subtitle="Gerencie limites, faturas, fechamentos e acompanhe seus cartões com visual 3D moderno."
        icon={CardIcon}
        iconColor="rose"
        badge="Faturas & Limites"
      >
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <button
              onClick={handleOpenFormForAdd}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold text-xs shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4 stroke-[2.5]" />
              <span>Novo Cartão</span>
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white">
            <DialogHeader>
              <DialogTitle className="font-headline text-white text-lg">
                {editingCreditCard ? 'Editar Cartão de Crédito' : 'Adicionar Novo Cartão de Crédito'}
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-xs">
                {editingCreditCard ? 'Atualize os detalhes do cartão.' : 'Preencha os detalhes do novo cartão.'}
              </DialogDescription>
            </DialogHeader>
            <CreditCardForm
              onSubmitSuccess={handleFormSubmitSuccess}
              initialData={editingCreditCard}
              onAddCreditCard={addCreditCard}
              onUpdateCreditCard={updateCreditCard}
              apiError={error}
            />
          </DialogContent>
        </Dialog>
      </ZenV2ModuleHeader>

      {/* 4 Cards KPI Neon Glass */}
      <ZenV2KpiCards
        cards={[
          {
            title: "Limite Total",
            value: `R$ ${totalLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Limite de crédito global",
            foot: "Soma de todos os cartões",
            icon: CardIcon,
            variant: "cyan",
          },
          {
            title: "Faturas do Mês",
            value: `R$ ${totalInvoices.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Gastos comprometidos",
            foot: "Total previsto em faturas",
            icon: CardIcon,
            variant: "rose",
          },
          {
            title: "Limite Disponível",
            value: `R$ ${totalAvailable.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Margem livre para compras",
            foot: "Disponível para uso imediato",
            icon: CardIcon,
            variant: "emerald",
          },
          {
            title: "Cartões Ativos",
            value: creditCards.length.toString(),
            delta: "Emissores cadastrados",
            foot: "Bandeiras e bancos integrados",
            icon: CardIcon,
            variant: "purple",
          },
        ]}
      />

      {/* Container Principal Glassmorphism dos Cartões */}
      <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-6 lg:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-rose-400" />
              Seus Cartões Físicos & Virtuais
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Visualize faturas, consumo de limite e detalhes de fechamento em tempo real.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25">
            {creditCards.length} {creditCards.length === 1 ? 'cartão ativo' : 'cartões ativos'}
          </span>
        </div>

        {creditCards.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.25)]">
              <CardIcon className="h-8 w-8 stroke-[1.8]" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-white">Nenhum cartão cadastrado ainda</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Cadastre seus cartões de crédito para acompanhar faturas automáticas, datas de vencimento e limites disponíveis.
              </p>
            </div>
            <button
              onClick={handleOpenFormForAdd}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Cadastrar Primeiro Cartão
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-7">
            {creditCards.map((card) => {
              const forecastedAmount = cardForecasts[card.id] || 0;
              const limit = card.creditLimit || 0;
              const availableLimit = Math.max(0, limit - forecastedAmount);
              const usagePercent = limit > 0 ? Math.min(100, (forecastedAmount / limit) * 100) : 0;
              const theme = getCardTheme(card.bankName);

              return (
                <div
                  key={card.id}
                  className="group relative flex flex-col rounded-3xl border border-white/10 bg-[#07131D]/90 backdrop-blur-xl overflow-hidden shadow-[0_12px_35px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-white/20 hover:-translate-y-1"
                >
                  {/* Visual 3D do Cartão de Crédito */}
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
                      {/* Reflexo holográfico translúcido */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-60" />
                      
                      {/* Textura geométrica de segurança do cartão */}
                      <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full border border-white/10" />
                      <div className="pointer-events-none absolute -right-6 -top-6 w-36 h-36 rounded-full border border-white/5" />

                      {/* Topo do Cartão: Logo do Banco + NFC Contactless Wave */}
                      <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center p-1 border border-white/20 shadow-md">
                            <BankLogo photoUrl={card.photoUrl} logoKey={card.logoKey} className="w-6 h-6 object-contain" />
                          </div>
                          <div>
                            <span className="font-black text-sm text-white tracking-wide drop-shadow-md">
                              {card.bankName}
                            </span>
                            <span className="block text-[10px] text-white/70 uppercase tracking-widest font-semibold">
                              {card.cardFlag || 'Platinum'}
                            </span>
                          </div>
                        </div>

                        {/* Ícone Contactless (Ondas NFC) */}
                        <div className="text-white/80 p-1.5 rounded-lg bg-black/20 backdrop-blur-sm border border-white/10" title="Contactless Pagamento por Aproximação">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <path d="M8.5 16.5a5 5 0 0 1 0-7" />
                            <path d="M12 19a8.5 8.5 0 0 0 0-12" />
                            <path d="M15.5 21.5a12 12 0 0 0 0-17" />
                          </svg>
                        </div>
                      </div>

                      {/* Centro do Cartão: Chip EMV Metálico Dourado 3D */}
                      <div className="relative z-10 flex items-center gap-3 my-auto">
                        <div className="relative w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 p-0.5 shadow-md border border-amber-300/60 overflow-hidden">
                          <div className="w-full h-full border border-amber-700/30 rounded-sm grid grid-cols-2 grid-rows-3 gap-[1px] opacity-75">
                            <div className="border-r border-b border-amber-900/40"></div>
                            <div className="border-b border-amber-900/40"></div>
                            <div className="border-r border-b border-amber-900/40"></div>
                            <div className="border-b border-amber-900/40"></div>
                            <div className="border-r border-b border-amber-900/40"></div>
                            <div></div>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono tracking-widest text-white/80 drop-shadow">
                          •••• 8842
                        </span>
                      </div>

                      {/* Rodapé do Cartão: Titular e Bandeira */}
                      <div className="relative z-10 flex items-end justify-between text-white">
                        <div>
                          <span className="block text-[9px] uppercase tracking-wider text-white/70 font-bold">
                            Titular
                          </span>
                          <span className="text-xs font-bold tracking-wider uppercase drop-shadow-md">
                            FAMÍLIA ZEN
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[9px] uppercase tracking-wider text-white/70 font-bold">
                            Vencimento
                          </span>
                          <span className="text-xs font-black tracking-wider text-white drop-shadow-md">
                            Dia {card.dueDateDay || '10'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Informações de Fatura e Limite (Frosted Glass Panel) */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Linha de Limites */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-slate-400 font-medium">Fatura Atual:</span>
                        <span className="font-extrabold text-rose-400 text-sm">
                          R$ {forecastedAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-slate-400 font-medium">Limite Disponível:</span>
                        <span className="font-extrabold text-emerald-400 text-sm">
                          R$ {availableLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      {/* Barra de Progresso do Limite com Glow */}
                      <div className="space-y-1 pt-1">
                        <div className="w-full bg-slate-950/80 rounded-full h-2 overflow-hidden border border-white/5 p-0.5">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              usagePercent > 85
                                ? "bg-gradient-to-r from-red-500 to-rose-600 shadow-[0_0_10px_rgba(244,63,94,0.6)]"
                                : usagePercent > 60
                                ? "bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                                : "bg-gradient-to-r from-emerald-400 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                            )}
                            style={{ width: `${usagePercent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{usagePercent.toFixed(0)}% comprometido</span>
                          <span>Limite Total: R$ {limit.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                        </div>
                      </div>
                    </div>

                    {/* Chips Informativos */}
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5 text-center">
                      <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5">
                        <span className="block text-[10px] text-slate-400 font-medium">Fechamento</span>
                        <span className="text-xs font-bold text-cyan-300">
                          Dia {card.closingDay || '03'}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5">
                        <span className="block text-[10px] text-slate-400 font-medium">Vencimento</span>
                        <span className="text-xs font-bold text-amber-300">
                          Dia {card.dueDateDay || '10'}
                        </span>
                      </div>
                    </div>

                    {/* Ações Rápidas */}
                    <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenFormForEdit(card)}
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
                              Tem certeza que deseja excluir o cartão <strong>{card.bankName}</strong>? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white">
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteCreditCard(card.id)}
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
