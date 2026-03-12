"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export type VehicleHistoryEventType = 'purchase' | 'first_review' | 'review' | 'maintenance' | 'other';

export interface VehicleHistoryEntry {
  id: string;
  vehicleId: string;
  eventType: VehicleHistoryEventType;
  title: string;
  description?: string;
  date: string;
  odometer?: number;
  amount?: number;
  location?: string;
  fileDataUri?: string;
  fileName?: string;
  fileType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleHistoryFormData {
  vehicleId: string;
  eventType: VehicleHistoryEventType;
  title: string;
  description?: string;
  date: string;
  odometer?: number;
  amount?: number;
  location?: string;
  fileDataUri?: string;
  fileName?: string;
  fileType?: string;
}

export function useVehicleHistoryDB() {
  const { data: session } = useSession();
  const [vehicleHistory, setVehicleHistory] = useState<VehicleHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicleHistory = useCallback(async (vehicleId?: string) => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (vehicleId) params.append('vehicleId', vehicleId);

      const queryString = params.toString();
      const url = `/api/vehicle-history${queryString ? `?${queryString}` : ''}`;

      const response = await fetch(url, { credentials: 'include' });

      if (response.ok) {
        const data = await response.json();
        setVehicleHistory(data || []);
      } else {
        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
      }
    } catch (err) {
      setError('Erro ao carregar histórico dos veículos');
      console.error('Erro ao buscar histórico dos veículos:', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchVehicleHistory();
  }, [fetchVehicleHistory]);

  const addVehicleHistory = useCallback(async (data: VehicleHistoryFormData) => {
    if (!session?.user) return false;

    try {
      const response = await fetch('/api/vehicle-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const newEntry = await response.json();
        setVehicleHistory((prev) => [newEntry, ...prev]);
        return true;
      }

      const errorData = await response.text();
      setError(`Erro ${response.status}: ${errorData}`);
      return false;
    } catch (err) {
      setError('Erro ao criar histórico do veículo');
      console.error('Erro ao criar histórico do veículo:', err);
      return false;
    }
  }, [session]);

  const updateVehicleHistory = useCallback(
    async (id: string, data: Partial<Omit<VehicleHistoryFormData, 'vehicleId'>>) => {
      if (!session?.user) return false;

      try {
        const response = await fetch(`/api/vehicle-history/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data),
        });

        if (response.ok) {
          const updatedEntry = await response.json();
          setVehicleHistory((prev) =>
            prev.map((entry) => (entry.id === id ? updatedEntry : entry))
          );
          return true;
        }

        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
        return false;
      } catch (err) {
        setError('Erro ao atualizar histórico do veículo');
        console.error('Erro ao atualizar histórico do veículo:', err);
        return false;
      }
    },
    [session]
  );

  const deleteVehicleHistory = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      const response = await fetch(`/api/vehicle-history/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        setVehicleHistory((prev) => prev.filter((entry) => entry.id !== id));
        return true;
      }

      const errorData = await response.text();
      setError(`Erro ${response.status}: ${errorData}`);
      return false;
    } catch (err) {
      setError('Erro ao deletar histórico do veículo');
      console.error('Erro ao deletar histórico do veículo:', err);
      return false;
    }
  }, [session]);

  const getHistoryForVehicle = useCallback(
    (vehicleId: string) => vehicleHistory.filter((entry) => entry.vehicleId === vehicleId),
    [vehicleHistory]
  );

  const deleteHistoryForVehicle = useCallback(
    (vehicleId: string) => {
      setVehicleHistory((prev) => prev.filter((entry) => entry.vehicleId !== vehicleId));
    },
    []
  );

  return {
    vehicleHistory,
    loading,
    error,
    addVehicleHistory,
    updateVehicleHistory,
    deleteVehicleHistory,
    getHistoryForVehicle,
    deleteHistoryForVehicle,
    refetch: fetchVehicleHistory,
  };
}
