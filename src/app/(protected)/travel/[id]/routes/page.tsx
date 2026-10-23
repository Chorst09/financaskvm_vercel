"use client";

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTravelEvents } from '@/hooks/useTravelEvents';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Navigation } from 'lucide-react';
import { TravelRouteMapV2 } from '@/components/travel/travel-route-map-v2';
import { RouteMapViewer } from '@/components/vehicles/route-map-viewer';
import { Card, CardContent } from '@/components/ui/card';
import { SavedRoutesList } from '@/components/travel/saved-routes-list';
import type { TravelRoutePoint, TravelRoute } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TravelRoutesPage() {
  const params = useParams();
  const router = useRouter();
  const travelId = params.id as string;
  const { toast } = useToast();
  
  const {
    getTravelEventById,
    addRouteToTravel,
    deleteRouteFromTravel,
    getRoutesForTravel,
  } = useTravelEvents();

  const travel = getTravelEventById(travelId);
  const routes = getRoutesForTravel(travelId);
  
  const [viewingRoute, setViewingRoute] = React.useState<TravelRoute | null>(null);
  const [activeTab, setActiveTab] = React.useState<string>('planned');

  if (!travel) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <h2 className="text-2xl font-bold mb-4">Viagem não encontrada</h2>
        <Button onClick={() => router.push('/travel')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Viagens
        </Button>
      </div>
    );
  }

  const transport = travel.transportCosts;
  const origin = transport?.origin?.trim();
  const destination = transport?.destination?.trim() || travel.destination;
  const hasPlannedRoute = Boolean(origin && destination);

  const handleSaveRoute = (points: TravelRoutePoint[], routeName: string) => {
    addRouteToTravel(travelId, {
      travelId,
      name: routeName,
      points,
    });
    
    setActiveTab('saved');
  };

  const handleDeleteRoute = (routeId: string) => {
    deleteRouteFromTravel(travelId, routeId);
    toast({
      title: "Rota excluída",
      description: "A rota foi removida com sucesso.",
    });
  };

  const handleViewRoute = (route: TravelRoute) => {
    setViewingRoute(route);
    setActiveTab('view');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            onClick={() => router.push('/travel')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-3xl font-headline font-bold tracking-tight">
            Rotas - {travel.name}
          </h1>
          <p className="text-muted-foreground mt-2">
            {travel.destination}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full h-auto grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="planned">
            <Navigation className="h-4 w-4 mr-2" />
            Rota planejada
          </TabsTrigger>
          <TabsTrigger value="new">
            <Plus className="h-4 w-4 mr-2" />
            Nova Rota
          </TabsTrigger>
          <TabsTrigger value="saved">
            Rotas Salvas ({routes.length})
          </TabsTrigger>
          <TabsTrigger value="view" disabled={!viewingRoute}>
            Visualizar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="planned" className="mt-6">
          {hasPlannedRoute && transport ? (
            <>
              {!transport.routePoints?.length && (
                <p className="text-sm text-muted-foreground mb-4">
                  Percurso estimado a partir da origem e do destino salvos na viagem.
                </p>
              )}
              <RouteMapViewer
                route={{
                  origin: origin!,
                  destination,
                  distance: transport.distance || 'Não informada',
                  duration: transport.duration || 'Não informado',
                  fuelCost: (transport.fuelCost || 0).toFixed(2),
                  tollCost: (transport.tollCost || 0).toFixed(2),
                  totalCost: (transport.totalCost || 0).toFixed(2),
                  isRoundTrip: transport.isRoundTrip || false,
                  vehicleName: transport.vehicleName || 'Transporte',
                  routePoints: transport.routePoints,
                  tollPlazas: transport.tollPlazas,
                }}
                onClose={() => router.push('/travel')}
              />
            </>
          ) : (
            <Card>
              <CardContent className="py-10 text-center space-y-4">
                <p className="text-muted-foreground">
                  Esta viagem ainda não possui origem e destino de transporte salvos.
                  Crie um roteiro com os pontos que deseja visitar para visualizar o percurso.
                </p>
                <Button onClick={() => setActiveTab(routes.length ? 'saved' : 'new')}>
                  {routes.length ? 'Ver rotas salvas' : 'Planejar rota'}
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="new" className="mt-6">
          <TravelRouteMapV2
            travelId={travelId}
            onSaveRoute={handleSaveRoute}
          />
        </TabsContent>

        <TabsContent value="saved" className="mt-6">
          <SavedRoutesList
            routes={routes}
            onDeleteRoute={handleDeleteRoute}
            onViewRoute={handleViewRoute}
          />
        </TabsContent>

        <TabsContent value="view" className="mt-6">
          {viewingRoute && (
            <TravelRouteMapV2
              key={viewingRoute.id}
              readOnly
              travelId={travelId}
              onSaveRoute={() => {}}
              initialPoints={viewingRoute.points}
              initialRouteName={viewingRoute.name}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
