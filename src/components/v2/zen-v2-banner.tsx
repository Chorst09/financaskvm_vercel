"use client";

import React from 'react';
import { useSession } from 'next-auth/react';

interface ZenV2BannerProps {
  greetingName?: string;
  userName?: string;
  phrase?: string;
}

export function ZenV2Banner({
  greetingName,
  userName,
  phrase = "Planejar hoje,\nrealizar amanhã!",
}: ZenV2BannerProps) {
  const { data: session } = useSession();
  const resolvedName = greetingName || userName || session?.user?.name || "Carlos Horst";
  const firstName = resolvedName.trim().split(' ')[0] || "Família";
  const firstLetter = firstName.charAt(0);
  const restOfName = firstName.slice(1);

  return (
    <div className="relative w-full h-[140px] sm:h-[155px] lg:h-[165px] overflow-hidden rounded-2xl sm:rounded-3xl bg-[#060D12] border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.6)] flex items-center justify-between">
      {/* Luz ambiente de fundo neon esmeralda */}
      <div className="pointer-events-none absolute -top-16 -left-12 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

      {/* Foto Real da Família ao Pôr do Sol ocupando o lado direito e centro com Fade Suave à esquerda */}
      <div className="absolute right-0 top-0 bottom-0 w-[62%] sm:w-[58%] lg:w-[54%] overflow-hidden pointer-events-none select-none">
        <img
          src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1400&fit=crop&crop=focalpoint&fp-y=0.4"
          alt="Família ao pôr do sol"
          className="w-full h-full object-cover object-[center_35%]"
        />
        {/* Degradê horizontal suave que funde a foto com o fundo escuro à esquerda */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060D12] via-[#060D12]/40 to-transparent" />
        {/* Vinheta escura no topo e base para harmonização */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060D12]/60 via-transparent to-[#060D12]/30" />
      </div>

      {/* Lado Esquerdo: Saudação Acolhedora Dinâmica */}
      <div className="relative z-10 pl-6 sm:pl-8 lg:pl-10 space-y-1 sm:space-y-1.5 max-w-md">
        <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-white flex items-center gap-1.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          <span>Olá,</span>
          <span>
            <span className="text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.8)] font-extrabold">{firstLetter}</span>
            {restOfName}!
          </span>
          <span className="inline-block animate-wiggle">👋</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 font-medium drop-shadow-md">
          Que tal conferir como estão suas finanças hoje?
        </p>
      </div>

      {/* Lado Direito Superior: Frase Caligráfica "Planejar hoje, realizar amanhã!" */}
      <div className="relative z-10 pr-6 sm:pr-8 lg:pr-10 hidden sm:flex flex-col items-end justify-center self-center text-right">
        <span 
          className="text-lg sm:text-xl lg:text-[22px] font-serif italic font-semibold text-emerald-300 drop-shadow-[0_0_12px_rgba(110,231,183,0.85)] tracking-wide leading-tight select-none"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Planejar hoje,<br />realizar amanhã!
        </span>
      </div>
    </div>
  );
}
