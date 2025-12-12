"use client";

import * as React from 'react';
import { GoogleMap, useJsApiLoader, DirectionsRenderer } from '@react-google-maps/api';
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
import { Calculator, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Vehicle } from '@/lib/types';
import { calculateTollsFromRoute } from '@/lib/toll-service';

const libraries: ("places" | "drawing" | "geometry" | "visualization")[] = ["places"];

const mapContainerStyle = {
  width: '100%',
  height: '400px'
};

const center = {
  lat: -14.235,
  lng: -51.925
};

interface TripSimulatorFormProps {
  vehicles: Vehicle[];
  onSimulate: (result: any) => void;
}

export function TripSimulatorForm({ vehicles, onSimulate }: TripSimulatorFormProps) {
  const { toast } = useToast();
  const [selectedVehicle, setSelectedVehicle] = React.useState<string>('');
  const [fuelConsumption, setFuelConsumption] = React.useState<string>('');
  const [fuelPrice, setFuelPrice] = React.useState<string>('');
  const [origin, setOrigin] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [isRoundTrip, setIsRoundTrip] = React.useState(false);
  const [map, setMap] = React.useState<google.maps.Map | null>(null);
  const [directionsResponse, setDirectionsResponse] = React.useState<google.maps.DirectionsResult | null>(null);
  const [autoFuelData, setAutoFuelData] = React.useState<{ avgConsumption: number; lastPrice: number } | null>(null);

  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  // Debug: Log da chave para verificar se está sendo carregada
  React.useEffect(() => {
    console.log('Google Maps API Key:', googleMapsApiKey ? `${googleMapsApiKey.substring(0, 10)}...` : 'Não encontrada');
  }, [googleMapsApiKey]);
  
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: googleMapsApiKey || '',
    libraries,
    preventGoogleFontsLoading: true,
  });

  const onLoad = React.useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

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

  const calculateRoute = async () => {
    if (!origin || !destination) {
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

    const directionsService = new google.maps.DirectionsService();

    try {
      directionsService.route(
        {
          origin,
          destination,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          console.log('Directions API Status:', status);
          
          if (status === 'OK' && result) {
            setDirectionsResponse(result);

            const route = result.routes[0];
            const leg = route.legs[0];
            
            let distanceKm = (leg.distance?.value || 0) / 1000;
            let durationSeconds = leg.duration?.value || 0;
            const consumption = parseFloat(fuelConsumption);
            const price = parseFloat(fuelPrice);

            // Se for ida e volta, dobrar distância e tempo
            const tripMultiplier = isRoundTrip ? 2 : 1;
            distanceKm = distanceKm * tripMultiplier;
            durationSeconds = durationSeconds * tripMultiplier;

            // Calcular combustível
            const litersNeeded = distanceKm / consumption;
            const fuelCost = litersNeeded * price;

            // Calcular pedágios baseado na rota real traçada
            const tollData = calculateTollsFromRoute(route, 'car');
            const tollCost = tollData.total * tripMultiplier;

            const simulationResult = {
              vehicle: vehicles.find(v => v.id === selectedVehicle),
              origin: leg.start_address,
              destination: leg.end_address,
              distance: distanceKm.toFixed(1),
              duration: formatDuration(durationSeconds),
              fuelLiters: litersNeeded.toFixed(2),
              fuelCost: fuelCost.toFixed(2),
              tollCost: tollCost.toFixed(2),
              totalCost: (fuelCost + tollCost).toFixed(2),
              route: result,
              isRoundTrip,
              tollPlazas: tollData.plazas.map(p => ({
                ...p,
                concessionaire: p.concessionaire
              })),
            };

            onSimulate(simulationResult);
            
            const tollCount = tollData.plazas.length;
            toast({
              title: "Rota calculada!",
              description: `${distanceKm.toFixed(0)} km${isRoundTrip ? ' (ida e volta)' : ''} • ${tollCount} pedágio${tollCount !== 1 ? 's' : ''} • R$ ${(fuelCost + tollCost).toFixed(2)}`,
            });
          } else {
            console.error('Directions API Error:', status);
            let errorMessage = "Verifique os endereços informados";
            
            switch (status) {
              case 'ZERO_RESULTS':
                errorMessage = "Nenhuma rota encontrada entre os endereços";
                break;
              case 'OVER_QUERY_LIMIT':
                errorMessage = "Limite de consultas da API excedido";
                break;
              case 'REQUEST_DENIED':
                errorMessage = "Acesso negado à API do Google Maps";
                break;
              case 'INVALID_REQUEST':
                errorMessage = "Requisição inválida - verifique os endereços";
                break;
              case 'UNKNOWN_ERROR':
                errorMessage = "Erro desconhecido - tente novamente";
                break;
            }
            
            toast({
              variant: "destructive",
              title: "Erro ao calcular rota",
              description: errorMessage,
            });
          }
        }
      );
    } catch (error) {
      console.error('Error calling Directions API:', error);
      toast({
        variant: "destructive",
        title: "Erro no simulador",
        description: "Falha ao conectar com o serviço de mapas",
      });
    }
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
  };

  // Verificar se a chave da API está configurada
  if (!googleMapsApiKey || googleMapsApiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-600">
            <MapPin className="h-5 w-5" />
            Configuração Necessária
          </CardTitle>
          <CardDescription>
            Google Maps API não configurada
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
            <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">
              🗺️ Chave da API do Google Maps necessária
            </h4>
            <p className="text-sm text-orange-700 dark:text-orange-300 mb-3">
              Para usar o simulador de viagem, você precisa configurar uma chave da API do Google Maps.
            </p>
            <div className="space-y-2 text-sm text-orange-700 dark:text-orange-300">
              <p><strong>1.</strong> Acesse o <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="underline">Google Cloud Console</a></p>
              <p><strong>2.</strong> Crie um projeto ou selecione um existente</p>
              <p><strong>3.</strong> Ative as APIs: Maps JavaScript API e Directions API</p>
              <p><strong>4.</strong> Crie uma chave de API em "Credenciais"</p>
              <p><strong>5.</strong> Adicione a chave no arquivo <code className="bg-orange-100 dark:bg-orange-900 px-1 rounded">.env.local</code>:</p>
              <code className="block bg-orange-100 dark:bg-orange-900 p-2 rounded mt-1">
                NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua_chave_aqui
              </code>
            </div>
          </div>
          
          <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
              💡 Alternativa Simples
            </h4>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Você pode calcular custos manualmente inserindo a distância em km nos campos de veículo.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <MapPin className="h-5 w-5" />
            Erro ao Carregar Maps
          </CardTitle>
          <CardDescription>
            Problema com a API do Google Maps
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-700 dark:text-red-300 mb-3">
              <strong>Erro:</strong> {loadError.message}
            </p>
            
            <div className="space-y-2 text-sm text-red-600 dark:text-red-400">
              <p><strong>Possíveis causas:</strong></p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Chave da API inválida ou expirada</li>
                <li>APIs não ativadas no Google Cloud Console</li>
                <li>Restrições de domínio muito restritivas</li>
                <li>Cota da API excedida</li>
              </ul>
              
              <div className="mt-3 p-2 bg-red-100 dark:bg-red-900 rounded">
                <p><strong>Chave atual:</strong> {googleMapsApiKey ? `${googleMapsApiKey.substring(0, 10)}...` : 'Não configurada'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isLoaded) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </CardContent>
      </Card>
    );
  }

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

        <div className="relative">
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={center}
            zoom={4}
            onLoad={onLoad}
            options={{
              zoomControl: true,
              streetViewControl: false,
              mapTypeControl: false,
              fullscreenControl: false,
            }}
          >
            {directionsResponse && (
              <DirectionsRenderer 
                directions={directionsResponse}
                options={{
                  suppressMarkers: false,
                  polylineOptions: {
                    strokeColor: '#2563eb',
                    strokeWeight: 4,
                  }
                }}
              />
            )}
          </GoogleMap>
          
          {/* Overlay de erro se o mapa não carregar */}
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg opacity-0 pointer-events-none" id="map-error-overlay">
            <div className="text-center p-4">
              <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Erro ao carregar o mapa
              </p>
            </div>
          </div>
        </div>

        <Button onClick={calculateRoute} className="w-full">
          <Calculator className="mr-2 h-4 w-4" />
          Calcular Viagem
        </Button>
      </CardContent>
    </Card>
  );
}
