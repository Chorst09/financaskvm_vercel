import { useState, useEffect, useCallback } from 'react';
import {
  getCreditCards,
  createCreditCard,
  updateCreditCard as apiUpdateCreditCard,
  deleteCreditCard as apiDeleteCreditCard,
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

  useEffect(() => {
    const handleTransactionsUpdated = () => {
      fetchCards();
    };

    window.addEventListener('transactionsUpdated', handleTransactionsUpdated);
    window.addEventListener('forecastsUpdated', handleTransactionsUpdated);

    return () => {
      window.removeEventListener('transactionsUpdated', handleTransactionsUpdated);
      window.removeEventListener('forecastsUpdated', handleTransactionsUpdated);
    };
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
        const detailsText =
          typeof result.details === 'string' ? result.details : '';
        const isPayloadTooLarge =
          result.error.includes('(413)') ||
          detailsText.includes('Request Entity Too Large');

        setError(
          isPayloadTooLarge
            ? 'Imagem do cartão muito grande. Use uma imagem menor.'
            : result.error
        );
        return false;
      }

      if (result.data) {
        setCards((prev) => [...prev, result.data!]);
      }

      return true;
    },
    []
  );

  const updateCard = useCallback(
    async (id: string, cardData: Partial<{
      bankName: string;
      cardFlag: string;
      dueDateDay: number;
      creditLimit?: number;
      logoKey?: string;
      photoUrl?: string;
    }>) => {
      // Validar ID antes de enviar
      if (!id || typeof id !== 'string' || id.trim().length < 20) {
        setError('ID do cartão inválido');
        return false;
      }

      const result = await apiUpdateCreditCard(id, {
        name: cardData.bankName,
        cardNumber: cardData.cardFlag,
        limit: cardData.creditLimit,
        dueDay: cardData.dueDateDay,
        closingDay: cardData.dueDateDay,
        logoKey: cardData.logoKey,
        photoUrl: cardData.photoUrl,
      });

      if (result.error) {
        const detailsText =
          typeof result.details === 'string' ? result.details : '';
        const isPayloadTooLarge =
          result.error.includes('(413)') ||
          detailsText.includes('Request Entity Too Large');

        setError(
          isPayloadTooLarge
            ? 'Imagem do cartão muito grande. Use uma imagem menor.'
            : result.error
        );
        return false;
      }

      if (result.data) {
        setCards((prev) =>
          prev.map((card) => (card.id === id ? result.data! : card))
        );
      }

      return true;
    },
    []
  );

  const deleteCard = useCallback(async (id: string) => {
    // Validar ID antes de enviar
    if (!id || typeof id !== 'string' || id.trim().length < 20) {
      setError('ID do cartão inválido');
      return false;
    }

    const result = await apiDeleteCreditCard(id);

    if (result.error) {
      setError(result.error);
      return false;
    }

    setCards((prev) => prev.filter((card) => card.id !== id));
    return true;
  }, []);

  const getCreditCardById = useCallback(
    (id: string) => {
      return cards.find((card) => card.id === id);
    },
    [cards]
  );

  return {
    cards,
    loading,
    error,
    addCard,
    updateCard,
    deleteCard,
    getCreditCardById,
    refetch: fetchCards,
  };
}
