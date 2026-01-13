"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import * as apiClient from '@/lib/api-client';

export interface RenovationDB {
  id: string;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  status: 'planning' | 'in_progress' | 'completed';
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RenovationFormDataDB {
  name: string;
  budget: number;
  description?: string;
  status?: 'planning' | 'in_progress' | 'completed';
  spent?: number;
  startDate?: string;
  endDate?: string;
}

export function useRenovationsDB() {
  const { data: session } = useSession();
  const [renovations, setRenovations] = useState<RenovationDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRenovations = useCallback(async (status?: string) => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getRenovations(status);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      setRenovations(response.data || []);
    } catch (err) {
      setError('Erro ao carregar reformas');
      console.error('Erro ao buscar reformas:', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchRenovations();
  }, [fetchRenovations]);

  const addRenovation = useCallback(async (data: RenovationFormDataDB) => {
    if (!session?.user) return null;

    try {
      const response = await apiClient.createRenovation(
        data.name,
        data.budget,
        data.description,
        data.status,
        data.spent,
        data.startDate,
        data.endDate
      );

      if (response.error) {
        setError(response.error);
        return null;
      }

      if (response.data) {
        setRenovations(prev => [response.data!, ...prev]);
        return response.data;
      }
    } catch (err) {
      setError('Erro ao criar reforma');
      console.error('Erro ao criar reforma:', err);
    }

    return null;
  }, [session]);

  const updateRenovation = useCallback(async (id: string, data: Partial<RenovationFormDataDB>) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.updateRenovation(id, data);

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setRenovations(prev => 
          prev.map(renovation => renovation.id === id ? response.data! : renovation)
        );
        return true;
      }
    } catch (err) {
      setError('Erro ao atualizar reforma');
      console.error('Erro ao atualizar reforma:', err);
    }

    return false;
  }, [session]);

  const deleteRenovation = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.deleteRenovation(id);

      if (response.error) {
        setError(response.error);
        return false;
      }

      setRenovations(prev => prev.filter(renovation => renovation.id !== id));
      return true;
    } catch (err) {
      setError('Erro ao deletar reforma');
      console.error('Erro ao deletar reforma:', err);
    }

    return false;
  }, [session]);

  const getRenovationById = useCallback((renovationId: string): RenovationDB | undefined => {
    return renovations.find(renovation => renovation.id === renovationId);
  }, [renovations]);

  const getActiveRenovations = useCallback((): RenovationDB[] => {
    return renovations.filter(
      renovation => renovation.status === 'in_progress' || renovation.status === 'planning'
    );
  }, [renovations]);

  return {
    renovations,
    loading,
    error,
    addRenovation,
    updateRenovation,
    deleteRenovation,
    getRenovationById,
    getActiveRenovations,
    refetch: fetchRenovations,
  };
}