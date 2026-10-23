"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { OsmMap, type OsmMapMarker } from '@/components/maps/osm-map';
import { computeDrivingRoute, geocodeFirst, type LatLng } from '@/lib/osm-service';
import { getTollPlazaCoordinates } from '@/lib/toll-service';
import { 
  MapPin, 
  Navigation, 
  X,
  Fuel,
  DollarSign,
  Clock,
  Receipt
} from 'lucide-react';

interface RouteMapViewerProps {
  route: {
    origin: string;
    destination: string;
    distance: string;
    duration: string;
    fuelCost: string;
    tollCost: string;
    totalCost: string;
    isRoundTrip: boolean;
    vehicleName: string;
    tollPlazas?: Array<{ name: string; value: number; route: string; concessionaire: string }>;
    routePoints?: LatLng[];
  };
  onClose: () => void;
}

export function RouteMapViewer({ route, onClose }: RouteMapViewerProps) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [markers, setMarkers] = React.useState<OsmMapMarker[]>([]);
  const [polyline, setPolyline] = React.useState<LatLng[] | undefined>(undefined);



  React.useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);

      try {
        let points: LatLng[] | undefined = route.routePoints;

        if (!points || points.length < 2) {
          const originPlace = await geocodeFirst(route.origin);
          const destinationPlace = await geocodeFirst(route.destination);

          if (!originPlace || !destinationPlace) {
            throw new Error('Não foi possível localizar a origem ou o destino informado');
          }

          const computed = await computeDrivingRoute([
            { lat: originPlace.lat, lng: originPlace.lng },
            { lat: destinationPlace.lat, lng: destinationPlace.lng },
          ]);
          points = computed.points;
        }

        if (cancelled || !points || points.length === 0) return;

        const start = points[0];
        const end = points[points.length - 1];

        const builtMarkers: OsmMapMarker[] = [
          { lat: start.lat, lng: start.lng, label: 'A', color: 'green', title: `Origem: ${route.origin}` },
          { lat: end.lat, lng: end.lng, label: 'B', color: 'red', title: `Destino: ${route.destination}` },
        ];

        (route.tollPlazas || []).forEach((toll) => {
          const coords = getTollPlazaCoordinates(toll.name);
          if (coords) {
            builtMarkers.push({
              lat: coords.lat,
              lng: coords.lng,
              color: 'orange',
              title: toll.name,
              popupText: `${toll.name}\n${toll.route} • ${toll.concessionaire}\nR$ ${toll.value.toFixed(2)}`,
            });
          }
        });

        setMarkers(builtMarkers);
        setPolyline(points);
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Erro ao carregar a rota');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.origin, route.destination, route.routePoints, route.tollPlazas]);

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="h-5 w-5" />
              Visualização da Rota
            </CardTitle>
            <CardDescription>
              {route.origin} → {route.destination}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        {/* Mapa */}
        <div className="w-full rounded-lg border-2 border-muted bg-muted overflow-hidden">
          {error ? (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center space-y-2 p-4">
                <MapPin className="h-8 w-8 text-destructive mx-auto" />
                <p className="text-sm text-destructive font-medium">{error}</p>
                <p className="text-xs text-muted-foreground">
                  Verifique os endereços informados e a conexão com a internet
                </p>
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-muted-foreground">Carregando mapa...</p>
              </div>
            </div>
          ) : (
            <OsmMap markers={markers} polyline={polyline} style={{ height: 400 }} />
          )}
        </div>

        <Separator />

        {/* Informações da Rota */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{route.vehicleName}</Badge>
            {route.isRoundTrip && (
              <Badge variant="secondary">Ida e Volta</Badge>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Navigation className="h-3 w-3" />
                Distância
              </div>
              <p className="font-semibold">{route.distance} km</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                Tempo
              </div>
              <p className="font-semibold">{route.duration}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Fuel className="h-3 w-3" />
                Combustível
              </div>
              <p className="font-semibold text-blue-600">R$ {route.fuelCost}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Receipt className="h-3 w-3" />
                Pedágios
              </div>
              <p className="font-semibold text-orange-600">R$ {route.tollCost}</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-medium">Custo Total</span>
            </div>
            <p className="text-xl font-bold text-green-600">R$ {route.totalCost}</p>
          </div>

          {route.tollPlazas && route.tollPlazas.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Pedágios na Rota ({route.tollPlazas.length})
              </h4>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {route.tollPlazas.map((toll, index) => (
                  <div key={index} className="flex justify-between items-start text-xs py-1 px-2 bg-muted rounded">
                    <div className="flex-1">
                      <span className="font-medium">{toll.name}</span>
                      <div className="text-muted-foreground">
                        <span>{toll.route}</span>
                      </div>
                    </div>
                    <span className="font-medium ml-2">
                      R$ {toll.value.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
