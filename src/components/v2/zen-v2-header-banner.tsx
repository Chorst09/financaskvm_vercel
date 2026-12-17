"use client";

import React, { useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Bell, Calendar, ChevronDown, Menu } from 'lucide-react';
import { format, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { HEADER_BANNER_BASE64 } from './header-banner-image';
import './zen-v2-header-banner-fx.css';

interface ZenV2HeaderBannerProps {
  currentDate?: Date;
  onDateChange?: (newDate: Date) => void;
  onSearch?: (term: string) => void;
  onMenuToggle?: () => void;
  userName?: string;
  greetingName?: string;
}

export function ZenV2HeaderBanner({
  currentDate = new Date(2026, 10, 18),
  onDateChange,
  onSearch,
  onMenuToggle,
  userName,
  greetingName,
}: ZenV2HeaderBannerProps) {
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);

  // Identificação do Usuário Conectado
  const resolvedName = greetingName || userName || session?.user?.name || "Carlos Horst";
  const firstName = resolvedName.trim().split(' ')[0] || "Carlos";
  const firstLetter = firstName.charAt(0);
  const restOfName = firstName.slice(1);

  const formattedMonth = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
  const displayMonth = formattedMonth.charAt(0).toUpperCase() + formattedMonth.slice(1);

  // Luz que acompanha o ponteiro (só em dispositivos com mouse; ver CSS).
  const fxRef = useRef<HTMLDivElement>(null);
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = fxRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--zb-x', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty('--zb-y', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };

  return (
    <div
      ref={fxRef}
      onPointerMove={handlePointerMove}
      className="zb-fx relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.6)] bg-[#04080D]"
    >
      {/* Imagem Panorâmica Real de Alta Resolução do Cabeçalho (Pôr do Sol, Família e Caligrafia) */}
      <div className="relative w-full h-[150px] sm:h-[160px] lg:h-[170px] select-none">
        <img
          src={HEADER_BANNER_BASE64}
          alt="Cabeçalho Página Principal Finanças Zen"
          className="w-full h-full object-cover object-center pointer-events-none"
        />

        {/* Efeitos sobre a foto (não movem a imagem): brilho do pôr do sol,
            luz que segue o mouse e um reflexo que passa uma vez pela frase.
            Mesmo enquadramento da imagem (1024x151, cover, centro). */}
        <svg
          aria-hidden="true"
          className="zb-fx__layer absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1024 151"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="zb-sun" cx="710" cy="122" r="150" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.85" />
              <stop offset="0.35" stopColor="#ff9a4a" stopOpacity="0.38" />
              <stop offset="1" stopColor="#ff7a2a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="zb-shine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff6dd" stopOpacity="0.8" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="zb-phrase">
              <rect x="850" y="62" width="170" height="86" rx="8" />
            </clipPath>
          </defs>
          <ellipse className="zb-fx__sun" cx="710" cy="122" rx="150" ry="95" fill="url(#zb-sun)" />
          <g clipPath="url(#zb-phrase)">
            <rect className="zb-fx__shine" x="790" y="40" width="46" height="130" fill="url(#zb-shine)" />
          </g>
        </svg>
        <div aria-hidden="true" className="zb-fx__pointer absolute inset-0 pointer-events-none" />

        {/* Camada Interativa Sobreposta: Botões e Inputs Funcionais */}
        <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-4 lg:p-4 z-10">
          {/* Linha Superior: Botão Hamburger, Busca, Mês, Notificações e Avatar */}
          <div className="flex items-center justify-between gap-3 w-full">
            {/* Lado Esquerdo: Botão Hamburger + Campo de Busca Interativo */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-1 max-w-xl">
              <button
                onClick={() => {
                  if (onMenuToggle) {
                    onMenuToggle();
                  } else {
                    window.dispatchEvent(new CustomEvent('toggle-sidebar'));
                  }
                }}
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-2xl bg-slate-950/40 hover:bg-slate-900/80 border border-white/10 text-slate-200 hover:text-white flex items-center justify-center transition-all backdrop-blur-sm cursor-pointer shadow-sm shrink-0"
                title="Alternar Menu Lateral"
                aria-label="Alternar Menu Lateral"
              >
                <Menu className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </button>

              {/* Barra de Pesquisa */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    onSearch?.(e.target.value);
                  }}
                  placeholder="Pesquisar lançamentos, categorias..."
                  className="w-full h-9 sm:h-10 pl-10 pr-4 bg-slate-950/40 hover:bg-slate-900/60 focus:bg-slate-950/80 text-xs text-white placeholder-slate-300 rounded-2xl border border-white/10 focus:border-emerald-400 focus:outline-none transition-all shadow-inner backdrop-blur-sm"
                />
              </div>
            </div>

            {/* Lado Direito: Seletor de Mês, Notificações e Avatar */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Seletor de Data */}
              <div className="relative">
                <button
                  onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-2xl bg-slate-950/40 hover:bg-slate-900/80 border border-white/10 text-xs font-semibold text-slate-100 hover:text-white flex items-center gap-2 transition backdrop-blur-sm cursor-pointer shadow-sm"
                  title="Alterar Mês"
                >
                  <Calendar className="h-3.5 w-3.5 text-slate-200" />
                  <span className="hidden sm:inline">{displayMonth}</span>
                  <span className="sm:hidden">{format(currentDate, "MMM/yy", { locale: ptBR })}</span>
                  <ChevronDown className={`h-3 w-3 text-slate-300 transition-transform ${dateDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dateDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#091117] border border-white/20 rounded-2xl p-1.5 shadow-2xl z-50 backdrop-blur-xl">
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

              {/* Botão Notificações com Badge "2" */}
              <button
                className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-2xl bg-slate-950/40 hover:bg-slate-900/80 border border-white/10 text-slate-200 hover:text-white flex items-center justify-center transition backdrop-blur-sm cursor-pointer shadow-sm"
                title="2 Notificações Pendentes"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.9)]">
                  2
                </span>
              </button>

              {/* Avatar do Usuário Conectado */}
              <div 
                className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-rose-400 to-indigo-500 shadow-lg cursor-pointer hover:scale-105 transition-transform"
                title={`Perfil de ${resolvedName}`}
                onClick={() => window.location.href = '/profile'}
              >
                <img
                  src={session?.user?.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face"}
                  alt={resolvedName}
                  className="h-full w-full rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face';
                  }}
                />
              </div>
            </div>
          </div>

          {/* Linha Inferior: Saudação Dinâmica com o Nome do Usuário Conectado */}
          <div className="pl-1 sm:pl-2 pb-0.5 sm:pb-1 max-w-lg select-none">
            <h1 className="text-xl sm:text-2xl lg:text-[28px] font-black tracking-tight text-white flex items-center gap-1.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              <span>Olá,</span>
              <span>
                <span className="text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.8)] font-extrabold">{firstLetter}</span>
                {restOfName}!
              </span>
              <span className="inline-block animate-wiggle">👋</span>
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-[13px] text-slate-300 font-medium drop-shadow-md">
              Que tal conferir como estão suas finanças hoje?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
