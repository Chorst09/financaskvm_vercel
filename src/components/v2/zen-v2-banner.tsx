"use client";

import React from 'react';

interface ZenV2BannerProps {
  greetingName?: string;
  phrase?: string;
}

export function ZenV2Banner({
  greetingName = "Família",
  phrase = "Planejar hoje, realizar amanhã!",
}: ZenV2BannerProps) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#07131A] via-[#0B1E22] to-[#12231A] border border-emerald-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] p-4 sm:p-6 lg:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Luz ambiente de fundo */}
      <div className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute top-0 right-1/4 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />

      {/* Lado Esquerdo: Saudação Acolhedora */}
      <div className="relative z-10 space-y-1 sm:space-y-1.5 max-w-lg">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white flex items-center gap-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          <span>Olá,</span>
          <span className="bg-gradient-to-r from-emerald-400 to-green-300 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(52,211,153,0.4)]">
            {greetingName}!
          </span>
          <span className="inline-block animate-wiggle">👋</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 font-medium">
          Que tal conferir como estão suas finanças hoje?
        </p>
      </div>

      {/* Lado Direito: Silhueta da Família ao Pôr do Sol + Frase Manuscrita */}
      <div className="relative z-10 flex items-center justify-end self-end md:self-auto gap-4">
        {/* Gráfico da Silhueta da Família e Sol Poente nas Montanhas */}
        <div className="relative flex items-center gap-4">
          <div className="relative h-16 sm:h-20 w-44 sm:w-60 overflow-hidden rounded-xl border border-amber-500/20 shadow-inner bg-gradient-to-b from-amber-500/30 via-orange-600/20 to-slate-950/80 flex items-end justify-center">
            {/* Céu dourado com sol ao fundo */}
            <div className="absolute top-2 w-10 h-10 rounded-full bg-amber-300/60 blur-md" />
            <div className="absolute top-3 w-7 h-7 rounded-full bg-amber-100/90" />

            {/* Montanhas ao fundo */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 200 80"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M0 80 L30 45 L70 65 L120 40 L160 55 L200 80 Z"
                fill="#271911"
                opacity="0.8"
              />
              <path
                d="M0 80 L50 55 L100 70 L150 48 L200 62 L200 80 Z"
                fill="#160E0A"
                opacity="0.9"
              />
            </svg>

            {/* Silhueta da Família (Pai, Mãe, Filha, Filho de mãos dadas) */}
            <svg
              className="relative z-10 w-36 sm:w-44 h-12 sm:h-14 mb-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
              viewBox="0 0 160 60"
              fill="#060504"
            >
              {/* Pai (Alto) */}
              <circle cx="58" cy="12" r="5" />
              <path d="M52 19 C52 17 64 17 64 19 L63 36 L66 58 L62 58 L59 39 L57 58 L53 58 L57 36 Z" />
              {/* Braço Pai para Filho */}
              <line x1="53" y1="23" x2="44" y2="35" stroke="#060504" strokeWidth="2.5" strokeLinecap="round" />
              {/* Braço Pai para Mãe */}
              <line x1="63" y1="23" x2="72" y2="34" stroke="#060504" strokeWidth="2.5" strokeLinecap="round" />

              {/* Filho Pequeno (Esquerda) */}
              <circle cx="42" cy="22" r="3.8" />
              <path d="M38 27 C38 26 46 26 46 27 L45 40 L47 58 L44 58 L42 43 L40 58 L37 58 L39 40 Z" />
              {/* Braço Filho para Filha */}
              <line x1="38" y1="30" x2="28" y2="38" stroke="#060504" strokeWidth="2" strokeLinecap="round" />

              {/* Filha Menor (Extrema Esquerda) */}
              <circle cx="26" cy="26" r="3.5" />
              <path d="M22 31 C22 30 30 30 30 31 L29 42 L31 58 L28 58 L26 44 L24 58 L21 58 L23 42 Z" />

              {/* Mãe (Direita) */}
              <circle cx="78" cy="14" r="4.6" />
              <path d="M72 20 C72 18 84 18 84 20 L86 38 L83 58 L80 58 L78 40 L76 58 L73 58 L74 38 Z" />
              {/* Braço Mãe para Filho Maior */}
              <line x1="84" y1="24" x2="93" y2="34" stroke="#060504" strokeWidth="2.5" strokeLinecap="round" />

              {/* Filho Adolescente (Extrema Direita) */}
              <circle cx="96" cy="18" r="4.2" />
              <path d="M91 24 C91 23 101 23 101 24 L99 38 L102 58 L99 58 L96 42 L94 58 L91 58 L93 38 Z" />
            </svg>
          </div>

          {/* Frase em tipografia manuscrita / script com brilho */}
          <div className="hidden sm:flex flex-col items-end">
            <span 
              className="text-base lg:text-lg text-emerald-300 font-medium italic drop-shadow-[0_0_12px_rgba(52,211,153,0.6)]"
              style={{ fontFamily: "'Dancing Script', 'Caveat', 'Brush Script MT', cursive" }}
            >
              {phrase}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
