"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { OsmMap, type OsmMapMarker } from '@/components/maps/osm-map';
import { computeDrivingRoute, geocodeFirst, type LatLng } from '@/lib/osm-service';
import { 
  MapPin, 
  Plus, 
  Trash2, 
  Save, 
  Navigation,
  MoveUp,
  MoveDown,
  Loader2
} from 'lucide-react';
import type { TravelRoutePoint } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface TravelRouteMapV2Props {
  travelId: string;
  readOnly?: boolean;
  onSaveRoute: (points: TravelRoutePoint[], routeName: string) => void;
  initialPoints?: TravelRoutePoint[];
  initialRouteName?: string;
}

export function TravelRouteMapV2({ 
  travelId, 
  readOnly = false,
  onSaveRoute, 
  initialPoints = [],
  initialRouteName = ''
}: TravelRouteMapV2Props) {
  const { toast } = useToast();
  const [routeName, setRouteName] = React.useState(initialRouteName);
  const [points, setPoints] = React.useState<TravelRoutePoint[]>(() => [...initialPoints].sort((a, b) => a.order - b.order));
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searching, setSearching] = React.useState(false);
  const [routePolyline, setRoutePolyline] = React.useState<LatLng[] | undefined>(undefined);
  const [routeInfo, setRouteInfo] = React.useState<{ distance: string; duration: string } | null>(null);

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
  };

  // Calcular rota quando pontos mudarem
  React.useEffect(() => {
    let cancelled = false;

    if (points.length < 2) {
      setRoutePolyline(undefined);
      setRouteInfo(null);
      return;
    }

    (async () => {
      try {
        const waypoints = points.map((p) => ({ lat: p.lat, lng: p.lng }));
        const route = await computeDrivingRoute(waypoints);
        if (cancelled) return;
    
        setRoutePolyline(route.points);
        const info = {
          distance: `${(route.distanceMeters / 1000).toFixed(1)} km`,
          duration: formatDuration(route.durationSeconds),
        };
        setRouteInfo(info);

        toast({
          title: "Rota calculada!",
          description: `${info.distance} • ${info.duration}`,
        });
      } catch (error: any) {
        if (cancelled) return;
        setRoutePolyline(undefined);
        setRouteInfo(null);
        toast({
          variant: "destructive",
          title: "Erro ao calcular rota",
          description: error?.message || "Não foi possível calcular a rota entre os pontos.",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [points, toast]);

  const searchPlace = async () => {
    if (!searchQuery.trim()) {
      toast({
        variant: "destructive",
        title: "Digite um local",
        description: "Por favor, digite o nome de um local para buscar.",
      });
      return;
    }

    setSearching(true);
    try {
      const place = await geocodeFirst(searchQuery);
    
      if (!place) {
        toast({
          variant: "destructive",
          title: "Local não encontrado",
          description: "Nenhum resultado encontrado. Tente com mais detalhes.",
        });
        return;
      }

      const newPoint: TravelRoutePoint = {
        id: `point-${Date.now()}`,
        name: place.name || searchQuery.trim(),
        address: place.address || '',
        lat: place.lat,
        lng: place.lng,
        order: points.length,
      };

      setPoints([...points, newPoint]);
      setSearchQuery('');

      toast({
        title: "Ponto adicionado!",
        description: `${newPoint.name} foi adicionado à rota.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro na busca",
        description: error?.message || "Não foi possível buscar o local. Tente novamente.",
      });
    } finally {
      setSearching(false);
    }
  };

  const removePoint = (pointId: string) => {
    const updatedPoints = points
      .filter(p => p.id !== pointId)
      .map((p, index) => ({ ...p, order: index }));
    setPoints(updatedPoints);
  };

  const movePoint = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === points.length - 1)) {
      return;
    }

    const newPoints = [...points];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newPoints[index], newPoints[targetIndex]] = [newPoints[targetIndex], newPoints[index]];
    newPoints.forEach((p, i) => p.order = i);
    setPoints(newPoints);
  };

  const handleSaveRoute = () => {
    if (!routeName.trim()) {
      toast({
        variant: "destructive",
        title: "Nome obrigatório",
        description: "Por favor, dê um nome para a rota.",
      });
      return;
    }

    if (points.length < 2) {
      toast({
        variant: "destructive",
        title: "Pontos insuficientes",
        description: "Adicione pelo menos 2 pontos.",
      });
      return;
    }

    onSaveRoute(points, routeName);
  };

  const markers: OsmMapMarker[] = points.map((point, index) => ({
    lat: point.lat,
    lng: point.lng,
    label: String(index + 1),
    color: 'purple',
    title: point.name,
    popupText: `${index + 1}. ${point.name}\n${point.address}`,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Navigation className="h-5 w-5" />
          {readOnly ? routeName : 'Planejamento de Rota'}
        </CardTitle>
        <CardDescription>
          {readOnly ? 'Percurso planejado e pontos da viagem' : 'Crie e visualize o roteiro da sua viagem no mapa'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!readOnly && (
          <>
            <div className="space-y-2">
              <Label>Nome da Rota</Label>
              <Input
                placeholder="Ex: Roteiro Dia 1"
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Buscar Local</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Digite o nome do local"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchPlace()}
                />
                <Button onClick={searchPlace} type="button" disabled={searching}>
                  {searching ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Adicionar
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Busca de locais com OpenStreetMap (Nominatim).
              </p>
            </div>

          </>
        )}

        <OsmMap markers={markers} polyline={routePolyline} style={{ height: 400 }} />

        {routeInfo && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
                <Navigation className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Distância Total</p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{routeInfo.distance}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
                <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tempo Estimado</p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{routeInfo.duration}</p>
              </div>
            </div>
          </div>
        )}

        {points.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Pontos da Rota ({points.length})</Label>
              {!readOnly && <Button onClick={handleSaveRoute} size="sm">
                <Save className="h-4 w-4 mr-2" />
                Salvar Rota
              </Button>}
            </div>
            
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {points.map((point, index) => (
                <Card key={point.id} className="p-3">
                  <div className="flex items-start gap-3">
                    <Badge variant="secondary">{index + 1}</Badge>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <h4 className="font-semibold text-sm truncate">{point.name}</h4>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{point.address}</p>
                    </div>

                    {!readOnly && <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => movePoint(index, 'up')}
                        disabled={index === 0}
                      >
                        <MoveUp className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => movePoint(index, 'down')}
                        disabled={index === points.length - 1}
                      >
                        <MoveDown className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => removePoint(point.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
