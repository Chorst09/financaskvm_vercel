import { useState, useEffect, useCallback } from 'react';
import { getCategories, createCategory, Category } from '@/lib/api-client';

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
    async (name: string, categoryType: 'income' | 'expense', color?: string) => {
      const result = await createCategory(name, categoryType, color);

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

  return {
    categories,
    loading,
    error,
    addCategory,
    refetch: fetchCategories,
  };
}
