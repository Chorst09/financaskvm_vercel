import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Supplier } from '@prisma/client';

export interface SupplierFormDataDB {
  name: string;
  contact?: string;
  phone?: string;
  email?: string;
  address?: string;
  category?: string;
  notes?: string;
}

export function useSuppliersDB() {
  const { data: session } = useSession();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSuppliers = useCallback(async () => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch('/api/suppliers');
      
      if (!response.ok) {
        throw new Error('Erro ao carregar fornecedores');
      }

      const data = await response.json();
      setSuppliers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const addSupplier = useCallback(async (data: SupplierFormDataDB) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch('/api/suppliers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar fornecedor');
      }

      const newSupplier = await response.json();
      setSuppliers(prev => [newSupplier, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const updateSupplier = useCallback(async (id: string, data: Partial<SupplierFormDataDB>) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/suppliers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar fornecedor');
      }

      const updatedSupplier = await response.json();
      setSuppliers(prev => 
        prev.map(supplier => 
          supplier.id === id ? updatedSupplier : supplier
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const deleteSupplier = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/suppliers/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar fornecedor');
      }

      setSuppliers(prev => prev.filter(supplier => supplier.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const getSupplierById = useCallback((supplierId: string): Supplier | undefined => {
    return suppliers.find(supplier => supplier.id === supplierId);
  }, [suppliers]);

  return {
    suppliers,
    loading,
    error,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    getSupplierById,
    refetch: fetchSuppliers,
  };
}