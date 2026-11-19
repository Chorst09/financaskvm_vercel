
"use client";

import * as React from 'react';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useForecasts } from '@/hooks/useForecasts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { PlusCircle, Edit, Trash2, CreditCard as CardIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { BankLogo } from '@/components/layout/BankLogo';
import { getCategoryByName } from '@/components/transactions/categories';
import { Progress } from '@/components/ui/progress';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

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

  // Debug: verificar dados dos cartões
  React.useEffect(() => {
    if (creditCards.length > 0) {
      console.log('🔍 Cartões carregados:', creditCards);
      creditCards.forEach(card => {
        console.log(`Cartão ${card.bankName}:`, {
          creditLimit: card.creditLimit,
          limit: (card as any).limit,
          tipo: typeof card.creditLimit
        });
      });
    }
  }, [creditCards]);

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
    console.log('🗑️ Tentando excluir cartão com ID:', id, 'Tipo:', typeof id, 'Comprimento:', id?.length);
    
    // Validar ID antes de enviar
    if (!id || typeof id !== 'string' || id.trim().length < 20) {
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
          description: errorMessage.includes('conexão') ? 
            "Erro de conexão. Tente novamente em alguns segundos." : 
            errorMessage 
        });
      }
    } catch (err) {
      console.error('❌ Erro ao excluir cartão:', err);
      toast({ 
        variant: "destructive", 
        title: "Erro", 
        description: "Erro inesperado ao excluir o cartão." 
      });
    }
  };

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
      <ZenV2ModuleHeader
        title="Cartões de Crédito"
        subtitle="Gerencie limites, faturas, fechamentos e acompanhe seus cartões."
        icon={CardIcon}
        iconColor="rose"
        badge="Faturas & Limites"
      >
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <button
              onClick={handleOpenFormForAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold text-xs shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4 stroke-[2.5]" />
              <span>Novo Cartão</span>
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D]">
            <DialogHeader>
              <DialogTitle className="font-headline text-white">
                {editingCreditCard ? 'Editar Cartão de Crédito' : 'Adicionar Novo Cartão de Crédito'}
              </DialogTitle>
              <DialogDescription className="text-slate-300">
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

      <ZenV2KpiCards
        className="mb-6"
        cards={[
          {
            title: "Limite Total",
            value: `R$ ${creditCards.reduce((acc, card) => acc + (card.creditLimit || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Limite de crédito global",
            foot: "Soma de todos os cartões",
            icon: CardIcon,
            variant: "cyan",
          },
          {
            title: "Faturas do Mês",
            value: `R$ ${creditCards.reduce((acc, card) => acc + (cardForecasts[card.id] || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Gastos comprometidos",
            foot: "Total previsto em faturas",
            icon: CardIcon,
            variant: "rose",
          },
          {
            title: "Limite Disponível",
            value: `R$ ${Math.max(0, creditCards.reduce((acc, card) => acc + (card.creditLimit || 0), 0) - creditCards.reduce((acc, card) => acc + (cardForecasts[card.id] || 0), 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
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

      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl font-headline">Seus Cartões Cadastrados</CardTitle>
          <CardDescription className="text-sm">Visualize e gerencie seus cartões de crédito.</CardDescription>
        </CardHeader>
        <CardContent className="p-3 sm:p-6 w-full">
          {creditCards.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Nenhum cartão de crédito cadastrado ainda.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {creditCards.map((card) => {
                const forecastedAmount = cardForecasts[card.id] || 0;
                const availableLimit = card.creditLimit !== undefined ? card.creditLimit - forecastedAmount : undefined;

                return (
                  <div key={card.id} className="space-y-4">
                    {/* Credit Card Visual */}
                    <div className="relative w-full aspect-[1.586/1] rounded-2xl overflow-hidden shadow-2xl">
                      {/* Background Image or Gradient */}
                      {card.photoUrl ? (
                        <div 
                          className="absolute inset-0 bg-cover bg-center"
                          style={{ backgroundImage: `url(${card.photoUrl})` }}
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-600 to-blue-400">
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
                            {!card.photoUrl && (
                              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                                <BankLogo photoUrl={card.photoUrl} logoKey={card.logoKey} className="w-6 h-6 sm:w-8 sm:h-8" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Card Number (simulated) */}
                        <div className="text-lg sm:text-xl font-mono tracking-wider drop-shadow-lg">
                          •••• •••• •••• ••••
                        </div>

                        {/* Card Footer */}
                        <div className="flex items-end justify-between">
                          <div>
                            <div className="text-xs opacity-70 drop-shadow">Valid Thru</div>
                            <div className="text-sm font-medium drop-shadow">••/••</div>
                          </div>
                          <div className="text-right">
                            <div className="text-base sm:text-lg font-bold uppercase drop-shadow-lg">
                              {card.cardFlag}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="bg-card border rounded-xl p-4 space-y-3">
                      <h3 className="font-semibold text-lg">{card.bankName}</h3>
                      <p className="text-sm text-muted-foreground">{card.cardFlag}</p>
                      
                      <div className="space-y-2 pt-2 border-t">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Limite Ocupado:</span>
                          <span className="font-medium text-destructive">
                            R$ {forecastedAmount.toFixed(2)}
                          </span>
                        </div>
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Limite Disponível:</span>
                          <span className="font-medium text-green-600">
                            {card.creditLimit !== undefined 
                              ? `R$ ${(availableLimit ?? 0).toFixed(2)}`
                              : '-'}
                          </span>
                        </div>

                        {card.creditLimit !== undefined && card.creditLimit > 0 && (
                          <div className="space-y-1">
                            <Progress 
                              value={Math.min((forecastedAmount / card.creditLimit) * 100, 100)} 
                              className="h-2"
                              indicatorClassName={
                                (forecastedAmount / card.creditLimit) * 100 > 90 
                                  ? 'bg-destructive' 
                                  : (forecastedAmount / card.creditLimit) * 100 > 70 
                                  ? 'bg-yellow-500' 
                                  : 'bg-green-600'
                              }
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t">
                        <div className="text-sm text-muted-foreground">
                          Vencimento da Próxima Fatura:
                        </div>
                      </div>
                      <div className="text-blue-600 font-semibold text-lg">
                        Dia {card.dueDateDay}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t">
                        <div className="text-sm text-muted-foreground">
                          Valor da Próxima Fatura:
                        </div>
                      </div>
                      <div className="text-destructive font-semibold text-lg">
                        R$ {forecastedAmount.toFixed(2)}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-3">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleOpenFormForEdit(card)}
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
                                Tem certeza que deseja excluir este cartão? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteCreditCard(card.id)} 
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
