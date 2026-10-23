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
import type { Vehicle, VehicleExpense } from '@/lib/types';
import { getVehicleFuelEstimate, isPositiveFinite, calculateTripFuel } from '@/lib/fuel-calculations';

interface SimpleTripCalculatorProps {
  vehicles: Vehicle[];
  expenses: VehicleExpense[];
  onSimulate: (result: any) => void;
}

export function SimpleTripCalculator({ vehicles, expenses, onSimulate }: SimpleTripCalculatorProps) {
  const { toast } = useToast();
  const [selectedVehicle, setSelectedVehicle] = React.useState<string>('');
  const [fuelConsumption, setFuelConsumption] = React.useState<string>('');
  const [fuelPrice, setFuelPrice] = React.useState<string>('');
  const [origin, setOrigin] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [distance, setDistance] = React.useState<string>('');
  const [isRoundTrip, setIsRoundTrip] = React.useState(false);
  const [autoFuelData, setAutoFuelData] = React.useState<{ avgConsumption: number; lastPrice: number } | null>(null);

  React.useEffect(() => {
    setAutoFuelData(null);
    setFuelConsumption('');
    setFuelPrice('');
    if (!selectedVehicle) return;
    const { avgConsumption, lastPrice } = getVehicleFuelEstimate(expenses, selectedVehicle);
    if (avgConsumption !== null) setFuelConsumption(avgConsumption.toFixed(4));
    if (lastPrice !== null) setFuelPrice(lastPrice.toFixed(3));
    if (avgConsumption !== null && lastPrice !== null) {
      setAutoFuelData({ avgConsumption, lastPrice });
    }
  }, [selectedVehicle, expenses]);

  const calculateTrip = () => {
    if (!selectedVehicle || !fuelConsumption || !fuelPrice || !distance) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios",
      });
      return;
    }

    const distanceKm = Number(distance);
    const consumption = Number(fuelConsumption);
    const price = Number(fuelPrice);

    if (![distanceKm, consumption, price].every(isPositiveFinite)) {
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
    let litersNeeded: number, fuelCost: number;
    try {
      ({ litersNeeded, fuelCost } = calculateTripFuel(totalDistance, consumption, price));
    } catch (error) {
      toast({ variant: 'destructive', title: 'Valores inválidos', description: (error as Error).message });
      return;
    }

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
              step="0.0001"
              min="0.0001"
              placeholder="12.5"
              value={fuelConsumption}
              onChange={(e) => setFuelConsumption(e.target.value)}
              className={autoFuelData ? 'border-green-300 dark:border-green-700' : ''}
            />
            {autoFuelData && (
              <p className="text-xs text-muted-foreground">
                Baseado em {autoFuelData.avgConsumption.toFixed(2)} Km/L. Estimativa que pressupõe tanque completo; ajuste para a viagem.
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
              step="0.001"
              min="0.001"
              placeholder="5.50"
              value={fuelPrice}
              onChange={(e) => setFuelPrice(e.target.value)}
              className={autoFuelData ? 'border-green-300 dark:border-green-700' : ''}
            />
            {autoFuelData && (
              <p className="text-xs text-muted-foreground">
                Último preço pago: R$ {autoFuelData.lastPrice.toFixed(3)}/L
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
