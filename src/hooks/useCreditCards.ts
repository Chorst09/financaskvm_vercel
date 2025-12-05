import { useState, useEffect, useCallback } from 'react';
import {
  getCreditCards,
  createCreditCard,
  CreditCard,
} from '@/lib/api-client';

export function useCreditCards() {
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCards = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getCreditCards();

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setCards(result.data);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const addCard = useCallback(
    async (cardData: {
      bankName: string;
      cardFlag: string;
      dueDateDay: number;
      creditLimit?: number;
      logoKey?: string;
      photoUrl?: string;
    }) => {
      const result = await createCreditCard(
        cardData.bankName,
        cardData.cardFlag,
        cardData.creditLimit || 0,
        cardData.dueDateDay,
        cardData.dueDateDay, // closingDay - usando o mesmo dia por enquanto
        cardData.logoKey,
        cardData.photoUrl
      );

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.data) {
        setCards((prev) => [...prev, result.data!]);
      }

      return true;
    },
    []
  );

  return {
    cards,
    loading,
    error,
    addCard,
    refetch: fetchCards,
  };
}
