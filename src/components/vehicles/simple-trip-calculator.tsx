"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calculator, MapPin, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Vehicle } from '@/lib/types';

interface SimpleTripCalculatorProps {
  vehicles: Vehicle[];
  onSimulate: (result: any) => void;
}

export function SimpleTripCalculator({ vehicles, onSimulate }: SimpleTripCalculatorProps) {
  const { toast } = useToast();
  const [selectedVehicle, setSelectedVehicle] = React.useState<string>('');
  const [fuelConsumption, setFuelConsumption] = React.useState<string>('');
  const [fuelPrice, setFuelPrice] = React.useState<string>('');
  const [origin, setOrigin] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [distance, setDistance] = React.useState<string>('');
  const [isRoundTrip, setIsRoundTrip] = React.useState(false);
  const [autoFuelData, setAutoFuelData] = React.useState<{ avgConsumption: number; lastPrice: number } | null>(null);

  // Buscar dados do veículo quando selecionado
  React.useEffect(() => {
    if (!selectedVehicle) {
      setAutoFuelData(null);
      return;
    }

    // Buscar dados do localStorage
    const vehicleExpensesKey = 'financasZenVehicleExpenses';
    const storedExpenses = localStorage.getItem(vehicleExpensesKey);
    
    if (storedExpenses) {
      try {
        const expenses = JSON.parse(storedExpenses);
        const vehicleExpenses = expenses.filter((exp: any) => 
          exp.vehicleId === selectedVehicle && exp.expenseType === 'fuel'
        );

        if (vehicleExpenses.length > 0) {
          // Ordenar por data (mais recente primeiro)
          vehicleExpenses.sort((a: any, b: any) => 
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          // Calcular média de consumo (Km/L)
          const expensesWithConsumption = vehicleExpenses.filter((exp: any) => 
            exp.liters && exp.liters > 0
          );

          let avgConsumption = 0;
          if (expensesWithConsumption.length >= 2) {
            // Calcular diferença de km entre abastecimentos
            const consumptions: number[] = [];
            for (let i = 0; i < expensesWithConsumption.length - 1; i++) {
              const current = expensesWithConsumption[i];
              const previous = expensesWithConsumption[i + 1];
              const kmDiff = current.odometer - previous.odometer;
              const liters = current.liters;
              if (kmDiff > 0 && liters > 0) {
                consumptions.push(kmDiff / liters);
              }
            }
            if (consumptions.length > 0) {
              avgConsumption = consumptions.reduce((a, b) => a + b, 0) / consumptions.length;
            }
          }

          // Último preço por litro
          const lastExpense = vehicleExpenses[0];
          const lastPrice = lastExpense.liters > 0 
            ? lastExpense.amount / lastExpense.liters 
            : 0;

          if (avgConsumption > 0 && lastPrice > 0) {
            setAutoFuelData({
              avgConsumption: parseFloat(avgConsumption.toFixed(2)),
              lastPrice: parseFloat(lastPrice.toFixed(2))
            });
            setFuelConsumption(avgConsumption.toFixed(2));
            setFuelPrice(lastPrice.toFixed(2));
            
            toast({
              title: "Dados carregados!",
              description: `Consumo médio: ${avgConsumption.toFixed(1)} Km/L • Último preço: R$ ${lastPrice.toFixed(2)}/L`,
            });
          }
        }
      } catch (error) {
        console.error('Erro ao buscar dados do veículo:', error);
      }
    }
  }, [selectedVehicle, toast]);

  const calculateTrip = () => {
    if (!selectedVehicle || !fuelConsumption || !fuelPrice || !distance) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios",
      });
      return;
    }

    const distanceKm = parseFloat(distance);
    const consumption = parseFloat(fuelConsumption);
    const price = parseFloat(fuelPrice);

    if (distanceKm <= 0 || consumption <= 0 || price <= 0) {
      toast({
        variant: "destructive",
        title: "Valores inválidos",
        description: "Todos os valores devem ser maiores que zero",
      });
      return;
    }

    // Se for ida e volta, dobrar distância
    const totalDistance = isRoundTrip ? distanceKm * 2 : distanceKm;

    // Calcular combustível
    const litersNeeded = totalDistance / consumption;
    const fuelCost = litersNeeded * price;

    // Estimativa de pedágios (R$ 0,15 por km em média)
    const tollCost = totalDistance * 0.15;

    // Estimativa de tempo (60 km/h em média)
    const durationHours = totalDistance / 60;
    const hours = Math.floor(durationHours);
    const minutes = Math.floor((durationHours - hours) * 60);
    const durationText = hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;

    const simulationResult = {
      vehicle: vehicles.find(v => v.id === selectedVehicle),
      origin: origin || 'Origem informada',
      destination: destination || 'Destino informado',
      distance: totalDistance.toFixed(1),
      duration: durationText,
      fuelLiters: litersNeeded.toFixed(2),
      fuelCost: fuelCost.toFixed(2),
      tollCost: tollCost.toFixed(2),
      totalCost: (fuelCost + tollCost).toFixed(2),
      isRoundTrip,
      isEstimate: true,
    };

    onSimulate(simulationResult);
    
    toast({
      title: "Viagem calculada!",
      description: `${totalDistance.toFixed(0)} km${isRoundTrip ? ' (ida e volta)' : ''} • R$ ${(fuelCost + tollCost).toFixed(2)}`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Calculadora Simples de Viagem
        </CardTitle>
        <CardDescription>
          Calcule custos inserindo a distância manualmente
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-700 dark:text-blue-300">
              <p className="font-medium mb-1">Como obter a distância:</p>
              <p>Use o Google Maps web, Waze ou outro app para descobrir a distância em km entre origem e destino.</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Veículo</Label>
          <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o veículo" />
            </SelectTrigger>
            <SelectContent>
              {vehicles.map(vehicle => (
                <SelectItem key={vehicle.id} value={vehicle.id}>
                  {vehicle.name} - {vehicle.brand} {vehicle.model}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              Consumo (Km/L)
              {autoFuelData && (
                <span className="text-xs text-green-600 dark:text-green-400">
                  • Média calculada
                </span>
              )}
            </Label>
            <Input
              type="number"
              step="0.1"
              placeholder="12.5"
              value={fuelConsumption}
              onChange={(e) => setFuelConsumption(e.target.value)}
              className={autoFuelData ? 'border-green-300 dark:border-green-700' : ''}
            />
            {autoFuelData && (
              <p className="text-xs text-muted-foreground">
                Baseado em {autoFuelData.avgConsumption} Km/L. Ajuste para consumo em estrada.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              Preço Combustível (R$/L)
              {autoFuelData && (
                <span className="text-xs text-green-600 dark:text-green-400">
                  • Último abastecimento
                </span>
              )}
            </Label>
            <Input
              type="number"
              step="0.01"
              placeholder="5.50"
              value={fuelPrice}
              onChange={(e) => setFuelPrice(e.target.value)}
              className={autoFuelData ? 'border-green-300 dark:border-green-700' : ''}
            />
            {autoFuelData && (
              <p className="text-xs text-muted-foreground">
                Último preço pago: R$ {autoFuelData.lastPrice}/L
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Origem (Opcional)</Label>
          <Input
            placeholder="Ex: São Paulo, SP"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Destino (Opcional)</Label>
          <Input
            placeholder="Ex: Rio de Janeiro, RJ"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Distância (km) *</Label>
          <Input
            type="number"
            step="0.1"
            placeholder="Ex: 430"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            className="font-medium"
          />
          <p className="text-xs text-muted-foreground">
            Consulte a distância no Google Maps ou Waze
          </p>
        </div>

        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <div className="space-y-0.5">
            <Label>Ida e Volta</Label>
            <p className="text-xs text-muted-foreground">
              Calcular custos para viagem de ida e volta
            </p>
          </div>
          <Switch
            checked={isRoundTrip}
            onCheckedChange={setIsRoundTrip}
          />
        </div>

        <Button onClick={calculateTrip} className="w-full">
          <Calculator className="mr-2 h-4 w-4" />
          Calcular Viagem
        </Button>
      </CardContent>
    </Card>
  );
}