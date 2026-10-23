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
import { Calculator, MapPin, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Vehicle, VehicleExpense } from '@/lib/types';
import { getVehicleFuelEstimate, isPositiveFinite, calculateTripFuel } from '@/lib/fuel-calculations';
import { calculateTollsFromRoute } from '@/lib/toll-service';
import { computeDrivingRoute, geocodeFirst, type LatLng } from '@/lib/osm-service';
import { OsmMap, type OsmMapMarker } from '@/components/maps/osm-map';

interface TripSimulatorFormProps {
  vehicles: Vehicle[];
  expenses: VehicleExpense[];
  onSimulate: (result: any) => void;
}

export function TripSimulatorForm({ vehicles, expenses, onSimulate }: TripSimulatorFormProps) {
  const { toast } = useToast();
  const [selectedVehicle, setSelectedVehicle] = React.useState<string>('');
  const [fuelConsumption, setFuelConsumption] = React.useState<string>('');
  const [fuelPrice, setFuelPrice] = React.useState<string>('');
  const [origin, setOrigin] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [isRoundTrip, setIsRoundTrip] = React.useState(false);
  const [routePoints, setRoutePoints] = React.useState<LatLng[] | null>(null);
  const [routeMarkers, setRouteMarkers] = React.useState<OsmMapMarker[]>([]);
  const [calculating, setCalculating] = React.useState(false);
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

  const calculateRoute = async () => {
    if (!origin.trim() || !destination.trim()) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Preencha origem e destino",
      });
      return;
    }

    if (!selectedVehicle || !fuelConsumption || !fuelPrice) {
      toast({
        variant: "destructive",
        title: "Dados do veículo",
        description: "Selecione o veículo e preencha consumo e preço do combustível",
      });
      return;
    }

    const consumption = Number(fuelConsumption);
    const price = Number(fuelPrice);
    if (![consumption, price].every(isPositiveFinite)) {
      toast({ variant: 'destructive', title: 'Valores inválidos', description: 'Consumo e preço devem ser números maiores que zero.' });
      return;
    }

    setCalculating(true);
    try {
      const originPlace = await geocodeFirst(origin);
      if (!originPlace) {
        throw new Error("Não foi possível localizar a origem informada");
      }
          
      const destinationPlace = await geocodeFirst(destination);
      if (!destinationPlace) {
        throw new Error("Não foi possível localizar o destino informado");
      }

      const originPoint: LatLng = { lat: originPlace.lat, lng: originPlace.lng };
      const destinationPoint: LatLng = { lat: destinationPlace.lat, lng: destinationPlace.lng };
            
      const route = await computeDrivingRoute([originPoint, destinationPoint]);

      // Se for ida e volta, dobrar distância e tempo
      const tripMultiplier = isRoundTrip ? 2 : 1;
      const distanceKm = (route.distanceMeters / 1000) * tripMultiplier;
      const durationSeconds = route.durationSeconds * tripMultiplier;

      if (!isPositiveFinite(distanceKm)) throw new Error('A rota não possui distância válida.');

      // Calcular combustível
      const { litersNeeded, fuelCost } = calculateTripFuel(distanceKm, consumption, price);

      // Calcular pedágios baseado na rota real traçada
      const tollData = calculateTollsFromRoute(route.points, 'car');
      const tollCost = tollData.total * tripMultiplier;

      const simulationResult = {
        vehicle: vehicles.find(v => v.id === selectedVehicle),
        origin: origin.trim(),
        destination: destination.trim(),
        distance: distanceKm.toFixed(1),
        duration: formatDuration(durationSeconds),
        fuelLiters: litersNeeded.toFixed(2),
        fuelCost: fuelCost.toFixed(2),
        tollCost: tollCost.toFixed(2),
        totalCost: (fuelCost + tollCost).toFixed(2),
        routePoints: route.points,
        isRoundTrip,
        tollPlazas: tollData.plazas.map(p => ({
          ...p,
          concessionaire: p.concessionaire
        })),
      };
            
      onSimulate(simulationResult);
            
      setRoutePoints(route.points);
      setRouteMarkers([
        { lat: originPoint.lat, lng: originPoint.lng, label: 'A', color: 'green', title: `Origem: ${origin.trim()}` },
        { lat: destinationPoint.lat, lng: destinationPoint.lng, label: 'B', color: 'red', title: `Destino: ${destination.trim()}` },
      ]);
            
      const tollCount = tollData.plazas.length;
      toast({
        title: "Rota calculada!",
        description: `${distanceKm.toFixed(0)} km${isRoundTrip ? ' (ida e volta)' : ''} • ${tollCount} pedágio${tollCount !== 1 ? 's' : ''} • R$ ${(fuelCost + tollCost).toFixed(2)}`,
      });
    } catch (error: any) {
      console.error('Erro ao calcular rota:', error);
      toast({
        variant: "destructive",
        title: "Erro ao calcular rota",
        description: error?.message || "Verifique os endereços informados e tente novamente",
      });
    } finally {
      setCalculating(false);
    }
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Configurar Simulação
        </CardTitle>
        <CardDescription>
          Preencha os dados para calcular os custos da viagem
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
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
          <Label>Origem</Label>
          <Input
            placeholder="Ex: São Paulo, SP"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Destino</Label>
          <Input
            placeholder="Ex: Rio de Janeiro, RJ"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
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

        <OsmMap
          markers={routeMarkers}
          polyline={routePoints || undefined}
          style={{ height: 400 }}
        />
          
        <Button onClick={calculateRoute} className="w-full" disabled={calculating}>
          {calculating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Calculator className="mr-2 h-4 w-4" />
          )}
          {calculating ? 'Calculando...' : 'Calcular Viagem'}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          <MapPin className="inline h-3 w-3 mr-1" />
          Rotas calculadas com OpenStreetMap / OSRM — gratuito e sem chave de API.
        </p>
      </CardContent>
    </Card>
  );
}
