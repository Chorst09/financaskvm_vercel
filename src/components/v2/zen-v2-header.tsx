"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Bell, Calendar, ChevronDown, Menu } from 'lucide-react';
import { format, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ZenV2HeaderProps {
  currentDate?: Date;
  onDateChange?: (newDate: Date) => void;
  onSearch?: (term: string) => void;
  onMenuToggle?: () => void;
  userImage?: string;
  userName?: string;
}

export function ZenV2Header({
  currentDate = new Date(2026, 10, 18), // Novembro de 2026 como no print
  onDateChange,
  onSearch,
  onMenuToggle,
  userImage,
  userName,
}: ZenV2HeaderProps) {
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);

  const resolvedUserName = userName || session?.user?.name || "Carlos Horst";
  const resolvedUserImage = userImage || session?.user?.image || "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=100&h=100&fit=crop&crop=face";

  const formattedMonth = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
  const displayMonth = formattedMonth.charAt(0).toUpperCase() + formattedMonth.slice(1);

  return (
    <div className="w-full flex items-center justify-between gap-3 py-1.5 z-20">
      {/* Lado Esquerdo: Botão Menu Hamburger [ ☰ ] + Barra de Pesquisa */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={() => {
            if (onMenuToggle) {
              onMenuToggle();
            } else {
              window.dispatchEvent(new CustomEvent('toggle-sidebar'));
            }
          }}
          className="h-10 w-10 shrink-0 rounded-2xl bg-slate-900/70 hover:bg-slate-800/90 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-200 shadow-md backdrop-blur-md"
          title="Alternar Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Barra de Pesquisa Estilizada */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onSearch?.(e.target.value);
            }}
            placeholder="Pesquisar lançamentos, categorias..."
            className="w-full h-10 pl-10 pr-4 bg-slate-900/60 hover:bg-slate-900/80 focus:bg-slate-900/90 text-xs text-white placeholder-slate-400 rounded-2xl border border-white/10 focus:border-emerald-500/60 focus:outline-none transition-all shadow-inner backdrop-blur-md"
          />
        </div>
      </div>

      {/* Ações da Direita: Seletor de Mês, Notificações com Badge "2" e Avatar da Família */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Seletor de Data: "Novembro de 2026" */}
        <div className="relative">
          <button
            onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
            className="h-10 px-4 rounded-2xl bg-slate-900/70 hover:bg-slate-800/90 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-2 transition backdrop-blur-md shadow-md"
          >
            <Calendar className="h-3.5 w-3.5 text-slate-300" />
            <span className="hidden sm:inline">{displayMonth}</span>
            <span className="sm:hidden">{format(currentDate, "MMM/yy", { locale: ptBR })}</span>
            <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${dateDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dateDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-[#091117] border border-white/15 rounded-2xl p-1.5 shadow-2xl z-50 backdrop-blur-xl">
              <button
                onClick={() => {
                  onDateChange?.(subMonths(currentDate, 1));
                  setDateDropdownOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                ◀ Mês Anterior
              </button>
              <button
                onClick={() => {
                  onDateChange?.(new Date(2026, 10, 18));
                  setDateDropdownOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-emerald-400 hover:bg-slate-800 transition"
              >
                📍 Novembro de 2026 (Atual)
              </button>
              <button
                onClick={() => {
                  onDateChange?.(addMonths(currentDate, 1));
                  setDateDropdownOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                Mês Seguinte ▶
              </button>
            </div>
          )}
        </div>

        {/* Notificações com Badge Vermelho "2" */}
        <button
          className="relative h-10 w-10 rounded-2xl bg-slate-900/70 hover:bg-slate-800/90 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition backdrop-blur-md shadow-md"
          title="Notificações e Avisos"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.9)]">
            2
          </span>
        </button>

        {/* Avatar Circular do Usuário Conectado com Anel Dourado */}
        <div className="relative group cursor-pointer" title={`Perfil de ${resolvedUserName}`}>
          <div className="h-10 w-10 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-rose-400 to-indigo-500 shadow-lg">
            <img
              src={resolvedUserImage}
              alt={resolvedUserName}
              className="h-full w-full rounded-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face';
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
