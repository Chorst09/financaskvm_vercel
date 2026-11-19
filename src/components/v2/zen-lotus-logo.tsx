"use client";

import React from 'react';

interface ZenLotusLogoProps {
  className?: string;
  size?: number | 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

export function ZenLotusLogo({
  className = "",
  size = 'md',
  showText = true,
  subtitle = "Sua família no controle",
}: ZenLotusLogoProps) {
  const numericSize =
    typeof size === 'number'
      ? size
      : size === 'sm'
      ? 42
      : size === 'lg'
      ? 80
      : 64; // 'md'

  return (
    <div className={`flex flex-col items-center justify-center text-center select-none ${className}`}>
      {/* Flor de Lótus com Brilho Neon Verde Intenso */}
      <div className="relative flex items-center justify-center mb-1.5 group">
        {/* Glow de fundo neon verde */}
        <div 
          className="absolute -inset-3 rounded-full bg-emerald-500/30 blur-xl group-hover:bg-emerald-400/40 transition-all duration-700 pointer-events-none"
        />
        
        <svg
          width={numericSize}
          height={numericSize * 0.8}
          viewBox="0 0 100 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative drop-shadow-[0_0_15px_rgba(52,211,153,0.85)] transition-transform duration-300 group-hover:scale-105"
        >
          <defs>
            <linearGradient id="lotusStrokeGrad" x1="0" y1="0" x2="100" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>

            <linearGradient id="lotusCenterFill" x1="50" y1="5" x2="50" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.1" />
            </linearGradient>

            <linearGradient id="lotusPetalFill" x1="20" y1="20" x2="80" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Pétala Central (Pontiaguda vertical) */}
          <path
            d="M50 6 C48 20 37 40 44 65 C47 70 50 73 50 73 C50 73 53 70 56 65 C63 40 52 20 50 6 Z"
            fill="url(#lotusCenterFill)"
            stroke="url(#lotusStrokeGrad)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Nervura central da pétala do meio */}
          <line
            x1="50"
            y1="14"
            x2="50"
            y2="66"
            stroke="#D1FAE5"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* Pétala Interna Esquerda */}
          <path
            d="M48 30 C36 18 20 28 22 48 C24 60 36 68 47 72 C43 65 43 50 48 30 Z"
            fill="url(#lotusPetalFill)"
            stroke="url(#lotusStrokeGrad)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Pétala Interna Direita */}
          <path
            d="M52 30 C64 18 80 28 78 48 C76 60 64 68 53 72 C57 65 57 50 52 30 Z"
            fill="url(#lotusPetalFill)"
            stroke="url(#lotusStrokeGrad)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Pétala Externa Aberta Esquerda */}
          <path
            d="M28 50 C14 38 4 50 7 64 C9 71 22 75 42 75 C28 72 22 64 28 50 Z"
            fill="url(#lotusPetalFill)"
            stroke="url(#lotusStrokeGrad)"
            strokeWidth="2.0"
            strokeLinejoin="round"
          />

          {/* Pétala Externa Aberta Direita */}
          <path
            d="M72 50 C86 38 96 50 93 64 C91 71 78 75 58 75 C72 72 78 64 72 50 Z"
            fill="url(#lotusPetalFill)"
            stroke="url(#lotusStrokeGrad)"
            strokeWidth="2.0"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col items-center leading-tight">
          <span className="text-[22px] font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            Finanças
          </span>
          <span className="text-[22px] font-extrabold tracking-tight text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.8)] -mt-1">
            Zen
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium text-slate-400 tracking-wide mt-1">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
