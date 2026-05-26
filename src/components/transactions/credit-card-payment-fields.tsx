"use client";

import * as React from 'react';
import { UseFormReturn } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import type { BankAccount, CreditCard } from '@/lib/types';

const NO_CARD_SELECTED_VALUE = "NO_CARD_SELECTED";
const NO_BANK_ACCOUNT_SELECTED_VALUE = "NO_BANK_ACCOUNT_SELECTED";

interface CreditCardPaymentFieldsProps {
  form: UseFormReturn<any>;
}

export function CreditCardPaymentFields({ form }: CreditCardPaymentFieldsProps) {
  const { cards: creditCards, getCreditCardById } = useCreditCards();
  const { bankAccounts } = useBankAccounts();
  
  const [selectedBankAccount, setSelectedBankAccount] = React.useState<string>(NO_BANK_ACCOUNT_SELECTED_VALUE);
  const [selectedCreditCard, setSelectedCreditCard] = React.useState<string>(NO_CARD_SELECTED_VALUE);

  return (
    <div className="space-y-4">
      {/* Campo de Conta Bancária */}
      <div className="space-y-2">
        <label className="text-sm font-medium leading-none">
          Conta que Paga a Fatura (Obrigatório)
        </label>
        <Select 
          value={selectedBankAccount}
          onValueChange={(value) => {
            console.log('🏦 Conta selecionada:', value);
            setSelectedBankAccount(value);
            form.setValue('bankAccountId', value === NO_BANK_ACCOUNT_SELECTED_VALUE ? undefined : value);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecione a conta que paga a fatura" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_BANK_ACCOUNT_SELECTED_VALUE}>Nenhuma</SelectItem>
            {bankAccounts && Array.isArray(bankAccounts) && bankAccounts.map((account: BankAccount) => {
              const accountName = account.bankName || 'Conta sem nome';
              const accountType = account.accountType || 'corrente';
              return (
                <SelectItem key={account.id} value={account.id}>
                  {accountName} ({accountType})
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {/* Campo de Cartão de Crédito */}
      <div className="space-y-2">
        <label className="text-sm font-medium leading-none">
          Cartão que Está Sendo Pago (Obrigatório)
        </label>
        <Select 
          value={selectedCreditCard}
          onValueChange={(value) => {
            console.log('💳 Cartão selecionado:', value);
            setSelectedCreditCard(value);
            form.setValue('creditCardId', value === NO_CARD_SELECTED_VALUE ? undefined : value);
            
            if (value && value !== NO_CARD_SELECTED_VALUE) {
              const card = getCreditCardById(value);
              if (card) {
                form.setValue('cardBrand', card.cardNumber || card.cardFlag || '');
              }
            }
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecione o cartão que está sendo pago" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_CARD_SELECTED_VALUE}>Nenhum</SelectItem>
            {creditCards && Array.isArray(creditCards) && creditCards.map((card: CreditCard) => {
              const cardName = card.bankName || 'Cartão sem nome';
              const cardFlag = card.cardFlag || 'Bandeira desconhecida';
              return (
                <SelectItem key={card.id} value={card.id}>
                  {cardName} ({cardFlag})
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
// @ts-nocheck
