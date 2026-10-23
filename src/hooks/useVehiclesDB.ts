"use client";

import { useState, useEffect, useCallback } from 'react';
import {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  Vehicle,
} from '@/lib/api-client';

export interface VehicleFormData {
  name: string;
  brand: string;
  model: string;
  year: number;
  plate?: string; // This will be mapped to licensePlate
  color?: string;
  purchaseOdometer?: number;
  photoUrl?: string;
  logoKey?: string;
}

export function useVehiclesDB() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicles = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);

    const result = await getVehicles();

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setVehicles(result.data);
    }

    if (!silent) setLoading(false);
  }, []);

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

  const addVehicle = useCallback(async (vehicleData: VehicleFormData) => {
    try {
      const result = await createVehicle(
        vehicleData.name,
        vehicleData.brand,
        vehicleData.model,
        vehicleData.year,
        vehicleData.plate || '', // Map plate to licensePlate
        vehicleData.plate,
        vehicleData.color,
        vehicleData.purchaseOdometer,
        vehicleData.photoUrl,
        vehicleData.logoKey
      );

      if (result.error) {
        setError(result.error);
      } else {
        window.dispatchEvent(new CustomEvent('vehiclesUpdated'));
      }
    } catch (error) {
      console.error('Erro ao adicionar veículo:', error);
      setError('Erro ao adicionar veículo');
    }
  }, []);

  const updateVehicleData = useCallback(async (updatedVehicleData: Vehicle) => {
    try {
      const result = await updateVehicle(updatedVehicleData.id, {
        name: updatedVehicleData.name,
        brand: updatedVehicleData.brand,
        model: updatedVehicleData.model,
        year: updatedVehicleData.year,
        licensePlate: updatedVehicleData.licensePlate || updatedVehicleData.plate || '',
        plate: updatedVehicleData.plate,
        color: updatedVehicleData.color,
        purchaseOdometer: updatedVehicleData.purchaseOdometer,
        photoUrl: updatedVehicleData.photoUrl,
        logoKey: updatedVehicleData.logoKey,
      });

      if (result.error) {
        setError(result.error);
      } else {
        window.dispatchEvent(new CustomEvent('vehiclesUpdated'));
      }
    } catch (error) {
      console.error('Erro ao atualizar veículo:', error);
      setError('Erro ao atualizar veículo');
    }
  }, []);

  const deleteVehicleData = useCallback(async (vehicleId: string) => {
    try {
      const result = await deleteVehicle(vehicleId);

      if (result.error) {
        setError(result.error);
      } else {
        window.dispatchEvent(new CustomEvent('vehiclesUpdated'));
      }
    } catch (error) {
      console.error('Erro ao excluir veículo:', error);
      setError('Erro ao excluir veículo');
    }
  }, []);

  const getVehicleById = useCallback((vehicleId: string): Vehicle | undefined => {
    return vehicles.find(vehicle => vehicle.id === vehicleId);
  }, [vehicles]);

  return {
    vehicles,
    loading,
    error,
    addVehicle,
    updateVehicle: updateVehicleData,
    deleteVehicle: deleteVehicleData,
    getVehicleById,
    refetch: fetchVehicles,
  };
}
