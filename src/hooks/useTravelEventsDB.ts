import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Travel } from '@prisma/client';

export interface TravelEventFormDataDB {
  name: string;
  destination: string;
  budget: number;
  spent?: number;
  startDate: string;
  endDate: string;
}

export function useTravelEventsDB() {
  const { data: session } = useSession();
  const [travelEvents, setTravelEvents] = useState<Travel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTravelEvents = useCallback(async () => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch('/api/travel-events');
      
      if (!response.ok) {
        throw new Error('Erro ao carregar eventos de viagem');
      }

      const data = await response.json();
      setTravelEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchTravelEvents();
  }, [fetchTravelEvents]);

  const addTravelEvent = useCallback(async (data: TravelEventFormDataDB) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch('/api/travel-events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar evento de viagem');
      }

      const newTravelEvent = await response.json();
      setTravelEvents(prev => [newTravelEvent, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const updateTravelEvent = useCallback(async (id: string, data: Partial<TravelEventFormDataDB>) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/travel-events/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar evento de viagem');
      }

      const updatedTravelEvent = await response.json();
      setTravelEvents(prev => 
        prev.map(event => 
          event.id === id ? updatedTravelEvent : event
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const deleteTravelEvent = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/travel-events/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar evento de viagem');
      }

      setTravelEvents(prev => prev.filter(event => event.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const getTravelEventById = useCallback((eventId: string): Travel | undefined => {
    return travelEvents.find(event => event.id === eventId);
  }, [travelEvents]);

  return {
    travelEvents,
    loading,
    error,
    addTravelEvent,
    updateTravelEvent,
    deleteTravelEvent,
    getTravelEventById,
    refetch: fetchTravelEvents,
  };
}