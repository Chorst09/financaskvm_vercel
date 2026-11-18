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
      ? 34
      : size === 'lg'
      ? 64
      : 48; // 'md'

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      {/* Flor de Lótus com Brilho Neon Verde */}
      <div className="relative flex items-center justify-center mb-1 group">
        {/* Glow de fundo */}
        <div 
          className="absolute -inset-2 rounded-full bg-emerald-500/25 blur-xl group-hover:bg-emerald-400/35 transition-all duration-700 pointer-events-none"
        />
        
        <svg
          width={numericSize}
          height={numericSize * 0.85}
          viewBox="0 0 100 85"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative drop-shadow-[0_0_12px_rgba(52,211,153,0.7)]"
        >
          <defs>
            <linearGradient id="lotusCenterGrad" x1="50" y1="5" x2="50" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="40%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>

            <linearGradient id="lotusInnerGradLeft" x1="25" y1="18" x2="50" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            <linearGradient id="lotusInnerGradRight" x1="75" y1="18" x2="50" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            <linearGradient id="lotusOuterGradLeft" x1="5" y1="35" x2="45" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="70%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>

            <linearGradient id="lotusOuterGradRight" x1="95" y1="35" x2="55" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="70%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>

            <linearGradient id="lotusBaseGrad" x1="20" y1="78" x2="80" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#047857" stopOpacity="0" />
              <stop offset="50%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0" />
            </linearGradient>

            <filter id="neonLotusGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Pétala Central (Em pé, pontiaguda, brilhante) */}
          <path
            d="M50 4 C48 18 36 38 43 65 C45 71 50 76 50 76 C50 76 55 71 57 65 C64 38 52 18 50 4 Z"
            fill="url(#lotusCenterGrad)"
            stroke="#D1FAE5"
            strokeWidth="0.8"
          />

          {/* Pétalas Médias (Esquerda e Direita) */}
          <path
            d="M48 30 C38 22 25 28 26 48 C27 60 38 72 49 75 C45 68 44 52 48 30 Z"
            fill="url(#lotusInnerGradLeft)"
            stroke="#A7F3D0"
            strokeWidth="0.6"
            opacity="0.95"
          />
          <path
            d="M52 30 C62 22 75 28 74 48 C73 60 62 72 51 75 C55 68 56 52 52 30 Z"
            fill="url(#lotusInnerGradRight)"
            stroke="#A7F3D0"
            strokeWidth="0.6"
            opacity="0.95"
          />

          {/* Pétalas Externas Abertas (Esquerda e Direita) */}
          <path
            d="M32 50 C20 40 8 50 11 65 C13 72 26 78 45 78 C32 75 26 66 32 50 Z"
            fill="url(#lotusOuterGradLeft)"
            stroke="#6EE7B7"
            strokeWidth="0.6"
            opacity="0.9"
          />
          <path
            d="M68 50 C80 40 92 50 89 65 C87 72 74 78 55 78 C68 75 74 66 68 50 Z"
            fill="url(#lotusOuterGradRight)"
            stroke="#6EE7B7"
            strokeWidth="0.6"
            opacity="0.9"
          />

          {/* Base / Ondulação de Luz */}
          <ellipse
            cx="50"
            cy="77"
            rx="32"
            ry="2.5"
            fill="url(#lotusBaseGrad)"
            opacity="0.85"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="text-xl font-bold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              Finanças
            </span>
            <span className="text-xl font-extrabold tracking-tight text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.7)]">
              Zen
            </span>
          </div>
          {subtitle && (
            <span className="text-[11px] font-medium text-emerald-200/80 tracking-wide mt-1">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
