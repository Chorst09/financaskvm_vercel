"use client";

import * as React from 'react';
import { CalendarDays, History, PlusCircle, Trash2, Wrench, ShoppingCart, ClipboardList, Settings2, FileText } from 'lucide-react';

import type { VehicleHistoryEntry, VehicleHistoryEventType, VehicleHistoryFormData } from '@/hooks/useVehicleHistoryDB';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface VehicleHistoryCardProps {
  vehicleId: string;
  history: VehicleHistoryEntry[];
  loading?: boolean;
  onAddHistory: (data: VehicleHistoryFormData) => Promise<boolean>;
  onDeleteHistory: (id: string) => Promise<boolean>;
}

const eventTypeLabels: Record<VehicleHistoryEventType, string> = {
  purchase: 'Compra',
  first_review: 'Primeira Revisão',
  review: 'Revisão',
  maintenance: 'Manutenção',
  other: 'Outro',
};

const eventTypeConfig: Record<
  VehicleHistoryEventType,
  {
    titlePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    showOdometer: boolean;
    odometerRequired: boolean;
    odometerLabel: string;
    odometerPlaceholder: string;
    showAmount: boolean;
    amountRequired: boolean;
    amountLabel: string;
    amountPlaceholder: string;
    showLocation: boolean;
    locationLabel: string;
    locationPlaceholder: string;
    documentLabel: string;
  }
> = {
  purchase: {
    titlePlaceholder: 'Ex: Compra do veículo',
    descriptionLabel: 'Descrição da compra',
    descriptionPlaceholder: 'Detalhes da negociação, observações, garantia...',
    showOdometer: true,
    odometerRequired: true,
    odometerLabel: 'KM na compra',
    odometerPlaceholder: 'Ex: 45200',
    showAmount: true,
    amountRequired: true,
    amountLabel: 'Valor da compra (R$)',
    amountPlaceholder: 'Ex: 98000.00',
    showLocation: true,
    locationLabel: 'Local da compra',
    locationPlaceholder: 'Ex: Loja, concessionária, particular',
    documentLabel: 'Contrato/Nota Fiscal (opcional)',
  },
  first_review: {
    titlePlaceholder: 'Ex: Primeira revisão',
    descriptionLabel: 'Serviços realizados',
    descriptionPlaceholder: 'Troca de óleo, filtros, checklist, observações...',
    showOdometer: true,
    odometerRequired: true,
    odometerLabel: 'KM da revisão',
    odometerPlaceholder: 'Ex: 10000',
    showAmount: true,
    amountRequired: false,
    amountLabel: 'Valor da revisão (opcional)',
    amountPlaceholder: 'Ex: 650.00',
    showLocation: true,
    locationLabel: 'Concessionária/Oficina (opcional)',
    locationPlaceholder: 'Ex: Concessionária Toyota',
    documentLabel: 'Ordem de serviço/Nota (opcional)',
  },
  review: {
    titlePlaceholder: 'Ex: Revisão 40.000 km',
    descriptionLabel: 'Serviços realizados',
    descriptionPlaceholder: 'Itens revisados, peças trocadas, observações...',
    showOdometer: true,
    odometerRequired: true,
    odometerLabel: 'KM da revisão',
    odometerPlaceholder: 'Ex: 40000',
    showAmount: true,
    amountRequired: false,
    amountLabel: 'Valor da revisão (opcional)',
    amountPlaceholder: 'Ex: 850.00',
    showLocation: true,
    locationLabel: 'Concessionária/Oficina (opcional)',
    locationPlaceholder: 'Ex: Oficina especializada',
    documentLabel: 'Ordem de serviço/Nota (opcional)',
  },
  maintenance: {
    titlePlaceholder: 'Ex: Troca de pneus, freios, bateria',
    descriptionLabel: 'Detalhes da manutenção',
    descriptionPlaceholder: 'O que foi feito, peças, marcas, garantia...',
    showOdometer: true,
    odometerRequired: true,
    odometerLabel: 'KM da manutenção',
    odometerPlaceholder: 'Ex: 52300',
    showAmount: true,
    amountRequired: true,
    amountLabel: 'Valor da manutenção (R$)',
    amountPlaceholder: 'Ex: 1200.00',
    showLocation: true,
    locationLabel: 'Oficina (opcional)',
    locationPlaceholder: 'Ex: Oficina do João',
    documentLabel: 'Nota fiscal/Comprovante (opcional)',
  },
  other: {
    titlePlaceholder: 'Ex: Atualização importante do veículo',
    descriptionLabel: 'Descrição',
    descriptionPlaceholder: 'Detalhes, observações e contexto...',
    showOdometer: false,
    odometerRequired: false,
    odometerLabel: 'Quilometragem',
    odometerPlaceholder: 'Ex: 45200',
    showAmount: false,
    amountRequired: false,
    amountLabel: 'Valor',
    amountPlaceholder: 'Ex: 650.00',
    showLocation: false,
    locationLabel: 'Local',
    locationPlaceholder: 'Ex: Local',
    documentLabel: 'Documento (opcional)',
  },
};

function eventTypeIcon(type: VehicleHistoryEventType) {
  if (type === 'purchase') return <ShoppingCart className="h-4 w-4" />;
  if (type === 'first_review' || type === 'review') return <ClipboardList className="h-4 w-4" />;
  if (type === 'maintenance') return <Wrench className="h-4 w-4" />;
  return <Settings2 className="h-4 w-4" />;
}

function buildEntryHighlights(entry: VehicleHistoryEntry): string[] {
  const highlights: string[] = [];

  if (entry.eventType === 'purchase') {
    if (entry.amount !== undefined) {
      highlights.push(`Valor da compra: R$ ${entry.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
    }
    if (entry.odometer !== undefined) {
      highlights.push(`KM na compra: ${entry.odometer.toLocaleString('pt-BR')}`);
    }
    if (entry.location) highlights.push(`Local: ${entry.location}`);
    return highlights;
  }

  if (entry.eventType === 'first_review' || entry.eventType === 'review') {
    if (entry.odometer !== undefined) {
      highlights.push(`KM da revisão: ${entry.odometer.toLocaleString('pt-BR')}`);
    }
    if (entry.amount !== undefined) {
      highlights.push(`Valor: R$ ${entry.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
    }
    if (entry.location) highlights.push(`Oficina: ${entry.location}`);
    return highlights;
  }

  if (entry.eventType === 'maintenance') {
    if (entry.odometer !== undefined) {
      highlights.push(`KM da manutenção: ${entry.odometer.toLocaleString('pt-BR')}`);
    }
    if (entry.amount !== undefined) {
      highlights.push(`Custo: R$ ${entry.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
    }
    if (entry.location) highlights.push(`Oficina: ${entry.location}`);
    return highlights;
  }

  if (entry.odometer !== undefined) {
    highlights.push(`KM: ${entry.odometer.toLocaleString('pt-BR')}`);
  }
  if (entry.amount !== undefined) {
    highlights.push(`Valor: R$ ${entry.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  }
  if (entry.location) highlights.push(`Local: ${entry.location}`);

  return highlights;
}

export function VehicleHistoryCard({
  vehicleId,
  history,
  loading = false,
  onAddHistory,
  onDeleteHistory,
}: VehicleHistoryCardProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);
  const [fileName, setFileName] = React.useState<string>('');
  const [formData, setFormData] = React.useState<Omit<VehicleHistoryFormData, 'vehicleId'>>({
    eventType: 'purchase',
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    odometer: undefined,
    amount: undefined,
    location: '',
    fileDataUri: undefined,
    fileName: undefined,
    fileType: undefined,
  });

  const sortedHistory = React.useMemo(() => {
    return [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [history]);
  const selectedConfig = eventTypeConfig[formData.eventType];

  const resetForm = () => {
    setFormData({
      eventType: 'purchase',
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      odometer: undefined,
      amount: undefined,
      location: '',
      fileDataUri: undefined,
      fileName: undefined,
      fileType: undefined,
    });
    setFileName('');
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setFormData((prev) => ({ ...prev, fileDataUri: undefined, fileName: undefined, fileType: undefined }));
      setFileName('');
      return;
    }

    const toDataUri = () =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    try {
      const dataUri = await toDataUri();
      setFormData((prev) => ({
        ...prev,
        fileDataUri: dataUri,
        fileName: file.name,
        fileType: file.type || undefined,
      }));
      setFileName(file.name);
    } catch (error) {
      console.error('Erro ao ler documento do histórico:', error);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast({
        title: 'Título obrigatório',
        description: 'Preencha o título do evento do histórico.',
        variant: 'destructive',
      });
      return;
    }

    if (selectedConfig.showOdometer && selectedConfig.odometerRequired && formData.odometer === undefined) {
      toast({
        title: 'Quilometragem obrigatória',
        description: `Preencha o campo "${selectedConfig.odometerLabel}".`,
        variant: 'destructive',
      });
      return;
    }

    if (selectedConfig.showAmount && selectedConfig.amountRequired && formData.amount === undefined) {
      toast({
        title: 'Valor obrigatório',
        description: `Preencha o campo "${selectedConfig.amountLabel}".`,
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    const success = await onAddHistory({
      vehicleId,
      eventType: formData.eventType,
      title: formData.title.trim(),
      description: formData.description?.trim() || undefined,
      date: formData.date,
      odometer: formData.odometer,
      amount: formData.amount,
      location: formData.location?.trim() || undefined,
      fileDataUri: formData.fileDataUri,
      fileName: formData.fileName,
      fileType: formData.fileType,
    });
    setSubmitting(false);

    if (success) {
      toast({
        title: 'Histórico registrado',
        description: 'Evento adicionado com sucesso ao histórico do veículo.',
      });
      resetForm();
      return;
    }

    toast({
      title: 'Erro ao registrar',
      description: 'Não foi possível salvar o histórico agora.',
      variant: 'destructive',
    });
  };

  const handleDelete = async (id: string) => {
    const success = await onDeleteHistory(id);
    if (!success) {
      toast({
        title: 'Erro ao remover',
        description: 'Não foi possível remover esse registro.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Registro removido',
      description: 'O item foi removido do histórico do veículo.',
    });
  };

  return (
    <Card className="mb-6 border-0 shadow-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
      <CardHeader>
        <CardTitle className="font-headline text-xl flex items-center gap-2">
          <History className="h-5 w-5 text-blue-600" />
          Histórico do Veículo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <form className="grid grid-cols-1 md:grid-cols-12 gap-3" onSubmit={handleSubmit}>
          <div className="md:col-span-3">
            <Label>Tipo</Label>
            <Select
              value={formData.eventType}
              onValueChange={(value: VehicleHistoryEventType) =>
                setFormData((prev) => {
                  const nextConfig = eventTypeConfig[value];
                  return {
                    ...prev,
                    eventType: value,
                    odometer: nextConfig.showOdometer ? prev.odometer : undefined,
                    amount: nextConfig.showAmount ? prev.amount : undefined,
                    location: nextConfig.showLocation ? prev.location : '',
                  };
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">Compra</SelectItem>
                <SelectItem value="first_review">Primeira Revisão</SelectItem>
                <SelectItem value="review">Revisão</SelectItem>
                <SelectItem value="maintenance">Manutenção</SelectItem>
                <SelectItem value="other">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <Label>Data</Label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
              required
            />
          </div>

          <div className="md:col-span-6">
            <Label>Título</Label>
            <Input
              placeholder={selectedConfig.titlePlaceholder}
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div className="md:col-span-12">
            <Label>{selectedConfig.descriptionLabel}</Label>
            <Textarea
              placeholder={selectedConfig.descriptionPlaceholder}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>

          {selectedConfig.showOdometer && (
            <div className="md:col-span-3">
              <Label>
                {selectedConfig.odometerLabel}
                {selectedConfig.odometerRequired ? ' *' : ' (opcional)'}
              </Label>
              <Input
                type="number"
                min={0}
                placeholder={selectedConfig.odometerPlaceholder}
                value={formData.odometer ?? ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    odometer: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
                required={selectedConfig.odometerRequired}
              />
            </div>
          )}

          {selectedConfig.showAmount && (
            <div className="md:col-span-3">
              <Label>
                {selectedConfig.amountLabel}
                {selectedConfig.amountRequired ? ' *' : ''}
              </Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder={selectedConfig.amountPlaceholder}
                value={formData.amount ?? ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    amount: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
                required={selectedConfig.amountRequired}
              />
            </div>
          )}

          {selectedConfig.showLocation && (
            <div className="md:col-span-4">
              <Label>{selectedConfig.locationLabel}</Label>
              <Input
                placeholder={selectedConfig.locationPlaceholder}
                value={formData.location}
                onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
              />
            </div>
          )}

          <div className="md:col-span-4">
            <Label>{selectedConfig.documentLabel}</Label>
            <Input type="file" onChange={handleFileChange} />
            {fileName ? (
              <p className="text-xs text-muted-foreground mt-1 truncate">{fileName}</p>
            ) : null}
          </div>

          <div className="md:col-span-12 flex justify-end">
            <Button type="submit" className="min-w-[180px]" disabled={submitting}>
              <PlusCircle className="h-4 w-4 mr-2" />
              {submitting ? 'Salvando...' : 'Adicionar ao Histórico'}
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          {loading ? (
            <p className="text-sm text-muted-foreground">Carregando histórico...</p>
          ) : sortedHistory.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Nenhum item no histórico ainda. Registre a compra, revisões e manutenções para manter todo o ciclo de vida do veículo.
            </div>
          ) : (
            sortedHistory.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border bg-white dark:bg-slate-900 p-4 flex flex-col md:flex-row md:items-start md:justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className="gap-1">
                      {eventTypeIcon(entry.eventType)}
                      {eventTypeLabels[entry.eventType]}
                    </Badge>
                    <span className="text-sm text-muted-foreground inline-flex items-center gap-1">
                      <CalendarDays className="h-4 w-4" />
                      {new Date(entry.date).toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                  <h4 className="font-semibold text-base leading-tight">{entry.title}</h4>

                  {entry.description && (
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{entry.description}</p>
                  )}

                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    {buildEntryHighlights(entry).map((highlight) => (
                      <span
                        key={highlight}
                        className="px-2 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {highlight}
                      </span>
                    ))}
                    {entry.fileDataUri && entry.fileName && (
                      <a
                        href={entry.fileDataUri}
                        download={entry.fileName}
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {entry.fileName}
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(entry.id)}
                    aria-label="Remover histórico"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
