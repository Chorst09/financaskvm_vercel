"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function VehicleExpenseCSVTemplate() {
  const { toast } = useToast();

  const downloadTemplate = () => {
    const headers = [
      'Data',
      'Descrição',
      'Valor',
      'Tipo',
      'Quilometragem',
      'Litros',
      'Posto',
      'Tipo Combustível',
      'Tipo Manutenção',
      'Quantidade'
    ];

    const exampleData = [
      [
        '07/01/2026',
        'Abastecimento Posto Shell',
        '85.50',
        'fuel',
        '45000',
        '25.5',
        'Posto Shell Centro',
        'common_gasoline',
        '',
        ''
      ],
      [
        '05/01/2026',
        'Troca de óleo',
        '120.00',
        'maintenance',
        '44800',
        '',
        '',
        '',
        'Troca de Óleo',
        '1'
      ],
      [
        '03/01/2026',
        'Seguro anual',
        '1200.00',
        'insurance',
        '44750',
        '',
        '',
        '',
        '',
        ''
      ]
    ];

    const csvContent = [headers, ...exampleData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'template-despesas-veiculo.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Template Baixado",
      description: "Use este arquivo como modelo para importar suas despesas.",
    });
  };

  return (
    <Button variant="ghost" size="sm" onClick={downloadTemplate}>
      <FileSpreadsheet className="mr-2 h-4 w-4" />
      Baixar Template CSV
    </Button>
  );
}