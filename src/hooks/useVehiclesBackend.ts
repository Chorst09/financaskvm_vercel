import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api-client-backend';
import { useSession } from 'next-auth/react';

export interface Vehicle {
  id: string;
  userId: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  plate?: string | null; // For frontend compatibility
  color?: string | null;
  purchaseOdometer?: number | null;
  photoUrl?: string | null;
  logoKey?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Frontend form data interface
export interface VehicleFormData {
  name: string;
  brand: string;
  model: string;
  year: number;
  plate?: string; // Frontend uses plate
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

  const fetchVehicles = async () => {
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiClient.getVehicles();
      
      if (response.data) {
        setVehicles(response.data);
      }
    } catch (err) {
      console.error('Erro ao buscar veículos:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const addVehicle = async (vehicleData: VehicleFormData) => {
    try {
      // Convert plate to licensePlate for backend compatibility
      const backendData = {
        name: vehicleData.name,
        brand: vehicleData.brand,
        model: vehicleData.model,
        year: vehicleData.year,
        licensePlate: vehicleData.plate || '',
        color: vehicleData.color,
        purchaseOdometer: vehicleData.purchaseOdometer,
        photoUrl: vehicleData.photoUrl,
        logoKey: vehicleData.logoKey,
      };
      
      const response = await apiClient.createVehicle(backendData);
      
      if (response.data) {
        setVehicles(prev => [...prev, response.data]);
        return response.data;
      }
    } catch (err) {
      console.error('Erro ao adicionar veículo:', err);
      throw err;
    }
  };

  const updateVehicle = async (id: string, vehicleData: Partial<Vehicle>) => {
    try {
      // Convert plate to licensePlate for backend compatibility
      const backendData = { ...vehicleData };
      if (vehicleData.plate) {
        (backendData as any).licensePlate = vehicleData.plate;
        delete (backendData as any).plate;
      }
      
      const response = await apiClient.updateVehicle(id, backendData);
      
      if (response.data) {
        setVehicles(prev => 
          prev.map(vehicle => 
            vehicle.id === id ? { ...vehicle, ...response.data } : vehicle
          )
        );
        return response.data;
      }
    } catch (err) {
      console.error('Erro ao atualizar veículo:', err);
      throw err;
    }
  };

  const deleteVehicle = async (id: string) => {
    try {
      await apiClient.deleteVehicle(id);
      setVehicles(prev => prev.filter(vehicle => vehicle.id !== id));
    } catch (err) {
      console.error('Erro ao excluir veículo:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [session?.user?.id]);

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