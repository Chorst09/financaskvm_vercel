"use client";

import React, { useState } from 'react';
import { Search, Bell, Calendar, ChevronDown, Sparkles } from 'lucide-react';
import { format, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ZenV2HeaderProps {
  currentDate?: Date;
  onDateChange?: (newDate: Date) => void;
  onSearch?: (term: string) => void;
  userImage?: string;
  userName?: string;
}

export function ZenV2Header({
  currentDate = new Date(2026, 10, 18), // Novembro de 2026 como no print
  onDateChange,
  onSearch,
  userImage,
  userName = "Família",
}: ZenV2HeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);

  const formattedMonth = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
  // Capitaliza a primeira letra: "Novembro de 2026"
  const displayMonth = formattedMonth.charAt(0).toUpperCase() + formattedMonth.slice(1);

  return (
    <div className="w-full flex items-center justify-between gap-3 py-2 z-20">
      {/* Barra de Pesquisa Estilizada (Ctrl + K) */}
      <div className="relative flex-1 max-w-md">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onSearch?.(e.target.value);
            }}
            placeholder="Pesquisar lançamentos, categorias..."
            className="w-full h-10 pl-10 pr-20 bg-slate-900/60 hover:bg-slate-900/80 focus:bg-slate-900/90 text-xs text-white placeholder-slate-400 rounded-xl border border-slate-700/60 focus:border-emerald-500/60 focus:outline-none transition-all shadow-inner backdrop-blur-md"
          />
          <div className="absolute right-2.5 flex items-center pointer-events-none">
            <kbd className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-slate-800/80 text-slate-300 rounded border border-slate-700/80 shadow-sm">
              Ctrl + K
            </kbd>
          </div>
        </div>
      </div>

      {/* Ações da Direita: Notificações, Seletor de Mês e Avatar */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Notificações com Badge Vermelho (3) */}
        <button
          className="relative h-10 w-10 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-700/60 text-slate-300 hover:text-white flex items-center justify-center transition backdrop-blur-md shadow-sm"
          title="Notificações e Avisos"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.8)]">
            3
          </span>
        </button>

        {/* Seletor de Data: "Novembro de 2026" */}
        <div className="relative">
          <button
            onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
            className="h-10 px-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-700/60 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-2 transition backdrop-blur-md shadow-sm"
          >
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{displayMonth}</span>
            <span className="sm:hidden">{format(currentDate, "MMM/yy", { locale: ptBR })}</span>
            <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${dateDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dateDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-900/95 border border-slate-700/80 rounded-xl p-1.5 shadow-2xl z-50 backdrop-blur-xl">
              <button
                onClick={() => {
                  onDateChange?.(subMonths(currentDate, 1));
                  setDateDropdownOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                ◀ Mês Anterior
              </button>
              <button
                onClick={() => {
                  onDateChange?.(new Date(2026, 10, 18));
                  setDateDropdownOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 hover:bg-slate-800 transition"
              >
                📍 Novembro de 2026 (Atual)
              </button>
              <button
                onClick={() => {
                  onDateChange?.(addMonths(currentDate, 1));
                  setDateDropdownOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                ▶ Próximo Mês
              </button>
            </div>
          )}
        </div>

        {/* Avatar da Família */}
        <div className="relative w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-emerald-500 via-cyan-400 to-indigo-500 shadow-[0_0_12px_rgba(16,185,129,0.35)] shrink-0">
          <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 flex items-center justify-center">
            {userImage ? (
              <img src={userImage} alt={userName} className="w-full h-full object-cover" />
            ) : (
              <img
                src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=120&h=120&fit=crop"
                alt="Família"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
