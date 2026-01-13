import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Material } from '@prisma/client';

export interface MaterialFormDataDB {
  name: string;
  category?: string;
  unit?: string;
  unitPrice?: number;
  supplier?: string;
  description?: string;
}

export function useMaterialsDB() {
  const { data: session } = useSession();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMaterials = useCallback(async () => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch('/api/materials');
      
      if (!response.ok) {
        throw new Error('Erro ao carregar materiais');
      }

      const data = await response.json();
      setMaterials(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const addMaterial = useCallback(async (data: MaterialFormDataDB) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch('/api/materials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar material');
      }

      const newMaterial = await response.json();
      setMaterials(prev => [newMaterial, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const updateMaterial = useCallback(async (id: string, data: Partial<MaterialFormDataDB>) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/materials/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar material');
      }

      const updatedMaterial = await response.json();
      setMaterials(prev => 
        prev.map(material => 
          material.id === id ? updatedMaterial : material
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const deleteMaterial = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/materials/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar material');
      }

      setMaterials(prev => prev.filter(material => material.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const getMaterialById = useCallback((materialId: string): Material | undefined => {
    return materials.find(material => material.id === materialId);
  }, [materials]);

  return {
    materials,
    loading,
    error,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    getMaterialById,
    refetch: fetchMaterials,
  };
}