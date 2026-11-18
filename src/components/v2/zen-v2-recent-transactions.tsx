"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, ShoppingCart, Fuel, Home, ArrowUp, Zap } from 'lucide-react';

export interface RecentTxItem {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: 'income' | 'expense';
  iconType: 'salary' | 'supermarket' | 'gas' | 'rent' | 'general';
}

interface ZenV2RecentTransactionsProps {
  transactions?: RecentTxItem[];
}

const DEFAULT_TRANSACTIONS: RecentTxItem[] = [
  {
    id: 'tx-1',
    title: 'Salário',
    subtitle: 'Hoje · Conta Corrente',
    amount: 3850.00,
    type: 'income',
    iconType: 'salary',
  },
  {
    id: 'tx-2',
    title: 'Supermercado',
    subtitle: 'Ontem · Cartão',
    amount: 428.70,
    type: 'expense',
    iconType: 'supermarket',
  },
  {
    id: 'tx-3',
    title: 'Posto de Combustível',
    subtitle: 'Ontem · Cartão',
    amount: 320.00,
    type: 'expense',
    iconType: 'gas',
  },
  {
    id: 'tx-4',
    title: 'Aluguel',
    subtitle: '15/11 · Conta Corrente',
    amount: 1800.00,
    type: 'expense',
    iconType: 'rent',
  },
];

export function ZenV2RecentTransactions({
  transactions = DEFAULT_TRANSACTIONS,
}: ZenV2RecentTransactionsProps) {
  const formatBRL = (val: number) => {
    return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-[#08121A]/90 border border-emerald-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl flex flex-col justify-between">
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
            <Zap className="h-4 w-4" />
          </div>
          <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
            Últimos Lançamentos
          </h3>
        </div>

        <Link
          href="/transactions"
          className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition group"
        >
          <span>Ver todos</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Lista de Transações */}
      <div className="relative z-10 space-y-3 pt-3">
        {transactions.map((tx) => {
          const isIncome = tx.type === 'income';

          return (
            <div key={tx.id} className="flex items-center justify-between gap-3 group">
              <div className="flex items-center gap-3 min-w-0">
                {/* Ícone Estilizado da Categoria */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition shadow-sm ${
                    tx.iconType === 'salary'
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      : tx.iconType === 'supermarket'
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                      : tx.iconType === 'gas'
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                      : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                  }`}
                >
                  {tx.iconType === 'salary' && <ArrowUp className="h-4 w-4" />}
                  {tx.iconType === 'supermarket' && <ShoppingCart className="h-4 w-4" />}
                  {tx.iconType === 'gas' && <Fuel className="h-4 w-4" />}
                  {tx.iconType === 'rent' && <Home className="h-4 w-4" />}
                  {tx.iconType === 'general' && <ArrowUpRight className="h-4 w-4" />}
                </div>

                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate group-hover:text-emerald-300 transition">
                    {tx.title}
                  </span>
                  <span className="text-[10px] text-slate-400 block truncate">
                    {tx.subtitle}
                  </span>
                </div>
              </div>

              {/* Valor Formatado (+ R$ ou - R$) */}
              <div className="text-right shrink-0">
                <span
                  className={`text-xs font-mono font-black ${
                    isIncome
                      ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                      : 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]'
                  }`}
                >
                  {isIncome ? `+ R$ ${formatBRL(tx.amount)}` : `- R$ ${formatBRL(tx.amount)}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
