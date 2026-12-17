"use client";

import React, { useEffect, useRef } from 'react';
import { countUpElement, parseNumberPattern } from '@/lib/count-up';
import { Wallet, ArrowDownToLine, ArrowUp, BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ZenV2KpiCardItem {
  title: string;
  value: string | number;
  delta?: string;
  badge?: string;
  isPositiveDelta?: boolean;
  badgePositive?: boolean;
  description?: string;
  foot?: string;
  footNote?: string;
  icon?: any;
  variant?: 'emerald' | 'cyan' | 'rose' | 'purple' | 'amber';
  color?: 'emerald' | 'cyan' | 'rose' | 'purple' | 'amber';
}

interface ZenV2KpiCardsProps {
  cards?: ZenV2KpiCardItem[];
  saldoTotal?: number;
  saldoDelta?: string;
  receitasMes?: number;
  receitasDelta?: string;
  despesasMes?: number;
  despesasDelta?: string;
  patrimonioTotal?: number;
  patrimonioDelta?: string;
  className?: string;
}

const variantStyles = {
  emerald: {
    container: 'bg-gradient-to-br from-[#062419]/90 via-[#071912]/80 to-[#040E0A]/90 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.22)] hover:border-emerald-400/60',
    glow: 'bg-emerald-500/20 group-hover:bg-emerald-400/30',
    iconBg: 'bg-gradient-to-br from-emerald-400 to-green-600 text-slate-950 shadow-[0_0_15px_rgba(52,211,153,0.6)]',
    deltaText: 'text-emerald-400',
    waveGradientId: 'sparklineGreen',
    wavePath: 'M0 40 Q 30 45, 60 25 T 110 20 T 140 5',
    waveStop1: '#10B981',
    waveStop2: '#34D399',
    waveStop3: '#6EE7B7',
    waveShadow: 'drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]',
  },
  cyan: {
    container: 'bg-gradient-to-br from-[#061D2E]/90 via-[#071624]/80 to-[#040C14]/90 border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.22)] hover:border-cyan-400/60',
    glow: 'bg-cyan-500/20 group-hover:bg-cyan-400/30',
    iconBg: 'bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.6)]',
    deltaText: 'text-cyan-400',
    waveGradientId: 'sparklineCyan',
    wavePath: 'M0 45 Q 25 35, 55 40 T 100 15 T 140 8',
    waveStop1: '#0284C7',
    waveStop2: '#38BDF8',
    waveStop3: '#7DD3FC',
    waveShadow: 'drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]',
  },
  rose: {
    container: 'bg-gradient-to-br from-[#2D0B14]/90 via-[#21080E]/80 to-[#120407]/90 border-rose-500/40 shadow-[0_0_30px_rgba(244,63,94,0.22)] hover:border-rose-400/60',
    glow: 'bg-rose-500/20 group-hover:bg-rose-400/30',
    iconBg: 'bg-gradient-to-br from-rose-400 to-red-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.6)]',
    deltaText: 'text-rose-400',
    waveGradientId: 'sparklineRose',
    wavePath: 'M0 35 Q 35 48, 70 28 T 115 35 T 140 18',
    waveStop1: '#E11D48',
    waveStop2: '#FB7185',
    waveStop3: '#FDA4AF',
    waveShadow: 'drop-shadow-[0_0_8px_rgba(251,113,133,0.9)]',
  },
  purple: {
    container: 'bg-gradient-to-br from-[#1C0E2D]/90 via-[#150A22]/80 to-[#0C0514]/90 border-purple-500/40 shadow-[0_0_30px_rgba(168,85,247,0.22)] hover:border-purple-400/60',
    glow: 'bg-purple-500/20 group-hover:bg-purple-400/30',
    iconBg: 'bg-gradient-to-br from-purple-400 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.6)]',
    deltaText: 'text-purple-400',
    waveGradientId: 'sparklinePurple',
    wavePath: 'M0 45 Q 40 40, 75 22 T 115 15 T 140 5',
    waveStop1: '#7E22CE',
    waveStop2: '#C084FC',
    waveStop3: '#E9D5FF',
    waveShadow: 'drop-shadow-[0_0_8px_rgba(192,132,252,0.9)]',
  },
  amber: {
    container: 'bg-gradient-to-br from-[#2D1E0B]/90 via-[#211608]/80 to-[#120C04]/90 border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.22)] hover:border-amber-400/60',
    glow: 'bg-amber-500/20 group-hover:bg-amber-400/30',
    iconBg: 'bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.6)]',
    deltaText: 'text-amber-400',
    waveGradientId: 'sparklineAmber',
    wavePath: 'M0 42 Q 35 46, 68 30 T 112 22 T 140 8',
    waveStop1: '#D97706',
    waveStop2: '#FBBF24',
    waveStop3: '#FDE68A',
    waveShadow: 'drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]',
  },
};

export function ZenV2KpiCards({
  cards,
  saldoTotal = 12450.30,
  saldoDelta = "+3,2%",
  receitasMes = 8750.00,
  receitasDelta = "+12,5%",
  despesasMes = 6320.70,
  despesasDelta = "-8,1%",
  patrimonioTotal = 48920.15,
  patrimonioDelta = "+5,7%",
  className,
}: ZenV2KpiCardsProps) {
  const formatBRL = (val: number | string) => {
    if (typeof val === 'string') return val;
    return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const defaultCards: ZenV2KpiCardItem[] = [
    {
      title: 'Saldo Total',
      value: formatBRL(saldoTotal),
      delta: saldoDelta,
      isPositiveDelta: true,
      icon: Wallet,
      variant: 'emerald',
    },
    {
      title: 'Receitas do Mês',
      value: formatBRL(receitasMes),
      delta: receitasDelta,
      isPositiveDelta: true,
      icon: ArrowDownToLine,
      variant: 'cyan',
    },
    {
      title: 'Despesas do Mês',
      value: formatBRL(despesasMes),
      delta: despesasDelta,
      isPositiveDelta: false,
      icon: ArrowUp,
      variant: 'rose',
    },
    {
      title: 'Patrimônio',
      value: formatBRL(patrimonioTotal),
      delta: patrimonioDelta,
      isPositiveDelta: true,
      icon: BarChart3,
      variant: 'purple',
    },
  ];

  const itemsToRender = cards && cards.length > 0 ? cards : defaultCards;

  return (
    <div
      className={cn(
        "w-full grid gap-3.5 sm:gap-4",
        itemsToRender.length === 1 && "grid-cols-1",
        itemsToRender.length === 2 && "grid-cols-1 sm:grid-cols-2",
        itemsToRender.length === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
        itemsToRender.length >= 4 && "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
        className
      )}
    >
      {itemsToRender.map((card, idx) => {
        const variant = card.variant || card.color || (['emerald', 'cyan', 'rose', 'purple', 'amber'][idx % 5] as keyof typeof variantStyles);
        const style = variantStyles[variant] || variantStyles.emerald;
        const IconComponent = card.icon || Wallet;
        const delta = card.delta || card.badge;
        const isPositive = card.isPositiveDelta !== undefined ? card.isPositiveDelta : card.badgePositive;
        const foot = card.foot || card.footNote;

        return (
          <div
            key={`${card.title}-${idx}`}
            className={cn(
              "relative group overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 border backdrop-blur-xl transition-all duration-300 hover:scale-[1.02]",
              style.container
            )}
          >
            {/* Glow de fundo */}
            <div
              className={cn(
                "pointer-events-none absolute -top-12 -left-12 w-32 h-32 rounded-full blur-2xl transition duration-500",
                style.glow
              )}
            />

            <div className="relative z-10 flex items-start gap-3.5">
              {/* Ícone Squircle com Neon Glow */}
              <div
                className={cn(
                  "p-2.5 rounded-2xl font-bold shrink-0 flex items-center justify-center",
                  style.iconBg
                )}
              >
                <IconComponent className="h-6 w-6 stroke-[2.2]" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-slate-300 block truncate">
                  {card.title}
                </span>

                <CountUpValue
                  text={typeof card.value === 'number' ? formatBRL(card.value) : String(card.value)}
                  className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] truncate tabular-nums"
                />

                {/* Subtítulo / Delta / Foot */}
                {(delta || card.description || foot) && (
                  <div className="flex flex-col gap-0.5 mt-1">
                    {delta && (
                      <span className={cn("text-[11px] font-bold flex items-center gap-1", style.deltaText)}>
                        {isPositive !== undefined ? (
                          isPositive ? (
                            <TrendingUp className="h-3 w-3 inline" />
                          ) : (
                            <TrendingDown className="h-3 w-3 inline" />
                          )
                        ) : null}
                        {delta}
                      </span>
                    )}
                    {card.description && (
                      <span className="text-[10.5px] text-slate-400 line-clamp-1">
                        {card.description}
                      </span>
                    )}
                    {foot && (
                      <span className="text-[10px] text-slate-400/90 line-clamp-1 font-medium">
                        {foot}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Onda Neon no Canto Inferior Direito */}
            <div className="absolute right-0 bottom-0 w-36 h-12 pointer-events-none opacity-85">
              <svg viewBox="0 0 140 50" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient
                    id={`${style.waveGradientId}-${idx}`}
                    x1="0"
                    y1="0"
                    x2="140"
                    y2="0"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={style.waveStop1} stopOpacity="0.1" />
                    <stop offset="60%" stopColor={style.waveStop2} stopOpacity="0.8" />
                    <stop offset="100%" stopColor={style.waveStop3} />
                  </linearGradient>
                </defs>
                <path
                  d={style.wavePath}
                  stroke={`url(#${style.waveGradientId}-${idx})`}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                  className={style.waveShadow}
                />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
}
/**
 * Mostra o valor e faz os números "subirem" até ele quando o card aparece ou o
 * valor muda. O texto final é sempre o mesmo de antes; com movimento reduzido
 * não há animação.
 */
function CountUpValue({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef<number>(0);
  useEffect(() => {
    if (!ref.current) return;
    const from = prev.current;
    prev.current = parseNumberPattern(text)?.value ?? 0;
    return countUpElement(ref.current, { duration: 750, from });
  }, [text]);
  return (
    <div ref={ref} className={className}>
      {text}
    </div>
  );
}
