// @ts-nocheck

"use client";

import * as React from 'react';
import { useCategories } from '@/hooks/useCategories';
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
import { CategoryForm } from '@/components/categories/category-form';
import type { CustomCategory } from '@/lib/types';
import { PlusCircle, Edit, Trash2, Lock, ChevronLeft, Tag, Layers, TrendingDown, TrendingUp, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { TRANSACTION_CATEGORIES } from '@/components/transactions/categories';
import { getIconComponent } from '@/components/categories/category-icons';
import { useAllCategories } from '@/hooks/useAllCategories';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';


export default function CategoriesPage() {
  const {
    customCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch,
  } = useCategories();
  const { allCategories } = useAllCategories(customCategories);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<CustomCategory | null>(null);
  const { toast } = useToast();

  const handleOpenFormForEdit = (category: CustomCategory) => {
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  const handleOpenFormForAdd = () => {
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  const handleFormSubmitSuccess = () => {
    setIsFormOpen(false);
    setEditingCategory(null);
    refetch(); // Refresh the categories list to show the new/updated category
  };

  const handleDeleteCategory = (id: string) => {
    deleteCategory(id);
    refetch(); // Refresh the categories list after deletion
    toast({ title: "Categoria excluída", description: "A categoria foi removida com sucesso." });
  };

  const totalExpenseCategories = allCategories.filter(c => c.type === 'expense').length;
  const totalIncomeCategories = allCategories.filter(c => c.type === 'income').length;
  const customCount = customCategories.length;

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Gerenciar Categorias"
        subtitle="Organize e classifique seus lançamentos para relatórios precisos"
        icon={Tag}
        iconColor="emerald"
        badge="Classificação"
      >
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <button
              onClick={handleOpenFormForAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4 stroke-[3]" />
              <span>Nova Categoria</span>
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto border-border/70 bg-background/95 text-foreground backdrop-blur-2xl dark:border-slate-700/80 dark:bg-slate-950/95">
            <DialogHeader>
              <DialogTitle className="font-headline">
                {editingCategory ? 'Editar Categoria' : 'Adicionar Nova Categoria'}
              </DialogTitle>
              <DialogDescription>
                {editingCategory ? 'Atualize os detalhes da categoria.' : 'Preencha os detalhes da nova categoria.'}
              </DialogDescription>
            </DialogHeader>
            <CategoryForm
              onSubmitSuccess={handleFormSubmitSuccess}
              initialData={editingCategory}
              onAddCategory={addCategory}
              onUpdateCategory={updateCategory}
              existingCategoryNames={allCategories.map(c => c.name)}
            />
          </DialogContent>
        </Dialog>
      </ZenV2ModuleHeader>

      <ZenV2KpiCards
        cards={[
          {
            title: 'Total de Categorias',
            value: allCategories.length.toString(),
            color: 'emerald',
            badge: `${allCategories.length} cadastradas`,
            badgePositive: true,
            icon: Layers,
            footNote: 'Categorias ativas no sistema',
          },
          {
            title: 'Despesas',
            value: totalExpenseCategories.toString(),
            color: 'rose',
            badge: `${totalExpenseCategories} categorias`,
            icon: TrendingDown,
            footNote: 'Saídas e custos recorrentes',
          },
          {
            title: 'Receitas',
            value: totalIncomeCategories.toString(),
            color: 'cyan',
            badge: `${totalIncomeCategories} categorias`,
            badgePositive: true,
            icon: TrendingUp,
            footNote: 'Entradas, salários e rendas',
          },
          {
            title: 'Personalizadas',
            value: customCount.toString(),
            color: 'purple',
            badge: `${customCount} criadas`,
            badgePositive: true,
            icon: Sparkles,
            footNote: 'Criadas exclusivamente por você',
          },
        ]}
      />

      <Card className="rounded-3xl border border-white/10 bg-slate-900/50 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36)] overflow-hidden">
        <CardHeader className="border-b border-white/5 pb-4">
          <CardTitle className="font-headline text-lg text-white">Suas Categorias</CardTitle>
          <CardDescription className="text-xs text-slate-400">Visualize e gerencie suas categorias de transações. Categorias padrão não podem ser editadas.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ícone</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allCategories.map((category) => {
                  const Icon = category.icon;
                  const isCustom = 'isCustom' in category && category.isCustom;
                  return (
                    <TableRow key={category.name}>
                      <TableCell>
                        <Icon className="h-5 w-5" />
                      </TableCell>
                      <TableCell className="font-medium">
                        {category.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant={category.type === 'income' ? 'secondary' : 'outline'}>
                            {category.type === 'income' ? 'Receita' : 'Despesa'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {isCustom ? (
                             <>
                                <Button variant="ghost" size="icon" onClick={() => handleOpenFormForEdit(category as CustomCategory)} className="mr-2">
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
                                        Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita e não afetará transações já existentes.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteCategory((category as CustomCategory).id)} className="bg-destructive hover:bg-destructive/90">
                                        Excluir
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                                </AlertDialog>
                            </>
                        ) : (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Lock className="h-4 w-4 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Categoria padrão não pode ser alterada.</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
