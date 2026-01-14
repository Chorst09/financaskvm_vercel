
"use client";

import * as React from 'react';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useForecasts } from '@/hooks/useForecasts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { PlusCircle, Edit, Trash2, CreditCard as CreditCardIconLucide } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { BankLogo } from '@/components/layout/BankLogo';
import { getCategoryByName } from '@/components/transactions/categories';
import { Progress } from '@/components/ui/progress';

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
    <div className="w-full px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-headline">Gerenciar Cartões de Crédito</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Visualize e gerencie seus cartões</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenFormForAdd} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Novo Cartão
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-headline">
                {editingCreditCard ? 'Editar Cartão de Crédito' : 'Adicionar Novo Cartão de Crédito'}
              </DialogTitle>
              <DialogDescription>
                {editingCreditCard ? 'Atualize os detalhes do cartão.' : 'Preencha os detalhes do novo cartão.'}
              </DialogDescription>
            </DialogHeader>
            <CreditCardForm
              onSubmitSuccess={handleFormSubmitSuccess}
              initialData={editingCreditCard}
              onAddCreditCard={addCreditCard}
              onUpdateCreditCard={updateCreditCard}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl font-headline">Seus Cartões Cadastrados</CardTitle>
          <CardDescription className="text-sm">Visualize e gerencie seus cartões de crédito.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 w-full">
          {creditCards.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 px-6">Nenhum cartão de crédito cadastrado ainda.</p>
          ) : (
            <div className="w-full">
              <div className="overflow-x-auto">
                <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Nome do Banco</TableHead>
                    <TableHead>Bandeira</TableHead>
                    <TableHead className="text-center">Dia do Vencimento</TableHead>
                    <TableHead className="text-right">Limite Total</TableHead>
                    <TableHead className="text-right">Previsto</TableHead>
                    <TableHead className="text-right">Disponível</TableHead>
                    <TableHead className="text-center pr-6">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {creditCards.map((card) => {
                    const forecastedAmount = cardForecasts[card.id] || 0;
                    const availableLimit = card.creditLimit !== undefined ? card.creditLimit - forecastedAmount : undefined;
                    const usagePercentage = card.creditLimit !== undefined && card.creditLimit > 0 
                      ? (forecastedAmount / card.creditLimit) * 100 
                      : 0;

                    return (
                      <TableRow key={card.id}>
                        <TableCell className="font-medium pl-6">
                          <div className="flex items-center gap-2">
                            <BankLogo logoKey={card.logoKey} photoUrl={card.photoUrl} />
                            {card.bankName}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                            <CreditCardIconLucide className="h-3 w-3" /> 
                            {card.cardFlag}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">{card.dueDateDay}</TableCell>
                        <TableCell className="text-right">
                          {card.creditLimit !== undefined ? `R$ ${card.creditLimit.toFixed(2)}` : '-'}
                        </TableCell>
                        <TableCell className="text-right text-destructive font-medium">
                          {forecastedAmount > 0 ? `R$ ${forecastedAmount.toFixed(2)}` : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {typeof card.creditLimit === 'number' ? (
                            <div className="space-y-1">
                              <div className={`font-medium ${availableLimit !== undefined && availableLimit < 0 ? 'text-destructive' : 'text-accent-foreground'}`}>
                                R$ {(availableLimit ?? card.creditLimit).toFixed(2)}
                              </div>
                              {card.creditLimit > 0 && (
                                <Progress 
                                  value={Math.min(usagePercentage, 100)} 
                                  className="h-1.5"
                                  indicatorClassName={usagePercentage > 90 ? 'bg-destructive' : usagePercentage > 70 ? 'bg-yellow-500' : 'bg-accent'}
                                />
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Sem limite definido</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center pr-6">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenFormForEdit(card)} className="mr-2">
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Editar</span>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Excluir</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir este cartão? Esta ação não pode ser desfeita.
                                  Excluir um cartão não afetará transações ou previsões já associadas a ele (elas perderão a referência ao cartão).
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteCreditCard(card.id)} className="bg-destructive hover:bg-destructive/90">
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
