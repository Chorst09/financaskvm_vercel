"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Upload, 
  FileText, 
  FileSpreadsheet, 
  Loader,
  AlertCircle,
  CheckCircle,
  Link,
  Globe
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VehicleExpenseCSVTemplate } from './vehicle-expense-csv-template';
import type { VehicleExpense, Vehicle } from "@/lib/types";

interface VehicleExpenseExportImportProps {
  vehicle: Vehicle;
  expenses: VehicleExpense[];
  onImportSuccess: () => void;
  onAddExpense: (expense: Omit<VehicleExpense, 'id'>) => Promise<boolean>;
}

export function VehicleExpenseExportImport({ 
  vehicle, 
  expenses, 
  onImportSuccess,
  onAddExpense
}: VehicleExpenseExportImportProps) {
  const { toast } = useToast();
  const [exportOpen, setExportOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [importFile, setImportFile] = React.useState<File | null>(null);
  const [importUrl, setImportUrl] = React.useState<string>('');
  const [isImporting, setIsImporting] = React.useState(false);
  const [importPreview, setImportPreview] = React.useState<any[]>([]);
  const [confirmImportOpen, setConfirmImportOpen] = React.useState(false);

  const exportToCSV = () => {
    if (expenses.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhuma despesa",
        description: "Não há despesas para exportar.",
      });
      return;
    }

    const headers = [
      'Data',
      'Tipo',
      'Combustível',
      'Km Inicial',
      'Km Final',
      'Km Rodados',
      'Litros',
      'Posto',
      'Custo Total',
      'R$/Litro',
      'Km/Litro',
      'R$/Km',
      'Descrição',
      'Valor',
      'Quilometragem',
      'Tipo Manutenção',
      'Quantidade'
    ];

    // Processar dados como na tabela original
    const processedData = expenses
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map((expense, index, sortedExpenses) => {
        const isCurrentFuel = expense.expenseType === 'fuel' && expense.liters && expense.liters > 0;
        
        let kmInicial = '';
        let kmFinal = '';
        let kmRodados = '';
        let precoLitro = '';
        let kmLitro = '';
        let precoPorKm = '';

        if (isCurrentFuel && expense.liters) {
          // Encontrar o abastecimento anterior
          const previousFuelIndex = sortedExpenses.findIndex((e, i) => 
            i > index && e.expenseType === 'fuel' && e.liters && e.liters > 0
          );
          
          if (previousFuelIndex !== -1) {
            const previousFuel = sortedExpenses[previousFuelIndex];
            kmInicial = previousFuel.odometer.toString();
            kmFinal = expense.odometer.toString();
            kmRodados = (expense.odometer - previousFuel.odometer).toString();
            
            // Calcular consumo
            const distancia = expense.odometer - previousFuel.odometer;
            if (distancia > 0 && expense.liters > 0) {
              kmLitro = (distancia / expense.liters).toFixed(2);
              precoPorKm = (expense.amount / distancia).toFixed(2);
            }
          } else {
            kmFinal = expense.odometer.toString();
          }
          
          // Preço por litro
          if (expense.liters > 0) {
            precoLitro = (expense.amount / expense.liters).toFixed(2);
          }
        }

        return [
          new Date(expense.date).toLocaleDateString('pt-BR'),
          expense.expenseType === 'fuel' ? 'Combustível' : 
          expense.expenseType === 'maintenance' ? 'Manutenção' :
          expense.expenseType === 'insurance' ? 'Seguro' :
          expense.expenseType === 'documents' ? 'Documentos' : 'Outros',
          expense.fuelType === 'common_gasoline' ? 'G. Comum' :
          expense.fuelType === 'additive_gasoline' ? 'G. Aditivada' :
          expense.fuelType === 'premium_gasoline' ? 'G. Premium' :
          expense.fuelType === 'alcohol' ? 'Álcool' : (expense.fuelType || ''),
          kmInicial,
          kmFinal,
          kmRodados,
          expense.liters ? expense.liters.toFixed(2) : '',
          expense.station || '',
          expense.amount.toFixed(2),
          precoLitro,
          kmLitro,
          precoPorKm,
          expense.description,
          expense.amount.toFixed(2),
          expense.odometer.toString(),
          expense.maintenanceType || '',
          expense.quantity ? expense.quantity.toString() : ''
        ];
      });

    const csvContent = [headers, ...processedData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `despesas-${vehicle.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Exportação Concluída",
      description: `${expenses.length} despesas exportadas para CSV com todos os campos calculados.`,
    });

    setExportOpen(false);
  };

  const exportToJSON = () => {
    if (expenses.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhuma despesa",
        description: "Não há despesas para exportar.",
      });
      return;
    }

    // Processar dados com cálculos como na tabela
    const processedExpenses = expenses
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map((expense, index, sortedExpenses) => {
        const processedExpense: any = { ...expense };
        
        if (expense.expenseType === 'fuel' && expense.liters && expense.liters > 0) {
          // Encontrar o abastecimento anterior
          const previousFuelIndex = sortedExpenses.findIndex((e, i) => 
            i > index && e.expenseType === 'fuel' && e.liters && e.liters > 0
          );
          
          if (previousFuelIndex !== -1) {
            const previousFuel = sortedExpenses[previousFuelIndex];
            const distancia = expense.odometer - previousFuel.odometer;
            
            // Adicionar campos calculados
            processedExpense.kmInicial = previousFuel.odometer;
            processedExpense.kmFinal = expense.odometer;
            processedExpense.kmRodados = distancia;
            
            if (distancia > 0 && expense.liters && expense.liters > 0) {
              processedExpense.kmPorLitro = parseFloat((distancia / expense.liters).toFixed(2));
              processedExpense.precoPorKm = parseFloat((expense.amount / distancia).toFixed(2));
            }
          }
          
          // Preço por litro
          if (expense.liters && expense.liters > 0) {
            processedExpense.precoPorLitro = parseFloat((expense.amount / expense.liters).toFixed(2));
          }
        }
        
        return processedExpense;
      });

    const exportData = {
      vehicle: {
        id: vehicle.id,
        name: vehicle.name,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year
      },
      expenses: processedExpenses,
      calculatedFields: {
        kmInicial: "Quilometragem do abastecimento anterior",
        kmFinal: "Quilometragem do abastecimento atual",
        kmRodados: "Distância percorrida entre abastecimentos",
        precoPorLitro: "Preço pago por litro de combustível",
        kmPorLitro: "Consumo em km por litro",
        precoPorKm: "Custo por quilômetro rodado"
      },
      exportDate: new Date().toISOString(),
      totalExpenses: expenses.length,
      totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
      fuelExpenses: expenses.filter(e => e.expenseType === 'fuel').length,
      maintenanceExpenses: expenses.filter(e => e.expenseType === 'maintenance').length,
      otherExpenses: expenses.filter(e => !['fuel', 'maintenance'].includes(e.expenseType)).length
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `despesas-${vehicle.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Exportação Concluída",
      description: `${expenses.length} despesas exportadas para JSON com dados calculados.`,
    });

    setExportOpen(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImportFile(file);
      previewImportFile(file);
    } else {
      setImportFile(null);
      setImportPreview([]);
    }
  };

  const previewImportFile = async (file: File) => {
    try {
      const text = await file.text();
      
      if (file.name.endsWith('.json')) {
        const data = JSON.parse(text);
        const expensesToImport = data.expenses || data.vehicleExpenses || data;
        setImportPreview(Array.isArray(expensesToImport) ? expensesToImport.slice(0, 5) : []);
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
        const preview = lines.slice(1, 6).map(line => {
          const values = line.split(',').map(v => v.replace(/"/g, '').trim());
          const obj: any = {};
          headers.forEach((header, index) => {
            obj[header] = values[index] || '';
          });
          return obj;
        });
        setImportPreview(preview);
      }
    } catch (error) {
      console.error('Error previewing file:', error);
      setImportPreview([]);
    }
  };

  const previewImportUrl = async (url: string) => {
    try {
      setIsImporting(true);
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      const text = await response.text();
      
      if (contentType.includes('application/json') || url.endsWith('.json')) {
        const data = JSON.parse(text);
        // Suporte para diferentes formatos de sistemas
        const expensesToImport = data.expenses || data.vehicleExpenses || data.despesas || data.gastos || data;
        setImportPreview(Array.isArray(expensesToImport) ? expensesToImport.slice(0, 5) : []);
      } else if (contentType.includes('text/csv') || url.endsWith('.csv')) {
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
        const preview = lines.slice(1, 6).map(line => {
          const values = line.split(',').map(v => v.replace(/"/g, '').trim());
          const obj: any = {};
          headers.forEach((header, index) => {
            obj[header] = values[index] || '';
          });
          return obj;
        });
        setImportPreview(preview);
      } else {
        throw new Error('Formato de arquivo não suportado. Use JSON ou CSV.');
      }
    } catch (error) {
      console.error('Error previewing URL:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar URL",
        description: error instanceof Error ? error.message : "Não foi possível carregar os dados da URL.",
      });
      setImportPreview([]);
    } finally {
      setIsImporting(false);
    }
  };

  const handleImport = async () => {
    if (!importFile && !importUrl) return;

    setIsImporting(true);
    let importedCount = 0;
    let errorCount = 0;

    try {
      let text = '';
      let isJson = false;
      
      if (importFile) {
        text = await importFile.text();
        isJson = importFile.name.endsWith('.json');
      } else if (importUrl) {
        const response = await fetch(importUrl);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        text = await response.text();
        const contentType = response.headers.get('content-type') || '';
        isJson = contentType.includes('application/json') || importUrl.endsWith('.json');
      }

      let expensesToImport: any[] = [];

      if (isJson) {
        const data = JSON.parse(text);
        // Suporte para diferentes formatos de sistemas
        expensesToImport = data.expenses || data.vehicleExpenses || data.despesas || data.gastos || data;
      } else {
        // CSV
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
        
        expensesToImport = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.replace(/"/g, '').trim());
          const expense: any = {
            vehicleId: vehicle.id,
            date: new Date().toISOString(),
            description: '',
            amount: 0,
            expenseType: 'other',
            odometer: 0
          };

          headers.forEach((header, index) => {
            const value = values[index] || '';
            const headerLower = header.toLowerCase();
            
            // Mapeamento flexível para diferentes sistemas
            if (headerLower.includes('data') || headerLower.includes('date')) {
              const dateParts = value.split('/');
              if (dateParts.length === 3) {
                expense.date = new Date(parseInt(dateParts[2]), parseInt(dateParts[1]) - 1, parseInt(dateParts[0])).toISOString();
              }
            } else if (headerLower.includes('descrição') || headerLower.includes('descricao') || headerLower.includes('description')) {
              expense.description = value;
            } else if (headerLower.includes('valor') || headerLower.includes('amount') || headerLower.includes('custo') || headerLower.includes('preco')) {
              expense.amount = parseFloat(value.replace(',', '.').replace('R$', '').trim()) || 0;
            } else if (headerLower.includes('tipo') || headerLower.includes('type') || headerLower.includes('categoria')) {
              const typeValue = value.toLowerCase();
              if (['fuel', 'combustivel', 'gasolina', 'alcool', 'diesel'].some(t => typeValue.includes(t))) {
                expense.expenseType = 'fuel';
              } else if (['maintenance', 'manutencao', 'reparo', 'conserto'].some(t => typeValue.includes(t))) {
                expense.expenseType = 'maintenance';
              } else if (['insurance', 'seguro'].some(t => typeValue.includes(t))) {
                expense.expenseType = 'insurance';
              } else if (['documents', 'documento', 'ipva', 'licenciamento'].some(t => typeValue.includes(t))) {
                expense.expenseType = 'documents';
              } else {
                expense.expenseType = 'other';
              }
            } else if (headerLower.includes('quilometragem') || headerLower.includes('km') || headerLower.includes('odometer')) {
              expense.odometer = parseInt(value.replace(/\D/g, '')) || 0;
            } else if (headerLower.includes('litros') || headerLower.includes('liters')) {
              if (value) expense.liters = parseFloat(value.replace(',', '.')) || undefined;
            } else if (headerLower.includes('posto') || headerLower.includes('station')) {
              if (value) expense.station = value;
            } else if (headerLower.includes('combustível') || headerLower.includes('fuel')) {
              if (value) {
                const fuelValue = value.toLowerCase();
                if (fuelValue.includes('comum') || fuelValue.includes('common')) {
                  expense.fuelType = 'common_gasoline';
                } else if (fuelValue.includes('aditivada') || fuelValue.includes('additive')) {
                  expense.fuelType = 'additive_gasoline';
                } else if (fuelValue.includes('premium')) {
                  expense.fuelType = 'premium_gasoline';
                } else if (fuelValue.includes('alcool') || fuelValue.includes('alcohol')) {
                  expense.fuelType = 'alcohol';
                }
              }
            } else if (headerLower.includes('manutenção') || headerLower.includes('manutencao') || headerLower.includes('maintenance')) {
              if (value) expense.maintenanceType = value;
            } else if (headerLower.includes('quantidade') || headerLower.includes('quantity')) {
              if (value) expense.quantity = parseInt(value) || undefined;
            }
          });

          return expense;
        });
      }

      // Processar importação
      for (const expenseData of expensesToImport) {
        try {
          // Validação mais flexível
          if (expenseData.description && (expenseData.amount > 0 || expenseData.valor > 0)) {
            // Normalizar dados se necessário
            if (!expenseData.amount && expenseData.valor) {
              expenseData.amount = expenseData.valor;
            }
            if (!expenseData.date && expenseData.data) {
              expenseData.date = expenseData.data;
            }
            if (!expenseData.description && expenseData.descricao) {
              expenseData.description = expenseData.descricao;
            }
            
            const success = await onAddExpense(expenseData);
            if (success) {
              importedCount++;
            } else {
              errorCount++;
            }
          } else {
            errorCount++;
          }
        } catch (error) {
          console.error('Error importing expense:', error);
          errorCount++;
        }
      }

      toast({
        title: "Importação Concluída",
        description: `${importedCount} despesas importadas com sucesso. ${errorCount > 0 ? `${errorCount} erros.` : ''}`,
      });

      onImportSuccess();
      setImportOpen(false);
      setConfirmImportOpen(false);
      setImportFile(null);
      setImportUrl('');
      setImportPreview([]);
    } catch (error) {
      console.error('Import failed:', error);
      toast({
        variant: "destructive",
        title: "Erro na Importação",
        description: error instanceof Error ? error.message : "Não foi possível importar os dados.",
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="flex gap-2">
      {/* Export Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Exportar Despesas</DialogTitle>
            <DialogDescription>
              Exporte as despesas de {vehicle.name} em diferentes formatos.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Total de Despesas</h4>
                <p className="text-sm text-muted-foreground">{expenses.length} registros</p>
              </div>
              <Badge variant="secondary">
                R$ {expenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2)}
              </Badge>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <Button onClick={exportToCSV} className="h-20 flex-col">
                <FileSpreadsheet className="h-6 w-6 mb-2" />
                <span>Exportar CSV</span>
                <span className="text-xs opacity-70">Excel/Planilhas</span>
              </Button>
              
              <Button onClick={exportToJSON} variant="outline" className="h-20 flex-col">
                <FileText className="h-6 w-6 mb-2" />
                <span>Exportar JSON</span>
                <span className="text-xs opacity-70">Backup completo</span>
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setExportOpen(false)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Importar
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Importar Despesas</DialogTitle>
            <DialogDescription>
              Importe despesas para {vehicle.name} de um arquivo ou URL (CSV/JSON).
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="file" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="file">
                <FileText className="mr-2 h-4 w-4" />
                Arquivo Local
              </TabsTrigger>
              <TabsTrigger value="url">
                <Globe className="mr-2 h-4 w-4" />
                URL/Sistema Externo
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="file" className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="import-file">Selecionar Arquivo</Label>
                  <VehicleExpenseCSVTemplate />
                </div>
                <Input
                  id="import-file"
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileChange}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Formatos aceitos: CSV, JSON. Use o template CSV como exemplo.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="url" className="space-y-4">
              <div>
                <Label htmlFor="import-url">URL do Sistema Externo</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="import-url"
                    type="url"
                    placeholder="https://chorstconsult.com.br/api/expenses.json"
                    value={importUrl}
                    onChange={(e) => setImportUrl(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={() => previewImportUrl(importUrl)}
                    disabled={!importUrl || isImporting}
                    variant="outline"
                  >
                    {isImporting ? (
                      <Loader className="h-4 w-4 animate-spin" />
                    ) : (
                      <Link className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Cole a URL de exportação do sistema chorstconsult.com.br ou outro sistema compatível.
                </p>
              </div>
            </TabsContent>
          </Tabs>

          {importPreview.length > 0 && (
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-2">Prévia dos Dados</h4>
              <div className="text-sm space-y-2 max-h-40 overflow-y-auto">
                {importPreview.map((item, index) => (
                  <div key={index} className="p-2 bg-muted rounded text-xs">
                    {JSON.stringify(item, null, 2)}
                  </div>
                ))}
              </div>
              {importPreview.length >= 5 && (
                <p className="text-xs text-muted-foreground mt-2">
                  Mostrando apenas os primeiros 5 registros...
                </p>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={() => setConfirmImportOpen(true)}
              disabled={(!importFile && !importUrl) || importPreview.length === 0}
            >
              Importar Dados
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Import Dialog */}
      <AlertDialog open={confirmImportOpen} onOpenChange={setConfirmImportOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Importação</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja importar as despesas? Esta ação irá adicionar novos registros ao veículo {vehicle.name}.
              <div className="mt-4 p-3 bg-muted rounded-md">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  <span className="font-medium">
                    Fonte: {importFile ? importFile.name : importUrl ? 'URL Externa' : 'Desconhecida'}
                  </span>
                </div>
                <div className="text-sm mt-1">
                  Registros detectados: {importPreview.length}+
                </div>
                {importUrl && (
                  <div className="text-xs mt-1 text-muted-foreground break-all">
                    {importUrl}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleImport} disabled={isImporting}>
              {isImporting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Importando...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Confirmar Importação
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}