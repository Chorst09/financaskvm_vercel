import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  plate?: string;
  color?: string;
  purchaseOdometer?: number;
  photoUrl?: string;
  logoKey?: string;
}

// Frontend form data interface
export interface VehicleFormData {
  name: string;
  brand: string;
  model: string;
  year: number;
  plate?: string;
  color?: string;
  purchaseOdometer?: number;
  photoUrl?: string;
  logoKey?: string;
}

export function useVehiclesBackend() {
  const { data: session } = useSession();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicles = useCallback(async (silent = false) => {
    if (!session?.user) {
      if (!silent) setLoading(false);
      return;
    }

    try {
      if (!silent) setLoading(true);
      setError(null);
      
      const response = await fetch('/api/vehicles', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setVehicles(data || []);
        console.log(`✅ Carregados ${data?.length || 0} veículos`);
      } else {
        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
      }
    } catch (err) {
      console.error('Erro ao buscar veículos:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [session]);

  const addVehicle = async (vehicleData: VehicleFormData) => {
    try {
      const response = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(vehicleData),
      });
      
      if (response.ok) {
        const newVehicle = await response.json();
        setVehicles(prev => [...prev, newVehicle]);
        window.dispatchEvent(new CustomEvent('vehiclesUpdated'));
        return newVehicle;
      } else {
        throw new Error(`Erro ${response.status}`);
      }
    } catch (err) {
      console.error('Erro ao adicionar veículo:', err);
      throw err;
    }
  };

  const updateVehicle = async (id: string, vehicleData: Partial<Vehicle>) => {
    try {
      console.log('🔄 [HOOK] Atualizando veículo:', id);
      console.log('📦 [HOOK] Dados recebidos:', vehicleData);
      console.log('📸 [HOOK] PhotoUrl:', vehicleData.photoUrl ? 'Presente' : 'Ausente');
      console.log('🎨 [HOOK] LogoKey:', vehicleData.logoKey || 'Nenhum');
      
      const response = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(vehicleData),
      });
      
      if (response.ok) {
        const updatedVehicle = await response.json();
        console.log('✅ [HOOK] Veículo atualizado:', updatedVehicle);
        console.log('📸 [HOOK] PhotoUrl retornado:', updatedVehicle.photoUrl ? 'Sim' : 'Não');
        
        setVehicles(prev => 
          prev.map(vehicle => 
            vehicle.id === id ? { ...vehicle, ...updatedVehicle } : vehicle
          )
        );
        window.dispatchEvent(new CustomEvent('vehiclesUpdated'));
        return updatedVehicle;
      } else {
        const errorText = await response.text();
        console.error('❌ [HOOK] Erro na resposta:', errorText);
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }
    } catch (err) {
      console.error('❌ [HOOK] Erro ao atualizar veículo:', err);
      throw err;
    }
  };

  const deleteVehicle = async (id: string) => {
    try {
      const response = await fetch(`/api/vehicles/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      
      if (response.ok) {
        setVehicles(prev => prev.filter(vehicle => vehicle.id !== id));
        window.dispatchEvent(new CustomEvent('vehiclesUpdated'));
      } else {
        throw new Error(`Erro ${response.status}`);
      }
    } catch (err) {
      console.error('Erro ao excluir veículo:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  useEffect(() => {
    const handleVehiclesUpdated = () => {
      fetchVehicles(true);
    };

    window.addEventListener('vehiclesUpdated', handleVehiclesUpdated);

    return () => {
      window.removeEventListener('vehiclesUpdated', handleVehiclesUpdated);
    };
  }, [fetchVehicles]);

  return {
    vehicles,
    loading,
    error,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    refetch: fetchVehicles,
  };
}
