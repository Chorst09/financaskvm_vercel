"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useSimulatedRoutes } from '@/hooks/useSimulatedRoutes';
import { useTravelEvents } from '@/hooks/useTravelEvents';
import { RouteMapViewer } from './route-map-viewer';
import { useRouter } from 'next/navigation';
import { 
  Navigation, 
  Fuel, 
  DollarSign, 
  Clock, 
  MapPin,
  Car,
  Receipt,
  Save,
  Plane
} from 'lucide-react';

interface TripSimulatorResultsProps {
  result: {
    vehicle: any;
    origin: string;
    destination: string;
    distance: string;
    duration: string;
    fuelLiters: string;
    fuelCost: string;
    tollCost: string;
    totalCost: string;
    isRoundTrip?: boolean;
    tollPlazas?: Array<{ name: string; value: number; route: string; concessionaire: string }>;
    routePoints?: Array<{ lat: number; lng: number }>;
  };
}

export function TripSimulatorResults({ result }: TripSimulatorResultsProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { addRoute } = useSimulatedRoutes();
  const { addTravelEvent } = useTravelEvents();
  const [isSaving, setIsSaving] = React.useState(false);
  const [showMap, setShowMap] = React.useState(false);
  const [pendingTravelData, setPendingTravelData] = React.useState<any>(null);

  // Verificar se há dados de viagem pendentes
  React.useEffect(() => {
    const data = sessionStorage.getItem('pendingTravelData');
    if (data) {
      try {
        setPendingTravelData(JSON.parse(data));
      } catch (e) {
        console.error('Error parsing pending travel data:', e);
      }
    }
  }, []);

  const handleCreateTravelWithCosts = () => {
    if (!pendingTravelData) return;

    // Validar campos obrigatórios antes de criar
    const name = (pendingTravelData.name || '').trim();
    const destination = (pendingTravelData.destination || '').trim();

    if (name.length < 3) {
      toast({
        variant: "destructive",
        title: "Nome da viagem obrigatório",
        description: "Volte ao formulário e preencha o nome da viagem (mínimo 3 caracteres) antes de criar.",
      });
      return;
    }

    if (destination.length < 2) {
      toast({
        variant: "destructive",
        title: "Destino obrigatório",
        description: "Volte ao formulário e preencha o destino da viagem antes de criar.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const travelData = {
        name,
        destination,
        startDate: pendingTravelData.startDate || new Date().toISOString(),
        endDate: pendingTravelData.endDate || new Date().toISOString(),
        totalBudget: Number(pendingTravelData.totalBudget) || 0,
        budgetByCategory: Array.isArray(pendingTravelData.budgetItems)
          ? pendingTravelData.budgetItems
          : [],
        description: pendingTravelData.description || '',
        status: (pendingTravelData.status || 'planned') as 'planned' | 'ongoing' | 'completed',
        travelType: 'car' as const,
        transportCosts: {
          vehicleId: result.vehicle?.id || '',
          vehicleName: result.vehicle?.name || '',
          origin: result.origin,
          destination: result.destination,
          distance: result.distance,
          duration: result.duration,
          fuelCost: parseFloat(result.fuelCost) || 0,
          tollCost: parseFloat(result.tollCost) || 0,
          totalCost: parseFloat(result.totalCost) || 0,
          isRoundTrip: result.isRoundTrip || false,
          routePoints: result.routePoints,
          tollPlazas: result.tollPlazas,
        },
      };

      addTravelEvent(travelData);

      sessionStorage.removeItem('pendingTravelData');
      setPendingTravelData(null);

      toast({
        title: "Viagem criada com sucesso!",
        description: `A viagem "${name}" foi criada com os custos de transporte calculados.`,
      });

      setTimeout(() => {
        router.push('/travel');
      }, 1500);
    } catch (error) {
      console.error('Erro ao criar viagem:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar viagem",
        description: error instanceof Error ? error.message : "Não foi possível criar a viagem. Tente novamente.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveRoute = () => {
    setIsSaving(true);
    try {
      addRoute({
        vehicleId: result.vehicle.id,
        vehicleName: result.vehicle.name,
        origin: result.origin,
        destination: result.destination,
        distance: result.distance,
        duration: result.duration,
        fuelLiters: result.fuelLiters,
        fuelCost: result.fuelCost,
        tollCost: result.tollCost,
        totalCost: result.totalCost,
        isRoundTrip: result.isRoundTrip || false,
        tollPlazas: result.tollPlazas,
      });

      toast({
        title: "Rota salva com sucesso!",
        description: `A rota de ${result.origin} para ${result.destination} foi salva.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar rota",
        description: "Não foi possível salvar a rota. Tente novamente.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Resultado da Simulação
        </CardTitle>
        <CardDescription>
          Custos estimados para sua viagem
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        {/* Veículo */}
        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
          <Car className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Veículo</p>
            <p className="font-semibold">
              {result.vehicle?.name} - {result.vehicle?.brand} {result.vehicle?.model}
            </p>
          </div>
        </div>

        {/* Rota */}
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-green-600 mt-1" />
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Origem</p>
              <p className="text-sm font-medium">{result.origin}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-red-600 mt-1" />
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Destino</p>
              <p className="text-sm font-medium">{result.destination}</p>
            </div>
          </div>
          {result.isRoundTrip && (
            <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950 rounded">
              <Badge variant="secondary">Ida e Volta</Badge>
              <span className="text-xs text-muted-foreground">Valores calculados para viagem completa</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Métricas */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Navigation className="h-4 w-4" />
              <span className="text-xs">Distância</span>
            </div>
            <p className="text-2xl font-bold">{result.distance} km</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-xs">Tempo</span>
            </div>
            <p className="text-2xl font-bold">{result.duration}</p>
          </div>
        </div>

        <Separator />

        {/* Custos */}
        <div className="space-y-3">
          <h4 className="font-semibold flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Detalhamento de Custos
          </h4>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-center gap-2">
                <Fuel className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">Combustível</p>
                  <p className="text-xs text-muted-foreground">{result.fuelLiters} litros</p>
                </div>
              </div>
              <p className="text-lg font-bold text-blue-600">
                R$ {result.fuelCost}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950 rounded-lg">
                <div className="flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium">Pedágios</p>
                    <p className="text-xs text-muted-foreground">
                      {result.tollPlazas && result.tollPlazas.length > 0 
                        ? `${result.tollPlazas.length} praça${result.tollPlazas.length !== 1 ? 's' : ''}${result.isRoundTrip ? ' (ida e volta)' : ''}`
                        : 'Nenhum pedágio detectado'
                      }
                    </p>
                  </div>
                </div>
                <p className="text-lg font-bold text-orange-600">
                  R$ {result.tollCost}
                </p>
              </div>
              
              {result.tollPlazas && result.tollPlazas.length > 0 && (
                <div className="space-y-1 pl-4 max-h-48 overflow-y-auto">
                  {result.tollPlazas.map((toll, index) => (
                    <div key={index} className="flex justify-between items-start text-xs py-1 border-b border-muted last:border-0">
                      <div className="flex-1">
                        <span className="font-medium">{toll.name}</span>
                        <div className="text-muted-foreground">
                          <span>{toll.route}</span>
                          <span className="mx-1">•</span>
                          <span className="text-blue-600 dark:text-blue-400">{toll.concessionaire}</span>
                        </div>
                      </div>
                      <span className="font-medium ml-2">
                        R$ {toll.value.toFixed(2)}{result.isRoundTrip && ' x2'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg border-2 border-green-200 dark:border-green-800">
            <div>
              <p className="text-sm text-muted-foreground">Custo Total</p>
              <p className="text-xs text-muted-foreground">Combustível + Pedágios</p>
            </div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              R$ {result.totalCost}
            </p>
          </div>
        </div>

        <div className="p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">
            ℹ️ {result.tollPlazas && result.tollPlazas.length > 0 
              ? 'Pedágios detectados automaticamente na rota. Valores podem variar conforme categoria do veículo.'
              : 'Nenhum pedágio detectado nesta rota. Valores podem variar conforme a rota escolhida.'
            }
          </p>
        </div>

        <Separator />

        {/* Alerta de Viagem Pendente */}
        {pendingTravelData && (
          <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border-2 border-green-500">
            <div className="flex items-start gap-3">
              <Plane className="h-5 w-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-green-800 dark:text-green-200 mb-1">
                  Viagem Planejada: {pendingTravelData.name || <span className="text-yellow-600 italic">sem nome</span>}
                </h4>
                <p className="text-sm text-green-700 dark:text-green-300 mb-3">
                  Destino: {pendingTravelData.destination || <span className="text-yellow-600 italic">não informado</span>}
                </p>
                {(!pendingTravelData.name || pendingTravelData.name.trim().length < 3 || !pendingTravelData.destination || pendingTravelData.destination.trim().length < 2) && (
                  <p className="text-xs text-yellow-700 dark:text-yellow-400 mb-3 bg-yellow-50 dark:bg-yellow-950 p-2 rounded">
                    ⚠️ Preencha o Nome da Viagem e o Destino no formulário antes de criar.{' '}
                    <button
                      type="button"
                      className="underline font-medium"
                      onClick={() => router.back()}
                    >
                      Voltar ao formulário
                    </button>
                  </p>
                )}
                <Button
                  onClick={handleCreateTravelWithCosts}
                  disabled={isSaving}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Plane className="mr-2 h-4 w-4" />
                  {isSaving ? 'Criando...' : 'Criar Viagem com Estes Custos'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Botões de Ação */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            onClick={handleSaveRoute}
            disabled={isSaving}
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Salvando...' : 'Salvar Rota'}
          </Button>
          <Button 
            variant="outline"
            className="flex-1"
            onClick={() => setShowMap(!showMap)}
          >
            <MapPin className="mr-2 h-4 w-4" />
            {showMap ? 'Ocultar Mapa' : 'Visualizar Rota'}
          </Button>
        </div>

        {/* Visualizador de Mapa */}
        {showMap && (
          <div className="mt-4">
            <RouteMapViewer
              route={{
                origin: result.origin,
                destination: result.destination,
                distance: result.distance,
                duration: result.duration,
                fuelCost: result.fuelCost,
                tollCost: result.tollCost,
                totalCost: result.totalCost,
                isRoundTrip: result.isRoundTrip || false,
                vehicleName: result.vehicle.name,
                tollPlazas: result.tollPlazas,
                routePoints: result.routePoints,
              }}
              onClose={() => setShowMap(false)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
