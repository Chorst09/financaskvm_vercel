"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ClipboardList, Eye, Pencil, Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
} from '@/components/ui/alert-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useFamilyFinancialPlanningsDB } from '@/hooks/useFamilyFinancialPlanningsDB';

import {
  formatBRL,
  parseBRLAmount,
  type FamilyFinancialPlanningReport,
  type RiskProfile,
} from '@/lib/family-financial-planning';

const formSchema = z.object({
  monthlyNetIncome: z
    .string()
    .min(1, { message: 'Informe a renda mensal líquida.' })
    .refine((v) => {
      const n = parseBRLAmount(v);
      return typeof n === 'number' && Number.isFinite(n) && n > 0;
    }, { message: 'Valor inválido. Ex: R$ 10.000' }),
  familyComposition: z
    .string()
    .min(2, { message: 'Descreva a composição familiar.' })
    .max(120),
  fixedExpenses: z
    .string()
    .min(1, { message: 'Informe os gastos fixos estimados.' })
    .refine((v) => {
      const n = parseBRLAmount(v);
      return typeof n === 'number' && Number.isFinite(n) && n >= 0;
    }, { message: 'Valor inválido. Ex: R$ 5.000' }),
  debts: z.string().min(1).max(500).default('NENHUMA'),
  objectives: z
    .string()
    .min(2, { message: 'Liste ao menos um objetivo (ex: APOSENTADORIA, VIAGEM).' })
    .max(500),
  riskProfile: z.enum(['CONSERVADOR', 'MODERADO', 'ARROJADO']).default('MODERADO'),
});

function parseObjectives(input: string) {
  return input
    .split(/[,;\n]/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function percentLabel(p: number) {
  return `${Math.round(p * 100)}%`;
}

function healthLabel(h: FamilyFinancialPlanningReport['analysis']['health']) {
  if (h === 'endividados') return 'Endividados';
  if (h === 'equilibrados') return 'Equilibrados';
  return 'Poupadores';
}

function formatDateTimeBR(date: string) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleString('pt-BR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ReportView({ report }: { report: FamilyFinancialPlanningReport }) {
  return (
    <div className="space-y-8">
      {/* 1. Analise */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">1. Análise da Situação Atual</h3>
        <p className="text-sm text-muted-foreground">{report.analysis.summary}</p>
        <div className="text-sm">
          <strong>Saúde financeira:</strong> {healthLabel(report.analysis.health)}
        </div>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {report.analysis.actions.map((a, i) => (
            <li key={`analysis-${i}`}>{a}</li>
          ))}
        </ul>
      </div>

      {/* 2. Reserva */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">2. Cálculo da Reserva de Emergência</h3>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {report.emergencyFund.actions.map((a, i) => (
            <li key={`reserve-${i}`}>{a}</li>
          ))}
        </ul>

        <div className="space-y-2">
          <div className="text-sm font-medium">Onde alocar (liquidez diária):</div>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {report.emergencyFund.allocationSuggestions.map((s, i) => (
              <li key={`alloc-${i}`}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. Orcamento */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">3. Sugestão de Orçamento (Regra 50-30-20 Ajustada)</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoria</TableHead>
              <TableHead className="text-right">% da renda</TableHead>
              <TableHead className="text-right">Teto sugerido</TableHead>
              <TableHead>Observações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.budget.rows.map((row) => (
              <TableRow key={row.group}>
                <TableCell className="font-medium">{row.group}</TableCell>
                <TableCell className="text-right">{percentLabel(row.percent)}</TableCell>
                <TableCell className="text-right font-mono">{formatBRL(row.ceiling)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.notes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {report.budget.actions.map((a, i) => (
            <li key={`budget-${i}`}>{a}</li>
          ))}
        </ul>
      </div>

      {/* 4. Objetivos */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">4. Plano de Ação para Objetivos</h3>
        {report.objectivePlans.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum objetivo informado. Inclua ao menos 1 objetivo para gerar recomendações.
          </p>
        ) : (
          <div className="space-y-4">
            {report.objectivePlans.map((p) => (
              <div key={p.objective} className="rounded-lg border p-4 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="font-semibold">{p.objective}</div>
                  <div className="text-xs text-muted-foreground">Prazo: {p.horizon}</div>
                </div>

                <div className="text-sm font-medium">Categoria(s) de investimento sugerida(s):</div>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  {p.investmentCategories.map((c, i) => (
                    <li key={`cat-${p.objective}-${i}`}>{c}</li>
                  ))}
                </ul>

                <div className="text-sm font-medium">Ações:</div>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  {p.actions.map((a, i) => (
                    <li key={`act-${p.objective}-${i}`}>{a}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Blindagem */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">5. Checklist de Blindagem</h3>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {report.protectionChecklist.map((i, idx) => (
            <li key={`shield-${idx}`}>{i}</li>
          ))}
        </ul>
      </div>

      {/* Dicas de Ouro */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Dicas de Ouro (para começar hoje)</h3>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {report.goldenTips.slice(0, 3).map((t, idx) => (
            <li key={`tip-${idx}`}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function FamilyFinancialPlanningCard() {
  const { toast } = useToast();
  const { items, loading, createItem, createItemAuto, updateItem, deleteItem } = useFamilyFinancialPlanningsDB();

  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editorMode, setEditorMode] = React.useState<'create' | 'edit'>('create');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editorReport, setEditorReport] = React.useState<FamilyFinancialPlanningReport | null>(null);

  const [viewOpen, setViewOpen] = React.useState(false);
  const [viewItem, setViewItem] = React.useState<(typeof items)[number] | null>(null);
  const [autoGenerating, setAutoGenerating] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      monthlyNetIncome: '',
      familyComposition: '',
      fixedExpenses: '',
      debts: 'NENHUMA',
      objectives: '',
      riskProfile: 'MODERADO',
    },
  });

  const openCreate = React.useCallback(() => {
    setEditorMode('create');
    setEditingId(null);
    setEditorReport(null);
    form.reset({
      monthlyNetIncome: '',
      familyComposition: '',
      fixedExpenses: '',
      debts: 'NENHUMA',
      objectives: '',
      riskProfile: 'MODERADO',
    });
    setEditorOpen(true);
  }, [form]);

  const openEdit = React.useCallback(
    (item: (typeof items)[number]) => {
      setEditorMode('edit');
      setEditingId(item.id);
      setEditorReport(item.report as FamilyFinancialPlanningReport);
      form.reset({
        monthlyNetIncome: formatBRL(item.monthlyNetIncome),
        familyComposition: item.familyComposition || '',
        fixedExpenses: formatBRL(item.fixedExpenses),
        debts: item.debts || 'NENHUMA',
        objectives: (item.objectives || []).join(', '),
        riskProfile: item.riskProfile,
      });
      setEditorOpen(true);
    },
    [form, items]
  );

  const onSubmit = React.useCallback(
    async (values: z.infer<typeof formSchema>) => {
      try {
        const income = parseBRLAmount(values.monthlyNetIncome);
        const fixed = parseBRLAmount(values.fixedExpenses);

        if (!income || !Number.isFinite(income) || income <= 0) {
          toast({ variant: 'destructive', title: 'Erro', description: 'Renda mensal inválida.' });
          return;
        }
        if (fixed === null || !Number.isFinite(fixed) || fixed < 0) {
          toast({ variant: 'destructive', title: 'Erro', description: 'Gastos fixos inválidos.' });
          return;
        }

        const objectives = parseObjectives(values.objectives);
        const riskProfile = values.riskProfile as RiskProfile;

        if (objectives.length === 0) {
          toast({ variant: 'destructive', title: 'Erro', description: 'Informe ao menos 1 objetivo.' });
          return;
        }

        const payload = {
          monthlyNetIncome: income,
          familyComposition: values.familyComposition.trim(),
          fixedExpenses: fixed,
          debts: values.debts.trim(),
          objectives,
          riskProfile,
        };

        if (editorMode === 'create') {
          const created = await createItem(payload);
          if (!created) {
            toast({
              variant: 'destructive',
              title: 'Erro!',
              description: 'Não foi possível salvar o planejamento. Verifique e tente novamente.',
            });
            return;
          }

          setEditorMode('edit');
          setEditingId(created.id);
          setEditorReport(created.report as FamilyFinancialPlanningReport);
          toast({ title: 'Planejamento salvo', description: 'Seu planejamento familiar foi salvo com sucesso.' });
          return;
        }

        if (!editingId) {
          toast({
            variant: 'destructive',
            title: 'Erro!',
            description: 'Não foi possível identificar o planejamento para edição.',
          });
          return;
        }

        const updated = await updateItem(editingId, payload);
        if (!updated) {
          toast({
            variant: 'destructive',
            title: 'Erro!',
            description: 'Não foi possível salvar as alterações. Verifique e tente novamente.',
          });
          return;
        }

        setEditorReport(updated.report as FamilyFinancialPlanningReport);
        toast({ title: 'Alterações salvas', description: 'O planejamento foi atualizado.' });
      } catch (error) {
        console.error('Failed to save family planning report:', error);
        toast({
          variant: 'destructive',
          title: 'Erro!',
          description: 'Não foi possível salvar o planejamento. Verifique os dados.',
        });
      }
    },
    [toast, editorMode, editingId, createItem, updateItem]
  );

  return (
    <>
      <Card className="border-l-4 border-l-sky-500 bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-900/20 dark:to-blue-900/10 shadow-sm">
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-sky-100 dark:bg-sky-900/30">
              <ClipboardList className="h-5 w-5 text-sky-700 dark:text-sky-300" />
            </div>
            <div className="min-w-0">
              <CardTitle className="font-headline">Planejamento Financeiro Familiar</CardTitle>
              <CardDescription>
                Gere um plano completo (diagnóstico, reserva, orçamento 50-30-20 ajustado, objetivos e blindagem)
                com base nos dados da sua família.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                onClick={async () => {
                  try {
                    setAutoGenerating(true);
                    const result = await createItemAuto();
                    if (!result?.item) {
                      const details =
                        typeof result?.details === 'string'
                          ? result.details
                          : result?.details
                            ? JSON.stringify(result.details)
                            : undefined;
                      toast({
                        variant: 'destructive',
                        title: 'Erro!',
                        description:
                          details ||
                          result?.error ||
                          'Não foi possível gerar automaticamente. Verifique suas transações e previsões.',
                      });
                      return;
                    }
                    setViewItem(result.item);
                    setViewOpen(true);
                    toast({
                      title: 'Planejamento gerado',
                      description: 'Planejamento familiar criado automaticamente com base nos dados do app.',
                    });
                  } finally {
                    setAutoGenerating(false);
                  }
                }}
                disabled={autoGenerating}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                {autoGenerating ? 'Gerando...' : 'Gerar Planejamento'}
              </Button>

              <Button variant="outline" onClick={openCreate} className="gap-2">
                <Pencil className="h-4 w-4" />
                Criar Manual
              </Button>
            </div>
            <div className="text-xs text-muted-foreground">
              {loading ? 'Carregando...' : `${items.length} planejamento(s) salvo(s)`}
            </div>
          </div>

          {items.length === 0 && !loading ? (
            <p className="text-sm text-muted-foreground">
              Você ainda não salvou nenhum planejamento familiar. Crie o primeiro para poder visualizar, editar e excluir.
            </p>
          ) : (
            <div className="rounded-lg border bg-white/60 dark:bg-black/10 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Planejamento</TableHead>
                    <TableHead className="hidden md:table-cell">Atualizado em</TableHead>
                    <TableHead className="hidden lg:table-cell">Perfil</TableHead>
                    <TableHead className="hidden lg:table-cell text-right">Renda</TableHead>
                    <TableHead className="hidden lg:table-cell text-right">Gastos fixos</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        <div className="min-w-[220px]">
                          <div className="truncate">{item.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {item.familyComposition}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {formatDateTimeBR(item.updatedAt)}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        {item.riskProfile}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-right font-mono text-sm">
                        {formatBRL(item.monthlyNetIncome)}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-right font-mono text-sm">
                        {formatBRL(item.fixedExpenses)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setViewItem(item);
                              setViewOpen(true);
                            }}
                            className="gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            <span className="hidden sm:inline">Visualizar</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(item)}
                            className="gap-2"
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="hidden sm:inline">Editar</span>
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm" className="gap-2">
                                <Trash2 className="h-4 w-4" />
                                <span className="hidden sm:inline">Excluir</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Excluir planejamento?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta ação não pode ser desfeita. O planejamento <strong>{item.name}</strong> será removido.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={async () => {
                                    const ok = await deleteItem(item.id);
                                    if (!ok) {
                                      toast({
                                        variant: 'destructive',
                                        title: 'Erro!',
                                        description: 'Não foi possível excluir o planejamento.',
                                      });
                                      return;
                                    }
                                    toast({ title: 'Planejamento excluído', description: 'O planejamento foi removido.' });
                                  }}
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={editorOpen}
        onOpenChange={(v) => {
          setEditorOpen(v);
          if (!v) {
            setEditorMode('create');
            setEditingId(null);
            setEditorReport(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[860px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">
              {editorMode === 'create' ? 'Criação de Planejamento Financeiro Familiar' : 'Editar Planejamento Financeiro Familiar'}
            </DialogTitle>
            <DialogDescription>
              Preencha os dados abaixo. Ao salvar, o relatório será gerado e ficará disponível para visualizar, editar e excluir.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="monthlyNetIncome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Renda Mensal Líquida Total</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: R$ 10.000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fixedExpenses"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gastos Fixos Atuais (Estimativa)</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: R$ 5.000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="familyComposition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Composição Familiar</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: CASAL + 1 FILHO" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="riskProfile"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Perfil de Risco</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="CONSERVADOR">CONSERVADOR</SelectItem>
                            <SelectItem value="MODERADO">MODERADO</SelectItem>
                            <SelectItem value="ARROJADO">ARROJADO</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="debts"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dívidas Atuais</FormLabel>
                      <FormControl>
                        <Textarea placeholder='Liste ou escreva "NENHUMA"' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="objectives"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Objetivos Principais</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Ex: APOSENTADORIA, VIAGEM, COMPRA DE CASA" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full">
                  {editorMode === 'create' ? 'Salvar e Gerar Planejamento' : 'Salvar Alterações'}
                </Button>
              </form>
            </Form>

            {editorReport && <ReportView report={editorReport} />}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={viewOpen}
        onOpenChange={(v) => {
          setViewOpen(v);
          if (!v) setViewItem(null);
        }}
      >
        <DialogContent className="sm:max-w-[860px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">{viewItem?.name || 'Planejamento Familiar'}</DialogTitle>
            <DialogDescription>
              {viewItem ? `Atualizado em ${formatDateTimeBR(viewItem.updatedAt)}.` : 'Visualização do planejamento salvo.'}
            </DialogDescription>
          </DialogHeader>

          {viewItem?.report ? (
            <ReportView report={viewItem.report as FamilyFinancialPlanningReport} />
          ) : (
            <p className="text-sm text-muted-foreground">Nada para exibir.</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
