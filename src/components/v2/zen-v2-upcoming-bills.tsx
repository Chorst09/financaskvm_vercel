"use client";

import React from 'react';
import Link from 'next/link';
import { Calendar, ArrowRight } from 'lucide-react';

export interface UpcomingBillItem {
  id: string;
  day: string;
  month: string;
  title: string;
  amount: number;
  badgeColor: 'emerald' | 'cyan' | 'blue' | 'rose';
  /** Texto curto de prazo, ex.: "Vencida", "Hoje", "em 3 dias". */
  hint?: string;
}

interface ZenV2UpcomingBillsProps {
  bills: UpcomingBillItem[];
}

export function ZenV2UpcomingBills({
  bills,
}: ZenV2UpcomingBillsProps) {
  const formatBRL = (val: number) => {
    return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-[#08121A]/90 border border-emerald-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl flex flex-col justify-between">
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
            <Calendar className="h-4 w-4" />
          </div>
          <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
            Próximos Compromissos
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

      {/* Lista de Contas Futuras */}
      <div className="relative z-10 space-y-3 pt-3">
        {bills.length === 0 && (
          <p className="py-8 text-center text-xs font-semibold text-slate-300">
            Nenhuma conta pendente nos próximos 30 dias. 🎉
          </p>
        )}
        {bills.map((bill) => {
          const badgeClass =
            bill.badgeColor === 'emerald'
              ? 'bg-gradient-to-br from-emerald-500 to-green-600 text-slate-950 shadow-[0_0_10px_rgba(52,211,153,0.5)]'
              : bill.badgeColor === 'rose'
              ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-[0_0_10px_rgba(244,63,94,0.6)]'
              : bill.badgeColor === 'cyan'
              ? 'bg-gradient-to-br from-cyan-400 to-blue-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
              : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_0_10px_rgba(59,130,246,0.5)]';

          return (
            <div key={bill.id} className="flex items-center justify-between gap-3 group">
              <div className="flex items-center gap-3 min-w-0">
                {/* Badge com Dia e Mês */}
                <div
                  className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 font-black leading-none ${badgeClass}`}
                >
                  <span className="text-xs font-black">{bill.day}</span>
                  <span className="text-[8px] font-bold tracking-wider uppercase mt-0.5 opacity-90">
                    {bill.month}
                  </span>
                </div>

                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate group-hover:text-emerald-300 transition">
                    {bill.title}
                  </span>
                  {bill.hint && (
                    <span className={`text-[10px] block ${bill.badgeColor === 'rose' ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                      {bill.hint}
                    </span>
                  )}
                </div>
              </div>

              {/* Valor */}
              <div className="text-right shrink-0">
                <span className="text-xs font-mono font-bold text-slate-200">
                  R$ {formatBRL(bill.amount)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
