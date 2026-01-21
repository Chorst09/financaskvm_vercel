"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Vehicle, VehicleFormData } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

type UseVehiclesReturn = {
  vehicles: Vehicle[];
  addVehicle: (data: VehicleFormData) => Promise<Vehicle>;
  updateVehicle: (data: Vehicle) => Promise<Vehicle>;
  deleteVehicle: (vehicleId: string) => Promise<void>;
  getVehicleById: (vehicleId: string) => Vehicle | undefined;
  refreshVehicles: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
};

/**
 * Hook para gerenciar veículos usando APENAS o banco de dados
 * Elimina completamente o localStorage para evitar problemas de sincronização
 * Funciona igual aos hooks de transações, categorias e contas bancárias
 */
export function useVehiclesNew(): UseVehiclesReturn {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Função para buscar veículos do banco
  const fetchVehicles = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔄 [useVehiclesNew] Buscando veículos do banco...');
      
      const response = await fetch('/api/vehicles', {
        cache: 'no-cache',
        credentials: 'include',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar veículos: ${response.status}`);
      }

      const data = await response.json();
      
      if (Array.isArray(data)) {
        console.log('✅ [useVehiclesNew] Veículos recebidos do banco:', data.map(v => ({
          id: v.id,
          name: v.name
        })));
        
        setVehicles(data.sort((a, b) => a.name.localeCompare(b.name)));
        console.log(`✅ ${data.length} veículos carregados do banco`);
      } else {
        throw new Error('Resposta da API inválida');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      console.error('❌ Erro ao buscar veículos:', err);
      
      toast({
        title: "Erro ao carregar veículos",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Carregar veículos na montagem do componente
  useEffect(() => {
    console.log('🔄 [useVehiclesNew] Iniciando carregamento de veículos...');
    fetchVehicles();
  }, [fetchVehicles]);

  // CORREÇÃO CRÍTICA: Validar e limpar dados corrompidos
  useEffect(() => {
    if (vehicles.length > 0) {
      console.log('🔍 [useVehiclesNew] Validando veículos carregados:', vehicles.map(v => ({
        id: v.id,
        name: v.name,
        isValidId: v.id && (v.id.includes('-') || v.id.length > 20)
      })));

      // Filtrar apenas veículos com IDs válidos
      const validVehicles = vehicles.filter(v => 
        v.id && (v.id.includes('-') || v.id.length > 20)
      );

      const corruptedVehicles = vehicles.filter(v => 
        !v.id || (!v.id.includes('-') && v.id.length <= 20)
      );

      if (corruptedVehicles.length > 0) {
        console.error('❌ [useVehiclesNew] Veículos corrompidos detectados:', corruptedVehicles);
        
        // Atualizar apenas com veículos válidos
        setVehicles(validVehicles);
        
        toast({
          title: "Dados corrompidos removidos",
          description: `${corruptedVehicles.length} veículo(s) com dados inválidos foram removidos.`,
          variant: "destructive",
        });
      }
    }
  }, [vehicles.length, toast]); // Só executa quando o número de veículos muda

  // Função para adicionar veículo
  const addVehicle = useCallback(async (vehicleData: VehicleFormData): Promise<Vehicle> => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🚗 [useVehiclesNew] Adicionando veículo:', {
        name: vehicleData.name,
        hasPhotoUrl: !!vehicleData.photoUrl,
        photoUrlLength: vehicleData.photoUrl?.length || 0,
        logoKey: vehicleData.logoKey
      });

      const response = await fetch('/api/vehicles', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vehicleData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao adicionar veículo');
      }

      const newVehicle = await response.json();
      
      console.log('✅ [useVehiclesNew] Veículo criado:', {
        id: newVehicle.id,
        name: newVehicle.name,
        hasPhotoUrl: !!newVehicle.photoUrl,
        photoUrlLength: newVehicle.photoUrl?.length || 0
      });
      
      // Atualizar lista local
      setVehicles(prev => [...prev, newVehicle].sort((a, b) => a.name.localeCompare(b.name)));
      
      console.log('✅ Veículo adicionado:', newVehicle.name);
      
      toast({
        title: "Veículo adicionado",
        description: `${newVehicle.name} foi adicionado com sucesso.`,
      });

      return newVehicle;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao adicionar veículo';
      setError(errorMessage);
      console.error('❌ Erro ao adicionar veículo:', err);
      
      toast({
        title: "Erro ao adicionar veículo",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Função para atualizar veículo
  const updateVehicle = useCallback(async (updatedVehicleData: Vehicle): Promise<Vehicle> => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🚗 [useVehiclesNew] Atualizando veículo - dados recebidos:', {
        id: updatedVehicleData.id,
        name: updatedVehicleData.name,
        hasPhotoUrl: !!updatedVehicleData.photoUrl,
        photoUrlLength: updatedVehicleData.photoUrl?.length || 0,
        logoKey: updatedVehicleData.logoKey,
        allKeys: Object.keys(updatedVehicleData)
      });

      // Validar se o ID está presente
      if (!updatedVehicleData.id || updatedVehicleData.id.trim() === '') {
        console.error('❌ [useVehiclesNew] ID do veículo está vazio:', updatedVehicleData);
        throw new Error('ID do veículo é obrigatório para atualização');
      }

      // Verificar se o veículo existe na lista local antes de tentar atualizar
      const existsLocally = vehicles.find(v => v.id === updatedVehicleData.id);
      if (!existsLocally) {
        console.error('❌ [useVehiclesNew] Veículo não encontrado na lista local:', updatedVehicleData.id);
        console.log('📋 [useVehiclesNew] Veículos disponíveis:', vehicles.map(v => ({ id: v.id, name: v.name })));
        
        // Recarregar a lista de veículos do banco
        await fetchVehicles();
        throw new Error('Veículo não encontrado. A lista foi atualizada, tente novamente.');
      }

      console.log('📤 [useVehiclesNew] Enviando dados para API:', {
        id: updatedVehicleData.id,
        name: updatedVehicleData.name,
        brand: updatedVehicleData.brand,
        model: updatedVehicleData.model,
        year: updatedVehicleData.year,
        plate: updatedVehicleData.plate,
        purchaseOdometer: updatedVehicleData.purchaseOdometer,
        hasPhotoUrl: !!updatedVehicleData.photoUrl,
        photoUrlLength: updatedVehicleData.photoUrl?.length || 0,
        photoUrlPreview: updatedVehicleData.photoUrl ? updatedVehicleData.photoUrl.substring(0, 50) + '...' : 'N/A',
        logoKey: updatedVehicleData.logoKey,
        allKeys: Object.keys(updatedVehicleData)
      });

      const response = await fetch(`/api/vehicles/${updatedVehicleData.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedVehicleData),
      });

      console.log('🌐 [useVehiclesNew] Resposta da API:', {
        status: response.status,
        statusText: response.statusText,
        url: response.url
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ [useVehiclesNew] Erro da API:', errorData);
        
        // Se for erro 404, recarregar a lista
        if (response.status === 404) {
          await fetchVehicles();
          throw new Error('Veículo não encontrado no banco de dados. A lista foi atualizada.');
        }
        
        throw new Error(errorData.error || 'Erro ao atualizar veículo');
      }

      const updatedVehicle = await response.json();
      
      console.log('✅ [useVehiclesNew] Veículo atualizado:', {
        id: updatedVehicle.id,
        name: updatedVehicle.name,
        hasPhotoUrl: !!updatedVehicle.photoUrl,
        photoUrlLength: updatedVehicle.photoUrl?.length || 0
      });
      
      // Atualizar lista local
      setVehicles(prev =>
        prev
          .map(vehicle => vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle)
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      
      console.log('✅ Veículo atualizado:', updatedVehicle.name);
      
      toast({
        title: "Veículo atualizado",
        description: `${updatedVehicle.name} foi atualizado com sucesso.`,
      });

      return updatedVehicle;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar veículo';
      setError(errorMessage);
      console.error('❌ Erro ao atualizar veículo:', err);
      
      toast({
        title: "Erro ao atualizar veículo",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [toast, vehicles, fetchVehicles]);

  // Função para deletar veículo
  const deleteVehicle = useCallback(async (vehicleId: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/vehicles/${vehicleId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao excluir veículo');
      }

      // Remover da lista local
      setVehicles(prev => prev.filter(vehicle => vehicle.id !== vehicleId));
      
      console.log('✅ Veículo excluído:', vehicleId);
      
      toast({
        title: "Veículo excluído",
        description: "O veículo foi excluído com sucesso.",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir veículo';
      setError(errorMessage);
      console.error('❌ Erro ao excluir veículo:', err);
      
      toast({
        title: "Erro ao excluir veículo",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Função para buscar veículo por ID
  const getVehicleById = useCallback((vehicleId: string): Vehicle | undefined => {
    return vehicles.find(vehicle => vehicle.id === vehicleId);
  }, [vehicles]);

  // Função para refresh manual
  const refreshVehicles = useCallback(async () => {
    await fetchVehicles();
  }, [fetchVehicles]);

  return {
    vehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    getVehicleById,
    refreshVehicles,
    isLoading,
    error,
  };
}