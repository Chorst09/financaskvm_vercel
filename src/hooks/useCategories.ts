import { useState, useEffect, useCallback } from 'react';
import { getCategories, createCategory, updateCategory as apiUpdateCategory, deleteCategory as apiDeleteCategory, Category } from '@/lib/api-client';

export function useCategories(type?: 'income' | 'expense') {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getCategories(type);

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setCategories(result.data);
    }

    setLoading(false);
  }, [type]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const addCategory = useCallback(
    async (name: string, categoryType: 'income' | 'expense', color?: string, icon?: string) => {
      const result = await createCategory(name, categoryType, color, icon);

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.data) {
        setCategories((prev) => [...prev, result.data!]);
      }

      return true;
    },
    []
  );

  const updateCategory = useCallback(
    async (id: string, data: { name?: string; type?: 'income' | 'expense'; color?: string; icon?: string }) => {
      const result = await apiUpdateCategory(id, data);

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.data) {
        setCategories((prev) => 
          prev.map((cat) => (cat.id === id ? result.data! : cat))
        );
      }

      return true;
    },
    []
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const result = await apiDeleteCategory(id);

      if (result.error) {
        setError(result.error);
        return false;
      }

      setCategories((prev) => prev.filter((cat) => cat.id !== id));
      return true;
    },
    []
  );

  return {
    categories,
    customCategories: categories, // Alias para compatibilidade
    loading,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch: fetchCategories,
  };
}
