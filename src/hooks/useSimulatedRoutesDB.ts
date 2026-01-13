import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { SimulatedRoute } from '@prisma/client';

export interface SimulatedRouteFormDataDB {
  name: string;
  origin: string;
  destination: string;
  distance?: number;
  estimatedTime?: number;
  fuelCost?: number;
  tollCost?: number;
  totalCost?: number;
  notes?: string;
}

export function useSimulatedRoutesDB() {
  const { data: session } = useSession();
  const [simulatedRoutes, setSimulatedRoutes] = useState<SimulatedRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSimulatedRoutes = useCallback(async () => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch('/api/simulated-routes');
      
      if (!response.ok) {
        throw new Error('Erro ao carregar rotas simuladas');
      }

      const data = await response.json();
      setSimulatedRoutes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchSimulatedRoutes();
  }, [fetchSimulatedRoutes]);

  const addSimulatedRoute = useCallback(async (data: SimulatedRouteFormDataDB) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch('/api/simulated-routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar rota simulada');
      }

      const newRoute = await response.json();
      setSimulatedRoutes(prev => [newRoute, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const updateSimulatedRoute = useCallback(async (id: string, data: Partial<SimulatedRouteFormDataDB>) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/simulated-routes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar rota simulada');
      }

      const updatedRoute = await response.json();
      setSimulatedRoutes(prev => 
        prev.map(route => 
          route.id === id ? updatedRoute : route
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const deleteSimulatedRoute = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/simulated-routes/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar rota simulada');
      }

      setSimulatedRoutes(prev => prev.filter(route => route.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const getSimulatedRouteById = useCallback((routeId: string): SimulatedRoute | undefined => {
    return simulatedRoutes.find(route => route.id === routeId);
  }, [simulatedRoutes]);

  return {
    simulatedRoutes,
    loading,
    error,
    addSimulatedRoute,
    updateSimulatedRoute,
    deleteSimulatedRoute,
    getSimulatedRouteById,
    refetch: fetchSimulatedRoutes,
  };
}