"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import * as apiClient from '@/lib/api-client';

export interface ScheduledMaintenanceDB {
  id: string;
  vehicleId: string;
  title: string;
  description?: string;
  date: string;
  type: 'maintenance' | 'inspection' | 'insurance';
  isCompleted: boolean;
  vehicle?: {
    id: string;
    name: string;
    brand: string;
    model: string;
    licensePlate: string;
  };
}

export interface ScheduledMaintenanceFormDataDB {
  vehicleId: string;
  title: string;
  description?: string;
  date: string;
  type: 'maintenance' | 'inspection' | 'insurance';
  isCompleted?: boolean;
}

export function useScheduledMaintenancesDB() {
  const { data: session } = useSession();
  const [scheduledMaintenances, setScheduledMaintenances] = useState<ScheduledMaintenanceDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchScheduledMaintenances = useCallback(async (vehicleId?: string, startDate?: string, endDate?: string, isCompleted?: boolean) => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getScheduledMaintenances(vehicleId, startDate, endDate, isCompleted);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      setScheduledMaintenances(response.data || []);
    } catch (err) {
      setError('Erro ao carregar manutenções agendadas');
      console.error('Erro ao buscar manutenções:', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchScheduledMaintenances();
  }, [fetchScheduledMaintenances]);

  const addMaintenance = useCallback(async (data: ScheduledMaintenanceFormDataDB) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.createScheduledMaintenance(
        data.vehicleId,
        data.title,
        data.description,
        data.date,
        data.type,
        data.isCompleted
      );

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setScheduledMaintenances(prev => [response.data!, ...prev]);
        return true;
      }
    } catch (err) {
      setError('Erro ao criar manutenção agendada');
      console.error('Erro ao criar manutenção:', err);
    }

    return false;
  }, [session]);

  const updateMaintenance = useCallback(async (id: string, data: Partial<ScheduledMaintenanceFormDataDB>) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.updateScheduledMaintenance(id, data);

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setScheduledMaintenances(prev => 
          prev.map(maintenance => maintenance.id === id ? response.data! : maintenance)
        );
        return true;
      }
    } catch (err) {
      setError('Erro ao atualizar manutenção agendada');
      console.error('Erro ao atualizar manutenção:', err);
    }

    return false;
  }, [session]);

  const deleteMaintenance = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.deleteScheduledMaintenance(id);

      if (response.error) {
        setError(response.error);
        return false;
      }

      setScheduledMaintenances(prev => prev.filter(maintenance => maintenance.id !== id));
      return true;
    } catch (err) {
      setError('Erro ao deletar manutenção agendada');
      console.error('Erro ao deletar manutenção:', err);
    }

    return false;
  }, [session]);

  const getMaintenancesForVehicle = useCallback((vehicleId: string): ScheduledMaintenanceDB[] => {
    return scheduledMaintenances.filter(maintenance => maintenance.vehicleId === vehicleId);
  }, [scheduledMaintenances]);

  const deleteAllMaintenancesForVehicle = useCallback(async (vehicleId: string) => {
    const maintenancesToDelete = scheduledMaintenances.filter(maintenance => maintenance.vehicleId === vehicleId);
    
    for (const maintenance of maintenancesToDelete) {
      await deleteMaintenance(maintenance.id);
    }
  }, [scheduledMaintenances, deleteMaintenance]);

  return {
    scheduledMaintenances,
    loading,
    error,
    addMaintenance,
    updateMaintenance,
    deleteMaintenance,
    getMaintenancesForVehicle,
    deleteAllMaintenancesForVehicle,
    refetch: fetchScheduledMaintenances,
  };
}